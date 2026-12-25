// التسلّق: كل طرف يمدّ ويمسك وحده، والجسم يُسحب بعد كل مسكة. الأحجار والسلالم والحبال
import { T, v, clamp, lerp, smooth, damp, angd } from './core.js';
import { Spring } from './body.js';
const PI = Math.PI, q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(0, 0, 0, 'YXZ'), a1 = v(), a2 = v(), a3 = v(), a4 = v(), a5 = v(), m1 = new T.Matrix4(), m2 = new T.Matrix4();
/** بُعد سطح التسلّق عن الجدار عند الارتفاع y: السلّم مائل على الجدار */
export const off = (g, y) => g.lad ? clamp(g.o0 + g.o1 * (y - g.b0), .12, .70) : 0;
/** اتجاه الكف: الأصابع إلى أعلى وفوق الحجر، والكف على الجدار */
function palms(H) {
  const B = H.B, out = []; for (const [k, sg] of [['l', 1], ['r', -1]]) {
    const f = a1.copy(B['middle_01_' + k].position).normalize(), s = a2.copy(B['index_01_' + k].position).sub(B['pinky_01_' + k].position); s.addScaledVector(f, -s.dot(f)).normalize(); const p = a3.crossVectors(f, s).multiplyScalar(sg);
    m1.makeBasis(s, f, p).transpose(); const F = a4.set(0, .80, .60).normalize(), S = a1.set(-sg, 0, 0), Q = a5.crossVectors(F, S).multiplyScalar(sg); m2.makeBasis(S, F, Q).multiply(m1); out.push(new T.Quaternion().setFromRotationMatrix(m2));
  } return out;
}
/** حالة التسلّق نفسها: السرعة تأتي دفعات مع اليدين */
export function gripTick(H, dt, inp) {
  const q = H.gp, g = q.g; q.t += dt; const k = clamp(q.t / (q.top ? .78 : .28)), e = smooth(0, 1, k), tr = Math.atan2(-g.nx, -g.nz), f = k >= 1 && inp && inp.k > .15 ? inp.f ?? 0 : 0, u = Math.abs(f) > .3 ? Math.sign(f) : 0, run = inp && inp.run && !H.tired, cs = (H.cs || 1) * (H.tired ? .68 : 1);
  q.v = damp(q.v, u > 0 ? (run ? 2.25 : 1.5) * cs : u < 0 ? -2.1 : 0, 9, dt); const re = q.L[0].t < 1 || q.L[1].t < 1; q.m = damp(q.m ?? 1, q.v > .15 ? (re ? .58 : 1.55) : 1, 15, dt); const y1 = g.y1 - 1.44; q.y += q.v * q.m * dt;
  const O = .40 + off(g, q.y + .95), X = g.x + g.nx * O, Z = g.z + g.nz * O;
  if (k < 1) { if (q.top) { const e1 = smooth(0, .55, k), e2 = smooth(.42, 1, k); H.p.set(lerp(q.a.x, X, e1), lerp(lerp(q.a.y, g.y1 + .02, smooth(0, .4, k)), q.y, e2), lerp(q.a.z, Z, e1)); } else H.p.set(lerp(q.a.x, X, e), lerp(q.a.y, q.y, e), lerp(q.a.z, Z, e)); H.ry = q.r0 + angd(q.r0, tr) * e; return; }
  H.p.set(X, q.y, Z); H.ry = tr;
  if (q.y >= y1 && u > 0) { H.p.y = q.y = y1; const E = v(g.x - g.nx * .15, g.y1, g.z - g.nz * .15); H.st = 'climb'; H.cl = { t: 0, a: H.p.clone(), e: E, h: E.y - H.p.y, d: Math.hypot(E.x - H.p.x, E.z - H.p.z), hi: 0, wall: 0 }; H.play('ClimbUp_1m_RM', { fade: .1, sp: .95 }); return; }
  q.y = Math.min(q.y, y1); if (q.y <= g.y0 + .03) { q.y = g.y0; if (u < 0 || q.top) { const o = .5 + off(g, g.y0); H.st = 'free'; H.gr = true; H.p.set(g.x + g.nx * o, g.y0, g.z + g.nz * o); H.sp = 0; } }
}
const turn = (b, p, w, r) => b && b.quaternion.premultiply(q1.setFromEuler(e1.set(p, w, r)));
/** الأطراف الأربعة: 0 يد يسار، 1 يد يمين، 2 قدم يسار، 3 قدم يمين */
export function holds(H, k, dt) {
  const q = H.gp, g = q.g, S = g.S, y = H.p.y, lx = -g.nz, lz = g.nx, R = H.r, B = H.B, L = q.L, on = H.st === 'grip'; if (!H.pq) H.pq = palms(H); if (!q.js) q.js = new Spring(17, .36); let fresh = !L[0].p;
  for (let i = 0; i < 4; i++) {
    const hand = i < 2, sd = i % 2 ? 1 : -1, s1 = -sd, lim = hand ? H.arms[i] : H.legs[i - 2], l = L[i], w = hand ? y + 1.64 + clamp(q.v * .08, -.34, .12) : y + .13 + clamp(q.v * .07, -.20, .10); let b = null, bi = -1, bd = 9;
    for (let j = 0; j < S.length; j++) { const h = S[j]; if (h[2] !== sd) continue; const d = Math.abs(h[1] - w); if (d < bd && (hand ? h[1] < y + 2.04 : h[1] > y - .10)) { bd = d; b = h; bi = j; } }
    let key, x, ty, o; if (hand && (!b || y + 1.52 > g.y1 - .12)) { key = -1; x = .22 * s1; ty = Math.min(g.y1 + .01, y + 1.92); o = .055; } else if (!hand && (!b || y < g.y0 + .16 && !q.top && bd > .3)) { key = -2; x = .14 * s1; ty = Math.max(g.y0 + .10, y + .09); o = off(g, ty) + .24; } else { key = bi; x = -b[0]; ty = b[1] + (hand ? g.lad ? -.045 : .0 : g.lad ? .125 : .15); o = off(g, b[1]) + (g.lad ? hand ? .055 : .10 : hand ? .185 : .24); }
    const X = g.x + lx * x + g.nx * o, Z = g.z + lz * x + g.nz * o;
    if (!l.p) { l.p = lim.c.getWorldPosition(v()); l.a = v(); l.b = v(); l.t = 1; l.k = null; l.w = hand ? i * .07 : .10 + (i - 2) * .08; }
    if (l.w > 0) l.w -= dt; else if (on && key !== l.k && l.t >= 1) { const c = l.k == null ? 9 : Math.abs(l.y - w), n = Math.abs(ty - w); if (n + .09 < c && (Math.abs(q.v) > .12 || c > .42)) { l.k = key; l.y = ty; l.a.copy(l.p); l.b.set(X, ty, Z); l.t = 0; l.d = clamp(.27 - Math.abs(q.v) * .055, .12, .26); } }
    if (l.t < 1) { l.t = Math.min(1, l.t + dt / l.d); const e = smooth(0, 1, l.t), m = Math.sin(PI * e); l.p.lerpVectors(l.a, l.b, e); l.p.x += g.nx * m * (hand ? .085 : .10); l.p.z += g.nz * m * (hand ? .085 : .10); l.p.y += m * (hand ? .05 : .03); if (l.t >= 1) { if (hand) q.js.kick(-.34); H.on.grip && H.on.grip(hand, l.b, g.lad); } }
  }
  const J = q.js.to(0, dt), hh = clamp(L[0].p.y - L[1].p.y, -.7, .7), fh = clamp(L[2].p.y - L[3].p.y, -.7, .7); q.hh = fresh ? hh : damp(q.hh || 0, hh, 12, dt); q.fh = fresh ? fh : damp(q.fh || 0, fh, 12, dt); q.u = damp(q.u || 0, clamp(q.v / 1.2, -1, 1), 6, dt);
  const br = Math.sin(H.gt * 1.7) * (1 - Math.min(1, Math.abs(q.v))), up = q.u, a = q.hh, f = q.fh, pe = B.pelvis; pe.position.x += (-f * .13 + br * .008) * k; pe.position.z -= (.055 + Math.abs(f) * .03) * k; pe.position.y += (J - .03) * k;
  turn(pe, .05 * k, -f * .10 * k, f * .16 * k); turn(B.spine_01, .05 * k, -a * .10 * k, (a * .07 - f * .08) * k); turn(B.spine_02, .05 * k, -a * .13 * k, a * .09 * k); turn(B.spine_03, .02 * k, -a * .10 * k, a * .07 * k); turn(B.neck_01, (-.13 - .10 * up) * k, a * .22 * k, -a * .06 * k); turn(B.head, (-.16 - .17 * up + br * .02) * k, a * .30 * k, -a * .07 * k);
  turn(B.clavicle_l, 0, 0, clamp(.20 + a * .34, 0, .42) * k); turn(B.clavicle_r, 0, 0, -clamp(.20 - a * .34, 0, .42) * k); pe.updateMatrixWorld(true);
  for (let i = 0; i < 4; i++) {
    const hand = i < 2, s1 = i % 2 ? -1 : 1, lim = hand ? H.arms[i] : H.legs[i - 2], l = L[i], t = a4.copy(l.p); if (k < 1) t.lerp(lim.c.getWorldPosition(a5), 1 - k);
    H.leg(lim, t, (hand ? a5.set(.70 * s1, -.7, -.22) : a5.set(.95 * s1, .15, .55)).applyQuaternion(R.quaternion), k); const c = lim.c; q2.copy(R.quaternion); if (hand) q2.multiply(H.pq[i]); else q2.multiply(q1.setFromEuler(e1.set(l.t < 1 ? .25 : -.10, .22 * s1, 0))); c.parent.getWorldQuaternion(q1); c.quaternion.slerp(q1.invert().multiply(q2), k * (hand && l.t < 1 ? .55 : 1)); c.updateMatrixWorld(true);
  }
}
/** فوق الحبل: ذراعان مفتوحتان، وقدم أمام قدم على خط الحبل نفسه */
export function balance(H, k) {
  const R = H.r, q = H.rp, t = H.gt, sp = q ? Math.min(1, Math.abs(q.v) / 3) : 0, m = lerp(.8, 1.5, sp), w = (Math.sin(t * 2.2) * .10 + Math.sin(t * 3.7) * .045) * m;
  for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a = H.arms[i]; a4.set(.60 * s, 1.20 + w * s, .12 - sp * .10); R.localToWorld(a4); const c = a.c.getWorldPosition(a5).lerp(a4, k).clone(); H.leg(a, c, a5.set(.2 * s, -.9, -.35).applyQuaternion(R.quaternion), k); }
  if (!q || H.st !== 'rope') return; const Q = q.R, ux = (Q.b[0] - Q.a[0]) / Q.d, uz = (Q.b[2] - Q.a[2]) / Q.d;
  for (const l of H.legs) { const c = l.c.getWorldPosition(a4), dx = c.x - H.p.x, dz = c.z - H.p.z, al = dx * ux + dz * uz, y0 = Q.pt(clamp((q.s + al) / Q.d))[1], up = Math.max(0, c.y - H.p.y - .10); a5.set(H.p.x + ux * al + (dx - ux * al) * .12, y0 + .115 + up, H.p.z + uz * al + (dz - uz * al) * .12); H.leg(l, c.clone().lerp(a5, k)); }
}
