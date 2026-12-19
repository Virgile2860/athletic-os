// ============================================================================
// ATHLETIC.OS — FULL CARBON SCRIPTABLE WIDGET (Small / Medium / Large)
// Auto-synced with https://virgile2860.github.io/athletic-os/widget.json
// ============================================================================

const DATA_URL = "https://virgile2860.github.io/athletic-os/widget.json";
const APP_URL  = "https://virgile2860.github.io/athletic-os/";

const C = {
  bgBase: new Color("#09090b"),
  tile:   new Color("#111116", 0.92),
  tileOk: new Color("#0c1f18", 0.92),
  border: new Color("#ffffff", 0.09),
  ink1:   new Color("#f5f5f7"),
  ink2:   new Color("#9e9ea8"),
  ink3:   new Color("#686873"),
  run:    new Color("#f43f5e"),
  bike:   new Color("#f59e0b"),
  swim:   new Color("#38bdf8"),
  water:  new Color("#2dd4bf"),
  alpine: new Color("#a78bfa"),
  ok:     new Color("#10b981"),
  warn:   new Color("#f59e0b"),
  low:    new Color("#ef4444"),
};

function sportInfo(type, title) {
  const t = String(type || "").toLowerCase();
  const h = String(title || "").toLowerCase();
  if (t.includes("swim") || h.includes("natation") || h.includes("piscine")) return { sf: "figure.pool.swim", color: C.swim };
  if (t.includes("cycl") || t.includes("bike") || h.includes("vélo") || h.includes("venge")) return { sf: "bicycle", color: C.bike };
  if (t.includes("run") || h.includes("càp") || h.includes("course")) return { sf: "figure.run", color: C.run };
  if (t.includes("ski") || h.includes("ski")) return { sf: "figure.skiing.downhill", color: C.alpine };
  if (t.includes("sail") || t.includes("boat") || t.includes("kite")) return { sf: "sailboat.fill", color: C.water };
  if (t === "rest" || h.includes("repos") || h.includes("révisions")) return { sf: "moon.zzz.fill", color: C.ink2 };
  return { sf: "bolt.fill", color: C.ink1 };
}

function weatherSymbol(code, isDay) {
  const c = Number(code ?? 0);
  if (c === 0) return isDay === 0 ? "moon.stars.fill" : "sun.max.fill";
  if (c <= 2) return isDay === 0 ? "cloud.moon.fill" : "cloud.sun.fill";
  if (c >= 51 && c <= 67 || c >= 80 && c <= 82) return "cloud.rain.fill";
  if (c >= 71 && c <= 77 || c >= 85) return "snowflake";
  return "cloud.fill";
}

function drawCarbonBackground(w, h) {
  const ctx = new DrawContext();
  ctx.size = new Size(w, h);
  ctx.opaque = true;
  ctx.setFillColor(new Color("#09090b"));
  ctx.fillRect(new Rect(0, 0, w, h));

  // Fine 2x2 diagonal 3K twill carbon fiber weave
  const step = 12;
  ctx.setFillColor(new Color("#14141a"));
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      ctx.fillRect(new Rect(x, y, 6, 3));
      ctx.fillRect(new Rect(x + 3, y + 3, 6, 3));
      ctx.fillRect(new Rect(x + 6, y + 6, 6, 3));
      ctx.fillRect(new Rect(x + 9, y + 9, 3, 3));
      ctx.fillRect(new Rect(x, y + 9, 3, 3));
    }
  }
  // Subtle top specular sheen
  ctx.setFillColor(new Color("#ffffff", 0.035));
  ctx.fillRect(new Rect(0, 0, w, h * 0.35));
  return ctx.getImage();
}

function addSymbol(stack, name, size, color) {
  const sym = SFSymbol.named(name) || SFSymbol.named("bolt.fill");
  sym.applyFont(Font.systemFont(size));
  const img = stack.addImage(sym.image);
  img.imageSize = new Size(size, size);
  img.tintColor = color;
  return img;
}

function liveDaysToCannes(fallback) {
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const raceMid = new Date(2027, 3, 25);
  const d = Math.max(0, Math.round((raceMid - todayMid) / 86400000));
  return Number.isFinite(d) ? d : (fallback ?? 129);
}

function liveRecoveryStr(r) {
  if (!r) return "0h";
  if (r.recovery_anchor_utc && r.recovery_anchor_minutes != null) {
    const ms = Date.parse(r.recovery_anchor_utc);
    if (!Number.isNaN(ms)) {
      const elapsed = Math.max(0, (Date.now() - ms) / 60000);
      const rem = Math.max(0, Math.round(r.recovery_anchor_minutes - elapsed));
      if (rem <= 0) return "0h";
      const h = Math.floor(rem / 60);
      const m = rem % 60;
      return h > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${m}m`;
    }
  }
  return r.recovery_formatted || "0h";
}

async function fetchData() {
  const fm = FileManager.local();
  const cacheFile = fm.joinPath(fm.documentsDirectory(), "athletic_os_widget_cache.json");
  try {
    const req = new Request(`${DATA_URL}?t=${Date.now()}`);
    req.timeoutInterval = 8;
    const json = await req.loadJSON();
    if (json && json.cannes) {
      fm.writeString(cacheFile, JSON.stringify(json));
      return json;
    }
  } catch (e) {}
  if (fm.fileExists(cacheFile)) {
    return JSON.parse(fm.readString(cacheFile));
  }
  return null;
}

function makeTile(parent, label, value, accentColor, pad) {
  const box = parent.addStack();
  box.layoutVertically();
  box.backgroundColor = C.tile;
  box.cornerRadius = 10;
  box.setPadding(pad || 7, 9, pad || 7, 9);
  box.borderColor = C.border;
  box.borderWidth = 1;

  const lbl = box.addText(label.toUpperCase());
  lbl.font = Font.mediumSystemFont(8.5);
  lbl.textColor = C.ink3;
  lbl.lineLimit = 1;

  box.addSpacer(2);

  const val = box.addText(value);
  val.font = Font.boldMonospacedSystemFont(13.5);
  val.textColor = accentColor || C.ink1;
  val.lineLimit = 1;
  val.minimumScaleFactor = 0.75;
  return box;
}

function buildTodayCard(parent, today, compact) {
  const done = Boolean(today && today.done);
  const info = sportInfo(today && today.type, today && (done ? today.done_name : today.title));

  const card = parent.addStack();
  card.layoutVertically();
  card.backgroundColor = done ? C.tileOk : C.tile;
  card.cornerRadius = 12;
  card.setPadding(compact ? 9 : 11, 11, compact ? 9 : 11, 11);
  card.borderColor = done ? new Color("#10b981", 0.45) : C.border;
  card.borderWidth = 1;

  // Top row: icon + status pill
  const top = card.addStack();
  top.centerAlignContent();
  addSymbol(top, done ? "checkmark.circle.fill" : info.sf, 13, done ? C.ok : info.color);
  top.addSpacer(6);

  const st = top.addText(done ? "VALIDÉ" : (today && today.day_name ? today.day_name.toUpperCase() : "AUJOURD'HUI"));
  st.font = Font.boldMonospacedSystemFont(9.5);
  st.textColor = done ? C.ok : info.color;

  top.addSpacer();
  if (today && today.volume && !done) {
    const vol = top.addText(String(today.volume));
    vol.font = Font.mediumMonospacedSystemFont(9);
    vol.textColor = C.ink3;
    vol.lineLimit = 1;
  }

  card.addSpacer(5);

  const titleStr = today ? (done && today.done_name ? today.done_name : today.title) : "Repos & Récupération";
  const tEl = card.addText(String(titleStr || "Séance du jour"));
  tEl.font = Font.semiboldSystemFont(compact ? 12.5 : 13.5);
  tEl.textColor = C.ink1;
  tEl.lineLimit = 2;
  tEl.minimumScaleFactor = 0.85;

  const subStr = today ? (done && today.done_metrics ? today.done_metrics : today.detail) : "";
  if (subStr) {
    card.addSpacer(3);
    const sEl = card.addText(String(subStr));
    sEl.font = Font.regularMonospacedSystemFont(9.5);
    sEl.textColor = done ? new Color("#a7f3d0") : C.ink2;
    sEl.lineLimit = compact ? 2 : 2;
  }
  return card;
}

function buildHeader(widget, d, showReadiness) {
  const hdr = widget.addStack();
  hdr.centerAlignContent();

  const brand = hdr.addText("ATHLETIC.OS");
  brand.font = Font.boldSystemFont(10.5);
  brand.textColor = C.ink1;

  hdr.addSpacer();

  const days = liveDaysToCannes(d.cannes && d.cannes.days_left);
  const wCode = (d.cannes && d.cannes.week_code) || "S-18";

  if (showReadiness && d.readiness) {
    const sc = d.readiness.current ?? d.readiness.morning ?? "--";
    const scColor = sc >= 75 ? C.ok : (sc >= 50 ? C.warn : C.low);
    const rPill = hdr.addStack();
    rPill.backgroundColor = C.tile;
    rPill.cornerRadius = 6;
    rPill.setPadding(2, 6, 2, 6);
    rPill.borderColor = C.border;
    rPill.borderWidth = 1;
    const rt = rPill.addText(`${sc} • ${liveRecoveryStr(d.readiness)}`);
    rt.font = Font.boldMonospacedSystemFont(9.5);
    rt.textColor = scColor;
    hdr.addSpacer(6);
  }

  const badge = hdr.addStack();
  badge.backgroundColor = new Color("#f59e0b", 0.16);
  badge.cornerRadius = 6;
  badge.setPadding(2, 6, 2, 6);
  const bt = badge.addText(`J-${days} • ${wCode}`);
  bt.font = Font.boldMonospacedSystemFont(9.5);
  bt.textColor = C.bike;
}

async function createWidget() {
  const family = config.widgetFamily || "medium";
  const isLockScreen = family === "accessoryInline" || family === "accessoryCircular" || family === "accessoryRectangular";
  const d = await fetchData();
  const w = new ListWidget();
  const runUrl = URLScheme.forRunningScript();
  w.url = `${runUrl}${runUrl.includes("?") ? "&" : "?"}open=app`;
  w.refreshAfterDate = new Date(Date.now() + 20 * 60 * 1000);

  if (!isLockScreen) {
    const bgDims = family === "small" ? [340, 340] : (family === "large" ? [680, 720] : [680, 340]);
    w.backgroundImage = drawCarbonBackground(bgDims[0], bgDims[1]);
  }

  if (!d) {
    const err = w.addText(isLockScreen ? "ATHLETIC.OS • Hors ligne" : "ATHLETIC.OS\nHors ligne");
    err.font = Font.boldSystemFont(isLockScreen ? 11 : 13);
    err.textColor = isLockScreen ? Color.white() : C.ink2;
    return w;
  }

  const daysLeft = liveDaysToCannes(d.cannes && d.cannes.days_left);
  const weekCode = (d.cannes && d.cannes.week_code) || "S-18";
  const today = d.today || {};
  const todayDone = Boolean(today.done);
  const todayInfo = sportInfo(today.type, todayDone ? today.done_name : today.title);
  const todayTitle = String((todayDone && today.done_name ? today.done_name : today.title) || "Repos");
  const rData = d.readiness || {};
  const rScore = rData.current ?? rData.morning ?? "--";
  const recStr = liveRecoveryStr(rData);

  // ==================== LOCK SCREEN: INLINE ====================
  if (family === "accessoryInline") {
    const statusPrefix = todayDone ? "OK" : todayTitle.slice(0, 18);
    const txt = w.addText(`J-${daysLeft} • ${statusPrefix} • R ${rScore}`);
    txt.font = Font.semiboldSystemFont(12);
    return w;
  }

  // =================== LOCK SCREEN: CIRCULAR ===================
  if (family === "accessoryCircular") {
    w.setPadding(4, 4, 4, 4);
    const box = w.addStack();
    box.layoutVertically();
    box.centerAlignContent();
    box.addSpacer();

    const iconRow = box.addStack();
    iconRow.addSpacer();
    addSymbol(iconRow, todayDone ? "checkmark.circle.fill" : todayInfo.sf, 17, Color.white());
    iconRow.addSpacer();

    box.addSpacer(2);

    const numRow = box.addStack();
    numRow.addSpacer();
    const jTxt = numRow.addText(`J-${daysLeft}`);
    jTxt.font = Font.boldMonospacedSystemFont(11);
    jTxt.textColor = Color.white();
    jTxt.minimumScaleFactor = 0.75;
    numRow.addSpacer();

    const subRow = box.addStack();
    subRow.addSpacer();
    const sTxt = subRow.addText(`R ${rScore}`);
    sTxt.font = Font.mediumMonospacedSystemFont(8.5);
    sTxt.textColor = new Color("#ffffff", 0.78);
    subRow.addSpacer();

    box.addSpacer();
    return w;
  }

  // ================= LOCK SCREEN: RECTANGULAR ==================
  if (family === "accessoryRectangular") {
    w.setPadding(2, 2, 2, 2);

    // Row 1: Countdown + Week
    const r1 = w.addStack();
    r1.centerAlignContent();
    addSymbol(r1, todayDone ? "checkmark.circle.fill" : todayInfo.sf, 11, Color.white());
    r1.addSpacer(4);
    const hdr = r1.addText(`J-${daysLeft} • ${weekCode}`);
    hdr.font = Font.boldMonospacedSystemFont(10.5);
    hdr.textColor = Color.white();
    hdr.lineLimit = 1;
    r1.addSpacer();
    if (todayDone) {
      const okLbl = r1.addText("FAIT");
      okLbl.font = Font.boldMonospacedSystemFont(9);
      okLbl.textColor = new Color("#ffffff", 0.85);
    }

    w.addSpacer(2);

    // Row 2: Today's session title
    const tLbl = w.addText(todayTitle);
    tLbl.font = Font.semiboldSystemFont(12);
    tLbl.textColor = Color.white();
    tLbl.lineLimit = 1;
    tLbl.minimumScaleFactor = 0.8;

    w.addSpacer(2);

    // Row 3: Live Readiness + Recovery + HRV
    const metaParts = [`R ${rScore}`, `Récup ${recStr}`];
    if (rData.hrv) metaParts.push(`${rData.hrv}ms`);
    const mLbl = w.addText(metaParts.join(" • "));
    mLbl.font = Font.mediumMonospacedSystemFont(9.5);
    mLbl.textColor = new Color("#ffffff", 0.78);
    mLbl.lineLimit = 1;
    mLbl.minimumScaleFactor = 0.78;

    return w;
  }

  const m = d.month || { name: "Mois", sessions: 0, dist_km: 0, hours: 0, elev_m: 0 };

  // ========================== SMALL ==========================
  if (family === "small") {
    w.setPadding(13, 13, 13, 13);
    const hdr = w.addStack();
    hdr.centerAlignContent();
    const b = hdr.addText("ATHLETIC.OS");
    b.font = Font.boldSystemFont(9.5);
    b.textColor = C.ink2;
    hdr.addSpacer();
    const j = hdr.addText(`J-${liveDaysToCannes(d.cannes && d.cannes.days_left)}`);
    j.font = Font.boldMonospacedSystemFont(10.5);
    j.textColor = C.bike;

    w.addSpacer(4);
    const mTitle = w.addText(`${String(m.name).toUpperCase()} • ${d.cannes.week_code}`);
    mTitle.font = Font.boldSystemFont(9);
    mTitle.textColor = C.ink3;

    w.addSpacer(8);

    const r1 = w.addStack();
    r1.spacing = 6;
    makeTile(r1, "Distance", `${m.dist_km}k`, C.ink1, 6);
    makeTile(r1, "Temps", `${m.hours}h`, C.swim, 6);

    w.addSpacer(6);

    const r2 = w.addStack();
    r2.spacing = 6;
    makeTile(r2, "D+", `+${m.elev_m}m`, C.bike, 6);
    makeTile(r2, "Séances", `${m.sessions}`, C.ok, 6);

    return w;
  }

  // ========================== MEDIUM ==========================
  if (family === "medium") {
    w.setPadding(14, 15, 14, 15);
    buildHeader(w, d, false);
    w.addSpacer(10);

    const body = w.addStack();
    body.spacing = 10;

    // Left: Month stats 2x2
    const left = body.addStack();
    left.layoutVertically();
    left.spacing = 6;

    const r1 = left.addStack();
    r1.spacing = 6;
    makeTile(r1, String(m.name).slice(0, 4) + " km", `${m.dist_km}`, C.ink1, 6);
    makeTile(r1, "Heures", `${m.hours}h`, C.swim, 6);

    const r2 = left.addStack();
    r2.spacing = 6;
    makeTile(r2, "D+", `+${m.elev_m}`, C.bike, 6);
    makeTile(r2, "Séances", `${m.sessions}`, C.ok, 6);

    // Right: Today's workout
    const right = body.addStack();
    right.layoutVertically();
    buildTodayCard(right, d.today, true);

    return w;
  }

  // ========================== LARGE ==========================
  w.setPadding(15, 16, 15, 16);
  buildHeader(w, d, true);
  w.addSpacer(10);

  // Row 1: 4 Month Stat Tiles
  const mRow = w.addStack();
  mRow.spacing = 7;
  makeTile(mRow, `${String(m.name).slice(0, 4)} km`, `${m.dist_km}`, C.ink1, 7);
  makeTile(mRow, "Heures", `${m.hours}h`, C.swim, 7);
  makeTile(mRow, "D+", `+${m.elev_m}`, C.bike, 7);
  makeTile(mRow, "Séances", `${m.sessions}`, C.ok, 7);

  w.addSpacer(10);

  // Row 2: Today's Workout Card
  buildTodayCard(w, d.today, false);

  w.addSpacer(10);

  // Row 3: 7-Day Week Strip (Lun -> Dim)
  const wkBox = w.addStack();
  wkBox.layoutVertically();
  wkBox.backgroundColor = C.tile;
  wkBox.cornerRadius = 12;
  wkBox.setPadding(9, 10, 9, 10);
  wkBox.borderColor = C.border;
  wkBox.borderWidth = 1;

  const wkDays = Array.isArray(d.week_days) ? d.week_days : [];
  const daysRow = wkBox.addStack();
  daysRow.spacing = 4;
  wkDays.forEach(day => {
    const col = daysRow.addStack();
    col.layoutVertically();
    col.centerAlignContent();
    col.setPadding(5, 4, 5, 4);
    col.cornerRadius = 8;
    if (day.is_today) {
      col.backgroundColor = new Color("#ffffff", 0.08);
      col.borderColor = new Color("#ffffff", 0.45);
      col.borderWidth = 1;
    }
    const dLbl = col.addText(String(day.day || "").toUpperCase());
    dLbl.font = Font.semiboldMonospacedSystemFont(8.5);
    dLbl.textColor = day.is_today ? C.ink1 : C.ink3;
    col.addSpacer(4);

    const info = sportInfo(day.type, day.title);
    addSymbol(col, day.done ? "checkmark.circle.fill" : info.sf, 13, day.done ? C.ok : info.color);
    col.addSpacer(3);

    const nLbl = col.addText(String(day.num || ""));
    nLbl.font = Font.mediumMonospacedSystemFont(8.5);
    nLbl.textColor = day.done ? C.ok : C.ink2;
  });

  w.addSpacer();

  // Footer: Biometrics & Weather
  const foot = w.addStack();
  foot.centerAlignContent();
  const r = d.readiness || {};
  const wx = d.weather || {};

  const bioParts = [];
  if (r.hrv) bioParts.push(`VFC ${r.hrv}ms`);
  if (r.sleep) bioParts.push(r.sleep);
  if (r.acute_tl) bioParts.push(`${r.acute_tl} TL`);
  const bioTxt = foot.addText(bioParts.join("  •  "));
  bioTxt.font = Font.mediumMonospacedSystemFont(9.5);
  bioTxt.textColor = C.ink2;

  foot.addSpacer();

  if (wx.temp != null) {
    addSymbol(foot, weatherSymbol(wx.code, wx.is_day), 12, C.swim);
    foot.addSpacer(4);
    const wt = foot.addText(`${Math.round(wx.temp)}°C`);
    wt.font = Font.boldMonospacedSystemFont(10);
    wt.textColor = C.ink1;
  }

  return w;
}

if (!config.runsInWidget && args.queryParameters && args.queryParameters.open === "app") {
  if (typeof Safari !== "undefined" && typeof Safari.openInApp === "function") {
    await Safari.openInApp(APP_URL, true);
  } else {
    Safari.open(APP_URL);
  }
} else {
  const widget = await createWidget();
  if (config.runsInWidget) {
    Script.setWidget(widget);
  } else {
    await widget.presentMedium();
  }
}
Script.complete();
