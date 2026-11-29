// Moved unchanged from the original single-file app. Runs once, after markup.html is in the page.
export default function mount() {
const ROOT = document.getElementById('d-falling-ball');
const $ = id => document.getElementById(id);
const cv = document.getElementById('fb-cv'), ctx = cv.getContext('2d'), wrap = document.getElementById('fb-wrap');
const view = { dpr: 1, w: 0, h: 0 };
let C = {};
const DT = 0.01, CD = 0.47, FLOOR_H = 3, FLOORS = 20, MAXB = 20, VSTOP = 0.5, GRIP = 0.85;
const S = {
  floor: 10, r: 0.10, rho: 7800, col: '#9aa3ad', e: 0.65, g: 9.81, airRho: 1.2, planet: 'Earth', air: true, ghost: true, push: 0,
  speed: 1, state: 'ready', t: 0, acc: 0, ball: null, gball: null, path: [], gpath: [], landed: null, glanded: null,
  last: null, log: [], calcAcc: 0, bounces: [], rest: null
};
const STARS = Array.from({ length: 110 }, (_, i) => { const r = n => (((Math.sin(i * 91.7 + n * 13.3) * 43758.5453) % 1) + 1) % 1; return [r(1), r(2), 0.5 + r(3) * 1.3]; });

function readColors() {
  const cs = getComputedStyle(ROOT);
  for (const k of ['bg', 'ink', 'muted', 'line', 'accent', 'tower', 'window', 'ghost', 'sel']) C[k] = cs.getPropertyValue('--' + k).trim();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function isDark() { const h = C.bg.replace('#', ''), n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16); return ((n >> 16 & 255) + (n >> 8 & 255) + (n & 255)) / 3 < 128; }

/* ---------- physics ---------- */
const height = () => S.floor * FLOOR_H;
const volume = () => 4 / 3 * Math.PI * S.r ** 3;
const mass = () => S.rho * volume();
const area = () => Math.PI * S.r ** 2;
const airK = ghost => (S.air && !ghost && S.airRho > 0) ? 0.5 * S.airRho * CD * area() / mass() : 0;
function newBall() { return { x: 0, y: height(), vx: S.push, vy: 0 }; }
function step(b, ghost) {
  const k = airK(ghost), v = Math.hypot(b.vx, b.vy);
  const ax = -k * v * b.vx, ay = -S.g - k * v * b.vy;
  const before = { t: S.t, y: b.y, vx: b.vx, vy: b.vy, v, ax, ay, fair: k * v * v * mass() };
  b.vx += ax * DT; b.vy += ay * DT; b.x += b.vx * DT; b.y += b.vy * DT;
  return before;
}
function reset() {
  S.state = 'ready'; S.t = 0; S.acc = 0; S.ball = newBall(); S.gball = newBall();
  S.path = [{ x: 0, y: height(), t: 0 }]; S.gpath = [{ x: 0, y: height(), t: 0 }];
  S.landed = null; S.glanded = null; S.last = null; S.bounces = []; S.rest = null;
  S.log = [{ t: 0, y: height(), v: S.push }];
  syncPlay(); renderCalc();
}
function advance() {
  if (S.state === 'done') return false;
  S.last = step(S.ball, false);
  if (!S.glanded) step(S.gball, true);
  S.t = Math.round((S.t + DT) * 1e6) / 1e6;
  const b = S.ball;
  if (b.y <= 0 && b.vy < 0) {
    const f = S.last.y / (S.last.y - b.y), tImp = S.t - DT * (1 - f);
    b.x -= b.vx * DT * (1 - f); b.y = 0;
    const vin = -b.vy, vout = S.e * vin;
    if (!S.landed) S.landed = { t: tImp, v: Math.hypot(b.vx, b.vy), x: b.x };
    S.bounces.push({ n: S.bounces.length + 1, t: tImp, vin, vout, x: b.x, peak: 0, stopped: false, vxin: b.vx, vxout: b.vx * GRIP });
    if (vout < VSTOP || S.bounces.length >= MAXB) {
      S.bounces[S.bounces.length - 1].stopped = true;
      b.vy = 0; b.vx = 0; S.state = 'done'; S.rest = { t: tImp, x: b.x };
    } else { b.vy = vout; b.vx *= GRIP; }
  }
  if (S.bounces.length) { const B = S.bounces[S.bounces.length - 1]; B.peak = Math.max(B.peak, b.y); }
  S.path.push({ x: b.x, y: b.y, t: S.t });
  const gb = S.gball;
  if (!S.glanded) { if (gb.y <= 0) { S.glanded = { t: S.t, v: Math.hypot(gb.vx, gb.vy) }; gb.y = 0; } S.gpath.push({ x: gb.x, y: gb.y, t: S.t }); }
  if (Math.abs(S.t / 0.5 - Math.round(S.t / 0.5)) < 1e-6) { S.log.push({ t: S.t, y: b.y, v: Math.hypot(b.vx, b.vy) }); if (S.log.length > 40) S.log.shift(); }
  return true;
}

/* ---------- number formatting ---------- */
function num(v, sig = 3) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e5 || a < 1e-3) { const [m, e] = v.toExponential(sig - 1).split('e'); return `${m} × 10<sup>${(+e).toString().replace('-', '−')}</sup>`; }
  const d = Math.max(0, sig - 1 - Math.floor(Math.log10(a)));
  return (+v.toFixed(d)).toLocaleString('en-GB', { maximumFractionDigits: d });
}
function speedWords(kmh) {
  if (kmh < 8) return 'about walking speed';
  if (kmh < 25) return 'as fast as a bicycle';
  if (kmh < 55) return 'as fast as a car in town';
  if (kmh < 135) return 'as fast as a car on the motorway';
  if (kmh < 320) return 'as fast as a high-speed train';
  return 'faster than a racing car';
}

/* ---------- calculations block ---------- */
const card = (title, why, lines) => `<section class="ccard"><h3>${title}</h3>${why ? `<p class="cwhy">${why}</p>` : ''}${lines.map(l => `<div class="cline">${l}</div>`).join('')}</section>`;
const V = s => `<span class="cv">${s}</span>`;
const R = s => `<b class="cres">${s}</b>`;
function renderCalc() {
  const r = S.r, vol = volume(), m = mass(), A = area(), W = m * S.g, h = height(), airOn = S.air && S.airRho > 0;
  let html = '';
  html += card('1. How heavy is the ball?', 'First the volume of a sphere, then volume × density.', [
    `<i>V</i> = 4/3 × π × <i>r</i>³ = 4/3 × 3.14 × ${V(num(r) + ' m')}³ = ${R(num(vol) + ' m³')}`,
    `<i>m</i> = density × <i>V</i> = ${V(num(S.rho, 4))} × ${V(num(vol))} = ${R(num(m) + ' kg')}`
  ]);
  html += card('2. How hard does gravity pull?', `On ${S.planet}, gravity speeds things up by ${num(S.g)} m/s every second.`, [
    `<i>F</i><sub>gravity</sub> = <i>m</i> × <i>g</i> = ${V(num(m))} × ${V(num(S.g))} = ${R(num(W) + ' N')}`
  ]);
  if (airOn) {
    const vt = Math.sqrt(2 * m * S.g / (S.airRho * CD * A)), v = S.last ? S.last.v : 0;
    html += card('3. How hard does the air push back?', 'The air always pushes against the movement. The faster the ball, the harder it pushes: twice the speed means four times the push.', [
      `<i>A</i> = π × <i>r</i>² = ${R(num(A) + ' m²')} (the ball’s shadow)`,
      `<i>F</i><sub>air</sub> = ½ × ρ<sub>air</sub> × 0.47 × <i>A</i> × <i>v</i>²`,
      `= ½ × ${V(num(S.airRho))} × 0.47 × ${V(num(A))} × ${V(num(v))}² = ${R(num(0.5 * S.airRho * CD * A * v * v) + ' N')}`,
      `Top falling speed, when air push = gravity: <i>v</i><sub>max</sub> = √(2<i>mg</i> ÷ (ρ<sub>air</sub> × 0.47 × <i>A</i>)) = ${R(num(vt) + ' m/s')}`
    ]);
  } else {
    html += card('3. Air resistance', S.airRho > 0 ? 'Switched off, so nothing slows the ball down.' : `There is no air on ${S.planet}, so nothing slows the ball down.`, []);
  }
  const L = S.last;
  if (L) {
    const fv = L.v ? L.fair * Math.abs(L.vy) / L.v : 0, vNew = L.vy + L.ay * DT, yNew = Math.max(0, L.y + vNew * DT);
    if (L.vy <= 0) {
      html += card('4. One tiny step (Δ<i>t</i> = 0.01 s)', `At <i>t</i> = ${L.t.toFixed(2)} s the ball is ${num(L.y)} m high, falling at ${num(-L.vy)} m/s.`, [
        airOn ? `Falling: gravity pulls down, air pushes up.` : `Falling: only gravity acts.`,
        airOn ? `acceleration = (<i>F</i><sub>gravity</sub> − <i>F</i><sub>air</sub>) ÷ <i>m</i> = (${V(num(W))} − ${V(num(fv))}) ÷ ${V(num(m))} = ${R(num(-L.ay) + ' m/s²')}`
              : `acceleration = <i>F</i><sub>gravity</sub> ÷ <i>m</i> = ${V(num(W))} ÷ ${V(num(m))} = ${R(num(-L.ay) + ' m/s²')}`,
        `new speed = ${V(num(-L.vy))} + ${V(num(-L.ay))} × 0.01 = ${R(num(-vNew) + ' m/s')}`,
        `new height = ${V(num(L.y))} − ${V(num(Math.abs(vNew)))} × 0.01 = ${R(num(yNew) + ' m')}`
      ]);
    } else {
      html += card('4. One tiny step (Δ<i>t</i> = 0.01 s)', `At <i>t</i> = ${L.t.toFixed(2)} s the ball is ${num(L.y)} m high, flying up at ${num(L.vy)} m/s.`, [
        airOn ? `Going up: gravity and air both pull it back down.` : `Going up: gravity pulls it back down.`,
        airOn ? `slowing down = (<i>F</i><sub>gravity</sub> + <i>F</i><sub>air</sub>) ÷ <i>m</i> = (${V(num(W))} + ${V(num(fv))}) ÷ ${V(num(m))} = ${R(num(-L.ay) + ' m/s²')}`
              : `slowing down = <i>F</i><sub>gravity</sub> ÷ <i>m</i> = ${V(num(W))} ÷ ${V(num(m))} = ${R(num(-L.ay) + ' m/s²')}`,
        `new speed = ${V(num(L.vy))} − ${V(num(-L.ay))} × 0.01 = ${R(num(vNew) + ' m/s')}`,
        `new height = ${V(num(L.y))} + ${V(num(vNew))} × 0.01 = ${R(num(yNew) + ' m')}`
      ]);
    }
  } else {
    html += card('4. One tiny step (Δ<i>t</i> = 0.01 s)', 'Drop the ball or press “One step”. The computer will repeat these three sums every hundredth of a second:', [
      'acceleration = (<i>F</i><sub>gravity</sub> − <i>F</i><sub>air</sub>) ÷ <i>m</i>',
      'new speed = speed + acceleration × 0.01',
      'new height = height − new speed × 0.01'
    ]);
  }
  const tq = Math.sqrt(2 * h / S.g);
  html += card('5. The shortcut formula', 'Without air there is a formula that skips all the steps. Notice that the mass is not in it!', [
    `<i>t</i> = √(2 × <i>h</i> ÷ <i>g</i>) = √(2 × ${V(num(h))} ÷ ${V(num(S.g))}) = ${R(num(tq) + ' s')}`,
    `<i>v</i> = <i>g</i> × <i>t</i> = ${V(num(S.g))} × ${V(num(tq))} = ${R(num(S.g * tq) + ' m/s')}`
  ]);
  if (S.bounces.length) {
    const B = S.bounces[S.bounces.length - 1], KEi = 0.5 * m * B.vin * B.vin, KEo = 0.5 * m * B.vout * B.vout, hp = B.vout * B.vout / (2 * S.g);
    const lines = [
      `speed going up = bounciness × speed coming down = ${V(num(S.e, 2))} × ${V(num(B.vin))} = ${R(num(B.vout) + ' m/s')}`,
      `movement energy before = ½ × <i>m</i> × <i>v</i>² = ½ × ${V(num(m))} × ${V(num(B.vin))}² = ${R(num(KEi) + ' J')}`,
      `movement energy after = ½ × ${V(num(m))} × ${V(num(B.vout))}² = ${R(num(KEo) + ' J')}`,
      `turned into heat and sound = ${V(num(KEi))} − ${V(num(KEo))} = ${R(num(KEi - KEo) + ' J')} (${Math.round(100 * (1 - S.e * S.e))}% lost)`
    ];
    if (Math.abs(B.vxin) > 1e-6 && !B.stopped) lines.push(`rubbing on the ground slows the sideways speed too: 0.85 × ${V(num(B.vxin))} = ${R(num(B.vxout) + ' m/s')}`);
    if (B.stopped) lines.push(B.vout < VSTOP ? 'That is too slow to bounce again, so the ball stays on the ground.' : `After ${MAXB} bounces we stop counting.`);
    else lines.push(`how high it can fly now, without air: <i>h</i> = <i>v</i>² ÷ (2 × <i>g</i>) = ${V(num(B.vout))}² ÷ (2 × ${V(num(S.g))}) = ${R(num(hp) + ' m')}`);
    html += card(`6. Bounce number ${B.n}`, 'The ball squashes against the ground and springs back up, but it never gets all its speed back.', lines);
    html += `<section class="ccard"><h3>7. All the bounces</h3><p class="cwhy">“Predicted” uses the shortcut <i>h</i> = <i>v</i>² ÷ 2<i>g</i>; “really” is what the step-by-step calculation measured${airOn ? ' (lower, because of the air)' : ''}.</p><table class="ctab"><thead><tr><th>bounce</th><th>time</th><th>down</th><th>up</th><th>predicted</th><th>really</th></tr></thead><tbody>${S.bounces.map((x, i) => {
      const done = i < S.bounces.length - 1 || S.state === 'done';
      return `<tr><td>${x.n}</td><td>${num(x.t)} s</td><td>${num(x.vin)}</td><td>${num(x.vout)}</td><td>${x.stopped ? '–' : num(x.vout * x.vout / (2 * S.g)) + ' m'}</td><td>${x.stopped ? '–' : done ? num(x.peak) + ' m' : '…'}</td></tr>`;
    }).join('')}</tbody></table><p class="cwhy" style="margin-top:6px">Speeds in m/s.</p></section>`;
  }
  if (S.log.length > 1) {
    html += `<section class="ccard"><h3>8. The step log, every half second</h3><table class="ctab"><thead><tr><th>time</th><th>height</th><th>speed</th></tr></thead><tbody>${S.log.map(e => `<tr><td>${e.t.toFixed(2)} s</td><td>${num(e.y)} m</td><td>${num(e.v)} m/s</td></tr>`).join('')}</tbody></table></section>`;
  }
  if (S.landed) {
    const L2 = S.landed, kmh = L2.v * 3.6;
    const res = [`First hit the ground after ${R(num(L2.t) + ' s')} at ${R(num(L2.v) + ' m/s')} = ${num(kmh)} km/h, ${speedWords(kmh)}.`];
    if (!airOn) res.push(`The shortcut said ${num(tq)} s. The steps got ${num(L2.t)} s: almost the same, from nothing but small sums.`);
    else if (S.ghost && S.glanded) res.push(`The ghost ball with no air took ${num(S.glanded.t)} s. Air made the real ball ${num(Math.max(0, L2.t - S.glanded.t))} s slower.`);
    if (S.state === 'done') {
      const nb = S.bounces.filter(b => !b.stopped).length;
      res.push(nb ? `It bounced ${nb} time${nb > 1 ? 's' : ''} and came to rest after ${R(num(S.rest.t) + ' s')}.` : 'It did not bounce at all: it stopped dead.');
      if (S.push > 0) res.push(`It ended up ${num(S.rest.x)} m away from the tower.`);
    }
    html += card('Result', '', res);
  }
  $('fb-calcBody').innerHTML = html;
}

/* ---------- view ---------- */
function resize() {
  const r = wrap.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
}
new ResizeObserver(resize).observe(wrap);
function geo() {
  const G = view.h - 46, top = 78, ppm = Math.max(2, (G - top) / (FLOORS * FLOOR_H + 1));
  const tw = Math.max(54, Math.min(100, view.w * 0.14)), tx = Math.max(24, view.w * 0.06);
  return { G, ppm, tx, tw, sx: tx + tw + 14 };
}
const ballPx = () => 5 + S.r * 100 * 0.32;
function scene() {
  const d = isDark();
  if (S.planet === 'the Moon') return { kind: 'moon', sky: ['#000000', '#07080c'], ground: '#8f8f8b', edge: '#6e6e6a', stars: true, ink: '#eef0f2', muted: '#a5aaaf' };
  if (S.planet === 'Mars') return d
    ? { kind: 'mars', sky: ['#1d0e08', '#43200f'], ground: '#7a3518', edge: '#5b2610', stars: true, ink: '#f5e8de', muted: '#cda48c' }
    : { kind: 'mars', sky: ['#e6b583', '#d4935a'], ground: '#b4532a', edge: '#8f401e', ink: '#2a1408', muted: '#6e3a1e' };
  if (S.planet === 'Jupiter') return d
    ? { kind: 'jupiter', sky: ['#2b2016', '#4a3626'], bands: ['#3a2b1e', '#523b28', '#2f241a'], ground: '#68717c', edge: '#4c545e', ink: '#f4ece2', muted: '#c8b7a2' }
    : { kind: 'jupiter', sky: ['#efe0c8', '#dcc09a'], bands: ['#e6d1b0', '#d1ad80', '#ead9be'], ground: '#8a939e', edge: '#6b737d', ink: '#2a1f14', muted: '#6d5a45' };
  return d
    ? { kind: 'earth', sky: ['#050d18', '#10233a'], ground: '#1f3a1b', edge: '#2d5126', stars: true, ink: '#e8eef4', muted: '#8fa3b5' }
    : { kind: 'earth', sky: ['#9fcff0', '#e5f2fb'], ground: '#79b356', edge: '#5f9a40', ink: '#152029', muted: '#3e5566' };
}
function drawScene(sc, g, w, h) {
  const gr = ctx.createLinearGradient(0, 0, 0, g.G); gr.addColorStop(0, sc.sky[0]); gr.addColorStop(1, sc.sky[1]);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, w, g.G);
  if (sc.bands) {
    const bh = g.G / 9;
    for (let i = 0; i < 9; i++) { ctx.fillStyle = sc.bands[i % 3]; ctx.globalAlpha = 0.75; ctx.fillRect(0, i * bh + Math.sin(i) * 6, w, bh * 0.7); }
    ctx.globalAlpha = 0.8; ctx.fillStyle = isDark() ? '#7a3524' : '#c46a4a';
    ctx.beginPath(); ctx.ellipse(w * 0.72, g.G * 0.36, w * 0.09, g.G * 0.045, 0, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (sc.stars) { ctx.fillStyle = '#ffffff'; for (const [x, y, s] of STARS) { const yy = y * g.G * 0.92; ctx.globalAlpha = 0.35 + 0.5 * (s - 0.5) / 1.3; ctx.fillRect(x * w, yy, s, s); } ctx.globalAlpha = 1; }
  const sunX = w * 0.62, sunY = g.G * 0.14;
  if (sc.kind === 'earth') {
    if (isDark()) { ctx.fillStyle = '#f2efe2'; ctx.beginPath(); ctx.arc(sunX, sunY, 18, 0, 2 * Math.PI); ctx.fill(); ctx.fillStyle = sc.sky[0]; ctx.beginPath(); ctx.arc(sunX + 8, sunY - 4, 16, 0, 2 * Math.PI); ctx.fill(); }
    else {
      ctx.fillStyle = '#ffd75e'; ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const [cx, cy, s] of [[0.36, 0.2, 1], [0.8, 0.3, 0.8]]) { const X = w * cx, Y = g.G * cy; ctx.beginPath(); ctx.ellipse(X, Y, 42 * s, 13 * s, 0, 0, 2 * Math.PI); ctx.ellipse(X + 18 * s, Y - 9 * s, 24 * s, 13 * s, 0, 0, 2 * Math.PI); ctx.fill(); }
    }
  } else if (sc.kind === 'moon') {
    ctx.fillStyle = '#2f6fd0'; ctx.beginPath(); ctx.arc(sunX, sunY, 20, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#47a65a'; ctx.beginPath(); ctx.ellipse(sunX - 5, sunY - 3, 8, 11, 0.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(sunX + 6, sunY + 8, 9, 3, 0.2, 0, 2 * Math.PI); ctx.fill();
  } else if (sc.kind === 'mars') {
    ctx.fillStyle = isDark() ? '#d9d2c2' : '#fff4e0'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(sunX, sunY, 11, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = sc.ground; ctx.fillRect(0, g.G, w, h - g.G);
  ctx.fillStyle = sc.edge; ctx.fillRect(0, g.G, w, 4);
  if (sc.kind === 'moon') { ctx.fillStyle = sc.edge; for (const [x, s] of [[0.35, 1], [0.58, 0.6], [0.83, 1.3]]) { ctx.beginPath(); ctx.ellipse(w * x, g.G + 18, 26 * s, 5 * s, 0, 0, 2 * Math.PI); ctx.fill(); } }
  if (sc.kind === 'mars') { ctx.fillStyle = sc.edge; for (const [x, s] of [[0.4, 1], [0.66, 0.7], [0.9, 1.2]]) { ctx.beginPath(); ctx.ellipse(w * x, g.G + 2, 9 * s, 6 * s, 0, Math.PI, 2 * Math.PI); ctx.fill(); } }
  if (sc.kind === 'jupiter') {
    ctx.strokeStyle = sc.edge; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -40; x < w; x += 22) { ctx.moveTo(x, h); ctx.lineTo(x + 30, g.G + 4); } ctx.stroke();
    ctx.fillStyle = sc.ink; ctx.font = '12px "Instrument Sans", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText('Jupiter has no solid ground: imagine a floating platform', w - 16, 50);
  }
}
function draw() {
  const { dpr, w, h } = view; if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = geo(), Y = m => g.G - m * g.ppm, X = m => g.sx + m * g.ppm, sc = scene();
  drawScene(sc, g, w, h);
  ctx.fillStyle = sc.ink; ctx.font = '600 14px "Instrument Sans", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(`${S.planet[0].toUpperCase() + S.planet.slice(1)}: g = ${num(S.g)} m/s²${S.airRho === 0 ? ', no air' : ''}`, w - 16, 28);
  // ruler
  const rx = w - 34; ctx.strokeStyle = sc.muted; ctx.fillStyle = sc.muted; ctx.lineWidth = 1; ctx.font = '11px "Instrument Sans", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.moveTo(rx, Y(0)); ctx.lineTo(rx, Y(60)); ctx.stroke();
  for (let m = 0; m <= 60; m += 5) { const y = Y(m), big = m % 10 === 0; ctx.beginPath(); ctx.moveTo(rx - (big ? 8 : 4), y); ctx.lineTo(rx, y); ctx.stroke(); if (big) ctx.fillText(m + ' m', rx - 11, y); }
  // tower
  for (let f = 0; f < FLOORS; f++) {
    const y0 = Y((f + 1) * FLOOR_H), hh = FLOOR_H * g.ppm;
    ctx.fillStyle = f + 1 === S.floor ? C.sel : C.tower; ctx.fillRect(g.tx, y0, g.tw, hh - 1);
    ctx.fillStyle = C.window;
    const ww = g.tw / 7; for (let k = 0; k < 3; k++) ctx.fillRect(g.tx + ww * (1 + 2 * k), y0 + hh * 0.28, ww, hh * 0.44);
    if (hh > 11) { ctx.fillStyle = sc.muted; ctx.font = `${Math.min(11, hh * 0.7)}px "Instrument Sans", sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(f + 1, g.tx - 5, y0 + hh / 2); }
  }
  ctx.fillStyle = C.tower; ctx.beginPath(); ctx.moveTo(g.tx - 6, Y(FLOORS * FLOOR_H)); ctx.lineTo(g.tx + g.tw / 2, Y(FLOORS * FLOOR_H) - 18); ctx.lineTo(g.tx + g.tw + 6, Y(FLOORS * FLOOR_H)); ctx.fill();
  const ly = Y(height());
  ctx.fillStyle = sc.ink; ctx.fillRect(g.tx + g.tw, ly, 16, 3);
  const bp = ballPx();
  // ghost
  if (S.ghost && S.air && S.airRho > 0 && S.state !== 'ready') {
    ctx.strokeStyle = sc.muted; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath();
    S.gpath.forEach((p, i) => i ? ctx.lineTo(X(p.x), Y(p.y) - bp) : ctx.moveTo(X(p.x), Y(p.y) - bp)); ctx.stroke(); ctx.setLineDash([]);
    const gb = S.gball; ctx.globalAlpha = 0.45; ctx.fillStyle = sc.muted; ctx.beginPath(); ctx.arc(X(gb.x), Y(gb.y) - bp, bp, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
  }
  // impact marks
  let lastLab = -1e9;
  S.bounces.forEach(B => {
    const x = X(B.x); ctx.strokeStyle = C.accent; ctx.lineWidth = 2;
    for (const a of [-2.4, -1.9, -1.25, -0.7]) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 6, g.G + Math.sin(a) * 6); ctx.lineTo(x + Math.cos(a) * 13, g.G + Math.sin(a) * 13); ctx.stroke(); }
    if (!B.stopped && x - lastLab > 18) { lastLab = x; ctx.fillStyle = sc.ink; ctx.font = '600 11px "Instrument Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(B.n, x, g.G + 9); }
  });
  // path and time dots
  if (S.path.length > 1) {
    ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    S.path.forEach((p, i) => i ? ctx.lineTo(X(p.x), Y(p.y) - bp) : ctx.moveTo(X(p.x), Y(p.y) - bp)); ctx.stroke();
    ctx.font = '11px "Instrument Sans", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    S.path.forEach(p => {
      const k = Math.round(p.t / 0.1); if (Math.abs(p.t - k * 0.1) > 1e-6) return;
      ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y) - bp, 3, 0, 2 * Math.PI); ctx.fill();
      if (k > 0 && k % 5 === 0 && (!S.landed || p.t < S.landed.t)) { ctx.fillStyle = sc.muted; ctx.fillText(`${(k / 10).toFixed(1)} s`, X(p.x) + bp + 8, Y(p.y) - bp); }
    });
  }
  // ball, squashed just after an impact
  const b = S.ball, LB = S.bounces[S.bounces.length - 1];
  const sq = LB ? Math.max(0, 1 - (S.t - LB.t) / 0.09) * Math.min(1, LB.vin / 8) : 0;
  const rxp = bp * (1 + 0.35 * sq), ryp = bp * (1 - 0.35 * sq), bx = X(b.x), by = Y(b.y) - ryp;
  ctx.fillStyle = S.col; ctx.beginPath(); ctx.ellipse(bx, by, rxp, ryp, 0, 0, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = sc.ink; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(bx - rxp * 0.35, by - ryp * 0.35, bp * 0.28, 0, 2 * Math.PI); ctx.fill();
  // labels
  ctx.fillStyle = sc.ink; ctx.font = '600 14px "Instrument Sans", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const v = Math.hypot(b.vx, b.vy), nb = S.bounces.filter(x => !x.stopped).length;
  const label = S.state === 'ready' ? `${num(height())} m up` : S.state === 'done' ? (nb ? `Resting after ${nb} bounce${nb > 1 ? 's' : ''}` : 'Stopped dead') : `${num(v)} m/s ${b.vy > 0 ? 'up' : 'down'}`;
  const lw = ctx.measureText(label).width;
  if (bx + rxp + 10 + lw > rx - 16) { ctx.textAlign = 'right'; ctx.fillText(label, bx - rxp - 10, by - rxp - 12); } else ctx.fillText(label, bx + rxp + 10, by);
  ctx.font = 'italic 24px "STIX Two Text", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`t = ${(S.state === 'done' ? S.rest.t : S.t).toFixed(2)} s`, (g.sx + rx) / 2, h - 14);
  ctx.fillStyle = sc.muted; ctx.font = '11px "Instrument Sans", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ball drawn bigger than real size', g.sx, h - 16);
}

/* ---------- controls ---------- */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.3v11.4a.8.8 0 0 0 1.2.7l8.8-5.7a.8.8 0 0 0 0-1.4L5.2 1.6A.8.8 0 0 0 4 2.3z"/></svg>';
function syncPlay() {
  const b = $('fb-play');
  b.innerHTML = S.state === 'falling' ? ICON_PAUSE + 'Pause' : ICON_PLAY + (S.state === 'ready' ? 'Drop' : S.state === 'done' ? 'Drop again' : 'Continue');
  $('fb-stepBtn').disabled = S.state === 'done';
}
$('fb-play').onclick = () => {
  if (S.state === 'falling') S.state = 'paused';
  else if (S.state === 'done') { reset(); S.state = 'falling'; }
  else S.state = 'falling';
  syncPlay();
};
$('fb-stepBtn').onclick = () => { if (S.state === 'done') return; S.state = 'paused'; advance(); syncPlay(); renderCalc(); };
$('fb-reset').onclick = reset;
function changed() { reset(); }
function setFloor(f) { S.floor = Math.max(1, Math.min(FLOORS, f)); $('fb-floorIn').value = S.floor; $('fb-floorOut').textContent = `${S.floor} (${S.floor * FLOOR_H} m)`; changed(); }
$('fb-floorIn').oninput = e => setFloor(+e.target.value);
$('fb-floorDown').onclick = () => setFloor(S.floor - 1);
$('fb-floorUp').onclick = () => setFloor(S.floor + 1);
$('fb-rIn').oninput = e => { S.r = +e.target.value / 100; $('fb-rOut').textContent = `${e.target.value} cm`; changed(); };
function rhoColor(rho) { const u = Math.min(1, Math.log10(rho / 10) / Math.log10(2000)), c = Math.round(235 - 150 * u); return `rgb(${c},${Math.round(c * 0.95)},${Math.round(c * 0.9)})`; }
function setE(e) { S.e = e; $('fb-eIn').value = e; $('fb-eOut').textContent = e.toFixed(2); }
document.querySelectorAll('#fb-mats .btn').forEach(b => b.onclick = () => {
  S.rho = +b.dataset.rho; S.col = b.dataset.col; $('fb-rhoIn').value = S.rho; $('fb-rhoOut').textContent = `${S.rho} kg/m³`; setE(+b.dataset.e);
  document.querySelectorAll('#fb-mats .btn').forEach(x => x.classList.toggle('on', x === b)); changed();
});
$('fb-rhoIn').oninput = e => {
  S.rho = +e.target.value; $('fb-rhoOut').textContent = `${S.rho} kg/m³`; S.col = rhoColor(S.rho);
  document.querySelectorAll('#fb-mats .btn').forEach(x => x.classList.remove('on')); changed();
};
$('fb-eIn').oninput = e => { setE(+e.target.value); changed(); };
document.querySelectorAll('#fb-planets .btn').forEach(b => b.onclick = () => {
  S.g = +b.dataset.g; S.airRho = +b.dataset.air; S.planet = b.dataset.name;
  document.querySelectorAll('#fb-planets .btn').forEach(x => x.classList.toggle('on', x === b)); changed();
});
$('fb-cAir').onchange = e => { S.air = e.target.checked; changed(); };
$('fb-cGhost').onchange = e => { S.ghost = e.target.checked; changed(); };
$('fb-pushIn').oninput = e => { S.push = +e.target.value; $('fb-pushOut').textContent = `${S.push} m/s`; changed(); };
$('fb-speed').oninput = e => { S.speed = +e.target.value; $('fb-spOut').textContent = S.speed.toFixed(2).replace(/\.?0+$/, '') + '×'; };
cv.addEventListener('pointerdown', e => {
  if (S.state === 'falling') return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = geo();
  if (x < g.tx - 20 || x > g.tx + g.tw + 20) return;
  const f = Math.ceil((g.G - y) / (FLOOR_H * g.ppm)); if (f >= 1 && f <= FLOORS) setFloor(f);
});
cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, g = geo();
  cv.style.cursor = S.state !== 'falling' && x >= g.tx - 20 && x <= g.tx + g.tw + 20 ? 'pointer' : 'default';
});
window.addEventListener('keydown', e => {
  if (ROOT.hidden) return;
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && (e.target === document.body || e.target === cv)) { e.preventDefault(); $('fb-play').click(); }
  else if (e.key === 'ArrowRight' && e.target.type !== 'range') { e.preventDefault(); $('fb-stepBtn').click(); }
  else if (e.key === 'r' || e.key === 'R') reset();
});

/* ---------- loop ---------- */
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.speed = 0.5; $('fb-speed').value = 0.5; $('fb-spOut').textContent = '0.5×'; }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (ROOT.hidden) { requestAnimationFrame(frame); return; }
  if (S.state === 'falling') {
    const nb0 = S.bounces.length;
    S.acc += dt * S.speed;
    while (S.acc >= DT) { S.acc -= DT; if (!advance()) break; }
    if (S.state === 'done') { syncPlay(); renderCalc(); requestAnimationFrame(() => { const c = $('fb-calc'); c.scrollTop = c.scrollHeight; }); }
    else { S.calcAcc += dt; if (S.calcAcc > 0.08 || S.bounces.length !== nb0) { S.calcAcc = 0; renderCalc(); } }
  }
  draw(); requestAnimationFrame(frame);
}
readColors(); resize(); setFloor(10); syncPlay();
requestAnimationFrame(frame);
}
