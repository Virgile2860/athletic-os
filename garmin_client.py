#!/usr/bin/env python3
"""
Client unifié Garmin Connect :
- Utilise en priorité la session authentifiée Garth (.garth_tokens via garminconnect),
  insensible aux erreurs Cloudflare 504 de personal.connectapi.garmin.com.
- Conserve un repli propre sur personal.connectapi.garmin.com uniquement si un vrai JWT est obtenu.
"""
import os
import json
import time
import subprocess
from pathlib import Path
from datetime import datetime

BASE_DIR = Path(__file__).parent
BASE_URL = "https://personal.connectapi.garmin.com"
ENV_PATH = BASE_DIR / ".env"
TOKEN_CACHE_PATH = BASE_DIR / ".token_cache.json"
GARTH_TOKENS_DIR = BASE_DIR / ".garth_tokens"

_gc_instance = None
_gc_login_ts = 0


def get_garth_client(force_relogin: bool = False):
    """Retourne une instance authentifiée Garmin (garminconnect + .garth_tokens)."""
    global _gc_instance, _gc_login_ts
    now = time.time()
    if _gc_instance is not None and not force_relogin and (now - _gc_login_ts < 1800):
        return _gc_instance
    if not GARTH_TOKENS_DIR.exists() or not any(GARTH_TOKENS_DIR.iterdir()):
        return None
    try:
        from garminconnect import Garmin
        gc = Garmin()
        gc.login(str(GARTH_TOKENS_DIR))
        _gc_instance = gc
        _gc_login_ts = now
        return gc
    except Exception as e:
        print(f"[Garmin Garth] Erreur login: {e}")
        return None


def load_api_key():
    api_key = os.getenv("GARMIN_PERSONAL_API_KEY")
    if not api_key and ENV_PATH.exists():
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith("GARMIN_PERSONAL_API_KEY="):
                    api_key = line.split("=", 1)[1].strip()
                    break
    return api_key


def _is_valid_jwt(token: str) -> bool:
    if not token or not isinstance(token, str):
        return False
    low = token.lower()
    if "error" in low or "<html" in low or " " in token.strip():
        return False
    return token.count(".") == 2 and len(token) > 40


def get_access_token():
    now = int(time.time())
    if TOKEN_CACHE_PATH.exists():
        try:
            with open(TOKEN_CACHE_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                token = data.get("access_token")
                exp = data.get("expires_at", 0)
                if _is_valid_jwt(token) and exp > now + 300:
                    return token
        except Exception:
            pass

    api_key = load_api_key()
    if not api_key:
        return None

    url = f"{BASE_URL}/personalapitoken-service/personal-api/personal-api-key/token"
    cmd = ["curl", "-s", "--max-time", "10", "-X", "POST", url, "-H", f"Authorization: ApiKey {api_key}"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return None

    token = res.stdout.strip()
    if not _is_valid_jwt(token):
        # Nettoyer un éventuel cache corrompu (ex: "error code: 504")
        try:
            if TOKEN_CACHE_PATH.exists():
                TOKEN_CACHE_PATH.unlink()
        except Exception:
            pass
        return None

    with open(TOKEN_CACHE_PATH, "w", encoding="utf-8") as f:
        json.dump({"access_token": token, "expires_at": now + 86400}, f)
    return token


def api_get(endpoint: str, params: dict = None):
    gc = get_garth_client()
    if gc is not None:
        try:
            if params:
                import urllib.parse
                qs = urllib.parse.urlencode(params)
                return gc.connectapi(f"{endpoint}?{qs}")
            return gc.connectapi(endpoint)
        except Exception:
            pass

    token = get_access_token()
    if not token:
        return None
    url = f"{BASE_URL}{endpoint}"
    if params:
        import urllib.parse
        url = f"{url}?{urllib.parse.urlencode(params)}"

    cmd = [
        "curl", "-s", "--max-time", "12", url,
        "-H", f"Authorization: Bearer {token}",
        "-H", "Accept: application/json"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not res.stdout.strip():
        return None
    try:
        return json.loads(res.stdout)
    except Exception:
        return None


def fetch_recent_activities(limit=20, start=0):
    gc = get_garth_client()
    if gc is not None:
        try:
            res = gc.get_activities(start, limit)
            if isinstance(res, list):
                return res
        except Exception as e:
            print(f"[Garmin Garth] get_activities fallback: {e}")
    return api_get("/activitylist-service/activities/search/activities", {"limit": limit, "start": start})


def fetch_all_activities(batch_size=100, max_activities=3000):
    all_acts = []
    start = 0
    while True:
        acts = fetch_recent_activities(limit=batch_size, start=start)
        if not acts or not isinstance(acts, list) or len(acts) == 0:
            break
        all_acts.extend(acts)
        start += len(acts)
        if len(acts) < batch_size or len(all_acts) >= max_activities:
            break
    return all_acts


def fetch_daily_summary(date_str: str = None):
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")
    gc = get_garth_client()
    if gc is not None:
        try:
            st = gc.get_stats(date_str)
            if isinstance(st, dict) and st:
                return st
        except Exception:
            pass
    return api_get("/usersummary-service/usersummary/daily", {"calendarDate": date_str})


def fetch_daily_heart_rate(date_str: str = None):
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")
    gc = get_garth_client()
    if gc is not None:
        try:
            hr = gc.get_heart_rates(date_str)
            if isinstance(hr, dict) and hr:
                return hr
        except Exception:
            pass
    return api_get(f"/wellness-service/wellness/dailyHeartRate?date={date_str}")


def fetch_hrv(date_str: str = None):
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")
    gc = get_garth_client()
    if gc is not None:
        try:
            hrv = gc.get_hrv_data(date_str)
            if isinstance(hrv, dict) and hrv:
                return hrv
        except Exception:
            pass
    return api_get(f"/hrv-service/hrv/{date_str}")


def fetch_sleep(date_str: str = None):
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")
    gc = get_garth_client()
    if gc is not None:
        try:
            slp = gc.get_sleep_data(date_str)
            if isinstance(slp, dict) and slp:
                return slp
        except Exception:
            pass
    return api_get("/sleep-service/sleep/dailySleep")


def fetch_body_battery(date_str: str = None):
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")
    gc = get_garth_client()
    if gc is not None:
        try:
            bb = gc.get_body_battery(date_str)
            if bb:
                return bb
        except Exception:
            pass
    return api_get("/wellness-service/wellness/bodyBattery/reports/daily")


def fetch_hr_zones():
    gc = get_garth_client()
    if gc is not None:
        try:
            z = gc.connectapi("/biometric-service/heartRateZones/v2")
            if isinstance(z, list) and z:
                return z
        except Exception:
            pass
    return api_get("/biometric-service/heartRateZones/v2")


if __name__ == "__main__":
    activities = fetch_recent_activities(limit=5)
    print(f"Fetched {len(activities or [])} recent activities")
