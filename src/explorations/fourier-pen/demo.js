// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-fourier-pen');
const TAU = Math.PI * 2, M = 2048, KMAX = 200, WORLD = 1000;
const TC = { x: 650, y: 640 }, BOX = { w: 440, h: 420 };
const COS = new Float64Array(M), SIN = new Float64Array(M);
for (let j = 0; j < M; j++) { COS[j] = Math.cos(TAU * j / M); SIN[j] = Math.sin(TAU * j / M); }

const cv = document.getElementById('fp-cv'), ctx = cv.getContext('2d');
const stage = document.getElementById('fp-stage');
const $ = id => document.getElementById(id);
const view = { s: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };
let C = {};

const S = {
  t: 0, playing: true, speed: 1, N: 20,
  ctrl: [], tx: new Float64Array(M), ty: new Float64Array(M), height: 1,
  bbox: { minX: 0, maxX: 0, minY: 0, maxY: 0 },
  fa: new Float64Array(KMAX + 1), fb: new Float64Array(KMAX + 1),
  fc: new Float64Array(KMAX + 1), fd: new Float64Array(KMAX + 1), a0: 0, c0: 0,
  edits: { x: new Map(), y: new Map() }, extra: { x: [], y: [] },
  arms: { x: [], y: [] }, sorted: { x: [], y: [] },
  rx: new Float64Array(M), ry: new Float64Array(M), err: 0,
  xY: 230, yX: 200, mode: 'fp-play',
  show: { circles: true, fill: true, full: false },
  sel: null, drag: null, drawing: null, dirty: false
};

/* ---------- colours ---------- */
function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'x', 'y', 'trace', 'fill', 'pen']) C[k] = cs.getPropertyValue('--' + k).trim();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- geometry helpers ---------- */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function segDist(p, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y, L = vx * vx + vy * vy;
  let u = L ? ((p.x - a.x) * vx + (p.y - a.y) * vy) / L : 0; u = Math.max(0, Math.min(1, u));
  return Math.hypot(p.x - a.x - u * vx, p.y - a.y - u * vy);
}
function rdp(pts, eps) {
  const n = pts.length; if (n < 3) return pts.slice();
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [[0, n - 1]];
  while (st.length) {
    const [i, j] = st.pop(); let md = 0, mi = -1;
    for (let k = i + 1; k < j; k++) { const d = segDist(pts[k], pts[i], pts[j]); if (d > md) { md = d; mi = k; } }
    if (md > eps) { keep[mi] = 1; st.push([i, mi], [mi, j]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function rdpClosed(pts, eps) {
  let fi = 0, fd = 0;
  for (let i = 1; i < pts.length; i++) { const d = dist(pts[i], pts[0]); if (d > fd) { fd = d; fi = i; } }
  const A = rdp(pts.slice(0, fi + 1), eps), B = rdp(pts.slice(fi).concat([pts[0]]), eps);
  return A.slice(0, -1).concat(B.slice(0, -1));
}
function crSeg(P0, P1, P2, P3, out) {
  const d = (a, b) => Math.max(Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)), 1e-3);
  const t0 = 0, t1 = d(P0, P1), t2 = t1 + d(P1, P2), t3 = t2 + d(P2, P3);
  const n = Math.max(2, Math.ceil(dist(P1, P2) / 1.5));
  const L = (a, b, ta, tb, t) => { const u = (t - ta) / (tb - ta); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; };
  for (let i = 0; i < n; i++) {
    const t = t1 + (t2 - t1) * i / n;
    const A1 = L(P0, P1, t0, t1, t), A2 = L(P1, P2, t1, t2, t), A3 = L(P2, P3, t2, t3, t);
    const B1 = L(A1, A2, t0, t2, t), B2 = L(A2, A3, t1, t3, t);
    out.push(L(B1, B2, t1, t2, t));
  }
}
function resampleClosed(pts, n, ox, oy) {
  const m = pts.length, cum = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) cum[i + 1] = cum[i] + dist(pts[i], pts[(i + 1) % m]);
  const total = cum[m]; let seg = 0;
  for (let j = 0; j < n; j++) {
    const s = total * j / n;
    while (seg < m - 1 && cum[seg + 1] < s) seg++;
    const u = (s - cum[seg]) / ((cum[seg + 1] - cum[seg]) || 1), a = pts[seg], b = pts[(seg + 1) % m];
    ox[j] = a.x + (b.x - a.x) * u; oy[j] = a.y + (b.y - a.y) * u;
  }
}

/* ---------- raster shape -> outer contour ---------- */
function largestComponent(m, W, H) {
  const lab = new Int32Array(W * H), stack = new Int32Array(W * H); let cur = 0, best = 0, bestSize = 0;
  for (let i = 0; i < W * H; i++) {
    if (!m[i] || lab[i]) continue;
    cur++; let sp = 0, size = 0; stack[sp++] = i; lab[i] = cur;
    while (sp) {
      const p = stack[--sp]; size++; const x = p % W, y = (p / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const q = ny * W + nx; if (m[q] && !lab[q]) { lab[q] = cur; stack[sp++] = q; }
      }
    }
    if (size > bestSize) { bestSize = size; best = cur; }
  }
  const out = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) out[i] = lab[i] === best ? 1 : 0;
  return out;
}
function traceOuter(m, W, H) {
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
  const fg = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
  const dirOf = (dx, dy) => { for (let i = 0; i < 8; i++) if (DX[i] === dx && DY[i] === dy) return i; return 4; };
  let start = -1; for (let i = 0; i < W * H; i++) if (m[i]) { start = i; break; }
  if (start < 0) return [];
  const sx = start % W, sy = (start / W) | 0;
  let cx = sx, cy = sy, b = 4, first = null; const pts = [{ x: sx, y: sy }];
  for (let it = 0; it < 400000; it++) {
    let f = -1;
    for (let i = 1; i <= 8; i++) { const d = (b + i) % 8; if (fg(cx + DX[d], cy + DY[d])) { f = d; break; } }
    if (f < 0) break;
    const pd = (f + 7) % 8, bx = cx + DX[pd], by = cy + DY[pd], nx = cx + DX[f], ny = cy + DY[f];
    if (cx === sx && cy === sy && first && nx === first.x && ny === first.y) break;
    if (!first) first = { x: nx, y: ny };
    b = dirOf(bx - nx, by - ny); cx = nx; cy = ny; pts.push({ x: cx, y: cy });
  }
  if (pts.length > 1 && pts[pts.length - 1].x === sx && pts[pts.length - 1].y === sy) pts.pop();
  return pts;
}
function smoothClosed(pts, r) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0; for (let k = -r; k <= r; k++) { const p = pts[(i + k + n) % n]; x += p.x; y += p.y; }
    out.push({ x: x / (2 * r + 1), y: y / (2 * r + 1) });
  }
  return out;
}
function rasterToCtrl(drawFn, size, eps) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.fillStyle = '#000'; drawFn(g, size);
  const d = g.getImageData(0, 0, size, size).data, m = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  const pts = traceOuter(largestComponent(m, size, size), size, size);
  if (pts.length < 8) return null;
  return rdpClosed(smoothClosed(pts, 2), eps);
}

/* ---------- presets ---------- */
function octopusCtrl() {
  return rasterToCtrl((g, S2) => {
    const cx = S2 / 2;
    g.beginPath(); g.ellipse(cx, 205, 118, 138, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(cx, 300, 100, 70, 0, 0, TAU); g.fill();
    const lens = [235, 250, 240, 215, 215, 240, 250, 235], curl = [-1, -1, 1, 1, -1, -1, 1, 1];
    for (let i = 0; i < 8; i++) {
      let x = cx + (i - 3.5) * 20, y = 312, th = Math.PI + 0.3 - i * (Math.PI + 0.6) / 7;
      const L = lens[i];
      for (let s = 0; s <= L; s++) {
        const u = s / L, w = 30 * (1 - 0.82 * u) + 1.4;
        g.beginPath(); g.arc(x, y, w / 2, 0, TAU); g.fill();
        th += curl[i] * 0.07 * Math.pow(u, 4) * (1 + 0.6 * u) + 0.005 * Math.sin(u * 7 + i * 1.3);
        x += Math.cos(th); y += Math.sin(th);
      }
    }
  }, 720, 1.1);
}
function heartCtrl() {
  const p = []; for (let i = 0; i < 48; i++) { const t = TAU * i / 48;
    p.push({ x: 16 * Math.sin(t) ** 3, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) }); }
  return p;
}
function starCtrl() {
  const v = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.42 : 1, a = -Math.PI / 2 + i * Math.PI / 5; v.push({ x: r * Math.cos(a), y: r * Math.sin(a) }); }
  const p = []; for (let i = 0; i < 10; i++) { const a = v[i], b = v[(i + 1) % 10];
    for (let k = 0; k < 4; k++) p.push({ x: a.x + (b.x - a.x) * k / 4, y: a.y + (b.y - a.y) * k / 4 }); }
  return p;
}
function letterCtrl(txt) {
  return rasterToCtrl((g, S2) => {
    let fs = S2 * 0.78; g.font = `600 ${fs}px "Instrument Sans", Arial, sans-serif`;
    const w = g.measureText(txt).width; if (w > S2 * 0.86) { fs *= S2 * 0.86 / w; g.font = `600 ${fs}px "Instrument Sans", Arial, sans-serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, S2 / 2, S2 / 2);
  }, 640, 1.0);
}

/* ---------- target, fit, arms ---------- */
function setShape(raw) {
  if (!raw || raw.length < 4) return;
  if (S.ctrl.length) pushHistory();
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of raw) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
  const s = Math.min(BOX.w / ((maxX - minX) || 1), BOX.h / ((maxY - minY) || 1)), cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  S.ctrl = raw.map(p => ({ x: TC.x + (p.x - cx) * s, y: TC.y + (p.y - cy) * s }));
  S.edits.x.clear(); S.edits.y.clear(); S.extra.x = []; S.extra.y = []; S.sel = null; S.t = 0;
  refit(); autoPlace();
}
function buildTarget() {
  const P = S.ctrl, n = P.length, dense = [];
  for (let i = 0; i < n; i++) crSeg(P[(i - 1 + n) % n], P[i], P[(i + 1) % n], P[(i + 2) % n], dense);
  resampleClosed(dense, M, S.tx, S.ty);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let j = 0; j < M; j++) { minX = Math.min(minX, S.tx[j]); maxX = Math.max(maxX, S.tx[j]); minY = Math.min(minY, S.ty[j]); maxY = Math.max(maxY, S.ty[j]); }
  S.bbox = { minX, maxX, minY, maxY }; S.height = (maxY - minY) || 1;
}
function fit() {
  const X = S.tx, Y = S.ty; let sx = 0, sy = 0;
  for (let j = 0; j < M; j++) { sx += X[j]; sy += Y[j]; }
  S.a0 = sx / M; S.c0 = sy / M;
  for (let k = 1; k <= KMAX; k++) {
    let ac = 0, as = 0, cc = 0, cs = 0, idx = 0;
    for (let j = 0; j < M; j++) {
      const c = COS[idx], s = SIN[idx];
      ac += X[j] * c; as += X[j] * s; cc += Y[j] * c; cs += Y[j] * s;
      idx += k; if (idx >= M) idx -= M;
    }
    S.fa[k] = 2 * ac / M; S.fb[k] = 2 * as / M; S.fc[k] = 2 * cc / M; S.fd[k] = 2 * cs / M;
  }
}
function rebuildArms() {
  for (const ax of ['x', 'y']) {
    const A = [], E = S.edits[ax], fa = ax === 'x' ? S.fa : S.fc, fb = ax === 'x' ? S.fb : S.fd;
    for (let k = 1; k <= S.N; k++) {
      if (E.has(k)) { const e = E.get(k); if (e !== 'removed') A.push(e); }
      else A.push({ axis: ax, k, a: fa[k], b: fb[k], src: k, custom: false });
    }
    for (const e of S.extra[ax]) A.push(e);
    S.arms[ax] = A;
  }
  recompute();
}
function refit() { buildTarget(); fit(); rebuildArms(); }
function recompute() {
  const rx = S.rx, ry = S.ry; rx.fill(S.a0); ry.fill(S.c0);
  for (const [ax, out] of [['x', rx], ['y', ry]]) {
    for (const arm of S.arms[ax]) {
      const k = arm.k % M, a = arm.a, b = arm.b; if (!a && !b) continue; let idx = 0;
      for (let j = 0; j < M; j++) { out[j] += a * COS[idx] + b * SIN[idx]; idx += k; if (idx >= M) idx -= M; }
    }
    S.sorted[ax] = S.arms[ax].slice().sort((p, q) => Math.hypot(q.a, q.b) - Math.hypot(p.a, p.b));
  }
  let e = 0; for (let j = 0; j < M; j++) e = Math.max(e, Math.hypot(rx[j] - S.tx[j], ry[j] - S.ty[j]));
  S.err = e / S.height;
  updateReadouts();
}
function autoPlace() {
  const r1 = ax => S.sorted[ax].length ? Math.hypot(S.sorted[ax][0].a, S.sorted[ax][0].b) : 40;
  const rx = r1('x'), ry = r1('y');
  S.xY = Math.max(rx + 25, Math.min(S.bbox.minY - rx - 55, 330));
  S.yX = Math.max(ry + 25, Math.min(S.bbox.minX - ry - 55, 280));
}
function chain(ax, t) {
  let x = ax === 'x' ? S.a0 : S.yX, y = ax === 'x' ? S.xY : S.c0;
  const pts = [{ x, y, arm: null, R: 0 }];
  for (const arm of S.sorted[ax]) {
    const R = Math.hypot(arm.a, arm.b), th = arm.k * t - Math.atan2(arm.b, arm.a);
    if (ax === 'x') { x += R * Math.cos(th); y += R * Math.sin(th); }
    else { x -= R * Math.sin(th); y += R * Math.cos(th); }
    pts.push({ x, y, arm, R });
  }
  return pts;
}
function markCustom(arm) {
  if (arm.custom) return; arm.custom = true;
  if (arm.src != null) S.edits[arm.axis].set(arm.src, arm);
}
function setArmFromPoint(arm, p) {
  const ch = chain(arm.axis, S.t), i = ch.findIndex(q => q.arm === arm); if (i < 1) return;
  const base = ch[i - 1], vx = p.x - base.x, vy = p.y - base.y, R = Math.hypot(vx, vy);
  const th = arm.axis === 'x' ? Math.atan2(vy, vx) : Math.atan2(-vx, vy), phi = arm.k * S.t - th;
  markCustom(arm); arm.a = R * Math.cos(phi); arm.b = R * Math.sin(phi); recompute();
}
function changeK(arm, d) { pushHistory('k'); markCustom(arm); arm.k = Math.max(1, Math.min(400, arm.k + d)); recompute(); }
function removeArm(arm) {
  pushHistory();
  if (arm.src != null) S.edits[arm.axis].set(arm.src, 'removed');
  else S.extra[arm.axis] = S.extra[arm.axis].filter(e => e !== arm);
  if (S.sel === arm) S.sel = null; rebuildArms();
}
function addArm(ax) {
  pushHistory();
  const k = Math.min(400, Math.max(0, ...S.arms[ax].map(a => a.k)) + 1), ph = Math.random() * TAU;
  const arm = { axis: ax, k, a: 18 * Math.cos(ph), b: 18 * Math.sin(ph), src: null, custom: true };
  S.extra[ax].push(arm); S.sel = arm; rebuildArms();
}

/* ---------- undo history ---------- */
const hist = []; let lastPush = { tag: null, time: 0 };
function snapshot() {
  const cp = a => ({ ...a });
  const ed = ax => [...S.edits[ax]].map(([k, v]) => [k, v === 'removed' ? v : cp(v)]);
  return { ctrl: S.ctrl.map(cp), edits: { x: ed('x'), y: ed('y') }, extra: { x: S.extra.x.map(cp), y: S.extra.y.map(cp) }, N: S.N, xY: S.xY, yX: S.yX,
    shape: (document.querySelector('#fp-shapes .btn.on') || {}).dataset?.shape || null };
}
function pushHistory(tag) {
  const now = performance.now();
  if (tag && tag === lastPush.tag && now - lastPush.time < 700) { lastPush.time = now; return; }
  lastPush = { tag: tag || null, time: now };
  hist.push(snapshot()); if (hist.length > 100) hist.shift(); syncUndo();
}
function undo() {
  const s = hist.pop(); if (!s) return;
  S.ctrl = s.ctrl; S.edits.x = new Map(s.edits.x); S.edits.y = new Map(s.edits.y);
  S.extra = s.extra; S.N = s.N; S.xY = s.xY; S.yX = s.yX; S.sel = null; S.drag = null;
  $('fp-nRange').value = S.N; lastPush = { tag: null, time: 0 };
  markShape(s.shape); refit(); syncUndo();
}
function syncUndo() { const b = $('fp-undo'); if (b) b.disabled = !hist.length; }

/* ---------- readouts ---------- */
const selBox = $('fp-selBox');
function updateReadouts() {
  $('fp-nOut').textContent = S.N;
  S.fDirty = true;
  $('fp-nDown').disabled = S.N <= 1; $('fp-nUp').disabled = S.N >= 200;
  $('fp-errOut').textContent = (S.err * 100).toFixed(S.err < 0.1 ? 2 : 1) + '%';
  const a = S.sel; if (a && !S.arms[a.axis].includes(a)) S.sel = null;
  if (!S.sel) { selBox.innerHTML = 'Select a joint on either chain to adjust it here.'; return; }
  selBox.innerHTML = `<div><span class="tag ${a.axis}">${a.axis}</span> joint, frequency <b>k = ${a.k}</b>, radius <b>${Math.hypot(a.a, a.b).toFixed(1)}</b></div>
    <div class="row" style="margin-top:6px"><button class="btn sm" data-act="km">Lower k</button><button class="btn sm" data-act="kp">Raise k</button><button class="btn sm" data-act="rm">Remove joint</button></div>`;
}
selBox.addEventListener('click', e => {
  const act = e.target.dataset && e.target.dataset.act; if (!act || !S.sel) return;
  if (act === 'km') changeK(S.sel, -1); else if (act === 'kp') changeK(S.sel, 1); else removeArm(S.sel);
});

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
function strokePath(X, Y, from, to, close) {
  ctx.beginPath(); ctx.moveTo(X[from], Y[from]);
  for (let j = from + 1; j <= to; j++) ctx.lineTo(X[j], Y[j]);
  if (close) ctx.closePath();
}
function drawMachine(pts, col, px) {
  const R1 = pts.length > 1 ? pts[1].R || 1 : 1;
  for (let i = 1; i < pts.length; i++) {
    const b = pts[i - 1], p = pts[i];
    if (S.show.circles && p.R * view.s > 0.8) {
      ctx.globalAlpha = i === 1 ? 0.95 : Math.max(0.22, 0.6 * Math.pow(p.R / R1, 0.25));
      ctx.strokeStyle = col; ctx.lineWidth = (i === 1 ? 2.2 : 1) * px;
      ctx.beginPath(); ctx.arc(b.x, b.y, p.R, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 0.75; ctx.strokeStyle = C.muted; ctx.lineWidth = 1 * px;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(p.x, p.y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const si = S.sel ? pts.findIndex(q => q.arm === S.sel) : -1;
  if (si > 0) {
    const b = pts[si - 1], p = pts[si], r = Math.max(p.R, 4 * px);
    const editing = S.drag && S.drag.type === 'joint' && S.drag.arm === S.sel;
    ctx.globalAlpha = editing ? 0.18 : 0.1; ctx.fillStyle = C.trace;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = C.trace; ctx.lineWidth = (editing ? 3.2 : 2.2) * px;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2 * px; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.fillStyle = C.trace; ctx.beginPath(); ctx.arc(b.x, b.y, 2.6 * px, 0, TAU); ctx.fill();
    ctx.font = `600 ${13 * px}px "Instrument Sans", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`k = ${p.arm.k}`, p.x + 11 * px, p.y - 11 * px);
  }
  const hi = S.hover && S.hover !== S.sel ? pts.findIndex(q => q.arm === S.hover) : -1;
  if (hi > 0) {
    const b = pts[hi - 1], p = pts[hi];
    ctx.globalAlpha = 0.85; ctx.strokeStyle = C.trace; ctx.lineWidth = 1.8 * px; ctx.setLineDash([5 * px, 4 * px]);
    ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(p.R, 4 * px), 0, TAU); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (p.arm === S.sel) { ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * px; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * px, 0, TAU); ctx.stroke(); }
    else if (p.arm.custom) { ctx.strokeStyle = C.trace; ctx.lineWidth = 1.5 * px; ctx.beginPath(); ctx.arc(p.x, p.y, 5 * px, 0, TAU); ctx.stroke(); }
  }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, 3.5 * px, 0, TAU); ctx.fill();
  const tip = pts[pts.length - 1]; ctx.beginPath(); ctx.arc(tip.x, tip.y, 4.5 * px, 0, TAU); ctx.fill();
}
function draw() {
  const { dpr, s, ox, oy, w, h } = view; if (!w) return;
  const px = 1 / s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  if (S.show.fill) { strokePath(S.tx, S.ty, 0, M - 1, true); ctx.fillStyle = C.fill; ctx.fill(); }
  if (S.show.full) {
    strokePath(S.rx, S.ry, 0, M - 1, true); ctx.globalAlpha = 0.4; ctx.strokeStyle = C.trace; ctx.lineWidth = 1.5 * px; ctx.stroke(); ctx.globalAlpha = 1;
  }
  const cx = chain('x', S.t), cy = chain('y', S.t), pen = { x: cx[cx.length - 1].x, y: cy[cy.length - 1].y };
  const idx = Math.min(M - 1, Math.floor(S.t / TAU * M));
  strokePath(S.rx, S.ry, 0, idx, false); ctx.lineTo(pen.x, pen.y);
  ctx.strokeStyle = C.trace; ctx.lineWidth = 3.2 * px; ctx.stroke();

  if (S.mode === 'edit') {
    ctx.fillStyle = C.ink;
    for (const p of S.ctrl) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * px, 0, TAU); ctx.fill(); }
    if (S.drag && S.drag.type === 'pt') { const p = S.ctrl[S.drag.i]; ctx.strokeStyle = C.trace; ctx.lineWidth = 2 * px; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * px, 0, TAU); ctx.stroke(); }
  }

  ctx.setLineDash([8 * px, 7 * px]); ctx.lineWidth = 1.5 * px;
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = C.x; ctx.beginPath(); ctx.moveTo(pen.x, cx[cx.length - 1].y); ctx.lineTo(pen.x, pen.y); ctx.stroke();
  ctx.strokeStyle = C.y; ctx.beginPath(); ctx.moveTo(cy[cy.length - 1].x, pen.y); ctx.lineTo(pen.x, pen.y); ctx.stroke();
  ctx.setLineDash([]); ctx.globalAlpha = 1;

  drawMachine(cx, C.x, px); drawMachine(cy, C.y, px);

  ctx.fillStyle = C.pen; ctx.beginPath(); ctx.arc(pen.x, pen.y, 5 * px, 0, TAU); ctx.fill();

  ctx.fillStyle = C.trace; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = '400 66px "STIX Two Text", "Times New Roman", serif';
  const ly = Math.min(975, S.bbox.maxY + 90); ctx.fillText(String(S.N), TC.x, ly);
  const nCustom = S.extra.x.length + S.extra.y.length + [...S.edits.x.values(), ...S.edits.y.values()].length;
  if (nCustom) { ctx.font = '400 17px "Instrument Sans", sans-serif'; ctx.fillStyle = C.muted;
    ctx.fillText(`with ${nCustom} hand-tuned joint${nCustom > 1 ? 's' : ''}`, TC.x, ly + 26); }

  if (S.drawing && S.drawing.length > 1) {
    ctx.beginPath(); ctx.moveTo(S.drawing[0].x, S.drawing[0].y);
    for (const p of S.drawing) ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5 * px; ctx.stroke();
  }
}

/* ---------- pointer interaction ---------- */
function toWorld(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left - view.ox) / view.s, y: (e.clientY - r.top - view.oy) / view.s };
}
function hit(p) {
  const px = 1 / view.s;
  if (S.mode === 'edit') {
    let bi = -1, bd = 10 * px;
    S.ctrl.forEach((q, i) => { const d = dist(p, q); if (d < bd) { bd = d; bi = i; } });
    if (bi >= 0) return { type: 'pt', i: bi };
  }
  let best = null, bd = 12 * px;
  for (const ax of ['x', 'y']) {
    const ch = chain(ax, S.t);
    for (let i = 1; i < ch.length; i++) { const d = dist(p, ch[i]); if (d < bd) { bd = d; best = { type: 'joint', arm: ch[i].arm }; } }
    const d0 = dist(p, ch[0]); if (d0 < Math.max(bd, 14 * px)) { bd = d0; best = { type: 'anchor', ax }; }
  }
  const pen = { x: chain('x', S.t).at(-1).x, y: chain('y', S.t).at(-1).y };
  if (dist(p, pen) < Math.max(bd, 14 * px)) best = { type: 'pen' };
  return best;
}
let lastTap = { time: 0, x: 0, y: 0 };
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); const p = toWorld(e);
  if (S.mode === 'draw') { S.drawing = [p]; return; }
  const now = performance.now(), dbl = now - lastTap.time < 330 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 16;
  lastTap = dbl ? { time: 0, x: 0, y: 0 } : { time: now, x: e.clientX, y: e.clientY };
  const h = hit(p);
  if (dbl) {
    if (h && h.type === 'pt') { if (S.ctrl.length > 4) { pushHistory(); S.ctrl.splice(h.i, 1); refit(); } }
    else if (h && h.type === 'joint') removeArm(h.arm);
    else if (S.mode === 'edit') {
      let bi = -1, bd = 22 / view.s; const n = S.ctrl.length;
      for (let i = 0; i < n; i++) { const d = segDist(p, S.ctrl[i], S.ctrl[(i + 1) % n]); if (d < bd) { bd = d; bi = i; } }
      if (bi >= 0) { pushHistory(); S.ctrl.splice(bi + 1, 0, p); refit(); }
    }
    S.drag = null; return;
  }
  if (!h) return;
  S.drag = { ...h, wasPlaying: S.playing };
  if (h.type === 'joint') { S.sel = h.arm; S.playing = false; updateReadouts(); }
  if (h.type === 'pen') S.playing = false;
  cv.style.cursor = 'grabbing';
});
cv.addEventListener('pointermove', e => {
  const p = toWorld(e);
  if (S.mode === 'draw') {
    cv.style.cursor = 'crosshair';
    if (S.drawing && dist(p, S.drawing[S.drawing.length - 1]) > 2 / view.s) S.drawing.push(p);
    return;
  }
  const d = S.drag;
  if (!d) { const h = hit(p); cv.style.cursor = h ? 'grab' : 'default'; return; }
  if (!d.pushed && d.type !== 'pen') { pushHistory(); d.pushed = true; }
  if (d.type === 'joint') setArmFromPoint(d.arm, p);
  else if (d.type === 'anchor') { if (d.ax === 'x') S.xY = Math.max(20, Math.min(980, p.y)); else S.yX = Math.max(20, Math.min(980, p.x)); }
  else if (d.type === 'pt') { S.ctrl[d.i] = p; S.dirty = true; }
  else if (d.type === 'pen') {
    let bi = 0, bd = Infinity;
    for (let j = 0; j < M; j++) { const dd = (S.rx[j] - p.x) ** 2 + (S.ry[j] - p.y) ** 2; if (dd < bd) { bd = dd; bi = j; } }
    S.t = bi / M * TAU;
  }
});
function endPointer() {
  if (S.mode === 'draw' && S.drawing) {
    const pts = S.drawing; S.drawing = null;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const q of pts) { minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); minY = Math.min(minY, q.y); maxY = Math.max(maxY, q.y); }
    if (pts.length > 12 && Math.max(maxX - minX, maxY - minY) > 40) {
      setShape(rdpClosed(pts, 1.2)); setMode('fp-play'); markShape(null);
    }
    return;
  }
  if (S.drag) { if (S.drag.type === 'joint' || S.drag.type === 'pen') S.playing = S.drag.wasPlaying; S.drag = null; syncPlay(); }
  cv.style.cursor = 'default';
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);
cv.addEventListener('wheel', e => {
  const h = hit(toWorld(e));
  if (h && h.type === 'joint') { e.preventDefault(); S.sel = h.arm; changeK(h.arm, e.deltaY < 0 ? 1 : -1); }
}, { passive: false });
cv.addEventListener('contextmenu', e => { if (S.mode === 'edit') e.preventDefault(); });

/* ---------- panel controls ---------- */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.3v11.4a.8.8 0 0 0 1.2.7l8.8-5.7a.8.8 0 0 0 0-1.4L5.2 1.6A.8.8 0 0 0 4 2.3z"/></svg>';
function syncPlay() {
  const b = $('fp-play'); b.innerHTML = S.playing ? ICON_PAUSE : ICON_PLAY;
  b.setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); b.title = (S.playing ? 'Pause' : 'Play') + ' (Space)';
}
$('fp-play').onclick = () => { S.playing = !S.playing; syncPlay(); };
$('fp-undo').onclick = undo;
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && e.target.id !== 'fp-letter') { e.preventDefault(); undo(); }
  else if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); S.playing = !S.playing; syncPlay(); }
});
$('fp-speed').oninput = e => { S.speed = +e.target.value; };
function setN(n) {
  n = Math.max(1, Math.min(200, Math.round(n))); if (n === S.N) return;
  pushHistory('N'); S.N = n; $('fp-nRange').value = n; rebuildArms();
}
$('fp-nRange').oninput = e => setN(+e.target.value);
$('fp-nDown').onclick = () => setN(S.N - 1);
$('fp-nUp').onclick = () => setN(S.N + 1);
function markShape(name) { document.querySelectorAll('#fp-shapes .btn').forEach(b => b.classList.toggle('on', b.dataset.shape === name)); }
document.querySelectorAll('#fp-shapes .btn').forEach(b => b.onclick = () => {
  const n = b.dataset.shape; setShape(n === 'octopus' ? octopusCtrl() : n === 'heart' ? heartCtrl() : starCtrl()); markShape(n);
});
$('fp-letterBtn').onclick = async () => {
  const txt = $('fp-letter').value.trim() || 'S';
  try { await document.fonts.load('600 100px "Instrument Sans"'); } catch (_) {}
  const c = letterCtrl(txt); if (c) { setShape(c); markShape(null); }
};
$('fp-letter').addEventListener('keydown', e => { if (e.key === 'Enter') $('fp-letterBtn').click(); });
function setMode(m) {
  S.mode = m;
  $('fp-drawBtn').setAttribute('aria-pressed', m === 'draw'); $('fp-editBtn').setAttribute('aria-pressed', m === 'edit');
  $('fp-hint').classList.toggle('show', m === 'draw');
}
$('fp-drawBtn').onclick = () => setMode(S.mode === 'draw' ? 'fp-play' : 'draw');
$('fp-editBtn').onclick = () => setMode(S.mode === 'edit' ? 'fp-play' : 'edit');
$('fp-addX').onclick = () => addArm('x');
$('fp-addY').onclick = () => addArm('y');
$('fp-resetJ').onclick = () => { pushHistory(); S.edits.x.clear(); S.edits.y.clear(); S.extra.x = []; S.extra.y = []; S.sel = null; rebuildArms(); };
$('fp-cCircles').onchange = e => S.show.circles = e.target.checked;
$('fp-cFill').onchange = e => S.show.fill = e.target.checked;
$('fp-cFull').onchange = e => S.show.full = e.target.checked;

/* ---------- formula panel ---------- */
const TOP = 6; S.fexp = false; S.hover = null;
function termHTML(ax, i, arm) {
  const r = Math.hypot(arm.a, arm.b), ph = Math.atan2(arm.b, arm.a);
  const kt = arm.k === 1 ? '<i>t</i>' : `${arm.k}<i>t</i>`;
  const ps = Math.abs(ph) < 0.005 ? '' : (ph > 0 ? ` − ${ph.toFixed(2)}` : ` + ${(-ph).toFixed(2)}`);
  const cls = 'term' + (arm.custom ? ' custom' : '') + (arm === S.sel ? ' sel' : '');
  return `<span class="${cls}" data-ax="${ax}" data-i="${i}">+ ${r.toFixed(1)} cos(${kt}${ps})</span>`;
}
function renderFormula() {
  let h = '';
  for (const ax of ['x', 'y']) {
    const arr = S.sorted[ax], c = ax === 'x' ? S.a0 : S.c0;
    const list = S.fexp ? arr : arr.slice(0, TOP);
    const si = S.sel && S.sel.axis === ax ? arr.indexOf(S.sel) : -1, extraSel = !S.fexp && si >= TOP;
    h += `<div class="line"><span class="lhs ${ax}">${ax}(<i>t</i>)</span> = ${c.toFixed(1)} `;
    list.forEach((arm, i) => { h += termHTML(ax, i, arm) + ' '; });
    if (extraSel) h += ` <span class="dots">…</span> ` + termHTML(ax, si, S.sel);
    const rest = arr.length - list.length - (extraSel ? 1 : 0);
    if (rest > 0) h += ` <span class="rest">+ ${rest} smaller term${rest > 1 ? 's' : ''}</span>`;
    h += '</div>';
  }
  if (S.sorted.x.length > TOP || S.sorted.y.length > TOP)
    h += `<button class="more" id="fxMore">${S.fexp ? 'Show only the largest terms' : 'Show all terms'}</button>`;
  $('fp-fx').innerHTML = h;
}
const fxEl = $('fp-fx');
fxEl.addEventListener('click', e => {
  if (e.target.closest('#fxMore')) { S.fexp = !S.fexp; renderFormula(); return; }
  const t = e.target.closest('.term'); if (!t) return;
  const arm = S.sorted[t.dataset.ax][+t.dataset.i]; if (!arm) return;
  S.sel = arm; updateReadouts();
});
fxEl.addEventListener('mouseover', e => {
  const t = e.target.closest('.term');
  S.hover = t ? S.sorted[t.dataset.ax][+t.dataset.i] || null : null;
});
fxEl.addEventListener('mouseleave', () => { S.hover = null; });

function texFormula() {
  const f = ax => {
    let s = `${ax}(t) = ${(ax === 'x' ? S.a0 : S.c0).toFixed(2)}`;
    for (const a of S.sorted[ax]) {
      const r = Math.hypot(a.a, a.b), ph = Math.atan2(a.b, a.a);
      s += ` + ${r.toFixed(3)}\\cos(${a.k === 1 ? '' : a.k}t ${ph >= 0 ? '-' : '+'} ${Math.abs(ph).toFixed(4)})`;
    }
    return s;
  };
  return `${f('x')}\n${f('y')}`;
}
function desmosFormula() {
  const part = (ax, sign) => {
    let s = '';
    for (const a of S.sorted[ax]) {
      const r = sign * Math.hypot(a.a, a.b), ph = Math.atan2(a.b, a.a);
      s += `${r >= 0 ? '+' : '-'}${Math.abs(r).toFixed(3)}\\cos(${2 * a.k}\\pi t${ph >= 0 ? '-' : '+'}${Math.abs(ph).toFixed(4)})`;
    }
    return s.replace(/^\+/, '') || '0';
  };
  return `\\left(${part('x', 1)},${part('y', -1)}\\right)`;
}
async function copyText(txt, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; }
  catch (_) {
    const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (__) {}
    ta.remove();
  }
  const label = btn.dataset.label || btn.textContent; btn.dataset.label = label;
  btn.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(() => { btn.textContent = label; }, 1500);
}
$('fp-copyTex').onclick = e => copyText(texFormula(), e.currentTarget);
$('fp-copyDesmos').onclick = e => copyText(desmosFormula(), e.currentTarget);

/* ---------- loop ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) { S.speed = 0.35; $('fp-speed').value = 0.35; }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.dirty) { S.dirty = false; refit(); }
  if (S.fDirty) { S.fDirty = false; renderFormula(); }
  if (S.playing) { S.t += dt * S.speed * TAU / 10; if (S.t >= TAU) S.t -= TAU; }
  draw(); requestAnimationFrame(frame);
}
readColors(); resize();
setShape(octopusCtrl());
syncPlay(); syncUndo(); updateReadouts();
document.fonts && document.fonts.ready.then(() => {});
requestAnimationFrame(frame);
}
