#!/usr/bin/env python3
"""
Service de synchronisation temps réel pour ATHLETIC.OS.
Gère l'interrogation de Garmin Connect API et d'Apple Calendar avec mise en cache réactive.
"""
import os
import sys
import json
import time
import threading
import subprocess
from datetime import datetime, timedelta, timezone
from pathlib import Path

BASE_DIR = Path(__file__).parent
sys.path.append(str(BASE_DIR))
import garmin_client
import fit_laps
import gps_tracks

CACHE_PATH = BASE_DIR / "sync_cache.json"


def fetch_live_weather(lat: float = 46.524, lon: float = 6.574, label: str = "Lausanne • EPFL") -> dict:
    url = (
        f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
        "&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,"
        "wind_direction_10m,wind_gusts_10m,is_day,relative_humidity_2m"
        "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m"
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,"
        "precipitation_sum,wind_speed_10m_max,sunrise,sunset"
        "&forecast_days=7&timezone=Europe%2FZurich"
    )
    try:
        res = subprocess.run(["curl", "-s", "--max-time", "8", url], capture_output=True, text=True)
        if res.returncode == 0 and res.stdout.strip():
            raw = json.loads(res.stdout)
            if isinstance(raw, dict) and "current" in raw:
                # Garder seulement les 24 prochaines heures sur hourly pour alléger le JSON
                hourly = raw.get("hourly", {})
                if hourly and isinstance(hourly.get("time"), list):
                    now_iso = datetime.now().strftime("%Y-%m-%dT%H:00")
                    times = hourly["time"]
                    start_i = next((i for i, t in enumerate(times) if t >= now_iso), 0)
                    end_i = min(len(times), start_i + 24)
                    raw["hourly"] = {k: v[start_i:end_i] for k, v in hourly.items() if isinstance(v, list)}
                raw["location_label"] = label
                raw["fetched_at"] = datetime.now().isoformat()
                return raw
    except Exception as e:
        print(f"[Weather] Erreur Open-Meteo: {e}")
    return {}

SPORT_ICONS = {
    "running": "🏃‍♂️",
    "street_running": "🏃‍♂️",
    "track_running": "🏃‍♂️",
    "trail_running": "🏃‍♂️",
    "cycling": "🚴",
    "road_biking": "🚴",
    "gravel_cycling": "🚴",
    "mountain_biking": "🚵‍♂️",
    "swimming": "🏊‍♂️",
    "lap_swimming": "🏊‍♂️",
    "open_water_swimming": "🏊‍♂️",
    "paddelball": "🎾",
    "tennis": "🎾",
    "hiking": "🥾",
    "walking": "🚶‍♂️",
    "fitness_equipment": "🏋️",
    "strength_training": "🏋️",
    "sailing": "⛵",
    "boating_v2": "⛵",
    "kiteboarding_v2": "🪁",
    "windsurfing_v2": "🏄",
    "skiing": "⛷️",
    "downhill_skiing": "⛷️",
    "resort_skiing": "⛷️"
}

_is_syncing = False
_sync_lock = threading.Lock()

def get_sport_icon(type_key):
    return SPORT_ICONS.get(type_key, "⚡")

def fetch_calendar_events_fast():
    script = '''
    tell application "Calendar"
        set now to current date
        set inSevenDays to now + (7 * days)
        set eventList to {}
        set targetCals to {"EPFL Campus", "Cours", "Régate/Voile", "Sport", "Personnel", "Calendrier"}
        repeat with cName in targetCals
            try
                set aCal to calendar cName
                set calEvents to (every event of aCal whose start date >= now and start date <= inSevenDays)
                repeat with anEvent in calEvents
                    set end of eventList to (summary of anEvent) & "||" & ((start date of anEvent) as string) & "||" & cName
                end repeat
            end try
        end repeat
        return eventList
    end tell
    '''
    try:
        res = subprocess.run(["osascript", "-e", script], capture_output=True, text=True, timeout=15)
        if res.returncode != 0 or not res.stdout.strip():
            return []
        
        events = []
        raw_items = [item.strip() for item in res.stdout.split(",") if item.strip()]
        for item in raw_items:
            parts = item.split("||")
            if len(parts) >= 3:
                title = parts[0].strip()
                date_str = parts[1].strip()
                cal_name = parts[2].strip()
                events.append({
                    "title": title,
                    "date": date_str,
                    "calendar": cal_name
                })
        return events
    except Exception as e:
        print(f"[Calendar] Erreur: {e}")
        return []

def perform_sync(include_calendar=True, full_history=False):
    global _is_syncing
    with _sync_lock:
        _is_syncing = True
    
    start_t = time.time()
    print("[Sync] Synchronisation Garmin démarrée...")
    
    # 1. Garmin Activités
    activities_by_date = {}
    workout_associations = {
        "2026-10-25": "24846907988",
        "2026-10-29": "24895348164",
        "2026-10-30": "24907014727",
        "2026-10-31": "24914348842",
        "2026-11-01": "24926719054",
        "2026-11-02": "24944429530",
        "2026-11-05": "24977183863",
        "2026-11-06": "24989696881"
    }
    if CACHE_PATH.exists():
        try:
            with open(CACHE_PATH, "r", encoding="utf-8") as f:
                old_c = json.load(f)
                workout_associations.update(old_c.get("workout_associations", {}))
                old_acts = old_c.get("activities_by_date", {})
                for d, val in old_acts.items():
                    if isinstance(val, list):
                        activities_by_date[d] = val
                    elif isinstance(val, dict):
                        activities_by_date[d] = [val]
        except Exception:
            pass

    latest_act = None
    try:
        cached_count = sum(len(v) if isinstance(v, list) else 1 for v in activities_by_date.values())
        if full_history or cached_count < 200:
            print("[Garmin Activities] Synchronisation de l'historique complet (paginé)...")
            acts = garmin_client.fetch_all_activities()
        else:
            acts = garmin_client.fetch_recent_activities(limit=35)
        if acts and isinstance(acts, list):
            for a in acts:
                start_local = a.get("startTimeLocal", "")
                if not start_local:
                    continue
                date_str = start_local[:10]
                type_key = a.get("activityType", {}).get("typeKey", "other")
                icon = get_sport_icon(type_key)
                name = a.get("activityName", "Activité Garmin")
                raw_dist = float(a.get("distance", 0) or 0)
                raw_dur = float(a.get("duration", 0) or 0)
                raw_moving_dur = float(a.get("movingDuration") or raw_dur)
                
                dist_km = round(raw_dist / 1000.0, 2)
                dur_min = round(raw_dur / 60.0, 1)
                moving_dur_min = round(raw_moving_dur / 60.0, 1)
                avg_hr = round(a.get("averageHR", 0)) if a.get("averageHR") else None
                max_hr = round(a.get("maxHR", 0)) if a.get("maxHR") else None
                calories = round(a.get("calories", 0))
                description = a.get("description", "")
                
                is_swimming = "swim" in type_key.lower() or "natation" in name.lower() or icon == "🏊‍♂️"
                is_running = "run" in type_key.lower() or icon == "🏃‍♂️"
                is_cycling = "cycl" in type_key.lower() or "bike" in type_key.lower() or icon == "🚴‍♂️"
                
                swolf = round(a.get("averageSwolf", 0)) if a.get("averageSwolf") else None
                pool_length_cm = a.get("poolLength")
                pool_length_m = int(round(pool_length_cm / 100.0)) if pool_length_cm else None
                active_lengths = a.get("activeLengths")
                strokes = int(a.get("strokes")) if a.get("strokes") else None
                cadence = round(a.get("averageSwimCadenceInStrokesPerMinute", 0)) if a.get("averageSwimCadenceInStrokesPerMinute") else None
                avg_strokes_per_len = round(a.get("avgStrokes", 0), 1) if a.get("avgStrokes") else None
                
                pace_str = None
                if is_swimming and raw_dist > 0 and raw_moving_dur > 0:
                    sec_100m = raw_moving_dur / (raw_dist / 100.0)
                    p_min = int(sec_100m // 60)
                    p_sec = int(round(sec_100m % 60))
                    pace_str = f"{p_min}'{p_sec:02d}/100m"
                elif is_running and raw_dist > 0 and raw_dur > 0:
                    sec_km = raw_dur / (raw_dist / 1000.0)
                    p_min = int(sec_km // 60)
                    p_sec = int(round(sec_km % 60))
                    pace_str = f"{p_min}'{p_sec:02d}/km"
                elif is_cycling and raw_dist > 0 and raw_dur > 0:
                    speed_kmh = round((raw_dist / 1000.0) / (raw_dur / 3600.0), 1)
                    pace_str = f"{speed_kmh} km/h"
                
                metrics_parts = []
                if is_swimming:
                    dist_m = int(round(raw_dist))
                    metrics_parts.append(f"{dist_m} m" if dist_m > 0 else f"{dist_km} km")
                elif dist_km > 0:
                    metrics_parts.append(f"{dist_km} km")
                
                if dur_min > 0:
                    if dur_min >= 60:
                        h = int(dur_min // 60)
                        m = int(dur_min % 60)
                        dur_fmt = f"{h}h{m:02d}min"
                    else:
                        dur_fmt = f"{dur_min} min"
                    
                    if is_swimming and moving_dur_min and moving_dur_min < dur_min - 0.5:
                        metrics_parts.append(f"{dur_fmt} (actif {moving_dur_min}m)")
                    else:
                        metrics_parts.append(dur_fmt)
                
                if pace_str:
                    metrics_parts.append(f"Allure {pace_str}")
                if avg_hr:
                    metrics_parts.append(f"FC moy {avg_hr} bpm")
                if max_hr:
                    metrics_parts.append(f"Max {max_hr} bpm")
                if is_swimming:
                    if swolf:
                        metrics_parts.append(f"SWOLF {swolf}")
                    if pool_length_m:
                        len_str = f" ({active_lengths} lg)" if active_lengths else ""
                        metrics_parts.append(f"Bassin {pool_length_m}m{len_str}")
                
                elev_m = round(float(a.get("elevationGain") or 0)) if a.get("elevationGain") else 0
                start_lat = round(float(a["startLatitude"]), 5) if a.get("startLatitude") else None
                start_lon = round(float(a["startLongitude"]), 5) if a.get("startLongitude") else None
                location_name = (a.get("locationName") or "").strip()
                te_aer = round(float(a["aerobicTrainingEffect"]), 1) if a.get("aerobicTrainingEffect") is not None else None
                te_ana = round(float(a["anaerobicTrainingEffect"]), 1) if a.get("anaerobicTrainingEffect") is not None else None
                act_tl = round(float(a["activityTrainingLoad"]), 1) if a.get("activityTrainingLoad") is not None else None
                run_cad = round(float(a["averageRunningCadenceInStepsPerMinute"])) if a.get("averageRunningCadenceInStepsPerMinute") else None
                bike_cad = round(float(a["averageBikingCadenceInRevPerMinute"])) if a.get("averageBikingCadenceInRevPerMinute") else None

                if elev_m >= 20 and not is_swimming:
                    metrics_parts.append(f"D+ {elev_m}m")

                act_data = {
                    "id": str(a.get("activityId", "")),
                    "date": date_str,
                    "startTime": start_local,
                    "name": name,
                    "type": type_key,
                    "sport": icon,
                    "dist_km": dist_km,
                    "dist_m": int(round(raw_dist)) if is_swimming else None,
                    "dur_min": dur_min,
                    "moving_dur_min": moving_dur_min,
                    "pace": pace_str,
                    "avg_hr": avg_hr,
                    "max_hr": max_hr,
                    "calories": calories,
                    "elev_m": elev_m,
                    "start_lat": start_lat,
                    "start_lon": start_lon,
                    "location": location_name,
                    "te_aer": te_aer,
                    "te_ana": te_ana,
                    "tl": act_tl,
                    "run_cadence": run_cad,
                    "bike_cadence": bike_cad,
                    "swolf": swolf,
                    "pool_length_m": pool_length_m,
                    "active_lengths": active_lengths,
                    "strokes": strokes,
                    "cadence": cadence,
                    "avg_strokes_per_len": avg_strokes_per_len,
                    "description": description,
                    "metrics": " • ".join(metrics_parts)
                }
                
                if date_str not in activities_by_date:
                    activities_by_date[date_str] = []
                
                # Met à jour si déjà existant (en cas de renommage ou correction Garmin), sinon ajoute
                matched_idx = next((i for i, x in enumerate(activities_by_date[date_str]) if str(x.get("id")) == str(act_data["id"])), None)
                if matched_idx is not None:
                    old_item = activities_by_date[date_str][matched_idx]
                    for k in ["laps", "total_swim_time_s", "total_rest_time_s", "fit_recovery", "elev_m", "start_lat", "start_lon", "location", "te_aer", "te_ana", "tl"]:
                        if old_item.get(k) and not act_data.get(k):
                            act_data[k] = old_item[k]

                if is_swimming and date_str >= "2026-10-25" and not act_data.get("laps"):
                    try:
                        fit_res = fit_laps.fetch_swim_laps(act_data["id"], garmin_client.get_access_token())
                        if fit_res and fit_res[0]:
                            act_data["laps"], act_data["total_swim_time_s"], act_data["total_rest_time_s"] = fit_res
                    except Exception as fe:
                        print(f"[FIT Laps] {act_data['id']} ignore: {fe}")

                recent_cutoff = (datetime.now() - timedelta(days=4)).strftime("%Y-%m-%d")
                if date_str >= recent_cutoff and not act_data.get("fit_recovery"):
                    try:
                        f_rec = fit_laps.fetch_activity_recovery_metrics(act_data["id"], garmin_client.get_access_token())
                        if f_rec:
                            act_data["fit_recovery"] = f_rec
                    except Exception as fre:
                        print(f"[FIT Recovery] {act_data['id']} ignore: {fre}")

                if matched_idx is not None:
                    activities_by_date[date_str][matched_idx] = act_data
                else:
                    activities_by_date[date_str].append(act_data)
                activities_by_date[date_str].sort(key=lambda x: x.get("startTime", ""))
                if date_str not in workout_associations and activities_by_date[date_str]:
                    workout_associations[date_str] = str(activities_by_date[date_str][0].get("id", ""))
                    
            if acts:
                first_date = acts[0].get("startTimeLocal", "")[:10]
                day_acts = activities_by_date.get(first_date, [])
                latest_act = day_acts[0] if day_acts else None
    except Exception as e:
        print(f"[Garmin Activities] Erreur: {e}")

    # 2. Garmin Métriques Santé (FC Repos, FC Max, VFC, Réserve)
    today_str = datetime.now().strftime("%Y-%m-%d")
    yesterday_str = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")

    health = {
        "resting_hr": 39,
        "max_hr": 201,
        "hr_reserve": 162,
        "hrv_last_night": 78,
        "hrv_7d_avg": 66,
        "hrv_status": "Équilibrée",
        "hrv_7d_status": "Équilibrée",
        "hrv_baseline_low_upper": 67,
        "hrv_baseline_balanced_low": 72,
        "hrv_baseline_balanced_upper": 95,
        "streak_weeks": 13,
        "acute_tl": 503
    }
    if CACHE_PATH.exists():
        try:
            with open(CACHE_PATH, "r", encoding="utf-8") as f:
                old_c = json.load(f)
                if "health" in old_c and isinstance(old_c["health"], dict):
                    health.update(old_c["health"])
        except Exception:
            pass

    # A. Récupération dynamique de la Fréquence Cardiaque au Repos (RHR)
    try:
        daily_summary = garmin_client.fetch_daily_summary(today_str)
        rhr = None
        if daily_summary and isinstance(daily_summary, dict):
            rhr = daily_summary.get("restingHeartRate")
        
        if not rhr:
            dhr = garmin_client.fetch_daily_heart_rate(today_str)
            if dhr and isinstance(dhr, dict):
                rhr = dhr.get("restingHeartRate")
        
        # Si la montre n'a pas encore calculé le RHR aujourd'hui (tôt le matin), repli sur hier
        if not rhr:
            y_summary = garmin_client.fetch_daily_summary(yesterday_str)
            if y_summary and isinstance(y_summary, dict):
                rhr = y_summary.get("restingHeartRate")
        
        if rhr and isinstance(rhr, (int, float)) and rhr > 30:
            health["resting_hr"] = int(rhr)
            health["hr_reserve"] = health["max_hr"] - health["resting_hr"]
            print(f"[Garmin RHR] FC Repos synchronisée en direct : {health['resting_hr']} bpm (Réserve : {health['hr_reserve']} bpm)")
    except Exception as e:
        print(f"[Garmin RHR] Erreur: {e}")

    # B. Récupération dynamique de la VFC (HRV)
    try:
        hrv_data = garmin_client.fetch_hrv(today_str)
        if not hrv_data or not isinstance(hrv_data, dict) or not hrv_data.get("hrvSummary", {}).get("lastNightAvg"):
            hrv_data = garmin_client.fetch_hrv(yesterday_str)

        if hrv_data and isinstance(hrv_data, dict):
            summary = hrv_data.get("hrvSummary", {})
            if summary.get("lastNightAvg"):
                health["hrv_last_night"] = summary.get("lastNightAvg")
            if summary.get("weeklyAvg"):
                health["hrv_7d_avg"] = summary.get("weeklyAvg")

            baseline = summary.get("baseline", {}) or {}
            low_upper = baseline.get("lowUpper") or 71
            balanced_low = baseline.get("balancedLow") or 75
            balanced_upper = baseline.get("balancedUpper") or 94
            health["hrv_baseline_low_upper"] = low_upper
            health["hrv_baseline_balanced_low"] = balanced_low
            health["hrv_baseline_balanced_upper"] = balanced_upper

            if summary.get("status"):
                status_raw = str(summary.get("status")).upper()
                if status_raw == "BALANCED":
                    health["hrv_7d_status"] = "Équilibrée"
                elif status_raw == "UNBALANCED":
                    health["hrv_7d_status"] = "Moyenne"
                elif status_raw in ("LOW", "POOR"):
                    health["hrv_7d_status"] = "Basse"
                else:
                    health["hrv_7d_status"] = status_raw.capitalize()

            # Statut réel de la nuit dernière vs ligne de base Garmin personnelle
            ln = health["hrv_last_night"]
            if ln > balanced_upper:
                health["hrv_status"] = "Haute"
            elif ln >= balanced_low:
                health["hrv_status"] = "Équilibrée"
            elif ln >= low_upper:
                health["hrv_status"] = "Moyenne"
            else:
                health["hrv_status"] = "Basse"

            print(f"[Garmin HRV] VFC nuit : {ln} ms ({health['hrv_status']}) • Moy 7j : {health['hrv_7d_avg']} ms ({health['hrv_7d_status']}) • Base : {balanced_low}-{balanced_upper} ms")
    except Exception as e:
        print(f"[Garmin HRV] Erreur: {e}")

    # C. Récupération des Zones Cardiaques Garmin (%FCR / Karvonen)
    hr_zones = {
        "method": "HR_RESERVE",
        "resting_hr_profile": 45,
        "max_hr": 201,
        "lactate_threshold": 180,
        "z1_floor": 117,
        "z2_floor": 144,
        "z3_floor": 160,
        "z4_floor": 171,
        "z5_floor": 180
    }
    if CACHE_PATH.exists():
        try:
            with open(CACHE_PATH, "r", encoding="utf-8") as f:
                old_c = json.load(f)
                if "hr_zones" in old_c and isinstance(old_c["hr_zones"], dict):
                    hr_zones.update(old_c["hr_zones"])
        except Exception:
            pass
    try:
        raw_zones = garmin_client.fetch_hr_zones()
        if raw_zones and isinstance(raw_zones, list) and len(raw_zones) > 0:
            z0 = raw_zones[0]
            hr_zones["method"] = z0.get("trainingMethod", "HR_RESERVE")
            hr_zones["resting_hr_profile"] = z0.get("restingHeartRateUsed", 45)
            hr_zones["max_hr"] = z0.get("maxHeartRateUsed", 201)
            hr_zones["lactate_threshold"] = z0.get("lactateThresholdHeartRateUsed", 180)
            hr_zones["z1_floor"] = z0.get("zone1Floor", 117)
            hr_zones["z2_floor"] = z0.get("zone2Floor", 144)
            hr_zones["z3_floor"] = z0.get("zone3Floor", 160)
            hr_zones["z4_floor"] = z0.get("zone4Floor", 171)
            hr_zones["z5_floor"] = z0.get("zone5Floor", 180)
            print(f"[Garmin Zones] Zones synchronisées (%FCR Karvonen) : Z1={hr_zones['z1_floor']}, Z2={hr_zones['z2_floor']}, Z3={hr_zones['z3_floor']}, Z4={hr_zones['z4_floor']}, Z5={hr_zones['z5_floor']} (Seuil: {hr_zones['lactate_threshold']} bpm)")
    except Exception as e:
        print(f"[Garmin Zones] Erreur: {e}")

    # Calcul dynamique de la série de semaines actives consécutives (streak_weeks)
    try:
        active_iso_weeks = set()
        for d_key, d_acts in activities_by_date.items():
            if d_acts:
                dt_obj = datetime.strptime(d_key, "%Y-%m-%d").date()
                iso_y, iso_w, _ = dt_obj.isocalendar()
                active_iso_weeks.add((iso_y, iso_w))
        cur_d = datetime.now().date()
        # Si pas encore d'activité cette semaine (ex: lundi matin), démarrer la vérification à la semaine précédente
        if (cur_d.isocalendar()[0], cur_d.isocalendar()[1]) not in active_iso_weeks:
            cur_d = cur_d - timedelta(days=7)
        streak_cnt = 0
        while (cur_d.isocalendar()[0], cur_d.isocalendar()[1]) in active_iso_weeks:
            streak_cnt += 1
            cur_d = cur_d - timedelta(days=7)
        if streak_cnt > 0:
            health["streak_weeks"] = streak_cnt
    except Exception:
        pass

    # D. Préparation à l'entraînement (Training Readiness), Statut Charge & Séances Planifiées Garmin
    sleep_sec = health.get("sleep_seconds", 27540)
    bb_sleep_charge = health.get("body_battery_charged", 57)
    stress_avg = health.get("stress_avg", 17)
    stress_rest_pct = health.get("stress_rest_pct", 60.0)
    if 'daily_summary' in locals() and daily_summary and isinstance(daily_summary, dict):
        if daily_summary.get("sleepingSeconds"):
            sleep_sec = daily_summary.get("sleepingSeconds")
        if daily_summary.get("bodyBatteryDuringSleep") is not None:
            bb_sleep_charge = daily_summary.get("bodyBatteryDuringSleep")
        if daily_summary.get("averageStressLevel") is not None and daily_summary.get("averageStressLevel") >= 0:
            stress_avg = daily_summary.get("averageStressLevel")
        if daily_summary.get("restStressPercentage") is not None:
            stress_rest_pct = daily_summary.get("restStressPercentage")

    level_map = {
        "PRIME": ("Optimale", "emerald"),
        "HIGH": ("Élevée", "emerald"),
        "MODERATE": ("Modérée", "amber"),
        "LOW": ("Basse", "rose"),
        "POOR": ("Faible", "rose"),
    }
    fb_map = {
        "VERY_GOOD": ("Optimal", "emerald"),
        "GOOD": ("Bon", "emerald"),
        "MODERATE": ("Modéré", "amber"),
        "LOW": ("Bas", "rose"),
        "POOR": ("Faible", "rose"),
        "OPTIMAL": ("Optimale", "emerald"),
        "HIGH": ("Élevée", "amber"),
    }

    old_tr = {}
    scheduled_workouts = {}
    if CACHE_PATH.exists():
        try:
            with open(CACHE_PATH, "r", encoding="utf-8") as f:
                old_cache_full = json.load(f)
                old_tr = old_cache_full.get("training_readiness", {}) or {}
                scheduled_workouts = old_cache_full.get("scheduled_workouts", {}) or {}
        except Exception:
            pass

    morning_score = old_tr.get("morning_score", 85)
    morning_label = old_tr.get("morning_label", "Élevée")
    current_score = old_tr.get("current_score", morning_score)
    current_label = old_tr.get("current_label", morning_label)
    sleep_score = old_tr.get("factors", {}).get("sleep", {}).get("score", 85)
    sleep_status, sleep_color = "Optimal", "emerald"
    rec_hours_wake = old_tr.get("factors", {}).get("recovery_time", {}).get("wake_hours", 0)
    acute_load_val = health.get("acute_tl", 450)
    chronic_load_val = health.get("chronic_tl", 580)
    acwr_ratio = health.get("acwr_ratio", 0.9)
    acwr_status, acwr_color = "Optimale", "emerald"
    sleep_hist_status, sleep_hist_color = "Bon", "emerald"
    sleep_hist_pct = 80
    stress_hist_status, stress_hist_color = "Bas", "emerald"
    stress_hist_pct = 85
    hrv_factor_pct = 90
    acwr_factor_pct = 95

    tr_anchor_utc = None
    tr_anchor_minutes = None

    try:
        tokens_dir = BASE_DIR / ".garth_tokens"
        if tokens_dir.exists() and any(tokens_dir.iterdir()):
            from garminconnect import Garmin
            gc = Garmin()
            gc.login(str(tokens_dir))

            # 1. Training Readiness (toutes les mesures du jour -> prendre la plus récente)
            tr_list = gc.get_training_readiness(today_str)
            if not tr_list:
                tr_list = gc.get_training_readiness(yesterday_str)
            tr_now = None
            if isinstance(tr_list, list) and len(tr_list) > 0:
                tr_now = max(tr_list, key=lambda x: x.get("timestamp") or "")
            elif isinstance(tr_list, dict):
                tr_now = tr_list

            tr_morn = gc.get_morning_training_readiness(today_str)
            if not isinstance(tr_morn, dict) or tr_morn.get("score") is None:
                if isinstance(tr_list, list) and len(tr_list) > 0:
                    tr_morn = min(tr_list, key=lambda x: x.get("timestamp") or "")
                else:
                    tr_morn = tr_now

            if isinstance(tr_now, dict) and tr_now.get("score") is not None:
                current_score = int(tr_now.get("score"))
                current_label = level_map.get(str(tr_now.get("level", "")).upper(), ("Modérée", "amber"))[0]
                if tr_now.get("recoveryTime") is not None:
                    tr_anchor_minutes = int(round(float(tr_now.get("recoveryTime"))))
                ts_gmt = tr_now.get("timestamp")
                if ts_gmt:
                    try:
                        tr_anchor_utc = datetime.fromisoformat(ts_gmt.replace("Z", "")).replace(tzinfo=timezone.utc)
                    except Exception:
                        tr_anchor_utc = datetime.now(timezone.utc)
                if tr_now.get("acuteLoad") is not None:
                    acute_load_val = int(round(float(tr_now.get("acuteLoad"))))
                    health["acute_tl"] = acute_load_val
                acwr_status, acwr_color = fb_map.get(str(tr_now.get("acwrFactorFeedback", "")).upper(), ("Optimale", "emerald"))
                acwr_factor_pct = int(tr_now.get("acwrFactorPercent") or 95)
                hrv_factor_pct = int(tr_now.get("hrvFactorPercent") or 90)
                if tr_now.get("sleepScore") is not None:
                    sleep_score = int(tr_now.get("sleepScore"))
                sleep_status, sleep_color = fb_map.get(str(tr_now.get("sleepScoreFactorFeedback", "")).upper(), ("Bon", "emerald"))
                sleep_hist_status, sleep_hist_color = fb_map.get(str(tr_now.get("sleepHistoryFactorFeedback", "")).upper(), ("Bon", "emerald"))
                sleep_hist_pct = int(tr_now.get("sleepHistoryFactorPercent") or 80)
                stress_hist_status, stress_hist_color = fb_map.get(str(tr_now.get("stressHistoryFactorFeedback", "")).upper(), ("Bas", "emerald"))
                stress_hist_pct = int(tr_now.get("stressHistoryFactorPercent") or 85)

            if isinstance(tr_morn, dict) and tr_morn.get("score") is not None:
                morning_score = int(tr_morn.get("score"))
                morning_label = level_map.get(str(tr_morn.get("level", "")).upper(), (current_label, "emerald"))[0]
                if tr_morn.get("recoveryTime") is not None:
                    rec_hours_wake = int(round(float(tr_morn.get("recoveryTime")) / 60.0))

            # 2. Training Status en direct (Charge aiguë post-séance, charge chronique, ratio ACWR, VO2Max)
            try:
                t_stat = gc.get_training_status(today_str)
                if isinstance(t_stat, dict):
                    vo2_gen = t_stat.get("mostRecentVO2Max", {}).get("generic", {}) or {}
                    if vo2_gen.get("vo2MaxPreciseValue"):
                        health["vo2max_running"] = float(vo2_gen["vo2MaxPreciseValue"])
                    latest_map = t_stat.get("mostRecentTrainingStatus", {}).get("latestTrainingStatusData", {}) or {}
                    for _, dev_data in latest_map.items():
                        atl_dto = (dev_data or {}).get("acuteTrainingLoadDTO") or {}
                        if atl_dto.get("dailyTrainingLoadAcute") is not None:
                            acute_load_val = int(round(float(atl_dto["dailyTrainingLoadAcute"])))
                            health["acute_tl"] = acute_load_val
                        if atl_dto.get("dailyTrainingLoadChronic") is not None:
                            chronic_load_val = int(round(float(atl_dto["dailyTrainingLoadChronic"])))
                            health["chronic_tl"] = chronic_load_val
                        if atl_dto.get("dailyAcuteChronicWorkloadRatio") is not None:
                            acwr_ratio = round(float(atl_dto["dailyAcuteChronicWorkloadRatio"]), 2)
                            health["acwr_ratio"] = acwr_ratio
                        if atl_dto.get("acwrStatus"):
                            acwr_status, acwr_color = fb_map.get(str(atl_dto["acwrStatus"]).upper(), (acwr_status, acwr_color))
                        if (dev_data or {}).get("trainingStatusFeedbackPhrase"):
                            health["training_status_phrase"] = str(dev_data["trainingStatusFeedbackPhrase"])
                        break
            except Exception as tse:
                print(f"[Garmin TrainingStatus] Erreur: {tse}")

            # 3. Sommeil réel
            sl = gc.get_sleep_data(today_str)
            sl_dto = sl.get("dailySleepDTO", {}) if isinstance(sl, dict) else {}
            if sl_dto.get("sleepTimeSeconds"):
                sleep_sec = int(sl_dto.get("sleepTimeSeconds"))
            if sl_dto.get("sleepScores", {}).get("overall", {}).get("value") is not None:
                sleep_score = int(sl_dto["sleepScores"]["overall"]["value"])

            # 4. Stats du jour en direct (Body Battery actuel/réveil/chargé/drainé, Stress, RHR)
            st = gc.get_stats(today_str)
            if isinstance(st, dict):
                if st.get("bodyBatteryChargedValue") is not None:
                    bb_sleep_charge = int(st.get("bodyBatteryChargedValue"))
                    health["body_battery_charged"] = bb_sleep_charge
                if st.get("bodyBatteryDrainedValue") is not None:
                    health["body_battery_drained"] = int(st.get("bodyBatteryDrainedValue"))
                if st.get("bodyBatteryHighestValue") is not None:
                    health["body_battery_wake"] = int(st.get("bodyBatteryHighestValue"))
                if st.get("bodyBatteryMostRecentValue") is not None:
                    health["body_battery_current"] = int(st.get("bodyBatteryMostRecentValue"))
                if st.get("averageStressLevel") is not None and st.get("averageStressLevel") >= 0:
                    stress_avg = int(st.get("averageStressLevel"))
                if st.get("restStressPercentage") is not None:
                    stress_rest_pct = round(float(st.get("restStressPercentage")), 1)
                    health["stress_rest_pct"] = stress_rest_pct
                if st.get("restingHeartRate") and st.get("restingHeartRate") > 30:
                    health["resting_hr"] = int(st.get("restingHeartRate"))
                    health["hr_reserve"] = health["max_hr"] - health["resting_hr"]

            # 5. Séances planifiées sur le calendrier Garmin Connect (mois courant + mois suivant)
            try:
                now_d = datetime.now()
                months_to_query = [(now_d.year, now_d.month - 1)]
                nxt_m = now_d.month  # 0-indexed next month
                nxt_y = now_d.year + (1 if nxt_m == 12 else 0)
                nxt_m = nxt_m % 12
                months_to_query.append((nxt_y, nxt_m))
                new_sched = {}
                for qy, qm in months_to_query:
                    cal_res = gc.connectapi(f"/calendar-service/year/{qy}/month/{qm}")
                    if isinstance(cal_res, dict):
                        for item in cal_res.get("calendarItems", []) or []:
                            if item.get("itemType") == "workout" and item.get("date"):
                                d_wkt = item["date"]
                                new_sched.setdefault(d_wkt, []).append({
                                    "id": str(item.get("id", "")),
                                    "workoutId": str(item.get("workoutId", "")),
                                    "title": item.get("title", "Entraînement Garmin"),
                                    "sport": item.get("sportTypeKey", "running"),
                                })
                scheduled_workouts = new_sched
            except Exception as sce:
                print(f"[Garmin Scheduled Workouts] Erreur: {sce}")
    except Exception as e:
        print(f"[Garmin Readiness] Erreur sync live (repli cache): {e}")

    # 6. Détermination de l'ancre exacte du compte à rebours de récupération (Matin vs Dernière Activité FIT)
    latest_fit_utc = None
    latest_fit_rec_min = None
    latest_fit_act_name = None
    for d_key in sorted(activities_by_date.keys(), reverse=True)[:5]:
        for a_item in activities_by_date.get(d_key, []):
            f_rec = a_item.get("fit_recovery")
            if isinstance(f_rec, dict) and f_rec.get("end_utc") and f_rec.get("recovery_minutes") is not None:
                try:
                    dt_end = datetime.fromisoformat(f_rec["end_utc"])
                    if latest_fit_utc is None or dt_end > latest_fit_utc:
                        latest_fit_utc = dt_end
                        latest_fit_rec_min = int(f_rec["recovery_minutes"])
                        latest_fit_act_name = a_item.get("name", "Séance")
                except Exception:
                    pass

    recovery_source = "morning_readiness"
    anchor_utc_dt = tr_anchor_utc
    anchor_minutes = tr_anchor_minutes if tr_anchor_minutes is not None else (rec_hours_wake * 60)

    if latest_fit_utc is not None and (anchor_utc_dt is None or latest_fit_utc > anchor_utc_dt):
        anchor_utc_dt = latest_fit_utc
        anchor_minutes = latest_fit_rec_min
        recovery_source = "post_activity_fit"

    if anchor_utc_dt is None:
        anchor_utc_dt = datetime.now(timezone.utc)

    sleep_h = int(sleep_sec) // 3600
    sleep_m = (int(sleep_sec) % 3600) // 60
    sleep_str = f"{sleep_h}h {sleep_m:02d}min" if sleep_h else f"{sleep_m}min"
    health["sleep_seconds"] = int(sleep_sec)
    health["sleep_str"] = sleep_str
    health["stress_avg"] = int(stress_avg)
    health["chronic_tl"] = chronic_load_val
    health["acwr_ratio"] = acwr_ratio

    training_readiness = {
        "morning_score": morning_score,
        "morning_label": morning_label,
        "morning_feedback": f"Score réveil {morning_score}/100 ({morning_label}) • Récupération au réveil : {rec_hours_wake}h.",
        "current_score": current_score,
        "current_label": current_label,
        "current_feedback": "",
        "recovery_anchor_utc": anchor_utc_dt.isoformat(),
        "recovery_anchor_minutes": int(anchor_minutes),
        "recovery_source": recovery_source,
        "recovery_source_activity": latest_fit_act_name if recovery_source == "post_activity_fit" else None,
        "raw_factor_percents": {
            "sleep": sleep_score,
            "hrv": hrv_factor_pct,
            "acwr": acwr_factor_pct,
            "sleep_history": sleep_hist_pct,
            "stress_history": stress_hist_pct,
        },
        "factors": {
            "sleep": {
                "label": "Sommeil Nuit",
                "duration_str": sleep_str,
                "duration_sec": int(sleep_sec),
                "bb_charge": bb_sleep_charge,
                "score": sleep_score,
                "status": sleep_status,
                "color": sleep_color
            },
            "recovery_time": {
                "label": "Récupération Restante",
                "hours": 0,
                "remaining_minutes": 0,
                "formatted": "0h",
                "wake_hours": rec_hours_wake,
                "anchor_utc": anchor_utc_dt.isoformat(),
                "anchor_minutes": int(anchor_minutes),
                "source": recovery_source,
                "status": "Complète",
                "color": "emerald"
            },
            "hrv": {
                "label": "Statut VFC",
                "value": health.get("hrv_last_night", 78),
                "7d_avg": health.get("hrv_7d_avg", 75),
                "baseline": f"{health.get('hrv_baseline_balanced_low', 70)}-{health.get('hrv_baseline_balanced_upper', 96)} ms",
                "status": health.get("hrv_status", "Équilibrée"),
                "percent": hrv_factor_pct,
                "color": "emerald"
            },
            "acute_load": {
                "label": "Charge d'Entraînement",
                "load": acute_load_val,
                "chronic_load": chronic_load_val,
                "acwr_ratio": acwr_ratio,
                "status": acwr_status,
                "percent": acwr_factor_pct,
                "color": acwr_color
            },
            "sleep_history": {
                "label": "Body Battery & Sommeil 7j",
                "status": sleep_hist_status,
                "percent": sleep_hist_pct,
                "bb_current": health.get("body_battery_current", 75),
                "bb_wake": health.get("body_battery_wake", 100),
                "color": sleep_hist_color
            },
            "stress_history": {
                "label": "Stress Quotidien",
                "avg_level": int(stress_avg),
                "rest_pct": stress_rest_pct,
                "percent": stress_hist_pct,
                "status": "Très bas" if int(stress_avg) <= 25 else ("Modéré" if int(stress_avg) <= 50 else "Élevé"),
                "color": "emerald" if int(stress_avg) <= 25 else ("amber" if int(stress_avg) <= 50 else "rose")
            }
        }
    }

    # 7. Calendrier Apple (si demandé ou en tâche de fond)
    calendar_events = []
    if include_calendar:
        calendar_events = fetch_calendar_events_fast()
    else:
        if CACHE_PATH.exists():
            try:
                with open(CACHE_PATH, "r", encoding="utf-8") as f:
                    old_c = json.load(f)
                    calendar_events = old_c.get("calendar_events", [])
            except Exception:
                pass

    # 5. Météo temps réel & Tracés GPS
    weather_data = fetch_live_weather()
    if not weather_data and CACHE_PATH.exists():
        try:
            weather_data = json.loads(CACHE_PATH.read_text(encoding="utf-8")).get("weather", {})
        except Exception:
            weather_data = {}

    gps_map = {}
    try:
        gps_map = gps_tracks.sync_gps_tracks(garmin_client.get_garth_client(), activities_by_date)
    except Exception as ge:
        print(f"[GPS Sync] Erreur: {ge}")
        gps_map = gps_tracks.load_gps_cache()

    payload = {
        "status": "success",
        "timestamp": datetime.now().isoformat(),
        "elapsed_sec": round(time.time() - start_t, 2),
        "health": health,
        "hr_zones": hr_zones,
        "training_readiness": training_readiness,
        "scheduled_workouts": scheduled_workouts,
        "activities_by_date": activities_by_date,
        "workout_associations": workout_associations,
        "latest_activity": latest_act,
        "calendar_events": calendar_events,
        "weather": weather_data,
        "gps_tracks": gps_map
    }
    refresh_dynamic_countdowns(payload)

    tr_f = payload["training_readiness"]
    rec_f = tr_f["factors"]["recovery_time"]
    print(
        f"[Garmin Readiness Live] Matin: {tr_f['morning_score']}/100 ({tr_f['morning_label']}) • "
        f"En direct: {tr_f['current_score']}/100 ({tr_f['current_label']}) • "
        f"Récup: {rec_f['formatted']} (source={rec_f['source']}) • "
        f"Charge: {acute_load_val}/{chronic_load_val} (ACWR {acwr_ratio}) • "
        f"BB: {health.get('body_battery_current')}/{health.get('body_battery_wake')} • Sommeil: {sleep_str}"
    )

    try:
        tmp_path = CACHE_PATH.with_suffix(".json.tmp")
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)
        os.replace(tmp_path, CACHE_PATH)
    except Exception as e:
        print(f"[Cache] Erreur sauvegarde: {e}")

    # Debrief automatique Coach IA (Gemini) pour les nouvelles activités récentes
    try:
        import coach_ai
        n_deb = coach_ai.auto_debrief_recent_activities(payload, max_new=3, lookback_days=7)
        if n_deb > 0:
            print(f"[Coach AI] {n_deb} nouveau(x) debrief(s) automatique(s) généré(s).")
    except Exception as e:
        print(f"[Coach AI] Erreur debrief auto: {e}")

    # Régénération automatique du Hub HTML et synchronisation iCloud
    try:
        build_script = BASE_DIR / "build_hub_v5.py"
        if build_script.exists():
            subprocess.run([sys.executable, str(build_script)], capture_output=True, text=True, timeout=15)
            print("[Sync] triathlon_hub.html et miroir iCloud régénérés avec succès !")
    except Exception as e:
        print(f"[Build] Erreur régénération HTML: {e}")

    with _sync_lock:
        _is_syncing = False

    print(f"[Sync] Terminé avec succès en {payload['elapsed_sec']}s")
    return payload


def refresh_dynamic_countdowns(payload: dict) -> dict:
    """Recalcule à la minute exacte le temps de récupération restant et le score actuel en fonction de l'heure courante."""
    if not isinstance(payload, dict):
        return payload
    tr = payload.get("training_readiness")
    health = payload.get("health", {})
    if not isinstance(tr, dict):
        return payload

    anchor_str = tr.get("recovery_anchor_utc") or tr.get("factors", {}).get("recovery_time", {}).get("anchor_utc")
    anchor_min = tr.get("recovery_anchor_minutes")
    if anchor_min is None:
        anchor_min = tr.get("factors", {}).get("recovery_time", {}).get("anchor_minutes", 0)

    rem_min = int(anchor_min or 0)
    if anchor_str:
        try:
            anchor_dt = datetime.fromisoformat(anchor_str)
            if anchor_dt.tzinfo is None:
                anchor_dt = anchor_dt.replace(tzinfo=timezone.utc)
            elapsed_min = max(0.0, (datetime.now(timezone.utc) - anchor_dt).total_seconds() / 60.0)
            rem_min = max(0, int(round(anchor_min - elapsed_min)))
        except Exception:
            pass

    rec_hours = int(round(rem_min / 60.0))
    if rem_min <= 0:
        rec_fmt = "0h"
        rec_status, rec_color = "Complète", "emerald"
    else:
        rh = rem_min // 60
        rm = rem_min % 60
        rec_fmt = f"{rh}h{rm:02d}" if rh > 0 else f"{rm} min"
        if rec_hours <= 14:
            rec_status, rec_color = "Bonne (fin proche)", "emerald"
        elif rec_hours <= 36:
            rec_status, rec_color = "En cours", "amber"
        else:
            rec_status, rec_color = "Charge forte à assimiler", "rose"

    rec_obj = tr.setdefault("factors", {}).setdefault("recovery_time", {})
    rec_obj["hours"] = rec_hours
    rec_obj["remaining_minutes"] = rem_min
    rec_obj["formatted"] = rec_fmt
    rec_obj["status"] = rec_status
    rec_obj["color"] = rec_color
    rec_pct = max(5, min(100, int(round(100.0 - (rem_min / (72.0 * 60.0)) * 95.0))))
    rec_obj["percent"] = rec_pct

    # Si une séance a eu lieu depuis le score du matin (ou que le temps de récup évolue), recalculer le score en direct
    raw_p = tr.get("raw_factor_percents", {})
    bb_cur = health.get("body_battery_current")
    if tr.get("recovery_source") == "post_activity_fit" or (bb_cur is not None and bb_cur < 60):
        slp_p = float(raw_p.get("sleep", 85))
        hrv_p = float(raw_p.get("hrv", 90))
        acwr_p = float(raw_p.get("acwr", 95))
        sh_p = float(raw_p.get("sleep_history", 80))
        st_p = float(raw_p.get("stress_history", 85))
        bb_p = float(bb_cur if bb_cur is not None else 70)
        # Moyenne pondérée Firstbeat/Garmin en direct (récupération & énergie instantanée pèsent fort après effort)
        live_score = int(round(
            0.24 * rec_pct +
            0.20 * bb_p +
            0.18 * slp_p +
            0.16 * hrv_p +
            0.12 * acwr_p +
            0.05 * sh_p +
            0.05 * st_p
        ))
        live_score = max(1, min(100, live_score))
        tr["current_score"] = live_score
        if live_score >= 95:
            tr["current_label"] = "Optimale"
        elif live_score >= 75:
            tr["current_label"] = "Élevée"
        elif live_score >= 50:
            tr["current_label"] = "Modérée"
        elif live_score >= 25:
            tr["current_label"] = "Basse"
        else:
            tr["current_label"] = "Faible"

    act_src = tr.get("recovery_source_activity")
    tl_val = health.get("acute_tl", tr.get("factors", {}).get("acute_load", {}).get("load", 0))
    if tr.get("recovery_source") == "post_activity_fit" and act_src:
        tr["current_feedback"] = f"En direct ({tr['current_score']}/100 {tr['current_label']}) • Post-séance « {act_src} » ({rec_fmt} récup, BB {bb_cur or '--'}/100, Charge {tl_val})."
    else:
        tr["current_feedback"] = f"En direct ({tr['current_score']}/100 {tr['current_label']}) • Récupération restante : {rec_fmt} • Charge aiguë : {tl_val}."

    return payload


def get_sync_data(force=False):
    today_now = datetime.now().strftime("%Y-%m-%d")
    if CACHE_PATH.exists() and not force:
        try:
            with open(CACHE_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                ts = data.get("timestamp")
                if ts:
                    dt = datetime.fromisoformat(ts)
                    # Force une nouvelle synchro dès qu'on change de jour calendaire ou après 3 minutes
                    if dt.strftime("%Y-%m-%d") == today_now and (datetime.now() - dt < timedelta(minutes=3)):
                        return refresh_dynamic_countdowns(data)
        except Exception:
            pass

    return perform_sync(include_calendar=True)

if __name__ == "__main__":
    data = perform_sync(include_calendar=False)
    print(f"Activities: {len(data['activities_by_date'])}, GPS tracks: {len(data.get('gps_tracks', {}))}")
