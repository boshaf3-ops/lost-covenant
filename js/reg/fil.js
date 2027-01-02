// مكة في عام الفيل: جبل قُعَيقِعان شمال الكعبة، وبيوت قليلة في الوادي، وسهل مفتوح من الشرق يأتي منه جيش أبرهة. الشمال −Z والشرق +X
import { clamp, lerp, smooth, rng } from '../core.js';
import { noise, fbm, ridge, mount } from '../ground.js';
import { L } from '../build.js';
import { Herd, readBin } from '../people.js';
import { Host, Flags, Flock, Hail, beam } from '../host.js';
import { T, Q } from '../core.js';
const hyp = Math.hypot, ROCK = '#75624f';
/** طريق الجبل من القمة إلى الوادي: [س، ع، الارتفاع، نصف العرض المستوي، حدّة النزول، جهة الهاوية (١ يمين الماشي، −١ يساره، ٠ جدار من الجهتين)] */
export const WAY = [[-31, -270, 62, 8.5, 1, 0], [-27, -254, 62.3, 4.6, 1, 0], [-11, -243, 61.6, 3, 1, 0], [6, -236, 60.6, 2.8, 1, 0], [15, -221, 59, 2.7, 1, 0], [10, -204, 57, 2.6, 1.3, 0], [1, -191, 55, 4.6, 2.2, 1], [0, -180, 54, 4.7, 2.6, 1], [15, -171, 51.4, 2.9, 1.9, 1], [34, -168, 47.8, 2.7, 1.4, 1], [53, -163, 43.8, 3.2, 1.5, 1], [68, -151, 40, 6.4, 2.3, 1], [65, -134, 35.6, 2.7, 1.2, 0], [54.46, -128.42, 30.1, 3, 1, -1], [48, -125, 29.9, 3.7, 1, -1], [44.96, -124.04, 29.7, 3.2, 1, -1], [29, -119, 22.6, 2.6, 1, -1], [34, -103, 15, 2.7, 1, 0], [52, -91, 8.4, 3, 1, 1], [45, -70, 3.2, 3.2, 1, 0], [22, -48, .6, 3.6, 1, 0]];
/** مواضع القصة */
export const AT = { top: [-31, -270], fire: [-12, -246], lost: [13.5, -224], edge: [0, -176.4], look: [70.5, -148.2], low: [50, -124.6], foot: [30, -62] };
const D0 = (() => { const d = [0]; for (let i = 1; i < WAY.length; i++) d.push(d[i - 1] + hyp(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1])); return d; })();
export const WL = D0[D0.length - 1];
/** أقرب نقطة على الطريق: [بُعد، ارتفاع، نصف عرض، حدّة، مسافة من القمة، جهة النقطة، جهة الهاوية] */
export const way = (x, z) => { let b = 1e9, r = null; for (let i = 1; i < WAY.length; i++) { const a = WAY[i - 1], c = WAY[i], dx = c[0] - a[0], dz = c[1] - a[1], u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), ox = x - a[0] - dx * u, oz = z - a[1] - dz * u, d = hyp(ox, oz), w = lerp(a[3], c[3], u), e = d - w; if (e < b) { b = e; r = [d, lerp(a[2], c[2], u), w, lerp(a[4], c[4], u), lerp(D0[i - 1], D0[i], u), Math.sign(dx * oz - dz * ox), lerp(a[5], c[5], u), a[0] + dx * u, a[1] + dz * u]; } } return r; };
/** نقطة على الطريق عند مسافة s من القمة، وانحراف o عن وسطه */
export const wayAt = (s, o = 0) => { s = clamp(s, 0, WL - .01); let i = 1; while (D0[i] < s) i++; const a = WAY[i - 1], c = WAY[i], u = (s - D0[i - 1]) / (D0[i] - D0[i - 1]), dx = (c[0] - a[0]) / (D0[i] - D0[i - 1]), dz = (c[1] - a[1]) / (D0[i] - D0[i - 1]); return [lerp(a[0], c[0], u) - dz * o, lerp(a[1], c[1], u) + dx * o, Math.atan2(dx, dz)]; };
/** سقف ما تحت الحافة: جهة الهاوية من طريق الحافة تبقى مكشوفة إلى الوادي، فلا يحجب المنظر شيء */
const under = (x, z) => { let m = 1e9; const E = Math.hypot(1, .55); for (let i = 7; i < 12; i++) { const a = WAY[i - 1], c = WAY[i], dx = c[0] - a[0], dz = c[1] - a[1], l = hyp(dx, dz), u = ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l), k = clamp(u), o = ((z - a[1] - dz * k) * dx - (x - a[0] - dx * k) * dz) / l - lerp(a[3], c[3], k), e = Math.max(0, -.35 - u, u - 1.5) * l; m = Math.min(m, lerp(a[2], c[2], k) - 1.5 - clamp(o, 0, 70) * .5 + e * 1.35 + Math.max(0, -o) * 2.3 + Math.max(0, o - 70) * 1.2); } { const d = hyp(x - 68, z + 151) - 6.6, e = Math.max(0, -18 - x - z * .55) / E; m = Math.min(m, 38.2 - clamp(d, 0, 80) * .46 + Math.max(0, d - 80) * 1.2 + e * 1.35 + Math.max(0, -d) * 2); } { const d = hyp(x - 50, z + 125) - 3.2, e = Math.max(0, 46 - x, (-125 - (x - 50) * .2 - z) / 1.02); m = Math.min(m, 27.8 - clamp(d, 0, 92) * .3 + Math.max(0, d - 92) * 1.2 + e * 1.35 + Math.max(0, -d) * 2); } return m; };
const st3 = k => k * k * (3 - 2 * k);
/** كتلة الجبل: هضبة عالية تنزل بحدّة نحو الوادي، وسفح يمتد إلى الجنوب الشرقي */
const mass = (x, z) => { const wx = noise(x * .016 + 3, z * .016) * 20, wz = noise(x * .016 - 5, z * .016 + 9) * 20, X = x + wx, Z = z + wz, k = (cx, cz, R, w, h) => h * st3(clamp((R - hyp(X - cx, Z - cz)) / w)); const a = k(-12, -250, 118, 62, 64), b = k(56, -214, 112, 68, 52), c = k(-104, -288, 112, 70, 56), d = k(40, -300, 116, 70, 58), e = k(50, -136, 78, 58, 27); return Math.max(a, b, c, d, e) + Math.min(a, b, c, d) * .1; };
/** السهل الشرقي: مستوٍ ليسير فيه الجيش */
export const plain = (x, z) => smooth(40, 110, x) * smooth(150, 96, Math.abs(z + 26) - Math.max(0, x - 180) * .32);
/** مكان وقوف الفيل حين يأبى، ووسط الجيش */
export const STOP = [152, -16], BACK = 62;
let BIN = null;
export default {
  async need(M, url) { const g = async n => readBin(await (await fetch(url('mdl/' + n))).arrayBuffer()); if (!BIN) BIN = await Promise.all([g('host.bin'), g('eleph.bin'), new T.TextureLoader().loadAsync(url('tex/eleph.webp'))]); const t = BIN[2]; t.flipY = false; t.colorSpace = T.NoColorSpace; t.anisotropy = 8; if (!M.F.H.eleph) M.F.H.eleph = new Herd(M.E, BIN[1], t, 3, { key: 'eleph', animal: 1, look: false, rad: 3.8, d0: 60, d1: 170, near: 3 }); },
  /** بعد المشهد لا حاجة للفيل ولا للجيش: يُفرَّغان من الذاكرة */
  off(M) { const W = M.W, h = M.F.H.eleph; for (const k of ['host', 'flags', 'flock', 'hail']) if (W[k]) { W[k].free(); W[k] = null; } if (h) { for (const l of h.L) { M.E.scene.remove(l.me); l.g.dispose(); l.me.material.dispose(); } h.bt.dispose(); h.pt.dispose(); delete M.F.H.eleph; } if (BIN) { BIN[2].dispose(); BIN = null; } },
  id: 'fil', name: 'مكة عام الفيل', half: 312, step: 1.5, far: 2700, seed: 41, cx: 12, cz: -196, bound: 122, cell: 60,
  lay: [L.gravel, L.dirt, L.stones, L.rocky ?? L.stones], sc: [3.6, 3.2, 4.2, 4.6], tint: ['#b3906a', '#c0a079', '#907659', '#85705a'], rock: { lay: L.rock, tint: ROCK, sc: 10, far: 1 },
  h(x, z) {
    const r = hyp(x, z), pl = plain(x, z); let y = fbm(x * .012 + 3, z * .012, 4) * 5 * smooth(36, 130, r) * (1 - pl * .72) + Math.pow(Math.min(0, x) / 100, 2) * 5 - Math.min(x, 0) * 0;
    // جبال الوادي: أبو قبيس جنوب السهل، ثم جبال الجنوب والغرب
    y += mount(x, z, 176, 190, 128, 86, 3) + mount(x, z, 34, 318, 150, 96, 9) + mount(x, z, -132, 236, 140, 84, 21) + mount(x, z, -262, 40, 148, 92, 12) + mount(x, z, -236, -150, 128, 80, 31) + mount(x, z, 262, -262, 120, 82, 5);
    const m = mass(x, z), e = m / 64; if (m > .2) y += m + (ridge(x * .021 + 2, z * .021, 4) - .30) * 22 * smooth(.02, .4, e) + (ridge(x * .06, z * .06 + 4, 2) - .3) * 5 * smooth(.02, .3, e);
    const f = smooth(300, 900, r); if (f > 0) { const q = smooth(150, 330, Math.abs(z + 26) - x * .16), cor = x > 0 ? Math.max(q, smooth(640, 1150, x)) : 1; y += f * (ridge(x * .0016 + 4, z * .0016, 5) * 270 * smooth(300, 1300, r) + 14) * cor; }
    y = lerp(y, 0, smooth(64, 32, r));
    if (z < -30 && z > -330 && x > -90 && x < 130) { const [d, p, w, k, s, sg, sd] = way(x, z); if (d < w + 90) { const o = Math.max(0, d - w), out = Math.max(0, sg * sd); if (out > .5 && o < 26) y = lerp(Math.min(y, p - o * .9), y, smooth(10, 26, o)); const top = smooth(75, 20, s), lo = p - o * k - o * o * .012, hi = p + lerp(Math.min(o * 1.5 + Math.max(0, o - 3) * .6, lerp(99, 1.2 + o * .13 + ridge(x * .085 + 7, z * .085, 3) * 6.5 * smooth(1, 7, o), top)), -o * .62 - Math.max(0, o - 6) * .25, out); y = Math.min(Math.max(y, lo), Math.max(hi, lo + .01)); if (o < 3) y = lerp(p, y, smooth(0, 3, o)); const un = under(x, z); if (un < 1e8 && y > un) y = Math.max(Math.min(y, un - ridge(x * .05 + 1, z * .05, 3) * 7 * smooth(2, 9, o)), Math.min(y, p + Math.min(o * .3, .8))); } }
    return y + noise(x * .3, z * .3) * .1 * smooth(28, 44, r);
  },
  /** الجدران العمودية المطوية تنهار قليلًا حتى ميل صخري طبيعي، والطريق نفسه لا يتغيّر */
  fix(H, n, o, st) {
    const N = n + 1, c = (a, m) => clamp(Math.round((a - o) / st), 1, m), i0 = c(-96, n - 2), i1 = c(136, n - 2), j0 = c(-336, n - 2), j1 = c(-26, n - 2), F = new Uint8Array(N * N), L = new Float32Array(N * N), A = new Uint8Array(N + 2).fill(1), B = new Uint8Array(N + 2);
    for (let j = j0; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) { const x = o + i * st, z = o + j * st, q = way(x, z); F[j * N + i] = q[0] < q[2] + .9 ? 1 : 0; L[j * N + i] = st * (1.8 + noise(x * .09 + 4, z * .09) * .6); }
    const two = (k, q, l) => { const e = H[k] - H[q], x = (e < 0 ? -e : e) - l; if (x < .04) return 0; const f = F[k], h = F[q]; if (f && h) return 0; const u = (e > 0 ? x : -x) * .25; if (f) H[q] += u * 2; else if (h) H[k] -= u * 2; else { H[k] -= u; H[q] += u; } return 1; };
    for (let t = 0; t < 90; t++) { let m = 0; const r = t & 1; B.fill(0); for (let b = j0; b <= j1; b++) { const j = r ? j1 + j0 - b : b; if (!(A[j - 1] | A[j] | A[j + 1])) continue; let s = 0; for (let a = i0; a <= i1; a++) { const k = j * N + (r ? i1 + i0 - a : a), l = L[k], g = l * 1.414; s += two(k, k + 1, l) + two(k, k + N, l) + two(k, k + N + 1, g) + two(k, k + N - 1, g); } if (s) { B[j] = B[j + 1] = 1; m += s; } } A.set(B); if (m < 12) break; }
  },
  w(x, z, y, ny) {
    const r = hyp(x, z), q = z < -30 && z > -330 && x > -90 && x < 130 ? way(x, z) : null, p = Math.max(q ? smooth(1.4, -.6, q[0] - q[2] + noise(x * .4, z * .4) * .8) : 0, smooth(48, 26, r)), st = clamp(smooth(.95, .84, ny) + smooth(8, 30, y) * .35 + smooth(.1, .5, fbm(x * .03, z * .03, 3)) * .6);
    return [1 - Math.max(p, st * .75), p, st * (1 - p), smooth(.1, .5, noise(x * .05, z * .05)) * (1 - p) * .8];
  },
  warm: ['eleph', 'elgrowl', 'stomp', 'swarm', 'sijjil', 'host', 'rout', 'static'],
  folk(W, F, o, M) {
    if (W.host) return; const E = W.E, [sx, sz] = STOP, X = sx + BACK, hi = Q.level > 0, h = W.host = new Host(E, F.H.man, BIN[0], hi ? 5200 : 1500, W); h.plane(60, -200, 600, 170); let s = 1; const C = [-87, -58, -29, 0, 29, 58, 87];
    for (let r = 0; r < (hi ? 8 : 6); r++) for (let c = 0; c < 7; c++) { if (r === 0 && c === 3) continue; h.add(hi ? 90 : 34, X + 12 + r * 27 + Math.abs(c - 3) * 3.5, sz - 4 + C[c], 20, { gap: hi ? 1.7 : 2.8, row: hi ? 2.2 : 3.4, ty: (c + r) % 3 === 1 ? 1 : 0, seed: s++ }); }
    const fl = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) fl.push([X + 6 + r * 54 + Math.abs(c - 2.5) * 3.5, sz - 4 + (c - 2.5) * 29, ['#7d1a1e', '#a8781f', '#5a1b2a', '#8f4a1a', '#2f3a52'][(r * 2 + c) % 5]]); W.flags = new Flags(E, W, h, fl); W.flock = new Flock(E, W, hi ? 760 : 300); W.hail = new Hail(E, W, hi ? 150 : 80);
    W.ups.push(dt => { h.update(dt, E.cam, W.fr); W.flags.update(dt); W.flock.update(dt); W.hail.update(dt); });
  },
  build(W, K, F) {
    /* يبقى اللاعب على الطريق: لا يسقط من الحافة ولا يضيع بين الصخور */ W.lim = p => { const q = way(p.x, p.z), m = q[2] + (q[5] * q[6] > .4 ? .9 : 3), e = q[0] - m; if (e > 0) { p.x += (q[7] - p.x) * e / q[0]; p.z += (q[8] - p.z) * e / q[0]; } };
    W.sky.spot = [0, 0, 46]; beam(W.E, W, 0, -4, 0, 30);
    const b = K.b, M = W.marks, r = rng(41), G = W.ground; M.start = [AT.top[0], 0, AT.top[1] + 1, .35];
    // ——— الوادي: الكعبة وحدها في الوسط، وحولها بيوت قليلة وخيام ———
    M.kaaba = K.kaaba(0, 0, .52, { cloth: true, post: W.k13 }); M.zamzam = K.well(21, 7, .4); b.at(0, W.y(0, 0), 0, .52); b.grid((u, q) => { const a = Math.PI * u, h = [0, 1.25, 1.25, 0][Math.round(q * 3)], rr = 6.3 + [0, 0, .8, .8][Math.round(q * 3)]; return [-Math.cos(a) * rr, h, -8.6 - Math.sin(a) * rr * .85]; }, 26, 3, { lay: L.slab, tint: '#b5a792', us: 9, vs: 1.4, flip: 1 });
    const lane = (x, z) => Math.min(Math.abs(x * .96 - z * .28), 99) < 0 || way(x, z)[0] < 9; const ok = (x, z) => { const q = hyp(x, z); return q > 46 && q < 128 && x < 66 && !(z < -74 && x > -20) && !lane(x, z) && !(x > 30 && z > -60 && z < 20); }, face = (x, z, q) => Math.atan2(-x, -z) + (q() < .3 ? Math.PI / 2 : 0);
    W.town(19, (x, z) => ok(x, z) && hyp(x, z) < 92, face, { x0: -92, x1: 66, z0: -92, z1: 92, seed: 5, gap: 5, slope: 3.4, house: { fl: 1, up: false } }); W.town(9, ok, face, { x0: -128, x1: 66, z0: -120, z1: 128, seed: 12, gap: 9, slope: 3.6, house: { fl: 1, up: false } });
    for (const [x, z, ry, w] of [[-38, 52, 2.4, 7], [-52, 44, 1.9, 6], [44, 56, -2.2, 7], [34, 72, -2.7, 6], [-66, -18, 1.3, 7], [-58, -34, 1, 6], [14, 86, 3, 7]]) { if (W.houses.some(h => hyp(h.x - x, h.z - z) < h.R + 4.5)) continue; K.tent(x, z, ry, w, 4.2); W.houses.push({ x, z, R: 4 }); }
    K.well(-44, -40, .9); W.houses.push({ x: -44, z: -40, R: 3 }); W.scatter(11, 6, q => { const a = q() * 6.28, d = q.r(44, 104), x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > 60 || way(x, z)[0] < 8 || W.houses.some(h => hyp(h.x - x, h.z - z) < h.R + 2.4)) return; W.palm(x, z, 1, q); if (q() < .5) W.palm(x + 2.4, z + 1.3, .82, q); });
    // ——— القمة: رُجم من حجارة ———
    { const [x, z] = [-33.4, -258.8], y = W.y(x, z); for (const [a, h, c, s, k, sy] of [[-.5, .18, .1, .52, 3, .6], [.45, .16, -.2, .5, 5, .62], [0, .2, .52, .46, 9, .6], [-.1, .2, -.45, .44, 11, .62], [-.2, .58, .05, .42, 7, .6], [.28, .56, .1, .36, 13, .6], [0, .9, 0, .34, 15, .58], [.05, 1.18, .02, .25, 17, .62], [0, 1.4, 0, .17, 19, .8]]) { b.at(x, y, z, .4); b.rock(a, h, c, s, k, { lay: L.rock, tint: ['#84705c', '#927d66', '#75624f'][k % 3], sy, n: 9 }); } W.phys.cyl(x, z, .85, y - 1, y + 1.3); M.cairn = [x, y, z]; }
    // ——— رماد نار ما زال دافئًا ———
    { const [x, z] = AT.fire, y = W.y(x, z); b.at(x, y, z, .7); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.rock(Math.cos(a) * .52, .05, Math.sin(a) * .52, .15 + (i % 3) * .025, i + 2, { lay: L.rock, tint: i % 2 ? '#6b5a49' : '#7d6a57', sy: .75, n: 6 }); } b.lathe(0, .012, 0, [[0, .05], [.3, .035], [.46, 0]], 16, { lay: 16, tint: '#3a3632' }); for (const [a, l] of [[.3, .62], [1.5, .55], [2.5, .6], [4, .5]]) b.tube([[Math.cos(a) * l * .5, .07, Math.sin(a) * l * .5], [-Math.cos(a) * l * .5, .12, -Math.sin(a) * l * .5]], [.045, .032], 6, { lay: L.bark, tint: '#2a211b' }); M.fire = [x, y, z]; }
    // ——— متاع سقط من ناس صعدوا مسرعين ———
    { const [x, z] = AT.lost, y = W.y(x, z); b.at(x, y, z, 1.1); b.lathe(0, 0, 0, [[0, 0], [.2, 0], [.3, .12], [.33, .26], [.29, .27], [.25, .14], [0, .05]], 16, { lay: 11, tint: '#a88347', us: 4, vs: 1 }); b.rock(.62, .1, .25, .24, 4, { lay: L.sack, tint: '#8d7350', sy: .7, k: .2, n: 10 }); b.box(-.45, .01, .42, .8, .03, .5, { lay: 12, tint: '#7d3f34', r: .01, jit: .02, sub: .2 }); for (const [a, c, q] of [[1.15, -.35, .4], [1.42, .18, 1.9]]) { b.push(a, .01, c, q); b.box(0, 0, 0, .1, .022, .25, { lay: 13, tint: '#5d3d24', r: .01 }); b.tube([[-.04, .02, .05], [0, .07, .03], [.04, .02, .05]], .008, 4, { lay: 13, tint: '#4a2f1c' }); b.pop(); } for (let i = 0; i < 7; i++) b.rock(-.1 + Math.sin(i * 2.3) * .42, .02, -.5 + Math.cos(i * 1.7) * .34, .028, i, { lay: 16, tint: '#5a2c14', sy: .7, n: 5 }); M.lost = [x, y, z]; }
    // ——— صخور على جانبي الطريق، وبلاطات خشنة في المواضع الحادة ———
    const low = (x, z, d) => { let m = W.y(x, z); for (let i = 0; i < 8; i++) m = Math.min(m, W.y(x + Math.cos(i * .785) * d, z + Math.sin(i * .785) * d)); return m; };
    W.scatter(150, 44, q => { const s = q.r(4, WL - 4), sd = q() < .5 ? -1 : 1, e = q.r(.5, 4.6), p0 = wayAt(s), wd = way(p0[0], p0[1])[2], [x, z] = wayAt(s, sd * (wd + e)), c = q.r(.3, 1.35), y = Math.max(low(x, z, c * .7), W.y(x, z) - c * .6), w = way(x, z); if (w[0] - w[2] < .5 || (s > 84 && s < 112 && sd > 0) || (s > 112 && s < 246 && c > .5) || G.nrm(x, z).y < .8 || low(x, z, 1.7) < W.y(x, z) - 1.3) return; F.rock(x, y, z, c, q.p(['#7d6a57', '#75624f', '#87735f']), q); if (c > .55) W.phys.cyl(x, z, c * .8, y - 1, y + c * .62); });
    for (let s = 30; s < WL - 30; s += 7.5) { const [x, z, a] = wayAt(s, r.r(-.8, .8)), p = wayAt(s + 1), q = wayAt(s - 1), sl = Math.abs(W.y(p[0], p[1]) - W.y(q[0], q[1])) / 2; if (sl < .17) continue; if (sl < .3) continue; for (let i = 0; i < 2; i++) { const o = r.r(-1.5, 1.5), X = x + Math.cos(a) * o, Z = z - Math.sin(a) * o; b.at(X, W.y(X, Z) - .02, Z, r.r(0, 6)); b.rock(0, 0, 0, r.r(.34, .62), s + i, { lay: L.rock, tint: r.p(['#86725d', '#7a6754', '#917c66']), sy: .2, k: .3, n: 9 }); } }
    // صخرتان كبيرتان على فتحة الممر، وصخور الحافة
    for (const [x, z, s, k, sy] of [[13.6, -205.5, 2.2, 3, 1.25], [5.4, -207.5, 2.5, 7, 1.3], [14.4, -209.5, 2.4, 12, 1.1], [-5.8, -184.5, 1.5, 15, .8], [6.6, -186.2, 1.2, 9, .9], [75.5, -157, 1.6, 21, 1], [77.4, -153.4, 1.1, 5, .8], [61.2, -145.4, 1.15, 17, .75]]) { const y = Math.max(low(x, z, s * .72), W.y(x, z) - s * 1.1); b.at(x, y, z, k); b.rock(0, s * .3 * sy, 0, s, k, { lay: L.rock, tint: k % 2 ? '#7d6a57' : '#6f5d4b', sy, k: .36, n: 12 }); W.phys.cyl(x, z, s * .84, y - 1, y + s * 1.05 * sy); }
    W.wild({ seed: 9, rocks: 820, bush: 110, trees: 7, rtint: '#7d6a57', ok: (x, z) => { const w = way(x, z); return w[0] - w[2] > 1.6 && !(w[0] < 46 && w[4] < 128) && hyp(x, z) > 50 && plain(x, z) < .35 && (w[0] > 60 || (G.nrm(x, z).y > .78 && low(x, z, 2) > W.y(x, z) - 1.3)); } }); W.scatter(70, 15, q => { const x = q.r(70, 300), z = q.r(-130, 80); if (plain(x, z) < .4) return; const y = W.y(x, z); if (q() < .6) F.rock(x, y, z, q.r(.18, .55), '#8d7862', q); else F.bush.add(x, y, z, q() * 6, q.r(.6, 1.2), q.p(['#d8d0b0', '#c8d8a8'])); });
  }
};
