// Tiny WebAudio sfx, no assets.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; }
function tone(freq, dur, type = "sine", vol = 0.16, slide = 0, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* audio is optional */ }
}
export const sfx = {
  cast: () => tone(520, 0.28, "sine", 0.1, 640),
  splash: () => { tone(220, 0.2, "triangle", 0.14, -140); tone(340, 0.14, "sine", 0.08, -180, 0.05); },
  bite: () => { tone(880, 0.1, "square", 0.07); tone(1174, 0.14, "square", 0.07, 0, 0.1); },
  reel: () => tone(300 + Math.random() * 160, 0.06, "triangle", 0.05),
  snap: () => tone(700, 0.3, "sawtooth", 0.12, -560),
  catch: (rarity) => { const base = [523, 587, 659, 784, 1046][rarity] || 523;
    [0, 4, 7, 12].forEach((n, i) => tone(base * Math.pow(2, n / 12), 0.32, "triangle", 0.15, 0, i * 0.09)); },
  coin: () => { tone(1318, 0.09, "square", 0.06); tone(1760, 0.16, "square", 0.06, 0, 0.07); },
  click: () => tone(660, 0.06, "triangle", 0.08),
};
