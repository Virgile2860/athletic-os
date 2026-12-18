#!/usr/bin/env python3
"""
ATHLETIC.OS — Full Carbon Monocoque Edition (3K Twill & UD Raw)
Assembleur SSR + SPA autonome :
- Intègre les données temps réel Garmin Connect, les 292+ tracés GPS encodés,
  la météo live Open-Meteo, les 26 semaines (S-25 -> S-0 Cannes L), le carnet de bord,
  la checklist matériel et l'expérience Stories du Récap Annuel 2026.
- Zéro emoji d'interface, zéro dépendance fragile d'échappement f-string JS/CSS.
"""
import base64
import json
import sys
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).parent
sys.path.insert(0, str(BASE_DIR))

import adaptive_planner
import coach_ai
import gps_tracks
import sync_service
import weeks_plan

HUB_PATH = BASE_DIR / "docs" / "index.html"
ICLOUD_PATH = None
LOGO_PATH = BASE_DIR / "docs" / "apple-touch-icon.png"

CACHE_PATH = BASE_DIR / "sync_cache.json"
JOURNAL_PATH = BASE_DIR / "journal.json"
GEAR_PATH = BASE_DIR / "gear.json"
CSS_PATH = BASE_DIR / "athletic_os.css"
JS_PATH = BASE_DIR / "athletic_os_app.js"


def get_logo_uri() -> str:
    if LOGO_PATH.exists():
        try:
            b64 = base64.b64encode(LOGO_PATH.read_bytes()).decode("ascii")
            return f"data:image/png;base64,{b64}"
        except Exception:
            pass
    return "/athletic_os_logo_256.png"


def svg_ico(paths: str, cls: str = "") -> str:
    return (
        f'<span class="ico {cls}" aria-hidden="true">'
        f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-linecap="round" stroke-linejoin="round">{paths}</svg></span>'
    )


ICO = {
    "cockpit": svg_ico('<rect x="3" y="3" width="7" height="9" rx="1.8"/><rect x="14" y="3" width="7" height="5" rx="1.8"/><rect x="14" y="12" width="7" height="9" rx="1.8"/><rect x="3" y="16" width="7" height="5" rx="1.8"/>', "ico-sm"),
    "calendar": svg_ico('<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/>', "ico-sm"),
    "map": svg_ico('<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5z"/><path d="M9 4v13.5M15 6.5V20"/>', "ico-sm"),
    "chart": svg_ico('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', "ico-sm"),
    "heart": svg_ico('<path d="M19.5 12.6L12 20l-7.5-7.4A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.6z"/>', "ico-sm"),
    "book": svg_ico('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', "ico-sm"),
    "sparkles": svg_ico('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>', "ico-sm"),
    "layers": svg_ico('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', "ico-sm"),
    "refresh": svg_ico('<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>', "ico-sm"),
    "cloud": svg_ico('<path d="M17.5 19H7a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18.3 11.5 3.8 3.8 0 0 1 17.5 19z"/>', "ico-sm"),
    "route": svg_ico('<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H13a3.5 3.5 0 0 0 0-7h-2a3.5 3.5 0 0 1 0-7h4.5"/>', "ico-sm"),
    "arrow": svg_ico('<path d="M7 17L17 7M8 7h9v9"/>', "ico-sm"),
    "plus": svg_ico('<path d="M12 5v14M5 12h14"/>', "ico-sm"),
    "close": svg_ico('<path d="M18 6L6 18M6 6l12 12"/>', "ico-sm"),
    "chevL": svg_ico('<path d="M15 18l-6-6 6-6"/>', "ico-md"),
    "chevR": svg_ico('<path d="M9 18l6-6-6-6"/>', "ico-md"),
    "bag": svg_ico('<path d="M6 7V5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2"/><rect x="3" y="7" width="18" height="14" rx="2.5"/><path d="M9 11v4M15 11v4"/>', "ico-sm"),
    "coach": svg_ico('<path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.4-4.1-1L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12z"/><path d="M12 8.2l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3z"/>', "ico-sm"),
    "key": svg_ico('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M19 4l2 2"/>', "ico-sm"),
    "send": svg_ico('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>', "ico-sm"),
    "trash": svg_ico('<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>', "ico-sm"),
    "sidebar": svg_ico('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>', "ico-sm"),
}


def build():
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}
    sync_service.refresh_dynamic_countdowns(cache)

    journal = json.loads(JOURNAL_PATH.read_text(encoding="utf-8")) if JOURNAL_PATH.exists() else []
    gear = json.loads(GEAR_PATH.read_text(encoding="utf-8")) if GEAR_PATH.exists() else []
    for g in gear:
        g["done"] = bool(g.get("done", g.get("checked", False)))

    gps_map = cache.get("gps_tracks")
    if not gps_map:
        raw_gps = gps_tracks.load_gps_cache()
        gps_map = {k: v for k, v in raw_gps.items() if isinstance(v, dict) and not v.get("none")}

    scheduled = cache.get("scheduled_workouts", {})
    all_weeks = weeks_plan.build_all_weeks(scheduled)

    default_assocs = {
        "2026-10-25": "24846907988",
        "2026-10-29": "24895348164",
        "2026-10-30": "24907014727",
        "2026-10-31": "24914348842",
        "2026-11-01": "24926719054",
        "2026-11-02": "24944429530",
        "2026-11-05": "24977183863",
        "2026-11-06": "24989696881",
    }
    associations = dict(default_assocs)
    associations.update(cache.get("workout_associations", {}))

    now = datetime.now()
    cur_week = weeks_plan.get_current_week_num(now.date())
    cur_code = weeks_plan.get_countdown_code(cur_week)
    days_to_cannes = max(0, (weeks_plan.RACE_DATE - now.date()).days)
    tracks_count = len(gps_map)

    all_weeks = adaptive_planner.adapt_current_week(
        all_weeks,
        cur_week,
        cache.get("activities_by_date", {}),
        cache.get("training_readiness", {}),
        cache.get("health", {}),
        cache.get("weather", {}),
        scheduled,
        now_dt=now,
    )

    debriefs = coach_ai.load_debriefs_cache()
    coach_history = coach_ai.load_chat_history()
    coach_memory = coach_ai.load_memory()
    boot_payload = {
        "generatedAt": now.isoformat(),
        "health": cache.get("health", {}),
        "readiness": cache.get("training_readiness", {}),
        "zones": cache.get("hr_zones", {}),
        "activitiesByDate": cache.get("activities_by_date", {}),
        "weeksData": all_weeks,
        "scheduledWorkouts": scheduled,
        "associations": associations,
        "gpsTracks": gps_map,
        "weather": cache.get("weather", {}),
        "journal": journal,
        "gear": gear,
        "debriefs": debriefs,
        "coachHistory": coach_history,
        "coachMemory": coach_memory,
    }

    boot_json = json.dumps(boot_payload, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    css_code = CSS_PATH.read_text(encoding="utf-8")
    js_code = JS_PATH.read_text(encoding="utf-8")
    logo_uri = get_logo_uri()

    html = f"""<!DOCTYPE html>
<html lang="fr" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>ATHLETIC.OS • Virgile Bausset</title>
  <meta name="theme-color" content="#070709">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="ATHLETIC.OS">
  <link rel="manifest" href="manifest.json">
  <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
  <link rel="icon" type="image/png" href="{logo_uri}">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">

  <style>
{css_code}
  </style>
</head>
<body>

  <!-- TOP CARBON MONOCOQUE HEADER -->
  <header class="app-header">
    <div class="header-inner">
      <div style="display:flex;align-items:center;gap:10px;min-width:0">
        <button type="button" id="btn-toggle-sidebar" class="btn btn-icon desktop-sidebar-toggle" onclick="toggleSidebar()" title="Masquer / afficher le menu latéral">
          {ICO["sidebar"]}
        </button>
        <div class="brand-cluster" onclick="switchView('cockpit')" style="cursor:pointer">
          <div class="brand-logo">
            <img src="{logo_uri}" alt="Athletic.os">
          </div>
          <div class="brand-titles">
            <div class="brand-name">
              <span>ATHLETIC.OS</span>
              <span class="brand-dot" title="Garmin Connect Live"></span>
            </div>
            <div id="header-live-meta" class="brand-meta mono">{cur_code} • J-{days_to_cannes} Cannes</div>
          </div>
        </div>
      </div>

      <!-- RIGHT TELEMETRY & ACTIONS -->
      <div class="header-actions">
        <button type="button" id="header-weather-pill" class="weather-pill" onclick="openWeatherModal()" title="Météo &amp; conditions outdoor en direct">
          {ICO["cloud"]} <span class="num">Lausanne</span>
        </button>

        <button type="button" class="btn btn-wrapped" onclick="openWrappedModal()" title="Ouvrir ton Récap Annuel 2026">
          {ICO["sparkles"]}
          <span>2026<span class="wrapped-label-long"> Récap</span></span>
        </button>

        <button type="button" id="btn-carbon-finish" class="btn btn-icon" onclick="toggleTheme()" title="Alterner trame Carbone 3K Twill / Carbone UD Brut">
          {ICO["layers"]}
        </button>

        <button type="button" id="btn-sync-garmin" class="btn" onclick="triggerManualSync()" title="Synchroniser Garmin Connect en direct">
          <span id="sync-btn-icon" class="ico ico-sm">{ICO["refresh"]}</span>
          <span id="sync-btn-label" class="mono">Sync</span>
        </button>
      </div>
    </div>
  </header>

  <!-- FLOATING LIQUID GLASS VERTICAL SIDEBAR (LANDSCAPE / DESKTOP) -->
  <aside id="app-sidebar" class="app-sidebar" aria-label="Menu latéral">
    <nav id="primary-nav-rail" class="nav-rail-wrap desktop-nav vertical-nav no-scrollbar" aria-label="Navigation principale">
      <div id="primary-nav-indicator" class="nav-indicator"></div>
      <button type="button" class="nav-btn active" data-view="cockpit" onclick="switchView('cockpit')">
        {ICO["cockpit"]}<span>Cockpit</span>
      </button>
      <button type="button" class="nav-btn" data-view="program" onclick="switchView('program')">
        {ICO["calendar"]}<span>Programme</span><span id="nav-badge-week" class="nav-badge mono">{cur_code}</span>
      </button>
      <button type="button" class="nav-btn" data-view="map" onclick="switchView('map')">
        {ICO["map"]}<span>Carte GPS</span><span id="nav-badge-tracks" class="nav-badge mono">{tracks_count}</span>
      </button>
      <button type="button" class="nav-btn" data-view="analytics" onclick="switchView('analytics')">
        {ICO["chart"]}<span>Analytique</span>
      </button>
      <button type="button" class="nav-btn" data-view="physiology" onclick="switchView('physiology')">
        {ICO["heart"]}<span>Physiologie</span>
      </button>
      <button type="button" class="nav-btn" data-view="workspace" onclick="switchView('workspace')">
        {ICO["book"]}<span>Carnet</span>
      </button>
      <button type="button" class="nav-btn" data-view="coach" onclick="switchView('coach')">
        {ICO["coach"]}<span>Coach IA</span>
      </button>
    </nav>
  </aside>

  <!-- MAIN WORKSPACE -->
  <main class="app-main">

    <!-- VIEW 1: COCKPIT -->
    <section id="view-cockpit" class="view-section active">
      <div class="stack-lg">
        <div class="cockpit-top-grid">
          <div id="cockpit-readiness-card" class="card card-interactive" onclick="switchView('physiology')"></div>
          <div id="cockpit-today-card" class="card"></div>
          <div id="cockpit-target-card" class="card"></div>
        </div>

        <div class="cockpit-bottom-grid">
          <div id="cockpit-week-card" class="card"></div>

          <div class="card stack-md">
            <div class="card-header" style="margin-bottom:2px">
              <div>
                <div class="card-eyebrow">{ICO["route"]} Cartographie GPS &amp; Flux Garmin</div>
                <div class="card-title">Tracés récents &amp; dernières activités</div>
              </div>
              <button type="button" class="btn btn-sm" onclick="switchView('map')">
                <span>Explorer {tracks_count} tracés</span> {ICO["arrow"]}
              </button>
            </div>

            <div onclick="switchView('map')" style="height:178px;border-radius:11px;overflow:hidden;border:1px solid var(--border-subtle);position:relative;cursor:pointer">
              <div id="mini-gps-map"></div>
              <span class="tag tag-neutral mono" style="position:absolute;bottom:8px;right:8px;z-index:20;background:rgba(9,9,11,0.82)">Cliquer pour ouvrir la carte plein écran ↗</span>
            </div>

            <div id="cockpit-recent-list" class="stack-sm"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- VIEW 2: PROGRAMME 26 SEMAINES (S-25 -> S-0) -->
    <section id="view-program" class="view-section">
      <div class="stack-md">
        <div class="card" style="padding:12px 15px">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
            <span class="card-eyebrow" style="min-width:0">{ICO["calendar"]} 26 semaines • S-25 ➔ S-0 Cannes L</span>
            <button type="button" class="btn btn-sm" onclick="renderProgramView({cur_week})">Semaine {cur_code}</button>
          </div>
          <div id="program-weeks-rail" class="no-scrollbar" style="display:flex;align-items:center;gap:6px;overflow-x:auto;padding-bottom:2px"></div>
        </div>

        <div id="program-week-detail"></div>
      </div>
    </section>

    <!-- VIEW 3: CARTE GPS INTERACTIVE (292 TRACÉS RÉELS) -->
    <section id="view-map" class="view-section">
      <div class="map-layout">
        <aside class="card map-sidebar" style="padding:15px">
          <div>
            <div class="card-eyebrow">{ICO["route"]} Exploration Cartographique</div>
            <div class="card-title">Tous tes tracés GPS Garmin</div>
            <div id="map-filter-summary" class="mono" style="font-size:0.72rem;color:var(--ink-2);margin-top:3px">{tracks_count} tracés synchronisés</div>
          </div>

          <select id="map-region-select" class="select" onchange="setMapFilter('region', this.value)"></select>

          <div style="display:flex;flex-wrap:wrap;gap:5px">
            <button type="button" class="btn btn-sm btn-primary" data-map-sport="all" onclick="setMapFilter('sport','all')">Tous</button>
            <button type="button" class="btn btn-sm" data-map-sport="run" onclick="setMapFilter('sport','run')">Course</button>
            <button type="button" class="btn btn-sm" data-map-sport="bike" onclick="setMapFilter('sport','bike')">Vélo</button>
            <button type="button" class="btn btn-sm" data-map-sport="water" onclick="setMapFilter('sport','water')">Kite &amp; Voile</button>
            <button type="button" class="btn btn-sm" data-map-sport="alpine" onclick="setMapFilter('sport','alpine')">Ski &amp; Montagne</button>
          </div>

          <div style="display:flex;gap:5px">
            <button type="button" class="btn btn-sm btn-primary" style="flex:1" data-map-year="all" onclick="setMapFilter('year','all')">2024–26</button>
            <button type="button" class="btn btn-sm" style="flex:1" data-map-year="2026" onclick="setMapFilter('year','2026')">2026</button>
            <button type="button" class="btn btn-sm" style="flex:1" data-map-year="2025" onclick="setMapFilter('year','2025')">2025</button>
            <button type="button" class="btn btn-sm" style="flex:1" data-map-year="2024" onclick="setMapFilter('year','2024')">2024</button>
          </div>

          <div id="map-tracks-list" class="map-track-list"></div>
        </aside>

        <div class="map-stage">
          <div class="map-floating-top">
            <div class="map-glass-bar">
              <button type="button" class="btn btn-sm" onclick="focusLausanneMap()">Lausanne • Léman</button>
              <button type="button" class="btn btn-sm" onclick="setMapFilter('region','Golfe de St-Tropez • Var')">St-Tropez • Var</button>
              <button type="button" class="btn btn-sm" onclick="setMapFilter('region','Hyères • Almanarre')">Hyères</button>
              <button type="button" class="btn btn-sm" onclick="setMapFilter('region','Sal • Cap-Vert')">Cap-Vert</button>
              <button type="button" class="btn btn-sm" onclick="focusWorldMap()">Vue Monde</button>
            </div>

            <div class="map-glass-bar">
              <button type="button" class="btn btn-sm btn-primary" data-map-style="dark" onclick="setMapFilter('style','dark')">Carbone</button>
              <button type="button" class="btn btn-sm" data-map-style="sat" onclick="setMapFilter('style','sat')">Satellite</button>
              <button type="button" class="btn btn-sm" data-map-style="topo" onclick="setMapFilter('style','topo')">Relief Topo</button>
            </div>
          </div>

          <div id="gps-map-canvas"></div>
          <div id="map-track-inspector" class="map-inspector hidden"></div>
        </div>
      </div>
    </section>

    <!-- VIEW 4: ANALYTIQUE & CALENDRIER ANNUEL -->
    <section id="view-analytics" class="view-section">
      <div class="stack-lg">
        <div id="analytics-stats-container"></div>
        <div id="analytics-trends-container"></div>
        <div id="analytics-calendar-container"></div>
      </div>
    </section>

    <!-- VIEW 5: PHYSIOLOGIE & ZONES %FCR -->
    <section id="view-physiology" class="view-section">
      <div id="physiology-container"></div>
    </section>

    <!-- VIEW 6: CARNET DE BORD & MATÉRIEL TRIATHLON -->
    <section id="view-workspace" class="view-section">
      <div class="grid-2" style="align-items:start">
        <!-- CARNET DE BORD -->
        <div class="card stack-md">
          <div class="card-header" style="margin-bottom:0">
            <div>
              <div class="card-eyebrow">{ICO["book"]} Carnet d'entraînement synchronisé</div>
              <div class="card-title">Débriefings, sensations &amp; RPE</div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              <button type="button" class="btn btn-sm btn-primary" data-jfilter="all" onclick="setJournalFilter('all')">Tous</button>
              <button type="button" class="btn btn-sm" data-jfilter="run" onclick="setJournalFilter('run')">CàP</button>
              <button type="button" class="btn btn-sm" data-jfilter="bike" onclick="setJournalFilter('bike')">Vélo</button>
              <button type="button" class="btn btn-sm" data-jfilter="swim" onclick="setJournalFilter('swim')">Nat</button>
            </div>
          </div>

          <div class="bio-tile" style="padding:13px;gap:9px">
            <div class="grid-3">
              <input type="date" id="j-input-date" class="input mono">
              <select id="j-input-sport" class="select">
                <option value="run">Course à pied</option>
                <option value="bike">Vélo</option>
                <option value="swim">Natation</option>
                <option value="ski">Ski / Montagne</option>
                <option value="sail">Voile / Glisse</option>
                <option value="rest">Récupération</option>
              </select>
              <select id="j-input-rpe" class="select mono">
                <option value="4">RPE 4/10 • Facile</option>
                <option value="6">RPE 6/10 • Modéré</option>
                <option value="7" selected>RPE 7/10 • Soutenu</option>
                <option value="8">RPE 8/10 • Exigeant</option>
                <option value="9">RPE 9/10 • Maximal</option>
              </select>
            </div>
            <input type="text" id="j-input-title" class="input" placeholder="Titre de la séance...">
            <textarea id="j-input-notes" rows="2" class="textarea" placeholder="Allure, sensations musculaires, météo, enseignements techniques..."></textarea>
            <div style="display:flex;justify-content:flex-end">
              <button type="button" class="btn btn-primary btn-sm" onclick="submitJournalEntry()">{ICO["plus"]}<span>Enregistrer la note</span></button>
            </div>
          </div>

          <div id="workspace-journal-list" class="stack-sm"></div>
        </div>

        <!-- CHECKLIST ÉQUIPEMENT TRIATHLON -->
        <div class="card stack-md">
          <div class="card-header" style="margin-bottom:0">
            <div>
              <div class="card-eyebrow">{ICO["bag"]} Logistique Cannes International Triathlon L</div>
              <div class="card-title">Inventaire matériel &amp; parc T1 / T2</div>
            </div>
            <span id="gear-header-badge" class="tag tag-ok mono">0 / 0</span>
          </div>

          <div class="bar-track" style="height:6px"><div id="gear-header-bar" class="bar-fill" style="width:0%;background:var(--c-ok)"></div></div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="display:flex;gap:5px">
              <button type="button" class="btn btn-sm btn-primary" data-gfilter="all" onclick="setGearFilter('all')">Tout</button>
              <button type="button" class="btn btn-sm" data-gfilter="pending" onclick="setGearFilter('pending')">À prévoir</button>
              <button type="button" class="btn btn-sm" data-gfilter="critical" onclick="setGearFilter('critical')">Prioritaires</button>
            </div>
          </div>

          <div style="display:flex;gap:6px;align-items:center">
            <select id="gear-new-cat" class="select" style="width:118px;flex-shrink:0">
              <option value="swim">Natation</option>
              <option value="bike">Vélo</option>
              <option value="run">Course</option>
              <option value="other">Transition</option>
            </select>
            <input type="text" id="gear-new-label" class="input" style="flex:1;min-width:0" placeholder="Ajouter un équipement..." onkeydown="if(event.key==='Enter')addCustomGearItem()">
            <button type="button" class="btn btn-sm" style="flex-shrink:0" onclick="addCustomGearItem()">{ICO["plus"]}<span>Ajouter</span></button>
          </div>

          <div id="workspace-gear-container" class="stack-sm"></div>
        </div>
      </div>
    </section>

    <!-- VIEW 7: COACH IA (GEMINI 4 HYDROGEN) -->
    <section id="view-coach" class="view-section">
      <div class="coach-layout">
        <!-- SIDEBAR CONTEXTE & DEBRIEFS AUTO -->
        <aside class="card coach-sidebar stack-md">
          <div class="card-header" style="margin-bottom:0">
            <div>
              <div class="card-eyebrow">{ICO["coach"]} Coach Triathlon IA</div>
              <div class="card-title">Gemini 4 • Contexte Live</div>
            </div>
            <button type="button" class="btn btn-icon btn-sm" onclick="toggleCoachSettings()" title="Configurer la clé API Gemini">
              {ICO["key"]}
            </button>
          </div>

          <div id="coach-status-pill" class="coach-status-bar mono"></div>

          <div id="coach-settings-panel" class="bio-tile hidden" style="padding:11px;gap:8px">
            <div style="font-size:0.71rem;font-weight:650;color:var(--ink-1)">Clé API Google AI Studio (Gemini)</div>
            <div style="font-size:0.68rem;color:var(--ink-3);line-height:1.4">
              Stockée uniquement dans ton navigateur (localStorage). Sur Mac, tu peux aussi la mettre dans <code>.env</code> (<code>GEMINI_API_KEY=...</code>).
            </div>
            <input type="password" id="coach-api-key-input" class="input mono" placeholder="AIza..." autocomplete="off">
            <div style="display:flex;justify-content:flex-end;gap:6px">
              <button type="button" class="btn btn-sm" onclick="clearCoachApiKey()">Effacer</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="saveCoachApiKey()">Enregistrer</button>
            </div>
          </div>

          <div id="coach-context-snapshot" class="bio-tile" style="padding:11px;gap:6px"></div>

          <div class="stack-sm">
            <div class="card-eyebrow" style="display:flex;align-items:center;justify-content:space-between">
              <span>Mémoire partagée (Coach ↔ Antigravity)</span>
              <span id="coach-memory-count" class="mono" style="color:var(--ink-3)">0</span>
            </div>
            <div style="display:flex;gap:5px">
              <input type="text" id="coach-memory-input" class="input" style="font-size:0.72rem;padding:6px 8px" placeholder="Ex: Examen EPFL semaine pro..." onkeydown="if(event.key==='Enter')addCoachMemory()">
              <button type="button" class="btn btn-sm" onclick="addCoachMemory()" title="Ajouter en mémoire">{ICO["plus"]}</button>
            </div>
            <div id="coach-memory-list" class="stack-sm"></div>
          </div>

          <div class="stack-sm">
            <div class="card-eyebrow" style="display:flex;align-items:center;justify-content:space-between">
              <span>Debriefs automatiques récents</span>
              <span id="coach-debrief-count" class="mono" style="color:var(--ink-3)">0</span>
            </div>
            <div id="coach-debriefs-list" class="stack-sm"></div>
          </div>
        </aside>

        <!-- CHAT INTERACTIF -->
        <div class="card coach-chat-card">
          <div class="coach-chat-header">
            <div>
              <div class="card-eyebrow">{ICO["sparkles"]} Session de coaching</div>
              <div id="coach-focus-label" class="card-title" style="font-size:0.95rem">Questions générales &amp; séance du jour</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-sm" id="btn-open-antigravity" onclick="openCoachInAntigravity()" title="Exporter l'historique et continuer dans Antigravity">
                {ICO["arrow"]}<span>Antigravity</span>
              </button>
              <button type="button" class="btn btn-sm" onclick="resetCoachChat()" title="Nouvelle conversation">
                {ICO["trash"]}<span>Nouveau</span>
              </button>
            </div>
          </div>

          <div id="coach-quick-chips" class="coach-chips-row no-scrollbar"></div>

          <div id="coach-messages" class="coach-messages"></div>

          <div class="coach-composer">
            <textarea id="coach-input" rows="2" class="textarea coach-textarea" placeholder="Pose ta question au Coach (debrief de séance, adaptation vélo/CàP, récup, nutrition Cannes)..." onkeydown="handleCoachKeydown(event)"></textarea>
            <button type="button" id="coach-send-btn" class="btn btn-primary coach-send-btn" onclick="sendCoachMessage()">
              {ICO["send"]}<span>Envoyer</span>
            </button>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- MOBILE FIXED BOTTOM CARBON NAVIGATION -->
  <nav id="mobile-nav-rail" class="mobile-bottom-nav" aria-label="Navigation mobile">
    <div id="mobile-nav-indicator" class="mob-nav-indicator"></div>
    <button type="button" class="mob-tab active" data-view="cockpit" onclick="switchView('cockpit')">{ICO["cockpit"]}<span>Cockpit</span></button>
    <button type="button" class="mob-tab" data-view="program" onclick="switchView('program')">{ICO["calendar"]}<span>Plan</span></button>
    <button type="button" class="mob-tab" data-view="map" onclick="switchView('map')">{ICO["map"]}<span>Carte</span></button>
    <button type="button" class="mob-tab" data-view="analytics" onclick="switchView('analytics')">{ICO["chart"]}<span>Stats</span></button>
    <button type="button" class="mob-tab" data-view="physiology" onclick="switchView('physiology')">{ICO["heart"]}<span>Zones</span></button>
    <button type="button" class="mob-tab" data-view="workspace" onclick="switchView('workspace')">{ICO["book"]}<span>Carnet</span></button>
    <button type="button" class="mob-tab" data-view="coach" onclick="switchView('coach')">{ICO["coach"]}<span>Coach</span></button>
  </nav>

  <!-- FLOATING CURSOR TOOLTIP -->
  <div id="floating-tooltip" class="floating-tooltip"></div>

  <!-- MODAL 1: WORKOUT & GARMIN ACTIVITY DETAIL -->
  <div id="workout-modal" class="modal-backdrop" onclick="if(event.target===this)closeModal('workout-modal')">
    <div id="workout-modal-body" class="modal-sheet"></div>
  </div>

  <!-- MODAL 2: LIVE WEATHER & OUTDOOR CONDITIONS -->
  <div id="weather-modal" class="modal-backdrop" onclick="if(event.target===this)closeModal('weather-modal')">
    <div id="weather-modal-body" class="modal-sheet"></div>
  </div>

  <!-- MODAL 3: GARMIN STRUCTURED WORKOUT EXPORT (.FIT / .JSON / MAC) -->
  <div id="export-modal" class="modal-backdrop" onclick="if(event.target===this)closeModal('export-modal')">
    <div id="export-modal-body" class="modal-sheet" style="max-width:540px"></div>
  </div>

  <!-- MODAL 4: 2026 WRAPPED / RÉCAP ANNUEL (INSTAGRAM STORIES CARBON EDITION) -->
  <div id="wrapped-overlay" class="wrapped-overlay" onclick="if(event.target===this)closeWrappedModal()">
    <button type="button" class="story-nav-arrow" onclick="stepWrapped(-1)" aria-label="Slide précédente">{ICO["chevL"]}</button>

    <div class="story-frame"
         onpointerdown="setWrappedPaused(true)"
         onpointerup="setWrappedPaused(false)"
         onpointerleave="setWrappedPaused(false)">
      <div id="story-bg" class="story-bg"></div>

      <div>
        <div id="story-progress-row" class="story-progress-row"></div>
        <div class="story-top-meta">
          <span id="story-slide-tag" class="mono" style="font-weight:700;letter-spacing:0.06em">ATHLETIC.OS 2026</span>
          <div style="display:flex;align-items:center;gap:8px">
            <span id="story-counter" class="mono">1 / 6</span>
            <button type="button" class="btn btn-icon btn-sm" style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.16);color:#fff;width:28px;height:28px" onclick="event.stopPropagation();closeWrappedModal()">
              {ICO["close"]}
            </button>
          </div>
        </div>
      </div>

      <div id="story-body" class="story-body" onclick="const r=this.getBoundingClientRect(); if(event.clientX - r.left < r.width * 0.33) stepWrapped(-1); else stepWrapped(1);"></div>

      <div class="story-footer">
        <span class="mono">ATHLETIC.OS • FULL CARBON</span>
        <span>Maintenir pour mettre en pause • Flèches ← / →</span>
      </div>
    </div>

    <button type="button" class="story-nav-arrow" onclick="stepWrapped(1)" aria-label="Slide suivante">{ICO["chevR"]}</button>
  </div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script>
window.__ATHLETIC_BOOT__ = {boot_json};
  </script>
  <script>
{js_code}
  </script>
</body>
</html>
"""

    HUB_PATH.write_text(html, encoding="utf-8")
    HUB_PATH.parent.mkdir(parents=True, exist_ok=True)

    # Génération de docs/widget.json (~1 Ko) pour les widgets Scriptable (iPhone & Mac)
    try:
        acts_by_date = cache.get("activities_by_date", {})
        today_str = now.strftime("%Y-%m-%d")
        month_key = now.strftime("%Y-%m")
        month_names_fr = ["", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]
        m_acts = [a for d, lst in acts_by_date.items() if d.startswith(month_key) for a in (lst if isinstance(lst, list) else [lst])]
        m_dist = round(sum(float(a.get("dist_km") or 0) for a in m_acts), 1)
        m_hours = round(sum(float(a.get("dur_min") or 0) for a in m_acts) / 60.0, 1)
        m_elev = int(sum(int(a.get("elev_m") or 0) for a in m_acts))

        cur_w_obj = all_weeks.get(cur_week) or all_weeks.get(str(cur_week)) or {}
        week_days_out = []
        today_out = None
        for d in cur_w_obj.get("days", []):
            fd = d.get("fullDate", "")
            d_acts = acts_by_date.get(fd, [])
            if isinstance(d_acts, dict):
                d_acts = [d_acts]
            # Auto-match non-commute activity
            matched = None
            assoc_id = associations.get(fd)
            if assoc_id and assoc_id != "__NONE__":
                matched = next((a for a in d_acts if str(a.get("id")) == str(assoc_id)), None)
            if not matched and d_acts:
                non_c = [a for a in d_acts if not any(k in (a.get("name") or "").lower() for k in ["velib", "vélib", "trajet", "commute"])]
                matched = non_c[0] if non_c else d_acts[0]
            is_done = bool(matched) or (d.get("type") == "done")
            item = {
                "date": fd,
                "day": (d.get("dayName") or "")[:3],
                "num": (d.get("date") or "").split(" ")[0],
                "type": matched.get("type") if matched else d.get("type", "rest"),
                "title": (matched.get("name") if matched else d.get("title", "")),
                "volume": d.get("volume", ""),
                "done": is_done,
                "is_today": fd == today_str,
                "adapted": bool(d.get("adapted")),
                "adapt_reason": d.get("adapt_reason", ""),
            }
            week_days_out.append(item)
            if fd == today_str:
                today_out = {
                    "date": fd,
                    "day_name": d.get("dayName", ""),
                    "type": item["type"],
                    "title": d.get("title", ""),
                    "detail": d.get("detail", ""),
                    "volume": d.get("volume", ""),
                    "done": is_done,
                    "adapted": bool(d.get("adapted")),
                    "adapt_reason": d.get("adapt_reason", ""),
                    "done_name": matched.get("name", "") if matched else "",
                    "done_metrics": matched.get("metrics", "") if matched else "",
                }

        h = cache.get("health", {})
        tr = cache.get("training_readiness", {})
        rec = (tr.get("factors") or {}).get("recovery_time", {})
        w_cur = (cache.get("weather") or {}).get("current", {})

        widget_payload = {
            "updated_at": now.isoformat(),
            "cannes": {
                "race_date": "2027-04-25",
                "days_left": days_to_cannes,
                "week_code": cur_code,
                "week_num": cur_week,
                "total_weeks": weeks_plan.TOTAL_WEEKS,
            },
            "month": {
                "name": month_names_fr[now.month],
                "year": now.year,
                "sessions": len(m_acts),
                "dist_km": m_dist,
                "hours": m_hours,
                "elev_m": m_elev,
            },
            "today": today_out,
            "week_days": week_days_out,
            "readiness": {
                "morning": tr.get("morning_score"),
                "current": tr.get("current_score"),
                "label": tr.get("current_label") or tr.get("morning_label") or "",
                "recovery_anchor_utc": tr.get("recovery_anchor_utc") or rec.get("anchor_utc"),
                "recovery_anchor_minutes": tr.get("recovery_anchor_minutes") if tr.get("recovery_anchor_minutes") is not None else rec.get("anchor_minutes", 0),
                "recovery_formatted": rec.get("formatted", "0h"),
                "hrv": h.get("hrv_last_night"),
                "rhr": h.get("resting_hr"),
                "sleep": h.get("sleep_str"),
                "acute_tl": h.get("acute_tl"),
                "body_battery": h.get("body_battery_current"),
                "streak_weeks": h.get("streak_weeks"),
            },
            "weather": {
                "temp": w_cur.get("temperature_2m"),
                "wind": w_cur.get("wind_speed_10m"),
                "code": w_cur.get("weather_code"),
                "is_day": w_cur.get("is_day"),
            },
        }
        widget_path = HUB_PATH.parent / "widget.json"
        widget_path.write_text(json.dumps(widget_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"widget.json généré ({widget_path.stat().st_size} octets)")
    except Exception as we:
        print("Notice widget.json :", we)

    print(f"ATHLETIC.OS Carbon Monocoque généré ({len(html) // 1024} Ko, {tracks_count} tracés GPS embarqués) !")


if __name__ == "__main__":
    build()
