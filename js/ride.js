// الراكب: جسمه كله محسوب من حركة الدابة: حوضه يتبع السرج، وظهره يمتص الهزة، ويميل إذا عدت وإذا لفّت وإذا وقفت. والصعود على السرج والنزول عنه
import { T, v, clamp, lerp, smooth, damp, angd } from './core.js';
import { Spring } from './body.js';
const PI = Math.PI, TAU = PI * 2, q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), e1 = new T.Euler(0, 0, 0, 'YXZ'), a1 = v(), a2 = v(), a3 = v(), a4 = v();
const bump = (t, a, b, c) => smooth(a, b, t) * (1 - smooth(b, c, t)), cs = (p, o) => Math.cos(TAU * (p - o));
/** منحنى ناعم بمفاتيح [زمن، قيمة] أو [زمن، س، ص، ع] */
const kf = (K, t, c = 1) => { let i = 1; while (i < K.length - 1 && K[i][0] < t) i++; const a = K[i - 1], b = K[i], h = b[0] - a[0], u = clamp((t - a[0]) / h), sl = j => j <= 0 || j >= K.length - 1 ? 0 : (K[j + 1][c] - K[j - 1][c]) / (K[j + 1][0] - K[j - 1][0]), u2 = u * u, u3 = u2 * u; return a[c] * (2 * u3 - 3 * u2 + 1) + b[c] * (3 * u2 - 2 * u3) + h * (sl(i - 1) * (u3 - 2 * u2 + u) + sl(i) * (u3 - u2)); };
const kv = (K, t, o) => o.set(kf(K, t, 1), kf(K, t, 2), kf(K, t, 3));
const turn = (b, p, w, r, k) => b && b.quaternion.slerp(q1.setFromEuler(e1.set(p, w, r)), k);
/** الجذع: C = [حوض س، ص، ع، ميل الحوض، لفّه، إمالته، ميل الظهر، لفّه، إمالته، ميل الرأس، لفّه] */
function trunk(H, C, k) {
  const B = H.B, pe = B.pelvis; pe.position.lerp(a1.set(C[0], C[1], C[2]), k); turn(pe, C[3], C[4], C[5], k); for (const n of ['spine_01', 'spine_02', 'spine_03']) turn(B[n], C[6] / 3, C[7] / 3, C[8] / 3, k); turn(B.neck_01, C[9] * .45, C[10] * .45, -C[8] * .3, k); turn(B.head, C[9] * .55, C[10] * .55, -C[8] * .3, k); turn(B.clavicle_l, 0, 0, 0, k); turn(B.clavicle_r, 0, 0, 0, k); pe.updateMatrixWorld(true);
}
/** طرف إلى نقطة في العالم. القدم: كعبها أسفل من أصابعها */
function limb(H, l, t, pole, k, foot) {
  if (k < .01) return; if (k < 1) t = a4.copy(l.c.getWorldPosition(a3)).lerp(t, k); H.leg(l, t, pole.applyQuaternion(H.r.quaternion), k); if (foot) { const c = l.c; q2.copy(H.r.quaternion).multiply(q1.setFromEuler(e1.set(foot[0], foot[1], 0))); c.parent.getWorldQuaternion(q3); c.quaternion.slerp(q3.invert().multiply(q2), k); c.updateMatrixWorld(true); }
}
export function rider(H, k, dt) {
  const m = H.mt, R = H.r; if (!m) return; let q = H.rd; if (!q || q.m !== m) q = H.rd = { m, sp: m.sp, ac: 0, ln: new Spring(9.5, .50), sd: new Spring(8, .62), g: 0, t: 0, bk: 0, up: 0, y: H.p.y - m.y, C: null, F: [v(), v()], A: [v(), v()] }, H.sl && (q.F = H.sl.slice(0, 2), q.A = H.sl.slice(2), H.sl = null);
  const cm = m.camel, a = dt > 0 ? clamp((m.sp - q.sp) / dt, -16, 16) : 0, ph = m.ph(), c = m.p.clip, w = smooth(.15, 1.1, m.sp); q.sp = m.sp; q.ac = damp(q.ac, a, 9, dt); q.g = damp(q.g, c === 'Run_Loop' ? cm ? .30 : 1 : c === 'Canter_Loop' ? .60 : 0, 5.5, dt); q.t = damp(q.t, c === 'Trot_Loop' ? 1 : 0, 7, dt); q.bk = damp(q.bk, smooth(3, 7, -q.ac), 8, dt); const g = q.g, tr = q.t, bk = q.bk, wk = w * (1 - g) * (1 - tr), pc = cm && c === 'Run_Loop' ? 1 : 0;
  const s0 = H.p.y - m.y; q.y = damp(q.y, s0, 2.2, dt); const dv = clamp(s0 - q.y, -.2, .2), rise = Math.max(0, cs(ph, .46)) ** .8 * tr, br = Math.sin(H.gt * 1.6);
  // الجذع: المطلوب ميله عن الرأسي، والدابة نفسها تميله معها فنطرح ذلك
  q.ln.kick(-a * dt * .085); const L = .03 + .15 * tr + .10 * rise + (cm ? .30 : .74) * g + .07 * g * cs(ph, .62) - .42 * bk * (1 - .4 * g) + .02 * wk * cs(2 * ph, .1) + .11 * pc * cs(2 * ph, .30) - R.rotation.x * .85, l = q.ln.to(L, dt), sd = q.sd.to((m.roll || 0) * .55, dt), sw = .055 * wk * cs(ph, .33) + .05 * tr * cs(ph, .05) + .06 * pc * cs(ph, .2), yw = clamp(m.bend || 0, -.6, .6);
  const C = [sw * .35 + .035 * pc * cs(ph, .25), .108 + br * .004 + .010 * wk * cs(2 * ph, .3) + .085 * rise + g * (cm ? .02 : .135) - dv * (.15 + .5 * g), (cm ? 0 : .03 * rise - .115 * g) + .02 * bk, l * .44, yw * .12, sw * .9, l * .56 + .10 * tr * (1 - rise) * .4, yw * .45 - sw * .5, sd - sw * 1.3, -l * .74 - .04 + br * .012, yw * .75];
  if (!q.C) q.C = C.slice(); const kd = 1 - Math.exp(-24 * dt); for (let i = 0; i < C.length; i++) q.C[i] += (C[i] - q.C[i]) * kd; trunk(H, q.C, k);
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, f = q.F[i], h = q.A[i], n = cm ? .40 : .335; a2.set(s * (n + .01 * g), -.60 + .055 * g + .012 * tr * cs(2 * ph, .2) - .02 * bk, (cm ? .22 : .13) - .19 * g + .20 * bk * (1 - g * .3) + .02 * tr * cs(2 * ph, .7)); if (f.lengthSq() < 1e-6) f.copy(a2); f.lerp(a2, 1 - Math.exp(-14 * dt)); limb(H, H.legs[i], R.localToWorld(a2.copy(f)), a1.set(.80 * s, .12, .85), k, [-.20 + .12 * g + .08 * rise, .32 * s]);
    a2.set(s * .10 + yw * .10, .275 + .035 * g + .012 * wk * cs(2 * ph, .4) + .05 * bk, .31 + .29 * g + .05 * g * cs(ph, .55) + .03 * wk * cs(2 * ph, .3) - .17 * bk); if (h.lengthSq() < 1e-6) h.copy(a2); h.lerp(a2, 1 - Math.exp(-13 * dt)); limb(H, H.arms[i], R.localToWorld(a2.copy(h)), a1.set(.72 * s, -.62, -.40), i ? k : k * (1 - smooth(0, 1, H.wrist || 0)));
  }
}
/** الصعود على السرج: يمسك العُرف والسرج، ويضع قدمه القريبة، ويدفع، ثم تلتف رجله البعيدة فوق الكفل ويجلس. والنزول عكسه */
export function saddle(H, q, dt) {
  const m = q.m, s = q.s, u = q.u, x0 = q.dn || .74, dy = (q.dy || 0) * (1 - smooth(.05, .42, u)), c = Math.cos(m.ry), n = Math.sin(m.ry), hs = q.hs, sz = q.sz, W = (x, y, z, o = v()) => o.set(m.x + c * x + n * z, m.y + y, m.z - n * x + c * z), L = o => { const x = o.x - m.x, z = o.z - m.z; return [c * x - n * z, o.y - m.y, n * x + c * z]; };
  if (!q.f) { const y = q.dy || 0, z = sz - .12; q.f = q.dn ? [[x0 * s, .085 + y, z + s * .11], [x0 * s, .085 + y, z - s * .11], [x0 * s, .82 + y, z + s * .27], [x0 * s, .82 + y, z - s * .27]] : [...H.legs, ...H.arms].map(l => L(l.c.getWorldPosition(v()))); q.w = q.dn ? 1 : 0; } q.w = Math.min(1, q.w + dt / (q.dn ? .12 : .14)); const k = smooth(0, 1, q.w) * (q.k ?? 1);
  const A = s > 0 ? 0 : 1, Z = 1 - A, st = Math.max(.22, hs - .92), P = [kf([[0, x0], [.16, lerp(x0, .62, .8)], [.40, .48], [.60, .32], [.78, .09], [1, 0]], u) * s, kf([[0, .95], [.13, .84], [.30, Math.max(1.04, hs * .5 + .3)], [.50, hs - .10], [.66, hs + .21], [.80, hs + .25], [1, hs + .108]], u) + dy, sz + kf([[0, -.12], [.30, -.09], [.55, -.13], [.78, -.05], [1, 0]], u)], ry = m.ry - s * PI / 2 * (1 - smooth(.38, .90, u));
  const off = lerp(.962, .108, smooth(.22, 1, u)); W(...P, H.p); H.p.y -= off; H.ry = ry; const R = H.r; R.position.copy(H.p); R.rotation.set(0, ry, 0); R.updateMatrixWorld(true); const tl = kf([[0, .06], [.13, .34], [.32, .26], [.52, .50], [.70, .66], [.86, .34], [1, .04]], u);
  trunk(H, [0, off, 0, tl * .5, 0, s * .14 * bump(u, .42, .66, .95), tl * .5, 0, -s * .10 * bump(u, .42, .66, .95), -tl * .55 + .05, 0], k); const ex = (i, y) => [[0, q.f[i][0], y ?? q.f[i][1], q.f[i][2]]], end = (i, z, h) => [s * 0 + (i ? -1 : 1) * .335 * (h ? .30 : 1), hs + (h ? .275 : -.60), sz + z];
  const fa = [...ex(A), [.05, ...q.f[A]], [.13, s * .50, st * .75, sz + .02], [.21, s * .37, st, sz + .06], [.84, s * .37, st, sz + .06], [1, ...end(A, .13)]], fz = [...ex(Z), [.33, ...q.f[Z]], [.47, s * .62, hs - .80, sz - .42], [.60, s * .44, hs - .05, sz - .80], [.71, s * .04, hs + .36, sz - .78], [.81, -s * .30, hs + .12, sz - .52], [.91, -s * .40, hs - .36, sz - .12], [1, ...end(Z, .13)]];
  const sl = H.sl || (H.sl = [v(), v(), v(), v()]), kp = (K, i) => { kv(K, u, a2); sl[i].set(a2.x, a2.y - hs, a2.z - sz); return a2; };
  limb(H, H.legs[A], kp(fa, A) && W(a2.x, a2.y, a2.z, a2), a1.set(A ? -.5 : .5, .1, 1), k, [-.10, 0]); limb(H, H.legs[Z], kp(fz, Z) && W(a2.x, a2.y, a2.z, a2), a1.set(Z ? -.7 : .7, -.1, .8), k, [lerp(-.1, .75, bump(u, .34, .62, .92)), 0]);
  const ha = [...ex(2 + A), [.13, s * .05, hs + .13, sz + .34], [.84, s * .03, hs + .13, sz + .34], [1, ...end(A, .31, 1)]], hz = [...ex(2 + Z), [.05, ...q.f[2 + Z]], [.18, s * .10, hs + .10, sz - .22], [.58, s * .06, hs + .12, sz - .20], [.74, -s * .10, hs + .16, sz + .20], [1, ...end(Z, .31, 1)]];
  limb(H, H.arms[A], kp(ha, 2 + A) && W(a2.x, a2.y, a2.z, a2), a1.set(A ? -.7 : .7, -.5, -.3), k); limb(H, H.arms[Z], kp(hz, 2 + Z) && W(a2.x, a2.y, a2.z, a2), a1.set(Z ? -.7 : .7, -.5, -.3), k);
}
