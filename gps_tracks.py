#!/usr/bin/env python3
"""
Extracteur et cache haute-performance des tracés GPS Garmin Connect.
Encode chaque polyligne au format Google Encoded Polyline (5 décimales)
pour embarquer 300+ tracés réels en < 80 Ko avec rendu Canvas 60 FPS.
"""
import json
import math
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_DIR = Path(__file__).parent
GPS_CACHE_PATH = BASE_DIR / "gps_tracks_cache.json"

INDOOR_TYPES = {"lap_swimming", "indoor_cycling", "virtual_ride", "treadmill_running", "strength_training", "yoga"}

KNOWN_ZONES = [
    ("Lausanne • Léman", 46.52, 6.60, 26.0),
    ("Lavaux • Riviera", 46.46, 6.84, 18.0),
    ("Genève • La Côte", 46.25, 6.20, 28.0),
    ("Verbier • Valais", 46.09, 7.23, 32.0),
    ("Silvaplana • Engadine", 46.45, 9.79, 30.0),
    ("Alpes Suisses", 46.55, 7.95, 55.0),
    ("Le Grand-Bornand • Aravis", 45.94, 6.43, 25.0),
    ("Auron • Mercantour", 44.23, 6.93, 28.0),
    ("Golfe de St-Tropez • Var", 43.31, 6.64, 27.0),
    ("Hyères • Almanarre", 43.06, 6.14, 28.0),
    ("Cannes • Côte d'Azur", 43.55, 7.02, 28.0),
    ("Marseille • Provence", 43.28, 5.38, 38.0),
    ("Corse • Méditerranée", 41.85, 9.05, 85.0),
    ("Paris • Île-de-France", 48.85, 2.34, 42.0),
    ("Saint-Malo • Bretagne", 48.62, -1.85, 45.0),
    ("Bretagne • Atlantique", 47.65, -2.85, 110.0),
    ("La Rochelle • Atlantique", 46.16, -1.15, 40.0),
    ("Sud-Ouest • Océan", 44.65, -1.20, 95.0),
    ("Barcelone • Catalogne", 41.39, 2.17, 35.0),
    ("Naples • Pompéi", 40.75, 14.49, 40.0),
    ("Sal • Cap-Vert", 16.60, -22.91, 45.0),
    ("Dubaï • Émirats", 25.20, 55.27, 45.0),
    ("Svalbard • Arctique (80°N)", 80.26, 25.45, 250.0),
]


def _haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(min(1.0, a)))


def infer_region_name(lat: float, lon: float, fallback_loc: str = "") -> str:
    best_name = None
    best_ratio = 999.0
    for name, zlat, zlon, radius_km in KNOWN_ZONES:
        d = _haversine_km(lat, lon, zlat, zlon)
        if d <= radius_km and (d / radius_km) < best_ratio:
            best_ratio = d / radius_km
            best_name = name
    if best_name:
        return best_name
    if fallback_loc and len(fallback_loc.strip()) >= 2:
        return fallback_loc.strip()
    if 45.8 <= lat <= 47.9 and 5.9 <= lon <= 10.6:
        return "Suisse"
    if 41.3 <= lat <= 51.2 and -5.2 <= lon <= 9.6:
        return "France"
    return f"{lat:.2f}°N, {lon:.2f}°E"


def _encode_signed(num: int) -> str:
    s_num = num << 1
    if num < 0:
        s_num = ~s_num
    chunks = []
    while s_num >= 0x20:
        chunks.append(chr((0x20 | (s_num & 0x1F)) + 63))
        s_num >>= 5
    chunks.append(chr(s_num + 63))
    return "".join(chunks)


def encode_polyline(coords: list) -> str:
    """Encode a list of (lat, lon) pairs into a Google Encoded Polyline string."""
    out = []
    prev_lat = 0
    prev_lon = 0
    for lat, lon in coords:
        ilat = int(round(lat * 1e5))
        ilon = int(round(lon * 1e5))
        out.append(_encode_signed(ilat - prev_lat))
        out.append(_encode_signed(ilon - prev_lon))
        prev_lat = ilat
        prev_lon = ilon
    return "".join(out)


def load_gps_cache() -> dict:
    if GPS_CACHE_PATH.exists():
        try:
            return json.loads(GPS_CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_gps_cache(cache: dict):
    tmp = GPS_CACHE_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(cache, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    os.replace(tmp, GPS_CACHE_PATH)


def _fetch_one_polyline(gc, act: dict):
    act_id = str(act.get("id", ""))
    if not act_id:
        return act_id, {"none": True}
    t_key = (act.get("type") or "").lower()
    if t_key in INDOOR_TYPES and not act.get("start_lat"):
        return act_id, {"none": True}
    try:
        det = gc.get_activity_details(act_id, maxchart=10, maxpoly=120)
        raw_poly = ((det or {}).get("geoPolylineDTO") or {}).get("polyline") or []
        pts = []
        for p in raw_poly:
            lat = p.get("lat")
            lon = p.get("lon")
            if lat is None or lon is None:
                continue
            if abs(lat) < 0.05 and abs(lon) < 0.05:
                continue
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                continue
            pts.append((float(lat), float(lon)))

        if len(pts) < 2:
            slat, slon = act.get("start_lat"), act.get("start_lon")
            if slat and slon and not (abs(slat) < 0.05 and abs(slon) < 0.05):
                reg = infer_region_name(slat, slon, act.get("location", ""))
                return act_id, {
                    "p": "",
                    "s": [round(slat, 5), round(slon, 5)],
                    "c": [round(slat, 5), round(slon, 5)],
                    "r": reg,
                    "n": 1
                }
            return act_id, {"none": True}

        # Downsample cleanly to max 110 points while preserving start and end
        if len(pts) > 110:
            step = (len(pts) - 1) / 109.0
            pts = [pts[int(round(i * step))] for i in range(110)]

        encoded = encode_polyline(pts)
        lats = [x[0] for x in pts]
        lons = [x[1] for x in pts]
        clat = sum(lats) / len(lats)
        clon = sum(lons) / len(lons)
        reg = infer_region_name(pts[0][0], pts[0][1], act.get("location", ""))
        return act_id, {
            "p": encoded,
            "s": [round(pts[0][0], 5), round(pts[0][1], 5)],
            "c": [round(clat, 5), round(clon, 5)],
            "b": [round(min(lats), 4), round(min(lons), 4), round(max(lats), 4), round(max(lons), 4)],
            "r": reg,
            "n": len(pts)
        }
    except Exception as e:
        print(f"[GPS] Skip {act_id}: {e}")
        return act_id, None


def sync_gps_tracks(gc, activities_by_date: dict, max_fetch: int = 400) -> dict:
    """Fetch and cache missing GPS polylines for all outdoor activities."""
    cache = load_gps_cache()
    if gc is None:
        return {k: v for k, v in cache.items() if isinstance(v, dict) and not v.get("none")}

    all_acts = []
    for d_str, items in sorted(activities_by_date.items(), reverse=True):
        lst = items if isinstance(items, list) else [items]
        for a in lst:
            aid = str(a.get("id", ""))
            if aid and aid not in cache:
                all_acts.append(a)

    to_fetch = all_acts[:max_fetch]
    if to_fetch:
        print(f"[GPS Tracks] Extraction parallèle de {len(to_fetch)} tracés GPS Garmin...")
        changed = False
        with ThreadPoolExecutor(max_workers=8) as pool:
            futures = [pool.submit(_fetch_one_polyline, gc, a) for a in to_fetch]
            for fut in as_completed(futures):
                aid, res = fut.result()
                if aid and res is not None:
                    cache[aid] = res
                    changed = True
        if changed:
            save_gps_cache(cache)
            valid_cnt = sum(1 for v in cache.values() if isinstance(v, dict) and not v.get("none"))
            print(f"[GPS Tracks] Cache GPS mis à jour : {valid_cnt} tracés actifs enregistrés.")

    return {k: v for k, v in cache.items() if isinstance(v, dict) and not v.get("none")}
