#!/usr/bin/env python3
"""
Moteur d'adaptation automatique du planning hebdomadaire (ATHLETIC.OS).
Ajuste la fin de la semaine en cours (aujourd'hui -> dimanche) en fonction :
1. Des séances déjà réalisées (en avance ou hors planning) sur la semaine.
2. Des séances clés manquées plus tôt dans la semaine (décalage intelligent).
3. De la Préparation à l'entraînement Garmin & du temps de récupération restant.
4. De la météo prévue (Open-Meteo) pour les sorties vélo extérieures.
Ne modifie jamais les jours passés ni les séances explicitement planifiées sur Garmin Connect.
"""
from copy import deepcopy
from datetime import datetime, date


def _norm_sport(type_key: str, title: str = "") -> str:
    t = str(type_key or "").lower()
    h = str(title or "").lower()
    if "swim" in t or "natation" in h or "piscine" in h:
        return "swim"
    if "cycl" in t or "bike" in t or "vélo" in h or "venge" in h:
        return "bike"
    if "run" in t or "càp" in h or "course" in h or "footing" in h:
        return "run"
    if "ski" in t or "ski" in h:
        return "ski"
    if "sail" in t or "boat" in t or "kite" in t:
        return "water"
    if t in ("rest", "done") or "repos" in h or "révisions" in h:
        return "rest"
    return "other"


def _is_hard_session(day_obj: dict) -> bool:
    txt = f"{day_obj.get('title', '')} {day_obj.get('detail', '')} {day_obj.get('badge', '')}".lower()
    return any(k in txt for k in ["seuil", "vitesse", "fartlek", "tempo", "brick", "force", "progressif", "sortie longue", "d+"])


def _is_commute(act: dict) -> bool:
    name = str(act.get("name") or "").lower()
    return any(k in name for k in ["velib", "vélib", "trajet", "commute", "vélotaf", "velo taff"])


def _get_day_activities(activities_by_date: dict, date_str: str) -> list:
    v = activities_by_date.get(date_str)
    if not v:
        return []
    lst = v if isinstance(v, list) else [v]
    return [a for a in lst if isinstance(a, dict) and not _is_commute(a)]


def _daily_weather_by_date(weather: dict) -> dict:
    out = {}
    daily = (weather or {}).get("daily") or {}
    times = daily.get("time") or []
    pops = daily.get("precipitation_probability_max") or []
    rains = daily.get("precipitation_sum") or []
    tmaxs = daily.get("temperature_2m_max") or []
    for i, ds in enumerate(times):
        out[ds] = {
            "pop": float(pops[i]) if i < len(pops) and pops[i] is not None else 0.0,
            "rain_mm": float(rains[i]) if i < len(rains) and rains[i] is not None else 0.0,
            "tmax": float(tmaxs[i]) if i < len(tmaxs) and tmaxs[i] is not None else 12.0,
        }
    return out


def adapt_current_week(
    all_weeks: dict,
    cur_week_num: int,
    activities_by_date: dict,
    readiness: dict = None,
    health: dict = None,
    weather: dict = None,
    scheduled_workouts: dict = None,
    now_dt: datetime = None,
) -> dict:
    """Retourne all_weeks avec la semaine en cours (cur_week_num) adaptée dynamiquement."""
    weeks = deepcopy(all_weeks)
    w_key = cur_week_num if cur_week_num in weeks else str(cur_week_num)
    w_obj = weeks.get(w_key)
    if not w_obj or not isinstance(w_obj.get("days"), list):
        return weeks

    now = now_dt or datetime.now()
    today_str = now.strftime("%Y-%m-%d")
    is_late_evening = now.hour >= 20

    readiness = readiness or {}
    health = health or {}
    scheduled_workouts = scheduled_workouts or {}
    rec_obj = (readiness.get("factors") or {}).get("recovery_time") or {}

    live_score = readiness.get("current_score")
    if live_score is None:
        live_score = readiness.get("morning_score", 75)
    live_score = int(live_score or 75)
    recov_hours = float(rec_obj.get("hours") or 0)

    days = w_obj["days"]
    wx_map = _daily_weather_by_date(weather)

    # 1. Compter les quotas planifiés vs réalisés sur la semaine (swim / run / bike)
    planned_counts = {"swim": 0, "run": 0, "bike": 0}
    done_counts = {"swim": 0, "run": 0, "bike": 0}
    missed_sessions = []  # séances passées (< today) non faites dont le quota sport n'est pas déjà atteint

    for d in days:
        fd = d.get("fullDate", "")
        p_sport = _norm_sport(d.get("type"), d.get("title"))
        if p_sport in planned_counts:
            planned_counts[p_sport] += 1

        acts = _get_day_activities(activities_by_date, fd)
        for a in acts:
            a_sport = _norm_sport(a.get("type"), a.get("name"))
            if a_sport in done_counts:
                done_counts[a_sport] += 1
            elif a_sport == "ski":
                # Une journée de ski remplace valablement une sortie vélo hivernale
                done_counts["bike"] += 1

    # Identifier les séances manquées sur les jours passés de la semaine en cours
    for d in days:
        fd = d.get("fullDate", "")
        if fd >= today_str:
            continue
        p_sport = _norm_sport(d.get("type"), d.get("title"))
        if p_sport not in ("run", "bike", "swim"):
            continue
        acts = _get_day_activities(activities_by_date, fd)
        has_matching = any(_norm_sport(a.get("type"), a.get("name")) == p_sport for a in acts)
        if not has_matching and done_counts[p_sport] < planned_counts[p_sport]:
            missed_sessions.append(d)

    # Prioriser les séances clés manquées (run qualité > bike > swim)
    missed_sessions.sort(key=lambda x: (0 if _is_hard_session(x) else 1, 0 if _norm_sport(x.get("type"), x.get("title")) == "run" else 1))

    # 2. Identifier les créneaux futurs adaptables (>= today, non faits, non verrouillés par Garmin Connect)
    # Si après 20h, on considère aujourd'hui comme terminé pour le décalage d'une séance manquée.
    future_slots = []
    for idx, d in enumerate(days):
        fd = d.get("fullDate", "")
        if fd < today_str:
            continue
        if _get_day_activities(activities_by_date, fd):
            continue
        if d.get("garminWorkoutId") or scheduled_workouts.get(fd):
            continue
        future_slots.append((idx, d))

    # 3. Détecter les séances déjà faites EN AVANCE (ex: 2e natation faite mardi au lieu de vendredi)
    redundant_slots = []
    remaining_needed = {sp: max(0, planned_counts[sp] - done_counts[sp]) for sp in ("swim", "run", "bike")}
    seen_future_sport = {"swim": 0, "run": 0, "bike": 0}
    for idx, d in future_slots:
        sp = _norm_sport(d.get("type"), d.get("title"))
        if sp in remaining_needed:
            if seen_future_sport[sp] < remaining_needed[sp]:
                seen_future_sport[sp] += 1
            else:
                redundant_slots.append((idx, d, sp))

    # 4. Replacer les séances manquées en priorité dans les créneaux devenus redondants, sinon dans un jour de repos
    for missed in missed_sessions:
        m_sport = _norm_sport(missed.get("type"), missed.get("title"))
        if remaining_needed.get(m_sport, 0) <= 0:
            continue
        # Vérifier qu'il n'y a pas déjà assez de créneaux futurs pour ce sport
        future_of_same = sum(1 for _, fd_obj in future_slots if _norm_sport(fd_obj.get("type"), fd_obj.get("title")) == m_sport)
        if future_of_same >= remaining_needed[m_sport]:
            continue

        target_slot = None
        reason = ""

        # Priorité 1 : un créneau rendu libre car son sport a déjà été fait en avance !
        for r_idx, r_day, r_sp in redundant_slots:
            if r_day.get("fullDate") == today_str and is_late_evening:
                continue
            # Éviter d'empiler deux séances de course à pied consécutives si possible
            if m_sport == "run":
                prev_run = r_idx > 0 and _norm_sport(days[r_idx - 1].get("type"), days[r_idx - 1].get("title")) == "run"
                next_run = r_idx + 1 < len(days) and _norm_sport(days[r_idx + 1].get("type"), days[r_idx + 1].get("title")) == "run"
                if prev_run or next_run:
                    continue
            target_slot = (r_idx, r_day)
            sp_fr = {"swim": "natation", "bike": "vélo", "run": "course"}.get(r_sp, r_sp)
            reason = f"Décalée de {missed.get('dayName', '').lower()} • Quota {sp_fr} déjà validé en avance"
            redundant_slots = [x for x in redundant_slots if x[0] != r_idx]
            break

        # Priorité 2 : un jour de repos futur (si forme suffisante >= 60 et récup <= 18h)
        if not target_slot and live_score >= 60 and recov_hours <= 18:
            for f_idx, f_day in future_slots:
                if f_day.get("fullDate") == today_str and is_late_evening:
                    continue
                if _norm_sport(f_day.get("type"), f_day.get("title")) != "rest":
                    continue
                if f_day.get("adapted"):
                    continue
                target_slot = (f_idx, f_day)
                reason = f"Décalée de {missed.get('dayName', '').lower()} • Préparation {live_score}/100"
                break

        if target_slot:
            t_idx, t_day = target_slot
            t_day["type"] = missed.get("type", t_day["type"])
            t_day["title"] = missed.get("title", t_day["title"])
            t_day["detail"] = missed.get("detail", "")
            t_day["volume"] = missed.get("volume", t_day.get("volume", ""))
            t_day["cues"] = missed.get("cues", t_day.get("cues", ""))
            for k in ("warmup", "mainSet", "cooldown"):
                if missed.get(k):
                    t_day[k] = missed[k]
            t_day["badge"] = "Adapté auto"
            t_day["adapted"] = True
            t_day["adapt_reason"] = reason
            remaining_needed[m_sport] = max(0, remaining_needed[m_sport] - 1)

    # 5. Si des créneaux restent redondants (séance faite en avance sans rien à décaler), les alléger proprement
    for r_idx, r_day, r_sp in redundant_slots:
        if r_day.get("adapted"):
            continue
        sp_fr = {"swim": "natation", "bike": "vélo", "run": "course"}.get(r_sp, r_sp)
        reason = f"Quota {sp_fr} déjà atteint cette semaine • Option récup. ou bonus libre"
        r_day["type"] = "rest"
        r_day["title"] = "Récupération Active / Bonus libre"
        r_day["detail"] = f"Ta séance {sp_fr} prévue a déjà été validée en avance. Mobilité 15 min ou sortie souple Z1 au feeling."
        r_day["volume"] = "Optionnel"
        r_day["badge"] = "Adapté auto"
        r_day["adapted"] = True
        r_day["adapt_reason"] = reason

    # 6. Adaptation fatigue / préparation basse pour AUJOURD'HUI (si séance dure prévue)
    for idx, d in future_slots:
        if d.get("fullDate") != today_str:
            continue
        if _is_hard_session(d) and (live_score < 50 or recov_hours > 24):
            orig_title = d.get("title", "")
            reason = f"Préparation {live_score}/100 • Récup. {int(round(recov_hours))}h — Intensité réduite"
            d["title"] = "Endurance Douce Z1-Z2 / Récupération (35 min)"
            d["detail"] = f"Allégée automatiquement à la place de « {orig_title} » ({reason}). Privilégie Z1-Z2 strict ou piscine souple."
            d["volume"] = "35 min Z1-Z2"
            d["badge"] = "Adapté auto"
            d["adapted"] = True
            d["adapt_reason"] = reason

    # 7. Adaptation météo sur les sorties vélo extérieures des 3 prochains jours
    for idx, d in future_slots:
        fd = d.get("fullDate", "")
        if _norm_sport(d.get("type"), d.get("title")) != "bike":
            continue
        wx = wx_map.get(fd)
        if not wx:
            continue
        if (wx["pop"] >= 65 and wx["rain_mm"] >= 2.0) or wx["tmax"] <= 1.0:
            wx_msg = f"Météo défavorable ({int(round(wx['pop']))}% pluie, max {int(round(wx['tmax']))}°C) • Home-Trainer Z2 ou Piscine conseillé"
            d["badge"] = "Adapté météo"
            d["adapted"] = True
            d["adapt_reason"] = wx_msg

    return weeks
