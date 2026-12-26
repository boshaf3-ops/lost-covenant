// حركات القتال المحسوبة: الرفسة، والخطوة الجانبية، والالتفاف خلف الخصم، والقفز من فوقه
import { T, v, clamp, lerp, smooth, angd } from './core.js';
const PI = Math.PI, q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(0, 0, 0, 'YXZ'), w1 = v(), w2 = v(), w3 = v(), hyp = Math.hypot;
const bell = k => Math.sin(PI * clamp(k));
/** إضافات على وضعية الجسم فوق أي حركة: ميل من القدمين (rx, rz)، نزول dy، إزاحة الورك (px, pz) ولفّته py، وميل الصدر ولفّته (sp, sr, sy) */
export const zero = x => { x.rx = x.rz = x.dy = x.px = x.pz = x.py = x.sp = x.sr = x.sy = x.ar = 0; x.on = 0; };
/** الرفسة: d بُعد الخصم عن البطل */
export function kick(H, o = {}) { H.mq = { k: 'kick', t: 0, d: .62, sp: o.sp || 1, w: 1, z: clamp((o.dist ?? 1.25) - .22, .62, .93), y: o.y ?? 1.0 }; H.bd.fl[1].on = 0; }
/** خطوة سريعة على مسار P(u) → [x, z, ry]. L لكل قدم: [بداية، نهاية، موضعها على المسار، ارتفاعها] */
export function dash(H, o) {
  const b = H.bd; H.mq = { k: 'dash', t: 0, d: o.d, sp: 1, w: 1, P: o.P, L: o.L.map(a => a.map(s => ({ a: s[0], b: s[1], u: s[2], h: s[3] ?? .10 }))), sd: o.sd || 0, hp: o.hp || 0, dip: o.dip ?? .15, ln: o.ln ?? .24, tw: o.tw || 0, ez: o.ez || 2 };
  H.sp = 0; b.rv = 0; b.pl = null; b.vd = H.ry; b.lw = Math.max(b.lw, .55); for (const f of b.fl) f.on = 0;
}
/** القفز من فوق الخصم: t مكانه، وp1 موضع النزول خلفه */
export function vault(H, o) {
  H.mq = { k: 'vault', t: 0, d: .74, sp: 1, w: 1, a: H.p.clone(), b: o.p1, r0: o.ry, y1: o.y1, q: o.q, n: 0 }; H.sp = 0; H.fly = 1; H.gr = false; H.air = .01; H.vy = 0; H.ry = o.ry; H.play('Roll', { fade: .05, at: .10, sp: 1.55, out: .06 });
}
/** ضربة أصابته: يندفع باتجاه a (زاوية العالم) خطوتين يستعيد بهما توازنه، والجذع يلتوي معها. s قوتها */
export function reel(H, a, s = 1) {
  const b = H.bd, sx = Math.sin(a), cz = Math.cos(a), D = b.D, l = (D[0].x - D[1].x) * sx + (D[0].z - D[1].z) * cz > 0 ? 0 : 1, r = H.ry, x = H.p.x, z = H.p.z, n = .46 * s, L = [0, 0]; L[l] = [[0, .46, 1, .10]]; L[1 - l] = [[.34, .90, 1, .08]];
  dash(H, { d: .40 + .07 * s, dip: .13, ln: 0, P: u => [x + sx * n * u, z + cz * n * u, r], L }); const d = angd(r, a); H.mq.rl = [Math.cos(d), Math.sin(d), Math.min(1.5, s), (Math.abs(Math.sin(d)) > .35 ? Math.sign(Math.sin(d)) : Math.random() < .5 ? 1 : -1)];
}
export const off = H => { const q = H.mq; if (q && !q.end) { q.end = 1; if (q.k === 'vault') land(H, q); } };
function land(H) { H.fly = 0; H.gr = true; H.vy = 0; const f = H.floor(H.p.x, H.p.z, H.p.y + .3); if (H.p.y - f < 1) H.p.y = f; }
/** قبل المزج: الموضع والوضعية */
export function pose(H, dt) {
  const q = H.mq, x = H.bd.x; zero(x); x.on = 1; q.t += dt * q.sp; if (q.end) q.w -= dt * 9; const w = Math.max(0, q.w), t = q.t;
  if (q.k === 'kick') {
    const c = smooth(0, .14, t) * (1 - smooth(.40, .58, t)), e = q.e = smooth(.13, .235, t) * (1 - smooth(.30, .46, t)); q.c = c;
    x.rx = (-.11 * e + .03 * c * (1 - e)) * w; x.sp = (-.34 * e + .16 * c * (1 - e)) * w; x.py = .50 * e * w; x.sy = (-.46 * e) * w; x.dy = (-.045 * c - .02 * e) * w; x.px = .055 * c * w; x.pz = (.10 * e - .03 * c) * w; x.rz = -.05 * c * w;
  } else if (q.k === 'dash') {
    const k = clamp(t / q.d), u = 1 - (1 - k) ** q.ez, A = q.P(u); if (!q.end) { H.shift(A[0] - H.p.x, A[1] - H.p.z); H.ry = A[2]; H.bd.vd = H.ry; H.bd.rv = 0; }
    const s = bell(k * 1.12), l = bell(k * 1.35) - .5 * bell((k - .62) / .38); x.dy = (q.hp * bell((k - .10) / .74) - q.dip * (q.hp ? bell(k / .22) * .7 + bell((k - .74) / .26) : s)) * w; x.rz = q.sd * q.ln * l * w; x.sr = -q.sd * q.ln * .7 * s * w; x.sp = .34 * s * w; x.sy = q.tw * s * w; if (q.rl) { const [c, n, m, g] = q.rl, j = smooth(0, .15, k) * (1 - smooth(.34, 1, k)) * m * w; x.rx = c * .17 * j; x.rz = -n * .20 * j; x.sp = (c < 0 ? .10 : -.16) * j; x.sr = -n * .20 * j; x.sy = g * .52 * j; x.py = g * .16 * j; x.ar = .62 * j; }
  } else if (q.k === 'vault') {
    const k = clamp(t / .50), hz = clamp(t / .48), h = t < .24 ? 1.32 * Math.sin(PI / 2 * smooth(.02, .25, t)) : 1.32 * (1 - ((t - .24) / .27) ** 2); if (!q.end) {
      if (t < .52) { const y0 = lerp(q.a.y, q.y1, k); H.p.set(lerp(q.a.x, q.b.x, hz), y0 + Math.max(0, h), lerp(q.a.z, q.b.z, hz)); } if (t >= .40 && !q.n) { q.n = 1; H.play('NinjaJump_Land', { fade: .09, at: .03, sp: 1.35, to: .72, out: .16 }); } if (t >= .505 && H.fly) { H.p.set(q.b.x, q.y1, q.b.z); H.fly = 0; H.gr = true; H.vy = 0; H.air = 0; H.bd.land(6.5); H.on.land && H.on.land(5.2); }
      H.ry = q.r0 + PI * smooth(.42, .72, t); H.bd.vd = H.ry; H.bd.rv = 0; }
  }
  if (t >= q.d || w <= 0) { if (H.fly) land(H); if (q.k === 'dash') { H.bd.lw = Math.max(H.bd.lw, .5); } H.mq = null; if (H.bd) zero(x); }
}
/** موضع القدم i في وقفة الاستعداد عند نقطة المسار: اليسرى أمام اليمنى قليلًا */
const stance = (A, i) => { const s = Math.sin(A[2]), c = Math.cos(A[2]), l = i ? -.13 : .13, f = i ? -.13 : .13; return [A[0] + c * l + s * f, A[1] - s * l + c * f, A[2] + (i ? -.45 : .12)]; };
/** خطوات القدمين أثناء الاندفاع: تثبت كل قدم في مكانها إلى أن يحين دورها */
export function dashSteps(H, dt) {
  const q = H.mq, F = H.bd.fl, D = H.bd.D, k = clamp(q.t / q.d); for (let i = 0; i < 2; i++) {
    const f = F[i]; if (!f.on) { f.on = 1; f.x = D[i].x; f.z = D[i].z; f.a = H.ry; f.w = 0; f.t = 1; f.q = 0; f.e = 0; } let up = 0;
    for (const s of q.L[i]) { if (k < s.a) break; if (!s.p) { s.p = [f.x, f.z, f.a]; s.to = stance(q.P(s.u), i); } if (s.dn) continue; const e = clamp((k - s.a) / (s.b - s.a)), z = smooth(0, 1, e); f.x = lerp(s.p[0], s.to[0], z); f.z = lerp(s.p[1], s.to[1], z); f.a = s.p[2] + angd(s.p[2], s.to[2]) * z; up = bell(e) * s.h; if (e >= 1) { s.dn = 1; H.on.step && H.on.step(4); } } f.w = up;
  }
}
const at = (H, x, y, z, o) => H.r.localToWorld(o.set(x, y, z));
/** بعد تثبيت القدمين: رجل الرفسة، ويدا القفزة على كتفي الخصم */
export function limbs(H) {
  const q = H.mq, w = clamp(q.w), t = q.t; if (q.k === 'kick') {
    const L = H.legs[1], b = H.r.worldToLocal(L.c.getWorldPosition(w1)), K = [[0, b.x, b.y, b.z], [.145, -.10, .60, .16], [.235, -.035, q.y, q.z], [.295, -.035, q.y - .02, q.z - .015], [.42, -.09, .52, .24], [.60, b.x, b.y, b.z]]; let i = 1; while (i < 5 && t > K[i][0]) i++; const a = K[i - 1], c = K[i], u = clamp((t - a[0]) / (c[0] - a[0])), e = i === 2 ? u * u * (3 - 2 * u) * .5 + u * u * .5 : smooth(0, 1, u), p = at(H, lerp(a[1], c[1], e), lerp(a[2], c[2], e), lerp(a[3], c[3], e), w2), g = q.c * w; if (g < .01) return;
    L.c.getWorldQuaternion(q1); p.lerp(L.c.getWorldPosition(w1), 1 - w); H.leg(L, p, w3.set(-.15, .55, .9).applyQuaternion(H.r.quaternion).clone(), g); H.r.getWorldQuaternion(q2).multiply(new T.Quaternion().setFromEuler(e1.set(lerp(-.15, -1.18, q.e), .1, 0))); q1.slerp(q2, g); L.c.parent.getWorldQuaternion(q2); L.c.quaternion.copy(q2.invert().multiply(q1)); L.a.updateMatrixWorld(true);
  } else if (q.k === 'vault' && q.q) { const k = bell((t - .07) / .20) * w, p = q.q; if (k > .02) for (let i = 0; i < 2; i++) { const A = H.arms[i], s = i ? -1 : 1, r = q.r0; w2.set(p.x + Math.cos(r) * .19 * s, p.y + 1.44 * (p.s || 1), p.z - Math.sin(r) * .19 * s); H.leg(A, A.c.getWorldPosition(w1).lerp(w2, smooth(0, 1, k)).clone(), null, 1); } }
}
/** يدفع بيده وكتفه من صدمه وهو يركض. s: 1 يسار، -1 يمين */
export function shove(H, dt) {
  const q = H.sv, u = (q.t += dt) / .46; if (u >= 1) { H.sv = null; return; } const A = H.arms[q.s > 0 ? 0 : 1], k = smooth(0, .3, u) * smooth(1, .5, u), p = q.p, s = Math.sin(H.ry), c = Math.cos(H.ry); w2.set(p.x - s * .1, H.p.y + 1.32, p.z - c * .1); A.a.getWorldPosition(w3); w2.sub(w3); const l = w2.length() || 1; w2.multiplyScalar(Math.min(.52, l) / l).add(w3); H.leg(A, A.c.getWorldPosition(w1).lerp(w2, k).clone(), null, 1);
}
/** منهك وواقف: يداه فوق ركبتيه يلتقط أنفاسه */
export function pant(H, k) { const e = smooth(0, 1, k), s = Math.sin(H.ry), c = Math.cos(H.ry); for (let i = 0; i < 2; i++) { const A = H.arms[i], L = H.legs[i]; L.b.getWorldPosition(w2).lerp(L.a.getWorldPosition(w3), .24); w2.x += s * .06; w2.z += c * .06; w2.y += .06; H.leg(A, A.c.getWorldPosition(w1).lerp(w2, e).clone(), null, 1); } }
/** لقمة أو شربة باليد اليسرى: من الجيب إلى الفم. dt = 0 يبدؤها، وf تُنادى عندما تصل إلى الفم */
export function bite(H, dt, w, f) {
  if (!dt) { H.bt = { t: 0, w, f }; return; } const b = H.bt; b.t += dt; const u = b.t / (b.w ? 1.35 : 1.05); if (b.f && u > .45) { b.f(); b.f = null; } if (H.skn) H.skn.visible = !!b.w && u > .14 && u < .92; if (u >= 1) { H.bt = null; return; }
  const A = H.arms[0], B = H.B, g = smooth(0, .15, u) * smooth(1, .84, u), k = smooth(.24, .46, u) * smooth(.93, .74, u), p = B.pelvis.localToWorld(w2.set(.23, .02, .11)), m = B.head.localToWorld(w3.set(.05, b.w ? .03 : -.03, b.w ? .20 : .17)); p.lerp(m, k); const o = bell(k) * .10; p.x += Math.sin(H.ry) * o; p.z += Math.cos(H.ry) * o; H.leg(A, A.c.getWorldPosition(w1).lerp(p, g).clone(), null, 1);
}
/** مسار حول نقطة c: من الزاوية a0 بمقدار da، ومن نصف القطر r0 إلى r1 مرورًا بـrm. الوجه نحوها */
export const orbit = (c, a0, da, r0, r1, rm = 0) => u => { const a = a0 + da * u, r = lerp(r0, r1, u) + (rm ? (rm - (r0 + r1) / 2) * bell(u) : 0); return [c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, a + PI]; };
/** خطوة جانبية حول الخصم */
export function side(H, c, s, hop) { const dx = H.p.x - c.x, dz = H.p.z - c.z, d = Math.max(.6, hyp(dx, dz)), r = clamp(d, 1.3, 1.9), a = hop ? [[.14, .84, 1, .34]] : [[.26, .92, 1, .09]], b = hop ? [[.04, .74, 1, .38]] : [[0, .56, 1, .11]]; dash(H, { d: hop ? .44 : .36, hp: hop ? .27 : 0, sd: s, P: orbit(c, Math.atan2(dx, dz), s * clamp(1.75 / ((d + r) / 2), .6, 1.25), d, r), L: s > 0 ? [a, b] : [b, a] }); }
/** رجوع سريع إلى الخلف والوجه نحو الخصم */
export function back(H, ry) { H.ry = ry; dash(H, { d: .34, dip: .12, P: line({ x: H.p.x, z: H.p.z }, ry, -Math.sin(ry) * 1.55, -Math.cos(ry) * 1.55), L: [[[.28, .95, 1, .07]], [[0, .60, 1, .10]]] }); }
/** الالتفاف خلف الخصم: da مقدار القوس بإشارته */
export function slip(H, c, da) { const dx = H.p.x - c.x, dz = H.p.z - c.z, d = Math.max(.6, hyp(dx, dz)), s = Math.sign(da), a = [[.18, .52, .60, .09], [.64, 1, 1, .08]], b = [[0, .34, .48, .11], [.48, .82, 1, .10]]; dash(H, { d: .46, sd: s, dip: .19, ln: .22, tw: -.25 * s, ez: 1.7, P: orbit(c, Math.atan2(dx, dz), da, d, 1.12, .92), L: s > 0 ? [a, b] : [b, a] }); }
/** مسار مستقيم */
export const line = (p, ry, dx, dz) => u => [p.x + dx * u, p.z + dz * u, ry];
