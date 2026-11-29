// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-times-circle');
const $ = id => document.getElementById(id);
const cv = document.getElementById('tc-cv'), ctx = cv.getContext('2d'), stage = document.getElementById('tc-stage');
const view = { dpr: 1, w: 0, h: 0 };
let C = {}, dark = true;
const S = { N: 200, m: 2, playing: false, speed: 1, color: 'rainbow', points: true, sel: null };

function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'line', 'accent']) C[k] = cs.getPropertyValue('--' + k).trim();
  const h = C.bg.replace('#', ''), n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  dark = ((n >> 16 & 255) + (n >> 8 & 255) + (n & 255)) / 3 < 128;
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

function resize() {
  const r = stage.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
}
new ResizeObserver(resize).observe(stage);
const geo = () => { const top = 64, R = Math.max(40, Math.min(view.w, view.h - top - 50) / 2 - 34); return { cx: view.w / 2, cy: top + (view.h - top - 50) / 2 + 6, R }; };
const ang = v => Math.PI + 2 * Math.PI * v / S.N;
const isWhole = () => Math.abs(S.m - Math.round(S.m)) < 1e-9;

function orbit(k) {
  const m = Math.round(S.m), N = S.N, seen = new Map(), seq = [];
  let v = k;
  while (!seen.has(v) && seq.length <= N) { seen.set(v, seq.length); seq.push(v); v = (m * v) % N; }
  return { seq, cycleStart: seen.get(v), next: v };
}

function draw() {
  const { dpr, w, h } = view; if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
  const g = geo(), P = v => [g.cx + g.R * Math.cos(ang(v)), g.cy - g.R * Math.sin(ang(v))];
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R, 0, 2 * Math.PI); ctx.stroke();
  const alpha = Math.min(0.9, Math.max(0.22, 70 / S.N)), L = dark ? 64 : 42;
  ctx.lineWidth = S.N > 400 ? 0.8 : 1.1; ctx.globalAlpha = alpha;
  if (S.color === 'single') { ctx.strokeStyle = C.accent; ctx.beginPath(); }
  for (let k = 0; k < S.N; k++) {
    const a = P(k), b = P(S.m * k);
    if (S.color === 'rainbow') { ctx.strokeStyle = `hsl(${(360 * k / S.N).toFixed(1)},75%,${L}%)`; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    else { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  }
  if (S.color === 'single') ctx.stroke();
  ctx.globalAlpha = 1;
  if (S.points) {
    ctx.fillStyle = C.ink; const r = S.N > 300 ? 1.2 : S.N > 100 ? 1.8 : 2.8;
    for (let k = 0; k < S.N; k++) { const p = P(k); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 2 * Math.PI); ctx.fill(); }
    if (S.N <= 60) {
      ctx.fillStyle = C.muted; ctx.font = '12px "Instrument Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let k = 0; k < S.N; k++) { const a = ang(k); ctx.fillText(k, g.cx + (g.R + 16) * Math.cos(a), g.cy - (g.R + 16) * Math.sin(a)); }
    }
  }
  if (S.sel != null && S.sel < S.N && isWhole()) {
    const o = orbit(S.sel), pts = o.seq.map(P).concat([P(o.next)]);
    ctx.strokeStyle = C.bg; ctx.lineWidth = 6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = C.accent; ctx.lineWidth = 2.6; ctx.stroke();
    pts.forEach((p, i) => { ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(p[0], p[1], i === 0 ? 7 : 4, 0, 2 * Math.PI); ctx.fill(); });
  } else if (S.sel != null && S.sel < S.N) {
    const p = P(S.sel); ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 2 * Math.PI); ctx.stroke();
  }
  ctx.fillStyle = C.ink; ctx.font = 'italic 24px "STIX Two Text", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`k  →  ${S.m.toFixed(2)} · k   (mod ${S.N})`, w / 2, h - 18);
}

function ordinal(n) { return n === 2 ? 'cardioid' : n === 3 ? 'nephroid' : null; }
function updateUI() {
  $('tc-mOut').textContent = `m = ${S.m.toFixed(2)}`; $('tc-mBig').textContent = S.m.toFixed(2);
  if (document.activeElement !== $('tc-mIn')) $('tc-mIn').value = S.m;
  $('tc-nOut').textContent = S.N; $('tc-nIn').value = S.N; $('tc-nDown').disabled = S.N <= 2; $('tc-nUp').disabled = S.N >= 720;
  const mw = Math.round(S.m), whole = isWhole(), mod = ((mw % S.N) + S.N) % S.N;
  let t;
  if (!whole) t = `Between whole numbers the lines slide smoothly from one pattern to the next.`;
  else if (mod === 1) t = `<b>m ≡ 1 (mod ${S.N}):</b> every point is sent to itself, so there are no lines at all.`;
  else if (mod === 0) t = `<b>m ≡ 0 (mod ${S.N}):</b> every point is sent to 0, giving a starburst.`;
  else if (mw >= 2 && mw < S.N / 2) { const name = ordinal(mw); t = `<b>m = ${mw}:</b> the lines wrap a curve with ${mw - 1} cusp${mw > 2 ? 's' : ''}${name ? `, a ${name}` : ''}. More points make it sharper.`; }
  else t = `<b>m = ${mw}</b> acts like ${mod} here, since only the remainder mod ${S.N} matters.`;
  $('tc-curveOut').innerHTML = t;
  const oo = $('tc-orbitOut');
  if (S.sel == null || S.sel >= S.N) oo.textContent = 'No point selected.';
  else if (!whole) oo.textContent = `Point ${S.sel} is selected. Orbits need a whole-number m; press Whole +1 or Whole −1.`;
  else {
    const o = orbit(S.sel), len = o.seq.length - o.cycleStart, show = o.seq.slice(0, 12).join(' → ') + (o.seq.length > 12 ? ' → …' : ` → ${o.next}`);
    oo.innerHTML = o.cycleStart === 0 ? `${show}<br><b>Back to ${S.sel} after ${len} step${len > 1 ? 's' : ''}.</b>` : `${show}<br><b>Never returns to ${S.sel}; after ${o.cycleStart} step${o.cycleStart > 1 ? 's' : ''} it loops through ${len} point${len > 1 ? 's' : ''}.</b>`;
  }
}
function setM(m) { S.m = Math.max(0, Math.min(100, Math.round(m * 100) / 100)); updateUI(); }
function setN(n) { S.N = Math.max(2, Math.min(720, n)); updateUI(); }

const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.3v11.4a.8.8 0 0 0 1.2.7l8.8-5.7a.8.8 0 0 0 0-1.4L5.2 1.6A.8.8 0 0 0 4 2.3z"/></svg>';
function syncPlay() { $('tc-play').innerHTML = S.playing ? ICON_PAUSE : ICON_PLAY; $('tc-play').setAttribute('aria-label', S.playing ? 'Pause' : 'Let m grow'); }

cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = geo();
  const d = Math.hypot(x - g.cx, y - g.cy);
  if (Math.abs(d - g.R) > 26) { S.sel = null; updateUI(); return; }
  let a = Math.atan2(-(y - g.cy), x - g.cx) - Math.PI; a = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  S.sel = Math.round(a / (2 * Math.PI) * S.N) % S.N; updateUI();
});
cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect(), g = geo(), d = Math.hypot(e.clientX - r.left - g.cx, e.clientY - r.top - g.cy);
  cv.style.cursor = Math.abs(d - g.R) <= 26 ? 'pointer' : 'default';
});
$('tc-play').onclick = () => { S.playing = !S.playing; syncPlay(); };
$('tc-mDown').onclick = () => setM(S.m - 0.01);
$('tc-mUp').onclick = () => setM(S.m + 0.01);
$('tc-mPrev').onclick = () => setM(isWhole() ? Math.round(S.m) - 1 : Math.floor(S.m));
$('tc-mNext').onclick = () => setM(isWhole() ? Math.round(S.m) + 1 : Math.ceil(S.m));
$('tc-mIn').oninput = e => setM(+e.target.value);
document.querySelectorAll('#tc-mPresets .btn').forEach(b => b.onclick = () => { if (b.dataset.n) S.N = +b.dataset.n; S.playing = false; syncPlay(); setM(+b.dataset.m); });
$('tc-nIn').oninput = e => setN(+e.target.value);
$('tc-nDown').onclick = () => setN(S.N - 1);
$('tc-nUp').onclick = () => setN(S.N + 1);
$('tc-speed').oninput = e => { S.speed = +e.target.value; $('tc-spOut').textContent = S.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
document.querySelectorAll('#tc-colors .btn').forEach(b => b.onclick = () => { S.color = b.dataset.c; document.querySelectorAll('#tc-colors .btn').forEach(x => x.classList.toggle('on', x === b)); });
$('tc-cPoints').onchange = e => S.points = e.target.checked;
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === 'ArrowRight') { e.preventDefault(); $('tc-mUp').click(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); $('tc-mDown').click(); }
  else if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); $('tc-play').click(); }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.playing) { let m = S.m + dt * 0.25 * S.speed; if (m > 100) m = 0; S.m = m; updateUI(); }
  draw(); requestAnimationFrame(frame);
}
readColors(); resize(); updateUI(); syncPlay();
requestAnimationFrame(frame);
}
