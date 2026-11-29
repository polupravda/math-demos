// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-logistic');
const $ = id => document.getElementById(id);
const cv = document.getElementById('lg-cv'), ctx = cv.getContext('2d'), stage = document.getElementById('lg-stage');
const view = { dpr: 1, w: 0, h: 0 };
let C = {};
const NMAX = 1500;
const S = { r: 3.2, x0: 0.2, delta: 1e-10, n: 0, A: [], B: [], playing: false, acc: 0, speed: 1,
  vr0: 2.5, vr1: 4, bifDirty: true, drag: null };
const bif = document.createElement('canvas'), bctx = bif.getContext('2d');

function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'line', 'ca', 'cb', 'accent']) C[k] = cs.getPropertyValue('--' + k).trim();
  S.bifDirty = true;
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }

/* ---------- maths ---------- */
function trajectories() {
  const r = S.r; S.A = [S.x0]; S.B = [Math.min(0.999999, S.x0 + S.delta)];
  for (let i = 0; i < NMAX; i++) { const a = S.A[i], b = S.B[i]; S.A.push(r * a * (1 - a)); S.B.push(r * b * (1 - b)); }
}
function analyze(r) {
  let x = 0.5; for (let i = 0; i < 3000; i++) x = r * x * (1 - x);
  let ly = 0; const K = 4000, x0 = x; let period = 0;
  for (let i = 1; i <= K; i++) {
    ly += Math.log(Math.max(1e-300, Math.abs(r * (1 - 2 * x)))); x = r * x * (1 - x);
    if (!period && i <= 256 && Math.abs(x - x0) < 1e-7) period = i;
  }
  return { period, ly: ly / K };
}

/* ---------- layout ---------- */
function resize() {
  const r = stage.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
  S.bifDirty = true;
}
new ResizeObserver(resize).observe(stage);
function layout() {
  const W = view.w, H = view.h, pad = 18, left = 44, top = 84;
  const bh = Math.max(120, (H - top) * 0.44);
  const B = { x: left, y: top, w: W - left - pad, h: bh };
  const y2 = B.y + B.h + 54, h2 = Math.max(100, H - y2 - 34);
  const size = Math.max(100, Math.min(h2, (W - left - pad - 50) / 2));
  const CW = { x: left, y: y2, w: size, h: size };
  const T = { x: left + size + 50, y: y2, w: Math.max(100, W - left - size - 50 - pad), h: size };
  return { B, CW, T };
}

/* ---------- bifurcation image ---------- */
function renderBif(B) {
  const dpr = view.dpr, pw = Math.max(10, Math.round(B.w * dpr)), ph = Math.max(10, Math.round(B.h * dpr));
  bif.width = pw; bif.height = ph;
  const counts = new Uint16Array(pw * ph);
  for (let c = 0; c < pw; c++) {
    const r = S.vr0 + (S.vr1 - S.vr0) * (c + 0.5) / pw; let x = 0.5;
    for (let i = 0; i < 300; i++) x = r * x * (1 - x);
    for (let i = 0; i < 400; i++) {
      x = r * x * (1 - x); const row = Math.floor((1 - x) * ph);
      if (row >= 0 && row < ph) { const k = row * pw + c; if (counts[k] < 65000) counts[k]++; }
    }
  }
  const img = bctx.createImageData(pw, ph), d = img.data, [R, G, Bc] = hexRgb(C.ink);
  for (let i = 0; i < pw * ph; i++) {
    const n = counts[i]; if (!n) continue;
    d[4 * i] = R; d[4 * i + 1] = G; d[4 * i + 2] = Bc; d[4 * i + 3] = Math.round(255 * (1 - Math.exp(-n / 2.5)));
  }
  bctx.putImageData(img, 0, 0); S.bifDirty = false;
}

/* ---------- drawing ---------- */
function draw() {
  const { dpr, w, h } = view; if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  const { B, CW, T } = layout();
  if (S.bifDirty || Math.round(B.w * dpr) !== bif.width || Math.round(B.h * dpr) !== bif.height) renderBif(B);
  ctx.font = '500 13px "Instrument Sans", sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Bifurcation diagram: where x ends up in the long run, for each r', B.x, B.y - 10);
  ctx.drawImage(bif, B.x, B.y, B.w, B.h);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(B.x, B.y, B.w, B.h);
  ctx.fillStyle = C.muted; ctx.font = '12px "Instrument Sans", sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(S.vr0.toFixed(4).replace(/\.?0+$/, ''), B.x, B.y + B.h + 16);
  ctx.textAlign = 'right'; ctx.fillText(S.vr1.toFixed(4).replace(/\.?0+$/, ''), B.x + B.w, B.y + B.h + 16);
  ctx.textAlign = 'center'; ctx.fillText('r', B.x + B.w / 2, B.y + B.h + 16);
  ctx.textAlign = 'right'; ctx.fillText('1', B.x - 8, B.y + 10); ctx.fillText('0', B.x - 8, B.y + B.h); ctx.fillText('x', B.x - 8, B.y + B.h / 2 + 4);
  if (S.r >= S.vr0 && S.r <= S.vr1) {
    const lx = B.x + (S.r - S.vr0) / (S.vr1 - S.vr0) * B.w;
    ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, B.y); ctx.lineTo(lx, B.y + B.h); ctx.stroke();
    ctx.fillStyle = C.accent; ctx.font = '600 13px "Instrument Sans", sans-serif';
    ctx.textAlign = lx > B.x + B.w - 90 ? 'right' : 'left'; ctx.fillText(`r = ${S.r.toFixed(4)}`, lx + (ctx.textAlign === 'left' ? 6 : -6), B.y + 16);
  }

  // cobweb
  ctx.font = '500 13px "Instrument Sans", sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left';
  ctx.fillText('Cobweb: up to the curve, across to the diagonal, repeat', CW.x, CW.y - 10);
  const cx = x => CW.x + x * CW.w, cy = y => CW.y + CW.h - y * CW.h;
  ctx.strokeStyle = C.line; ctx.strokeRect(CW.x, CW.y, CW.w, CW.h);
  ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx(0), cy(0)); ctx.lineTo(cx(1), cy(1)); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 120; i++) { const x = i / 120, y = S.r * x * (1 - x); i ? ctx.lineTo(cx(x), cy(Math.min(1.02, y))) : ctx.moveTo(cx(x), cy(y)); }
  ctx.stroke();
  const web = (X, col) => {
    const k0 = Math.max(0, S.n - 200);
    ctx.strokeStyle = col; ctx.lineWidth = 1.4;
    for (let k = k0; k < S.n; k++) {
      ctx.globalAlpha = k >= S.n - 3 ? 1 : 0.45; ctx.beginPath();
      ctx.moveTo(cx(X[k]), cy(k === 0 ? 0 : X[k])); ctx.lineTo(cx(X[k]), cy(X[k + 1])); ctx.lineTo(cx(X[k + 1]), cy(X[k + 1])); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  web(S.B, C.cb); web(S.A, C.ca);
  ctx.fillStyle = C.ca; ctx.beginPath(); ctx.arc(cx(S.x0), cy(0), 6, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = C.muted; ctx.font = '12px "Instrument Sans", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('drag the orange dot to change x₀', CW.x + CW.w / 2, CW.y + CW.h + 18);

  // time series
  ctx.font = '500 13px "Instrument Sans", sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left';
  ctx.fillText('x over time', T.x, T.y - 10);
  ctx.strokeStyle = C.line; ctx.strokeRect(T.x, T.y, T.w, T.h);
  const n0 = Math.max(0, S.n - 50), n1 = n0 + 60;
  const tx = k => T.x + (k - n0) / (n1 - n0) * T.w, ty = y => T.y + T.h - y * T.h;
  const series = (X, col) => {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let k = n0; k <= S.n; k++) k === n0 ? ctx.moveTo(tx(k), ty(X[k])) : ctx.lineTo(tx(k), ty(X[k]));
    ctx.stroke();
    for (let k = n0; k <= S.n; k++) { ctx.beginPath(); ctx.arc(tx(k), ty(X[k]), 2.6, 0, 2 * Math.PI); ctx.fill(); }
  };
  series(S.B, C.cb); series(S.A, C.ca);
  ctx.fillStyle = C.muted; ctx.font = '12px "Instrument Sans", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`n = ${n0}`, T.x, T.y + T.h + 18); ctx.textAlign = 'right'; ctx.fillText(`${n1}`, T.x + T.w, T.y + T.h + 18);
}

/* ---------- readouts ---------- */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.3v11.4a.8.8 0 0 0 1.2.7l5.5-3.6v2.9a.8.8 0 0 0 1.2.7l5.1-3.7a.8.8 0 0 0 0-1.4L10.4 5.6a.8.8 0 0 0-1.2.7v2.9L3.7 1.6a.8.8 0 0 0-1.2.7z"/></svg>';
function syncPlay() { $('lg-play').innerHTML = S.playing ? ICON_PAUSE : ICON_PLAY; $('lg-play').setAttribute('aria-label', S.playing ? 'Pause' : 'Keep stepping'); }
const SUP = s => s.replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
const sci = v => { if (v === 0) return '0'; if (v >= 1e-3) return v.toFixed(4); const [m, e] = v.toExponential(1).split('e'); return `${m} × 10${SUP(String(+e))}`; };
function updateSteps() {
  $('lg-stepOut').textContent = `n = ${S.n}`; $('lg-back').disabled = S.n === 0; $('lg-fwd').disabled = S.n >= NMAX;
  $('lg-aOut').textContent = S.A[S.n].toFixed(6); $('lg-bOut').textContent = S.B[S.n].toFixed(6);
  $('lg-gapOut').textContent = sci(Math.abs(S.A[S.n] - S.B[S.n]));
}
function updateR() {
  $('lg-rOut').textContent = S.r.toFixed(4); $('lg-rIn').value = S.r;
  const a = analyze(S.r);
  $('lg-behOut').textContent = a.period === 1 ? 'settles on one value' : a.period ? `repeats every ${a.period} steps` : a.ly > 0.005 ? 'chaotic, never repeats' : 'on the edge, very slow';
  $('lg-lyOut').textContent = a.ly.toFixed(3);
  updateSteps();
}
function setR(r) { S.r = Math.max(1, Math.min(4, r)); trajectories(); updateR(); }

/* ---------- interaction ---------- */
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function rAt(x, B) { return S.vr0 + Math.max(0, Math.min(1, (x - B.x) / B.w)) * (S.vr1 - S.vr0); }
cv.addEventListener('pointerdown', e => {
  const p = pt(e), { B, CW } = layout();
  if (p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h) { S.drag = 'r'; setR(rAt(p.x, B)); }
  else if (Math.hypot(p.x - (CW.x + S.x0 * CW.w), p.y - (CW.y + CW.h)) < 16) S.drag = 'x0';
  else return;
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  const p = pt(e), { B, CW } = layout();
  if (!S.drag) {
    const inB = p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h;
    const onDot = Math.hypot(p.x - (CW.x + S.x0 * CW.w), p.y - (CW.y + CW.h)) < 16;
    cv.style.cursor = inB ? 'ew-resize' : onDot ? 'grab' : 'default'; return;
  }
  if (S.drag === 'r') setR(rAt(p.x, B));
  else { S.x0 = Math.max(0.01, Math.min(0.99, (p.x - CW.x) / CW.w)); $('lg-x0In').value = S.x0; $('lg-x0Out').textContent = S.x0.toFixed(3); trajectories(); updateSteps(); }
});
const endDrag = () => { S.drag = null; };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
function setView(r0, r1) { S.vr0 = Math.max(1, r0); S.vr1 = Math.min(4, r1); if (S.vr1 - S.vr0 < 1e-4) S.vr1 = S.vr0 + 1e-4; S.bifDirty = true; }
cv.addEventListener('wheel', e => {
  const p = pt(e), { B } = layout();
  if (!(p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h)) return;
  e.preventDefault(); const rm = rAt(p.x, B), f = Math.exp(e.deltaY * 0.0015);
  setView(rm - (rm - S.vr0) * f, rm + (S.vr1 - rm) * f);
}, { passive: false });

function stepFwd() { if (S.n >= NMAX) return false; S.n++; updateSteps(); return true; }
$('lg-fwd').onclick = () => { S.playing = false; syncPlay(); stepFwd(); };
$('lg-back').onclick = () => { S.playing = false; syncPlay(); if (S.n > 0) { S.n--; updateSteps(); } };
$('lg-play').onclick = () => { S.playing = !S.playing; S.acc = 0; syncPlay(); };
$('lg-reset').onclick = () => { S.n = 0; S.playing = false; syncPlay(); updateSteps(); };
$('lg-rIn').oninput = e => setR(+e.target.value);
$('lg-rDown').onclick = () => setR(Math.round((S.r - 0.001) * 10000) / 10000);
$('lg-rUp').onclick = () => setR(Math.round((S.r + 0.001) * 10000) / 10000);
document.querySelectorAll('#lg-rPresets .btn').forEach(b => b.onclick = () => setR(+b.dataset.r));
$('lg-x0In').oninput = e => { S.x0 = +e.target.value; $('lg-x0Out').textContent = S.x0.toFixed(3); trajectories(); updateSteps(); };
document.querySelectorAll('#lg-deltas .btn').forEach(b => b.onclick = () => {
  S.delta = +b.dataset.d; document.querySelectorAll('#lg-deltas .btn').forEach(x => x.classList.toggle('on', x === b)); trajectories(); updateSteps();
});
$('lg-zFull').onclick = () => setView(1, 4);
$('lg-zCascade').onclick = () => setView(2.9, 3.6);
$('lg-zWindow').onclick = () => setView(3.82, 3.86);
$('lg-zOut').onclick = () => { const c = (S.vr0 + S.vr1) / 2, hw = (S.vr1 - S.vr0) * 2; setView(c - hw, c + hw); };
$('lg-speed').oninput = e => { S.speed = +e.target.value; $('lg-spOut').textContent = S.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
  if (e.key === 'ArrowRight') { e.preventDefault(); $('lg-fwd').click(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); $('lg-back').click(); }
  else if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); $('lg-play').click(); }
});

/* ---------- loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.playing) { S.acc += dt * 5 * S.speed; while (S.acc >= 1) { S.acc -= 1; if (!stepFwd()) { S.playing = false; syncPlay(); break; } } }
  draw(); requestAnimationFrame(frame);
}
readColors(); resize(); trajectories(); updateR(); syncPlay();
requestAnimationFrame(frame);
}
