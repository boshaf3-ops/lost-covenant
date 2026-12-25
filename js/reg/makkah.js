// مكة المكرمة: وادٍ بين جبلين، الكعبة في الوسط، البيوت والسوق حولها. الشمال −Z والشرق +X
import { clamp, lerp, smooth, rng } from '../core.js';
import { noise, fbm, ridge, mount, path, seg } from '../ground.js';
import { L } from '../build.js';
const ROAD = [[[0, -30], [-6, -80], [6, -150], [-4, -230], [10, -330]], [[0, 30], [8, 90], [-8, 160], [4, 240], [-6, 330]], [[-30, 6], [-90, 20], [-150, 8], [-230, 30], [-330, 20]], [[26, 18], [54, 34], [58, 10], [56, -40], [62, -100]], [[-28, -24], [-80, -70], [-120, -120]], [[24, 26], [70, 80], [120, 110]]];
export const road = (x, z) => { let m = 1e9; for (const p of ROAD) m = Math.min(m, path(x, z, p)); return m; };
export default {
  id: 'makkah', name: 'مكة المكرمة', half: 336, step: 1.6, far: 2600, seed: 17, bound: 250, lay: [L.gravel, L.dirt, L.stones, L.sand], sc: [3.6, 3.2, 4.4, 5], tint: ['#b8946a', '#c4a27a', '#94795a', '#cdb085'], rock: { lay: L.rock, tint: '#7d6654', sc: 11 }, grass: '#6f7f3c', ROAD,
  patrol: [[[32, 24, 2], [54, 34], [57, 8], [57, -40, 3], [61, -98, 4]], [[0, 48, 3], [8, 90], [-8, 156, 4]], [[32, 34, 2], [70, 80, 3], [116, 106, 4]], [[-3, -48, 3], [-6, -80], [6, -148, 4]], [[-46, 9, 3], [-90, 20], [-146, 9, 4]]],
  h(x, z) {
    const r = Math.hypot(x, z), rd = road(x, z); let y = Math.pow(Math.abs(x) / 100, 2) * 6 + fbm(x * .012 + 3, z * .012, 4) * 5 * smooth(30, 120, r) - z * .012;
    y += mount(x, z, 265, -30, 150, 105, 3) + mount(x, z, 250, 150, 130, 80, 9) + mount(x, z, 240, -230, 140, 90, 5) + mount(x, z, -255, -80, 150, 98, 12) + mount(x, z, -245, 150, 140, 86, 21) + mount(x, z, -230, -270, 120, 70, 31);
    y += Math.exp(-((x - 74) ** 2 + (z - 46) ** 2) / 260) * 7.5 + Math.exp(-((x - 78) ** 2 + (z + 128) ** 2) / 300) * 7; // الصفا والمروة
    const far = smooth(300, 900, r); if (far > 0) y += far * (ridge(x * .0016, z * .0016, 5) * 260 * smooth(300, 1400, r) + 20) * (1 - smooth(40, 0, Math.abs(x + Math.sin(z * .004) * 60) * .35) * .85);
    y = lerp(y, 0, smooth(62, 30, r)); y -= smooth(5, 0, rd) * .25; return y + noise(x * .16, z * .16) * .12 * smooth(26, 40, r);
  },
  w(x, z, y, ny) { const r = Math.hypot(x, z), rd = road(x, z), p = Math.max(smooth(7, 2.5, rd + noise(x * .2, z * .2) * 2), smooth(46, 26, r)); const st = clamp(smooth(.97, .86, ny) + smooth(.1, .5, fbm(x * .03, z * .03, 3)) * .8); return [1 - Math.max(p, st * .7), p, st * (1 - p), smooth(.15, .5, noise(x * .02 + 9, z * .02)) * (1 - p) * .8]; },
  town: 1, air: { stairs: 18, ropes: 38, rl: 14.5, hint: [[-10, 86, 16], [-13, 100, 14], [-12, 115, 14], [-10, 130, 14], [-2, 143, 14], [8, 158, 14], [79, 74, 15], [90, 80, 12], [101, 85, 12], [36, 52, 16]], hides: 54, at: [[60.5, 38.5, 2.2, 'hay'], [73, 35, -1.2, 'hay'], [82, 27, 3, 'box'], [77, 58.5, .6, 'hay'], [98, 44, -.8, 'box'], [90, 62, 2.4, 'box'], [17, 105, -1.5, 'hay'], [99, 91, .7, 'box']], near: [[60, 46, 34, 6], [90, 70, 32, 5], [0, 104, 30, 6], [0, 142, 30, 6], [-16, 84, 26, 4]] },
  folk(W, F, o) { if (o.empty) return; F.town({ roads: ROAD.slice(0, 5).concat([[[6, 90], [10, 40], [26, 12], [52, 24], [57, -20], [57, -90]], [[-52, 74], [-30, 40], [-26, 0], [-22, -34], [40, -90]]]), cx: 6, cz: 0, R: 185, seed: 4, r0: 26, r1: 120, men: 30, women: 11, kids: 7, groups: 10 }); },
  build(W, K, F, o) {
    const b = K.b, r = rng(5), M = W.marks; if (o.kb) { const q = rng(8); b.at(0, W.y(0, 0), 0, .52); for (let k = 0; k < o.kb; k++) for (let i = 0; i < 4; i++) { const w = i % 2 ? 12.4 : 10.8; b.push(i % 2 ? (i === 1 ? 5.4 : -5.4) : 0, k * .62, i % 2 ? 0 : (i ? 6.2 : -6.2), i % 2 ? Math.PI / 2 : 0); for (let x = -w / 2; x < w / 2 - .3; x += 1.25) if (k < o.kb - 1 || q() < .6) b.box(x + .62, 0, 0, 1.22, .6, .9, { lay: L.stones, tint: q.p(['#8f8478', '#9c9184', '#7f756a']), r: .05, jit: .04, sub: .8, sc: 1.6 }); b.pop(); } K.col(0, 0, 11.6, 13.2, 0, o.kb * .62); for (const [x, z] of [[-7, -7.6], [7, -7.6], [7, 7.6], [-7, 7.6], [0, 7.8], [0, -7.8], [-7.2, 0], [7.2, 0]]) b.tube([[x, 0, z], [x, 6.2, z]], .08, 6, { lay: L.wood, tint: '#7a5a3c' }); for (const y of [2.4, 4.6]) for (const [a, c] of [[[-7.2, -7.7], [7.2, -7.7]], [[7.1, -7.7], [7.1, 7.7]], [[7.2, 7.7], [-7.2, 7.7]], [[-7.1, 7.7], [-7.1, -7.7]]]) b.tube([[a[0], y, a[1]], [c[0], y + .05, c[1]]], .06, 5, { lay: L.wood, tint: '#7a5a3c' }); for (let i = 0; i < 46; i++) { const a = q() * 6.28, d = q.r(10, 15.5), x = Math.cos(a) * d, z = Math.sin(a) * d; F.rock(x, W.y(x, z), z, q.r(.18, .5), '#8f8478', q); } M.kaaba = { x: 0, z: 0 }; } else M.kaaba = K.kaaba(0, 0, .52, { cloth: true }); M.start = [-2, 0, 61, Math.PI + .06];
    // زمزم وحجر إسماعيل
    M.zamzam = K.well(21, 7, .4); b.at(0, W.y(0, 0), 0, .52); b.grid((u, q) => { const a = Math.PI * u, R = 6.3 + (q > .5 ? .85 : 0), h = [0, 1.25, 1.25, 0][Math.round(q * 3)], rr = 6.3 + [0, 0, .8, .8][Math.round(q * 3)]; return [-Math.cos(a) * rr, h, -8.6 - Math.sin(a) * rr * .85]; }, 26, 3, { lay: L.slab, tint: '#b5a792', us: 9, vs: 1.4, flip: 1 });
    // دار الندوة ودار الأرقم ودار البطل
    M.nadwa = K.house(-16, -50, .1, { w: 15, d: 10, h: 4.6, fl: 1, up: false, tint: '#bd9f7a', bare: 1 }); M.nadwa.R = 9; W.houses.push(M.nadwa); M.arqam = K.house(92, 34, -1.9, { w: 8, d: 7, fl: 1, up: false, tint: '#a88a68' }); M.arqam.R = 5.5; M.arqam.nog = 1; W.houses.push(M.arqam);
    M.home = K.room(-52, 58, 2.2); W.houses.push({ x: -52, z: 58, R: 5.4 });
    // السوق على المسعى
    for (let i = 0; i < 9; i++) { const z = 14 - i * 13.5, s = i % 2 ? 1 : -1, x = 57 + s * 5.4 + Math.sin(i) * .6; W.stalls.push(K.stall(x, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, ['dates', 'cloth', 'spice', 'pots', 'leather', 'bread', 'dates', 'cloth', 'spice'][i])); W.houses.push({ x, z, R: 2.6 }); }
    W.stalls.push(K.stall(-34, 22, 2.0, 'pots'), K.stall(-37, 14, 1.8, 'dates')); W.houses.push({ x: -36, z: 18, R: 5 });
    const ok = (x, z) => { const q = Math.hypot(x, z); return q > 40 && q < 215 && road(x, z) > 7 && Math.hypot(x - 74, z - 46) > 15 && Math.hypot(x - 78, z + 128) > 14 && Math.abs(x) < 185; }; const face = (x, z, r) => Math.atan2(-x, -z) + (r() < .3 ? Math.PI / 2 : 0);
    W.town(40, (x, z) => ok(x, z) && Math.hypot(x, z) < 78, face, { x0: -80, x1: 80, z0: -80, z1: 80, seed: 3, gap: .8 }); W.town(110, ok, face, { x0: -180, x1: 180, z0: -210, z1: 210, seed: 9, gap: .7 }); for (const h of W.houses.slice()) if (h.w && h !== M.nadwa && r() < .28) { const s = r() < .5 ? 1 : -1, c = Math.cos(h.ry), q = Math.sin(h.ry), P = (a, e) => [h.x + c * a + q * e, h.z - q * a + c * e], x0 = s * h.w / 2, x1 = s * (h.w / 2 + 3.6), z0 = -h.d / 2, z1 = h.d / 2 - .3, L4 = [P(x0, z1), P(x1, z1), P(x1, z0), P(x0, z0)]; if (L4.some(p => road(p[0], p[1]) < 5 || W.houses.some(g => g !== h && Math.hypot(g.x - p[0], g.z - p[1]) < g.R * .82))) continue; for (let i = 0; i < 3; i++) K.wall(...L4[i], ...L4[i + 1], 1.7, .32, { tint: '#b0906a' }); }
    // أفنية وأسوار ونخيل قليل وآبار
    for (const [x, z] of [[-70, -34], [40, 96], [-30, 112]]) { K.well(x, z, r() * 3); W.houses.push({ x, z, R: 3 }); }
    W.scatter(16, 8, q => { const a = q() * 6.28, d = q.r(60, 170), x = Math.cos(a) * d, z = Math.sin(a) * d; if (road(x, z) < 6 || Math.hypot(x - 64, z - 39) < 16 || W.houses.some(h => Math.hypot(h.x - x, h.z - z) < h.R + 2.4)) return; W.palm(x, z, 1, q); if (q() < .5) W.palm(x + 2.2, z + 1.4, .8, q); });
    for (const [x, z, a] of [[24, -20, 0], [-24, 20, 1], [28, 26, 2], [-28, -18, 3], [52, 22, 0], [60, -30, 1], [55, -84, 0], [-6, 60, 0], [4, -72, 0], [-60, 24, 1]]) K.torch(x, z, a);
    if (o.idols) for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + .3, d = 15 + (i % 3) * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d; b.at(x, W.y(x, z), z, a); b.box(0, 0, 0, 1.1, .4, 1.1, { lay: L.slab, tint: '#8f8272', r: .05 }); b.box(0, .38, 0, .62, 1.25 + (i % 4) * .25, .5, { lay: L.rock, tint: ['#7a7068', '#8c7a66', '#6a625c'][i % 3], r: .14, jit: .08, sub: .4 }); K.ccol(0, 0, .6, 0, 1.6); }
    W.wild({ seed: 6, rocks: 620, bush: 90, rtint: '#86705d', ok: (x, z) => Math.hypot(x - 64, z - 39) > 18 && Math.hypot(x, z) > 48 && road(x, z) > 5 });
    // بيوت صغيرة على طريق التسلل، تصل بينها الحبال
    for (const [x, z, ry, h] of [[-13, 93, .12, 3.5], [-15, 107, -.1, 3.7], [-9, 122, .2, 3.5], [-10, 137, -.15, 3.6], [84, 77, .9, 4.7], [95, 83, .7, 3.7]]) { const k = K.house(x, z, ry, { w: 4.2, d: 4.2, h, fl: 1, up: false }); k.R = 3; W.houses.push(k); }
    // مواقع مهمة للقصة
    M.safa = [74, W.y(74, 46), 46]; M.marwa = [78, W.y(78, -128), -128]; M.market = [57, W.y(57, -36), -36]; M.north = [0, W.y(0, -200), -200]; M.south = [0, W.y(0, 200), 200]; M.west = [-190, W.y(-190, 20), 20];
  }
};
