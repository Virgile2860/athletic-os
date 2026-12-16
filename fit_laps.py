#!/usr/bin/env python3
"""Decodeur FIT minimaliste pour extraire automatiquement les circuits (laps) et longueurs de natation Garmin."""
import io
import struct
import subprocess
import zipfile
from datetime import datetime, timedelta, timezone

GARMIN_EPOCH = datetime(1989, 12, 31, 0, 0, 0, tzinfo=timezone.utc)

BASE_TYPES = {
    0x00: ("B", 1, 0xFF),
    0x01: ("b", 1, 0x7F),
    0x02: ("B", 1, 0xFF),
    0x83: ("h", 2, 0x7FFF),
    0x84: ("H", 2, 0xFFFF),
    0x85: ("i", 4, 0x7FFFFFFF),
    0x86: ("I", 4, 0xFFFFFFFF),
    0x07: ("s", 1, 0),
    0x88: ("f", 4, None),
    0x89: ("d", 8, None),
    0x0A: ("B", 1, 0x00),
    0x8B: ("H", 2, 0x0000),
    0x8C: ("I", 4, 0x00000000),
    0x0D: ("B", 1, 0xFF),
    0x8E: ("q", 8, 0x7FFFFFFFFFFFFFFF),
    0x8F: ("Q", 8, 0xFFFFFFFFFFFFFFFF),
    0x90: ("Q", 8, 0x0000000000000000),
}

SWIM_STROKES = {
    0: "FREESTYLE",
    1: "BACKSTROKE",
    2: "BREASTSTROKE",
    3: "BUTTERFLY",
    4: "DRILL",
    5: "MIXED",
    6: "IM",
}


def parse_swim_fit_bytes(data: bytes):
    """Parse FIT binary bytes and return (laps_list, total_swim_time_s, total_rest_time_s)."""
    if len(data) < 14:
        return [], 0.0, 0.0

    header_size = data[0]
    data_size = struct.unpack_from("<I", data, 4)[0]
    pos = header_size
    end = min(len(data), header_size + data_size)

    defs = {}
    raw_laps = []
    lengths = []

    while pos < end:
        hdr = data[pos]
        pos += 1
        if hdr & 0x80:
            local_num = (hdr >> 5) & 0x03
            is_def = False
            has_dev = False
        else:
            is_def = bool(hdr & 0x40)
            has_dev = bool(hdr & 0x20)
            local_num = hdr & 0x0F

        if is_def:
            pos += 1  # reserved
            arch = data[pos]
            pos += 1
            endian = ">" if arch == 1 else "<"
            global_num = struct.unpack_from(endian + "H", data, pos)[0]
            pos += 2
            num_fields = data[pos]
            pos += 1
            fields = []
            for _ in range(num_fields):
                fnum, fsize, btype = data[pos], data[pos + 1], data[pos + 2]
                pos += 3
                fields.append((fnum, fsize, btype))
            if has_dev:
                num_dev = data[pos]
                pos += 1
                for _ in range(num_dev):
                    fsize = data[pos + 1]
                    pos += 3
                    fields.append((-1, fsize, 0x0D))
            defs[local_num] = (endian, global_num, fields)
        else:
            endian, global_num, fields = defs[local_num]
            msg = {}
            for fnum, fsize, btype in fields:
                raw_bytes = data[pos:pos + fsize]
                pos += fsize
                if fnum < 0:
                    continue
                spec = BASE_TYPES.get(btype)
                if spec and btype not in (0x07, 0x0D):
                    fmt, unit_sz, invalid = spec
                    if fsize == unit_sz:
                        val = struct.unpack_from(endian + fmt, raw_bytes, 0)[0]
                        if invalid is not None and val == invalid:
                            val = None
                        msg[fnum] = val
                elif btype == 0x07:
                    msg[fnum] = raw_bytes.split(b"\x00", 1)[0].decode("utf-8", errors="replace")
            if global_num == 19:
                raw_laps.append(msg)
            elif global_num == 101:
                lengths.append(msg)

    laps_out = []
    total_swim_s = 0.0
    total_rest_s = 0.0

    for idx, l in enumerate(raw_laps, 1):
        dur_s = round((l.get(8) or l.get(7) or 0) / 1000.0, 1)
        dist_m = int(round((l.get(9) or 0) / 100.0))
        n_act = l.get(40) or 0
        n_len = l.get(32) or 0
        first_len = l.get(35)
        hr_avg = l.get(15)
        is_rest = (dist_m == 0 or n_act == 0)

        if is_rest:
            total_rest_s += dur_s
            laps_out.append({
                "index": idx,
                "type": "rest",
                "dist_m": 0,
                "dur_s": dur_s,
                "pace": "-",
                "stroke": "REST",
                "lengths": 0,
                "avg_hr": int(hr_avg) if hr_avg else None,
                "swolf": None,
            })
        else:
            total_swim_s += dur_s
            sec100 = dur_s / (dist_m / 100.0) if dist_m > 0 else 0
            pace = f"{int(sec100 // 60)}'{int(round(sec100 % 60)):02d}/100m" if sec100 > 0 else "-"
            stroke = SWIM_STROKES.get(l.get(38), "FREESTYLE")

            swolf = None
            if first_len is not None and n_len > 0:
                sub = [x for x in lengths[first_len:first_len + n_len] if x.get(12) == 1 and x.get(5)]
                if sub:
                    vals = [round((x.get(4) or 0) / 1000.0) + x.get(5) for x in sub]
                    swolf = int(round(sum(vals) / len(vals)))

            laps_out.append({
                "index": idx,
                "type": "swim",
                "dist_m": dist_m,
                "dur_s": dur_s,
                "pace": pace,
                "stroke": stroke,
                "lengths": int(n_act),
                "avg_hr": int(hr_avg) if hr_avg else None,
                "swolf": swolf,
            })

    return laps_out, round(total_swim_s, 1), round(total_rest_s, 1)


def _download_fit_bytes(activity_id: str, token: str = None):
    raw_zip = None
    try:
        import garmin_client
        gc = garmin_client.get_garth_client()
        if gc is not None:
            data = gc.download_activity(str(activity_id), dl_fmt=gc.ActivityDownloadFormat.ORIGINAL)
            if data and data[:2] == b"PK":
                raw_zip = data
    except Exception:
        pass

    if raw_zip is None and token:
        url = f"https://personal.connectapi.garmin.com/download-service/files/activity/{activity_id}"
        res = subprocess.run(
            ["curl", "-s", "--max-time", "20", url, "-H", f"Authorization: Bearer {token}"],
            capture_output=True,
            timeout=22,
        )
        if res.returncode == 0 and res.stdout and res.stdout[:2] == b"PK":
            raw_zip = res.stdout

    if not raw_zip:
        return None
    with zipfile.ZipFile(io.BytesIO(raw_zip), "r") as zf:
        fit_names = [n for n in zf.namelist() if n.lower().endswith(".fit")]
        if not fit_names:
            return None
        return zf.read(fit_names[0])


def fetch_swim_laps(activity_id: str, token: str):
    """Download FIT archive from Garmin Personal API and decode swim laps."""
    fit_bytes = _download_fit_bytes(activity_id, token)
    if not fit_bytes:
        return None
    return parse_swim_fit_bytes(fit_bytes)


def parse_fit_recovery_metrics(data: bytes):
    """Extract post-activity Firstbeat recovery_minutes and end_utc from FIT message 140."""
    if not data or len(data) < 14:
        return None
    header_size = data[0]
    data_size = struct.unpack_from("<I", data, 4)[0]
    pos = header_size
    end = min(len(data), header_size + data_size)
    defs = {}
    last_140 = None

    while pos < end:
        hdr = data[pos]
        pos += 1
        if hdr & 0x80:
            local_num = (hdr >> 5) & 0x03
            is_def = False
            has_dev = False
        else:
            is_def = bool(hdr & 0x40)
            has_dev = bool(hdr & 0x20)
            local_num = hdr & 0x0F

        if is_def:
            pos += 1
            arch = data[pos]
            pos += 1
            endian = ">" if arch == 1 else "<"
            global_num = struct.unpack_from(endian + "H", data, pos)[0]
            pos += 2
            num_fields = data[pos]
            pos += 1
            fields = []
            for _ in range(num_fields):
                fnum, fsize, btype = data[pos], data[pos + 1], data[pos + 2]
                pos += 3
                fields.append((fnum, fsize, btype))
            if has_dev:
                num_dev = data[pos]
                pos += 1
                for _ in range(num_dev):
                    fsize = data[pos + 1]
                    pos += 3
                    fields.append((-1, fsize, 0x0D))
            defs[local_num] = (endian, global_num, fields)
        else:
            endian, global_num, fields = defs[local_num]
            if global_num != 140:
                pos += sum(fsize for _, fsize, _ in fields)
                continue
            msg = {}
            for fnum, fsize, btype in fields:
                raw_bytes = data[pos:pos + fsize]
                pos += fsize
                if fnum < 0:
                    continue
                spec = BASE_TYPES.get(btype)
                if spec and btype not in (0x07, 0x0D):
                    fmt, unit_sz, invalid = spec
                    if fsize == unit_sz:
                        val = struct.unpack_from(endian + fmt, raw_bytes, 0)[0]
                        if invalid is not None and val == invalid:
                            val = None
                        msg[fnum] = val
            last_140 = msg

    if not last_140 or last_140.get(9) is None or last_140.get(253) is None:
        return None
    end_dt = GARMIN_EPOCH + timedelta(seconds=int(last_140[253]))
    tl = round(last_140[37] / 65536.0, 1) if last_140.get(37) else None
    te_aer = round(last_140[4] / 10.0, 1) if last_140.get(4) is not None else None
    te_ana = round(last_140[20] / 10.0, 1) if last_140.get(20) is not None else None
    return {
        "recovery_minutes": int(last_140[9]),
        "end_utc": end_dt.isoformat(),
        "training_load": tl,
        "te_aerobic": te_aer,
        "te_anaerobic": te_ana,
    }


def fetch_activity_recovery_metrics(activity_id: str, token: str):
    fit_bytes = _download_fit_bytes(activity_id, token)
    if not fit_bytes:
        return None
    return parse_fit_recovery_metrics(fit_bytes)
