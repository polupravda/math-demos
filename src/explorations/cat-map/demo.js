// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-cat-map');
const $ = id => document.getElementById(id);
const cv = document.getElementById('cm-cv'), ctx = cv.getContext('2d'), stage = document.getElementById('cm-stage');
const view = { dpr: 1, w: 0, h: 0 };
const HMAX = 600;
const DELAY = new Float32Array(128 * 128).map((_, i) => 0.35 * ((((Math.sin(i * 12.9898 + 1.7) * 43758.5453) % 1) + 1) % 1));
let C = {};
const S = {
  N: 101, img: 'cat', userImg: null, orig: null, cols: null,
  fx: 'x + y', fy: 'x + 2y', map: null,
  hist: [], k: 0, off: 0,
  mode: 'instant', stretch: false, playing: false, speed: 1, acc: 0, pause: 0,
  anim: null, track: null, showGrid: false
};
const off = document.createElement('canvas'), offCtx = off.getContext('2d');

function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'line', 'gold', 'pink', 'trackA', 'trackB']) C[k] = cs.getPropertyValue('--' + k).trim();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- formula parser ---------- */
const FUN = { abs: Math.abs, floor: Math.floor, round: Math.round, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos };
function tokenize(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const v = parseFloat(s.slice(i, j)); if (isNaN(v)) throw Error(`“${s.slice(i, j)}” is not a number`); t.push({ k: 'num', v }); i = j; continue; }
    if (/[A-Za-z_]/.test(c)) { let j = i; while (j < s.length && /\w/.test(s[j])) j++; t.push({ k: 'id', v: s.slice(i, j) }); i = j; continue; }
    if (c === '*' && s[i + 1] === '*') { t.push({ k: 'op', v: '^' }); i += 2; continue; }
    const alias = { '·': '*', '×': '*', '−': '-', '÷': '/' };
    if ('+-*/%^()'.includes(c) || alias[c]) { t.push({ k: 'op', v: alias[c] || c }); i++; continue; }
    throw Error(`I don’t understand “${c}”`);
  }
  return t;
}
function parse(src) {
  const t = tokenize(src); let p = 0;
  if (!t.length) throw Error('it is empty');
  const isOp = v => t[p] && t[p].k === 'op' && t[p].v === v;
  const startsPrimary = () => t[p] && (t[p].k === 'num' || t[p].k === 'id' || (t[p].k === 'op' && t[p].v === '('));
  function expr() {
    let a = term();
    while (isOp('+') || isOp('-')) { const o = t[p++].v, b = term(), l = a; a = o === '+' ? (x, y, N) => l(x, y, N) + b(x, y, N) : (x, y, N) => l(x, y, N) - b(x, y, N); }
    return a;
  }
  function term() {
    let a = unary();
    for (;;) {
      if (isOp('*') || isOp('/') || isOp('%')) {
        const o = t[p++].v, b = unary(), l = a;
        a = o === '*' ? (x, y, N) => l(x, y, N) * b(x, y, N) : o === '/' ? (x, y, N) => l(x, y, N) / b(x, y, N) : (x, y, N) => l(x, y, N) % b(x, y, N);
      } else if (startsPrimary()) { const b = power(), l = a; a = (x, y, N) => l(x, y, N) * b(x, y, N); }
      else break;
    }
    return a;
  }
  function unary() {
    if (isOp('-')) { p++; const a = unary(); return (x, y, N) => -a(x, y, N); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power() {
    const a = primary();
    if (isOp('^')) { p++; const b = unary(); return (x, y, N) => Math.pow(a(x, y, N), b(x, y, N)); }
    return a;
  }
  function primary() {
    const q = t[p++]; if (!q) throw Error('it ends too early');
    if (q.k === 'num') { const v = q.v; return () => v; }
    if (q.k === 'id') {
      if (q.v === 'x') return x => x;
      if (q.v === 'y') return (x, y) => y;
      if (q.v === 'N') return (x, y, N) => N;
      if (q.v === 'n') throw Error('use capital N for the grid size');
      const f = FUN[q.v];
      if (f) { if (!isOp('(')) throw Error(`${q.v} needs brackets, like ${q.v}(x)`); p++; const a = expr(); if (!isOp(')')) throw Error('a “)” is missing'); p++; return (x, y, N) => f(a(x, y, N)); }
      throw Error(`“${q.v}” is unknown; use x, y and N`);
    }
    if (q.v === '(') { const a = expr(); if (!isOp(')')) throw Error('a “)” is missing'); p++; return a; }
    throw Error(`“${q.v}” is out of place`);
  }
  const f = expr();
  if (p < t.length) throw Error(`“${t[p].v}” is out of place`);
  return f;
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
function buildMap() {
  let fx, fy;
  try { fx = parse(S.fx); } catch (e) { return { err: 'In x′, ' + e.message + '.', which: 'x' }; }
  try { fy = parse(S.fy); } catch (e) { return { err: 'In y′, ' + e.message + '.', which: 'y' }; }
  const N = S.N, NN = N * N, dest = new Int32Array(NN), rx = new Float64Array(NN), ry = new Float64Array(NN), hits = new Uint8Array(NN);
  let coll = 0, minX = 0, maxX = N, minY = 0, maxY = N;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const i = r * N + c, x = c, y = N - 1 - r;
    const X = Math.floor(fx(x, y, N)), Y = Math.floor(fy(x, y, N));
    if (!isFinite(X) || !isFinite(Y)) return { err: `The rule gives no valid number at x = ${x}, y = ${y}.` };
    rx[i] = X; ry[i] = Y;
    minX = Math.min(minX, X); maxX = Math.max(maxX, X + 1); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y + 1);
    const xw = ((X % N) + N) % N, yw = ((Y % N) + N) % N, d = (N - 1 - yw) * N + xw;
    dest[i] = d; if (hits[d]) coll++; else hits[d] = 1;
  }
  let period = null;
  if (!coll) {
    const seen = new Uint8Array(NN); let L = 1;
    for (let i = 0; i < NN && isFinite(L); i++) {
      if (seen[i]) continue; let len = 0, j = i;
      while (!seen[j]) { seen[j] = 1; j = dest[j]; len++; }
      L = L / gcd(L, len) * len; if (L > 1e9) L = Infinity;
    }
    period = L;
  }
  const lim = 6 * N;
  return { dest, rx, ry, coll, period, empty: NN - (NN - coll),
    box: { x0: Math.max(minX, -lim), x1: Math.min(maxX, lim + N), y0: Math.max(minY, -lim), y1: Math.min(maxY, lim + N) } };
}

/* ---------- pictures ---------- */
function drawCat(g, s) {
  const P = (x, y) => [x * s, y * s];
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)); g.closePath(); g.fill(); };
  const ell = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x * s, y * s, rx * s, ry * s, 0, 0, 2 * Math.PI); g.fill(); };
  const line = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = w * s; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)); g.stroke(); };
  g.fillStyle = '#20344a'; g.fillRect(0, 0, s, s);
  const O = '#e9a23b', D = '#1d140d';
  poly([[0.14, 0.46], [0.22, 0.05], [0.48, 0.30]], O); poly([[0.86, 0.46], [0.78, 0.05], [0.52, 0.30]], O);
  poly([[0.21, 0.36], [0.245, 0.15], [0.38, 0.29]], '#f2a3ad'); poly([[0.79, 0.36], [0.755, 0.15], [0.62, 0.29]], '#f2a3ad');
  ell(0.5, 0.58, 0.39, 0.35, O);
  line([[0.5, 0.25], [0.5, 0.38]], D, 0.04); line([[0.41, 0.27], [0.43, 0.38]], D, 0.035); line([[0.59, 0.27], [0.57, 0.38]], D, 0.035);
  line([[0.12, 0.54], [0.24, 0.56]], D, 0.035); line([[0.12, 0.63], [0.24, 0.63]], D, 0.035);
  line([[0.88, 0.54], [0.76, 0.56]], D, 0.035); line([[0.88, 0.63], [0.76, 0.63]], D, 0.035);
  ell(0.43, 0.74, 0.1, 0.075, '#f7ead6'); ell(0.57, 0.74, 0.1, 0.075, '#f7ead6');
  for (const ex of [0.35, 0.65]) {
    ell(ex, 0.52, 0.085, 0.07, '#ffffff'); ell(ex, 0.52, 0.05, 0.055, '#5fb06a');
    ell(ex, 0.52, 0.018, 0.045, D); ell(ex + 0.02, 0.5, 0.012, 0.012, '#ffffff');
  }
  poly([[0.45, 0.65], [0.55, 0.65], [0.5, 0.71]], '#f08b9a');
  line([[0.5, 0.71], [0.5, 0.75], [0.45, 0.78]], D, 0.014); line([[0.5, 0.75], [0.55, 0.78]], D, 0.014);
  for (const sg of [-1, 1]) {
    line([[0.5 + sg * 0.15, 0.73], [0.5 + sg * 0.45, 0.69]], '#fff6e8', 0.01);
    line([[0.5 + sg * 0.15, 0.76], [0.5 + sg * 0.45, 0.78]], '#fff6e8', 0.01);
  }
}
function drawQuad(g, s) {
  const h = s / 2;
  g.fillStyle = '#f2c14e'; g.fillRect(0, 0, h, h); g.fillStyle = '#e86a5a'; g.fillRect(h, 0, s - h, h);
  g.fillStyle = '#3aa7b8'; g.fillRect(0, h, h, s - h); g.fillStyle = '#7b5cc4'; g.fillRect(h, h, s - h, s - h);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(h, h, s * 0.16, 0, 2 * Math.PI); g.fill();
  g.fillStyle = '#111111'; g.beginPath(); g.arc(h, h, s * 0.07, 0, 2 * Math.PI); g.fill();
}
function makeImage() {
  const N = S.N, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  if (S.img === 'user' && S.userImg) {
    const im = S.userImg, sc = Math.max(N / im.width, N / im.height), w = im.width * sc, h = im.height * sc;
    g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
  } else if (S.img === 'quad') drawQuad(g, N); else drawCat(g, N);
  const d = g.getImageData(0, 0, N, N).data; S.orig = d; S.cols = new Array(N * N);
  for (let i = 0; i < N * N; i++) S.cols[i] = `rgb(${d[4 * i]},${d[4 * i + 1]},${d[4 * i + 2]})`;
  const id = new Int32Array(N * N); for (let i = 0; i < N * N; i++) id[i] = i;
  S.hist = [{ src: id, map: null }]; S.k = 0; S.off = 0; S.anim = null; S.track = null; S.playing = false;
  off.width = off.height = N;
  syncPlay(); updateUI();
}
function applyFormula() {
  S.map = buildMap();
  const bad = S.map.err;
  $('cm-fxIn').setAttribute('aria-invalid', bad && S.map.which === 'x' ? 'true' : 'false');
  $('cm-fyIn').setAttribute('aria-invalid', bad && S.map.which === 'y' ? 'true' : 'false');
  if (bad) S.playing = false;
  syncPlay(); updateUI();
}

/* ---------- stepping ---------- */
const cur = () => S.hist[S.k].src;
const stepDur = () => (S.stretch ? 1.7 : 2.4) / S.speed;
function stepForward(animate) {
  S.anim = null;
  if (!S.map || S.map.err) return false;
  const next = S.hist[S.k + 1];
  if (!next || next.map !== S.map) {
    S.hist.length = S.k + 1;
    const src = cur(), out = new Int32Array(src.length).fill(-1), d = S.map.dest;
    for (let i = 0; i < src.length; i++) { const v = src[i]; if (v >= 0) out[d[i]] = v; }
    S.hist.push({ src: out, map: S.map });
    if (S.hist.length > HMAX) { S.hist.shift(); S.k--; S.off++; }
  }
  const lower = cur(); S.k++;
  if (animate) S.anim = { lower, map: S.hist[S.k].map, dir: 1, t0: performance.now(), dur: stepDur() };
  updateUI(); return true;
}
function stepBack(animate) {
  S.anim = null;
  if (S.k === 0) return false;
  const map = S.hist[S.k].map; S.k--;
  if (animate) S.anim = { lower: cur(), map, dir: -1, t0: performance.now(), dur: stepDur() };
  updateUI(); return true;
}

/* ---------- UI ---------- */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.3v11.4a.8.8 0 0 0 1.2.7l5.5-3.6v2.9a.8.8 0 0 0 1.2.7l5.1-3.7a.8.8 0 0 0 0-1.4L10.4 5.6a.8.8 0 0 0-1.2.7v2.9L3.7 1.6a.8.8 0 0 0-1.2.7z"/></svg>';
function syncPlay() { const b = $('cm-play'); b.innerHTML = S.playing ? ICON_PAUSE : ICON_PLAY; b.setAttribute('aria-label', S.playing ? 'Pause' : 'Keep stepping'); }
function stepNo() { return S.off + S.k; }
function updateUI() {
  $('cm-back').disabled = S.k === 0;
  const m = S.map, ok = m && !m.err;
  $('cm-fwd').disabled = $('cm-play').disabled = !ok;
  const fm = $('cm-fmsg');
  if (!m) { fm.textContent = ''; }
  else if (m.err) { fm.textContent = m.err; fm.className = 'fmsg bad'; }
  else { fm.textContent = 'Rule accepted.'; fm.className = 'cm-fmsg'; }
  const info = $('cm-info'), jb = $('cm-jump');
  if (!ok) { info.textContent = ''; jb.disabled = true; }
  else if (m.coll) {
    info.innerHTML = `<b>Not one-to-one.</b> ${m.coll.toLocaleString()} pixels land on a square that is already taken, so the picture loses information and never comes back. Stepping back still works, because every step is stored.`;
    jb.disabled = true; jb.textContent = 'Jump to the return';
  } else if (!isFinite(m.period)) {
    info.innerHTML = '<b>One-to-one.</b> Every square gets exactly one pixel, so the picture will come back, but only after more than a billion steps.';
    jb.disabled = true; jb.textContent = 'Jump to the return';
  } else {
    const P = m.period, target = (Math.floor(stepNo() / P) + 1) * P;
    info.innerHTML = `<b>One-to-one.</b> Every square gets exactly one pixel. With <i>N</i> = ${S.N} the picture returns exactly every <b>${P.toLocaleString()} step${P > 1 ? 's' : ''}</b>.`;
    jb.textContent = `Jump to step ${target.toLocaleString()}`; jb.disabled = target - stepNo() > HMAX;
  }
  updateDist();
}
function locOf(src, orig) { for (let i = 0; i < src.length; i++) if (src[i] === orig) return i; return -1; }
function updateDist() {
  const o = $('cm-distOut'); if (!S.track) { o.textContent = '–'; return; }
  const N = S.N, src = cur(), a = locOf(src, S.track.a), b = locOf(src, S.track.b);
  if (a < 0 || b < 0) { o.textContent = 'one was overwritten'; return; }
  let dx = Math.abs((a % N) - (b % N)), dy = Math.abs(((a / N) | 0) - ((b / N) | 0));
  dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy);
  o.textContent = Math.hypot(dx, dy).toFixed(1) + ' px';
}

/* ---------- view and drawing ---------- */
function resize() {
  const r = stage.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
}
new ResizeObserver(resize).observe(stage);
function region() {
  const top = 112, bot = 78, size = Math.max(60, Math.min(view.w - 40, view.h - top - bot));
  return { x: (view.w - size) / 2, y: top + Math.max(0, (view.h - top - bot - size) / 2), size };
}
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
function animState(a, now) {
  let t = Math.min(1, (now - a.t0) / 1000 / a.dur); const done = t >= 1;
  if (a.dir < 0) t = 1 - t;
  return { t, done };
}
function camera(R, box) {
  const bw = box.x1 - box.x0, bh = box.y1 - box.y0, sc = R.size / Math.max(bw, bh);
  const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  return { sc, X: mx => R.x + R.size / 2 + (mx - cx) * sc, Y: my => R.y + R.size / 2 - (my - cy) * sc };
}
function draw(now) {
  const { dpr, w, h } = view; if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  const R = region(), N = S.N, base = { x0: 0, x1: N, y0: 0, y1: N };
  let cam = camera(R, base), pos = null;

  if (S.anim) {
    const a = S.anim, { t, done } = animState(a, now);
    if (done) { S.anim = null; }
    else {
      const m = a.map, stretch = S.stretch;
      const w1 = stretch ? (t < 0.55 ? ease(t / 0.55) : t < 0.65 ? 1 : 1 - ease((t - 0.65) / 0.35)) : 0;
      const box = { x0: base.x0 + (Math.min(m.box.x0, 0) - base.x0) * w1, x1: base.x1 + (Math.max(m.box.x1, N) - base.x1) * w1,
                    y0: base.y0 + (Math.min(m.box.y0, 0) - base.y0) * w1, y1: base.y1 + (Math.max(m.box.y1, N) - base.y1) * w1 };
      cam = camera(R, box);
      const u1 = ease(t / 0.55), u2 = ease((t - 0.65) / 0.35), ud = ease(t);
      pos = (i) => {
        const sx = i % N, sy = N - 1 - ((i / N) | 0), d = m.dest[i], ex = d % N, ey = N - 1 - ((d / N) | 0);
        if (!stretch) {
          const u = ease((t - DELAY[i % DELAY.length]) / 0.65);
          return [sx + (ex - sx) * u, sy + (ey - sy) * u, 1 - 0.45 * Math.sin(Math.PI * u)];
        }
        const rx = m.rx[i], ry = m.ry[i];
        if (t < 0.55) return [sx + (rx - sx) * u1, sy + (ry - sy) * u1];
        if (t < 0.65) return [rx, ry];
        return [rx + (ex - rx) * u2, ry + (ey - ry) * u2];
      };
      const src = a.lower, sc = cam.sc, sz = Math.max(1, sc) + 0.4;
      for (let i = 0; i < src.length; i++) {
        const v = src[i]; if (v < 0) continue;
        const [px, py, k = 1] = pos(i), s2 = sz * k, o = (sz - s2) / 2;
        ctx.fillStyle = S.cols[v]; ctx.fillRect(cam.X(px) + o, cam.Y(py + 1) + o, s2, s2);
      }
    }
  }
  if (!S.anim) {
    pos = null;
    const src = cur(), img = offCtx.createImageData(N, N), d = img.data, o = S.orig;
    for (let i = 0; i < src.length; i++) {
      const v = src[i]; if (v < 0) { d[4 * i + 3] = 0; continue; }
      d[4 * i] = o[4 * v]; d[4 * i + 1] = o[4 * v + 1]; d[4 * i + 2] = o[4 * v + 2]; d[4 * i + 3] = 255;
    }
    offCtx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(off, R.x, R.y, R.size, R.size);
    if (S.showGrid && R.size / N >= 5) {
      ctx.strokeStyle = C.bg; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 1; k < N; k++) { const q = R.x + k * R.size / N; ctx.moveTo(q, R.y); ctx.lineTo(q, R.y + R.size); const r2 = R.y + k * R.size / N; ctx.moveTo(R.x, r2); ctx.lineTo(R.x + R.size, r2); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  // domain outline
  ctx.strokeStyle = C.gold; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5;
  ctx.strokeRect(cam.X(0), cam.Y(N), N * cam.sc, N * cam.sc); ctx.globalAlpha = 1;

  // tracked pixels
  if (S.track) {
    const src = S.anim ? S.anim.lower : cur();
    [[S.track.a, C.trackA], [S.track.b, C.trackB]].forEach(([o, col]) => {
      const i = locOf(src, o); if (i < 0) return;
      const [px, py] = pos ? pos(i) : [i % N, N - 1 - ((i / N) | 0)];
      const cx = cam.X(px + 0.5), cy = cam.Y(py + 0.5), r = Math.max(7, cam.sc * 1.6);
      ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
    });
  }

  // labels
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink; ctx.font = 'italic 400 30px "STIX Two Text", serif';
  ctx.fillText(`n = ${stepNo()}`, w / 2, R.y - 18);
  const fs = Math.max(14, Math.min(22, w / 40));
  ctx.fillStyle = C.gold; ctx.font = `400 ${fs}px "STIX Two Text", serif`;
  ctx.fillText(`x′ = ${S.fx.trim()}      y′ = ${S.fy.trim()}      (mod ${N})`, w / 2, R.y + R.size + 42, w - 30);
}

/* ---------- interaction ---------- */
cv.addEventListener('pointerdown', e => {
  if (S.anim) return;
  const r = cv.getBoundingClientRect(), R = region(), N = S.N;
  const col = Math.floor((e.clientX - r.left - R.x) / (R.size / N)), row = Math.floor((e.clientY - r.top - R.y) / (R.size / N));
  if (col < 0 || row < 0 || col >= N || row >= N) { S.track = null; updateDist(); return; }
  const src = cur(), a = src[row * N + col], b = src[row * N + (col + 1) % N];
  S.track = a >= 0 && b >= 0 ? { a, b } : null; updateDist();
});
$('cm-fwd').onclick = () => { S.playing = false; syncPlay(); stepForward(S.mode === 'animated'); };
$('cm-back').onclick = () => { S.playing = false; syncPlay(); stepBack(S.mode === 'animated'); };
$('cm-play').onclick = () => { S.playing = !S.playing; S.acc = 0; S.pause = 0; syncPlay(); };
$('cm-reset').onclick = () => { const t = S.track; makeImage(); S.track = t; updateDist(); };
function setMode(m) { S.mode = m; S.anim = null; $('cm-mInstant').classList.toggle('on', m === 'instant'); $('cm-mAnim').classList.toggle('on', m === 'animated'); }
$('cm-mInstant').onclick = () => setMode('instant');
$('cm-mAnim').onclick = () => setMode('animated');
let ft = null;
for (const [id, key] of [['cm-fxIn', 'fx'], ['cm-fyIn', 'fy']]) {
  $(id).addEventListener('input', e => { clearTimeout(ft); ft = setTimeout(() => { S[key] = e.target.value; applyFormula(); }, 250); });
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(ft); S[key] = e.target.value; applyFormula(); } });
}
document.querySelectorAll('#cm-presets .btn').forEach(b => b.onclick = () => {
  $('cm-fxIn').value = S.fx = b.dataset.fx; $('cm-fyIn').value = S.fy = b.dataset.fy; applyFormula();
});
$('cm-jump').onclick = () => {
  const m = S.map; if (!m || m.err || !isFinite(m.period)) return;
  const target = (Math.floor(stepNo() / m.period) + 1) * m.period;
  S.playing = false; syncPlay();
  while (stepNo() < target) if (!stepForward(false)) break;
};
function markOn(sel, test) { document.querySelectorAll(sel).forEach(b => b.classList.toggle('on', test(b))); }
document.querySelectorAll('#cm-images .btn[data-img]').forEach(b => b.onclick = () => {
  S.img = b.dataset.img; markOn('#cm-images .btn', x => x === b); makeImage();
});
$('cm-upBtn').onclick = () => $('cm-upload').click();
$('cm-upload').onchange = e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => { S.userImg = im; S.img = 'user'; markOn('#cm-images .btn', x => x.id === 'cm-upBtn'); makeImage(); }; im.src = rd.result; };
  rd.readAsDataURL(f); e.target.value = '';
};
document.querySelectorAll('#cm-sizes .btn').forEach(b => b.onclick = () => {
  S.N = +b.dataset.n; markOn('#cm-sizes .btn', x => x === b); makeImage(); applyFormula();
});
$('cm-speed').oninput = e => { S.speed = +e.target.value; $('cm-spOut').textContent = S.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
$('cm-cStretch').onchange = e => S.stretch = e.target.checked;
$('cm-cGrid').onchange = e => S.showGrid = e.target.checked;
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  const tag = e.target.tagName; if (tag === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === 'ArrowRight') { e.preventDefault(); $('cm-fwd').click(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); $('cm-back').click(); }
  else if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); $('cm-play').click(); }
});

/* ---------- loop ---------- */
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.speed = 0.5; $('cm-speed').value = 0.5; $('cm-spOut').textContent = '0.5×'; }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.playing && !S.anim) {
    if (S.mode === 'animated') {
      S.pause += dt;
      if (S.pause > 0.25) { S.pause = 0; if (!stepForward(true)) { S.playing = false; syncPlay(); } }
    } else {
      S.acc += dt * 4 * S.speed;
      while (S.acc >= 1) { S.acc -= 1; if (!stepForward(false)) { S.playing = false; syncPlay(); break; } }
    }
  }
  const wasAnim = !!S.anim;
  draw(now);
  if (wasAnim && !S.anim) updateDist();
  requestAnimationFrame(frame);
}
readColors(); resize(); makeImage(); applyFormula(); syncPlay(); setMode('instant');
requestAnimationFrame(frame);
}
