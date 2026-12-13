// Canvas art for Duskline: layered sky, pier, angler, water, fish silhouettes.
import { WATERS } from "./data.js";

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function drawFishShape(ctx, x, y, s, hue, shape, flip = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.globalAlpha = alpha;
  ctx.fillStyle = hue; ctx.strokeStyle = "rgba(10,20,40,.35)"; ctx.lineWidth = 1.5 / s;
  ctx.beginPath();
  if (shape === 5) { // eel: S-curve body
    ctx.moveTo(-46, 0); ctx.bezierCurveTo(-20, -16, 6, 14, 34, -4); ctx.bezierCurveTo(44, -10, 50, -4, 48, 2);
    ctx.bezierCurveTo(20, 18, -14, 16, -46, 6); ctx.closePath();
  } else if (shape === 6) { // ray: wide diamond wings
    ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-20, -26, 34, -8); ctx.quadraticCurveTo(52, 0, 34, 8);
    ctx.quadraticCurveTo(-20, 26, -58, 0); ctx.closePath();
    ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-84, 10, -96, 26); ctx.lineWidth = 3 / s; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-20, -26, 34, -8); ctx.quadraticCurveTo(52, 0, 34, 8); ctx.quadraticCurveTo(-20, 26, -58, 0); ctx.closePath();
  } else {
    const long = shape === 3 ? 1.45 : 1, tall = shape === 1 ? 1.25 : 1;
    ctx.moveTo(-40 * long, 0);
    ctx.bezierCurveTo(-18 * long, -20 * tall, 22 * long, -18 * tall, 44 * long, 0);
    ctx.bezierCurveTo(22 * long, 18 * tall, -18 * long, 20 * tall, -40 * long, 0);
    ctx.closePath();
    ctx.moveTo(-38 * long, 0); ctx.lineTo(-62 * long, -20 * tall); ctx.lineTo(-56 * long, 0); ctx.lineTo(-62 * long, 20 * tall); ctx.closePath();
    if (shape === 4) { ctx.moveTo(-6, -16 * tall); ctx.lineTo(8, -34 * tall); ctx.lineTo(20, -14 * tall); ctx.closePath(); }
  }
  ctx.fill(); ctx.stroke();
  // gill + eye + fin shine
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2 / s;
  ctx.beginPath(); ctx.arc(24, 0, 13, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = "#10203a"; ctx.beginPath(); ctx.arc(34, -4, 3.4, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(35.2, -5.2, 1.2, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, st, t) {
  const W = 1280, H = 720, water = WATERS[st.water];
  const rnd = mulberry(1234 + st.water * 77);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, water.sky[0]); sky.addColorStop(0.62, water.sky[1]); sky.addColorStop(1, water.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 470);
  // stars at night / dusk
  if (st.water > 0) { ctx.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * 300, r = rnd() * 1.6 + 0.4; ctx.globalAlpha = 0.25 + rnd() * 0.7; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  // sun / moon with glow
  const sunX = st.water === 2 ? 1030 : 880, sunY = water.sunY;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, water.sun + "cc"); glow.addColorStop(1, water.sun + "00");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 280, sunY - 280, 560, 560);
  ctx.fillStyle = water.sun; ctx.beginPath(); ctx.arc(sunX, sunY, st.water === 2 ? 44 : 58, 0, 7); ctx.fill();
  if (st.water === 2) { ctx.fillStyle = "rgba(160,190,220,.5)"; for (const [dx, dy, r] of [[-14, -8, 9], [16, 12, 7], [6, -20, 5]]) { ctx.beginPath(); ctx.arc(sunX + dx, sunY + dy, r, 0, 7); ctx.fill(); } }
  // distant hills + treeline
  ctx.fillStyle = "rgba(24,38,72,.55)";
  ctx.beginPath(); ctx.moveTo(0, 452);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 452 - 46 - Math.sin(x * 0.006 + st.water) * 34 - rnd() * 18);
  ctx.lineTo(W, 470); ctx.lineTo(0, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(14,28,54,.8)";
  for (let i = 0; i < 46; i++) { const x = rnd() * W, h = 34 + rnd() * 54; ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x + 13, 470 - h); ctx.lineTo(x + 26, 470); ctx.closePath(); ctx.fill(); }
  // clouds
  ctx.fillStyle = "rgba(255,235,225,.34)";
  for (let i = 0; i < 7; i++) { const cx = ((rnd() * W + t * (4 + i)) % (W + 300)) - 150, cy = 52 + rnd() * 170, s = 0.55 + rnd() * 0.7; ctx.beginPath(); ctx.ellipse(cx, cy, 62 * s, 15 * s, 0, 0, 7); ctx.ellipse(cx + 40 * s, cy + 5, 44 * s, 12 * s, 0, 0, 7); ctx.ellipse(cx - 42 * s, cy + 6, 38 * s, 11 * s, 0, 0, 7); ctx.fill(); }
  // water
  const wg = ctx.createLinearGradient(0, 462, 0, H);
  wg.addColorStop(0, water.water[0]); wg.addColorStop(1, water.water[1]);
  ctx.fillStyle = wg; ctx.fillRect(0, 462, W, H - 462);
  // sun glitter path
  for (let i = 0; i < 130; i++) { const y = 470 + rnd() * 235, spread = 26 + (y - 462) * 0.55, x = sunX + (rnd() - 0.5) * 2 * spread + Math.sin(t * 2 + i) * 6;
    ctx.strokeStyle = water.sun; ctx.globalAlpha = 0.12 + rnd() * 0.4 * (1 - (y - 462) / 280); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 + rnd() * 30, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // wave lines
  ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 2;
  for (let r = 0; r < 9; r++) { const y = 486 + r * 27; ctx.beginPath();
    for (let x = 0; x <= W; x += 32) { const yy = y + Math.sin(x * 0.02 + t * 1.6 + r * 1.7) * 3; x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
  // ambient fish shadows + jumping fish (cover hero)
  for (let i = 0; i < 6; i++) { const fx = ((rnd() * W + t * (14 + i * 5) * (i % 2 ? 1 : -1)) % (W + 240) + W + 240) % (W + 240) - 120;
    drawFishShape(ctx, fx, 540 + rnd() * 130, 0.55 + rnd() * 0.5, "rgba(6,24,48,.5)", i % 4, i % 2 ? 1 : -1, 0.5); }
  const jumpPhase = (t * 0.14) % 1;
  if (st.phase === "cover" || ((st.phase === "idle") && jumpPhase < 0.42)) {
    const p = st.phase === "cover" ? 0.52 : jumpPhase / 0.42;
    const jx = 760 + p * 300, jy = 520 - Math.sin(p * Math.PI) * 215;
    ctx.save(); ctx.translate(jx, jy); ctx.rotate(-0.7 + p * 1.5); ctx.translate(-jx, -jy);
    drawFishShape(ctx, jx, jy, 1.9, st.water === 2 ? "#ffe9a8" : "#ffb36b", 4, 1, 0.96); ctx.restore();
    splash(ctx, 760, 528, t); splash(ctx, 1060, 528, t + 2);
  }
  // pier + angler (left)
  drawPier(ctx, st, t);
  // bobber + line + hooked fish
  if (st.bobber) {
    const [bx, by] = st.bobber, tip = rodTip(st, t);
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
    ctx.quadraticCurveTo((tip[0] + bx) / 2, Math.min(tip[1], by) + 46, bx, by); ctx.stroke();
    ctx.fillStyle = "#ff5252"; ctx.beginPath(); ctx.arc(bx, by, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(bx, by + 4, 20 + Math.sin(t * 3) * 5, 5, 0, 0, 7); ctx.stroke();
  }
  if (st.hookedFish) {
    const p = st.reelProgress / 100, fx = 1120 - p * 700, fy = 548 - Math.sin(t * 7) * 13 - p * 135;
    drawFishShape(ctx, fx, fy, 1.15 + st.hookedFish.rarity * 0.22, st.hookedFish.hue, st.hookedFish.shape, -1, 1);
    splash(ctx, fx, fy + 26, t * 2);
    const tip = rodTip(st, t);
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(fx - 40, fy); ctx.stroke();
  }
  // rain
  if (st.weather === 2) { ctx.strokeStyle = "rgba(200,230,255,.55)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) { const x = (rnd() * W + t * 260) % W, y = (rnd() * H + t * 620) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke(); } }
  // vignette
  const vg = ctx.createRadialGradient(640, 350, 380, 640, 350, 900);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(2,8,24,.42)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
export function splash(ctx, x, y, t) {
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) { const r = 14 + ((t * 26 + i * 17) % 52); ctx.globalAlpha = 1 - r / 70;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.26, 0, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,255,255,.9)";
  for (let i = 0; i < 9; i++) { const a = -0.4 - i * 0.28, d = 16 + ((t * 40 + i * 13) % 34);
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2.4, 0, 7); ctx.fill(); }
}
export function rodTip(st, t) {
  const bend = st.phase === "reel" ? 34 + st.tension * 0.35 : st.phase === "cast" ? -14 : 6;
  return [352 + Math.sin(t * 1.3) * 3, 268 + bend];
}
function drawPier(ctx, st, t) {
  // posts + planks
  ctx.fillStyle = "#4a3220";
  for (const x of [40, 170, 300, 410]) ctx.fillRect(x, 486, 20, 210);
  ctx.fillStyle = "#6b4a2c"; ctx.fillRect(0, 466, 486, 26);
  ctx.fillStyle = "#7d5836";
  for (let x = 4; x < 480; x += 52) ctx.fillRect(x, 468, 46, 9);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2; ctx.strokeRect(0, 466, 486, 26);
  // lantern post
  ctx.fillStyle = "#3a2a1a"; ctx.fillRect(64, 330, 9, 140);
  const lg = ctx.createRadialGradient(68, 322, 4, 68, 322, 120);
  lg.addColorStop(0, "rgba(255,214,120,.95)"); lg.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = lg; ctx.fillRect(-60, 200, 260, 250);
  ctx.fillStyle = "#ffd678"; ctx.beginPath(); ctx.arc(68, 322, 15, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffd678"; ctx.fillRect(52, 304, 32, 36); ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 3; ctx.strokeRect(50, 302, 36, 40); ctx.lineWidth = 1.6; for (const lx of [60, 68, 76]) { ctx.beginPath(); ctx.moveTo(lx, 304); ctx.lineTo(lx, 340); ctx.stroke(); }
  // bucket + crate
  ctx.fillStyle = "#8a5a34"; ctx.fillRect(120, 428, 54, 40);
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.strokeRect(120, 428, 54, 40);
  ctx.beginPath(); ctx.moveTo(120, 448); ctx.lineTo(174, 448); ctx.stroke();
  drawFishShape(ctx, 147, 424, 0.42, "#ffc46b", 1, 1, 1);
  // angler silhouette with hat
  const ax = 268, ay = 466, bob = Math.sin(t * 1.6) * 2;
  ctx.fillStyle = "#14263f";
  ctx.beginPath(); ctx.arc(ax, ay - 128 + bob, 21, 0, 7); ctx.fill(); // head
  ctx.fillRect(ax - 34, ay - 140 + bob, 72, 9); // hat brim
  ctx.beginPath(); ctx.arc(ax, ay - 138 + bob, 20, Math.PI, 0); ctx.fill(); // hat top
  ctx.fillStyle = "#1d3a5f";
  ctx.beginPath(); ctx.moveTo(ax - 24, ay); ctx.lineTo(ax - 18, ay - 106 + bob); ctx.lineTo(ax + 20, ay - 106 + bob); ctx.lineTo(ax + 28, ay); ctx.closePath(); ctx.fill(); // coat
  ctx.fillStyle = "#f2b880"; ctx.beginPath(); ctx.arc(ax + 7, ay - 124 + bob, 13, 0, 7); ctx.fill(); // face
  ctx.fillStyle = "#e8a33d"; ctx.fillRect(ax - 34, ay - 140 + bob, 72, 9); ctx.beginPath(); ctx.arc(ax, ay - 138 + bob, 20, Math.PI, 0); ctx.fill();
  // arm + rod
  const tip = rodTip(st, t);
  ctx.strokeStyle = "#1d3a5f"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax + 12, ay - 92 + bob); ctx.lineTo(ax + 58, ay - 70 + bob); ctx.stroke();
  ctx.strokeStyle = "#2c1c10"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(ax + 34, ay - 58 + bob);
  ctx.quadraticCurveTo(ax + 96, ay - 150, tip[0], tip[1]); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(ax + 40, ay - 66 + bob); ctx.quadraticCurveTo(ax + 98, ay - 152, tip[0], tip[1]); ctx.stroke();
}
