// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-pendulums');
const $ = id => document.getElementById(id);
const cv = document.getElementById('dp-cv'), ctx = cv.getContext('2d'), stage = document.getElementById('dp-stage');
const view = { dpr: 1, w: 0, h: 0 };
let C = {};
const G = 9.81, TR = 240;
const S = { N: 12, eps: 1e-4, b1: 2.2, b2: 2.6, P: [], t: 0, playing: true, speed: 1, trails: true, arms: true,
  drag: null, wasPlaying: true, split: null, E0: 0, spread: 0 };

function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'line', 'pa', 'pb']) C[k] = cs.getPropertyValue('--' + k).trim();
  C.A = hexRgb(C.pa); C.B = hexRgb(C.pb);
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function colorOf(i) { const u = S.N === 1 ? 0 : i / (S.N - 1), m = k => Math.round(C.A[k] + (C.B[k] - C.A[k]) * u); return `rgb(${m(0)},${m(1)},${m(2)})`; }

/* ---------- physics: equal masses and arm lengths ---------- */
function deriv(a, b, wa, wb) {
  const d = a - b, den = 3 - Math.cos(2 * d);
  const aa = (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (wb * wb + wa * wa * Math.cos(d))) / den;
  const bb = (2 * Math.sin(d) * (2 * wa * wa + 2 * G * Math.cos(a) + wb * wb * Math.cos(d))) / den;
  return [wa, wb, aa, bb];
}
function rk4(p, h) {
  const k1 = deriv(p.a, p.b, p.wa, p.wb);
  const k2 = deriv(p.a + h / 2 * k1[0], p.b + h / 2 * k1[1], p.wa + h / 2 * k1[2], p.wb + h / 2 * k1[3]);
  const k3 = deriv(p.a + h / 2 * k2[0], p.b + h / 2 * k2[1], p.wa + h / 2 * k2[2], p.wb + h / 2 * k2[3]);
  const k4 = deriv(p.a + h * k3[0], p.b + h * k3[1], p.wa + h * k3[2], p.wb + h * k3[3]);
  p.a += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); p.b += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  p.wa += h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); p.wb += h / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
}
const energy = p => 0.5 * p.wa * p.wa + 0.5 * (p.wa * p.wa + p.wb * p.wb + 2 * p.wa * p.wb * Math.cos(p.a - p.b)) - 2 * G * Math.cos(p.a) - G * Math.cos(p.b);
const bobs = p => { const x1 = Math.sin(p.a), y1 = Math.cos(p.a); return [x1, y1, x1 + Math.sin(p.b), y1 + Math.cos(p.b)]; };
function restart() {
  S.P = [];
  for (let i = 0; i < S.N; i++) S.P.push({ a: S.b1, b: S.b2 + i * S.eps, wa: 0, wb: 0, tr: new Float32Array(TR * 2), tn: 0, th: 0 });
  S.t = 0; S.split = null; S.E0 = energy(S.P[0]); S.spread = 0; updateUI();
}

/* ---------- view ---------- */
function resize() {
  const r = stage.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
}
new ResizeObserver(resize).observe(stage);
const geo = () => { const top = 64, L = Math.max(30, Math.min(view.w / 2 - 20, (view.h - top) / 2 - 16) / 2.08); return { px: view.w / 2, py: top + (view.h - top) / 2, L }; };

function draw() {
  const { dpr, w, h } = view; if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  const g = geo(), X = v => g.px + v * g.L, Y = v => g.py + v * g.L;
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([3, 6]);
  ctx.beginPath(); ctx.arc(g.px, g.py, 2 * g.L, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (S.trails) {
    S.P.forEach((p, i) => {
      if (p.tn < 2) return; ctx.strokeStyle = colorOf(i); ctx.globalAlpha = Math.max(0.18, 0.55 - S.N * 0.006); ctx.lineWidth = 1.4; ctx.beginPath();
      for (let k = 0; k < p.tn; k++) { const j = (p.th - p.tn + k + TR) % TR; const x = X(p.tr[2 * j]), y = Y(p.tr[2 * j + 1]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
  const armA = Math.max(0.22, 0.9 - S.N * 0.014);
  for (let i = S.P.length - 1; i >= 0; i--) {
    const p = S.P[i], [x1, y1, x2, y2] = bobs(p), col = colorOf(i);
    if (S.arms) { ctx.strokeStyle = col; ctx.globalAlpha = armA; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(g.px, g.py); ctx.lineTo(X(x1), Y(y1)); ctx.lineTo(X(x2), Y(y2)); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(X(x1), Y(y1), 4.5, 0, 2 * Math.PI); ctx.fill();
    ctx.beginPath(); ctx.arc(X(x2), Y(y2), 6.5, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(g.px, g.py, 5, 0, 2 * Math.PI); ctx.fill();
  if (S.P.length) {
    const [x1, y1, x2, y2] = bobs(S.P[0]);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6;
    for (const [x, y] of [[x1, y1], [x2, y2]]) { ctx.beginPath(); ctx.arc(X(x), Y(y), 11, 0, 2 * Math.PI); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = C.ink; ctx.font = 'italic 26px "STIX Two Text", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`t = ${S.t.toFixed(1)} s`, w / 2, h - 22);
}

/* ---------- readouts ---------- */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.3v11.4a.8.8 0 0 0 1.2.7l8.8-5.7a.8.8 0 0 0 0-1.4L5.2 1.6A.8.8 0 0 0 4 2.3z"/></svg>';
function syncPlay() { $('dp-play').innerHTML = S.playing ? ICON_PAUSE : ICON_PLAY; $('dp-play').setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }
const SUP = s => s.replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
function updateUI() {
  $('dp-nOut').textContent = S.N; $('dp-nIn').value = S.N; $('dp-nCount').textContent = `${S.N} pendulum${S.N > 1 ? 's' : ''}`;
  $('dp-nDown').disabled = $('dp-nMinus').disabled = S.N <= 1; $('dp-nUp').disabled = $('dp-nPlus').disabled = S.N >= 60;
  const ex = Math.log10(S.eps), [mm, ee] = S.eps.toExponential(1).split('e'); $('dp-epsOut').textContent = Number.isInteger(Math.round(ex * 1e9) / 1e9) ? `10${SUP(String(Math.round(ex)))} rad` : `${mm} × 10${SUP(String(+ee))} rad`;
}
function liveReadouts() {
  $('dp-tOut').textContent = S.t.toFixed(1) + ' s';
  $('dp-spreadOut').textContent = S.N < 2 ? '–' : (100 * S.spread / 4).toFixed(1) + '% of the reach';
  $('dp-splitOut').textContent = S.N < 2 ? '–' : S.split != null ? S.split.toFixed(1) + ' s' : 'not yet';
  const E = S.P.length ? energy(S.P[0]) : 0, ref = Math.abs(S.E0) + 3 * G;
  $('dp-eOut').textContent = (100 * Math.abs(E - S.E0) / ref).toFixed(4) + '%';
}

/* ---------- interaction ---------- */
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => {
  if (!S.P.length) return;
  const p = pt(e), g = geo(), [x1, y1, x2, y2] = bobs(S.P[0]);
  const d1 = Math.hypot(p.x - (g.px + x1 * g.L), p.y - (g.py + y1 * g.L)), d2 = Math.hypot(p.x - (g.px + x2 * g.L), p.y - (g.py + y2 * g.L));
  if (Math.min(d1, d2) > 18) return;
  S.drag = d2 < d1 ? 'lower' : 'upper'; S.wasPlaying = S.playing; S.playing = false; syncPlay();
  cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing';
  document.querySelectorAll('#dp-starts .btn').forEach(b => b.classList.remove('on'));
});
cv.addEventListener('pointermove', e => {
  const p = pt(e), g = geo();
  if (!S.drag) {
    if (!S.P.length) return; const [x1, y1, x2, y2] = bobs(S.P[0]);
    const near = [[x1, y1], [x2, y2]].some(([x, y]) => Math.hypot(p.x - (g.px + x * g.L), p.y - (g.py + y * g.L)) < 18);
    cv.style.cursor = near ? 'grab' : 'default'; return;
  }
  if (S.drag === 'upper') S.b1 = Math.atan2(p.x - g.px, p.y - g.py);
  else { const x1 = g.px + Math.sin(S.b1) * g.L, y1 = g.py + Math.cos(S.b1) * g.L; S.b2 = Math.atan2(p.x - x1, p.y - y1); }
  restart();
});
function endDrag() { if (!S.drag) return; S.drag = null; S.playing = S.wasPlaying; syncPlay(); cv.style.cursor = 'default'; }
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

function setN(n) { S.N = Math.max(1, Math.min(60, n)); restart(); }
$('dp-play').onclick = () => { S.playing = !S.playing; syncPlay(); };
$('dp-reset').onclick = () => restart();
$('dp-nDown').onclick = $('dp-nMinus').onclick = () => setN(S.N - 1);
$('dp-nUp').onclick = $('dp-nPlus').onclick = () => setN(S.N + 1);
$('dp-nIn').oninput = e => setN(+e.target.value);
$('dp-epsIn').oninput = e => { S.eps = Math.pow(10, +e.target.value); restart(); };
document.querySelectorAll('#dp-starts .btn').forEach(b => b.onclick = () => {
  S.b1 = +b.dataset.a; S.b2 = +b.dataset.b; document.querySelectorAll('#dp-starts .btn').forEach(x => x.classList.toggle('on', x === b)); restart();
});
$('dp-speed').oninput = e => { S.speed = +e.target.value; $('dp-spOut').textContent = S.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
$('dp-cTrails').onchange = e => S.trails = e.target.checked;
$('dp-cArms').onchange = e => S.arms = e.target.checked;
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); $('dp-play').click(); }
  else if (e.key === 'r' || e.key === 'R') restart();
});

/* ---------- loop ---------- */
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.speed = 0.4; $('dp-speed').value = 0.4; $('dp-spOut').textContent = '0.4×'; }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.playing && !S.drag) {
    const sim = dt * S.speed, steps = Math.max(1, Math.ceil(sim / 0.002)), hh = sim / steps;
    for (const p of S.P) for (let k = 0; k < steps; k++) rk4(p, hh);
    S.t += sim;
    let sp = 0; const ref = bobs(S.P[0]);
    for (const p of S.P) {
      const b = bobs(p); sp = Math.max(sp, Math.hypot(b[2] - ref[2], b[3] - ref[3]));
      p.tr[2 * p.th] = b[2]; p.tr[2 * p.th + 1] = b[3]; p.th = (p.th + 1) % TR; p.tn = Math.min(TR, p.tn + 1);
    }
    S.spread = sp; if (S.split == null && sp > 0.5) S.split = S.t;
  }
  draw(); liveReadouts(); requestAnimationFrame(frame);
}
readColors(); resize(); syncPlay(); restart();
requestAnimationFrame(frame);
}
