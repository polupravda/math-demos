// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-linear-maps');
const $ = id => document.getElementById(id);
const cv = document.getElementById('lm-cv'), ctx = cv.getContext('2d'), stage = document.getElementById('lm-stage');
const view = { dpr: 1, w: 0, h: 0, zoom: 1, panX: 0, panY: 0 };
let C = {};
const S = { M: [1, 1, 1, 2], n: 1, D: [1, 0, 0, 1], anim: null, drag: null, show: { grid: true, eig: true, sq: true, F: true } };

function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'line', 'ihat', 'jhat', 'accent', 'pos', 'neg', 'grid', 'eig']) C[k] = cs.getPropertyValue('--' + k).trim();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

const mul = (P, Q) => [P[0] * Q[0] + P[1] * Q[2], P[0] * Q[1] + P[1] * Q[3], P[2] * Q[0] + P[3] * Q[2], P[2] * Q[1] + P[3] * Q[3]];
function power(M, n) { let R = [1, 0, 0, 1]; for (let i = 0; i < n; i++) R = mul(R, M); return R; }
const target = () => power(S.M, S.n);
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
function animateTo(T, dur, from) { S.anim = { from: from || S.D.slice(), to: T, t0: performance.now(), dur }; }
function eig(T) {
  const [a, b, c, d] = T, tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
  if (disc < -1e-10) return { complex: true, re: tr / 2, im: Math.sqrt(-disc) / 2, tr, det };
  const s = Math.sqrt(Math.max(0, disc)), ls = [(tr + s) / 2, (tr - s) / 2];
  const vec = l => Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : (Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1]);
  const scalar = Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9 && Math.abs(a - d) < 1e-9;
  return { complex: false, ls, vs: ls.map(vec), scalar, tr, det };
}
const fmt = v => { const r = Math.round(v * 1000) / 1000; return (Object.is(r, -0) ? 0 : r).toString(); };

/* ---------- view ---------- */
function resize() {
  const r = stage.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
}
new ResizeObserver(resize).observe(stage);
const unit = () => Math.min(view.w, view.h - 60) / 11 * view.zoom;
const ox = () => view.w / 2 + view.panX, oy = () => 30 + view.h / 2 + view.panY;
const SX = x => ox() + x * unit(), SY = y => oy() - y * unit();
const WX = sx => (sx - ox()) / unit(), WY = sy => (oy() - sy) / unit();

/* ---------- drawing ---------- */
function arrow(x0, y0, x1, y1, col, lw) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1) return;
  const ux = dx / L, uy = dy / L, hl = Math.min(14, L * 0.4);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * hl * 0.8, y1 - uy * hl * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * hl - uy * hl * 0.45, y1 - uy * hl + ux * hl * 0.45);
  ctx.lineTo(x1 - ux * hl + uy * hl * 0.45, y1 - uy * hl - ux * hl * 0.45); ctx.closePath(); ctx.fill();
}
function draw() {
  const { dpr, w, h } = view; if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const D = S.D, ap = (x, y) => [SX(D[0] * x + D[1] * y), SY(D[2] * x + D[3] * y)], R = 30;
  const line = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };

  if (S.show.grid) {
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (let k = -R; k <= R; k++) { line([SX(k), SY(-R)], [SX(k), SY(R)]); line([SX(-R), SY(k)], [SX(R), SY(k)]); }
    ctx.stroke();
  }
  ctx.strokeStyle = C.accent; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath();
  for (let k = -R; k <= R; k++) { if (!k) continue; line(ap(k, -R), ap(k, R)); line(ap(-R, k), ap(R, k)); }
  ctx.stroke(); ctx.globalAlpha = 0.95; ctx.lineWidth = 2; ctx.beginPath();
  line(ap(0, -R), ap(0, R)); line(ap(-R, 0), ap(R, 0)); ctx.stroke(); ctx.globalAlpha = 1;

  const det = D[0] * D[3] - D[1] * D[2];
  if (S.show.sq) {
    const q = [ap(0, 0), ap(1, 0), ap(1, 1), ap(0, 1)];
    ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = det >= 0 ? C.pos : C.neg; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = det >= 0 ? C.pos : C.neg; ctx.lineWidth = 1.5; ctx.stroke();
    const c = ap(0.5, 0.5);
    ctx.fillStyle = C.ink; ctx.font = '500 13px "Instrument Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`area × ${Math.abs(det).toFixed(2)}${det < -1e-9 ? ', flipped' : ''}`, c[0], c[1]);
  }
  if (S.show.F) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath();
    line(ap(1.4, 0.25), ap(1.4, 1.75)); line(ap(1.4, 1.75), ap(2.25, 1.75)); line(ap(1.4, 1.05), ap(2, 1.05)); ctx.stroke();
  }
  const e = eig(target());
  if (S.show.eig && !e.complex) {
    const seen = [];
    e.vs.forEach((v, i) => {
      const L = Math.hypot(v[0], v[1]); if (L < 1e-12) return;
      const ux = v[0] / L, uy = v[1] / L;
      if (seen.some(s => Math.abs(s[0] * uy - s[1] * ux) < 1e-6)) return; seen.push([ux, uy]);
      ctx.strokeStyle = C.eig; ctx.lineWidth = 2; ctx.setLineDash([8, 7]); ctx.beginPath();
      ctx.moveTo(SX(-40 * ux), SY(-40 * uy)); ctx.lineTo(SX(40 * ux), SY(40 * uy)); ctx.stroke(); ctx.setLineDash([]);
      const lx = SX(3.6 * ux), ly = SY(3.6 * uy);
      ctx.fillStyle = C.eig; ctx.font = 'italic 16px "STIX Two Text", serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText(`λ = ${e.ls[i].toFixed(3)}`, lx + 8, ly - 4);
    });
  }
  const o = ap(0, 0), ip = ap(1, 0), jp = ap(0, 1);
  arrow(o[0], o[1], ip[0], ip[1], C.ihat, 3.5); arrow(o[0], o[1], jp[0], jp[1], C.jhat, 3.5);
  for (const [p, col] of [[ip, C.ihat], [jp, C.jhat]]) { ctx.fillStyle = C.bg; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); }
  ctx.font = 'italic 18px "STIX Two Text", serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = C.ihat; ctx.fillText('î', ip[0] + 11, ip[1] + 12); ctx.fillStyle = C.jhat; ctx.fillText('ĵ', jp[0] + 11, jp[1] - 10);
}

/* ---------- readouts ---------- */
function syncInputs() { ['lm-ma', 'lm-mb', 'lm-mc', 'lm-md'].forEach((id, i) => { if (document.activeElement !== $(id)) $(id).value = fmt(S.M[i]); }); }
function updateInfo() {
  const T = target(), e = eig(T), det = e.det;
  $('lm-powOut').innerHTML = S.n === 1 ? 'M' : `M<sup>${S.n}</sup>`;
  $('lm-powDown').disabled = S.n <= 1; $('lm-powUp').disabled = S.n >= 12;
  $('lm-detOut').textContent = fmt(det); $('lm-trOut').textContent = fmt(e.tr);
  if (e.complex) { $('lm-eig1Out').textContent = `${fmt(e.re)} + ${fmt(e.im)}i`; $('lm-eig2Out').textContent = `${fmt(e.re)} − ${fmt(e.im)}i`; }
  else { $('lm-eig1Out').textContent = fmt(e.ls[0]); $('lm-eig2Out').textContent = fmt(e.ls[1]); }
  const what = S.n === 1 ? 'This matrix' : `Applying it ${S.n} times`;
  let s;
  if (Math.abs(det) < 1e-9) s = `${what} squashes the whole plane onto a line. Area becomes zero, so the move can’t be undone.`;
  else if (e.complex) {
    const ang = Math.atan2(e.im, e.re) * 180 / Math.PI, r = Math.hypot(e.re, e.im);
    s = `${what} has no direction that stays put: it turns the plane. In suitable coordinates that is a rotation by ${Math.abs(ang).toFixed(1)}° combined with scaling by ${r.toFixed(3)}${r < 0.999 ? ', so points spiral inwards' : r > 1.001 ? ', so points spiral outwards' : ''}.`;
  } else if (e.scalar) s = `${what} scales every direction by the same factor, ${fmt(e.ls[0])}.`;
  else {
    const [l1, l2] = e.ls;
    s = `${what} keeps two directions fixed and only stretches along them: by ${fmt(l1)} and by ${fmt(l2)}.`;
    if (Math.abs(l1) > 1.001 && Math.abs(l2) < 0.999) s += ' One direction grows while the other shrinks, so shapes get pulled into long thin slivers.';
  }
  if (det < -1e-9) s += ' The negative determinant means the plane is flipped over, like a mirror.';
  $('lm-story').textContent = s;
}
function setM(M, opts = {}) {
  S.M = M.map(v => (isFinite(v) ? v : 0)); if (opts.n) S.n = opts.n;
  syncInputs(); updateInfo();
  if (opts.immediate) { S.anim = null; S.D = target(); }
  else animateTo(target(), opts.dur || 0.4, opts.from);
}

/* ---------- interaction ---------- */
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => {
  const p = pt(e), D = S.D;
  const ip = [SX(D[0]), SY(D[2])], jp = [SX(D[1]), SY(D[3])];
  cv.setPointerCapture(e.pointerId);
  if (Math.hypot(p.x - ip[0], p.y - ip[1]) < 14) S.drag = { type: 'i' };
  else if (Math.hypot(p.x - jp[0], p.y - jp[1]) < 14) S.drag = { type: 'j' };
  else S.drag = { type: 'pan', x: p.x, y: p.y, px: view.panX, py: view.panY };
  cv.style.cursor = 'grabbing';
});
const snap = v => { const r = Math.round(v); return Math.abs(v - r) < 0.12 ? r : Math.round(v * 20) / 20; };
cv.addEventListener('pointermove', e => {
  const p = pt(e), d = S.drag;
  if (!d) {
    const D = S.D, near = [[SX(D[0]), SY(D[2])], [SX(D[1]), SY(D[3])]].some(q => Math.hypot(p.x - q[0], p.y - q[1]) < 14);
    cv.style.cursor = near ? 'grab' : 'move'; return;
  }
  if (d.type === 'pan') { view.panX = d.px + p.x - d.x; view.panY = d.py + p.y - d.y; return; }
  const x = snap(WX(p.x)), y = snap(WY(p.y)), M = S.n === 1 ? S.M.slice() : S.D.slice();
  if (d.type === 'i') { M[0] = x; M[2] = y; } else { M[1] = x; M[3] = y; }
  setM(M, { n: 1, immediate: true });
});
function endDrag() { S.drag = null; cv.style.cursor = 'default'; }
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('wheel', e => {
  e.preventDefault(); const p = pt(e), wx = WX(p.x), wy = WY(p.y);
  view.zoom = Math.max(0.15, Math.min(8, view.zoom * Math.exp(-e.deltaY * 0.0015)));
  view.panX += p.x - SX(wx); view.panY += p.y - SY(wy);
}, { passive: false });

$('lm-animBtn').onclick = () => animateTo(target(), 1.8, [1, 0, 0, 1]);
$('lm-powUp').onclick = () => { if (S.n < 12) { S.n++; updateInfo(); animateTo(target(), 0.7); } };
$('lm-powDown').onclick = () => { if (S.n > 1) { S.n--; updateInfo(); animateTo(target(), 0.7); } };
$('lm-viewBtn').onclick = () => { view.zoom = 1; view.panX = 0; view.panY = 0; };
['lm-ma', 'lm-mb', 'lm-mc', 'lm-md'].forEach((id, i) => $(id).addEventListener('input', e => {
  const v = parseFloat(e.target.value); if (!isFinite(v)) return;
  const M = S.M.slice(); M[i] = v; setM(M, { dur: 0.35 });
}));
document.querySelectorAll('#lm-presets .btn').forEach(b => b.onclick = () => {
  setM(b.dataset.m.split(',').map(Number), { n: 1, dur: 1.4, from: [1, 0, 0, 1] });
});
$('lm-cGrid').onchange = e => S.show.grid = e.target.checked;
$('lm-cEig').onchange = e => S.show.eig = e.target.checked;
$('lm-cSq').onchange = e => S.show.sq = e.target.checked;
$('lm-cF').onchange = e => S.show.F = e.target.checked;
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if (e.target.tagName === 'INPUT' && e.target.type === 'number') return;
  if (e.key === '+' || e.key === '=') $('lm-powUp').click();
  else if (e.key === '-') $('lm-powDown').click();
  else if (e.key === 'a' || e.key === 'A') $('lm-animBtn').click();
});

/* ---------- loop ---------- */
let last = performance.now();
function frame(now) {
  last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.anim) {
    const a = S.anim, t = Math.min(1, (now - a.t0) / 1000 / a.dur), u = ease(t);
    S.D = a.from.map((v, i) => v + (a.to[i] - v) * u);
    if (t >= 1) S.anim = null;
  }
  draw(); requestAnimationFrame(frame);
}
readColors(); resize(); syncInputs(); updateInfo();
animateTo(target(), 1.8, [1, 0, 0, 1]);
requestAnimationFrame(frame);
}
