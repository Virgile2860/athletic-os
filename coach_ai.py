#!/usr/bin/env python3
"""
ATHLETIC.OS — Module Coach IA (Gemini 4 Hydrogen + fallback 3.5 Flash-Lite via Interactions API)
- Debrief automatique des nouvelles séances Garmin (stocké dans debriefs_cache.json)
- Historique persistant des discussions (coach_history.json) réinjecté automatiquement
- Mémoire athlète long-terme partagée avec Antigravity (coach_memory.json + athlete_notes.md)
- Zéro dépendance externe requise (certifi utilisé si dispo pour SSL macOS)
"""
import json
import os
import re
import ssl
import urllib.error
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

BASE_DIR = Path(__file__).parent
DEBRIEFS_PATH = BASE_DIR / "debriefs_cache.json"
HISTORY_PATH = BASE_DIR / "coach_history.json"
MEMORY_PATH = BASE_DIR / "coach_memory.json"
HANDOFF_PATH = BASE_DIR / "coach_handoff.md"
ATHLETE_NOTES_PATH = BASE_DIR / "athlete_notes.md"
ENV_PATH = BASE_DIR / ".env"

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_MODELS = [
    ("gemini-3.5-flash-lite", "minimal"),
    ("gemini-4-hydrogen", None),
]
GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1/interactions"
API_REVISION = "2026-05-20"

DEFAULT_ATHLETE_PROFILE = """
Athlète : Virgile Bausset, étudiant EPFL (Lausanne).
Objectif principal : Triathlon L de Cannes — 25 avril 2027 (26 semaines S-25 -> S-0).
Profil : 190 cm, 74.5 kg, 8.2% masse grasse, 39 kg masse musculaire squelettique (InBody).
Zones FC : Garmin %FCR.
Natation : bassin 25 m, toujours analyser les laps .FIT quand disponibles (isoler les blocs hors échauffement/retour au calme).
Vélo : Specialized Venge (patins carbone), hiver froid à Lausanne -> route sèche uniquement sinon Home-Trainer, piscine ou ski.
Style de coaching attendu : français, direct, pragmatique, bienveillant, concis, chiffré, zéro emoji.
""".strip()


def _get_ssl_context():
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


def get_api_key(override: str | None = None) -> str:
    """Récupère la clé Gemini API depuis override, env ou .env local (sans jamais la logger)."""
    if override and str(override).strip():
        return str(override).strip()
    for var in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
        val = os.environ.get(var, "").strip()
        if val:
            return val
    if ENV_PATH.exists():
        try:
            for raw in ENV_PATH.read_text(encoding="utf-8").splitlines():
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                k = k.strip()
                if k in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
                    v = v.strip().strip('"').strip("'")
                    if v:
                        return v
        except Exception:
            pass
    return ""


def load_athlete_profile() -> str:
    if ATHLETE_NOTES_PATH.exists():
        try:
            txt = ATHLETE_NOTES_PATH.read_text(encoding="utf-8").strip()
            if txt:
                return txt
        except Exception:
            pass
    return DEFAULT_ATHLETE_PROFILE


def _atomic_write_json(path: Path, data) -> None:
    try:
        tmp = path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, path)
    except Exception as e:
        print(f"[Coach AI] Erreur sauvegarde {path.name} : {e}")


def load_debriefs_cache() -> dict:
    if DEBRIEFS_PATH.exists():
        try:
            data = json.loads(DEBRIEFS_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return data
        except Exception:
            pass
    return {}


def save_debriefs_cache(data: dict) -> None:
    _atomic_write_json(DEBRIEFS_PATH, data)


def load_chat_history() -> list:
    if HISTORY_PATH.exists():
        try:
            data = json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data[-40:]
        except Exception:
            pass
    return []


def save_chat_history(messages: list) -> None:
    _atomic_write_json(HISTORY_PATH, messages[-40:])


def append_chat_exchange(user_msg: str, ai_msg: str, model: str = GEMINI_MODEL) -> list:
    hist = load_chat_history()
    now_iso = datetime.now().isoformat()
    hist.append({"role": "user", "text": user_msg, "ts": now_iso})
    hist.append({"role": "ai", "text": ai_msg, "ts": now_iso, "model": model})
    hist = hist[-40:]
    save_chat_history(hist)
    return hist


def clear_chat_history() -> None:
    save_chat_history([])


def load_memory() -> list:
    if MEMORY_PATH.exists():
        try:
            data = json.loads(MEMORY_PATH.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data[-25:]
        except Exception:
            pass
    return []


def save_memory(items: list) -> None:
    _atomic_write_json(MEMORY_PATH, items[-25:])


def add_memory_note(note: str, source: str = "coach") -> list:
    clean = str(note or "").strip()
    if not clean:
        return load_memory()
    items = load_memory()
    if not any(str(x.get("text", "")).lower() == clean.lower() for x in items):
        items.append({
            "date": datetime.now().strftime("%Y-%m-%d"),
            "text": clean[:240],
            "source": source,
        })
        items = items[-25:]
        save_memory(items)
    return items


def extract_and_store_memos(text: str) -> tuple[str, list]:
    """Extrait les balises [MEMO: ...] générées par le Coach et les stocke en mémoire partagée."""
    added = []
    def _repl(match):
        memo = match.group(1).strip()
        if memo:
            add_memory_note(memo, source="coach")
            added.append(memo)
        return ""
    cleaned = re.sub(r"\[MEMO:\s*([^\]]+)\]", _repl, text, flags=re.IGNORECASE).strip()
    return cleaned, added


def build_antigravity_handoff() -> dict:
    """Génère coach_handoff.md et un prompt prêt à continuer dans Antigravity."""
    hist = load_chat_history()
    mem = load_memory()
    debriefs = load_debriefs_cache()
    recent_debs = sorted(
        [d for d in debriefs.values() if isinstance(d, dict) and d.get("text")],
        key=lambda x: str(x.get("date", "")),
        reverse=True,
    )[:3]

    lines = [
        "# Handoff Coach IA ATHLETIC.OS -> Antigravity",
        f"Généré le {datetime.now().strftime('%Y-%m-%d %H:%M')}",
        "",
        "## Mémoire partagée athlète",
    ]
    if mem:
        for m in mem:
            lines.append(f"- [{m.get('date', '')}] {m.get('text', '')}")
    else:
        lines.append("- (Aucune note mémoire enregistrée)")

    lines.append("\n## Derniers debriefs automatiques")
    for d in recent_debs:
        lines.append(f"### {d.get('date', '')} — {d.get('name', 'Séance')}")
        lines.append(d.get("text", ""))
        lines.append("")

    lines.append("## Historique récent de la discussion Coach IA")
    for m in hist[-16:]:
        who = "Virgile" if m.get("role") == "user" else "Coach IA"
        lines.append(f"**{who}** ({str(m.get('ts', ''))[:16]}): {m.get('text', '')}\n")

    md = "\n".join(lines).strip() + "\n"
    HANDOFF_PATH.write_text(md, encoding="utf-8")

    prompt = (
        f"Reprends mon coaching triathlon (skill triathlon-coach) en lisant le handoff "
        f"de mes derniers échanges Coach IA dans {HANDOFF_PATH} (et coach_memory.json / debriefs_cache.json). "
        f"Fais-moi un court résumé d'où on en était et attends ma prochaine question."
    )
    return {"ok": True, "path": str(HANDOFF_PATH), "prompt": prompt}


def _extract_interaction_text(resp: dict) -> str:
    """Extrait le texte de la réponse Interactions API (steps ou outputs)."""
    steps = resp.get("steps")
    if isinstance(steps, list) and steps:
        chunks = []
        for step in reversed(steps):
            if step.get("type") == "model_output":
                parts = []
                for blk in step.get("content", []) or []:
                    if isinstance(blk, dict) and blk.get("type") == "text" and blk.get("text"):
                        parts.append(str(blk["text"]))
                if parts:
                    chunks.insert(0, "".join(parts))
            elif chunks:
                break
        if chunks:
            return "\n".join(chunks).strip()
        all_txt = []
        for step in steps:
            for blk in step.get("content", []) or []:
                if isinstance(blk, dict) and blk.get("type") == "text" and blk.get("text"):
                    all_txt.append(str(blk["text"]))
        if all_txt:
            return "\n".join(all_txt).strip()

    outputs = resp.get("outputs")
    if isinstance(outputs, list) and outputs:
        parts = [str(o.get("text", "")) for o in outputs if isinstance(o, dict) and o.get("text")]
        if parts:
            return "\n".join(parts).strip()

    return ""


def call_gemini(
    prompt: str,
    system_instruction: str,
    api_key: str,
    previous_interaction_id: str | None = None,
    max_output_tokens: int = 1200,
    timeout: int = 18,
) -> dict:
    """Appelle Gemini Interactions API (v1) rapide (~2-3s) avec fallback automatique."""
    if not api_key:
        return {"ok": False, "error": "Clé API Gemini manquante (GEMINI_API_KEY)."}

    ssl_ctx = _get_ssl_context()
    last_err = "Erreur inconnue Gemini"

    for idx, (model_name, thinking_lvl) in enumerate(GEMINI_MODELS):
        gen_cfg: dict = {"max_output_tokens": max_output_tokens}
        if thinking_lvl:
            gen_cfg["thinking_level"] = thinking_lvl
        body: dict = {
            "model": model_name,
            "system_instruction": system_instruction,
            "input": prompt,
            "generation_config": gen_cfg,
        }
        if previous_interaction_id and idx == 0:
            body["previous_interaction_id"] = previous_interaction_id

        req = urllib.request.Request(
            GEMINI_ENDPOINT,
            data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
                "Api-Revision": API_REVISION,
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=timeout, context=ssl_ctx) as r:
                raw = r.read().decode("utf-8")
                resp = json.loads(raw)
                text = _extract_interaction_text(resp)
                if not text:
                    last_err = "Réponse vide reçue de Gemini."
                    continue
                return {
                    "ok": True,
                    "text": text,
                    "interaction_id": resp.get("id"),
                    "model": model_name,
                }
        except urllib.error.HTTPError as e:
            err_body = ""
            try:
                err_body = e.read().decode("utf-8", errors="replace")[:400]
            except Exception:
                pass
            last_err = f"Erreur API Gemini ({e.code}) : {err_body or e.reason}"
            if e.code in (429, 500, 502, 503, 504):
                continue
            return {"ok": False, "error": last_err}
        except Exception as e:
            last_err = f"Erreur réseau Gemini : {e}"
            continue

    return {"ok": False, "error": last_err}


def _format_activity_for_prompt(act: dict, date_str: str) -> str:
    lines = [
        f"Date : {date_str}",
        f"Nom : {act.get('name', 'Séance')}",
        f"Sport : {act.get('type', 'other')}",
        f"Métriques : {act.get('metrics', '')}",
    ]
    if act.get("dist_km"):
        lines.append(f"Distance : {act['dist_km']} km")
    if act.get("dur_min"):
        lines.append(f"Durée : {act['dur_min']} min")
    if act.get("avg_hr") or act.get("max_hr"):
        lines.append(f"FC : moy {act.get('avg_hr') or '--'} bpm / max {act.get('max_hr') or '--'} bpm")
    if act.get("elev_m"):
        lines.append(f"D+ : +{act['elev_m']} m")
    if act.get("description"):
        lines.append(f"Note athlète Garmin : {act['description']}")
    laps = act.get("laps")
    if isinstance(laps, list) and laps:
        active_laps = [l for l in laps if not l.get("is_rest") and (l.get("dist_m") or 0) > 0]
        if active_laps:
            lap_strs = []
            for idx, l in enumerate(active_laps[:16], 1):
                s = f"#{idx} {l.get('dist_m')}m"
                if l.get("pace_100m"):
                    s += f" ({l['pace_100m']})"
                if l.get("swolf"):
                    s += f" SWOLF {l['swolf']}"
                lap_strs.append(s)
            lines.append("Séries .FIT (piscine) : " + " | ".join(lap_strs))
    return "\n".join(lines)


def _build_readiness_summary(cache: dict) -> str:
    tr = cache.get("training_readiness") or {}
    h = cache.get("health") or {}
    rec = (tr.get("factors") or {}).get("recovery_time") or {}
    wx = (cache.get("weather") or {}).get("current") or {}
    parts = [
        f"Training Readiness : {tr.get('current_score', tr.get('morning_score', '--'))}/100 ({tr.get('current_label', tr.get('morning_label', ''))})",
        f"Récupération restante : {rec.get('formatted', '--')}",
        f"VFC nocturne : {h.get('hrv_last_night', '--')} ms ({h.get('hrv_status', '')})",
        f"Sommeil : {h.get('sleep_formatted', '--')} (score {h.get('sleep_score', '--')})",
        f"FC Repos : {h.get('resting_hr', '--')} bpm",
        f"Body Battery : {h.get('body_battery_current', '--')}/100",
        f"Charge aiguë : {h.get('acute_tl', '--')}",
    ]
    if wx.get("temp") is not None:
        parts.append(f"Météo Lausanne : {round(wx['temp'])}°C")
    return " | ".join(parts)


def debrief_activity(
    act: dict,
    date_str: str,
    cache: dict,
    planned_day: dict | None = None,
    api_key: str | None = None,
    force: bool = False,
) -> dict:
    """Génère et sauvegarde le debrief Coach IA pour une activité précise."""
    act_id = str(act.get("id") or "")
    if not act_id:
        return {"ok": False, "error": "ID d'activité manquant."}

    debriefs = load_debriefs_cache()
    if not force and act_id in debriefs and debriefs[act_id].get("text"):
        return {"ok": True, "debrief": debriefs[act_id], "cached": True}

    key = get_api_key(api_key)
    if not key:
        return {"ok": False, "error": "Clé API Gemini non configurée."}

    profile = load_athlete_profile()
    mem = load_memory()
    mem_block = ""
    if mem:
        mem_block = "\n\nMémoire athlète récente :\n" + "\n".join(f"- [{m.get('date','')}] {m.get('text','')}" for m in mem[-8:])

    sys_inst = (
        "Tu es le coach triathlon personnel de Virgile Bausset dans ATHLETIC.OS. "
        "Réponds en français, sans aucun emoji, avec un ton direct, précis, bienveillant et chiffré. "
        "Structure obligatoirement ton debrief en 3 sections courtes avec titres en gras :\n"
        "**Bilan clé** (1 à 2 phrases synthétiques)\n"
        "**Analyse technique & physio** (2 à 4 puces concises avec les chiffres clés, zones FC ou laps piscine)\n"
        "**Suite & récupération** (1 à 2 recommandations concrètes pour les prochaines 24–48h)\n\n"
        f"Profil athlète :\n{profile}{mem_block}"
    )

    planned_block = ""
    if isinstance(planned_day, dict) and planned_day.get("title"):
        planned_block = (
            f"\nSéance planifiée ce jour-là : {planned_day.get('title')} "
            f"({planned_day.get('volume', '')}) — {planned_day.get('detail', '')}"
        )

    zones = cache.get("hr_zones") or {}
    zones_str = ""
    if zones:
        zones_str = "\nZones FC (%FCR) : " + json.dumps(zones, ensure_ascii=False)[:400]

    prompt = (
        f"Fais le debrief complet mais concis de cette séance :\n\n"
        f"{_format_activity_for_prompt(act, date_str)}"
        f"{planned_block}\n\n"
        f"État physiologique actuel : {_build_readiness_summary(cache)}"
        f"{zones_str}"
    )

    res = call_gemini(prompt, sys_inst, key, max_output_tokens=750)
    if not res.get("ok"):
        return res

    text = res["text"]
    first_line = next((ln.strip().lstrip("#*- ").strip() for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("**Bilan")), "")
    entry = {
        "activity_id": act_id,
        "date": date_str,
        "name": act.get("name", "Séance"),
        "type": act.get("type", "other"),
        "generated_at": datetime.now().isoformat(),
        "model": res.get("model", GEMINI_MODEL),
        "summary": first_line[:160],
        "text": text,
    }
    debriefs[act_id] = entry
    save_debriefs_cache(debriefs)
    return {"ok": True, "debrief": entry, "cached": False}


def auto_debrief_recent_activities(cache: dict, max_new: int = 3, lookback_days: int = 7) -> int:
    """Génère automatiquement les debriefs manquants pour les activités récentes."""
    key = get_api_key()
    if not key:
        return 0

    acts_by_date = cache.get("activities_by_date") or {}
    if not isinstance(acts_by_date, dict):
        return 0

    debriefs = load_debriefs_cache()
    cutoff = (datetime.now() - timedelta(days=lookback_days)).strftime("%Y-%m-%d")

    candidates = []
    for d_str in sorted(acts_by_date.keys(), reverse=True):
        if d_str < cutoff:
            break
        day_acts = acts_by_date.get(d_str) or []
        for a in day_acts:
            aid = str(a.get("id") or "")
            if aid and aid not in debriefs:
                candidates.append((d_str, a))

    generated = 0
    for d_str, act in candidates[:max_new]:
        print(f"[Coach AI] Debrief automatique : {d_str} — {act.get('name', 'Activité')}...")
        r = debrief_activity(act, d_str, cache, api_key=key, force=False)
        if r.get("ok"):
            generated += 1
        else:
            print(f"[Coach AI] Échec debrief auto ({act.get('id')}): {r.get('error')}")
            break
    return generated


def chat_with_coach(
    message: str,
    context_text: str = "",
    previous_interaction_id: str | None = None,
    api_key: str | None = None,
    history_override: list | None = None,
) -> dict:
    """Répond à une question libre dans l'onglet Coach IA avec mémoire & historique persistants."""
    key = get_api_key(api_key)
    if not key:
        return {"ok": False, "error": "Clé API Gemini manquante. Ajoute GEMINI_API_KEY dans .env ou dans les réglages Coach IA."}

    profile = load_athlete_profile()
    mem = load_memory()
    mem_block = ""
    if mem:
        mem_block = "\n\nMémoire long-terme partagée (Coach IA <-> Antigravity) :\n" + "\n".join(
            f"- [{m.get('date', '')}] {m.get('text', '')}" for m in mem[-15:]
        )

    # Réinjecte les derniers échanges persistants si pas d'interaction active
    hist_block = ""
    hist_src = history_override if isinstance(history_override, list) else load_chat_history()
    if not previous_interaction_id and hist_src:
        recent_h = hist_src[-10:]
        h_lines = []
        for m in recent_h:
            who = "Virgile" if m.get("role") == "user" else "Coach"
            h_lines.append(f"{who}: {str(m.get('text', ''))[:500]}")
        hist_block = "\n\nHistorique récent de nos discussions :\n" + "\n".join(h_lines)

    now_str = datetime.now().strftime("%A %d/%m/%Y %H:%M")
    sys_inst = (
        "Tu es le coach triathlon personnel intégré à ATHLETIC.OS pour Virgile Bausset. "
        "Réponds en français, sans aucun emoji, de façon directe, pragmatique, précise et bienveillante. "
        "Utilise des listes courtes et des chiffres concrets issus de ses données Garmin/plan quand c'est pertinent. "
        "Si Virgile mentionne un fait durable important (douleur/blessure, contrainte d'examens, changement d'emploi du temps, objectif, sensation récurrente, matériel), "
        "ajoute tout à la fin de ta réponse une seule ligne discrète au format exact : [MEMO: résumé factuel en 1 phrase courte]. Sinon n'ajoute pas de balise MEMO.\n\n"
        f"Date et heure actuelles : {now_str}\n\n"
        f"Profil athlète :\n{profile}{mem_block}\n\n"
        f"Télémétrie & contexte temps réel ATHLETIC.OS :\n{context_text}{hist_block}"
    )

    res = call_gemini(
        prompt=message,
        system_instruction=sys_inst,
        api_key=key,
        previous_interaction_id=previous_interaction_id,
        max_output_tokens=1400,
    )
    if res.get("ok"):
        cleaned, added_memos = extract_and_store_memos(res["text"])
        res["text"] = cleaned
        res["added_memos"] = added_memos
        res["memory"] = load_memory()
        append_chat_exchange(message, cleaned, res.get("model", GEMINI_MODEL))
    return res
