// Duskline — a two-timing fishing game: time the cast, then work the tension.
// Three waters, eighteen fish in the logbook, a tackle shop, one legend.
import { WATERS, FISH, RARITY, RARITY_COLOR, UPGRADES, WEATHER, CASTS_PER_DAY } from "./data.js";
import { drawScene, mulberry } from "./art.js";
import { sfx, setMuted } from "./audio.js";

const params = new URLSearchParams(location.search);
const rng = params.has("seed") ? mulberry(+params.get("seed")) : Math.random;
const $ = (id) => document.getElementById(id);
const ctx = $("scene").getContext("2d");

const st = {
  phase: "cover", water: 0, weather: 0, day: 1, castsLeft: CASTS_PER_DAY,
  coins: 0, earned: 0, score: 0, caught: 0, bestKg: 0,
  log: {}, upgrades: { rod: 0, line: 0, lure: 0 },
  marker: 0, markerDir: 1, quality: 0, bobber: null, biteAt: 0, biteDeadline: 0,
  hookedFish: null, tension: 45, reelProgress: 0, snap: 0, slack: 0,
  holding: false, muted: false, won: false, dayCatch: [], lastCatch: null,
};
let phaseT = 0, toastTimer = 0;

function toast(msg) { const el = $("toast"); el.textContent = msg; el.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.style.opacity = 0, 2600); }
function unlocked(i) { return st.earned >= WATERS[i].unlock; }
function speciesFound() { return Object.keys(st.log).length; }

function topbar() {
  const w = WEATHER[st.weather];
  $("topbar").innerHTML =
    `<span class="pill">🪙 ${st.coins}</span><span class="pill">🎣 <small>casts</small> ${st.castsLeft}/${CASTS_PER_DAY}</span>` +
    `<span class="pill">📖 ${speciesFound()}/18 <small>species</small></span><span class="pill">🐟 ${st.caught} <small>caught</small></span>` +
    `<span class="spacer"></span><span class="pill">${w.icon} ${w.name}</span><span class="pill">Day ${st.day}</span>` +
    `<span class="pill">⭐ ${st.score}</span>`;
}
function banner(html) { $("banner").innerHTML = html; }
function controls(html) { $("controls").innerHTML = html; }
function closePanel() { $("panel").className = ""; $("panel").innerHTML = ""; }
function openPanel(html) { $("panel").innerHTML = `<div class="card">${html}</div>`; $("panel").className = "open"; }

function showCover() {
  st.phase = "cover"; topbar();
  banner(`<h1>DUSKLINE</h1><p>Cast at dusk. Fill the logbook. Land the Lantern Leviathan. 🏮🐋</p>
    <p class="how">Two timings: stop the cast marker in the gold, then hold &amp; release to keep tension in the green.<br>
    3 waters · 18 species · tackle shop · 10 casts a day</p>`);
  controls(`<div class="row"><button class="btn" id="startBtn">🎣 Start fishing</button>
    <button class="btn alt" id="coverLog">📖 Logbook &amp; shop</button></div>
    <div class="hint"><kbd>Space</kbd> cast / hook / reel · <kbd>1–3</kbd> waters · <kbd>L</kbd> logbook · <kbd>M</kbd> mute</div>`);
  $("startBtn").onclick = () => { sfx.click(); showIdle(); };
  $("coverLog").onclick = () => showLog("cover");
}
function showIdle() {
  st.phase = "idle"; st.bobber = null; st.hookedFish = null; topbar(); banner("");
  const wbtns = WATERS.map((w, i) => unlocked(i)
    ? `<button class="waterbtn ${i === st.water ? "on" : ""}" data-w="${i}">${["🪷", "🌅", "🌙"][i]} ${w.name}</button>`
    : `<button class="waterbtn" disabled>🔒 ${w.name} · earn ${w.unlock}🪙</button>`).join("");
  controls(`<div class="waters">${wbtns}</div>
    <div class="row"><button class="btn" id="castBtn">🎣 Cast! <small>(Space)</small></button>
    <button class="btn alt" id="logBtn">📖 Logbook &amp; shop</button></div>
    <div class="hint">${WATERS[st.water].tag} — ${st.castsLeft} casts left today</div>`);
  document.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { st.water = +b.dataset.w; sfx.click(); showIdle(); });
  $("castBtn").onclick = startCast;
  $("logBtn").onclick = () => showLog("idle");
}
function startCast() {
  if (st.castsLeft <= 0) return showDayEnd();
  st.phase = "cast"; st.marker = 0; st.markerDir = 1; phaseT = 0; sfx.cast();
  controls(`<div class="meter"><div class="label"><span>🎯 Cast timing — stop in the gold!</span><span id="castWord"></span></div>
    <div class="track"><div class="zone" style="left:32%;width:36%"></div><div class="zone perfect" style="left:45%;width:10%"></div>
    <div class="marker" id="castMarker"></div></div></div>
    <button class="btn" id="lockBtn">Cast! <small>(Space)</small></button>`);
  $("lockBtn").onclick = lockCast;
}
function lockCast() {
  const m = st.marker, d = Math.abs(m - 50);
  st.quality = d <= 5 ? 2 : d <= 18 ? 1 : 0;
  st.castsLeft--; topbar();
  const bx = 560 + m * 6.4, by = 545 + (m % 17);
  st.bobber = [bx, by]; st.phase = "wait"; phaseT = 0;
  st.biteAt = (0.9 + rng() * 1.7) * WEATHER[st.weather].bite - st.quality * 0.18;
  sfx.splash();
  const word = ["A short cast…", "Good cast!", "✨ PERFECT CAST!"][st.quality];
  controls(`<div class="hint" style="font-size:22px">${word} Watch the bobber…</div>`);
  toast(word);
}
function pickFish() {
  const pool = FISH.filter(f => f.water === st.water);
  const boost = st.quality * 0.05 + st.upgrades.lure * 0.045 + WEATHER[st.weather].rare;
  const weights = pool.map(f => {
    let w = [46, 28, 16, 8, 1.6][f.rarity];
    if (f.rarity >= 2) w *= 1 + boost * 6;
    if (f.rarity === 4 && st.quality === 0 && st.upgrades.lure === 0) w *= 0.25;
    return w;
  });
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[0];
}
function startReel() {
  st.hookedFish = pickFish();
  st.phase = "reel"; phaseT = 0; st.tension = 45; st.reelProgress = 0; st.snap = 0; st.slack = 0; st.bobber = null;
  sfx.bite();
  const zoneW = 26 + st.upgrades.rod * 6;
  controls(`<div class="meter"><div class="label"><span>🐟 Fish on! Hold to reel, release to ease off</span><span id="reelWord"></span></div>
    <div class="track tension"><div class="zone" id="sweetZone" style="left:${50 - zoneW / 2}%;width:${zoneW}%;background:rgba(255,255,255,.28);border-left:3px solid #fff;border-right:3px solid #fff"></div>
    <div class="marker" id="tensionMarker"></div></div>
    <div class="progress"><i id="reelBar" style="width:0%"></i></div></div>
    <button class="btn" id="reelBtn">Hold to reel! <small>(hold Space)</small></button>`);
  const btn = $("reelBtn");
  btn.onpointerdown = (e) => { e.preventDefault(); st.holding = true; };
  btn.onpointerup = btn.onpointerleave = () => st.holding = false;
}
function escape(reason) {
  st.hookedFish = null; st.bobber = null; st.holding = false;
  const consolation = 3 + Math.floor(rng() * 5);
  st.coins += consolation; st.earned += consolation; sfx.snap(); topbar();
  toast(`${reason} +${consolation}🪙 for the story`);
  afterCast();
}
function landFish() {
  const f = st.hookedFish, kg = +(f.kg[0] + rng() * (f.kg[1] - f.kg[0])).toFixed(1);
  const value = Math.round(f.value * (0.8 + (kg - f.kg[0]) / Math.max(0.1, f.kg[1] - f.kg[0]) * 0.7) * (st.quality === 2 ? 1.25 : 1));
  const isNew = !st.log[f.name];
  st.log[f.name] = { count: (st.log[f.name]?.count || 0) + 1, best: Math.max(st.log[f.name]?.best || 0, kg) };
  st.coins += value; st.earned += value; st.caught++; st.bestKg = Math.max(st.bestKg, kg);
  st.score += value * (f.rarity + 1); st.dayCatch.push({ name: f.name, value });
  st.lastCatch = { f, kg, value, isNew };
  st.hookedFish = null; st.holding = false; sfx.catch(f.rarity); setTimeout(() => sfx.coin(), 350); topbar();
  if (f.rarity === 4 && !st.won) { st.won = true; return showWin(); }
  showCatch();
}
function showCatch() {
  st.phase = "caught"; const { f, kg, value, isNew } = st.lastCatch;
  openPanel(`<div class="catchcard"><div class="big">${["🐟", "🐠", "🐡", "🦈", "🏮"][f.rarity]}</div>
    ${isNew ? `<div class="newtag">✨ NEW SPECIES ${speciesFound()}/18</div>` : ""}
    <h2 style="color:${RARITY_COLOR[f.rarity]}">${f.name}</h2>
    <div class="sub">${RARITY[f.rarity]} · ${WATERS[f.water].name}</div>
    <div class="stats"><div class="stat"><b>${kg} kg</b><span>weight</span></div>
    <div class="stat"><b>+${value} 🪙</b><span>sold at the dock</span></div>
    <div class="stat"><b>${st.caught}</b><span>caught total</span></div>
    <div class="stat"><b>${st.castsLeft}</b><span>casts left</span></div></div>
    <div class="row"><button class="btn" id="againBtn">${st.castsLeft > 0 ? "🎣 Cast again" : "🌙 End the day"}</button>
    <button class="btn alt" id="catchLog">📖 Logbook &amp; shop</button></div></div>`);
  $("againBtn").onclick = () => { closePanel(); afterCast(); };
  $("catchLog").onclick = () => showLog("caught");
}
function afterCast() {
  if (st.castsLeft <= 0) showDayEnd(); else showIdle();
}
function showDayEnd() {
  st.phase = "dayend";
  const dayValue = st.dayCatch.reduce((a, c) => a + c.value, 0);
  const rows = st.dayCatch.length ? st.dayCatch.map(c => `<div class="shoprow"><span class="ic">🐟</span><div class="grow"><b>${c.name}</b></div><b>+${c.value} 🪙</b></div>`).join("")
    : `<p class="sub">Nothing landed today — the fish send their regards.</p>`;
  openPanel(`<h2>🌙 Day ${st.day} at the dock</h2><div class="sub">The day's catch, sold. Spend it on tackle, then fish tomorrow.</div>
    ${rows}<div class="stats"><div class="stat"><b>${st.dayCatch.length}</b><span>fish today</span></div>
    <div class="stat"><b>${dayValue} 🪙</b><span>day's worth</span></div>
    <div class="stat"><b>${speciesFound()}/18</b><span>logbook</span></div>
    <div class="stat"><b>${st.score}</b><span>score</span></div></div>
    <div class="row"><button class="btn" id="nextDay">☀️ Start day ${st.day + 1}</button>
    <button class="btn alt" id="dayLog">📖 Logbook &amp; shop</button></div>`);
  $("nextDay").onclick = () => { st.day++; st.castsLeft = CASTS_PER_DAY; st.dayCatch = []; st.weather = Math.floor(rng() * WEATHER.length); closePanel(); topbar(); toast(`${WEATHER[st.weather].icon} ${WEATHER[st.weather].name} today`); showIdle(); };
  $("dayLog").onclick = () => showLog("dayend");
}
function showWin() {
  st.phase = "win"; const { kg, value } = st.lastCatch;
  openPanel(`<div class="catchcard"><div class="big">🏮🐋</div><div class="newtag">LEGEND LANDED</div>
    <h2 style="color:#ffd94d">The Lantern Leviathan!</h2>
    <div class="sub">${kg} kg of living lantern-light, +${value} 🪙. The Moondeep bows to you.</div>
    <div class="stats"><div class="stat"><b>${st.day}</b><span>days</span></div>
    <div class="stat"><b>${st.caught}</b><span>fish caught</span></div>
    <div class="stat"><b>${speciesFound()}/18</b><span>logbook</span></div>
    <div class="stat"><b>${st.score}</b><span>final score</span></div></div>
    <div class="row"><button class="btn" id="keepBtn">🎣 Keep fishing</button>
    <button class="btn alt" id="newBtn">↺ New game</button></div></div>`);
  $("keepBtn").onclick = () => { closePanel(); afterCast(); };
  $("newBtn").onclick = () => location.search = "";
}
function showLog(back) {
  const cells = FISH.map(f => {
    const got = st.log[f.name];
    return `<div class="cell ${got ? "" : "locked"}"><div class="fish">${got ? ["🐟", "🐠", "🐡", "🦈", "🏮"][f.rarity] : "❔"}</div>
      <div class="nm" style="color:${got ? RARITY_COLOR[f.rarity] : "#9db8cc"}">${got ? f.name : "Unknown"}</div>
      <div class="meta">${WATERS[f.water].name.split(" ").pop()} · ${RARITY[f.rarity]}${got ? `<br>×${got.count} · best ${got.best}kg` : ""}</div></div>`;
  }).join("");
  const shop = UPGRADES.map(u => {
    const lvl = st.upgrades[u.id], cost = u.costs[lvl];
    return `<div class="shoprow"><span class="ic">${u.icon}</span><div class="grow"><b>${u.name}</b>
      <span class="pips">${"●".repeat(lvl)}${"○".repeat(3 - lvl)}</span><p>${u.desc}</p></div>
      ${cost ? `<button class="buy" data-buy="${u.id}" ${st.coins < cost ? "disabled" : ""}>Buy ${cost} 🪙</button>` : `<b>MAX</b>`}</div>`;
  }).join("");
  openPanel(`<h2>📖 Logbook &amp; tackle shop</h2>
    <div class="sub">${speciesFound()}/18 species · 🪙 ${st.coins} · waters unlock by lifetime earnings (Estuary 120🪙, Moondeep 420🪙 — you: ${st.earned}🪙)</div>
    <div class="grid">${cells}</div>${shop}
    <div class="row"><button class="btn" id="logBack">← Back to the pier</button></div>`);
  document.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
    const u = UPGRADES.find(x => x.id === b.dataset.buy), cost = u.costs[st.upgrades[u.id]];
    if (st.coins < cost) return;
    st.coins -= cost; st.upgrades[u.id]++; sfx.coin(); topbar(); toast(`${u.icon} ${u.name} upgraded!`); showLog(back);
  });
  $("logBack").onclick = () => { closePanel(); if (back === "cover") showCover(); else if (back === "caught") showCatch(); else if (back === "dayend") showDayEnd(); else showIdle(); };
}

// ---- input ----
function press() {
  if ($("panel").className === "open") return;
  if (st.phase === "cover") showIdle();
  else if (st.phase === "idle") startCast();
  else if (st.phase === "cast") lockCast();
  else if (st.phase === "wait" && phaseT >= st.biteAt) startReel();
  else if (st.phase === "reel") st.holding = true;
}
function release() { if (st.phase === "reel") st.holding = false; }
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); press(); }
  else if (e.key >= "1" && e.key <= "3" && st.phase === "idle" && unlocked(+e.key - 1)) { st.water = +e.key - 1; showIdle(); }
  else if (e.key === "l" || e.key === "L") { if ($("panel").className !== "open" && (st.phase === "cover" || st.phase === "idle")) showLog(st.phase); }
  else if (e.key === "m" || e.key === "M") { st.muted = !st.muted; setMuted(st.muted); toast(st.muted ? "🔇 muted" : "🔊 sound on"); }
});
addEventListener("keyup", (e) => { if (e.code === "Space") release(); });
$("scene").addEventListener("pointerdown", press);
addEventListener("pointerup", release);

// ---- simulation ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; if (params.has("shot")) { drawScene(ctx, st, 2.4); requestAnimationFrame(frame); return; } phaseT += dt;
  if (st.phase === "cast") {
    st.marker += st.markerDir * dt * 118;
    if (st.marker > 100) { st.marker = 100; st.markerDir = -1; }
    if (st.marker < 0) { st.marker = 0; st.markerDir = 1; }
    const m = $("castMarker"); if (m) m.style.left = `calc(${st.marker}% - 3px)`;
    const w = $("castWord"); if (w) w.textContent = Math.abs(st.marker - 50) <= 5 ? "✨ GOLD!" : Math.abs(st.marker - 50) <= 18 ? "good…" : "";
  } else if (st.phase === "wait") {
    if (phaseT >= st.biteAt && phaseT < st.biteAt + 0.05) { sfx.bite(); controls(`<div class="hint" style="font-size:30px">❗ BITE! Press <kbd>Space</kbd> / click NOW!</div>`); }
    if (st.bobber) st.bobber[1] += Math.sin(now / 160) * 0.35 + (phaseT >= st.biteAt ? 1.1 : 0);
    if (phaseT > st.biteAt + 1.0) escape("💨 It slipped the hook…");
  } else if (st.phase === "reel" && st.hookedFish) {
    const f = st.hookedFish, struggle = Math.sin(phaseT * (2.2 + f.rarity * 0.7)) * (7 + f.rarity * 4)
      + (Math.sin(phaseT * 0.9 + 2) > 0.86 ? 26 + f.rarity * 7 : 0);
    st.tension += ((st.holding ? 46 : -38) + struggle) * dt;
    st.tension = Math.max(0, Math.min(100, st.tension));
    const zoneC = 50 + Math.sin(phaseT * 0.55) * 13, zoneW = 26 + st.upgrades.rod * 6;
    const inZone = Math.abs(st.tension - zoneC) <= zoneW / 2;
    if (inZone) { st.reelProgress += dt * (13 - f.rarity * 1.4) * (1.5 - Math.abs(st.tension - zoneC) / zoneW); if (Math.random() < dt * 6) sfx.reel(); }
    else st.reelProgress = Math.max(0, st.reelProgress - dt * 2.2);
    const grace = 1 + st.upgrades.line * 0.55;
    st.snap = st.tension > 90 ? st.snap + dt / grace : Math.max(0, st.snap - dt * 1.6);
    st.slack = st.tension < 10 ? st.slack + dt / grace : Math.max(0, st.slack - dt * 1.6);
    const tm = $("tensionMarker"); if (tm) tm.style.left = `calc(${st.tension}% - 3px)`;
    const sz = $("sweetZone"); if (sz) sz.style.left = `${zoneC - zoneW / 2}%`;
    const rb = $("reelBar"); if (rb) rb.style.width = `${Math.min(100, st.reelProgress)}%`;
    const rw = $("reelWord");
    if (rw) rw.textContent = st.snap > 0.35 ? "⚠️ LINE STRAINING!" : st.slack > 0.35 ? "⚠️ TOO SLACK!" : inZone ? "✅ in the green!" : st.tension > zoneC ? "ease off…" : "reel harder…";
    if (st.reelProgress >= 100) landFish();
    else if (st.snap >= 1) escape("💥 The line snapped!");
    else if (st.slack >= 1) escape("🌀 It shook the hook loose…");
  }
  drawScene(ctx, st, now / 1000);
  requestAnimationFrame(frame);
}

// ---- screenshot presets (?shot=cover|reel|log|legend) ----
const shot = params.get("shot");
if (shot === "reel") {
  st.water = 1; st.coins = 186; st.earned = 260; st.caught = 9; st.score = 840; st.castsLeft = 6;
  st.log = { "Pond Minnow": { count: 3, best: 0.4 }, "Sun Perch": { count: 2, best: 1.1 }, "Blush Koi": { count: 1, best: 2.2 }, "Amber Mullet": { count: 2, best: 1.7 }, "Copper Eel": { count: 1, best: 4.6 } };
  showIdle(); st.quality = 2; startReel();
  st.hookedFish = FISH.find(f => f.name === "Ember Salmon"); st.reelProgress = 12; st.tension = 54; st.holding = true;
  document.getElementById("tensionMarker").style.left = "calc(54% - 3px)"; document.getElementById("reelBar").style.width = "12%"; document.getElementById("reelWord").textContent = "✅ in the green!";
} else if (shot === "log") {
  st.water = 1; st.coins = 214; st.earned = 390; st.caught = 14; st.score = 1320; st.castsLeft = 4; st.day = 3;
  st.upgrades = { rod: 1, line: 1, lure: 0 };
  for (const n of ["Pond Minnow", "Sun Perch", "Willow Carp", "Blush Koi", "Mirror Pike", "Tide Sprat", "Amber Mullet", "Reed Bass", "Copper Eel"])
    st.log[n] = { count: 2, best: 2.4 };
  showIdle(); showLog("idle");
} else if (shot === "legend") {
  st.water = 2; st.weather = 3; st.coins = 640; st.earned = 980; st.caught = 31; st.score = 5210; st.day = 6; st.castsLeft = 3;
  st.lastCatch = { f: FISH[17], kg: 63.5, value: 1249, isNew: true };
  for (const f of FISH.slice(0, 15)) st.log[f.name] = { count: 2, best: 3.1 };
  st.won = true; showIdle(); showWin();
} else showCover();
requestAnimationFrame(frame);
