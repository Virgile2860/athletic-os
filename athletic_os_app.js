/* ==========================================================================
   ATHLETIC.OS — CLIENT ENGINE (ZERO EMOJI, 100% DYNAMIC, 60FPS INTERACTIVE)
   ========================================================================== */
(function () {
  "use strict";

  const BOOT = window.__ATHLETIC_BOOT__ || {};
  const IS_LOCAL_SERVER = (location.hostname === "127.0.0.1" || location.hostname === "localhost");
  const SERVER_URL = IS_LOCAL_SERVER ? "http://127.0.0.1:8765" : "";
  const TOTAL_PLAN_WEEKS = 26;
  const RACE_DATE_YMD = [2027, 3, 25]; // 25 April 2027 (0-indexed month)
  const PLAN_START_YMD = [2026, 9, 26]; // 26 Oct 2026

  const MONTH_NAMES_FR = [
    "", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];
  const MONTH_SHORT_FR = ["", "Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
  const DAY_NAMES_FR = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const DAY_SHORT_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

  // ==========================================================================
  // 1. VECTOR SVG ICON SYSTEM (ZERO EMOJIS IN UI)
  // ==========================================================================
  const SVG_PATHS = {
    cockpit: '<rect x="3" y="3" width="7" height="9" rx="1.8"/><rect x="14" y="3" width="7" height="5" rx="1.8"/><rect x="14" y="12" width="7" height="9" rx="1.8"/><rect x="3" y="16" width="7" height="5" rx="1.8"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H13a3.5 3.5 0 0 0 0-7h-2a3.5 3.5 0 0 1 0-7h4.5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    heart: '<path d="M19.5 12.6L12 20l-7.5-7.4A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.6z"/>',
    pulse: '<path d="M2 12h4l2.5-6 4 12 2.5-6h7"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    run: '<circle cx="14.5" cy="4.5" r="2"/><path d="M8 9.5l3-1.5 3.5 2 2.5 2.5M11 8l-2 5.5 4 2.5 1.5 5M9 13.5l-4.5 2.5"/>',
    bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h2l1.5 11.5M5.5 17.5L10 9h5l-3.5 8.5H5.5zM9 9L7.5 6H11"/>',
    swim: '<circle cx="16.5" cy="6.5" r="2"/><path d="M4 14l4.5-3.5 3.5 2 4-3.5M2 18c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0M2 21.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/>',
    kite: '<path d="M12 3l8 6-8 12L4 9l8-6z"/><path d="M4 9h16M12 3v18"/>',
    sail: '<path d="M12 3v14M12 4l7 11h-7M12 6L6 15h6M3 19h18l-2 2H5l-2-2z"/>',
    ski: '<path d="M3 20l8.5-14L16 13l2.5-4L22 20H3z"/><path d="M8.5 11l3 2 2.5-2"/>',
    hike: '<path d="M13 4a2 2 0 1 0 0 .01M7 21l3-9 3 3v6M10 12l2-4 4 3M17 8v13"/>',
    strength: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 8.5v7M20.5 8.5v7M6.5 12h11"/>',
    racket: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21M6 10h8M10 6v8"/>',
    rest: '<path d="M12 3a7 7 0 0 0 7 7 7 7 0 0 1-7 7 7 7 0 0 1-7-7 7 7 0 0 0 7-7z"/><path d="M12 17v4M9 21h6"/>',
    trophy: '<path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v5a6 6 0 0 1-12 0V4zM12 15v5M8 20h8"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10.5v3M6 10.5v3M10 10.5v3M14 10.5v3"/>',
    activity: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    cloud: '<path d="M17.5 19H7a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18.3 11.5 3.8 3.8 0 0 1 17.5 19z"/>',
    rain: '<path d="M17.5 16H7a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18.3 8.5 3.8 3.8 0 0 1 17.5 16z"/><path d="M8 19l-1 2.5M12 19l-1 2.5M16 19l-1 2.5"/>',
    snow: '<path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1L19.1 4.9"/>',
    wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2"/>',
    watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V2.5h6V6M9 18v3.5h6V18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    chevLeft: '<path d="M15 18l-6-6 6-6"/>',
    chevRight: '<path d="M9 18l6-6-6-6"/>',
    theme: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    arrowUpRight: '<path d="M7 17L17 7M8 7h9v9"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    bag: '<path d="M6 7V5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2"/><rect x="3" y="7" width="18" height="14" rx="2.5"/><path d="M9 11v4M15 11v4"/>',
    coach: '<path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.4-4.1-1L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12z"/><path d="M12 8.2l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M19 4l2 2"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>'
  };

  function icon(name, extraCls) {
    const p = SVG_PATHS[name] || SVG_PATHS.activity;
    return `<span class="ico ${extraCls || ""}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  }

  function getSportMeta(typeKey, titleHint) {
    const t = String(typeKey || "").toLowerCase();
    const h = String(titleHint || "").toLowerCase();
    if (t === "triathlon" || h.includes("triathlon l")) {
      return { key: "triathlon", name: "Triathlon", short: "Tri", icon: "trophy", hex: "#f59e0b", soft: "var(--c-bike-soft)", tag: "tag-bike" };
    }
    if (t.includes("swim") || h.includes("natation") || h.includes("piscine") || h.includes("eau libre")) {
      return { key: "swim", name: "Natation", short: "Nat", icon: "swim", hex: "#38bdf8", soft: "var(--c-swim-soft)", tag: "tag-swim" };
    }
    if (t.includes("cycl") || t.includes("bike") || t.includes("biking") || h.includes("vélo") || h.includes("venge") || h.includes("vtt")) {
      return { key: "bike", name: "Vélo", short: "Vélo", icon: "bike", hex: "#f59e0b", soft: "var(--c-bike-soft)", tag: "tag-bike" };
    }
    if (t.includes("run") || h.includes("course") || h.includes("càp") || h.includes("footing") || h.includes("seuil")) {
      return { key: "run", name: "Course à pied", short: "CàP", icon: "run", hex: "#f43f5e", soft: "var(--c-run-soft)", tag: "tag-run" };
    }
    if (t.includes("kite") || t.includes("windsurf") || t.includes("surf")) {
      return { key: "kite", name: "Kitesurf & Glisse", short: "Kite", icon: "kite", hex: "#2dd4bf", soft: "var(--c-water-soft)", tag: "tag-water" };
    }
    if (t.includes("boating") || t.includes("sail") || t.includes("assistance") || h.includes("régate") || h.includes("voile")) {
      return { key: "sail", name: "Voile & Régate", short: "Voile", icon: "sail", hex: "#14b8a6", soft: "var(--c-water-soft)", tag: "tag-water" };
    }
    if (t.includes("ski") || h.includes("ski") || h.includes("verbier")) {
      return { key: "ski", name: "Ski Alpin", short: "Ski", icon: "ski", hex: "#a78bfa", soft: "var(--c-alpine-soft)", tag: "tag-alpine" };
    }
    if (t.includes("hike") || t.includes("walk") || h.includes("rando")) {
      return { key: "hike", name: "Montagne & Rando", short: "Rando", icon: "hike", hex: "#a78bfa", soft: "var(--c-alpine-soft)", tag: "tag-alpine" };
    }
    if (t.includes("paddel") || t.includes("padel") || t.includes("tennis")) {
      return { key: "racket", name: "Padel & Raquette", short: "Padel", icon: "racket", hex: "#94a3b8", soft: "var(--c-other-soft)", tag: "tag-neutral" };
    }
    if (t.includes("strength") || t.includes("fitness")) {
      return { key: "strength", name: "Renforcement", short: "Renfo", icon: "strength", hex: "#94a3b8", soft: "var(--c-other-soft)", tag: "tag-neutral" };
    }
    if (t === "rest" || t === "done" || h.includes("repos") || h.includes("révisions")) {
      return { key: "rest", name: "Récupération & EPFL", short: "Repos", icon: "rest", hex: "#71717a", soft: "var(--bg-elev-3)", tag: "tag-neutral" };
    }
    return { key: "other", name: "Multi-activité", short: "Sport", icon: "activity", hex: "#94a3b8", soft: "var(--c-other-soft)", tag: "tag-neutral" };
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripEmojis(str) {
    return String(str || "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  // ==========================================================================
  // 2. APPLICATION STATE
  // ==========================================================================
  const STATE = {
    currentView: "cockpit",
    theme: localStorage.getItem("athletic_os_theme") || "dark",
    sidebarCollapsed: localStorage.getItem("athletic_os_sidebar_collapsed") === "1",
    health: Object.assign({}, BOOT.health || {}),
    readiness: Object.assign({}, BOOT.readiness || {}),
    zones: Object.assign({}, BOOT.zones || {}),
    activitiesByDate: Object.assign({}, BOOT.activitiesByDate || {}),
    weeksData: Object.assign({}, BOOT.weeksData || {}),
    scheduledWorkouts: Object.assign({}, BOOT.scheduledWorkouts || {}),
    gpsTracks: Object.assign({}, BOOT.gpsTracks || {}),
    weather: Object.assign({}, BOOT.weather || {}),
    associations: loadAssociations(BOOT.associations || {}),
    journal: loadJournal(BOOT.journal || []),
    gear: loadGear(BOOT.gear || []),
    debriefs: loadDebriefs(BOOT.debriefs || {}),

    // Coach IA State
    coachChat: loadCoachChat(BOOT.coachHistory || []),
    coachMemory: loadCoachMemory(BOOT.coachMemory || []),
    coachInteractionId: null,
    coachApiKey: loadCoachApiKey(),
    coachServerKey: false,
    coachLoading: false,
    coachFocus: null,

    selectedWeek: null,
    calendarYear: new Date().getFullYear(),
    miniYear: new Date().getFullYear(),
    miniMonth: new Date().getMonth() + 1,
    statPeriod: "month",
    trendMetric: "dist",
    trendGranularity: "week",
    trendBuckets: [],
    breakdownOpen: true,
    gearFilter: "all",
    journalFilter: "all",

    // Map Explorer State
    mapSportFilter: "all",
    mapYearFilter: "all",
    mapRegionFilter: "all",
    mapStyle: "dark",
    selectedTrackId: null,
    decodedPolylines: {},

    // Modals & Wrapped State
    modalDate: null,
    exportWorkout: null,
    wrappedIndex: 0,
    wrappedPaused: false,
    wrappedTimer: null,
    wrappedStartTs: 0,
    wrappedElapsed: 0,

    lastDateStr: "",
    lastSyncMs: 0
  };

  function loadAssociations(defaults) {
    try {
      const s = localStorage.getItem("ATHLETIC_OS_ASSOCIATIONS_v1");
      if (s) return Object.assign({}, defaults, JSON.parse(s));
    } catch (e) {}
    return Object.assign({}, defaults);
  }

  function loadDebriefs(defaults) {
    const base = Object.assign({}, defaults || {});
    try {
      const s = localStorage.getItem("ATHLETIC_OS_DEBRIEFS_v1");
      if (s) return Object.assign(base, JSON.parse(s));
    } catch (e) {}
    return base;
  }

  function saveDebriefs() {
    try {
      localStorage.setItem("ATHLETIC_OS_DEBRIEFS_v1", JSON.stringify(STATE.debriefs));
    } catch (e) {}
  }

  function loadCoachApiKey() {
    try {
      return localStorage.getItem("ATHLETIC_OS_GEMINI_KEY_v1") || "";
    } catch (e) {
      return "";
    }
  }

  function loadCoachChat(defaults) {
    let base = Array.isArray(defaults) ? defaults.slice(-40) : [];
    try {
      const s = localStorage.getItem("ATHLETIC_OS_COACH_CHAT_v1");
      if (s) {
        const arr = JSON.parse(s);
        if (Array.isArray(arr) && arr.length > base.length) return arr.slice(-40);
      }
    } catch (e) {}
    return base;
  }

  function saveCoachChat() {
    try {
      localStorage.setItem("ATHLETIC_OS_COACH_CHAT_v1", JSON.stringify(STATE.coachChat.slice(-40)));
    } catch (e) {}
  }

  function loadCoachMemory(defaults) {
    let base = Array.isArray(defaults) ? defaults.slice(-25) : [];
    try {
      const s = localStorage.getItem("ATHLETIC_OS_COACH_MEMORY_v1");
      if (s) {
        const arr = JSON.parse(s);
        if (Array.isArray(arr) && arr.length > 0) {
          const seen = new Set(base.map(x => String(x.text || "").toLowerCase()));
          arr.forEach(x => {
            const k = String(x.text || "").toLowerCase();
            if (k && !seen.has(k)) { seen.add(k); base.push(x); }
          });
        }
      }
    } catch (e) {}
    return base.slice(-25);
  }

  function saveCoachMemory() {
    try {
      localStorage.setItem("ATHLETIC_OS_COACH_MEMORY_v1", JSON.stringify(STATE.coachMemory.slice(-25)));
    } catch (e) {}
  }

  function saveAssociations() {
    try {
      localStorage.setItem("ATHLETIC_OS_ASSOCIATIONS_v1", JSON.stringify(STATE.associations));
    } catch (e) {}
  }

  function loadJournal(defaults) {
    let entries = Array.isArray(defaults) ? defaults.slice() : [];
    try {
      const s = localStorage.getItem("tri_training_journal_v2");
      if (s) {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const map = new Map();
          entries.forEach(e => map.set(e.id || e.date, e));
          parsed.forEach(e => map.set(e.id || e.date, e));
          entries = Array.from(map.values());
        }
      }
    } catch (e) {}
    return entries.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }

  function saveJournal(pushServer) {
    try {
      localStorage.setItem("tri_training_journal_v2", JSON.stringify(STATE.journal));
    } catch (e) {}
    if (pushServer) {
      fetch(SERVER_URL + "/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(STATE.journal)
      }).catch(() => {});
    }
  }

  function loadGear(defaults) {
    const items = (Array.isArray(defaults) ? defaults : []).map(d => Object.assign({}, d, { done: Boolean(d.done ?? d.checked) }));
    try {
      const s = localStorage.getItem("tri_gear_checklist_v3");
      if (s) {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const byId = new Map(items.map(i => [i.id, i]));
          parsed.forEach(p => {
            const done = Boolean(p.done ?? p.checked);
            if (byId.has(p.id)) {
              byId.get(p.id).done = done;
              byId.get(p.id).checked = done;
            } else if (p.id && p.label) {
              items.push(Object.assign({}, p, { done, checked: done }));
            }
          });
        }
      }
    } catch (e) {}
    return items;
  }

  function saveGear() {
    try {
      localStorage.setItem("tri_gear_checklist_v3", JSON.stringify(STATE.gear));
    } catch (e) {}
    fetch(SERVER_URL + "/api/gear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(STATE.gear)
    }).catch(() => {});
  }

  // ==========================================================================
  // 3. DATE, WEEK & ACTIVITY HELPERS
  // ==========================================================================
  function toYmd(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getTodayStr() {
    return toYmd(new Date());
  }

  function getDaysToCannes() {
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const raceMid = new Date(RACE_DATE_YMD[0], RACE_DATE_YMD[1], RACE_DATE_YMD[2]);
    return Math.max(0, Math.round((raceMid - todayMid) / 86400000));
  }

  function getCountdownCode(weekNum) {
    return `S-${Math.max(0, TOTAL_PLAN_WEEKS - weekNum)}`;
  }

  function getCurrentWeekNumber() {
    const todayStr = getTodayStr();
    for (const [wNum, wData] of Object.entries(STATE.weeksData)) {
      if (wData && Array.isArray(wData.days) && wData.days.some(d => d.fullDate === todayStr)) {
        return parseInt(wNum, 10);
      }
    }
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startMid = new Date(PLAN_START_YMD[0], PLAN_START_YMD[1], PLAN_START_YMD[2]);
    const diffDays = Math.floor((todayMid - startMid) / 86400000);
    if (diffDays < 0) return 1;
    return Math.max(1, Math.min(TOTAL_PLAN_WEEKS, Math.floor(diffDays / 7) + 1));
  }

  function getActivitiesForDate(dateStr) {
    const v = STATE.activitiesByDate[dateStr];
    if (!v) return [];
    return Array.isArray(v) ? v : [v];
  }

  function getAllActivities() {
    const out = [];
    for (const k of Object.keys(STATE.activitiesByDate)) {
      const arr = getActivitiesForDate(k);
      for (const a of arr) out.push(a);
    }
    return out.sort((a, b) => String(b.startTime || b.date || "").localeCompare(String(a.startTime || a.date || "")));
  }

  function isCommuteActivity(act) {
    if (!act) return false;
    const n = String(act.name || "").toLowerCase();
    return ["velib", "vélib", "trajet", "commute", "vélotaf", "velo taff"].some(kw => n.includes(kw));
  }

  function isActivityMatchingWorkout(plannedType, act) {
    if (!act || isCommuteActivity(act)) return false;
    const p = String(plannedType || "").toLowerCase();
    if (!p || p === "rest" || p.includes("repos")) return false;
    const aMeta = getSportMeta(act.type, act.name);
    if (p.includes("swim") || p.includes("nat")) return aMeta.key === "swim";
    if (p.includes("bike") || p.includes("cycl") || p.includes("vélo")) return aMeta.key === "bike" || aMeta.key === "ski";
    if (p.includes("run") || p.includes("càp")) return aMeta.key === "run";
    if (p.includes("triathlon") || p.includes("brick")) return ["swim", "bike", "run"].includes(aMeta.key);
    if (p.includes("ski")) return aMeta.key === "ski";
    if (p.includes("sail")) return aMeta.key === "sail";
    return true;
  }

  function resolveAssociatedActivity(dateStr, plannedDay, dayActs) {
    if (!dayActs || dayActs.length === 0) return null;
    const assocId = STATE.associations[dateStr];
    if (assocId === "__NONE__") return null;
    if (assocId) {
      const found = dayActs.find(a => String(a.id) === String(assocId));
      if (found) return found;
    }
    const pType = plannedDay ? plannedDay.type : "";
    if (pType === "done") {
      const nonCommute = dayActs.filter(a => !isCommuteActivity(a));
      return nonCommute[0] || dayActs[0];
    }
    for (const a of dayActs) {
      if (isActivityMatchingWorkout(pType, a)) return a;
    }
    return null;
  }

  function applyScheduledWorkouts(schedMap) {
    if (!schedMap || typeof schedMap !== "object") return;
    STATE.scheduledWorkouts = Object.assign({}, STATE.scheduledWorkouts, schedMap);
    for (const w of Object.values(STATE.weeksData)) {
      if (!w || !Array.isArray(w.days)) continue;
      w.days.forEach(d => {
        const list = STATE.scheduledWorkouts[d.fullDate];
        if (Array.isArray(list) && list.length > 0) {
          const sw = list[0];
          const meta = getSportMeta(sw.sport, sw.title);
          const durMin = Math.round((sw.estimatedDurationInSecs || 0) / 60);
          const cleanTitle = stripEmojis(sw.title || "Séance structurée");
          d.type = meta.key === "other" ? "run" : meta.key;
          d.title = cleanTitle;
          d.detail = `Séance programmée sur Garmin Connect${durMin ? " • ~" + durMin + " min" : ""}`;
          d.badge = "Sync Garmin";
          if (durMin) d.volume = `~${durMin} min`;
        }
      });
    }
  }

  function formatDurationMin(mins) {
    const m = Math.round(Number(mins || 0));
    if (m <= 0) return "0 min";
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem > 0 ? `${h}h${String(rem).padStart(2, "0")}` : `${h}h`;
  }

  function formatHoursDecimal(mins) {
    const h = Number(mins || 0) / 60;
    return h >= 10 ? `${h.toFixed(1)} h` : `${h.toFixed(1)} h`;
  }

  // ==========================================================================
  // 4. LIVE RECOVERY & TRAINING READINESS ENGINE
  // ==========================================================================
  function formatRecoveryMinutes(remMin) {
    if (!remMin || remMin <= 0) return "0h";
    const h = Math.floor(remMin / 60);
    const m = remMin % 60;
    if (h === 0) return `${m} min`;
    return `${h}h${String(m).padStart(2, "0")}`;
  }

  function computeLiveTelemetry() {
    const h = STATE.health || {};
    const r = STATE.readiness || {};
    const factors = r.factors || {};
    const rec = Object.assign({}, factors.recovery_time || {});

    const anchorUtc = r.recovery_anchor_utc || rec.anchor_utc;
    const anchorMin = Number(r.recovery_anchor_minutes ?? rec.anchor_minutes ?? 0);

    if (anchorUtc && anchorMin >= 0) {
      const anchorMs = Date.parse(anchorUtc);
      if (!Number.isNaN(anchorMs)) {
        const elapsedMin = Math.max(0, (Date.now() - anchorMs) / 60000);
        const remMin = Math.max(0, Math.round(anchorMin - elapsedMin));
        const remHours = Math.round(remMin / 60);
        rec.remaining_minutes = remMin;
        rec.hours = remHours;
        rec.formatted = formatRecoveryMinutes(remMin);
        rec.percent = Math.max(5, Math.min(100, Math.round(100 - (remMin / (72 * 60)) * 95)));
        if (remMin === 0) rec.status = "Complète";
        else if (remHours <= 14) rec.status = "Fin proche";
        else if (remHours <= 36) rec.status = "En cours";
        else rec.status = "Assimilation";
      }
    }

    const morningScore = Number(r.morning_score ?? 85);
    const morningLabel = r.morning_label || "Élevée";
    const bbCur = Number(h.body_battery_current ?? 75);
    const bbWake = Number(h.body_battery_wake ?? 100);
    const remMin = Number(rec.remaining_minutes ?? (rec.hours || 0) * 60);
    const recPct = Number(rec.percent ?? 90);

    let liveScore = Number(r.current_score ?? morningScore);
    let liveLabel = r.current_label || morningLabel;
    const rawP = r.raw_factor_percents || {};

    if (r.recovery_source === "post_activity_fit" || bbCur < 60) {
      const slpP = Number(rawP.sleep ?? 85);
      const hrvP = Number(rawP.hrv ?? 90);
      const acwrP = Number(rawP.acwr ?? 95);
      const shP = Number(rawP.sleep_history ?? 80);
      const stP = Number(rawP.stress_history ?? 85);
      liveScore = Math.max(1, Math.min(100, Math.round(
        0.24 * recPct + 0.20 * bbCur + 0.18 * slpP + 0.16 * hrvP + 0.12 * acwrP + 0.05 * shP + 0.05 * stP
      )));
      if (liveScore >= 95) liveLabel = "Optimale";
      else if (liveScore >= 75) liveLabel = "Élevée";
      else if (liveScore >= 50) liveLabel = "Modérée";
      else if (liveScore >= 25) liveLabel = "Basse";
      else liveLabel = "Faible";
    }

    return {
      morningScore,
      morningLabel,
      liveScore,
      liveLabel,
      bbCur,
      bbWake,
      rec,
      sleep: factors.sleep || {},
      hrv: factors.hrv || {},
      load: factors.acute_load || {},
      sleepHist: factors.sleep_history || {},
      stress: factors.stress_history || {}
    };
  }

  function scoreColor(score) {
    if (score >= 75) return "var(--c-ok)";
    if (score >= 50) return "var(--c-warn)";
    return "var(--c-low)";
  }

  function scoreTagClass(score) {
    if (score >= 75) return "tag-ok";
    if (score >= 50) return "tag-warn";
    return "tag-low";
  }

  // ==========================================================================
  // 5. WEATHER ENGINE (LIVE OPEN-METEO + OUTDOOR ADVICE)
  // ==========================================================================
  function decodeWeatherCode(code, isDay) {
    const c = Number(code ?? 0);
    if (c === 0) return { label: isDay === 0 ? "Nuit claire" : "Ensoleillé", icon: isDay === 0 ? "moon" : "sun", dry: true };
    if (c <= 2) return { label: "Éclaircies", icon: isDay === 0 ? "moon" : "sun", dry: true };
    if (c === 3) return { label: "Couvert", icon: "cloud", dry: true };
    if (c === 45 || c === 48) return { label: "Brouillard", icon: "cloud", dry: true };
    if (c >= 51 && c <= 67) return { label: "Pluie", icon: "rain", dry: false };
    if (c >= 71 && c <= 77) return { label: "Neige", icon: "snow", dry: false };
    if (c >= 80 && c <= 82) return { label: "Averses", icon: "rain", dry: false };
    if (c >= 85 && c <= 86) return { label: "Averses neige", icon: "snow", dry: false };
    if (c >= 95) return { label: "Orage", icon: "rain", dry: false };
    return { label: "Variable", icon: "cloud", dry: true };
  }

  function windDirLabel(deg) {
    if (deg == null) return "";
    const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    return dirs[Math.round(((deg % 360) / 45)) % 8];
  }

  function getOutdoorAdvice(w) {
    if (!w || !w.current) return "Données météo en synchronisation...";
    const cur = w.current;
    const t = Number(cur.temperature_2m ?? 10);
    const wind = Number(cur.wind_speed_10m ?? 0);
    const rain = Number(cur.precipitation ?? 0);
    const meta = decodeWeatherCode(cur.weather_code, cur.is_day);
    const sunsetRaw = w.daily && w.daily.sunset && w.daily.sunset[0] ? w.daily.sunset[0].slice(11, 16) : null;

    if (!meta.dry || rain > 0.2) {
      return `Chaussée humide (${meta.label.toLowerCase()}) • Privilégier piscine 25m, Home-Trainer ou course souple coupe-vent (éviter descentes carbone Venge).`;
    }
    if (t <= 4) {
      return `Froid sec (${t.toFixed(1)}°C)${sunsetRaw ? " • Coucher " + sunsetRaw.replace(":", "h") : ""} • Sur-chaussures + gants thermiques sur vélo, ou échauffement progressif long en course.`;
    }
    if (wind >= 24) {
      return `Vent soutenu (${Math.round(wind)} km/h ${windDirLabel(cur.wind_direction_10m)}) • Idéal travail aéro prolongateurs ou session glisse sur le lac.`;
    }
    if (cur.is_day === 0) {
      return `Nuit sèche (${t.toFixed(1)}°C, vent ${Math.round(wind)} km/h) • Éclairage + textile réfléchissant indispensable dehors, conditions optimales en bassin.`;
    }
    return `Fenêtre sèche (${t.toFixed(1)}°C, vent ${Math.round(wind)} km/h ${windDirLabel(cur.wind_direction_10m)})${sunsetRaw ? " • Lumière jusqu'à " + sunsetRaw.replace(":", "h") : ""} • Feu vert route & bord du lac.`;
  }

  async function refreshWeatherLive(lat = 46.524, lon = 6.574, label = "Lausanne • EPFL") {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day,relative_humidity_2m` +
        `&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset` +
        `&forecast_days=7&timezone=auto`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return;
      const raw = await res.json();
      if (raw && raw.current) {
        if (raw.hourly && Array.isArray(raw.hourly.time)) {
          const now = new Date();
          const nowKey = `${toYmd(now)}T${String(now.getHours()).padStart(2, "0")}:00`;
          let idx = raw.hourly.time.findIndex(t => t >= nowKey);
          if (idx < 0) idx = 0;
          const sliceObj = {};
          for (const [k, arr] of Object.entries(raw.hourly)) {
            if (Array.isArray(arr)) sliceObj[k] = arr.slice(idx, idx + 24);
          }
          raw.hourly = sliceObj;
        }
        raw.location_label = label;
        raw.fetched_at = new Date().toISOString();
        STATE.weather = raw;
        renderHeaderWeather();
        renderCockpit();
        if (STATE.currentView === "program") renderProgramView();
      }
    } catch (e) {}
  }

  function renderHeaderWeather() {
    const pill = document.getElementById("header-weather-pill");
    if (!pill) return;
    const w = STATE.weather;
    if (!w || !w.current) {
      pill.innerHTML = `${icon("cloud", "ico-sm")} <span class="num">Lausanne</span>`;
      return;
    }
    const cur = w.current;
    const meta = decodeWeatherCode(cur.weather_code, cur.is_day);
    const temp = Math.round(Number(cur.temperature_2m ?? 0) * 10) / 10;
    pill.innerHTML = `${icon(meta.icon, "ico-sm")} <strong class="num" style="color:var(--ink-1)">${temp}°C</strong> <span class="weather-extra">• ${escHtml(meta.label)}</span>`;
  }

  // ==========================================================================
  // 6. NAVIGATION, THEME & PROXIMITY INTERACTION
  // ==========================================================================
  function applyTheme(theme) {
    STATE.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", STATE.theme);
    try { localStorage.setItem("athletic_os_theme", STATE.theme); } catch (e) {}
    const btn = document.getElementById("btn-carbon-finish");
    if (btn) {
      btn.title = STATE.theme === "dark"
        ? "Finition active : Carbone 3K Twill Tressé (cliquer pour Carbone UD Brut)"
        : "Finition active : Carbone UD Brut S-Works (cliquer pour Carbone 3K Twill)";
    }
  }

  window.toggleTheme = function () {
    applyTheme(STATE.theme === "dark" ? "light" : "dark");
  };

  function applySidebarState() {
    document.body.classList.toggle("sidebar-collapsed", Boolean(STATE.sidebarCollapsed));
    const btn = document.getElementById("btn-toggle-sidebar");
    if (btn) {
      btn.title = STATE.sidebarCollapsed ? "Afficher le menu latéral" : "Masquer le menu latéral";
      btn.setAttribute("aria-expanded", String(!STATE.sidebarCollapsed));
    }
  }

  window.toggleSidebar = function () {
    STATE.sidebarCollapsed = !STATE.sidebarCollapsed;
    try { localStorage.setItem("athletic_os_sidebar_collapsed", STATE.sidebarCollapsed ? "1" : "0"); } catch (e) {}
    applySidebarState();
    setTimeout(() => {
      updateNavIndicator(false);
      if (mainMap && STATE.currentView === "map") mainMap.invalidateSize();
      if (miniMap && STATE.currentView === "cockpit") miniMap.invalidateSize();
    }, 330);
  };

  function moveGlassLens(rail, ind, activeBtn, animate, axis) {
    if (!rail || !ind || !activeBtn) return;
    const isY = axis === "y";
    const targetPos = isY ? activeBtn.offsetTop : activeBtn.offsetLeft;
    const targetSize = isY ? activeBtn.offsetHeight : activeBtn.offsetWidth;
    if (!targetSize) return;

    const prevPos = Number(ind.dataset.prevPos);
    const hasMoved = animate && Number.isFinite(prevPos) && Math.abs(targetPos - prevPos) > 4;

    if (isY) ind.style.height = `${targetSize}px`;
    else ind.style.width = `${targetSize}px`;

    const trAt = (pos, sx, sy) => isY
      ? `translate3d(0, ${pos}px, 0) scaleX(${sx}) scaleY(${sy})`
      : `translate3d(${pos}px, 0, 0) scaleX(${sx}) scaleY(${sy})`;

    if (hasMoved) {
      ind.classList.add("is-morphing");
      ind.style.transform = isY ? trAt(targetPos, 1.07, 1.16) : trAt(targetPos, 1.14, 1.18);
      clearTimeout(ind._morphT);
      ind._morphT = setTimeout(() => {
        ind.style.transform = trAt(targetPos, 1, 1);
        setTimeout(() => ind.classList.remove("is-morphing"), 220);
      }, 135);
    } else {
      ind.style.transform = trAt(targetPos, 1, 1);
    }
    ind.dataset.prevPos = String(targetPos);
  }

  function updateNavIndicator(animate) {
    const dRail = document.getElementById("primary-nav-rail");
    const dInd = document.getElementById("primary-nav-indicator");
    const dBtn = dRail ? dRail.querySelector(`.nav-btn[data-view="${STATE.currentView}"]`) : null;
    moveGlassLens(dRail, dInd, dBtn, animate, "y");

    const mRail = document.getElementById("mobile-nav-rail");
    const mInd = document.getElementById("mobile-nav-indicator");
    const mBtn = mRail ? mRail.querySelector(`.mob-tab[data-view="${STATE.currentView}"]`) : null;
    moveGlassLens(mRail, mInd, mBtn, animate, "x");
  }

  function setupLiquidNavScrub(railId, indId, btnSelector, axis) {
    const rail = document.getElementById(railId);
    const ind = document.getElementById(indId);
    if (!rail || !ind || rail.dataset.scrubBound) return;
    rail.dataset.scrubBound = "1";
    const isY = axis === "y";

    let dragging = false;
    let moved = false;
    let pointerId = null;
    let startCoord = 0;
    let targetPos = 0;
    let curPos = 0;
    let targetSize = 0;
    let curSize = 0;
    let vel = 0;
    let rafId = null;
    let currentHovered = null;

    function getBtns() {
      return Array.from(rail.querySelectorAll(btnSelector));
    }

    function resetBtnScales(btns) {
      btns.forEach(b => {
        b.style.transform = "";
        b.style.color = "";
      });
    }

    function btnStart(b) { return isY ? b.offsetTop : b.offsetLeft; }
    function btnSize(b) { return isY ? b.offsetHeight : b.offsetWidth; }

    function findNearestBtn(rel, btns) {
      let best = btns[0];
      let bestDist = Infinity;
      for (const b of btns) {
        const c = btnStart(b) + btnSize(b) / 2;
        const d = Math.abs(rel - c);
        if (d < bestDist) { bestDist = d; best = b; }
      }
      return best;
    }

    function dragTick() {
      rafId = null;
      if (!dragging || !moved) return;

      const prev = curPos;
      curPos += (targetPos - curPos) * 0.34;
      curSize += (targetSize - curSize) * 0.28;
      vel = curPos - prev;

      if (isY) {
        const stretchY = 1.1 + Math.min(0.2, Math.abs(vel) * 0.012);
        const squashX = 1.07 - Math.min(0.05, Math.abs(vel) * 0.004);
        ind.style.height = `${curSize.toFixed(1)}px`;
        ind.style.transform = `translate3d(0, ${curPos.toFixed(1)}px, 0) scaleX(${squashX.toFixed(3)}) scaleY(${stretchY.toFixed(3)})`;
      } else {
        const stretchX = 1.11 + Math.min(0.22, Math.abs(vel) * 0.012);
        const squashY = 1.24 - Math.min(0.09, Math.abs(vel) * 0.005);
        ind.style.width = `${curSize.toFixed(1)}px`;
        ind.style.transform = `translate3d(${curPos.toFixed(1)}px, 0, 0) scaleX(${stretchX.toFixed(3)}) scaleY(${squashY.toFixed(3)})`;
      }
      ind.dataset.prevPos = String(curPos);

      const btns = getBtns();
      const lensCenter = curPos + curSize / 2;
      for (const b of btns) {
        const bc = btnStart(b) + btnSize(b) / 2;
        const dist = Math.abs(lensCenter - bc);
        const prox = Math.max(0, 1 - dist / (curSize * 1.05));
        const sc = 1 + prox * (isY ? 0.08 : 0.14);
        b.style.transform = `scale(${sc.toFixed(3)})`;
        b.style.color = prox > 0.35 ? "#ffffff" : "";
      }

      if (Math.abs(targetPos - curPos) > 0.25 || Math.abs(targetSize - curSize) > 0.25 || Math.abs(vel) > 0.2) {
        rafId = requestAnimationFrame(dragTick);
      }
    }

    rail.addEventListener("dragstart", (e) => e.preventDefault());

    rail.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const btns = getBtns();
      if (!btns.length) return;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startCoord = isY ? e.clientY : e.clientX;
      currentHovered = null;
      const activeBtn = rail.querySelector(`${btnSelector}.active`) || btns[0];
      curPos = Number(ind.dataset.prevPos);
      if (!Number.isFinite(curPos)) curPos = btnStart(activeBtn);
      curSize = parseFloat(isY ? ind.style.height : ind.style.width) || btnSize(activeBtn);
      targetPos = curPos;
      targetSize = curSize;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const coord = isY ? e.clientY : e.clientX;
      if (!moved && Math.abs(coord - startCoord) < 5) return;

      const btns = getBtns();
      if (!btns.length) return;
      const rect = rail.getBoundingClientRect();
      const rel = isY ? (e.clientY - rect.top + rail.scrollTop) : (e.clientX - rect.left + rail.scrollLeft);

      if (!moved) {
        moved = true;
        clearTimeout(ind._morphT);
        ind.classList.remove("is-morphing");
        ind.classList.add("is-dragging");
      }

      const nearest = findNearestBtn(rel, btns);
      currentHovered = nearest;
      const lensSz = btnSize(nearest);
      const minPos = btnStart(btns[0]);
      const maxPos = btnStart(btns[btns.length - 1]) + btnSize(btns[btns.length - 1]) - lensSz;

      let rawPos = rel - lensSz / 2;
      if (rawPos < minPos) rawPos = minPos - (minPos - rawPos) * 0.24;
      else if (rawPos > maxPos) rawPos = maxPos + (rawPos - maxPos) * 0.24;

      targetPos = rawPos;
      targetSize = lensSz;
      if (!rafId) rafId = requestAnimationFrame(dragTick);
    });

    function finishScrub(e) {
      if (!dragging || (e && e.pointerId !== pointerId)) return;
      dragging = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      const btns = getBtns();
      resetBtnScales(btns);
      ind.classList.remove("is-dragging");

      if (moved && currentHovered) {
        const targetView = currentHovered.getAttribute("data-view");
        rail.dataset.suppressClick = "1";
        setTimeout(() => { delete rail.dataset.suppressClick; }, 90);
        if (targetView && targetView !== STATE.currentView) {
          window.switchView(targetView);
        } else {
          updateNavIndicator(true);
        }
      }
      moved = false;
      currentHovered = null;
    }

    window.addEventListener("pointerup", finishScrub);
    window.addEventListener("pointercancel", finishScrub);
    rail.addEventListener("click", (e) => {
      if (rail.dataset.suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  window.switchView = function (viewId) {
    const valid = ["cockpit", "program", "map", "analytics", "physiology", "workspace", "coach"];
    if (!valid.includes(viewId)) viewId = "cockpit";
    STATE.currentView = viewId;

    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${viewId}`);
    });
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewId);
    });
    document.querySelectorAll(".mob-tab").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewId);
    });

    updateNavIndicator(true);

    if (viewId === "cockpit") {
      renderCockpit();
      setTimeout(() => initOrRefreshMiniMap(), 60);
    } else if (viewId === "program") {
      renderProgramView(STATE.selectedWeek || getCurrentWeekNumber());
    } else if (viewId === "map") {
      renderMapSidebarAndControls();
      setTimeout(() => initOrRefreshMainMap(true), 60);
    } else if (viewId === "analytics") {
      renderAnalyticsView();
    } else if (viewId === "physiology") {
      renderPhysiologyView();
    } else if (viewId === "workspace") {
      renderWorkspaceView();
    } else if (viewId === "coach") {
      renderCoachView();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  function setupProximityHighlight() {
    if (window.matchMedia && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }
    let rafId = null;
    let activeCard = null;
    let targetX = 0, targetY = 0;
    let curX = 0, curY = 0;
    let trailX = 0, trailY = 0;
    let tail2X = 0, tail2Y = 0;
    let vel = 0;

    function tick() {
      rafId = null;
      if (!activeCard) return;

      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.42;
      curY += dy * 0.42;
      trailX += (curX - trailX) * 0.16;
      trailY += (curY - trailY) * 0.16;
      tail2X += (trailX - tail2X) * 0.11;
      tail2Y += (trailY - tail2Y) * 0.11;

      const speed = Math.hypot(curX - trailX, curY - trailY);
      vel = Math.min(1, speed / 42);

      activeCard.style.setProperty("--mx", `${curX.toFixed(1)}px`);
      activeCard.style.setProperty("--my", `${curY.toFixed(1)}px`);
      activeCard.style.setProperty("--tx", `${trailX.toFixed(1)}px`);
      activeCard.style.setProperty("--ty", `${trailY.toFixed(1)}px`);
      activeCard.style.setProperty("--t2x", `${tail2X.toFixed(1)}px`);
      activeCard.style.setProperty("--t2y", `${tail2Y.toFixed(1)}px`);
      activeCard.style.setProperty("--mv", vel.toFixed(3));

      const residual = Math.hypot(targetX - tail2X, targetY - tail2Y);
      if (residual > 0.6) {
        rafId = requestAnimationFrame(tick);
      } else {
        activeCard.style.setProperty("--mv", "0");
      }
    }

    window.addEventListener("pointermove", (e) => {
      const card = e.target && e.target.closest ? e.target.closest(".card") : null;
      if (card !== activeCard) {
        if (activeCard) activeCard.classList.remove("trail-active");
        activeCard = card;
        if (activeCard) {
          const rect = activeCard.getBoundingClientRect();
          targetX = curX = trailX = tail2X = e.clientX - rect.left;
          targetY = curY = trailY = tail2Y = e.clientY - rect.top;
          activeCard.classList.add("trail-active");
        }
      }
      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        targetX = e.clientX - rect.left;
        targetY = e.clientY - rect.top;
        if (!rafId) rafId = requestAnimationFrame(tick);
      }
    }, { passive: true });
  }

  // ==========================================================================
  // 7. VIEW 1 — COCKPIT (COMMAND CENTER)
  // ==========================================================================
  function renderHeaderClock() {
    const now = new Date();
    const dayStr = `${DAY_SHORT_FR[now.getDay()]}. ${now.getDate()} ${MONTH_SHORT_FR[now.getMonth() + 1]}`;
    const hm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const curW = getCurrentWeekNumber();
    const wCode = getCountdownCode(curW);
    const jLeft = getDaysToCannes();

    const metaEl = document.getElementById("header-live-meta");
    if (metaEl) {
      metaEl.textContent = `${now.getDate()} ${MONTH_SHORT_FR[now.getMonth() + 1]} • ${hm} • ${wCode} (J-${jLeft})`;
    }
    const progBadge = document.getElementById("nav-badge-week");
    if (progBadge) progBadge.textContent = wCode;
    const mapBadge = document.getElementById("nav-badge-tracks");
    if (mapBadge) mapBadge.textContent = String(Object.keys(STATE.gpsTracks || {}).length);
  }

  function renderCockpit() {
    const t = computeLiveTelemetry();
    const h = STATE.health || {};
    const curW = getCurrentWeekNumber();
    const wCode = getCountdownCode(curW);
    const daysLeft = getDaysToCannes();
    const todayStr = getTodayStr();
    const now = new Date();

    // --- PANEL 1: READINESS & 6 GARMIN BIOMARKERS ---
    const pReadiness = document.getElementById("cockpit-readiness-card");
    if (pReadiness) {
      const circ = 2 * Math.PI * 38;
      const offset = circ * (1 - Math.max(0, Math.min(100, t.liveScore)) / 100);
      const sColor = scoreColor(t.liveScore);
      const hm = `${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`;
      const recFmt = t.rec.formatted || "0h";
      const recPct = Number(t.rec.percent ?? 90);
      const recColor = (t.rec.hours || 0) <= 12 ? "var(--c-ok)" : ((t.rec.hours || 0) <= 36 ? "var(--c-warn)" : "var(--c-low)");

      const slpStr = t.sleep.duration_str || h.sleep_str || "8h 00min";
      const slpScore = Number(t.sleep.score ?? 85);
      const bbCharge = Number(t.sleep.bb_charge ?? h.body_battery_charged ?? 55);
      const hrvMs = Number(h.hrv_last_night ?? t.hrv.value ?? 80);
      const hrv7d = Number(h.hrv_7d_avg ?? t.hrv["7d_avg"] ?? 80);
      const hrvBase = `${h.hrv_baseline_balanced_low || 69}–${h.hrv_baseline_balanced_upper || 95} ms`;
      const acuteTl = Number(h.acute_tl ?? t.load.load ?? 500);
      const chronicTl = Number(h.chronic_tl ?? t.load.chronic_load ?? 550);
      const acwr = h.acwr_ratio ?? t.load.acwr_ratio ?? 0.9;
      const stressAvg = Number(t.stress.avg_level ?? h.stress_avg ?? 20);
      const stressRest = t.stress.rest_pct ?? h.stress_rest_pct ?? 60;

      pReadiness.innerHTML = `
        <div class="card-header" style="margin-bottom:10px">
          <div>
            <div class="card-eyebrow">${icon("pulse", "ico-sm")} Préparation Garmin • Temps réel (${hm})</div>
            <div class="card-title">État physiologique & récupération</div>
          </div>
          <span class="tag ${scoreTagClass(t.morningScore)}">Réveil ${t.morningScore}/100 • ${escHtml(t.morningLabel)}</span>
        </div>

        <div class="readiness-hero">
          <div class="gauge-box">
            <svg viewBox="0 0 88 88">
              <circle cx="44" cy="44" r="38" fill="none" stroke="var(--track-bg)" stroke-width="6.5"/>
              <circle cx="44" cy="44" r="38" fill="none" stroke="${sColor}" stroke-width="6.5"
                      stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
                      style="transition: stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)"/>
            </svg>
            <div class="gauge-center">
              <span class="gauge-score num" style="color:${sColor}">${t.liveScore}</span>
              <span class="gauge-label">Direct</span>
            </div>
          </div>

          <div style="flex:1;min-width:0" class="stack-sm">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <span style="font-size:0.88rem;font-weight:660;color:var(--ink-1)">Disponibilité ${escHtml(t.liveLabel.toLowerCase())}</span>
              <span class="mono" style="font-size:0.75rem;color:${recColor};font-weight:650">
                ${(t.rec.remaining_minutes || 0) <= 0 ? "Récupération complète (0h)" : `Récup. ${escHtml(recFmt)} rest.`}
              </span>
            </div>
            <p style="font-size:0.76rem;color:var(--ink-2);line-height:1.42">
              ${t.liveScore >= 75
                ? "Système nerveux disponible pour l'intensité (seuil Z4, travail de rythme ou sortie longue vallonnée)."
                : (t.liveScore >= 50
                  ? "Fenêtre idéale pour l'endurance fondamentale Z2 (" + (STATE.zones.z2_floor || 143) + "–" + ((STATE.zones.z3_floor || 160) - 1) + " bpm) ou la glisse technique en bassin."
                  : "Charge aiguë en cours d'assimilation : privilégier la natation souple Z1/Z2, la mobilité ou le repos.")}
            </p>
          </div>
        </div>

        <div class="biomarker-grid">
          <div class="bio-tile">
            <div class="bio-head"><span>${icon("moon", "ico-sm")} Sommeil</span><span style="color:var(--c-ok);font-weight:600">${slpScore}/100</span></div>
            <div class="bio-val num">${escHtml(slpStr)}</div>
            <div class="bio-sub">+${bbCharge} Body Battery</div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, slpScore)}%;background:var(--c-ok)"></div></div>
          </div>

          <div class="bio-tile">
            <div class="bio-head"><span>${icon("clock", "ico-sm")} Récupération</span><span class="num" style="color:${recColor};font-weight:600">${escHtml(t.rec.status || "OK")}</span></div>
            <div class="bio-val num" style="color:${recColor}">${escHtml(recFmt)}</div>
            <div class="bio-sub">Matin : ${t.rec.wake_hours ?? 0}h • Direct</div>
            <div class="bar-track"><div class="bar-fill" style="width:${recPct}%;background:${recColor}"></div></div>
          </div>

          <div class="bio-tile">
            <div class="bio-head"><span>${icon("pulse", "ico-sm")} VFC Nuit</span><span style="color:var(--c-ok);font-weight:600">${escHtml(h.hrv_status || "Équilibrée")}</span></div>
            <div class="bio-val num">${hrvMs} <span style="font-size:0.72rem;font-weight:500;color:var(--ink-2)">ms</span></div>
            <div class="bio-sub">7j ${hrv7d} ms • Base ${hrvBase}</div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Number(t.hrv.percent || 92))}%;background:var(--c-ok)"></div></div>
          </div>

          <div class="bio-tile">
            <div class="bio-head"><span>${icon("activity", "ico-sm")} Charge 7j</span><span style="color:var(--c-swim);font-weight:600">ACWR ${acwr}</span></div>
            <div class="bio-val num">${acuteTl} <span style="font-size:0.72rem;font-weight:500;color:var(--ink-2)">TL</span></div>
            <div class="bio-sub">Chronique ${chronicTl} TL</div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Number(t.load.percent || 90))}%;background:var(--c-swim)"></div></div>
          </div>

          <div class="bio-tile">
            <div class="bio-head"><span>${icon("battery", "ico-sm")} Body Battery</span><span class="num" style="color:var(--ink-2)">Max ${t.bbWake}</span></div>
            <div class="bio-val num">${t.bbCur} <span style="font-size:0.72rem;font-weight:500;color:var(--ink-2)">/ 100</span></div>
            <div class="bio-sub">Sommeil 7j : ${escHtml(t.sleepHist.status || "Bon")}</div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, t.bbCur)}%;background:${t.bbCur >= 50 ? "var(--c-ok)" : "var(--c-warn)"}"></div></div>
          </div>

          <div class="bio-tile">
            <div class="bio-head"><span>${icon("heart", "ico-sm")} Stress & FC</span><span class="num" style="color:var(--ink-2)">Repos ${h.resting_hr || 42}</span></div>
            <div class="bio-val num">${stressAvg} <span style="font-size:0.72rem;font-weight:500;color:var(--ink-2)">/ 100</span></div>
            <div class="bio-sub">${stressRest}% temps calme</div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(12, 100 - stressAvg)}%;background:var(--c-ok)"></div></div>
          </div>
        </div>
      `;
    }

    // --- PANEL 2: TODAY'S WORKOUT + LIVE WEATHER CONDITIONS ---
    const pToday = document.getElementById("cockpit-today-card");
    if (pToday) {
      let plannedDay = null;
      for (const w of Object.values(STATE.weeksData)) {
        if (w && Array.isArray(w.days)) {
          const f = w.days.find(d => d.fullDate === todayStr);
          if (f) { plannedDay = f; break; }
        }
      }
      const todayActs = getActivitiesForDate(todayStr);
      const assocAct = resolveAssociatedActivity(todayStr, plannedDay, todayActs);
      const nextW = getNextPlannedWorkout();

      const wCur = STATE.weather && STATE.weather.current ? STATE.weather.current : null;
      const wMeta = wCur ? decodeWeatherCode(wCur.weather_code, wCur.is_day) : { label: "Synchronisé", icon: "cloud" };
      const advice = getOutdoorAdvice(STATE.weather);

      let mainBoxHtml = "";
      if (assocAct) {
        const sm = getSportMeta(assocAct.type, assocAct.name);
        mainBoxHtml = `
          <div onclick="openWorkoutModal('${todayStr}')" class="day-row is-done" style="padding:13px">
            <div style="display:flex;align-items:center;gap:11px;min-width:0">
              <div class="sport-dot-box" style="background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-md")}</div>
              <div style="min-width:0">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
                  <span class="tag tag-ok">${icon("check", "ico-sm")} Séance du jour validée</span>
                  <span class="mono" style="font-size:0.7rem;color:var(--ink-3)">${escHtml(todayStr)}</span>
                </div>
                <div style="font-size:0.94rem;font-weight:680;color:var(--ink-1);margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(assocAct.name))}</div>
                <div class="mono" style="font-size:0.74rem;color:var(--ink-2);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(assocAct.metrics || "")}</div>
              </div>
            </div>
            ${icon("arrowUpRight", "ico-sm")}
          </div>
        `;
      } else if (plannedDay) {
        const sm = getSportMeta(plannedDay.type, plannedDay.title);
        const isRest = sm.key === "rest";
        mainBoxHtml = `
          <div onclick="openWorkoutModal('${todayStr}')" class="day-row is-today" style="padding:13px;flex-direction:column;align-items:stretch;gap:10px">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
              <div style="display:flex;align-items:center;gap:11px;min-width:0">
                <div class="sport-dot-box" style="background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-md")}</div>
                <div style="min-width:0">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <span class="tag ${sm.tag}">${escHtml(plannedDay.dayName)} ${escHtml(plannedDay.date)}</span>
                    ${plannedDay.adapted ? `<span class="tag tag-warn">${escHtml(stripEmojis(plannedDay.badge || "Adapté auto"))}</span>` : ""}
                    <span class="mono" style="font-size:0.7rem;color:var(--ink-3)">${escHtml(stripEmojis(plannedDay.volume || ""))}</span>
                  </div>
                  <div style="font-size:0.93rem;font-weight:680;color:var(--ink-1);margin-top:3px">${escHtml(stripEmojis(plannedDay.title))}</div>
                </div>
              </div>
            </div>
            ${plannedDay.adapted && plannedDay.adapt_reason ? `<div class="mono" style="font-size:0.69rem;color:var(--c-warn);padding:6px 9px;border-radius:7px;background:rgba(245,158,11,0.09);border:1px solid rgba(245,158,11,0.24)">${escHtml(stripEmojis(plannedDay.adapt_reason))}</div>` : ""}
            <p style="font-size:0.76rem;color:var(--ink-2);line-height:1.42">${escHtml(stripEmojis(plannedDay.detail || ""))}</p>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;border-top:1px solid var(--border-subtle)">
              ${!isRest
                ? `<button class="btn btn-primary btn-sm" onclick="event.stopPropagation();openGarminExportModal('${todayStr}')">${icon("watch", "ico-sm")}<span>Exporter sur Garmin</span></button>`
                : `<span class="mono" style="font-size:0.7rem;color:var(--ink-3)">Priorité assimilation & études</span>`}
              <span style="font-size:0.74rem;color:var(--ink-2);display:inline-flex;align-items:center;gap:4px">Fiche & ressenti ${icon("arrowUpRight", "ico-sm")}</span>
            </div>
          </div>
        `;
      }

      const nextSm = nextW ? getSportMeta(nextW.type, nextW.title) : null;
      const nextStripHtml = (nextW && nextW.fullDate !== todayStr) ? `
        <div onclick="openWorkoutModal('${nextW.fullDate}')" class="day-row" style="padding:9px 11px">
          <div style="display:flex;align-items:center;gap:9px;min-width:0">
            <div class="sport-dot-box" style="width:26px;height:26px;background:${nextSm.soft};color:${nextSm.hex}">${icon(nextSm.icon, "ico-sm")}</div>
            <div style="min-width:0">
              <div style="font-size:0.68rem;color:var(--ink-3);text-transform:uppercase;letter-spacing:0.05em">À suivre • ${escHtml(nextW.dayName)} ${escHtml(nextW.date)}</div>
              <div style="font-size:0.8rem;font-weight:620;color:var(--ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(nextW.title))}</div>
            </div>
          </div>
          <span class="tag tag-neutral">${escHtml(stripEmojis(nextW.volume || "Prévu"))}</span>
        </div>
      ` : "";

      pToday.innerHTML = `
        <div class="card-header" style="margin-bottom:11px">
          <div>
            <div class="card-eyebrow">${icon("calendar", "ico-sm")} Séance du jour & Météo</div>
            <div class="card-title">${DAY_NAMES_FR[now.getDay()]} ${now.getDate()} ${MONTH_NAMES_FR[now.getMonth() + 1]}</div>
          </div>
          <button class="btn btn-sm" onclick="openWeatherModal()">
            ${icon(wMeta.icon, "ico-sm")}
            <span class="num">${wCur ? `${Math.round(wCur.temperature_2m * 10) / 10}°C • ${Math.round(wCur.wind_speed_10m)} km/h` : "Météo"}</span>
          </button>
        </div>

        <div class="stack-sm">
          ${mainBoxHtml}
          ${nextStripHtml}
          <div onclick="openWeatherModal()" style="padding:10px 12px;border-radius:10px;background:var(--bg-elev-2);border:1px solid var(--border-subtle);cursor:pointer;display:flex;align-items:flex-start;gap:9px">
            <span style="color:var(--c-swim);margin-top:1px">${icon(wMeta.icon, "ico-md")}</span>
            <div style="min-width:0;flex:1">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span style="font-size:0.72rem;font-weight:650;color:var(--ink-1)">${escHtml((STATE.weather && STATE.weather.location_label) || "Lausanne • EPFL")}</span>
                <span class="mono" style="font-size:0.68rem;color:var(--ink-3)">Prévisions 7j ↗</span>
              </div>
              <p style="font-size:0.73rem;color:var(--ink-2);line-height:1.38;margin-top:2px">${escHtml(advice)}</p>
            </div>
          </div>
        </div>
      `;
    }

    // --- PANEL 3: CANNES L TARGET & MACRO VOLUME ---
    const pTarget = document.getElementById("cockpit-target-card");
    if (pTarget) {
      const pctPlan = Math.min(100, Math.max(4, Math.round((curW / TOTAL_PLAN_WEEKS) * 100)));
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const mActs = getAllActivities().filter(a => (a.date || "").startsWith(monthKey));
      const mDist = mActs.reduce((s, a) => s + Number(a.dist_km || 0), 0);
      const mHours = mActs.reduce((s, a) => s + Number(a.dur_min || 0), 0) / 60;
      const mElev = mActs.reduce((s, a) => s + Number(a.elev_m || 0), 0);
      const gearDone = STATE.gear.filter(g => g.done).length;
      const gearTotal = STATE.gear.length || 1;

      pTarget.innerHTML = `
        <div class="card-header" style="margin-bottom:10px">
          <div>
            <div class="card-eyebrow">${icon("trophy", "ico-sm")} Objectif Principal • 25 Avr 2027</div>
            <div class="card-title">Cannes International Triathlon L</div>
          </div>
          <span class="tag tag-bike mono">${wCode}</span>
        </div>

        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px">
          <div>
            <span class="num" style="font-size:2.05rem;font-weight:780;letter-spacing:-0.04em;line-height:1">${daysLeft}</span>
            <span style="font-size:0.8rem;color:var(--ink-2);margin-left:4px">jours restants</span>
          </div>
          <span class="mono" style="font-size:0.73rem;color:var(--ink-2)">2 km • 90 km • 21.1 km</span>
        </div>

        <div class="bar-track" style="height:6px;margin-bottom:6px">
          <div class="bar-fill" style="width:${pctPlan}%;background:var(--ink-1)"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.68rem;color:var(--ink-3);margin-bottom:14px" class="mono">
          <span>S-25 Fondation</span>
          <span>${pctPlan}% du plan</span>
          <span>S-0 Croisette</span>
        </div>

        <div class="grid-2" style="gap:8px;margin-bottom:12px">
          <div class="bio-tile">
            <div class="bio-head"><span>Régularité</span></div>
            <div class="bio-val num">${h.streak_weeks || 19} sem.</div>
            <div class="bio-sub">Série active Garmin</div>
          </div>
          <div class="bio-tile">
            <div class="bio-head"><span>Moteur Aérobie</span></div>
            <div class="bio-val num">VO2 ${h.vo2max_running || 49.8}</div>
            <div class="bio-sub">Seuil ${STATE.zones.lactate_threshold || 181} bpm</div>
          </div>
          <div class="bio-tile" onclick="switchView('analytics')" style="cursor:pointer">
            <div class="bio-head"><span>${MONTH_SHORT_FR[now.getMonth() + 1]} ${now.getFullYear()}</span><span>↗</span></div>
            <div class="bio-val num">${mDist.toFixed(1)} km</div>
            <div class="bio-sub">${mHours.toFixed(1)} h • +${mElev} m D+</div>
          </div>
          <div class="bio-tile" onclick="switchView('workspace')" style="cursor:pointer">
            <div class="bio-head"><span>Matériel T1/T2</span><span>↗</span></div>
            <div class="bio-val num">${gearDone}/${gearTotal}</div>
            <div class="bio-sub">${Math.round((gearDone / gearTotal) * 100)}% opérationnel</div>
          </div>
        </div>

        <button class="btn btn-wrapped" style="width:100%" onclick="openWrappedModal()">
          ${icon("sparkles", "ico-sm")}
          <span>Découvrir ton Récap Athlétique 2026</span>
        </button>
      `;
    }

    // --- BOTTOM LEFT: CURRENT WEEK STRIP (S-18) ---
    const pWeek = document.getElementById("cockpit-week-card");
    if (pWeek) {
      const wObj = STATE.weeksData[curW] || STATE.weeksData[String(curW)];
      const dailyWeatherMap = buildDailyWeatherMap();
      let rowsHtml = "";
      if (wObj && Array.isArray(wObj.days)) {
        rowsHtml = wObj.days.map(d => {
          const acts = getActivitiesForDate(d.fullDate);
          const assoc = resolveAssociatedActivity(d.fullDate, d, acts);
          const isToday = d.fullDate === todayStr;
          const isDone = Boolean(assoc) || (d.type === "done");
          const sm = getSportMeta(assoc ? assoc.type : d.type, assoc ? assoc.name : d.title);
          const dw = dailyWeatherMap[d.fullDate];
          const wxBadge = dw ? `<span class="mono" style="font-size:0.68rem;color:var(--ink-3);display:inline-flex;align-items:center;gap:3px" title="${escHtml(dw.label)}">${icon(dw.icon, "ico-sm")}${dw.max}°</span>` : "";

          return `
            <div onclick="openWorkoutModal('${d.fullDate}')" class="day-row ${isToday ? "is-today" : ""} ${isDone ? "is-done" : ""}">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                <span class="mono" style="width:52px;font-size:0.72rem;color:${isToday ? "var(--ink-1)" : "var(--ink-3)"};font-weight:${isToday ? "700" : "500"};flex-shrink:0">${escHtml(d.dayName.slice(0, 3))} ${escHtml((d.date || "").split(" ")[0])}</span>
                <div class="sport-dot-box" style="width:27px;height:27px;background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-sm")}</div>
                <div style="min-width:0;flex:1">
                  <div style="font-size:0.81rem;font-weight:620;color:var(--ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                    ${escHtml(stripEmojis(assoc ? assoc.name : d.title))}
                  </div>
                  <div class="mono" style="font-size:0.69rem;color:${(!assoc && d.adapted && d.adapt_reason) ? "var(--c-warn)" : "var(--ink-3)"};overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                    ${escHtml(assoc ? (assoc.metrics || "") : stripEmojis((d.adapted && d.adapt_reason) ? d.adapt_reason : (d.detail || "")))}
                  </div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
                ${wxBadge}
                ${isDone
                  ? `<span class="tag tag-ok">${icon("check", "ico-sm")} Fait</span>`
                  : (d.adapted
                    ? `<span class="tag tag-warn">${escHtml(stripEmojis(d.badge || "Adapté"))}</span>`
                    : (isToday
                      ? `<span class="tag tag-bike">Aujourd'hui</span>`
                      : `<span class="tag tag-neutral">${escHtml(stripEmojis(d.volume || d.badge || "Prévu"))}</span>`))}
              </div>
            </div>
          `;
        }).join("");
      }

      pWeek.innerHTML = `
        <div class="card-header">
          <div>
            <div class="card-eyebrow">${icon("calendar", "ico-sm")} Planification active • ${wCode}</div>
            <div class="card-title">${escHtml(wObj ? stripEmojis(wObj.short_sub || wObj.badge) : `Semaine ${wCode}`)}</div>
          </div>
          <button class="btn btn-sm" onclick="switchView('program')"><span>26 semaines</span> ${icon("arrowUpRight", "ico-sm")}</button>
        </div>
        <div class="stack-sm">${rowsHtml}</div>
      `;
    }

    // --- BOTTOM RIGHT: GPS MINI-MAP PREVIEW + RECENT GARMIN ACTIVITIES ---
    const pRecent = document.getElementById("cockpit-recent-list");
    if (pRecent) {
      const recent = getAllActivities().slice(0, 5);
      pRecent.innerHTML = recent.map(a => {
        const sm = getSportMeta(a.type, a.name);
        const hasGps = Boolean(STATE.gpsTracks[String(a.id)] && STATE.gpsTracks[String(a.id)].p);
        return `
          <div onclick="openWorkoutModal('${a.date}')" class="day-row" style="padding:8px 10px">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1">
              <div class="sport-dot-box" style="width:27px;height:27px;background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-sm")}</div>
              <div style="min-width:0;flex:1">
                <div style="font-size:0.8rem;font-weight:630;color:var(--ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(a.name))}</div>
                <div class="mono" style="font-size:0.69rem;color:var(--ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(a.date)} • ${escHtml(a.metrics || "")}</div>
              </div>
            </div>
            ${hasGps
              ? `<button class="btn btn-sm btn-ghost" title="Voir le tracé sur la carte" onclick="event.stopPropagation();focusTrackOnMap('${a.id}')">${icon("route", "ico-sm")}</button>`
              : ""}
          </div>
        `;
      }).join("");
    }
  }

  function buildDailyWeatherMap() {
    const out = {};
    const d = STATE.weather && STATE.weather.daily;
    if (!d || !Array.isArray(d.time)) return out;
    d.time.forEach((dateStr, i) => {
      const meta = decodeWeatherCode(d.weather_code ? d.weather_code[i] : 0, 1);
      out[dateStr] = {
        icon: meta.icon,
        label: `${meta.label} • ${Math.round(d.temperature_2m_min[i])}° / ${Math.round(d.temperature_2m_max[i])}°C`,
        max: Math.round(d.temperature_2m_max[i]),
        min: Math.round(d.temperature_2m_min[i]),
        pop: d.precipitation_probability_max ? d.precipitation_probability_max[i] : 0
      };
    });
    return out;
  }

  function getNextPlannedWorkout() {
    const todayStr = getTodayStr();
    const allDays = [];
    for (let i = 1; i <= TOTAL_PLAN_WEEKS; i++) {
      const w = STATE.weeksData[i] || STATE.weeksData[String(i)];
      if (w && Array.isArray(w.days)) allDays.push(...w.days);
    }
    const candidates = allDays.filter(d => {
      if (d.fullDate < todayStr) return false;
      const acts = getActivitiesForDate(d.fullDate);
      const assoc = resolveAssociatedActivity(d.fullDate, d, acts);
      const sm = getSportMeta(d.type, d.title);
      return !assoc && sm.key !== "rest";
    });
    return candidates[0] || allDays[allDays.length - 1] || null;
  }

  // ==========================================================================
  // 8. VIEW 2 — PROGRAMME (26 SEMAINES S-25 -> S-0)
  // ==========================================================================
  window.renderProgramView = function (weekNum) {
    const curW = getCurrentWeekNumber();
    if (!weekNum) weekNum = STATE.selectedWeek || curW;
    weekNum = Math.max(1, Math.min(TOTAL_PLAN_WEEKS, parseInt(weekNum, 10) || curW));
    STATE.selectedWeek = weekNum;

    const rail = document.getElementById("program-weeks-rail");
    if (rail) {
      let btns = "";
      for (let i = 1; i <= TOTAL_PLAN_WEEKS; i++) {
        const code = getCountdownCode(i);
        const isAct = i === weekNum;
        const isCur = i === curW;
        btns += `<button onclick="renderProgramView(${i})" id="prog-wbtn-${i}"
                  class="btn btn-sm ${isAct ? "btn-primary" : ""}"
                  style="${isCur && !isAct ? "border-color:var(--c-ok);color:var(--c-ok)" : ""};flex-shrink:0">
                  <span class="mono">${code}</span>
                </button>`;
      }
      rail.innerHTML = btns;
      const activeBtn = document.getElementById(`prog-wbtn-${weekNum}`);
      if (activeBtn) {
        try { activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } catch (e) {}
      }
    }

    const wData = STATE.weeksData[weekNum] || STATE.weeksData[String(weekNum)];
    const container = document.getElementById("program-week-detail");
    if (!wData || !container) return;

    const todayStr = getTodayStr();
    const dailyWx = buildDailyWeatherMap();
    let loggedMin = 0;
    let loggedKm = 0;
    let loggedElev = 0;
    let doneSessions = 0;
    let plannedSessions = 0;

    wData.days.forEach(d => {
      const sm = getSportMeta(d.type, d.title);
      if (sm.key !== "rest") plannedSessions++;
      const acts = getActivitiesForDate(d.fullDate);
      acts.forEach(a => {
        loggedMin += Number(a.dur_min || 0);
        loggedKm += Number(a.dist_km || 0);
        loggedElev += Number(a.elev_m || 0);
      });
      if (resolveAssociatedActivity(d.fullDate, d, acts)) doneSessions++;
    });

    const isCurrent = weekNum === curW;
    const statusTag = isCurrent
      ? `<span class="tag tag-ok">Semaine en cours • J-${getDaysToCannes()}</span>`
      : `<span class="tag tag-neutral">${weekNum < curW ? "Archivée" : "Planifiée"}</span>`;

    const cardsHtml = wData.days.map(d => {
      const acts = getActivitiesForDate(d.fullDate);
      const assoc = resolveAssociatedActivity(d.fullDate, d, acts);
      const bonusActs = assoc ? acts.filter(a => String(a.id) !== String(assoc.id)) : acts;
      const isToday = d.fullDate === todayStr;
      const isDone = Boolean(assoc) || (d.type === "done" && d.fullDate < todayStr);
      const sm = getSportMeta(assoc ? assoc.type : d.type, assoc ? assoc.name : d.title);
      const isRest = getSportMeta(d.type, d.title).key === "rest";
      const wx = dailyWx[d.fullDate];

      return `
        <div onclick="openWorkoutModal('${d.fullDate}')" class="card card-interactive"
             style="padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;${isToday ? "border-color:var(--ink-1);box-shadow:0 0 0 1px var(--ink-1)" : (isDone ? "border-color:rgba(16,185,129,0.28)" : "")}">
          <div class="stack-sm">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding-bottom:8px;border-bottom:1px solid var(--border-subtle)">
              <div>
                <div style="font-size:0.78rem;font-weight:680;color:var(--ink-1)">${escHtml(d.dayName)}</div>
                <div class="mono" style="font-size:0.68rem;color:var(--ink-3)">${escHtml(d.date)}</div>
              </div>
              ${wx
                ? `<span class="mono" style="font-size:0.68rem;color:var(--ink-2);display:inline-flex;align-items:center;gap:4px" title="${escHtml(wx.label)}">${icon(wx.icon, "ico-sm")}${wx.min}°/${wx.max}°</span>`
                : `<div class="sport-dot-box" style="width:26px;height:26px;background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-sm")}</div>`}
            </div>

            <div style="display:flex;align-items:center;gap:7px">
              <span class="tag ${sm.tag}">${icon(sm.icon, "ico-sm")} ${escHtml(sm.short)}</span>
              ${d.volume && d.volume !== "Repos" ? `<span class="mono" style="font-size:0.68rem;color:var(--ink-3)">${escHtml(stripEmojis(d.volume))}</span>` : ""}
            </div>

            <div style="font-size:0.85rem;font-weight:660;color:var(--ink-1);line-height:1.3">
              ${escHtml(stripEmojis(d.title))}
            </div>
            <p style="font-size:0.73rem;color:var(--ink-2);line-height:1.42">
              ${escHtml(stripEmojis(d.detail || ""))}
            </p>
            ${(!isDone && d.adapted && d.adapt_reason) ? `
              <div class="mono" style="font-size:0.66rem;color:var(--c-warn);padding:5px 7px;border-radius:7px;background:rgba(245,158,11,0.09);border:1px solid rgba(245,158,11,0.22);line-height:1.35">
                ${escHtml(stripEmojis(d.adapt_reason))}
              </div>
            ` : ""}

            ${assoc ? `
              <div style="padding:7px 9px;border-radius:8px;background:var(--c-ok-soft);border:1px solid rgba(16,185,129,0.22)">
                <div style="font-size:0.7rem;font-weight:650;color:var(--c-ok);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${icon("check", "ico-sm")} ${escHtml(stripEmojis(assoc.name))}</div>
                <div class="mono" style="font-size:0.66rem;color:var(--ink-2);margin-top:2px">${escHtml(assoc.metrics || "")}</div>
              </div>
            ` : ""}

            ${bonusActs.length > 0 ? `
              <div class="mono" style="font-size:0.67rem;color:var(--c-warn)">
                + ${bonusActs.length} activité${bonusActs.length > 1 ? "s" : ""} Garmin (${escHtml(stripEmojis(bonusActs[0].name))})
              </div>
            ` : ""}
          </div>

          <div class="stack-sm" style="padding-top:9px;border-top:1px solid var(--border-subtle)">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              ${isDone
                ? `<span class="tag tag-ok">Validé</span>`
                : (d.adapted
                  ? `<span class="tag tag-warn prog-badge-tag" style="max-width:115px;overflow:hidden;text-overflow:ellipsis">${escHtml(stripEmojis(d.badge || "Adapté"))}</span>`
                  : (isToday ? `<span class="tag tag-bike">Aujourd'hui</span>` : `<span class="tag tag-neutral prog-badge-tag" style="max-width:115px;overflow:hidden;text-overflow:ellipsis">${escHtml(stripEmojis(d.badge || "Prévu"))}</span>`))}
              <span style="font-size:0.69rem;color:var(--ink-3);white-space:nowrap">Fiche ↗</span>
            </div>
            ${(!isDone && !isRest)
              ? `<button class="btn btn-sm" style="width:100%" onclick="event.stopPropagation();openGarminExportModal('${d.fullDate}')" title="Exporter sur montre Garmin">${icon("watch", "ico-sm")}<span>Exporter Garmin</span></button>`
              : ""}
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--border-subtle);margin-bottom:14px">
          <div style="min-width:240px;flex:1">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
              ${statusTag}
              <span class="mono" style="font-size:0.71rem;color:var(--ink-3);word-break:break-word">${escHtml(stripEmojis(wData.badge))}</span>
              ${!isCurrent ? `<button class="btn btn-sm" onclick="renderProgramView(${curW})">Revenir à ${getCountdownCode(curW)}</button>` : ""}
            </div>
            <h2 class="prog-week-title" style="font-size:1.12rem;font-weight:740;letter-spacing:-0.02em;color:var(--ink-1);line-height:1.28;overflow-wrap:break-word">${escHtml(stripEmojis(wData.title))}</h2>
            <p style="font-size:0.78rem;color:var(--ink-2);margin-top:4px;line-height:1.42;overflow-wrap:break-word">${escHtml(stripEmojis(wData.desc))}</p>
          </div>

          <div class="prog-kpi-row mono" style="display:flex;gap:10px;flex-wrap:wrap">
            <div class="bio-tile" style="min-width:100px">
              <div class="bio-head"><span>Séances</span></div>
              <div class="bio-val">${doneSessions}/${plannedSessions}</div>
            </div>
            <div class="bio-tile" style="min-width:100px">
              <div class="bio-head"><span>Volume</span></div>
              <div class="bio-val">${formatHoursDecimal(loggedMin)}</div>
            </div>
            <div class="bio-tile" style="min-width:105px">
              <div class="bio-head"><span>Dist. &amp; D+</span></div>
              <div class="bio-val">${loggedKm.toFixed(1)} km</div>
              <div class="bio-sub">+${loggedElev} m D+</div>
            </div>
          </div>
        </div>

        <div class="grid-7">${cardsHtml}</div>
      </div>
    `;
  };

  // ==========================================================================
  // 9. VIEW 3 — INTERACTIVE GPS MAP EXPLORER (292 REAL GARMIN TRACKS)
  // ==========================================================================
  let mainMap = null;
  let mainCanvasRenderer = null;
  let mainTileGroup = null;
  let mainTracksLayer = null;
  let highlightLayer = null;
  let miniMap = null;
  let miniCanvasRenderer = null;
  let miniTileGroup = null;
  let miniTracksLayer = null;

  function buildTileLayerGroup(style) {
    if (!window.L) return null;
    if (style === "sat") {
      return L.layerGroup([
        L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
          maxZoom: 18,
          attribution: "&copy; Esri"
        }),
        L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
          maxZoom: 16
        })
      ]);
    }
    if (style === "topo") {
      return L.layerGroup([
        L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
          maxZoom: 17,
          attribution: "&copy; OpenStreetMap &copy; OpenTopoMap"
        })
      ]);
    }
    // Default "dark" Carbon Basemap (Esri Dark Gray Canvas + Labels — zero API key, zero watermark)
    return L.layerGroup([
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 16,
        className: "map-tiles-carbon",
        attribution: "&copy; Esri, HERE, Garmin, OpenStreetMap"
      }),
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 16,
        className: "map-tiles-carbon"
      })
    ]);
  }

  function decodePolyline(str) {
    if (!str) return [];
    let index = 0;
    let lat = 0;
    let lng = 0;
    const coordinates = [];
    const len = str.length;
    while (index < len) {
      let b, shift = 0, result = 0;
      do {
        b = str.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = (result & 1) ? ~(result >> 1) : (result >> 1);
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = str.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = (result & 1) ? ~(result >> 1) : (result >> 1);
      lng += dlng;

      coordinates.push([lat / 1e5, lng / 1e5]);
    }
    return coordinates;
  }

  function getDecodedCoords(actId) {
    const id = String(actId);
    if (STATE.decodedPolylines[id]) return STATE.decodedPolylines[id];
    const entry = STATE.gpsTracks[id];
    if (!entry) return [];
    const coords = entry.p ? decodePolyline(entry.p) : (entry.s ? [entry.s] : []);
    STATE.decodedPolylines[id] = coords;
    return coords;
  }

  function getGpsActivitiesFiltered() {
    const all = getAllActivities();
    const out = [];
    for (const a of all) {
      const trk = STATE.gpsTracks[String(a.id)];
      if (!trk || (!trk.p && !trk.s)) continue;
      const sm = getSportMeta(a.type, a.name);
      if (STATE.mapSportFilter !== "all") {
        if (STATE.mapSportFilter === "water" && !["kite", "sail", "swim"].includes(sm.key)) continue;
        else if (STATE.mapSportFilter === "alpine" && !["ski", "hike"].includes(sm.key)) continue;
        else if (!["water", "alpine"].includes(STATE.mapSportFilter) && sm.key !== STATE.mapSportFilter) continue;
      }
      if (STATE.mapYearFilter !== "all" && !(a.date || "").startsWith(STATE.mapYearFilter)) continue;
      if (STATE.mapRegionFilter !== "all" && trk.r !== STATE.mapRegionFilter) continue;
      out.push({ act: a, trk, sm });
    }
    return out;
  }

  function updateLeafletTileLayer() {
    if (!window.L) return;
    if (mainMap) {
      if (mainTileGroup) mainMap.removeLayer(mainTileGroup);
      mainTileGroup = buildTileLayerGroup(STATE.mapStyle);
      if (mainTileGroup) mainTileGroup.addTo(mainMap);
    }
    if (miniMap) {
      if (miniTileGroup) miniMap.removeLayer(miniTileGroup);
      miniTileGroup = buildTileLayerGroup("dark");
      if (miniTileGroup) miniTileGroup.addTo(miniMap);
    }
  }

  function initOrRefreshMiniMap() {
    const el = document.getElementById("mini-gps-map");
    if (!el) return;
    if (!window.L) {
      renderFallbackCanvasMap(el, getGpsActivitiesFiltered().slice(0, 40));
      return;
    }
    if (!miniMap) {
      miniCanvasRenderer = L.canvas({ padding: 0.5 });
      miniMap = L.map(el, {
        zoomControl: false,
        attributionControl: false,
        preferCanvas: true,
        renderer: miniCanvasRenderer,
        scrollWheelZoom: false
      }).setView([46.519, 6.60], 11);
      miniTileGroup = buildTileLayerGroup("dark");
      if (miniTileGroup) miniTileGroup.addTo(miniMap);
      miniTracksLayer = L.layerGroup().addTo(miniMap);
    }
    miniMap.invalidateSize();
    miniTracksLayer.clearLayers();
    const renderer = miniCanvasRenderer;
    const lausanneTracks = getAllActivities()
      .map(a => ({ act: a, trk: STATE.gpsTracks[String(a.id)], sm: getSportMeta(a.type, a.name) }))
      .filter(x => x.trk && x.trk.p && (x.trk.r === "Lausanne • Léman" || x.trk.r === "Lavaux • Riviera"));

    const subset = lausanneTracks.length > 0 ? lausanneTracks : getGpsActivitiesFiltered().slice(0, 40);
    const bounds = [];
    subset.forEach(item => {
      const coords = getDecodedCoords(item.act.id);
      if (coords.length >= 2) {
        L.polyline(coords, {
          renderer,
          color: item.sm.hex,
          weight: 2.1,
          opacity: 0.78
        }).addTo(miniTracksLayer);
        bounds.push(coords[0], coords[coords.length - 1]);
      }
    });
    if (bounds.length > 2) {
      miniMap.fitBounds(bounds, { padding: [14, 14], maxZoom: 12 });
    }
  }

  function renderMapSidebarAndControls() {
    const allGps = getAllActivities()
      .map(a => ({ act: a, trk: STATE.gpsTracks[String(a.id)] }))
      .filter(x => x.trk && (x.trk.p || x.trk.s));

    // Regions count
    const regCounts = {};
    allGps.forEach(x => {
      const r = x.trk.r || "Autre";
      regCounts[r] = (regCounts[r] || 0) + 1;
    });
    const sortedRegs = Object.entries(regCounts).sort((a, b) => b[1] - a[1]);

    const regSelect = document.getElementById("map-region-select");
    if (regSelect) {
      let opts = `<option value="all">Tous les lieux (${sortedRegs.length} zones • ${allGps.length} tracés)</option>`;
      sortedRegs.forEach(([rName, cnt]) => {
        opts += `<option value="${escHtml(rName)}" ${STATE.mapRegionFilter === rName ? "selected" : ""}>${escHtml(rName)} (${cnt})</option>`;
      });
      regSelect.innerHTML = opts;
    }

    // Sport filter buttons active state
    document.querySelectorAll("[data-map-sport]").forEach(b => {
      b.classList.toggle("btn-primary", b.getAttribute("data-map-sport") === STATE.mapSportFilter);
    });
    document.querySelectorAll("[data-map-year]").forEach(b => {
      b.classList.toggle("btn-primary", b.getAttribute("data-map-year") === STATE.mapYearFilter);
    });
    document.querySelectorAll("[data-map-style]").forEach(b => {
      b.classList.toggle("btn-primary", b.getAttribute("data-map-style") === STATE.mapStyle);
    });

    const filtered = getGpsActivitiesFiltered();
    const totalKm = filtered.reduce((s, x) => s + Number(x.act.dist_km || 0), 0);
    const totalElev = filtered.reduce((s, x) => s + Number(x.act.elev_m || 0), 0);

    const summaryEl = document.getElementById("map-filter-summary");
    if (summaryEl) {
      summaryEl.textContent = `${filtered.length} tracés • ${Math.round(totalKm)} km • +${totalElev.toLocaleString("fr-FR")} m D+`;
    }

    const listEl = document.getElementById("map-tracks-list");
    if (listEl) {
      listEl.innerHTML = filtered.map(({ act, trk, sm }) => {
        const isSel = String(act.id) === String(STATE.selectedTrackId);
        return `
          <div onclick="selectMapTrack('${act.id}', true)" class="day-row"
               style="padding:9px 10px;${isSel ? "border-color:var(--ink-1);background:var(--bg-elev-3)" : ""}">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1">
              <div class="sport-dot-box" style="width:26px;height:26px;background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-sm")}</div>
              <div style="min-width:0;flex:1">
                <div style="font-size:0.79rem;font-weight:640;color:var(--ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(act.name))}</div>
                <div class="mono" style="font-size:0.67rem;color:var(--ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(act.date)} • ${escHtml(trk.r || "")}</div>
              </div>
            </div>
            <span class="mono" style="font-size:0.72rem;font-weight:650;color:${sm.hex};flex-shrink:0">${act.dist_km ? act.dist_km + "k" : ""}</span>
          </div>
        `;
      }).join("");
    }
  }

  function initOrRefreshMainMap(fitToVisible) {
    const el = document.getElementById("gps-map-canvas");
    if (!el) return;
    const filtered = getGpsActivitiesFiltered();

    if (!window.L) {
      renderFallbackCanvasMap(el, filtered);
      return;
    }

    if (!mainMap) {
      mainCanvasRenderer = L.canvas({ padding: 0.5, tolerance: 8 });
      mainMap = L.map(el, {
        zoomControl: false,
        preferCanvas: true,
        renderer: mainCanvasRenderer
      }).setView([46.52, 6.60], 11);
      L.control.zoom({ position: "bottomright" }).addTo(mainMap);
      mainTileGroup = buildTileLayerGroup(STATE.mapStyle);
      if (mainTileGroup) mainTileGroup.addTo(mainMap);
      mainTracksLayer = L.layerGroup().addTo(mainMap);
      highlightLayer = L.layerGroup().addTo(mainMap);
    }

    mainMap.invalidateSize();
    mainTracksLayer.clearLayers();
    highlightLayer.clearLayers();

    const renderer = mainCanvasRenderer;
    const allBounds = [];

    filtered.forEach(({ act, trk, sm }) => {
      const coords = getDecodedCoords(act.id);
      if (coords.length >= 2) {
        const line = L.polyline(coords, {
          renderer,
          color: sm.hex,
          weight: 2.5,
          opacity: 0.76
        });
        line.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          window.selectMapTrack(act.id, false);
        });
        line.addTo(mainTracksLayer);
        if (trk.b && trk.b.length === 4) {
          allBounds.push([trk.b[0], trk.b[1]], [trk.b[2], trk.b[3]]);
        } else {
          allBounds.push(coords[0], coords[coords.length - 1]);
        }
      } else if (coords.length === 1) {
        const marker = L.circleMarker(coords[0], {
          renderer,
          radius: 5,
          color: sm.hex,
          fillColor: sm.hex,
          fillOpacity: 0.85,
          weight: 1.5
        });
        marker.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          window.selectMapTrack(act.id, false);
        });
        marker.addTo(mainTracksLayer);
        allBounds.push(coords[0]);
      }
    });

    if (STATE.selectedTrackId) {
      drawHighlightedTrack(STATE.selectedTrackId, false);
    }

    if (fitToVisible && allBounds.length > 0) {
      if (STATE.mapRegionFilter === "all" && STATE.mapSportFilter === "all" && STATE.mapYearFilter === "all") {
        // Focus nicely on Western Europe / Lausanne + Côte d'Azur cluster initially instead of zooming out to Arctic 80°N
        const euroBounds = allBounds.filter(pt => pt[0] >= 40 && pt[0] <= 50 && pt[1] >= -4 && pt[1] <= 12);
        if (euroBounds.length > 4) {
          mainMap.fitBounds(euroBounds, { padding: [28, 28], maxZoom: 13 });
          return;
        }
      }
      mainMap.fitBounds(allBounds, { padding: [32, 32], maxZoom: 14 });
    }
  }

  function drawHighlightedTrack(actId, flyTo) {
    if (!window.L || !mainMap || !highlightLayer) return;
    highlightLayer.clearLayers();
    const coords = getDecodedCoords(actId);
    if (!coords || coords.length === 0) return;

    const all = getAllActivities();
    const act = all.find(a => String(a.id) === String(actId));
    const sm = act ? getSportMeta(act.type, act.name) : { hex: "#ffffff" };

    if (coords.length >= 2) {
      L.polyline(coords, { renderer: mainCanvasRenderer, interactive: false, color: "#ffffff", weight: 6.5, opacity: 0.45 }).addTo(highlightLayer);
      const fg = L.polyline(coords, { renderer: mainCanvasRenderer, interactive: false, color: sm.hex, weight: 3.8, opacity: 1.0 }).addTo(highlightLayer);
      L.circleMarker(coords[0], { renderer: mainCanvasRenderer, interactive: false, radius: 5, color: "#10b981", fillColor: "#10b981", fillOpacity: 1, weight: 2 }).addTo(highlightLayer);
      L.circleMarker(coords[coords.length - 1], { renderer: mainCanvasRenderer, interactive: false, radius: 5, color: "#ffffff", fillColor: sm.hex, fillOpacity: 1, weight: 2 }).addTo(highlightLayer);
      if (flyTo) {
        mainMap.flyToBounds(fg.getBounds(), { padding: [48, 48], maxZoom: 15, duration: 0.65 });
      }
    } else {
      L.circleMarker(coords[0], { renderer: mainCanvasRenderer, interactive: false, radius: 8, color: "#ffffff", fillColor: sm.hex, fillOpacity: 1, weight: 2.5 }).addTo(highlightLayer);
      if (flyTo) mainMap.flyTo(coords[0], 13, { duration: 0.6 });
    }
  }

  window.selectMapTrack = function (actId, flyTo) {
    STATE.selectedTrackId = String(actId);
    renderMapSidebarAndControls();
    drawHighlightedTrack(actId, Boolean(flyTo));

    const insp = document.getElementById("map-track-inspector");
    const act = getAllActivities().find(a => String(a.id) === String(actId));
    const trk = STATE.gpsTracks[String(actId)];
    if (!insp || !act) return;
    const sm = getSportMeta(act.type, act.name);
    insp.classList.remove("hidden");
    insp.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <div class="sport-dot-box" style="background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-md")}</div>
          <div style="min-width:0">
            <div style="font-size:0.7rem;color:var(--ink-3)" class="mono">${escHtml(act.date)} • ${escHtml((trk && trk.r) || "")}</div>
            <div style="font-size:0.92rem;font-weight:700;color:var(--ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(act.name))}</div>
          </div>
        </div>
        <button class="btn btn-icon btn-sm btn-ghost" onclick="clearMapSelection()">${icon("close", "ico-sm")}</button>
      </div>
      <div class="mono" style="font-size:0.74rem;color:var(--ink-2);margin:9px 0 11px">${escHtml(act.metrics || "")}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span class="tag ${sm.tag}">${escHtml(sm.name)}</span>
        <button class="btn btn-primary btn-sm" onclick="openWorkoutModal('${act.date}')"><span>Ouvrir la fiche complète</span> ${icon("arrowUpRight", "ico-sm")}</button>
      </div>
    `;
  };

  window.clearMapSelection = function () {
    STATE.selectedTrackId = null;
    if (highlightLayer) highlightLayer.clearLayers();
    const insp = document.getElementById("map-track-inspector");
    if (insp) insp.classList.add("hidden");
    renderMapSidebarAndControls();
  };

  window.setMapFilter = function (kind, val) {
    if (kind === "sport") STATE.mapSportFilter = val;
    else if (kind === "year") STATE.mapYearFilter = val;
    else if (kind === "region") STATE.mapRegionFilter = val;
    else if (kind === "style") {
      STATE.mapStyle = val;
      updateLeafletTileLayer();
      renderMapSidebarAndControls();
      return;
    }
    STATE.selectedTrackId = null;
    const insp = document.getElementById("map-track-inspector");
    if (insp) insp.classList.add("hidden");
    renderMapSidebarAndControls();
    initOrRefreshMainMap(true);
  };

  window.focusLausanneMap = function () {
    STATE.mapRegionFilter = "Lausanne • Léman";
    renderMapSidebarAndControls();
    initOrRefreshMainMap(true);
  };

  window.focusWorldMap = function () {
    STATE.mapRegionFilter = "all";
    STATE.mapSportFilter = "all";
    STATE.mapYearFilter = "all";
    renderMapSidebarAndControls();
    if (mainMap) {
      const allPts = [];
      getGpsActivitiesFiltered().forEach(x => {
        const c = getDecodedCoords(x.act.id);
        if (c.length) allPts.push(c[0]);
      });
      if (allPts.length) mainMap.fitBounds(allPts, { padding: [24, 24] });
    }
  };

  window.focusTrackOnMap = function (actId) {
    STATE.mapSportFilter = "all";
    STATE.mapYearFilter = "all";
    STATE.mapRegionFilter = "all";
    switchView("map");
    setTimeout(() => window.selectMapTrack(actId, true), 140);
  };

  function renderFallbackCanvasMap(container, items) {
    container.innerHTML = `<canvas style="width:100%;height:100%;display:block"></canvas>`;
    const cvs = container.querySelector("canvas");
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    cvs.width = Math.max(300, rect.width) * dpr;
    cvs.height = Math.max(200, rect.height) * dpr;
    const ctx = cvs.getContext("2d");
    ctx.scale(dpr, dpr);
    const w = Math.max(300, rect.width);
    const h = Math.max(200, rect.height);
    ctx.fillStyle = "#0c0e13";
    ctx.fillRect(0, 0, w, h);

    const polys = items.map(it => ({ coords: getDecodedCoords(it.act.id), hex: it.sm.hex })).filter(p => p.coords.length >= 2);
    if (!polys.length) return;
    let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
    polys.forEach(p => p.coords.forEach(([la, lo]) => {
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (lo < minLon) minLon = lo;
      if (lo > maxLon) maxLon = lo;
    }));
    const pad = 20;
    const spanLat = Math.max(0.01, maxLat - minLat);
    const spanLon = Math.max(0.01, maxLon - minLon);
    polys.forEach(p => {
      ctx.beginPath();
      ctx.strokeStyle = p.hex;
      ctx.lineWidth = 1.8;
      p.coords.forEach(([la, lo], i) => {
        const x = pad + ((lo - minLon) / spanLon) * (w - pad * 2);
        const y = h - pad - ((la - minLat) / spanLat) * (h - pad * 2);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });
  }

  function drawRouteThumbnail(canvas, coords, hex) {
    if (!canvas || !coords || coords.length < 2) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 260;
    const h = canvas.clientHeight || 130;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
    coords.forEach(([la, lo]) => {
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (lo < minLon) minLon = lo;
      if (lo > maxLon) maxLon = lo;
    });
    const pad = 16;
    const cosLat = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180);
    const dx = Math.max(0.0005, (maxLon - minLon) * cosLat);
    const dy = Math.max(0.0005, maxLat - minLat);
    const scale = Math.min((w - pad * 2) / dx, (h - pad * 2) / dy);
    const ox = (w - dx * scale) / 2;
    const oy = (h - dy * scale) / 2;

    ctx.strokeStyle = hex;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    coords.forEach(([la, lo], i) => {
      const x = ox + (lo - minLon) * cosLat * scale;
      const y = h - (oy + (la - minLat) * scale);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // ==========================================================================
  // 10. VIEW 4 — ANALYTICS & MULTI-YEAR CALENDAR (2024–2027)
  // ==========================================================================
  function getDynamicRanges() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dow = (today.getDay() + 6) % 7; // Mon=0..Sun=6
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - dow);
    const last7Start = new Date(today);
    last7Start.setDate(today.getDate() - 6);
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    return {
      todayStr: toYmd(today),
      weekStartStr: toYmd(weekStart),
      last7Str: toYmd(last7Start),
      monthKey,
      monthName: MONTH_NAMES_FR[today.getMonth() + 1],
      year: today.getFullYear()
    };
  }

  function computePeriodStats(period) {
    const all = getAllActivities();
    const dr = getDynamicRanges();
    let filtered = [];
    let label = "";
    let breakdownTitle = "";
    let breakdown = [];

    if (period === "week") {
      filtered = all.filter(a => a.date >= dr.weekStartStr && a.date <= dr.todayStr);
      label = `Semaine en cours (depuis lun. ${dr.weekStartStr.slice(8)}/${dr.weekStartStr.slice(5, 7)})`;
      breakdownTitle = "Séances de la semaine";
      breakdown = filtered.map(a => ({
        title: stripEmojis(a.name),
        tag: a.date.slice(5),
        val: a.dist_km ? `${a.dist_km} km` : formatDurationMin(a.dur_min),
        sub: `${formatDurationMin(a.dur_min)}${a.elev_m ? " • +" + a.elev_m + " m" : ""}`,
        pct: 100,
        hex: getSportMeta(a.type, a.name).hex
      }));
    } else if (period === "last_7_days") {
      filtered = all.filter(a => a.date >= dr.last7Str && a.date <= dr.todayStr);
      label = "7 derniers jours glissants";
      breakdownTitle = "Séances des 7 derniers jours";
      breakdown = filtered.map(a => ({
        title: stripEmojis(a.name),
        tag: a.date.slice(5),
        val: a.dist_km ? `${a.dist_km} km` : formatDurationMin(a.dur_min),
        sub: `${formatDurationMin(a.dur_min)}${a.avg_hr ? " • " + a.avg_hr + " bpm" : ""}`,
        pct: 100,
        hex: getSportMeta(a.type, a.name).hex
      }));
    } else if (period === "month" || period.startsWith("month:")) {
      const mk = period === "month" ? dr.monthKey : period.split(":")[1];
      const [yStr, mStr] = mk.split("-");
      filtered = all.filter(a => (a.date || "").startsWith(mk));
      label = `${MONTH_NAMES_FR[parseInt(mStr, 10)]} ${yStr}`;
      breakdownTitle = `Découpage hebdomadaire — ${label}`;
      const buckets = [
        { name: "Jours 1–7", min: 1, max: 7, acts: [] },
        { name: "Jours 8–14", min: 8, max: 14, acts: [] },
        { name: "Jours 15–21", min: 15, max: 21, acts: [] },
        { name: "Jours 22–fin", min: 22, max: 31, acts: [] }
      ];
      filtered.forEach(a => {
        const day = parseInt((a.date || "").slice(8, 10), 10) || 1;
        const b = buckets.find(x => day >= x.min && day <= x.max);
        if (b) b.acts.push(a);
      });
      const maxMin = Math.max(1, ...buckets.map(b => b.acts.reduce((s, a) => s + Number(a.dur_min || 0), 0)));
      breakdown = buckets.map(b => {
        const km = b.acts.reduce((s, a) => s + Number(a.dist_km || 0), 0);
        const mins = b.acts.reduce((s, a) => s + Number(a.dur_min || 0), 0);
        return {
          title: b.name,
          tag: `${b.acts.length} séance${b.acts.length > 1 ? "s" : ""}`,
          val: `${km.toFixed(1)} km`,
          sub: formatHoursDecimal(mins),
          pct: Math.round((mins / maxMin) * 100),
          hex: "var(--c-swim)"
        };
      });
    } else if (period === "year" || period.startsWith("year:")) {
      const yr = period === "year" ? String(dr.year) : period.split(":")[1];
      filtered = all.filter(a => (a.date || "").startsWith(yr));
      label = `Année ${yr}`;
      breakdownTitle = `Progression mensuelle — ${yr}`;
      const mList = [];
      for (let m = 1; m <= 12; m++) {
        const mk = `${yr}-${String(m).padStart(2, "0")}`;
        const mActs = filtered.filter(a => (a.date || "").startsWith(mk));
        if (mActs.length > 0 || (parseInt(yr, 10) === dr.year && m <= new Date().getMonth() + 1)) {
          mList.push({ m, mk, acts: mActs });
        }
      }
      const maxMin = Math.max(1, ...mList.map(x => x.acts.reduce((s, a) => s + Number(a.dur_min || 0), 0)));
      breakdown = mList.map(x => {
        const km = x.acts.reduce((s, a) => s + Number(a.dist_km || 0), 0);
        const mins = x.acts.reduce((s, a) => s + Number(a.dur_min || 0), 0);
        return {
          title: MONTH_NAMES_FR[x.m],
          tag: `${x.acts.length} séa.`,
          val: `${km.toFixed(1)} km`,
          sub: formatHoursDecimal(mins),
          pct: Math.round((mins / maxMin) * 100),
          hex: "var(--ink-1)"
        };
      });
    } else {
      filtered = all;
      label = "Historique complet Garmin (2024–2026+)";
      breakdownTitle = "Comparatif annuel";
      const yrs = ["2024", "2025", "2026", "2027"].map(yr => ({
        yr,
        acts: all.filter(a => (a.date || "").startsWith(yr))
      })).filter(x => x.acts.length > 0);
      const maxMin = Math.max(1, ...yrs.map(x => x.acts.reduce((s, a) => s + Number(a.dur_min || 0), 0)));
      breakdown = yrs.map(x => {
        const km = x.acts.reduce((s, a) => s + Number(a.dist_km || 0), 0);
        const mins = x.acts.reduce((s, a) => s + Number(a.dur_min || 0), 0);
        return {
          title: `Saison ${x.yr}`,
          tag: `${x.acts.length} séances`,
          val: `${km.toFixed(0)} km`,
          sub: formatHoursDecimal(mins),
          pct: Math.round((mins / maxMin) * 100),
          hex: "var(--c-bike)"
        };
      });
    }

    const totalKm = filtered.reduce((s, a) => s + Number(a.dist_km || 0), 0);
    const totalMin = filtered.reduce((s, a) => s + Number(a.dur_min || 0), 0);
    const totalElev = filtered.reduce((s, a) => s + Number(a.elev_m || 0), 0);
    const totalKcal = filtered.reduce((s, a) => s + Number(a.calories || 0), 0);

    // Group by sport
    const bySport = {};
    filtered.forEach(a => {
      const sm = getSportMeta(a.type, a.name);
      if (!bySport[sm.key]) {
        bySport[sm.key] = { meta: sm, km: 0, min: 0, count: 0, elev: 0 };
      }
      bySport[sm.key].km += Number(a.dist_km || 0);
      bySport[sm.key].min += Number(a.dur_min || 0);
      bySport[sm.key].elev += Number(a.elev_m || 0);
      bySport[sm.key].count += 1;
    });
    const sports = Object.values(bySport).sort((a, b) => b.min - a.min).map(s => ({
      ...s,
      pctDist: totalKm > 0 ? (s.km / totalKm) * 100 : 0,
      pctDur: totalMin > 0 ? (s.min / totalMin) * 100 : 0,
      pctCount: filtered.length > 0 ? (s.count / filtered.length) * 100 : 0
    }));

    return { filtered, label, totalKm, totalMin, totalElev, totalKcal, breakdownTitle, breakdown, sports };
  }

  window.setAnalyticsPeriod = function (p) {
    STATE.statPeriod = p;
    renderAnalyticsStatsBlock();
  };

  window.selectCalendarYear = function (yr) {
    STATE.calendarYear = Number(yr);
    renderAnnualCalendarBlock();
  };

  window.toggleBreakdown = function () {
    STATE.breakdownOpen = !STATE.breakdownOpen;
    renderAnalyticsStatsBlock();
  };

  function renderAnalyticsView() {
    renderAnalyticsStatsBlock();
    renderAnalyticsTrendsBlock();
    renderAnnualCalendarBlock();
  }

  window.setTrendMetric = function (m) {
    STATE.trendMetric = m;
    renderAnalyticsTrendsBlock();
  };

  window.setTrendGranularity = function (g) {
    STATE.trendGranularity = g;
    renderAnalyticsTrendsBlock();
  };

  window.showTrendTooltip = function (idx, e) {
    const tip = document.getElementById("floating-tooltip");
    const b = STATE.trendBuckets && STATE.trendBuckets[idx];
    if (!tip || !b) return;
    tip.innerHTML = `
      <div class="mono" style="font-size:0.68rem;color:var(--ink-3);margin-bottom:4px">${escHtml(b.fullLabel)}</div>
      <div class="mono" style="font-size:0.78rem;font-weight:700;color:var(--ink-1)">${b.dist.toFixed(1)} km • ${(b.timeMin / 60).toFixed(1)} h • ${b.sessions} séance${b.sessions > 1 ? "s" : ""}</div>
      ${b.topSports ? `<div style="font-size:0.69rem;color:var(--ink-2);margin-top:3px">${escHtml(b.topSports)}</div>` : ""}
    `;
    window.moveDayTooltip(e);
    tip.classList.add("visible");
  };

  function computeTrendBuckets(granularity) {
    const all = getAllActivities().filter(a => !isCommuteActivity(a));
    const now = new Date();
    const buckets = [];

    if (granularity === "month") {
      // 12 derniers mois
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        buckets.push({
          key,
          label: `${MONTH_SHORT_FR[d.getMonth() + 1]}`,
          fullLabel: `${MONTH_NAMES_FR[d.getMonth() + 1]} ${d.getFullYear()}`,
          dist: 0,
          timeMin: 0,
          sessions: 0,
          bySport: {}
        });
      }
      const byKey = new Map(buckets.map(b => [b.key, b]));
      all.forEach(a => {
        const k = String(a.date || "").slice(0, 7);
        const b = byKey.get(k);
        if (!b) return;
        b.dist += Number(a.dist_km || 0);
        b.timeMin += Number(a.dur_min || 0);
        b.sessions += 1;
        const sm = getSportMeta(a.type, a.name);
        b.bySport[sm.short] = (b.bySport[sm.short] || 0) + 1;
      });
    } else {
      // 16 dernières semaines (Lundi -> Dimanche)
      const dow = (now.getDay() + 6) % 7; // 0=Mon
      const curMon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
      for (let i = 15; i >= 0; i--) {
        const mon = new Date(curMon.getFullYear(), curMon.getMonth(), curMon.getDate() - i * 7);
        const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
        const startStr = toYmd(mon);
        const endStr = toYmd(sun);
        buckets.push({
          key: startStr,
          startStr,
          endStr,
          label: `${mon.getDate()} ${MONTH_SHORT_FR[mon.getMonth() + 1]}`,
          fullLabel: `Sem. ${mon.getDate()} ${MONTH_SHORT_FR[mon.getMonth() + 1]} – ${sun.getDate()} ${MONTH_SHORT_FR[sun.getMonth() + 1]}`,
          dist: 0,
          timeMin: 0,
          sessions: 0,
          bySport: {}
        });
      }
      all.forEach(a => {
        const ds = String(a.date || "");
        if (!ds) return;
        for (const b of buckets) {
          if (ds >= b.startStr && ds <= b.endStr) {
            b.dist += Number(a.dist_km || 0);
            b.timeMin += Number(a.dur_min || 0);
            b.sessions += 1;
            const sm = getSportMeta(a.type, a.name);
            b.bySport[sm.short] = (b.bySport[sm.short] || 0) + 1;
            break;
          }
        }
      });
    }

    buckets.forEach(b => {
      const pairs = Object.entries(b.bySport).sort((x, y) => y[1] - x[1]).slice(0, 3);
      b.topSports = pairs.map(([k, v]) => `${k}: ${v}`).join(" • ");
    });
    return buckets;
  }

  function renderAnalyticsTrendsBlock() {
    const el = document.getElementById("analytics-trends-container");
    if (!el) return;

    const metric = STATE.trendMetric || "dist";
    const gran = STATE.trendGranularity || "week";
    const buckets = computeTrendBuckets(gran);
    STATE.trendBuckets = buckets;

    const cfg = metric === "time"
      ? { label: "Temps d'entraînement", unit: "h", color: "#38bdf8", getVal: b => b.timeMin / 60, fmt: v => `${v.toFixed(1)} h` }
      : (metric === "sessions"
        ? { label: "Nombre de séances", unit: "séances", color: "#10b981", getVal: b => b.sessions, fmt: v => `${Math.round(v)}` }
        : { label: "Distance cumulée", unit: "km", color: "#f59e0b", getVal: b => b.dist, fmt: v => `${v.toFixed(1)} km` });

    const vals = buckets.map(cfg.getVal);
    const maxV = Math.max(1, ...vals);
    const niceMax = metric === "sessions" ? Math.ceil(maxV * 1.15) : Math.ceil((maxV * 1.15) / 5) * 5;
    const sumV = vals.reduce((s, v) => s + v, 0);
    const avgV = vals.length ? sumV / vals.length : 0;
    const peakIdx = vals.indexOf(Math.max(...vals));
    const lastV = vals[vals.length - 1] || 0;

    // SVG dimensions
    const W = 760, H = 220;
    const padL = 44, padR = 16, padT = 18, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : plotW;

    const pts = vals.map((v, i) => ({
      x: padL + i * stepX,
      y: padT + plotH - (v / (niceMax || 1)) * plotH,
      v,
      i
    }));

    // Smooth cubic bezier path (Catmull-Rom -> Bezier, clamped to baseline)
    let lineD = "";
    if (pts.length > 0) {
      lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = Math.min(padT + plotH, Math.max(padT, p1.y + (p2.y - p0.y) / 6));
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = Math.min(padT + plotH, Math.max(padT, p2.y - (p3.y - p1.y) / 6));
        lineD += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
    }
    const baseLineY = padT + plotH;
    const areaD = pts.length ? `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${baseLineY} L ${pts[0].x.toFixed(1)} ${baseLineY} Z` : "";
    const avgY = padT + plotH - (avgV / (niceMax || 1)) * plotH;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const val = niceMax * f;
      const y = padT + plotH - f * plotH;
      const lbl = metric === "sessions" ? String(Math.round(val)) : (val >= 10 ? String(Math.round(val)) : val.toFixed(1));
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="rgba(158,158,168,0.75)" font-size="9.5" font-family="JetBrains Mono, monospace">${lbl}</text>
      `;
    }).join("");

    const xLabelStep = gran === "week" ? 2 : 1;
    const xTicks = pts.map((p, i) => {
      if (i % xLabelStep !== 0 && i !== pts.length - 1) return "";
      return `<text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="rgba(158,158,168,0.8)" font-size="9.5" font-family="JetBrains Mono, monospace">${escHtml(buckets[i].label)}</text>`;
    }).join("");

    const gradId = `trendGrad_${metric}_${gran}`;
    el.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">
          <div>
            <div class="card-eyebrow">${icon("pulse", "ico-sm")} Courbes d'évolution</div>
            <div class="card-title">${escHtml(cfg.label)} • ${gran === "week" ? "16 dernières semaines" : "12 derniers mois"}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
            <div style="display:flex;gap:4px">
              <button type="button" class="btn btn-sm ${metric === "dist" ? "btn-primary" : ""}" onclick="setTrendMetric('dist')">Distance</button>
              <button type="button" class="btn btn-sm ${metric === "time" ? "btn-primary" : ""}" onclick="setTrendMetric('time')">Temps</button>
              <button type="button" class="btn btn-sm ${metric === "sessions" ? "btn-primary" : ""}" onclick="setTrendMetric('sessions')">Séances</button>
            </div>
            <div style="display:flex;gap:4px">
              <button type="button" class="btn btn-sm ${gran === "week" ? "btn-primary" : ""}" onclick="setTrendGranularity('week')">Semaines</button>
              <button type="button" class="btn btn-sm ${gran === "month" ? "btn-primary" : ""}" onclick="setTrendGranularity('month')">Mois</button>
            </div>
          </div>
        </div>

        <div class="trend-kpi-strip">
          <div class="bio-tile">
            <div class="bio-head"><span>Période en cours</span></div>
            <div class="bio-val num" style="color:${cfg.color}">${escHtml(cfg.fmt(lastV))}</div>
            <div class="bio-sub">${escHtml(buckets[buckets.length - 1] ? buckets[buckets.length - 1].label : "")}</div>
          </div>
          <div class="bio-tile">
            <div class="bio-head"><span>Moyenne / ${gran === "week" ? "sem." : "mois"}</span></div>
            <div class="bio-val num">${escHtml(cfg.fmt(avgV))}</div>
            <div class="bio-sub">Ligne pointillée</div>
          </div>
          <div class="bio-tile">
            <div class="bio-head"><span>Pic max</span></div>
            <div class="bio-val num">${escHtml(cfg.fmt(vals[peakIdx] || 0))}</div>
            <div class="bio-sub">${escHtml(buckets[peakIdx] ? buckets[peakIdx].label : "--")}</div>
          </div>
        </div>

        <div class="trend-chart-wrap">
          <svg class="trend-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${cfg.color}" stop-opacity="0.34"/>
                <stop offset="100%" stop-color="${cfg.color}" stop-opacity="0.01"/>
              </linearGradient>
            </defs>
            ${yTicks}
            <line x1="${padL}" y1="${avgY.toFixed(1)}" x2="${W - padR}" y2="${avgY.toFixed(1)}" stroke="${cfg.color}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 4"/>
            <path d="${areaD}" fill="url(#${gradId})"/>
            <path d="${lineD}" fill="none" stroke="${cfg.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            ${xTicks}
            ${pts.map(p => `
              <circle class="trend-node" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4"
                fill="#0b0b0f" stroke="${cfg.color}" stroke-width="2"
                onmouseenter="showTrendTooltip(${p.i}, event)"
                onmousemove="moveDayTooltip(event)"
                onmouseleave="hideDayTooltip()"
                onclick="showTrendTooltip(${p.i}, event)"/>
            `).join("")}
          </svg>
        </div>
      </div>
    `;
  }

  function renderAnalyticsStatsBlock() {
    const dr = getDynamicRanges();
    const all = getAllActivities();
    const monthSet = new Set([dr.monthKey]);
    all.forEach(a => { if (a.date && a.date.length >= 7) monthSet.add(a.date.slice(0, 7)); });
    const sortedMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

    const stats = computePeriodStats(STATE.statPeriod);
    const el = document.getElementById("analytics-stats-container");
    if (!el) return;

    // Build concentric 3-ring SVG (Distance r=112, Time r=88, Sessions r=64)
    function ringCircles(pctKey, r) {
      const circ = 2 * Math.PI * r;
      let offset = 0;
      const active = stats.sports.filter(s => s[pctKey] > 0.3);
      return active.map(s => {
        const len = (s[pctKey] / 100) * circ;
        const gap = active.length > 1 && len > 4 ? 2 : 0;
        const curOff = offset;
        offset += len;
        return `<circle cx="135" cy="135" r="${r}" fill="none" stroke="${s.meta.hex}" stroke-width="13"
                  stroke-dasharray="${Math.max(0.5, len - gap).toFixed(1)} ${circ.toFixed(1)}"
                  stroke-dashoffset="${(-curOff).toFixed(1)}"/>`;
      }).join("");
    }

    const topSport = stats.sports[0];

    el.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--border-subtle);margin-bottom:16px">
          <div>
            <div class="card-eyebrow">${icon("chart", "ico-sm")} Volume & Répartition</div>
            <div class="card-title">${escHtml(stats.label)}</div>
          </div>

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
            <button class="btn btn-sm ${STATE.statPeriod === "week" ? "btn-primary" : ""}" onclick="setAnalyticsPeriod('week')">Cette semaine</button>
            <button class="btn btn-sm ${STATE.statPeriod === "last_7_days" ? "btn-primary" : ""}" onclick="setAnalyticsPeriod('last_7_days')">7 jours</button>
            <button class="btn btn-sm ${STATE.statPeriod === "month" ? "btn-primary" : ""}" onclick="setAnalyticsPeriod('month')">Ce mois (${escHtml(dr.monthName)})</button>
            <select class="select" style="width:auto;padding:5px 10px;font-size:0.74rem" onchange="setAnalyticsPeriod(this.value === '${dr.monthKey}' ? 'month' : 'month:' + this.value)">
              ${sortedMonths.map(mk => {
                const [y, m] = mk.split("-");
                const sel = (STATE.statPeriod === "month" && mk === dr.monthKey) || STATE.statPeriod === `month:${mk}`;
                return `<option value="${mk}" ${sel ? "selected" : ""}>${MONTH_NAMES_FR[parseInt(m, 10)]} ${y}</option>`;
              }).join("")}
            </select>
            <button class="btn btn-sm ${STATE.statPeriod === "year" ? "btn-primary" : ""}" onclick="setAnalyticsPeriod('year')">Année ${dr.year}</button>
            <button class="btn btn-sm ${STATE.statPeriod === "all_time" ? "btn-primary" : ""}" onclick="setAnalyticsPeriod('all_time')">Tout</button>
          </div>
        </div>

        <div class="grid-4" style="margin-bottom:16px">
          <div class="bio-tile" style="padding:14px">
            <div class="bio-head"><span>Distance cumulée</span></div>
            <div class="num" style="font-size:1.65rem;font-weight:760;letter-spacing:-0.03em">${stats.totalKm.toFixed(1)} <span style="font-size:0.85rem;font-weight:500;color:var(--ink-2)">km</span></div>
            <div class="bio-sub">${stats.filtered.length} activité${stats.filtered.length > 1 ? "s" : ""} enregistrée${stats.filtered.length > 1 ? "s" : ""}</div>
          </div>
          <div class="bio-tile" style="padding:14px">
            <div class="bio-head"><span>Temps d'effort</span></div>
            <div class="num" style="font-size:1.65rem;font-weight:760;letter-spacing:-0.03em">${(stats.totalMin / 60).toFixed(1)} <span style="font-size:0.85rem;font-weight:500;color:var(--ink-2)">h</span></div>
            <div class="bio-sub">${formatDurationMin(stats.totalMin)} au total</div>
          </div>
          <div class="bio-tile" style="padding:14px">
            <div class="bio-head"><span>Dénivelé positif</span></div>
            <div class="num" style="font-size:1.65rem;font-weight:760;letter-spacing:-0.03em">+${stats.totalElev.toLocaleString("fr-FR")} <span style="font-size:0.85rem;font-weight:500;color:var(--ink-2)">m</span></div>
            <div class="bio-sub">${(stats.totalElev / 4808).toFixed(1)}× le Mont-Blanc</div>
          </div>
          <div class="bio-tile" style="padding:14px">
            <div class="bio-head"><span>Dépense énergétique</span></div>
            <div class="num" style="font-size:1.65rem;font-weight:760;letter-spacing:-0.03em">${stats.totalKcal.toLocaleString("fr-FR")} <span style="font-size:0.85rem;font-weight:500;color:var(--ink-2)">kcal</span></div>
            <div class="bio-sub">Moy. ${stats.filtered.length ? Math.round(stats.totalMin / stats.filtered.length) : 0} min / séance</div>
          </div>
        </div>

        <div style="padding-top:12px;border-top:1px solid var(--border-subtle);margin-bottom:16px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
            <span style="font-size:0.75rem;font-weight:650;color:var(--ink-2);text-transform:uppercase;letter-spacing:0.06em">${escHtml(stats.breakdownTitle)}</span>
            <button class="btn btn-sm btn-ghost" onclick="toggleBreakdown()">${STATE.breakdownOpen ? "Masquer" : "Afficher"}</button>
          </div>
          ${STATE.breakdownOpen ? `
            <div class="grid-4">
              ${stats.breakdown.length ? stats.breakdown.map(b => `
                <div class="bio-tile">
                  <div class="bio-head"><span>${escHtml(b.title)}</span><span class="mono">${escHtml(b.tag)}</span></div>
                  <div class="bio-val num">${escHtml(b.val)}</div>
                  <div class="bio-sub">${escHtml(b.sub)}</div>
                  <div class="bar-track"><div class="bar-fill" style="width:${Math.max(4, b.pct)}%;background:${b.hex}"></div></div>
                </div>
              `).join("") : `<div style="font-size:0.78rem;color:var(--ink-3)">Aucune séance sur cette période.</div>`}
            </div>
          ` : ""}
        </div>

        <div style="padding-top:16px;border-top:1px solid var(--border-subtle);display:grid;grid-template-columns:270px minmax(0,1fr);gap:24px;align-items:center" class="analytics-rings-wrap">
          <div style="position:relative;width:250px;height:250px;margin:0 auto">
            <svg viewBox="0 0 270 270" style="width:100%;height:100%;transform:rotate(-90deg)">
              <circle cx="135" cy="135" r="112" fill="none" stroke="var(--track-bg)" stroke-width="13"/>
              <circle cx="135" cy="135" r="88" fill="none" stroke="var(--track-bg)" stroke-width="13"/>
              <circle cx="135" cy="135" r="64" fill="none" stroke="var(--track-bg)" stroke-width="13"/>
              ${ringCircles("pctDist", 112)}
              ${ringCircles("pctDur", 88)}
              ${ringCircles("pctCount", 64)}
            </svg>
            <div class="gauge-center" style="padding:20px">
              ${topSport ? `
                <span style="color:${topSport.meta.hex}">${icon(topSport.meta.icon, "ico-lg")}</span>
                <span class="num" style="font-size:1.15rem;font-weight:750;margin-top:4px">${Math.round(topSport.pctDur)}%</span>
                <span style="font-size:0.68rem;color:var(--ink-2)">${escHtml(topSport.meta.name)}</span>
              ` : `<span style="font-size:0.75rem;color:var(--ink-3)">0 séance</span>`}
            </div>
          </div>

          <div class="stack-sm">
            <div style="display:flex;gap:14px;font-size:0.7rem;color:var(--ink-3);padding-bottom:4px" class="mono">
              <span>Anneau ext. : Distance</span>
              <span>Milieu : Temps</span>
              <span>Int. : Séances</span>
            </div>
            ${stats.sports.map(s => `
              <div class="day-row" style="cursor:default;padding:9px 12px">
                <div style="display:flex;align-items:center;gap:10px;min-width:135px">
                  <span style="width:9px;height:9px;border-radius:50%;background:${s.meta.hex};flex-shrink:0"></span>
                  <span style="color:${s.meta.hex}">${icon(s.meta.icon, "ico-sm")}</span>
                  <span style="font-size:0.82rem;font-weight:640">${escHtml(s.meta.name)}</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;text-align:right;flex:1" class="mono">
                  <div>
                    <div style="font-size:0.78rem;font-weight:680;color:var(--ink-1)">${s.km.toFixed(1)} km</div>
                    <div style="font-size:0.66rem;color:var(--ink-3)">${s.pctDist.toFixed(0)}% dist.</div>
                  </div>
                  <div>
                    <div style="font-size:0.78rem;font-weight:680;color:var(--ink-1)">${(s.min / 60).toFixed(1)} h</div>
                    <div style="font-size:0.66rem;color:var(--ink-3)">${s.pctDur.toFixed(0)}% temps</div>
                  </div>
                  <div>
                    <div style="font-size:0.78rem;font-weight:680;color:var(--ink-1)">${s.count} séa.</div>
                    <div style="font-size:0.66rem;color:var(--ink-3)">${s.pctCount.toFixed(0)}% vol.</div>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderAnnualCalendarBlock() {
    const el = document.getElementById("analytics-calendar-container");
    if (!el) return;
    const yr = STATE.calendarYear;
    const todayStr = getTodayStr();
    const curMonthKey = todayStr.slice(0, 7);
    const all = getAllActivities();

    const yearCounts = {};
    [2024, 2025, 2026, 2027].forEach(y => {
      yearCounts[y] = all.filter(a => (a.date || "").startsWith(String(y))).length;
    });

    let monthsHtml = "";
    for (let m = 1; m <= 12; m++) {
      const mKey = `${yr}-${String(m).padStart(2, "0")}`;
      const firstDow = (new Date(yr, m - 1, 1).getDay() + 6) % 7;
      const daysInM = new Date(yr, m, 0).getDate();
      const mActsCount = all.filter(a => (a.date || "").startsWith(mKey)).length;

      let cells = "";
      for (let e = 0; e < firstDow; e++) cells += `<div></div>`;
      for (let d = 1; d <= daysInM; d++) {
        const fDate = `${mKey}-${String(d).padStart(2, "0")}`;
        const dActs = getActivitiesForDate(fDate);
        const isToday = fDate === todayStr;
        const isRace = fDate === "2027-04-25";

        let dots = "";
        if (dActs.length > 0) {
          const seen = [];
          dActs.forEach(a => {
            const hx = getSportMeta(a.type, a.name).hex;
            if (!seen.includes(hx) && seen.length < 3) seen.push(hx);
          });
          dots = `<div class="cal-dots">${seen.map(c => `<span class="cal-dot-item" style="background:${c}"></span>`).join("")}</div>`;
        } else if (isRace) {
          dots = `<div class="cal-dots"><span class="cal-dot-item" style="background:var(--c-bike)"></span></div>`;
        }

        cells += `
          <div class="cal-day ${dActs.length ? "has-act" : ""} ${isToday ? "is-today" : ""}"
               style="${isRace ? "border-color:var(--c-bike);color:var(--c-bike);font-weight:750" : ""}"
               onclick="openWorkoutModal('${fDate}')"
               onmouseenter="showDayTooltip('${fDate}', event)"
               onmousemove="moveDayTooltip(event)"
               onmouseleave="hideDayTooltip()">
            <span class="num">${d}</span>
            ${dots}
          </div>
        `;
      }

      monthsHtml += `
        <div class="month-box ${mKey === curMonthKey ? "is-current-month" : ""}">
          <div onclick="setAnalyticsPeriod('month:${mKey}')" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;cursor:pointer">
            <span style="font-size:0.78rem;font-weight:680;color:var(--ink-1)">${MONTH_NAMES_FR[m]}</span>
            <span class="mono" style="font-size:0.68rem;color:${mActsCount ? "var(--c-ok)" : "var(--ink-3)"}">${mActsCount ? mActsCount + " séa." : "—"}</span>
          </div>
          <div class="cal-weekdays"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
          <div class="cal-days-grid">${cells}</div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px">
          <div>
            <div class="card-eyebrow">${icon("calendar", "ico-sm")} Calendrier Annuel Multi-Sport</div>
            <div class="card-title">Saison ${yr} • ${yearCounts[yr] || 0} séances Garmin</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${[2024, 2025, 2026, 2027].map(y => `
              <button class="btn btn-sm ${yr === y ? "btn-primary" : ""}" onclick="selectCalendarYear(${y})">
                <span class="mono">${y} (${yearCounts[y] || 0})</span>
              </button>
            `).join("")}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:0.72rem;color:var(--ink-2);margin-bottom:14px">
          <span style="display:inline-flex;align-items:center;gap:5px"><span class="cal-dot-item" style="width:7px;height:7px;background:var(--c-run)"></span>Course</span>
          <span style="display:inline-flex;align-items:center;gap:5px"><span class="cal-dot-item" style="width:7px;height:7px;background:var(--c-bike)"></span>Vélo</span>
          <span style="display:inline-flex;align-items:center;gap:5px"><span class="cal-dot-item" style="width:7px;height:7px;background:var(--c-swim)"></span>Natation</span>
          <span style="display:inline-flex;align-items:center;gap:5px"><span class="cal-dot-item" style="width:7px;height:7px;background:var(--c-water)"></span>Kite & Voile</span>
          <span style="display:inline-flex;align-items:center;gap:5px"><span class="cal-dot-item" style="width:7px;height:7px;background:var(--c-alpine)"></span>Ski & Montagne</span>
        </div>

        <div class="months-grid">${monthsHtml}</div>
      </div>
    `;
  }

  // Tooltip handlers
  window.showDayTooltip = function (dateStr, e) {
    const tip = document.getElementById("floating-tooltip");
    if (!tip) return;
    const acts = getActivitiesForDate(dateStr);
    if (!acts.length && dateStr !== "2027-04-25") {
      tip.classList.remove("visible");
      return;
    }
    if (dateStr === "2027-04-25" && !acts.length) {
      tip.innerHTML = `<div style="font-size:0.75rem;font-weight:700;color:var(--c-bike)">25 Avril 2027 • Cannes Triathlon L</div><div style="font-size:0.69rem;color:var(--ink-2)">2 km Mer • 90 km Vélo • 21.1 km CàP</div>`;
    } else {
      tip.innerHTML = `
        <div class="mono" style="font-size:0.67rem;color:var(--ink-3);margin-bottom:3px">${escHtml(dateStr)}</div>
        ${acts.map(a => {
          const sm = getSportMeta(a.type, a.name);
          return `<div style="font-size:0.76rem;font-weight:650;color:var(--ink-1);display:flex;align-items:center;gap:5px"><span style="color:${sm.hex}">${icon(sm.icon, "ico-sm")}</span>${escHtml(stripEmojis(a.name))}</div>
                  <div class="mono" style="font-size:0.68rem;color:var(--ink-2)">${escHtml(a.metrics || "")}</div>`;
        }).join('<div style="height:4px"></div>')}
      `;
    }
    window.moveDayTooltip(e);
    tip.classList.add("visible");
  };

  window.moveDayTooltip = function (e) {
    const tip = document.getElementById("floating-tooltip");
    if (!tip) return;
    tip.style.left = `${e.clientX}px`;
    tip.style.top = `${e.clientY - 10}px`;
  };

  window.hideDayTooltip = function () {
    const tip = document.getElementById("floating-tooltip");
    if (tip) tip.classList.remove("visible");
  };

  // ==========================================================================
  // 11. VIEW 5 — PHYSIOLOGY & KARVONEN %FCR HEART RATE ZONES
  // ==========================================================================
  function renderPhysiologyView() {
    const el = document.getElementById("physiology-container");
    if (!el) return;
    const h = STATE.health || {};
    const z = STATE.zones || {};
    const t = computeLiveTelemetry();

    const rhr = h.resting_hr || 42;
    const maxHr = h.max_hr || z.max_hr || 201;
    const reserve = maxHr - rhr;
    const lt = z.lactate_threshold || 181;
    const z1 = z.z1_floor || 116;
    const z2 = z.z2_floor || 143;
    const z3 = z.z3_floor || 160;
    const z4 = z.z4_floor || 171;
    const z5 = z.z5_floor || 180;

    const zonesDef = [
      { code: "Z1", name: "Récupération Active", pct: "< 63% FCR", range: `${z1} – ${z2 - 1} bpm`, color: "#94a3b8", desc: "Échauffement, retour au calme et drainage musculaire sans coût métabolique." },
      { code: "Z2", name: "Endurance Fondamentale (Cible Triathlon L)", pct: "63% – 73% FCR", range: `${z2} – ${z3 - 1} bpm`, color: "#10b981", featured: true, desc: "Densité mitochondriale, oxydation lipidique maximale et économie cardiaque. Allure cible sur les 90 km vélo et les deux premiers tiers du semi-marathon de Cannes." },
      { code: "Z3", name: "Tempo Aérobie", pct: "74% – 80% FCR", range: `${z3} – ${z4 - 1} bpm`, color: "#f59e0b", desc: "Allure soutenue sur portions roulantes face au vent et cols montés au train." },
      { code: "Z4", name: "Seuil Lactique Anaérobie", pct: "81% – 86% FCR", range: `${z4} – ${z5 - 1} bpm`, color: "#f97316", desc: `Travail qualitatif autour de ton seuil mesuré par Garmin (${lt} bpm) : blocs de 4 à 10 min pour repousser l'accumulation de lactate.` },
      { code: "Z5", name: "Puissance Aérobie Maximale (VO2max)", pct: "87% – 100% FCR", range: `${z5} – ${maxHr} bpm`, color: "#f43f5e", desc: "Au-delà du seuil lactique : répétitions courtes haute intensité, relances et finish." }
    ];

    el.innerHTML = `
      <div class="stack-lg">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-eyebrow">${icon("heart", "ico-sm")} Biométrie Garmin Connect • Méthode Karvonen (%FCR)</div>
              <div class="card-title">Constantes physiologiques & préparation du jour</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <span class="tag ${scoreTagClass(t.morningScore)}">Matin ${t.morningScore}/100</span>
              <span class="tag ${scoreTagClass(t.liveScore)}">Direct ${t.liveScore}/100</span>
            </div>
          </div>

          <div class="grid-5" style="margin-bottom:16px">
            <div class="bio-tile"><div class="bio-head"><span>FC Repos</span></div><div class="bio-val num">${rhr} bpm</div><div class="bio-sub">Mesure nocturne Garmin</div></div>
            <div class="bio-tile"><div class="bio-head"><span>FC Maximale</span></div><div class="bio-val num">${maxHr} bpm</div><div class="bio-sub">Plafond cardiaque</div></div>
            <div class="bio-tile"><div class="bio-head"><span>Réserve (FCR)</span></div><div class="bio-val num">${reserve} bpm</div><div class="bio-sub">FC Max − FC Repos</div></div>
            <div class="bio-tile"><div class="bio-head"><span>Seuil Lactique</span></div><div class="bio-val num" style="color:var(--c-bike)">${lt} bpm</div><div class="bio-sub">Pivot Z4 / Z5 Garmin</div></div>
            <div class="bio-tile"><div class="bio-head"><span>VO2max Course</span></div><div class="bio-val num" style="color:var(--c-ok)">${h.vo2max_running || 49.8}</div><div class="bio-sub">mL / kg / min</div></div>
          </div>

          <div class="grid-3">
            <div class="bio-tile" style="padding:13px;border-color:rgba(16,185,129,0.28)">
              <div style="font-size:0.76rem;font-weight:680;color:var(--c-ok)">Score &gt; 75 — Fenêtre Haute Intensité</div>
              <p style="font-size:0.74rem;color:var(--ink-2);line-height:1.42">Feu vert pour le travail au seuil Z4 (${z4}–${z5 - 1} bpm), la vélocité rapide (172+ spm) ou les sorties vélo à fort D+.</p>
            </div>
            <div class="bio-tile" style="padding:13px;border-color:rgba(245,158,11,0.28)">
              <div style="font-size:0.76rem;font-weight:680;color:var(--c-warn)">Score 50 à 74 — Endurance Z2</div>
              <p style="font-size:0.74rem;color:var(--ink-2);line-height:1.42">Volume aérobie strict en Zone 2 (${z2}–${z3 - 1} bpm), éducatifs de glisse en bassin 25m ou vélocité souple.</p>
            </div>
            <div class="bio-tile" style="padding:13px;border-color:rgba(239,68,68,0.28)">
              <div style="font-size:0.76rem;font-weight:680;color:var(--c-low)">Score &lt; 50 — Régénération</div>
              <p style="font-size:0.74rem;color:var(--ink-2);line-height:1.42">Assimilation prioritaire : repos, mobilité ou natation détox Z1 (&lt; ${z2} bpm) au pull-buoy sans dette supplémentaire.</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-eyebrow">${icon("pulse", "ico-sm")} Calibrage officiel Garmin Connect</div>
              <div class="card-title">Les 5 zones cardiaques (%FCR) & stratégie Cannes Triathlon L</div>
            </div>
            <span class="tag tag-neutral mono">FC = ${rhr} + %FCR × ${reserve}</span>
          </div>

          <div class="stack-sm" style="margin-bottom:18px">
            ${zonesDef.map(zf => `
              <div style="padding:13px 15px;border-radius:11px;background:var(--bg-elev-2);border:${zf.featured ? "1.5px solid " + zf.color : "1px solid var(--border-subtle)"};display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
                <div style="min-width:240px;flex:1">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <span class="mono" style="font-size:0.76rem;font-weight:760;padding:2px 7px;border-radius:5px;background:${zf.color}22;color:${zf.color}">${zf.code}</span>
                    <span style="font-size:0.88rem;font-weight:680;color:var(--ink-1)">${escHtml(zf.name)}</span>
                    <span class="mono" style="font-size:0.7rem;color:var(--ink-3)">${escHtml(zf.pct)}</span>
                  </div>
                  <p style="font-size:0.75rem;color:var(--ink-2);margin-top:4px;line-height:1.42">${escHtml(zf.desc)}</p>
                </div>
                <div class="mono" style="font-size:1.12rem;font-weight:760;color:${zf.color};white-space:nowrap">${zf.range}</div>
              </div>
            `).join("")}
          </div>

          <div class="grid-3">
            <div class="bio-tile" style="padding:14px">
              <div style="display:flex;align-items:center;gap:7px;font-size:0.82rem;font-weight:680;color:var(--c-swim)">${icon("swim", "ico-sm")} 1. Natation Mer (2.0 km)</div>
              <p style="font-size:0.74rem;color:var(--ink-2);line-height:1.42">Placement fluide sur 150 m puis stabilisation immédiate en Z1/Z2 basse (&lt; ${z2 + 3} bpm), glisse longue en néoprène pour sortir de l'eau frais.</p>
            </div>
            <div class="bio-tile" style="padding:14px">
              <div style="display:flex;align-items:center;gap:7px;font-size:0.82rem;font-weight:680;color:var(--c-bike)">${icon("bike", "ico-sm")} 2. Vélo Arrière-Pays (90 km • 1450m D+)</div>
              <p style="font-size:0.74rem;color:var(--ink-2);line-height:1.42">Discipline stricte en Zone 2 (${z2}–${z3 - 1} bpm) sur le plat en position aéro, plafond absolu à ${z4 - 2} bpm dans les cols + 70 g glucides/h.</p>
            </div>
            <div class="bio-tile" style="padding:14px">
              <div style="display:flex;align-items:center;gap:7px;font-size:0.82rem;font-weight:680;color:var(--c-run)">${icon("run", "ico-sm")} 3. Semi-Marathon Croisette (21.1 km)</div>
              <p style="font-size:0.74rem;color:var(--ink-2);line-height:1.42">Départ contrôlé en Z2 haute (${z3 - 5}–${z3} bpm, cadence 174+ spm) sur les 14 premiers km, ouverture progressive en Z3/Z4 sur la boucle finale.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // 12. VIEW 6 — WORKSPACE (JOURNAL DE BORD & ÉQUIPEMENT TRIATHLON)
  // ==========================================================================
  function renderWorkspaceView() {
    renderJournalColumn();
    renderGearColumn();
  }

  function renderJournalColumn() {
    const el = document.getElementById("workspace-journal-list");
    if (!el) return;
    const list = STATE.journal.filter(e => {
      if (STATE.journalFilter === "all") return true;
      return getSportMeta(e.sport, e.title).key === STATE.journalFilter;
    });

    if (!list.length) {
      el.innerHTML = `<div style="padding:18px;text-align:center;font-size:0.8rem;color:var(--ink-3)">Aucune entrée pour ce filtre.</div>`;
      return;
    }

    el.innerHTML = list.map(entry => {
      const sm = getSportMeta(entry.sport, entry.title);
      const rpeTxt = String(entry.rpe || "7/10").replace(/^RPE\s*/i, "");
      return `
        <div onclick="openWorkoutModal('${entry.date}')" class="bio-tile" style="padding:13px;cursor:pointer;gap:8px">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
            <div style="display:flex;align-items:center;gap:9px;min-width:0">
              <div class="sport-dot-box" style="width:28px;height:28px;background:${sm.soft};color:${sm.hex}">${icon(sm.icon, "ico-sm")}</div>
              <div style="min-width:0">
                <div style="font-size:0.85rem;font-weight:670;color:var(--ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(entry.title))}</div>
                <div class="mono" style="font-size:0.68rem;color:var(--ink-3)">${escHtml(entry.date)} ${entry.metrics ? "• " + escHtml(entry.metrics) : ""}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
              <span class="tag tag-warn mono">RPE ${escHtml(rpeTxt)}</span>
              <button class="btn btn-icon btn-sm btn-ghost" title="Supprimer" onclick="event.stopPropagation();deleteJournalEntry('${entry.id}')">${icon("trash", "ico-sm")}</button>
            </div>
          </div>
          <p style="font-size:0.77rem;color:var(--ink-2);line-height:1.48;white-space:pre-line;background:var(--bg-elev-1);padding:10px;border-radius:8px;border:1px solid var(--border-subtle)">${escHtml(entry.notes || "")}</p>
        </div>
      `;
    }).join("");
  }

  window.setJournalFilter = function (f) {
    STATE.journalFilter = f;
    document.querySelectorAll("[data-jfilter]").forEach(b => b.classList.toggle("btn-primary", b.getAttribute("data-jfilter") === f));
    renderJournalColumn();
  };

  window.submitJournalEntry = function () {
    const dateVal = (document.getElementById("j-input-date") || {}).value || getTodayStr();
    const sportVal = (document.getElementById("j-input-sport") || {}).value || "run";
    const rpeVal = ((document.getElementById("j-input-rpe") || {}).value || "7") + "/10";
    const titleEl = document.getElementById("j-input-title");
    const notesEl = document.getElementById("j-input-notes");
    const notesVal = notesEl ? notesEl.value.trim() : "";
    if (!notesVal) return;
    const titleVal = (titleEl && titleEl.value.trim()) || "Débriefing séance";

    STATE.journal.unshift({
      id: "j-" + Date.now(),
      date: dateVal,
      sport: sportVal,
      title: titleVal,
      metrics: "Note enregistrée",
      rpe: rpeVal,
      notes: notesVal
    });
    saveJournal(true);
    if (titleEl) titleEl.value = "";
    if (notesEl) notesEl.value = "";
    renderJournalColumn();
  };

  window.deleteJournalEntry = function (id) {
    STATE.journal = STATE.journal.filter(j => String(j.id) !== String(id));
    saveJournal(true);
    renderJournalColumn();
  };

  function renderGearColumn() {
    const el = document.getElementById("workspace-gear-container");
    if (!el) return;
    const total = STATE.gear.length;
    const done = STATE.gear.filter(g => g.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    const badge = document.getElementById("gear-header-badge");
    if (badge) badge.textContent = `${done} / ${total} prêts (${pct}%)`;
    const bar = document.getElementById("gear-header-bar");
    if (bar) bar.style.width = `${pct}%`;

    document.querySelectorAll("[data-gfilter]").forEach(b => b.classList.toggle("btn-primary", b.getAttribute("data-gfilter") === STATE.gearFilter));

    const cats = [
      { key: "swim", name: "Natation", icon: "swim", color: "var(--c-swim)" },
      { key: "bike", name: "Vélo & Mécanique", icon: "bike", color: "var(--c-bike)" },
      { key: "run", name: "Course à pied", icon: "run", color: "var(--c-run)" },
      { key: "other", name: "Transitions & Nutrition", icon: "bag", color: "var(--c-alpine)" }
    ];

    el.innerHTML = cats.map(c => {
      const catAll = STATE.gear.filter(g => g.cat === c.key);
      const catDone = catAll.filter(g => g.done).length;
      const items = catAll.filter(g => {
        if (STATE.gearFilter === "pending") return !g.done;
        if (STATE.gearFilter === "critical") return Boolean(g.critical) && !g.done;
        return true;
      });
      if (!items.length) return "";
      return `
        <div class="bio-tile" style="padding:12px;gap:8px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:0.78rem;font-weight:680;color:${c.color};display:inline-flex;align-items:center;gap:6px">${icon(c.icon, "ico-sm")} ${c.name}</span>
            <span class="mono" style="font-size:0.69rem;color:var(--ink-3)">${catDone}/${catAll.length}</span>
          </div>
          <div class="stack-sm">
            ${items.map(it => `
              <div onclick="toggleGearItem('${it.id}')" class="day-row" style="padding:8px 10px">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1">
                  <span style="width:17px;height:17px;border-radius:5px;border:1.5px solid ${it.done ? "var(--c-ok)" : "var(--border-strong)"};background:${it.done ? "var(--c-ok)" : "transparent"};color:#09090b;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">
                    ${it.done ? icon("check", "ico-sm") : ""}
                  </span>
                  <span style="font-size:0.78rem;color:${it.done ? "var(--ink-3)" : "var(--ink-1)"};${it.done ? "text-decoration:line-through" : ""}">${escHtml(stripEmojis(it.label).replace(/✓/g, "").trim())}</span>
                </div>
                ${it.critical && !it.done ? `<span class="tag tag-low">Prioritaire</span>` : ""}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");
  }

  window.setGearFilter = function (f) {
    STATE.gearFilter = f;
    renderGearColumn();
  };

  window.toggleGearItem = function (id) {
    const it = STATE.gear.find(g => g.id === id);
    if (!it) return;
    it.done = !it.done;
    it.checked = it.done;
    saveGear();
    renderGearColumn();
    renderCockpit();
  };

  window.addCustomGearItem = function () {
    const lblEl = document.getElementById("gear-new-label");
    const catEl = document.getElementById("gear-new-cat");
    const label = lblEl ? lblEl.value.trim() : "";
    if (!label) return;
    STATE.gear.push({
      id: "g-" + Date.now(),
      cat: catEl ? catEl.value : "other",
      label,
      done: false,
      checked: false
    });
    if (lblEl) lblEl.value = "";
    saveGear();
    renderGearColumn();
    renderCockpit();
  };

  // ==========================================================================
  // 13. MODALS: WORKOUT / ACTIVITY DETAIL, WEATHER, GARMIN EXPORT (.FIT)
  // ==========================================================================
  window.openWorkoutModal = function (dateStr) {
    STATE.modalDate = dateStr;
    const backdrop = document.getElementById("workout-modal");
    const content = document.getElementById("workout-modal-body");
    if (!backdrop || !content) return;

    let planned = null;
    for (const w of Object.values(STATE.weeksData)) {
      if (w && Array.isArray(w.days)) {
        const f = w.days.find(d => d.fullDate === dateStr);
        if (f) { planned = f; break; }
      }
    }
    const acts = getActivitiesForDate(dateStr);
    const assoc = resolveAssociatedActivity(dateStr, planned, acts);
    const jEntry = STATE.journal.find(j => j.date === dateStr);

    const headerMeta = getSportMeta(assoc ? assoc.type : (planned ? planned.type : "other"), assoc ? assoc.name : (planned ? planned.title : ""));
    let gpsToDraw = null;

    const actsHtml = acts.length > 0 ? acts.map(a => {
      const sm = getSportMeta(a.type, a.name);
      const isAssoc = assoc && String(assoc.id) === String(a.id);
      const coords = getDecodedCoords(a.id);
      if (coords.length >= 2 && !gpsToDraw) {
        gpsToDraw = { id: a.id, coords, hex: sm.hex, region: (STATE.gpsTracks[String(a.id)] || {}).r || "" };
      }

      // Swim laps table if available
      let lapsHtml = "";
      if (Array.isArray(a.laps) && a.laps.length > 0) {
        const activeLaps = a.laps.filter(l => !l.is_rest && Number(l.dist_m || 0) > 0);
        if (activeLaps.length > 0) {
          lapsHtml = `
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border-subtle)">
              <div style="font-size:0.68rem;font-weight:650;color:var(--ink-3);text-transform:uppercase;margin-bottom:6px">Détail des séries (.FIT Piscine)</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px" class="mono">
                ${activeLaps.map((l, idx) => `
                  <div style="padding:6px 8px;border-radius:7px;background:var(--bg-elev-1);border:1px solid var(--border-subtle);font-size:0.68rem">
                    <div style="color:var(--c-swim);font-weight:680">#${idx + 1} • ${l.dist_m} m</div>
                    <div style="color:var(--ink-2)">${l.pace_100m || ""}${l.swolf ? " • SW " + l.swolf : ""}</div>
                  </div>
                `).join("")}
              </div>
            </div>
          `;
        }
      }

      const deb = STATE.debriefs[String(a.id)];
      const debriefHtml = deb && deb.text ? `
        <div class="debrief-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap">
            <span class="card-eyebrow" style="color:var(--c-bike)">${icon("coach", "ico-sm")} Debrief Coach IA</span>
            <div style="display:flex;gap:5px">
              <button type="button" class="btn btn-sm" onclick="openCoachForActivity('${dateStr}','${a.id}')">${icon("coach", "ico-sm")}<span>En discuter</span></button>
              <button type="button" class="btn btn-sm" id="debrief-btn-${a.id}" onclick="requestActivityDebrief('${dateStr}','${a.id}',true)">${icon("refresh", "ico-sm")}<span>Régénérer</span></button>
            </div>
          </div>
          <div class="coach-md" style="font-size:0.76rem;color:var(--ink-2)">${renderCoachMarkdown(deb.text)}</div>
        </div>
      ` : `
        <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <span style="font-size:0.7rem;color:var(--ink-3)">Debrief Coach IA disponible à la demande</span>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-sm" onclick="openCoachForActivity('${dateStr}','${a.id}')">${icon("coach", "ico-sm")}<span>Discuter</span></button>
            <button type="button" class="btn btn-primary btn-sm" id="debrief-btn-${a.id}" onclick="requestActivityDebrief('${dateStr}','${a.id}',false)">${icon("sparkles", "ico-sm")}<span>Générer debrief</span></button>
          </div>
        </div>
      `;

      return `
        <div class="bio-tile" style="padding:12px;gap:6px;border-color:${isAssoc ? "rgba(16,185,129,0.35)" : "var(--border-subtle)"}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <span style="color:${sm.hex}">${icon(sm.icon, "ico-md")}</span>
              <strong style="font-size:0.86rem;color:var(--ink-1)">${escHtml(stripEmojis(a.name))}</strong>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              ${coords.length >= 2 ? `<button class="btn btn-sm" onclick="closeModal('workout-modal');focusTrackOnMap('${a.id}')">${icon("route", "ico-sm")}<span>Carte GPS</span></button>` : ""}
              ${planned ? `<button class="btn btn-sm ${isAssoc ? "btn-primary" : ""}" onclick="toggleAssociation('${dateStr}','${a.id}')">${isAssoc ? "Associée ✓" : "Associer"}</button>` : ""}
            </div>
          </div>
          <div class="mono" style="font-size:0.74rem;color:var(--ink-2)">${escHtml(a.metrics || "")}</div>
          ${a.description ? `<div style="font-size:0.74rem;color:var(--ink-2);font-style:italic">Note Garmin : « ${escHtml(a.description)} »</div>` : ""}
          ${lapsHtml}
          ${debriefHtml}
        </div>
      `;
    }).join("") : `<div style="font-size:0.78rem;color:var(--ink-3);padding:8px 0">Aucune activité Garmin enregistrée à cette date.</div>`;

    const plannedHtml = planned ? `
      <div class="bio-tile" style="padding:13px;gap:8px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span class="card-eyebrow">Séance planifiée • ${escHtml(planned.dayName)} ${escHtml(planned.date)}</span>
          ${getSportMeta(planned.type, planned.title).key !== "rest"
            ? `<button class="btn btn-sm btn-primary" onclick="closeModal('workout-modal');openGarminExportModal('${dateStr}')">${icon("watch", "ico-sm")}<span>Exporter sur Garmin</span></button>`
            : ""}
        </div>
        <div style="font-size:0.92rem;font-weight:680;color:var(--ink-1)">${escHtml(stripEmojis(planned.title))}</div>
        ${planned.adapted && planned.adapt_reason ? `<div class="mono" style="font-size:0.71rem;color:var(--c-warn);padding:7px 10px;border-radius:8px;background:rgba(245,158,11,0.09);border:1px solid rgba(245,158,11,0.24)">${escHtml(stripEmojis(planned.badge || "Adapté auto"))} • ${escHtml(stripEmojis(planned.adapt_reason))}</div>` : ""}
        <p style="font-size:0.76rem;color:var(--ink-2);line-height:1.45">${escHtml(stripEmojis(planned.detail || ""))}</p>
        ${(planned.warmup || planned.mainSet || planned.cooldown) ? `
          <div class="grid-3" style="margin-top:4px">
            ${planned.warmup ? `<div style="padding:8px;border-radius:8px;background:var(--bg-elev-1)"><div style="font-size:0.65rem;color:var(--ink-3);text-transform:uppercase">Échauffement</div><div style="font-size:0.73rem;margin-top:2px">${escHtml(planned.warmup)}</div></div>` : ""}
            ${planned.mainSet ? `<div style="padding:8px;border-radius:8px;background:var(--bg-elev-1)"><div style="font-size:0.65rem;color:var(--c-bike);text-transform:uppercase">Corps de séance</div><div style="font-size:0.73rem;margin-top:2px">${escHtml(planned.mainSet)}</div></div>` : ""}
            ${planned.cooldown ? `<div style="padding:8px;border-radius:8px;background:var(--bg-elev-1)"><div style="font-size:0.65rem;color:var(--ink-3);text-transform:uppercase">Retour au calme</div><div style="font-size:0.73rem;margin-top:2px">${escHtml(planned.cooldown)}</div></div>` : ""}
          </div>
        ` : ""}
      </div>
    ` : "";

    content.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <div class="sport-dot-box" style="background:${headerMeta.soft};color:${headerMeta.hex}">${icon(headerMeta.icon, "ico-md")}</div>
          <div style="min-width:0">
            <div class="mono" style="font-size:0.72rem;color:var(--ink-3)">${escHtml(dateStr)}</div>
            <h3 style="font-size:1.06rem;font-weight:720;color:var(--ink-1)">${escHtml(stripEmojis(assoc ? assoc.name : (planned ? planned.title : "Fiche journée")))}</h3>
          </div>
        </div>
        <button class="btn btn-icon btn-sm" onclick="closeModal('workout-modal')">${icon("close", "ico-sm")}</button>
      </div>

      <div class="stack-md">
        ${gpsToDraw ? `
          <div style="position:relative;height:145px;border-radius:11px;background:#0c0e13;border:1px solid var(--border-subtle);overflow:hidden">
            <canvas id="modal-route-canvas" style="width:100%;height:100%;display:block"></canvas>
            <span class="tag tag-neutral mono" style="position:absolute;top:9px;left:10px">${icon("route", "ico-sm")} ${escHtml(gpsToDraw.region)}</span>
          </div>
        ` : ""}
        ${plannedHtml}
        <div class="stack-sm">
          <div class="card-eyebrow">Activités Garmin synchronisées (${acts.length})</div>
          ${actsHtml}
        </div>

        <div class="bio-tile" style="padding:13px;gap:8px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="card-eyebrow">${icon("book", "ico-sm")} Ressenti & Carnet de bord</span>
            <select id="modal-rpe-val" class="select" style="width:auto;padding:4px 8px;font-size:0.73rem">
              ${["3/10", "5/10", "6/10", "7/10", "8/10", "9/10", "10/10"].map(r => `<option value="${r}" ${(jEntry && String(jEntry.rpe).includes(r.split("/")[0])) || (!jEntry && r === "7/10") ? "selected" : ""}>RPE ${r}</option>`).join("")}
            </select>
          </div>
          <textarea id="modal-notes-val" rows="3" class="textarea" placeholder="Sensations musculaires, allure, cardio, météo...">${escHtml(jEntry ? jEntry.notes : "")}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px">
            <button class="btn btn-primary btn-sm" onclick="saveModalJournal('${dateStr}')">${icon("check", "ico-sm")}<span>Enregistrer le ressenti</span></button>
          </div>
        </div>
      </div>
    `;

    backdrop.classList.add("open");
    if (gpsToDraw) {
      requestAnimationFrame(() => drawRouteThumbnail(document.getElementById("modal-route-canvas"), gpsToDraw.coords, gpsToDraw.hex));
    }
  };

  window.toggleAssociation = function (dateStr, actId) {
    let planned = null;
    for (const w of Object.values(STATE.weeksData)) {
      if (w && w.days) {
        const f = w.days.find(d => d.fullDate === dateStr);
        if (f) { planned = f; break; }
      }
    }
    const acts = getActivitiesForDate(dateStr);
    const cur = resolveAssociatedActivity(dateStr, planned, acts);
    const removing = cur && String(cur.id) === String(actId);
    const target = removing ? "__NONE__" : String(actId);
    STATE.associations[dateStr] = target;
    saveAssociations();

    fetch(`${SERVER_URL}/api/association`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: dateStr, activityId: removing ? null : target, action: removing ? "remove" : "set" })
    }).catch(() => {});

    renderCockpit();
    if (STATE.currentView === "program") renderProgramView(STATE.selectedWeek);
    window.openWorkoutModal(dateStr);
  };

  window.saveModalJournal = function (dateStr) {
    const notesEl = document.getElementById("modal-notes-val");
    const rpeEl = document.getElementById("modal-rpe-val");
    const notes = notesEl ? notesEl.value.trim() : "";
    if (!notes) return;
    const rpe = rpeEl ? rpeEl.value : "7/10";
    const acts = getActivitiesForDate(dateStr);
    const primary = acts[0];
    let existing = STATE.journal.find(j => j.date === dateStr);
    if (existing) {
      existing.notes = notes;
      existing.rpe = rpe;
    } else {
      STATE.journal.unshift({
        id: "j-" + Date.now(),
        date: dateStr,
        sport: primary ? primary.type : "run",
        title: primary ? stripEmojis(primary.name) : `Séance du ${dateStr}`,
        metrics: primary ? primary.metrics : "",
        rpe,
        notes
      });
    }
    saveJournal(true);
    if (STATE.currentView === "workspace") renderJournalColumn();
    closeModal("workout-modal");
  };

  // --- WEATHER MODAL ---
  window.openWeatherModal = function () {
    const backdrop = document.getElementById("weather-modal");
    const body = document.getElementById("weather-modal-body");
    if (!backdrop || !body) return;
    const w = STATE.weather || {};
    const cur = w.current || {};
    const meta = decodeWeatherCode(cur.weather_code, cur.is_day);
    const hourly = w.hourly || {};
    const daily = w.daily || {};

    let hourlyHtml = "";
    if (Array.isArray(hourly.time)) {
      hourlyHtml = hourly.time.slice(0, 8).map((tStr, idx) => {
        const hm = tStr.slice(11, 16).replace(":", "h");
        const m = decodeWeatherCode(hourly.weather_code ? hourly.weather_code[idx] : 0, 1);
        const pop = hourly.precipitation_probability ? hourly.precipitation_probability[idx] : 0;
        return `
          <div class="bio-tile" style="text-align:center;align-items:center;padding:8px 6px">
            <span class="mono" style="font-size:0.67rem;color:var(--ink-3)">${hm}</span>
            <span style="color:var(--ink-1)">${icon(m.icon, "ico-md")}</span>
            <span class="num" style="font-size:0.82rem;font-weight:700">${Math.round(hourly.temperature_2m[idx])}°</span>
            <span class="mono" style="font-size:0.63rem;color:${pop >= 40 ? "var(--c-swim)" : "var(--ink-3)"}">${pop}%</span>
          </div>
        `;
      }).join("");
    }

    let dailyHtml = "";
    if (Array.isArray(daily.time)) {
      dailyHtml = daily.time.map((dStr, i) => {
        const dt = new Date(dStr + "T12:00:00");
        const m = decodeWeatherCode(daily.weather_code ? daily.weather_code[i] : 0, 1);
        const pop = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;
        return `
          <div class="day-row" style="cursor:default;padding:8px 11px">
            <span style="width:95px;font-size:0.78rem;font-weight:620">${i === 0 ? "Aujourd'hui" : DAY_NAMES_FR[dt.getDay()]}</span>
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:0.76rem;color:var(--ink-2)">${icon(m.icon, "ico-sm")} ${escHtml(m.label)}</span>
            <span class="mono" style="font-size:0.72rem;color:${pop >= 40 ? "var(--c-swim)" : "var(--ink-3)"}">${pop}% pluie</span>
            <span class="mono" style="font-size:0.78rem;font-weight:680">${Math.round(daily.temperature_2m_min[i])}° / ${Math.round(daily.temperature_2m_max[i])}°C</span>
          </div>
        `;
      }).join("");
    }

    body.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px">
        <div>
          <div class="card-eyebrow">${icon(meta.icon, "ico-sm")} Météo & Conditions d'Entraînement</div>
          <h3 style="font-size:1.1rem;font-weight:740">${escHtml(w.location_label || "Lausanne • EPFL")}</h3>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm" onclick="useBrowserGeolocationWeather()">${icon("locate", "ico-sm")}<span>Ma position</span></button>
          <button class="btn btn-icon btn-sm" onclick="closeModal('weather-modal')">${icon("close", "ico-sm")}</button>
        </div>
      </div>

      <div class="stack-md">
        <div class="grid-4">
          <div class="bio-tile"><div class="bio-head"><span>Température</span></div><div class="bio-val num">${cur.temperature_2m ?? "--"}°C</div><div class="bio-sub">Ressenti ${cur.apparent_temperature ?? "--"}°C</div></div>
          <div class="bio-tile"><div class="bio-head"><span>Vent</span></div><div class="bio-val num">${Math.round(cur.wind_speed_10m || 0)} km/h</div><div class="bio-sub">Rafales ${Math.round(cur.wind_gusts_10m || 0)} • ${windDirLabel(cur.wind_direction_10m)}</div></div>
          <div class="bio-tile"><div class="bio-head"><span>Précipitations</span></div><div class="bio-val num">${cur.precipitation ?? 0} mm</div><div class="bio-sub">Humidité ${cur.relative_humidity_2m ?? "--"}%</div></div>
          <div class="bio-tile"><div class="bio-head"><span>Éphéméride</span></div><div class="bio-val num">${daily.sunset && daily.sunset[0] ? daily.sunset[0].slice(11, 16).replace(":", "h") : "--"}</div><div class="bio-sub">Lever ${daily.sunrise && daily.sunrise[0] ? daily.sunrise[0].slice(11, 16).replace(":", "h") : "--"}</div></div>
        </div>

        <div class="bio-tile" style="padding:12px">
          <div class="card-eyebrow">Recommandation équipement & sortie</div>
          <p style="font-size:0.78rem;color:var(--ink-1);line-height:1.45">${escHtml(getOutdoorAdvice(w))}</p>
        </div>

        ${hourlyHtml ? `<div><div class="card-eyebrow" style="margin-bottom:8px">Prochaines heures</div><div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px">${hourlyHtml}</div></div>` : ""}
        ${dailyHtml ? `<div><div class="card-eyebrow" style="margin-bottom:8px">Tendance 7 jours</div><div class="stack-sm">${dailyHtml}</div></div>` : ""}
      </div>
    `;
    backdrop.classList.add("open");
  };

  window.useBrowserGeolocationWeather = function () {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(pos => {
      refreshWeatherLive(pos.coords.latitude.toFixed(3), pos.coords.longitude.toFixed(3), "Position GPS actuelle").then(() => {
        window.openWeatherModal();
      });
    });
  };

  // --- GARMIN WORKOUT EXPORT MODAL (CLOUD + BINARY .FIT + .JSON) ---
  function buildStructuredSteps(wkt) {
    const z = STATE.zones || {};
    const z1 = z.z1_floor || 116;
    const z2 = z.z2_floor || 143;
    const z3 = z.z3_floor || 160;
    const z4 = z.z4_floor || 171;
    const z5 = z.z5_floor || 180;
    const sm = getSportMeta(wkt.type, wkt.title);
    const t = String(wkt.title || "").toLowerCase();

    if (sm.key === "swim") {
      return [
        { name: "Echauffement 300m", duration_min: 8, target_type: 4, intensity: 2 },
        { name: "Educatifs Glisse", duration_min: 10, target_type: 4, intensity: 0 },
        { name: "Corps Z2 Continu", duration_min: 22, target_type: 4, intensity: 0 },
        { name: "Retour calme souple", duration_min: 6, target_type: 4, intensity: 3 }
      ];
    }
    if (sm.key === "bike") {
      return [
        { name: "Mise en route Z1-Z2", duration_min: 15, target_type: 1, target_hr_low: z1, target_hr_high: z2 + 5, intensity: 2 },
        { name: "Endurance & Bosses", duration_min: 75, target_type: 1, target_hr_low: z2, target_hr_high: z3 + 5, intensity: 0 },
        { name: "Retour velocite", duration_min: 15, target_type: 1, target_hr_low: z1, target_hr_high: z2, intensity: 3 }
      ];
    }
    if (t.includes("seuil") || t.includes("vitesse") || t.includes("tempo") || t.includes("progressif")) {
      return [
        { name: "Echauffement Z1-Z2", duration_min: 12, target_type: 1, target_hr_low: z1, target_hr_high: z3 - 2, intensity: 2 },
        { name: "Bloc Seuil Z4", duration_min: 20, target_type: 1, target_hr_low: z4, target_hr_high: z5 + 4, intensity: 0 },
        { name: "Retour calme Z1", duration_min: 8, target_type: 1, target_hr_low: 105, target_hr_high: z2, intensity: 3 }
      ];
    }
    return [
      { name: "Mise en route Z1", duration_min: 10, target_type: 1, target_hr_low: z1, target_hr_high: z2, intensity: 2 },
      { name: "Endurance Zone 2", duration_min: 35, target_type: 1, target_hr_low: z2, target_hr_high: z3 - 1, intensity: 0 },
      { name: "Retour calme", duration_min: 5, target_type: 1, target_hr_low: 105, target_hr_high: z2 - 3, intensity: 3 }
    ];
  }

  window.openGarminExportModal = function (dateStr) {
    let wkt = null;
    for (const w of Object.values(STATE.weeksData)) {
      if (w && w.days) {
        const f = w.days.find(d => d.fullDate === dateStr);
        if (f) { wkt = f; break; }
      }
    }
    if (!wkt) return;
    const steps = buildStructuredSteps(wkt);
    STATE.exportWorkout = Object.assign({}, wkt, { steps });

    const backdrop = document.getElementById("export-modal");
    const body = document.getElementById("export-modal-body");
    if (!backdrop || !body) return;
    const sm = getSportMeta(wkt.type, wkt.title);

    body.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px">
        <div>
          <div class="card-eyebrow">${icon("watch", "ico-sm")} Export Structuré Garmin Instinct 2</div>
          <h3 style="font-size:1.05rem;font-weight:720">${escHtml(stripEmojis(wkt.title))}</h3>
        </div>
        <button class="btn btn-icon btn-sm" onclick="closeModal('export-modal')">${icon("close", "ico-sm")}</button>
      </div>

      <div class="stack-md">
        <div class="stack-sm">
          ${steps.map((s, i) => `
            <div class="day-row" style="cursor:default;padding:9px 12px">
              <span style="font-size:0.8rem;font-weight:620">${i + 1}. ${escHtml(s.name)}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--ink-2)">${s.duration_min} min ${s.target_type === 1 ? `• ${s.target_hr_low}–${s.target_hr_high} bpm` : "• Libre"}</span>
            </div>
          `).join("")}
        </div>

        <div class="grid-3">
          <button class="btn btn-primary" onclick="pushWorkoutToServer()">${icon("upload", "ico-sm")}<span>Générer sur le Mac</span></button>
          <button class="btn" onclick="downloadWorkoutFitFile()">${icon("download", "ico-sm")}<span>Fichier .FIT</span></button>
          <button class="btn" onclick="downloadWorkoutJsonFile()">${icon("download", "ico-sm")}<span>Format .JSON</span></button>
        </div>

        <div id="export-feedback" style="display:none;padding:11px;border-radius:10px;background:var(--c-ok-soft);border:1px solid rgba(16,185,129,0.3);font-size:0.76rem;color:var(--ink-1)"></div>
      </div>
    `;
    backdrop.classList.add("open");
  };

  window.pushWorkoutToServer = async function () {
    if (!STATE.exportWorkout) return;
    const fb = document.getElementById("export-feedback");
    try {
      const res = await fetch(`${SERVER_URL}/api/export-workout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: stripEmojis(STATE.exportWorkout.title),
          sport: STATE.exportWorkout.type,
          date: STATE.exportWorkout.fullDate,
          steps: STATE.exportWorkout.steps
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (fb) {
          fb.style.display = "block";
          fb.innerHTML = `<strong>Fichiers générés sur ton Mac</strong> (${escHtml(data.fit_path || "exported_workouts")}). Tu peux aussi télécharger le binaire <code>.FIT</code> ci-dessus pour le glisser dans <code>GARMIN/NewFiles</code>.`;
        }
        return;
      }
    } catch (e) {}
    window.downloadWorkoutFitFile();
  };

  function createFitBlob(wktName, sport, steps) {
    const crcTable = [0x0000, 0xCC01, 0xD801, 0x1400, 0xF001, 0x3C00, 0x2800, 0xE401, 0xA001, 0x6C00, 0x7800, 0xB401, 0x5000, 0x9C01, 0x8801, 0x4400];
    function calcCrc(bytes, len) {
      let crc = 0;
      for (let i = 0; i < len; i++) {
        const b = bytes[i];
        let tmp = crcTable[crc & 0xF];
        crc = ((crc >> 4) & 0x0FFF) ^ tmp ^ crcTable[b & 0xF];
        tmp = crcTable[crc & 0xF];
        crc = ((crc >> 4) & 0x0FFF) ^ tmp ^ crcTable[(b >> 4) & 0xF];
      }
      return crc;
    }
    const garminEpochSec = Math.floor((Date.now() - Date.UTC(1989, 11, 31, 0, 0, 0)) / 1000);
    const recs = [];
    recs.push(new Uint8Array([0x40, 0, 0, 0, 0, 5, 0, 1, 0, 1, 2, 0x84, 2, 2, 0x84, 3, 4, 0x8C, 4, 4, 0x86]));
    const fid = new Uint8Array(14);
    const fv = new DataView(fid.buffer);
    fv.setUint8(0, 0); fv.setUint8(1, 5); fv.setUint16(2, 1, true); fv.setUint32(10, garminEpochSec, true);
    recs.push(fid);

    const sm = getSportMeta(sport, wktName);
    const sportCode = sm.key === "bike" ? 2 : (sm.key === "run" ? 1 : (sm.key === "swim" ? 5 : 0));
    const subCode = sm.key === "swim" ? 17 : 0;
    recs.push(new Uint8Array([0x41, 0, 0, 0x1A, 0, 4, 4, 1, 0, 5, 1, 0, 6, 2, 0x84, 8, 16, 7]));
    const wd = new Uint8Array(21);
    const wv = new DataView(wd.buffer);
    wv.setUint8(0, 1); wv.setUint8(1, sportCode); wv.setUint8(2, subCode); wv.setUint16(3, steps.length, true);
    const enc = new TextEncoder();
    wd.set(enc.encode(stripEmojis(wktName || "Workout").slice(0, 15)), 5);
    recs.push(wd);

    recs.push(new Uint8Array([0x42, 0, 0, 0x1B, 0, 9, 0xFE, 2, 0x84, 0, 16, 7, 1, 1, 0, 2, 4, 0x86, 3, 1, 0, 4, 4, 0x86, 5, 4, 0x86, 6, 4, 0x86, 7, 1, 0]));
    steps.forEach((s, i) => {
      const sd = new Uint8Array(38);
      const sv = new DataView(sd.buffer);
      sv.setUint8(0, 2); sv.setUint16(1, i, true);
      sd.set(enc.encode((s.name || `Step ${i + 1}`).slice(0, 15)), 3);
      sv.setUint32(20, Math.round((s.duration_min || 15) * 60000), true);
      const tt = s.target_type || 1;
      sv.setUint8(24, tt);
      sv.setUint32(29, tt === 1 ? (s.target_hr_low || 120) + 100 : 0, true);
      sv.setUint32(33, tt === 1 ? (s.target_hr_high || 145) + 100 : 0, true);
      sv.setUint8(37, s.intensity || 0);
      recs.push(sd);
    });

    const dataLen = recs.reduce((acc, r) => acc + r.length, 0);
    const dataBytes = new Uint8Array(dataLen);
    let off = 0;
    recs.forEach(r => { dataBytes.set(r, off); off += r.length; });

    const hdr = new Uint8Array(14);
    const hv = new DataView(hdr.buffer);
    hv.setUint8(0, 14); hv.setUint8(1, 0x20); hv.setUint16(2, 2160, true); hv.setUint32(4, dataLen, true);
    hdr.set(enc.encode(".FIT"), 8);
    hv.setUint16(12, calcCrc(hdr, 12), true);

    const full = new Uint8Array(16 + dataLen);
    full.set(hdr, 0);
    full.set(dataBytes, 14);
    new DataView(full.buffer).setUint16(14 + dataLen, calcCrc(full, 14 + dataLen), true);
    return new Blob([full], { type: "application/octet-stream" });
  }

  window.downloadWorkoutFitFile = function () {
    if (!STATE.exportWorkout) return;
    const w = STATE.exportWorkout;
    const blob = createFitBlob(w.title, w.type, w.steps);
    const slug = stripEmojis(w.title || "workout").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const fname = `${w.fullDate || "seance"}_${slug}.fit`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    const fb = document.getElementById("export-feedback");
    if (fb) {
      fb.style.display = "block";
      fb.innerHTML = `Fichier <strong>${escHtml(fname)}</strong> téléchargé. Glisse-le dans <code>GARMIN/NewFiles</code> en branchant ta montre en USB.`;
    }
  };

  window.downloadWorkoutJsonFile = function () {
    if (!STATE.exportWorkout) return;
    const w = STATE.exportWorkout;
    const blob = new Blob([JSON.stringify(w, null, 2)], { type: "application/json" });
    const slug = stripEmojis(w.title || "workout").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${w.fullDate || "seance"}_${slug}.json`; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  window.closeModal = function (id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  };

  // ==========================================================================
  // 14. BONUS — 2026 WRAPPED / RÉCAP ANNUEL (INSTAGRAM STORIES EXPERIENCE)
  // ==========================================================================
  const STORY_DURATION_MS = 7000;

  function computeWrapped2026() {
    const all = getAllActivities();
    const a26 = all.filter(a => (a.date || "").startsWith("2026"));
    const a25 = all.filter(a => (a.date || "").startsWith("2025"));

    const count26 = a26.length;
    const count25 = a25.length;
    const totalKm = a26.reduce((s, a) => s + Number(a.dist_km || 0), 0);
    const totalMin = a26.reduce((s, a) => s + Number(a.dur_min || 0), 0);
    const totalHours = totalMin / 60;
    const totalElev = a26.reduce((s, a) => s + Number(a.elev_m || 0), 0);
    const totalKcal = a26.reduce((s, a) => s + Number(a.calories || 0), 0);

    // Sports breakdown
    const spMap = {};
    a26.forEach(a => {
      const sm = getSportMeta(a.type, a.name);
      if (!spMap[sm.key]) spMap[sm.key] = { meta: sm, count: 0, min: 0, km: 0 };
      spMap[sm.key].count++;
      spMap[sm.key].min += Number(a.dur_min || 0);
      spMap[sm.key].km += Number(a.dist_km || 0);
    });
    const topSports = Object.values(spMap).sort((a, b) => b.min - a.min);

    // Day of week & Hour of day habits
    const dowCounts = [0, 0, 0, 0, 0, 0, 0]; // Lun=0..Dim=6
    const slotCounts = { Matin: 0, Midi: 0, "Après-midi": 0, Soirée: 0 };
    const monthMin = new Array(13).fill(0);
    a26.forEach(a => {
      if (a.date) {
        const dt = new Date(a.date + "T12:00:00");
        const idx = (dt.getDay() + 6) % 7;
        dowCounts[idx]++;
        const m = parseInt(a.date.slice(5, 7), 10);
        if (m >= 1 && m <= 12) monthMin[m] += Number(a.dur_min || 0);
      }
      if (a.startTime && a.startTime.length >= 13) {
        const hr = parseInt(a.startTime.slice(11, 13), 10);
        if (!Number.isNaN(hr)) {
          if (hr < 11) slotCounts.Matin++;
          else if (hr < 14) slotCounts.Midi++;
          else if (hr < 18) slotCounts["Après-midi"]++;
          else slotCounts.Soirée++;
        }
      }
    });
    const dowLabels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
    const bestDowIdx = dowCounts.indexOf(Math.max(...dowCounts));
    const bestSlot = Object.entries(slotCounts).sort((a, b) => b[1] - a[1])[0];
    const bestMonthIdx = monthMin.indexOf(Math.max(...monthMin));

    // Records 2026
    const runs = a26.filter(a => getSportMeta(a.type, a.name).key === "run");
    const bikes = a26.filter(a => getSportMeta(a.type, a.name).key === "bike");
    const swims = a26.filter(a => getSportMeta(a.type, a.name).key === "swim");
    const maxRun = runs.slice().sort((a, b) => (b.dist_km || 0) - (a.dist_km || 0))[0];
    const maxBike = bikes.slice().sort((a, b) => (b.dist_km || 0) - (a.dist_km || 0))[0];
    const maxSwim = swims.slice().sort((a, b) => (b.dist_km || 0) - (a.dist_km || 0))[0];
    const maxElevAct = a26.slice().sort((a, b) => (b.elev_m || 0) - (a.elev_m || 0))[0];
    const maxHrAct = a26.slice().sort((a, b) => (b.max_hr || 0) - (a.max_hr || 0))[0];

    // Regions explored in 2026 (and overall)
    const regs26 = {};
    a26.forEach(a => {
      const trk = STATE.gpsTracks[String(a.id)];
      if (trk && trk.r) regs26[trk.r] = (regs26[trk.r] || 0) + 1;
    });
    const topRegs = Object.entries(regs26).sort((a, b) => b[1] - a[1]);

    // Total heartbeats during training
    const trainingBeats = Math.round(a26.reduce((s, a) => s + (Number(a.dur_min || 0) * Number(a.avg_hr || 142)), 0));

    return {
      count26, count25, totalKm, totalHours, totalElev, totalKcal,
      topSports, dowCounts, dowLabels, bestDowIdx, bestSlot, bestMonthIdx, bestMonthHours: monthMin[bestMonthIdx] / 60,
      maxRun, maxBike, maxSwim, maxElevAct, maxHrAct, topRegs, trainingBeats
    };
  }

  function buildWrappedSlides() {
    const w = computeWrapped2026();
    const h = STATE.health || {};
    const yoyPct = w.count25 > 0 ? Math.round(((w.count26 - w.count25) / w.count25) * 100) : 100;
    const maxDow = Math.max(1, ...w.dowCounts);

    return [
      {
        bg: "radial-gradient(circle at 20% 15%, rgba(244,63,94,0.22), transparent 55%), radial-gradient(circle at 85% 80%, rgba(245,158,11,0.18), transparent 55%)",
        tag: "ATHLETIC.OS • RÉCAP 2026",
        html: `
          <div style="font-size:0.75rem;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.6)">Virgile Bausset • Saison 2026</div>
          <div class="num" style="font-size:3.5rem;font-weight:820;letter-spacing:-0.05em;line-height:0.95">${w.totalHours.toFixed(0)} <span style="font-size:1.35rem;font-weight:600;color:#f59e0b">heures</span></div>
          <p style="font-size:0.92rem;color:rgba(255,255,255,0.78);line-height:1.45">Soit <strong>${(w.totalHours / 24).toFixed(1)} jours complets</strong> d'effort cumulé sans t'arrêter une seconde.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px">
            <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)">
              <div style="font-size:0.68rem;color:rgba(255,255,255,0.55)">DISTANCE TOTALE</div>
              <div class="num" style="font-size:1.45rem;font-weight:760;margin-top:2px">${Math.round(w.totalKm).toLocaleString("fr-FR")} km</div>
            </div>
            <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)">
              <div style="font-size:0.68rem;color:rgba(255,255,255,0.55)">SÉANCES GARMIN</div>
              <div class="num" style="font-size:1.45rem;font-weight:760;margin-top:2px">${w.count26} <span style="font-size:0.76rem;color:#10b981">+${yoyPct}% vs 25</span></div>
            </div>
            <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)">
              <div style="font-size:0.68rem;color:rgba(255,255,255,0.55)">DÉNIVELÉ CUMULÉ</div>
              <div class="num" style="font-size:1.45rem;font-weight:760;margin-top:2px">+${w.totalElev.toLocaleString("fr-FR")} m</div>
            </div>
            <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)">
              <div style="font-size:0.68rem;color:rgba(255,255,255,0.55)">ÉNERGIE BRÛLÉE</div>
              <div class="num" style="font-size:1.45rem;font-weight:760;margin-top:2px">${(w.totalKcal / 1000).toFixed(1)}k kcal</div>
            </div>
          </div>
        `
      },
      {
        bg: "radial-gradient(circle at 80% 18%, rgba(56,189,248,0.22), transparent 55%), radial-gradient(circle at 15% 85%, rgba(45,212,191,0.18), transparent 55%)",
        tag: "ADN MULTI-SPORT",
        html: `
          <div style="font-size:0.75rem;letter-spacing:0.1em;text-transform:uppercase;color:#38bdf8">Zéro routine • ${w.topSports.length} disciplines</div>
          <h3 style="font-size:1.65rem;font-weight:800;letter-spacing:-0.03em;line-height:1.15">De la terre ferme à la glisse jusqu'à la haute montagne.</h3>
          <div class="stack-sm" style="margin-top:4px">
            ${w.topSports.slice(0, 5).map(s => {
              const pct = Math.round((s.min / Math.max(1, w.totalHours * 60)) * 100);
              return `
                <div style="padding:10px 12px;border-radius:11px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.09)">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;margin-bottom:5px">
                    <span style="font-weight:680;display:inline-flex;align-items:center;gap:7px"><span style="color:${s.meta.hex}">${icon(s.meta.icon, "ico-sm")}</span>${escHtml(s.meta.name)}</span>
                    <span class="mono" style="font-size:0.74rem;color:rgba(255,255,255,0.75)">${(s.min / 60).toFixed(1)} h • ${s.count} séa.</span>
                  </div>
                  <div class="bar-track" style="background:rgba(255,255,255,0.1)"><div class="bar-fill" style="width:${Math.max(6, pct)}%;background:${s.meta.hex}"></div></div>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        bg: "radial-gradient(circle at 25% 20%, rgba(167,139,250,0.24), transparent 55%), radial-gradient(circle at 80% 75%, rgba(56,189,248,0.16), transparent 55%)",
        tag: "ALTITUDE & TERRAINS DE JEU",
        html: `
          <div style="font-size:0.75rem;letter-spacing:0.1em;text-transform:uppercase;color:#a78bfa">+${w.totalElev.toLocaleString("fr-FR")} mètres gravis</div>
          <div class="num" style="font-size:2.6rem;font-weight:820;letter-spacing:-0.04em;line-height:1">${(w.totalElev / 4808).toFixed(1)}× le Mont-Blanc</div>
          <p style="font-size:0.84rem;color:rgba(255,255,255,0.75)">Ou <strong>${(w.totalElev / 8848).toFixed(1)}× l'Everest</strong> cumulés en 2026 à travers ${w.topRegs.length} spots GPS enregistrés :</p>
          <div class="stack-sm">
            ${w.topRegs.slice(0, 5).map(([rName, cnt], idx) => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08)">
                <span style="font-size:0.82rem;font-weight:640"><span class="mono" style="color:rgba(255,255,255,0.45);margin-right:8px">#${idx + 1}</span>${escHtml(rName)}</span>
                <span class="mono" style="font-size:0.75rem;color:#a78bfa;font-weight:700">${cnt} sessions</span>
              </div>
            `).join("")}
          </div>
        `
      },
      {
        bg: "radial-gradient(circle at 75% 20%, rgba(16,185,129,0.22), transparent 55%), radial-gradient(circle at 20% 80%, rgba(245,158,11,0.16), transparent 55%)",
        tag: "HABITUDES & CONSTANCE",
        html: `
          <div style="font-size:0.75rem;letter-spacing:0.1em;text-transform:uppercase;color:#10b981">${h.streak_weeks || 19} semaines consécutives</div>
          <h3 style="font-size:1.55rem;font-weight:800;letter-spacing:-0.03em;line-height:1.18">Ton pic d'activité : le ${DAY_NAMES_FR[(w.bestDowIdx + 1) % 7].toLowerCase()} en ${w.bestSlot ? w.bestSlot[0].toLowerCase() : "après-midi"}.</h3>
          <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:0.68rem;color:rgba(255,255,255,0.55);margin-bottom:10px">FRÉQUENCE PAR JOUR DE LA SEMAINE</div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:96px">
              ${w.dowCounts.map((cnt, i) => {
                const hPct = Math.max(12, Math.round((cnt / maxDow) * 100));
                const isTop = i === w.bestDowIdx;
                return `
                  <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:5px">
                    <span class="mono" style="font-size:0.64rem;color:rgba(255,255,255,0.7)">${cnt}</span>
                    <div style="width:100%;height:${hPct}%;border-radius:5px;background:${isTop ? "#10b981" : "rgba(255,255,255,0.22)"}"></div>
                    <span class="mono" style="font-size:0.65rem;color:${isTop ? "#10b981" : "rgba(255,255,255,0.55)"};font-weight:${isTop ? "700" : "400"}">${w.dowLabels[i]}</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
          <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">
            <div>
              <div style="font-size:0.68rem;color:rgba(255,255,255,0.55)">MOIS LE PLUS INTENSE</div>
              <div style="font-size:1.05rem;font-weight:740;margin-top:2px">${MONTH_NAMES_FR[w.bestMonthIdx] || "Août"} 2026</div>
            </div>
            <span class="mono" style="font-size:1.1rem;font-weight:760;color:#10b981">${w.bestMonthHours.toFixed(1)} h</span>
          </div>
        `
      },
      {
        bg: "radial-gradient(circle at 20% 25%, rgba(245,158,11,0.24), transparent 55%), radial-gradient(circle at 85% 80%, rgba(244,63,94,0.2), transparent 55%)",
        tag: "PANTHÉON DES RECORDS 2026",
        html: `
          <div style="font-size:0.75rem;letter-spacing:0.1em;text-transform:uppercase;color:#f59e0b">Journées de référence</div>
          <h3 style="font-size:1.55rem;font-weight:800;letter-spacing:-0.03em">Tes sommets de la saison.</h3>
          <div class="stack-sm">
            ${w.maxBike ? `<div style="padding:11px 13px;border-radius:11px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:0.67rem;color:#f59e0b">PLUS LONGUE SORTIE VÉLO</div><div class="num" style="font-size:1.15rem;font-weight:760;margin-top:1px">${w.maxBike.dist_km} km • ${formatDurationMin(w.maxBike.dur_min)}</div><div style="font-size:0.72rem;color:rgba(255,255,255,0.6)">${escHtml(stripEmojis(w.maxBike.name))} (${w.maxBike.date})</div></div>` : ""}
            ${w.maxRun ? `<div style="padding:11px 13px;border-radius:11px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:0.67rem;color:#f43f5e">PLUS LONG DÉFI COURSE</div><div class="num" style="font-size:1.15rem;font-weight:760;margin-top:1px">${w.maxRun.dist_km} km • ${formatDurationMin(w.maxRun.dur_min)}</div><div style="font-size:0.72rem;color:rgba(255,255,255,0.6)">${escHtml(stripEmojis(w.maxRun.name))} (${w.maxRun.date})</div></div>` : ""}
            ${w.maxSwim ? `<div style="padding:11px 13px;border-radius:11px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:0.67rem;color:#38bdf8">RECORD VOLUME NATATION</div><div class="num" style="font-size:1.15rem;font-weight:760;margin-top:1px">${w.maxSwim.dist_m || Math.round(w.maxSwim.dist_km * 1000)} m • ${formatDurationMin(w.maxSwim.dur_min)}</div><div style="font-size:0.72rem;color:rgba(255,255,255,0.6)">${escHtml(stripEmojis(w.maxSwim.name))} (${w.maxSwim.date})</div></div>` : ""}
            ${w.maxElevAct ? `<div style="padding:11px 13px;border-radius:11px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:0.67rem;color:#a78bfa">RECORD DÉNIVELÉ EN UNE SÉANCE</div><div class="num" style="font-size:1.15rem;font-weight:760;margin-top:1px">+${w.maxElevAct.elev_m} m D+</div><div style="font-size:0.72rem;color:rgba(255,255,255,0.6)">${escHtml(stripEmojis(w.maxElevAct.name))} (${w.maxElevAct.date})</div></div>` : ""}
          </div>
        `
      },
      {
        bg: "radial-gradient(circle at 50% 18%, rgba(244,63,94,0.25), transparent 58%), radial-gradient(circle at 50% 90%, rgba(16,185,129,0.18), transparent 55%)",
        tag: "MOTEUR & CAP 2027",
        html: `
          <div style="font-size:0.75rem;letter-spacing:0.1em;text-transform:uppercase;color:#f43f5e">Télémétrie Cardiaque & Cap 2027</div>
          <div class="num" style="font-size:2.45rem;font-weight:820;letter-spacing:-0.04em;line-height:1">${(w.trainingBeats / 1e6).toFixed(2)} million</div>
          <p style="font-size:0.86rem;color:rgba(255,255,255,0.78)">de battements cardiaques investis à l'entraînement en 2026 pour forger ton moteur aérobie.</p>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
            <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.06);text-align:center">
              <div style="font-size:0.62rem;color:rgba(255,255,255,0.55)">FC REPOS</div>
              <div class="num" style="font-size:1.15rem;font-weight:760;margin-top:2px">${h.resting_hr || 42} bpm</div>
            </div>
            <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.06);text-align:center">
              <div style="font-size:0.62rem;color:rgba(255,255,255,0.55)">SEUIL Z4</div>
              <div class="num" style="font-size:1.15rem;font-weight:760;margin-top:2px">${STATE.zones.lactate_threshold || 181} bpm</div>
            </div>
            <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.06);text-align:center">
              <div style="font-size:0.62rem;color:rgba(255,255,255,0.55)">VO2MAX</div>
              <div class="num" style="font-size:1.15rem;font-weight:760;margin-top:2px">${h.vo2max_running || 49.8}</div>
            </div>
          </div>
          <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.09);border:1px solid rgba(255,255,255,0.18);margin-top:4px">
            <div style="font-size:0.68rem;letter-spacing:0.08em;text-transform:uppercase;color:#10b981">PROCHAIN RENDEZ-VOUS • J-${getDaysToCannes()}</div>
            <div style="font-size:1.05rem;font-weight:760;margin-top:3px">Cannes International Triathlon L</div>
            <div class="mono" style="font-size:0.74rem;color:rgba(255,255,255,0.7);margin-top:2px">25 Avril 2027 • 2 km • 90 km • 21.1 km</div>
          </div>
        `
      }
    ];
  }

  let wrappedSlidesCache = [];

  function renderWrappedSlide() {
    const slide = wrappedSlidesCache[STATE.wrappedIndex];
    if (!slide) return;
    const bgEl = document.getElementById("story-bg");
    const progRow = document.getElementById("story-progress-row");
    const tagEl = document.getElementById("story-slide-tag");
    const bodyEl = document.getElementById("story-body");
    const counterEl = document.getElementById("story-counter");

    if (bgEl) bgEl.style.background = slide.bg;
    if (tagEl) tagEl.textContent = slide.tag;
    if (counterEl) counterEl.textContent = `${STATE.wrappedIndex + 1} / ${wrappedSlidesCache.length}`;
    if (progRow) {
      progRow.innerHTML = wrappedSlidesCache.map((_, idx) => `
        <div class="story-seg"><div id="story-fill-${idx}" class="story-seg-fill" style="width:${idx < STATE.wrappedIndex ? "100%" : "0%"}"></div></div>
      `).join("");
    }
    if (bodyEl) {
      // Retrigger clean slide animation
      bodyEl.style.animation = "none";
      // eslint-disable-next-line no-unused-expressions
      bodyEl.offsetHeight;
      bodyEl.style.animation = "";
      bodyEl.innerHTML = slide.html;
    }

    STATE.wrappedElapsed = 0;
    STATE.wrappedStartTs = performance.now();
    startWrappedLoop();
  }

  function startWrappedLoop() {
    if (STATE.wrappedTimer) cancelAnimationFrame(STATE.wrappedTimer);
    function tick(now) {
      const ov = document.getElementById("wrapped-overlay");
      if (!ov || !ov.classList.contains("open")) return;
      if (!STATE.wrappedPaused) {
        const dt = now - STATE.wrappedStartTs;
        STATE.wrappedStartTs = now;
        STATE.wrappedElapsed += dt;
        const pct = Math.min(100, (STATE.wrappedElapsed / STORY_DURATION_MS) * 100);
        const fill = document.getElementById(`story-fill-${STATE.wrappedIndex}`);
        if (fill) fill.style.width = `${pct}%`;
        if (STATE.wrappedElapsed >= STORY_DURATION_MS) {
          if (STATE.wrappedIndex < wrappedSlidesCache.length - 1) {
            STATE.wrappedIndex++;
            renderWrappedSlide();
            return;
          } else {
            window.closeWrappedModal();
            return;
          }
        }
      } else {
        STATE.wrappedStartTs = now;
      }
      STATE.wrappedTimer = requestAnimationFrame(tick);
    }
    STATE.wrappedTimer = requestAnimationFrame(tick);
  }

  window.openWrappedModal = function () {
    wrappedSlidesCache = buildWrappedSlides();
    STATE.wrappedIndex = 0;
    STATE.wrappedPaused = false;
    const ov = document.getElementById("wrapped-overlay");
    if (ov) ov.classList.add("open");
    renderWrappedSlide();
  };

  window.closeWrappedModal = function () {
    const ov = document.getElementById("wrapped-overlay");
    if (ov) ov.classList.remove("open");
    if (STATE.wrappedTimer) cancelAnimationFrame(STATE.wrappedTimer);
  };

  window.stepWrapped = function (delta) {
    const next = STATE.wrappedIndex + delta;
    if (next < 0) {
      STATE.wrappedIndex = 0;
      renderWrappedSlide();
    } else if (next >= wrappedSlidesCache.length) {
      window.closeWrappedModal();
    } else {
      STATE.wrappedIndex = next;
      renderWrappedSlide();
    }
  };

  window.setWrappedPaused = function (paused) {
    STATE.wrappedPaused = Boolean(paused);
  };

  // ==========================================================================
  // 15. LIVE GARMIN AUTO-SYNC & MINUTE-BY-MINUTE CLOCK ROLLOVER
  // ==========================================================================
  window.triggerManualSync = function () {
    fetchAutoSync(true);
  };

  async function fetchAutoSync(force) {
    const spinEl = document.getElementById("sync-btn-icon");
    const txtEl = document.getElementById("sync-btn-label");
    if (spinEl) spinEl.classList.add("is-spinning");
    if (txtEl) txtEl.textContent = "Sync...";

    try {
      const res = await fetch(`${SERVER_URL}/api/sync${force ? "?force=true" : ""}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && data.status === "success") {
          STATE.lastSyncMs = Date.now();
          if (data.health) Object.assign(STATE.health, data.health);
          if (data.training_readiness) Object.assign(STATE.readiness, data.training_readiness);
          if (data.hr_zones) Object.assign(STATE.zones, data.hr_zones);
          if (data.activities_by_date) Object.assign(STATE.activitiesByDate, data.activities_by_date);
          if (data.workout_associations) {
            STATE.associations = loadAssociations(data.workout_associations);
          }
          if (data.scheduled_workouts) {
            applyScheduledWorkouts(data.scheduled_workouts);
          }
          if (data.gps_tracks && typeof data.gps_tracks === "object") {
            Object.assign(STATE.gpsTracks, data.gps_tracks);
          }
          if (data.weather && data.weather.current) {
            STATE.weather = data.weather;
          }

          refreshActiveViews();
          const now = new Date();
          if (txtEl) txtEl.textContent = `Garmin ${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`;
        }
      }
    } catch (e) {
      if (txtEl) txtEl.textContent = "Sync Garmin";
    } finally {
      if (spinEl) spinEl.classList.remove("is-spinning");
    }
  }

  function refreshActiveViews() {
    renderHeaderClock();
    renderHeaderWeather();
    renderCockpit();
    if (STATE.currentView === "program") renderProgramView(STATE.selectedWeek || getCurrentWeekNumber());
    else if (STATE.currentView === "map") { renderMapSidebarAndControls(); initOrRefreshMainMap(false); }
    else if (STATE.currentView === "analytics") renderAnalyticsView();
    else if (STATE.currentView === "physiology") renderPhysiologyView();
    else if (STATE.currentView === "workspace") renderWorkspaceView();
  }

  function tickMinuteClock() {
    const todayStr = getTodayStr();
    renderHeaderClock();
    if (STATE.lastDateStr && STATE.lastDateStr !== todayStr) {
      // Automatic midnight / Monday rollover!
      STATE.lastDateStr = todayStr;
      STATE.selectedWeek = getCurrentWeekNumber();
      const jDate = document.getElementById("j-input-date");
      if (jDate) jDate.value = todayStr;
      refreshActiveViews();
      fetchAutoSync(true);
      refreshWeatherLive();
    } else {
      STATE.lastDateStr = todayStr;
      renderCockpit();
      if (STATE.currentView === "physiology") renderPhysiologyView();
    }
  }

  // ==========================================================================
  // 15B. COACH IA (GEMINI 4 HYDROGEN — INTERACTIONS API & DEBRIEF AUTO)
  // ==========================================================================
  const GEMINI_DIRECT_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
  const GEMINI_DIRECT_MODEL = "gemini-3.5-flash-lite";
  const GEMINI_DIRECT_MODELS = [
    { name: "gemini-3.5-flash-lite", thinking: "minimal" },
    { name: "gemini-4-hydrogen", thinking: null }
  ];

  const ATHLETE_PROFILE_PROMPT = [
    "Athlète : Virgile Bausset, étudiant EPFL (Lausanne).",
    "Objectif A : Triathlon L de Cannes le 25 avril 2027 (26 semaines S-25 -> S-0).",
    "Profil : 190 cm, 74.5 kg, 8.2% masse grasse, 39 kg masse musculaire squelettique.",
    "Zones FC : Garmin %FCR. Natation : bassin 25 m (analyser les laps .FIT quand présents).",
    "Vélo : Specialized Venge (patins carbone, route sèche en hiver à Lausanne sinon Home-Trainer, piscine ou ski).",
    "Style : français, direct, pragmatique, bienveillant, concis, chiffré, zéro emoji."
  ].join("\n");

  function renderCoachMarkdown(raw) {
    const clean = stripEmojis(String(raw || ""));
    const lines = clean.split(/\r?\n/);
    let html = "";
    let inList = false;

    const fmtInline = (s) => escHtml(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (inList) { html += "</ul>"; inList = false; }
        continue;
      }
      if (/^[-*•]\s+/.test(trimmed)) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += `<li>${fmtInline(trimmed.replace(/^[-*•]\s+/, ""))}</li>`;
      } else if (/^#{1,3}\s+/.test(trimmed)) {
        if (inList) { html += "</ul>"; inList = false; }
        html += `<p><strong>${fmtInline(trimmed.replace(/^#{1,3}\s+/, ""))}</strong></p>`;
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        html += `<p>${fmtInline(trimmed)}</p>`;
      }
    }
    if (inList) html += "</ul>";
    return html || "<p>--</p>";
  }

  function extractGeminiText(resp) {
    if (!resp || typeof resp !== "object") return "";
    if (Array.isArray(resp.steps) && resp.steps.length > 0) {
      const chunks = [];
      for (let i = resp.steps.length - 1; i >= 0; i--) {
        const st = resp.steps[i];
        if (st && st.type === "model_output" && Array.isArray(st.content)) {
          const t = st.content.filter(b => b && b.type === "text" && b.text).map(b => b.text).join("");
          if (t) chunks.unshift(t);
        } else if (chunks.length > 0) {
          break;
        }
      }
      if (chunks.length > 0) return chunks.join("\n").trim();
    }
    if (Array.isArray(resp.outputs)) {
      return resp.outputs.filter(o => o && o.text).map(o => o.text).join("\n").trim();
    }
    return "";
  }

  function getRecentActivitiesList(limit) {
    const out = [];
    const dates = Object.keys(STATE.activitiesByDate || {}).sort().reverse();
    for (const d of dates) {
      const arr = Array.isArray(STATE.activitiesByDate[d]) ? STATE.activitiesByDate[d] : [];
      for (const a of arr) {
        out.push({ date: d, activity: a });
        if (out.length >= (limit || 6)) return out;
      }
    }
    return out;
  }

  function findPlannedForDate(dateStr) {
    for (const w of Object.values(STATE.weeksData || {})) {
      if (w && Array.isArray(w.days)) {
        const found = w.days.find(d => d.fullDate === dateStr);
        if (found) return found;
      }
    }
    return null;
  }

  function formatActivityCompact(dateStr, a) {
    let s = `[${dateStr}] ${stripEmojis(a.name || "Séance")} (${a.type || "other"}) — ${a.metrics || ""}`;
    if (a.description) s += ` | Note: ${a.description}`;
    if (Array.isArray(a.laps) && a.laps.length > 0) {
      const active = a.laps.filter(l => !l.is_rest && Number(l.dist_m || 0) > 0).slice(0, 12);
      if (active.length > 0) {
        s += " | Laps .FIT: " + active.map((l, i) => `#${i + 1} ${l.dist_m}m ${l.pace_100m || ""}${l.swolf ? " SW" + l.swolf : ""}`).join(", ");
      }
    }
    return s;
  }

  function buildLiveCoachContext(focusObj) {
    const todayStr = getTodayStr();
    const curWk = getCurrentWeekNumber();
    const daysLeft = getDaysToCannes();
    const live = computeLiveTelemetry();
    const h = STATE.health || {};
    const wx = (STATE.weather && STATE.weather.current) || {};
    const todayPlan = findPlannedForDate(todayStr);
    const wkObj = STATE.weeksData[curWk] || STATE.weeksData[String(curWk)];

    const lines = [
      `Aujourd'hui : ${todayStr} | Cannes L : J-${daysLeft} | Semaine ${getCountdownCode(curWk)}`,
      `Readiness live : ${live.liveScore ?? "--"}/100 (${live.liveLabel || "--"}) | Récup restante : ${(live.rec && live.rec.formatted) || "--"}`,
      `Santé : VFC ${h.hrv_last_night ?? "--"} ms (${h.hrv_status || ""}) | Sommeil ${h.sleep_formatted || "--"} (score ${h.sleep_score ?? "--"}) | FC Repos ${h.resting_hr ?? "--"} bpm | Body Battery ${h.body_battery_current ?? "--"}/100 | Charge aiguë ${h.acute_tl ?? "--"}`,
    ];
    if (wx.temp != null) {
      lines.push(`Météo Lausanne : ${Math.round(wx.temp)}°C (vent ${Math.round(wx.wind || 0)} km/h)`);
    }
    if (todayPlan) {
      lines.push(`Séance prévue aujourd'hui : ${stripEmojis(todayPlan.title)} (${todayPlan.volume || ""}) — ${stripEmojis(todayPlan.detail || "")}`);
      if (todayPlan.adapted && todayPlan.adapt_reason) {
        lines.push(`Adaptation auto active : ${stripEmojis(todayPlan.adapt_reason)}`);
      }
    }
    if (wkObj && Array.isArray(wkObj.days)) {
      lines.push("Plan de la semaine :");
      wkObj.days.forEach(d => {
        const doneActs = getActivitiesForDate(d.fullDate);
        const st = doneActs.length > 0 ? `FAIT (${doneActs.map(x => stripEmojis(x.name)).join(", ")})` : "À faire";
        lines.push(`- ${d.dayName} ${d.fullDate}: ${stripEmojis(d.title)} [${st}]`);
      });
    }
    const recent = getRecentActivitiesList(5);
    if (recent.length > 0) {
      lines.push("5 dernières activités Garmin :");
      recent.forEach(item => lines.push("- " + formatActivityCompact(item.date, item.activity)));
    }
    if (focusObj && focusObj.activity) {
      lines.push("SÉANCE CIBLÉE PAR VIRGILE :");
      lines.push(formatActivityCompact(focusObj.date, focusObj.activity));
    }
    return lines.join("\n");
  }

  async function checkCoachServerStatus() {
    if (!SERVER_URL) return;
    try {
      const r = await fetch(`${SERVER_URL}/api/coach/status`, { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        STATE.coachServerKey = Boolean(d.hasServerKey);
      }
      const hr = await fetch(`${SERVER_URL}/api/coach/history`, { cache: "no-store" });
      if (hr.ok) {
        const hd = await hr.json();
        if (Array.isArray(hd.history) && hd.history.length > 0) {
          STATE.coachChat = hd.history.slice(-40);
          saveCoachChat();
        }
        if (Array.isArray(hd.memory)) {
          STATE.coachMemory = hd.memory.slice(-25);
          saveCoachMemory();
        }
      }
      if (STATE.currentView === "coach") renderCoachView();
    } catch (e) {}
  }

  function renderCoachStatus(flashMsg) {
    const el = document.getElementById("coach-status-pill");
    if (!el) return;
    const hasKey = STATE.coachServerKey || Boolean(STATE.coachApiKey);
    const modeLabel = flashMsg || (STATE.coachServerKey
      ? "Serveur Mac (.env) • Gemini rapide"
      : (STATE.coachApiKey ? "Clé enregistrée • Gemini rapide" : "Clé API Gemini requise"));
    const dotColor = hasKey ? "var(--c-ok)" : "var(--c-warn)";
    el.innerHTML = `
      <span style="display:flex;align-items:center;gap:7px;min-width:0">
        <span class="coach-status-dot" style="background:${dotColor}"></span>
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(modeLabel)}</span>
      </span>
      ${!hasKey ? `<button type="button" class="btn btn-sm" style="padding:2px 7px;font-size:0.65rem" onclick="toggleCoachSettings(true)">Configurer</button>` : ""}
    `;
  }

  window.toggleCoachSettings = function (forceOpen) {
    const panel = document.getElementById("coach-settings-panel");
    const inp = document.getElementById("coach-api-key-input");
    if (!panel) return;
    const show = typeof forceOpen === "boolean" ? forceOpen : panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !show);
    if (show && inp) {
      inp.value = STATE.coachApiKey || "";
      inp.focus();
    }
  };

  window.saveCoachApiKey = function () {
    const inp = document.getElementById("coach-api-key-input");
    if (!inp) return;
    const val = inp.value.trim();
    STATE.coachApiKey = val;
    try { localStorage.setItem("ATHLETIC_OS_GEMINI_KEY_v1", val); } catch (e) {}
    inp.blur();
    toggleCoachSettings(false);
    renderCoachStatus(val ? "Clé API enregistrée ✓" : "Clé effacée");
    setTimeout(() => renderCoachStatus(), 2500);
  };

  window.clearCoachApiKey = function () {
    STATE.coachApiKey = "";
    try { localStorage.removeItem("ATHLETIC_OS_GEMINI_KEY_v1"); } catch (e) {}
    const inp = document.getElementById("coach-api-key-input");
    if (inp) inp.value = "";
    renderCoachStatus();
  };

  window.resetCoachChat = function () {
    STATE.coachChat = [];
    STATE.coachInteractionId = null;
    STATE.coachFocus = null;
    saveCoachChat();
    if (SERVER_URL) {
      fetch(`${SERVER_URL}/api/coach/history/clear`, { method: "POST" }).catch(() => {});
    }
    renderCoachView();
  };

  window.addCoachMemory = async function () {
    const inp = document.getElementById("coach-memory-input");
    const txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    inp.value = "";
    const item = { date: getTodayStr(), text: txt.slice(0, 240), source: "user" };
    STATE.coachMemory.push(item);
    STATE.coachMemory = STATE.coachMemory.slice(-25);
    saveCoachMemory();
    renderCoachView();
    if (SERVER_URL) {
      try {
        const r = await fetch(`${SERVER_URL}/api/coach/memory`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "add", text: txt })
        });
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.memory)) { STATE.coachMemory = d.memory; saveCoachMemory(); renderCoachView(); }
        }
      } catch (e) {}
    }
  };

  window.deleteCoachMemory = async function (idx) {
    if (idx < 0 || idx >= STATE.coachMemory.length) return;
    STATE.coachMemory.splice(idx, 1);
    saveCoachMemory();
    renderCoachView();
    if (SERVER_URL) {
      try {
        const r = await fetch(`${SERVER_URL}/api/coach/memory`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete", index: idx })
        });
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.memory)) { STATE.coachMemory = d.memory; saveCoachMemory(); renderCoachView(); }
        }
      } catch (e) {}
    }
  };

  window.openCoachInAntigravity = async function () {
    const btn = document.getElementById("btn-open-antigravity");
    const fallbackPrompt = [
      "Reprends mon coaching triathlon (skill triathlon-coach) à partir de nos derniers échanges ATHLETIC.OS :",
      ...(STATE.coachMemory.slice(-8).map(m => `- Mémoire [${m.date || ""}]: ${m.text}`)),
      ...(STATE.coachChat.slice(-6).map(m => `${m.role === "user" ? "Virgile" : "Coach"}: ${String(m.text || "").slice(0, 350)}`))
    ].join("\n");

    if (SERVER_URL) {
      try {
        const r = await fetch(`${SERVER_URL}/api/coach/open-antigravity`, { method: "POST" });
        if (r.ok) {
          if (btn) {
            const prev = btn.innerHTML;
            btn.innerHTML = `${icon("check", "ico-sm")}<span>Copié • Cmd+V</span>`;
            setTimeout(() => { btn.innerHTML = prev; }, 2600);
          }
          return;
        }
      } catch (e) {}
    }

    try {
      await navigator.clipboard.writeText(fallbackPrompt);
      if (btn) {
        const prev = btn.innerHTML;
        btn.innerHTML = `${icon("check", "ico-sm")}<span>Prompt copié</span>`;
        setTimeout(() => { btn.innerHTML = prev; }, 2600);
      }
    } catch (e) {
      alert("Dans Antigravity, dis simplement : « Reprends ma discussion Coach IA dans coach_history.json ».");
    }
  };

  window.handleCoachKeydown = function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      window.sendCoachMessage();
    }
  };

  window.askCoachPrompt = function (text) {
    const inp = document.getElementById("coach-input");
    if (inp) inp.value = text;
    window.sendCoachMessage();
  };

  window.openCoachForActivity = function (dateStr, actId) {
    const acts = getActivitiesForDate(dateStr);
    const act = acts.find(a => String(a.id) === String(actId));
    closeModal("workout-modal");
    STATE.coachFocus = act ? { date: dateStr, activity: act } : null;
    STATE.coachInteractionId = null;
    switchView("coach");
    const inp = document.getElementById("coach-input");
    if (act && inp) {
      inp.placeholder = `Question sur « ${stripEmojis(act.name)} » (${dateStr})...`;
      inp.focus();
    }
  };

  async function callDirectGemini(prompt, systemInstruction, previousInteractionId, maxTokens) {
    if (!STATE.coachApiKey) {
      return { ok: false, error: "Aucune clé API Gemini configurée. Clique sur l'icône clé en haut à gauche du Coach IA pour coller ta clé Google AI Studio." };
    }
    let lastErr = "Impossible de joindre Gemini.";
    for (let i = 0; i < GEMINI_DIRECT_MODELS.length; i++) {
      const mCfg = GEMINI_DIRECT_MODELS[i];
      const modelName = mCfg.name;
      const genCfg = { max_output_tokens: maxTokens || 1200 };
      if (mCfg.thinking) genCfg.thinking_level = mCfg.thinking;
      const body = {
        model: modelName,
        system_instruction: systemInstruction,
        input: prompt,
        generation_config: genCfg
      };
      if (previousInteractionId && i === 0) body.previous_interaction_id = previousInteractionId;
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tId = ctrl ? setTimeout(() => ctrl.abort(), 18000) : null;
      try {
        const r = await fetch(`${GEMINI_DIRECT_ENDPOINT}?key=${encodeURIComponent(STATE.coachApiKey)}`, {
          method: "POST",
          signal: ctrl ? ctrl.signal : undefined,
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        });
        if (tId) clearTimeout(tId);
        const data = await r.json();
        if (!r.ok) {
          const msg = (data && data.error && data.error.message) ? data.error.message : `HTTP ${r.status}`;
          lastErr = `Erreur API Gemini : ${msg}`;
          if ([429, 500, 502, 503, 504].includes(r.status)) continue;
          return { ok: false, error: lastErr };
        }
        const text = extractGeminiText(data);
        if (!text) { lastErr = "Réponse vide reçue de Gemini."; continue; }
        return { ok: true, text, interaction_id: data.id || null, model: modelName };
      } catch (e) {
        if (tId) clearTimeout(tId);
        lastErr = e && e.name === "AbortError" ? "Délai dépassé (18s), tentative sur modèle de secours..." : `Erreur réseau Gemini : ${e.message || e}`;
      }
    }
    return { ok: false, error: lastErr };
  }

  async function callCoachBackendOrDirect(message) {
    const ctx = buildLiveCoachContext(STATE.coachFocus);
    if (SERVER_URL && (STATE.coachServerKey || !STATE.coachApiKey)) {
      try {
        const r = await fetch(`${SERVER_URL}/api/coach`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            context: ctx,
            previousInteractionId: STATE.coachInteractionId,
            apiKey: STATE.coachApiKey || undefined
          })
        });
        const data = await r.json();
        if (data && (data.ok || data.error)) return data;
      } catch (e) {
        if (!STATE.coachApiKey) {
          return { ok: false, error: "Serveur local inaccessible et aucune clé API navigateur configurée." };
        }
      }
    }
    const memLines = STATE.coachMemory.slice(-15).map(m => `- [${m.date || ""}] ${m.text}`);
    const histLines = !STATE.coachInteractionId
      ? STATE.coachChat.slice(-11, -1).map(m => `${m.role === "user" ? "Virgile" : "Coach"}: ${String(m.text || "").slice(0, 450)}`)
      : [];
    const sysInst = [
      "Tu es le coach triathlon personnel intégré à ATHLETIC.OS pour Virgile Bausset.",
      "Réponds en français, sans aucun emoji, de façon directe, pragmatique, précise et bienveillante.",
      "Si Virgile partage un fait durable important (douleur, examens, planning, objectif, sensation récurrente), ajoute à la toute fin une seule ligne : [MEMO: résumé factuel court].",
      "",
      ATHLETE_PROFILE_PROMPT,
      memLines.length ? "\nMémoire partagée :\n" + memLines.join("\n") : "",
      "",
      "Télémétrie & contexte temps réel :",
      ctx,
      histLines.length ? "\nHistorique récent de nos discussions :\n" + histLines.join("\n") : ""
    ].filter(Boolean).join("\n");
    const res = await callDirectGemini(message, sysInst, STATE.coachInteractionId, 1400);
    if (res && res.ok && res.text) {
      res.text = res.text.replace(/\[MEMO:\s*([^\]]+)\]/gi, (_, memo) => {
        const cleanMemo = String(memo || "").trim();
        if (cleanMemo && !STATE.coachMemory.some(x => String(x.text || "").toLowerCase() === cleanMemo.toLowerCase())) {
          STATE.coachMemory.push({ date: getTodayStr(), text: cleanMemo.slice(0, 240), source: "coach" });
          STATE.coachMemory = STATE.coachMemory.slice(-25);
          saveCoachMemory();
        }
        return "";
      }).trim();
    }
    return res;
  }

  window.sendCoachMessage = async function () {
    if (STATE.coachLoading) return;
    const inp = document.getElementById("coach-input");
    const msg = inp ? inp.value.trim() : "";
    if (!msg) return;

    if (!STATE.coachServerKey && !STATE.coachApiKey) {
      toggleCoachSettings(true);
    }

    inp.value = "";
    STATE.coachChat.push({ role: "user", text: msg, ts: new Date().toISOString() });
    STATE.coachLoading = true;
    saveCoachChat();
    renderCoachMessages();

    try {
      const res = await callCoachBackendOrDirect(msg);
      if (res && res.ok) {
        if (res.interaction_id) STATE.coachInteractionId = res.interaction_id;
        if (Array.isArray(res.memory)) { STATE.coachMemory = res.memory.slice(-25); saveCoachMemory(); }
        STATE.coachChat.push({ role: "ai", text: res.text, ts: new Date().toISOString(), model: res.model || GEMINI_DIRECT_MODEL });
      } else {
        STATE.coachChat.push({ role: "ai", text: `**Erreur** : ${(res && res.error) || "Impossible de joindre Gemini."}`, ts: new Date().toISOString(), isError: true });
      }
    } catch (e) {
      STATE.coachChat.push({ role: "ai", text: `**Erreur** : ${e && e.message ? e.message : e}`, ts: new Date().toISOString(), isError: true });
    } finally {
      STATE.coachLoading = false;
      saveCoachChat();
      renderCoachView();
    }
  };

  window.requestActivityDebrief = async function (dateStr, actId, force) {
    const btn = document.getElementById(`debrief-btn-${actId}`);
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `${icon("refresh", "ico-sm")}<span>Analyse...</span>`;
    }
    const acts = getActivitiesForDate(dateStr);
    const act = acts.find(a => String(a.id) === String(actId));
    if (!act) return;
    const planned = findPlannedForDate(dateStr);

    let res = null;
    if (SERVER_URL && (STATE.coachServerKey || !STATE.coachApiKey)) {
      try {
        const r = await fetch(`${SERVER_URL}/api/debrief`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            activity: act,
            date: dateStr,
            planned: planned || null,
            force: Boolean(force),
            apiKey: STATE.coachApiKey || undefined
          })
        });
        res = await r.json();
      } catch (e) {}
    }

    if (!res) {
      const sysInst = [
        "Tu es le coach triathlon personnel de Virgile Bausset dans ATHLETIC.OS.",
        "Réponds en français, sans aucun emoji, de façon directe, précise et chiffrée.",
        "Structure ton debrief en 3 sections courtes avec titres en gras :",
        "**Bilan clé** (1 à 2 phrases)",
        "**Analyse technique & physio** (2 à 4 puces chiffrées)",
        "**Suite & récupération** (1 à 2 recommandations concrètes pour 24-48h)",
        "",
        ATHLETE_PROFILE_PROMPT
      ].join("\n");
      const prompt = [
        "Fais le debrief concis de cette séance :",
        formatActivityCompact(dateStr, act),
        planned ? `Séance planifiée : ${stripEmojis(planned.title)} (${planned.volume || ""})` : "",
        `État du jour : ${buildLiveCoachContext(null).split("\n").slice(0, 3).join(" | ")}`
      ].filter(Boolean).join("\n\n");

      const direct = await callDirectGemini(prompt, sysInst, null, 800);
      if (direct.ok) {
        res = {
          ok: true,
          debrief: {
            activity_id: String(act.id),
            date: dateStr,
            name: act.name || "Séance",
            type: act.type || "other",
            generated_at: new Date().toISOString(),
            model: direct.model,
            text: direct.text
          }
        };
      } else {
        res = direct;
      }
    }

    if (res && res.ok && res.debrief) {
      STATE.debriefs[String(act.id)] = res.debrief;
      saveDebriefs();
      if (STATE.modalDate === dateStr) openWorkoutModal(dateStr);
      if (STATE.currentView === "coach") renderCoachView();
    } else {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `${icon("sparkles", "ico-sm")}<span>Réessayer</span>`;
      }
      alert((res && res.error) || "Configure ta clé API Gemini dans l'onglet Coach IA pour générer un debrief.");
    }
  };

  function renderCoachMessages() {
    const box = document.getElementById("coach-messages");
    if (!box) return;
    if (STATE.coachChat.length === 0 && !STATE.coachLoading) {
      box.innerHTML = `
        <div class="coach-msg coach-msg-ai" style="max-width:100%">
          <div class="coach-msg-meta mono"><span>Coach IA • Gemini 4</span><span>En ligne</span></div>
          <div class="coach-md">
            <p><strong>Prêt pour ton coaching.</strong> J'ai accès en direct à ta télémétrie Garmin (Readiness, VFC, sommeil, récupération), ta météo à Lausanne, tes dernières séances (dont les laps <code>.FIT</code>) et ton plan Cannes L.</p>
            <p>Clique sur un raccourci ci-dessus ou pose directement ta question.</p>
          </div>
        </div>
      `;
      return;
    }

    let html = STATE.coachChat.map(m => {
      const isUser = m.role === "user";
      const timeStr = m.ts ? new Date(m.ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "";
      return `
        <div class="coach-msg ${isUser ? "coach-msg-user" : "coach-msg-ai"}">
          <div class="coach-msg-meta mono">
            <span>${isUser ? "Virgile" : "Coach IA"}</span>
            <span>${escHtml(timeStr)}</span>
          </div>
          <div class="coach-md">${isUser ? `<p>${escHtml(m.text).replace(/\n/g, "<br>")}</p>` : renderCoachMarkdown(m.text)}</div>
        </div>
      `;
    }).join("");

    if (STATE.coachLoading) {
      html += `
        <div class="coach-msg coach-msg-ai">
          <div class="coach-typing mono">
            <span class="coach-typing-dot"></span>
            <span class="coach-typing-dot"></span>
            <span class="coach-typing-dot"></span>
            <span>Analyse télémétrie en cours...</span>
          </div>
        </div>
      `;
    }
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
  }

  function renderCoachView() {
    renderCoachStatus();

    const snap = document.getElementById("coach-context-snapshot");
    if (snap) {
      const live = computeLiveTelemetry();
      const todayStr = getTodayStr();
      const todayPlan = findPlannedForDate(todayStr);
      const recent = getRecentActivitiesList(1)[0];
      snap.innerHTML = `
        <div style="font-size:0.66rem;font-weight:680;color:var(--ink-3);text-transform:uppercase">Contexte injecté automatiquement</div>
        <div class="mono" style="font-size:0.72rem;color:var(--ink-1)">Readiness ${live.liveScore ?? "--"}/100 • Récup ${(live.rec && live.rec.formatted) || "--"} • ${getCountdownCode(getCurrentWeekNumber())}</div>
        <div style="font-size:0.72rem;color:var(--ink-2)">Jour : <strong>${escHtml(todayPlan ? stripEmojis(todayPlan.title) : "Repos")}</strong></div>
        ${recent ? `<div style="font-size:0.7rem;color:var(--ink-3)">Dernière : ${escHtml(recent.date)} — ${escHtml(stripEmojis(recent.activity.name))}</div>` : ""}
      `;
    }

    const focusLbl = document.getElementById("coach-focus-label");
    if (focusLbl) {
      focusLbl.textContent = STATE.coachFocus && STATE.coachFocus.activity
        ? `Focus : ${stripEmojis(STATE.coachFocus.activity.name)} (${STATE.coachFocus.date})`
        : "Questions générales & séance du jour";
    }

    const chips = document.getElementById("coach-quick-chips");
    if (chips) {
      const wkCode = getCountdownCode(getCurrentWeekNumber());
      const prompts = STATE.coachFocus && STATE.coachFocus.activity
        ? [
            "Fais-moi un debrief détaillé de cette séance",
            "Est-ce que mon cardio / allure est cohérent avec l'objectif Cannes L ?",
            "Comment ajuster mes prochaines 48h après cette séance ?"
          ]
        : [
            "Debrief ma dernière séance Garmin",
            "Que penses-tu de ma séance du jour vu ma forme actuelle ?",
            "Comment gérer ma récupération aujourd'hui ?",
            `Fais le bilan de ma semaine ${wkCode}`
          ];
      chips.innerHTML = prompts.map(p => `<button type="button" class="coach-chip" onclick="askCoachPrompt('${escHtml(p).replace(/'/g, "\\'")}')">${escHtml(p)}</button>`).join("");
    }

    const memList = document.getElementById("coach-memory-list");
    const memCount = document.getElementById("coach-memory-count");
    if (memCount) memCount.textContent = String(STATE.coachMemory.length);
    if (memList) {
      if (STATE.coachMemory.length === 0) {
        memList.innerHTML = `<div style="font-size:0.7rem;color:var(--ink-3)">Le Coach mémorise ici les infos clés (sensations, examens, contraintes) partagées avec Antigravity.</div>`;
      } else {
        memList.innerHTML = STATE.coachMemory.slice(-6).reverse().map((m, revIdx) => {
          const realIdx = STATE.coachMemory.length - 1 - revIdx;
          return `
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:8px;background:var(--bg-elev-1);border:1px solid var(--border-subtle);font-size:0.7rem">
              <div style="min-width:0;color:var(--ink-2)">
                <span class="mono" style="font-size:0.62rem;color:var(--ink-3)">${escHtml(m.date || "")}</span>
                <div>${escHtml(stripEmojis(m.text || ""))}</div>
              </div>
              <button type="button" class="btn btn-icon btn-sm" style="width:20px;height:20px;flex-shrink:0" onclick="deleteCoachMemory(${realIdx})" title="Supprimer">${icon("close", "ico-sm")}</button>
            </div>
          `;
        }).join("");
      }
    }

    const debList = document.getElementById("coach-debriefs-list");
    const debCount = document.getElementById("coach-debrief-count");
    const allDebs = Object.values(STATE.debriefs || {})
      .filter(d => d && d.text)
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    if (debCount) debCount.textContent = String(allDebs.length);
    if (debList) {
      if (allDebs.length === 0) {
        debList.innerHTML = `<div style="font-size:0.72rem;color:var(--ink-3)">Aucun debrief généré pour le moment. Ouvre une séance Garmin ou configure ta clé API pour activer le debrief automatique.</div>`;
      } else {
        debList.innerHTML = allDebs.slice(0, 5).map(d => {
          const sm = getSportMeta(d.type, d.name);
          return `
            <div class="debrief-item" onclick="openWorkoutModal('${escHtml(d.date)}')">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px">
                <span style="display:flex;align-items:center;gap:5px;font-size:0.74rem;font-weight:650;color:var(--ink-1);min-width:0">
                  <span style="color:${sm.hex}">${icon(sm.icon, "ico-sm")}</span>
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(stripEmojis(d.name))}</span>
                </span>
                <span class="mono" style="font-size:0.65rem;color:var(--ink-3);flex-shrink:0">${escHtml(d.date)}</span>
              </div>
              <div style="font-size:0.69rem;color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${escHtml(stripEmojis(d.summary || d.text.slice(0, 120)))}</div>
            </div>
          `;
        }).join("");
      }
    }

    renderCoachMessages();
  }

  // ==========================================================================
  // 16. BOOTSTRAP
  // ==========================================================================
  function initApp() {
    if (window.__athleticOsBooted) return;
    window.__athleticOsBooted = true;

    STATE.lastDateStr = getTodayStr();
    applyScheduledWorkouts(STATE.scheduledWorkouts);
    applyTheme(STATE.theme);
    applySidebarState();

    const jDate = document.getElementById("j-input-date");
    if (jDate) jDate.value = STATE.lastDateStr;

    renderHeaderClock();
    renderHeaderWeather();
    renderCockpit();
    updateNavIndicator(false);
    setupLiquidNavScrub("primary-nav-rail", "primary-nav-indicator", ".nav-btn", "y");
    setupLiquidNavScrub("mobile-nav-rail", "mobile-nav-indicator", ".mob-tab", "x");
    setupProximityHighlight();
    setTimeout(() => initOrRefreshMiniMap(), 120);

    window.addEventListener("resize", () => {
      updateNavIndicator(true);
      if (mainMap && STATE.currentView === "map") mainMap.invalidateSize();
      if (miniMap && STATE.currentView === "cockpit") miniMap.invalidateSize();
    });

    window.addEventListener("keydown", (e) => {
      const wOv = document.getElementById("wrapped-overlay");
      if (wOv && wOv.classList.contains("open")) {
        if (e.key === "Escape") window.closeWrappedModal();
        else if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); window.stepWrapped(1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); window.stepWrapped(-1); }
        return;
      }
      if (e.key === "Escape") {
        ["workout-modal", "weather-modal", "export-modal"].forEach(id => closeModal(id));
      }
    });

    // Live timers & focus wakeup
    setInterval(tickMinuteClock, 60000);
    setInterval(() => fetchAutoSync(false), 300000);
    setInterval(() => refreshWeatherLive(), 900000);

    const onWake = () => {
      tickMinuteClock();
      if (Date.now() - STATE.lastSyncMs > 90000) fetchAutoSync(false);
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") onWake();
    });
    window.addEventListener("focus", onWake);

    setTimeout(() => fetchAutoSync(false), 300);
    setTimeout(() => refreshWeatherLive(), 500);
    setTimeout(() => checkCoachServerStatus(), 650);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
