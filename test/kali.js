/* Werkstatt "Wie laeuft Kali?": Laufvideo mit Schrittfolge und Standmodell. Bild n im Clip = Bild 353 + n im Original
   (24.09.2020, 30,2 Bilder/s). Standzeiten ausgezaehlt nach dem Herausrechnen der Kamerabewegung (werkzeug\kali_medien.py). */
(() => {
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg', SEK = 1 / 30.21, FPS = 30, N = 149;
const el = (n, a, v) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (v) v.append(e); return e; };
const proz = x => Math.round(x * 100) + ' %', komma = (x, n) => x.toFixed(n).replace('.', ',');

/* ---------- 1. Schrittfolge ---------- */
const BEINE = [
  { k: 'vl', n: 'vorn links', s: [[345, 361], [370, 385], [394, 409], [419, 434], [444, 459], [469, 484], [494, 509]] },
  { k: 'vr', n: 'vorn rechts', s: [[358, 373], [382, 397], [406, 421], [431, 447], [456, 472], [481, 497]] },
  { k: 'hl', n: 'hinten links', s: [[340, 356], [366, 380], [390, 405], [414, 430], [439, 455], [464, 480], [489, 505]] },
  { k: 'hr', n: 'Prothese', s: [[353, 366], [378, 390], [402, 415], [427, 440], [452, 465], [477, 490]] }];
BEINE.forEach(b => b.s = b.s.map(([a, e]) => [Math.max(0, a - 353), Math.min(N - 1, e - 353)]).filter(([a, e]) => e >= 0 && a < N));
const steht = (b, n) => b.s.some(([a, e]) => n >= a && n <= e);
const v = $('kV'), regler = $('kR'), bild = $('kF');
let n = 0, spielt = false;

const H = 34, zeilen = BEINE.map((b, i) => {
  const y = i * H + 2, g = el('g', { class: 'k-z ' + b.k }, bild);
  el('rect', { x: 0, y, width: N, height: H - 6, class: 'k-luft' }, g);
  b.s.forEach(([a, e]) => el('rect', { x: a, y, width: e - a + 1, height: H - 6, class: 'k-st' }, g));
  return g;
});
bild.setAttribute('viewBox', `0 0 ${N} ${4 * H - 2}`);
const zeiger = el('rect', { y: 0, width: 1, height: 4 * H - 2, class: 'k-zeiger' }, bild);
$('kL').innerHTML = BEINE.map(b => `<li class="${b.k}">${b.n}</li>`).join('');
const marken = [...$('kL').children];

function zeige(m) {
  n = Math.max(0, Math.min(N - 1, m));
  regler.value = n; zeiger.setAttribute('x', n);
  const an = BEINE.filter(b => steht(b, n));
  BEINE.forEach((b, i) => marken[i].classList.toggle('an', an.includes(b)));
  $('kT').innerHTML = `<b>${an.length === 2 ? 'Zwei' : an.length === 3 ? 'Drei' : an.length} Beine tragen.</b> ${komma(n * SEK, 2)} s`;
  regler.setAttribute('aria-valuetext', `${komma(n * SEK, 2)} Sekunden, am Boden: ${an.map(b => b.n).join(', ')}`);
}
function springe(m) { halt(); zeige(m); v.currentTime = (n + .5) / FPS; }
function halt() { spielt = false; v.pause(); $('kP').textContent = 'Abspielen'; }
function los() {
  v.playbackRate = +$('kG').value; spielt = true; $('kP').textContent = 'Anhalten';
  v.play().catch(halt);
}
const ausZeit = t => zeige(Math.floor(t * FPS + .01));
if (v.requestVideoFrameCallback) { const f = (_, m) => { if (spielt) ausZeit(m.mediaTime); v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
else { const f = () => { if (spielt) ausZeit(v.currentTime); requestAnimationFrame(f); }; f(); }
$('kP').onclick = () => spielt ? halt() : los();
$('kG').onchange = () => { v.playbackRate = +$('kG').value; };
$('kZ').onclick = () => springe(n - 1);
$('kW').onclick = () => springe(n + 1);
regler.oninput = () => springe(+regler.value);
bild.onpointerdown = e => { const r = bild.getBoundingClientRect(); springe(Math.floor((e.clientX - r.left) / r.width * N)); };
v.onclick = () => $('kP').onclick();
zeige(0);

/* ---------- 2. Wo liegt das Gewicht? Draufsicht, Kopf rechts, Laenge vorn-hinten = 1 ---------- */
const W = .2, START = { x: .1, y: 0 }, WIE = { x: .24, y: 0, p: 0 };
let c = { ...START }, pf = -W, vier = true, lauf = 0;
const m = $('kM'), PX = 330, MX = 330, MY = 150, SCHMAL = matchMedia('(max-width:560px)');
const X = x => MX + x * PX, Y = y => MY + y * PX;

/* Kraefte: Summe = 1, Momente um den Schwerpunkt = 0. Bei vier Beinen die Loesung mit gleich nachgiebigen Beinen
   (kleinste Quadratsumme), bei drei Beinen gibt es nur eine. Beine koennen nicht ziehen. */
function kraefte(f, c) {
  let aktiv = f.map((_, i) => i);
  for (;;) {
    const p = aktiv.map(i => f[i]), A = [[p.length, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const [x, y] of p) { A[0][1] += x; A[0][2] += y; A[1][1] += x * x; A[1][2] += x * y; A[2][2] += y * y; }
    A[1][0] = A[0][1]; A[2][0] = A[0][2]; A[2][1] = A[1][2];
    const l = loese(A, [1, c.x, c.y]); if (!l) return null;
    const F = p.map(([x, y]) => l[0] + l[1] * x + l[2] * y), i = F.indexOf(Math.min(...F));
    if (F[i] > -1e-9) { const r = f.map(() => 0); aktiv.forEach((k, j) => r[k] = Math.max(0, F[j])); return r; }
    if (aktiv.length === 3) return null;                 // Schwerpunkt ausserhalb: kippt
    aktiv.splice(i, 1);
  }
}
function loese(A, b) {
  const M = A.map((z, i) => [...z, b[i]]);
  for (let i = 0; i < 3; i++) {
    let p = i; for (let k = i; k < 3; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    if (Math.abs(M[p][i]) < 1e-12) return null; [M[i], M[p]] = [M[p], M[i]];
    for (let k = 0; k < 3; k++) if (k !== i) { const q = M[k][i] / M[i][i]; for (let j = i; j < 4; j++) M[k][j] -= q * M[i][j]; }
  }
  return M.map((z, i) => z[3] / z[i]);
}
const fuesse = () => [[.5, -W], [.5, W], [-.5, pf], ...(vier ? [[-.5, W]] : [])];

el('path', { class: 'k-hund', d: 'M118 150C128 112 176 104 236 112C300 119 372 108 430 104C478 101 512 118 532 130C548 118 582 124 606 136C626 142 642 146 642 150C642 154 626 158 606 164C582 176 548 182 532 170C512 182 478 199 430 196C372 192 300 181 236 188C176 196 128 188 118 150Z' }, m);
el('path', { class: 'k-hund', d: 'M552 126C546 108 556 96 572 92C578 104 580 116 576 128Z M552 174C546 192 556 204 572 208C578 196 580 184 576 172Z' }, m);
el('path', { class: 'k-rute', d: 'M120 150C92 148 66 140 46 122' }, m);
const flaeche = el('polygon', { class: 'k-fl' }, m);         // ueber dem Hund, sonst ist die Standflaeche verdeckt
const NAMEN = ['vorn links', 'vorn rechts', 'hinten links', 'Prothese'];
const fuss = NAMEN.map((t, i) => {
  const g = el('g', { class: 'k-fu' + (i === 3 ? ' pr' : '') }, m);
  return { g, k: el('circle', {}, g), z: el('text', { class: 'k-pz' }, g), t: Object.assign(el('text', { class: 'k-nm' }, g), { textContent: t }) };
});
const punkt = el('g', { class: 'k-sp', tabindex: 0, role: 'slider', 'aria-label': 'Schwerpunkt verschieben', 'aria-valuemin': 0, 'aria-valuemax': 100 }, m);
el('circle', { r: 30, class: 'k-griff' }, punkt); el('circle', { r: 13, class: 'k-gold' }, punkt); el('path', { d: 'M-13 0H13M0-13V13', class: 'k-kreuz' }, punkt);

function male() {
  m.setAttribute('viewBox', SCHMAL.matches ? '30 -38 625 385' : '0 -22 700 344');
  const f = fuesse(), F = kraefte(f, c), O = [0, 1, ...(vier ? [3] : []), 2];
  flaeche.setAttribute('points', O.map(i => X(f[i][0]) + ',' + Y(f[i][1])).join(' '));
  flaeche.classList.toggle('kippt', !F);
  fuss.forEach((u, i) => {
    const da = i < f.length; u.g.style.display = da ? '' : 'none'; if (!da) return;
    const [x, y] = f[i], w = F ? F[i] : 0, unten = y > .02, r = 5 + 52 * Math.sqrt(w), eng = SCHMAL.matches;
    u.k.setAttribute('cx', X(x)); u.k.setAttribute('cy', Y(y)); u.k.setAttribute('r', r);
    const ty = unten ? MY + W * PX + (eng ? 82 : 74) : MY - W * PX - (eng ? 84 : 76);
    u.z.textContent = F ? proz(w) : '–'; u.z.setAttribute('x', X(x)); u.z.setAttribute('y', ty);
    u.t.setAttribute('x', X(x)); u.t.setAttribute('y', ty + (eng ? 31 : 22));
  });
  punkt.setAttribute('transform', `translate(${X(c.x)} ${Y(c.y)})`);
  punkt.setAttribute('aria-valuenow', Math.round((c.x + .5) * 100));
  punkt.setAttribute('aria-valuetext', F ? `vorn ${proz(F[0] + F[1])}, hinten ${proz(1 - F[0] - F[1])}` : 'kippt');
  $('kVi').setAttribute('aria-pressed', vier); $('kDr').setAttribute('aria-pressed', !vier);
  $('kPf').value = Math.round((pf + W) / W * 100); $('kPfz').hidden = $('kUm').hidden = vier;
  $('kS').innerHTML = satz(F);
}
function satz(F) {
  if (!F) return '<b>So kippt er.</b> Der Schwerpunkt liegt außerhalb der Fläche zwischen den Pfoten.';
  const vorn = F[0] + F[1], h = F[2];
  if (vier) {
    if (Math.abs(c.x - START.x) < .015 && Math.abs(c.y) < .01) return '<b>Vorn 60 %, hinten 40 %.</b> So ist es bei Hunden mit vier gesunden Beinen. Die Prothese müsste dann ein Fünftel tragen.';
    return `<b>Vorn ${proz(vorn)}, hinten ${proz(1 - vorn)}.</b> Das gesunde Hinterbein trägt ${proz(h)}, die Prothese ${proz(F[3])}.`;
  }
  if (Math.abs(c.x - START.x) < .015 && Math.abs(c.y) < .01 && pf < -W + .01) return `<b>Das linke Hinterbein trägt jetzt ${proz(h)}, doppelt so viel wie vorher.</b> Vorn rechts sind es ${proz(F[1])}, vorn links nur noch ${proz(F[0])}.`;
  if (Math.abs(c.x - WIE.x) < .015 && Math.abs(c.y) < .01 && pf > -.01) return `<b>Vorn ${proz(vorn)}, hinten ${proz(h)}.</b> Die Hinterpfote steht jetzt in der Mitte, der Schwerpunkt weiter vorn. Das eine Hinterbein ist entlastet, dafür tragen die Vorderbeine mehr.`;
  return `<b>Vorn ${proz(vorn)}, hinten ${proz(h)}.</b> Vorn links ${proz(F[0])}, vorn rechts ${proz(F[1])}.`;
}
function fahre(z) {                                       // weich zum Ziel, bei reduzierter Bewegung sofort
  cancelAnimationFrame(lauf); const a = { x: c.x, y: c.y, p: pf }, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 700;
  const f = t => { const k = Math.min(1, Math.max(0, t - t0) / D), s = k * k * (3 - 2 * k); c = { x: a.x + (z.x - a.x) * s, y: a.y + (z.y - a.y) * s }; pf = a.p + (z.p - a.p) * s; male(); if (k < 1) lauf = requestAnimationFrame(f); };
  lauf = requestAnimationFrame(f);
}
$('kVi').onclick = () => { vier = true; fahre({ ...START, p: -W }); };
$('kDr').onclick = () => { vier = false; fahre({ ...START, p: -W }); };
$('kUm').onclick = () => { fahre(WIE); };
$('kPf').oninput = e => { cancelAnimationFrame(lauf); pf = -W + e.target.value / 100 * W; male(); };
const setze = (x, y) => { cancelAnimationFrame(lauf); c = { x: Math.max(-.56, Math.min(.56, x)), y: Math.max(-.26, Math.min(.26, y)) }; male(); };
let zieht = false;
punkt.onpointerdown = e => { zieht = true; punkt.setPointerCapture(e.pointerId); e.preventDefault(); punkt.focus({ preventScroll: true }); };
punkt.onpointermove = e => { if (!zieht) return; const r = m.getBoundingClientRect(), b = m.viewBox.baseVal, s = b.width / r.width; setze(((e.clientX - r.left) * s + b.x - MX) / PX, ((e.clientY - r.top) * s + b.y - MY) / PX); };
punkt.onpointerup = punkt.onpointercancel = () => { zieht = false; };
punkt.onkeydown = e => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (d) { e.preventDefault(); setze(c.x + d[0], c.y + d[1]); } };
SCHMAL.addEventListener('change', male);
male();
window.kali = { N, FPS, BEINE, steht, zeige, springe, setze, kraefte, bild: () => n, stand: () => ({ F: kraefte(fuesse(), c), f: fuesse(), c, vier, pf }) };
})();
