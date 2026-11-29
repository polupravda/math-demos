// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-focus-rays');
const TAU = Math.PI * 2, WORLD = 1000, CX = 500, CY = 510;
const cv = document.getElementById('fr-cv'), ctx = cv.getContext('2d'), stage = document.getElementById('fr-stage');
const $ = id => document.getElementById(id);
const view = { s: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };
let C = {};

const S = {
  rx: 230, ry: 330, n: 5, fan: 140, dir: 90, bounces: 6, speed: 1, s: 0, playing: true,
  src: { mode: 'F1', u: 0, v: 0 }, show: { full: true, axis: true, vec: false },
  paths: [], endS: 1, drag: null, flashes: [], lastM: 0, hold: 0, scrubbing: false
};

function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'ell', 'focus', 'rayA', 'rayB', 'msg']) C[k] = cs.getPropertyValue('--' + k).trim();
  C.A = hexRgb(C.rayA); C.B = hexRgb(C.rayB); computePaths();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- geometry ---------- */
function geom() {
  const vert = S.ry > S.rx, a = Math.max(S.rx, S.ry), b = Math.min(S.rx, S.ry), c = Math.sqrt(Math.max(0, a * a - b * b));
  return { vert, a, b, c,
    F1: vert ? { x: CX, y: CY + c } : { x: CX - c, y: CY },
    F2: vert ? { x: CX, y: CY - c } : { x: CX + c, y: CY } };
}
function srcPos(g) {
  if (S.src.mode === 'F1') return g.F1;
  if (S.src.mode === 'F2') return g.F2;
  return { x: CX + S.src.u * S.rx, y: CY + S.src.v * S.ry };
}
function rayAngle(i) {
  if (S.n === 1) return S.dir;
  if (S.fan >= 359.5) return S.dir + 360 * i / S.n;
  return S.dir - S.fan / 2 + S.fan * i / (S.n - 1);
}
function rayColor(i) {
  const u = S.n === 1 ? 0.5 : i / (S.n - 1), m = k => Math.round(C.A[k] + (C.B[k] - C.A[k]) * u);
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}
function computePaths() {
  if (!C.A) return;
  const g = geom(), p0 = srcPos(g), rx2 = S.rx * S.rx, ry2 = S.ry * S.ry;
  S.paths = []; let endS = Infinity;
  for (let i = 0; i < S.n; i++) {
    const th = rayAngle(i) * Math.PI / 180;
    let px = p0.x - CX, py = p0.y - CY, dx = Math.cos(th), dy = Math.sin(th), onWall = false;
    const pts = [{ x: p0.x, y: p0.y }], cum = [0];
    for (let b = 0; b <= S.bounces; b++) {
      const A = dx * dx / rx2 + dy * dy / ry2, B = 2 * (px * dx / rx2 + py * dy / ry2), Cc = px * px / rx2 + py * py / ry2 - 1;
      let t = onWall ? -B / A : (-B + Math.sqrt(Math.max(0, B * B - 4 * A * Cc))) / (2 * A);
      if (!(t > 1e-9)) t = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * Cc))) / (2 * A);
      px += t * dx; py += t * dy;
      const k = 1 / Math.sqrt(px * px / rx2 + py * py / ry2); px *= k; py *= k;
      pts.push({ x: CX + px, y: CY + py }); cum.push(cum[cum.length - 1] + t);
      let nx = px / rx2, ny = py / ry2; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const dn = dx * nx + dy * ny; dx -= 2 * dn * nx; dy -= 2 * dn * ny; onWall = true;
    }
    S.paths.push({ pts, cum, color: rayColor(i), ang: th });
    endS = Math.min(endS, cum[cum.length - 1]);
  }
  S.endS = endS;
  if (S.s > endS) S.s = endS;
  S.lastM = Math.floor(S.s / (2 * g.a));
  syncUI();
}
function posAt(p, s) {
  const { pts, cum } = p; let k = 0;
  while (k < cum.length - 2 && cum[k + 1] < s) k++;
  const u = Math.max(0, Math.min(1, (s - cum[k]) / ((cum[k + 1] - cum[k]) || 1)));
  return { x: pts[k].x + (pts[k + 1].x - pts[k].x) * u, y: pts[k].y + (pts[k + 1].y - pts[k].y) * u, k };
}
const atFocus = () => S.src.mode === 'F1' || S.src.mode === 'F2';

/* ---------- view ---------- */
function resize() {
  const r = stage.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
  view.s = Math.min(view.w, view.h) / WORLD;
  view.ox = (view.w - WORLD * view.s) / 2; view.oy = (view.h - WORLD * view.s) / 2;
}
new ResizeObserver(resize).observe(stage);

/* ---------- drawing ---------- */
function knobPos(src) { const th = S.dir * Math.PI / 180, L = 78; return { x: src.x + L * Math.cos(th), y: src.y + L * Math.sin(th) }; }
function draw() {
  const { dpr, s, ox, oy, w, h } = view; if (!w) return;
  const px = 1 / s, g = geom(), src = srcPos(g);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  if (S.show.axis) {
    ctx.strokeStyle = C.focus; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5 * px; ctx.beginPath();
    if (g.vert) { ctx.moveTo(CX, CY - S.ry); ctx.lineTo(CX, CY + S.ry); } else { ctx.moveTo(CX - S.rx, CY); ctx.lineTo(CX + S.rx, CY); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = C.ell; ctx.lineWidth = 3.2 * px;
  ctx.beginPath(); ctx.ellipse(CX, CY, S.rx, S.ry, 0, 0, TAU); ctx.stroke();

  const trail = 0.3 * 2 * g.a;
  for (const p of S.paths) {
    const end = posAt(p, S.s);
    ctx.strokeStyle = p.color; ctx.lineWidth = (S.show.full ? 1.6 : 2.4) * px; ctx.globalAlpha = S.show.full ? Math.max(0.35, 0.85 - S.n * 0.008) : 0.9;
    ctx.beginPath();
    if (S.show.full) {
      ctx.moveTo(p.pts[0].x, p.pts[0].y);
      for (let k = 1; k <= end.k; k++) ctx.lineTo(p.pts[k].x, p.pts[k].y);
    } else {
      const st = posAt(p, Math.max(0, S.s - trail)); ctx.moveTo(st.x, st.y);
      for (let k = st.k + 1; k <= end.k; k++) ctx.lineTo(p.pts[k].x, p.pts[k].y);
    }
    ctx.lineTo(end.x, end.y); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (S.show.vec) {
    for (const p of S.paths) {
      const L = 46, ex = src.x + L * Math.cos(p.ang), ey = src.y + L * Math.sin(p.ang);
      ctx.strokeStyle = p.color; ctx.lineWidth = 1.6 * px; ctx.beginPath(); ctx.moveTo(src.x, src.y); ctx.lineTo(ex, ey); ctx.stroke();
      const hl = 7 * px; ctx.beginPath(); ctx.moveTo(ex, ey);
      ctx.lineTo(ex - hl * Math.cos(p.ang - 0.45), ey - hl * Math.sin(p.ang - 0.45));
      ctx.moveTo(ex, ey); ctx.lineTo(ex - hl * Math.cos(p.ang + 0.45), ey - hl * Math.sin(p.ang + 0.45)); ctx.stroke();
    }
  }

  // flashes
  const now = performance.now();
  S.flashes = S.flashes.filter(f => now - f.t < 700);
  for (const f of S.flashes) {
    const u = (now - f.t) / 700;
    ctx.strokeStyle = C.focus; ctx.globalAlpha = 1 - u; ctx.lineWidth = 2.5 * px;
    ctx.beginPath(); ctx.arc(f.x, f.y, (8 + 34 * u) * px, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }

  // foci
  ctx.font = `italic ${20}px "STIX Two Text", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const [F, lab] of [[g.F1, '1'], [g.F2, '2']]) {
    ctx.strokeStyle = C.focus; ctx.lineWidth = 2.4 * px; ctx.beginPath(); ctx.arc(F.x, F.y, 7 * px, 0, TAU); ctx.stroke();
    if (g.c > 18 || lab === '1') {
      ctx.fillStyle = C.focus; const ly = F.y + 12 * px, lx = F.x + (g.vert ? 16 * px : 0), lyy = g.vert ? F.y - 10 * px : ly;
      ctx.fillText('F', lx - 3, lyy); ctx.font = `italic ${13}px "STIX Two Text", serif`; ctx.fillText(g.c > 18 ? lab : '1,2', lx + 8 + (g.c > 18 ? 0 : 5), lyy + 10);
      ctx.font = `italic ${20}px "STIX Two Text", serif`;
    }
  }

  // ray tips
  for (const p of S.paths) { const e = posAt(p, S.s); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(e.x, e.y, 4.2 * px, 0, TAU); ctx.fill(); }

  // vertex handles
  ctx.fillStyle = C.bg; ctx.strokeStyle = C.ell; ctx.lineWidth = 2 * px;
  for (const v of [{ x: CX + S.rx, y: CY }, { x: CX, y: CY - S.ry }]) { const r = 6 * px; ctx.fillRect(v.x - r, v.y - r, 2 * r, 2 * r); ctx.strokeRect(v.x - r, v.y - r, 2 * r, 2 * r); }

  // aim knob and source
  const kp = knobPos(src);
  ctx.strokeStyle = C.ink; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.2 * px; ctx.setLineDash([4 * px, 4 * px]);
  ctx.beginPath(); ctx.moveTo(src.x, src.y); ctx.lineTo(kp.x, kp.y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  ctx.fillStyle = C.bg; ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * px; ctx.beginPath(); ctx.arc(kp.x, kp.y, 6.5 * px, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(src.x, src.y, 4.5 * px, 0, TAU); ctx.fill();

  // labels
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.focus; ctx.font = '400 40px "STIX Two Text", serif';
  ctx.fillText(`N = ${S.n}`, CX, Math.max(48, CY - S.ry - 26));
  ctx.fillStyle = C.msg; ctx.font = '400 26px "STIX Two Text", serif';
  const other = S.src.mode === 'F1' ? 'F₂' : 'F₁', self = S.src.mode === 'F1' ? 'F₁' : 'F₂';
  const msg = !atFocus() ? 'Off a focus, the rays scatter and never regroup'
    : g.c < 0.5 ? 'A circle: every ray returns to the centre together'
    : `They all meet at ${other}, then back at ${self}`;
  ctx.fillText(msg, CX, Math.min(985, CY + S.ry + 50));
}

/* ---------- readouts ---------- */
function syncUI() {
  const g = geom();
  $('fr-nOut').textContent = S.n; $('fr-tCount').textContent = `${S.n} ray${S.n > 1 ? 's' : ''}`;
  $('fr-nRange').value = S.n; $('fr-nDown').disabled = $('fr-tDown').disabled = S.n <= 1; $('fr-nUp').disabled = $('fr-tUp').disabled = S.n >= 60;
  $('fr-fan').value = S.fan; $('fr-fanOut').textContent = Math.round(S.fan) + '°';
  $('fr-dir').value = Math.round(((S.dir % 360) + 360) % 360); $('fr-dirOut').textContent = $('fr-dir').value + '°';
  $('fr-bounces').value = S.bounces; $('fr-bOut').textContent = S.bounces;
  $('fr-rx').value = Math.round(S.rx); $('fr-rxOut').textContent = Math.round(S.rx);
  $('fr-ry').value = Math.round(S.ry); $('fr-ryOut').textContent = Math.round(S.ry);
  $('fr-aOut').textContent = g.a.toFixed(0); $('fr-cOut').textContent = g.c.toFixed(0); $('fr-eOut').textContent = (g.c / g.a).toFixed(3);
  for (const [id, m] of [['fr-atF1', 'F1'], ['fr-atF2', 'F2']]) $(id).classList.toggle('on', S.src.mode === m);
  $('fr-atC').classList.toggle('on', S.src.mode === 'free' && Math.abs(S.src.u) < 1e-6 && Math.abs(S.src.v) < 1e-6);
}
function liveReadouts() {
  const g = geom();
  $('fr-tOut').textContent = (S.s / (2 * g.a)).toFixed(2) + ' × 2a';
  if (!S.scrubbing) $('fr-time').value = Math.round(1000 * S.s / (S.endS || 1));
  let mx = 0, my = 0; const tips = S.paths.map(p => posAt(p, S.s));
  tips.forEach(t => { mx += t.x; my += t.y; }); mx /= tips.length || 1; my /= tips.length || 1;
  let sp = 0; tips.forEach(t => { sp = Math.max(sp, Math.hypot(t.x - mx, t.y - my)); });
  $('fr-spreadOut').textContent = S.n < 2 ? '–' : (100 * sp / g.a).toFixed(1) + '% of a';
}

/* ---------- interaction ---------- */
function toWorld(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - view.ox) / view.s, y: (e.clientY - r.top - view.oy) / view.s }; }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function hit(p) {
  const px = 1 / view.s, g = geom(), src = srcPos(g);
  if (dist(p, knobPos(src)) < 14 * px) return { type: 'knob' };
  if (dist(p, src) < 13 * px) return { type: 'src' };
  if (dist(p, { x: CX + S.rx, y: CY }) < 13 * px) return { type: 'vx' };
  if (dist(p, { x: CX, y: CY - S.ry }) < 13 * px) return { type: 'vy' };
  if (dist(p, g.F2) < 13 * px) return { type: 'focus' };
  if (dist(p, g.F1) < 13 * px) return { type: 'focus' };
  return null;
}
cv.addEventListener('pointerdown', e => {
  const h = hit(toWorld(e)); if (!h) return;
  cv.setPointerCapture(e.pointerId); S.drag = h; cv.style.cursor = 'grabbing';
});
cv.addEventListener('pointermove', e => {
  const p = toWorld(e), d = S.drag;
  if (!d) { cv.style.cursor = hit(p) ? 'grab' : 'default'; return; }
  const g = geom();
  if (d.type === 'knob') { const src = srcPos(g); S.dir = Math.atan2(p.y - src.y, p.x - src.x) * 180 / Math.PI; }
  else if (d.type === 'src') {
    const snap = 16 / view.s;
    if (dist(p, g.F1) < snap) S.src.mode = 'F1';
    else if (dist(p, g.F2) < snap) S.src.mode = 'F2';
    else {
      let u = (p.x - CX) / S.rx, v = (p.y - CY) / S.ry; const r = Math.hypot(u, v);
      if (r > 0.95) { u *= 0.95 / r; v *= 0.95 / r; }
      S.src = { mode: 'free', u, v };
    }
  }
  else if (d.type === 'vx') S.rx = Math.max(60, Math.min(440, Math.abs(p.x - CX)));
  else if (d.type === 'vy') S.ry = Math.max(60, Math.min(440, Math.abs(p.y - CY)));
  else if (d.type === 'focus') {
    const c = Math.min(Math.sqrt(g.a * g.a - 60 * 60), g.vert ? Math.abs(p.y - CY) : Math.abs(p.x - CX));
    const b = Math.sqrt(g.a * g.a - c * c);
    if (g.vert) S.rx = b; else S.ry = b;
  }
  computePaths();
});
function endDrag() { S.drag = null; cv.style.cursor = 'default'; }
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

/* ---------- controls ---------- */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.3v11.4a.8.8 0 0 0 1.2.7l8.8-5.7a.8.8 0 0 0 0-1.4L5.2 1.6A.8.8 0 0 0 4 2.3z"/></svg>';
function syncPlay() { const b = $('fr-play'); b.innerHTML = S.playing ? ICON_PAUSE : ICON_PLAY; b.setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }
$('fr-play').onclick = () => { S.playing = !S.playing; syncPlay(); };
function restart() { S.s = 0; S.lastM = 0; S.hold = 0; S.flashes = []; }
$('fr-restart').onclick = restart;
function setN(n) { S.n = Math.max(1, Math.min(60, Math.round(n))); computePaths(); }
$('fr-nRange').oninput = e => setN(+e.target.value);
$('fr-nDown').onclick = $('fr-tDown').onclick = () => setN(S.n - 1);
$('fr-nUp').onclick = $('fr-tUp').onclick = () => setN(S.n + 1);
$('fr-fan').oninput = e => { S.fan = +e.target.value; computePaths(); };
$('fr-dir').oninput = e => { S.dir = +e.target.value; computePaths(); };
$('fr-allDir').onclick = () => { S.fan = 360; computePaths(); };
$('fr-randDir').onclick = () => { S.dir = Math.random() * 360; S.fan = 20 + Math.random() * 200; computePaths(); };
$('fr-bounces').oninput = e => { S.bounces = +e.target.value; computePaths(); };
$('fr-speed').oninput = e => { S.speed = +e.target.value; $('fr-spOut').textContent = S.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
const tEl = $('fr-time');
tEl.addEventListener('pointerdown', () => { S.scrubbing = true; S.playing = false; syncPlay(); });
tEl.addEventListener('pointerup', () => { S.scrubbing = false; });
tEl.oninput = e => { S.s = S.endS * (+e.target.value) / 1000; S.lastM = Math.floor(S.s / (2 * geom().a)); S.hold = 0; };
$('fr-rx').oninput = e => { S.rx = +e.target.value; computePaths(); };
$('fr-ry').oninput = e => { S.ry = +e.target.value; computePaths(); };
$('fr-circle').onclick = () => { const r = Math.round((S.rx + S.ry) / 2); S.rx = S.ry = r; computePaths(); };
$('fr-atF1').onclick = () => { S.src.mode = 'F1'; restart(); computePaths(); };
$('fr-atF2').onclick = () => { S.src.mode = 'F2'; restart(); computePaths(); };
$('fr-atC').onclick = () => { S.src = { mode: 'free', u: 0, v: 0 }; restart(); computePaths(); };
$('fr-cFull').onchange = e => S.show.full = e.target.checked;
$('fr-cAxis').onchange = e => S.show.axis = e.target.checked;
$('fr-cVec').onchange = e => S.show.vec = e.target.checked;
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); S.playing = !S.playing; syncPlay(); }
});

/* ---------- loop ---------- */
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.speed = 0.4; $('fr-speed').value = 0.4; $('fr-spOut').textContent = '0.4×'; }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  const g = geom();
  if (S.playing && !S.drag) {
    if (S.s >= S.endS) { S.hold += dt; if (S.hold > 1.4) restart(); }
    else {
      S.s = Math.min(S.endS, S.s + dt * S.speed * (2 * g.a) / 2.6);
      const m = Math.floor(S.s / (2 * g.a) + 1e-9);
      if (m > S.lastM) {
        if (atFocus() && S.n > 0) {
          const home = S.src.mode === 'F1' ? g.F1 : g.F2, away = S.src.mode === 'F1' ? g.F2 : g.F1;
          const f = m % 2 ? away : home; S.flashes.push({ x: f.x, y: f.y, t: now });
        }
        S.lastM = m;
      }
    }
  }
  draw(); liveReadouts(); requestAnimationFrame(frame);
}
readColors(); resize(); syncPlay(); syncUI();
requestAnimationFrame(frame);
}
