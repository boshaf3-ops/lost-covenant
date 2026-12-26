// التسلّق: ركضة ودفعة بالقدم على الجدار، ويد تمسك ثم تلحقها الأخرى، والجسم يندفع مع كل مسكة. الأحجار والسلالم والحواف والحبال
import { T, v, clamp, lerp, smooth, damp, angd } from './core.js';
import { Spring } from './body.js';
const PI = Math.PI, TAU = PI * 2, q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), e1 = new T.Euler(0, 0, 0, 'YXZ'), a1 = v(), a2 = v(), a3 = v(), a4 = v(), a5 = v(), b1 = v(), m1 = new T.Matrix4(), m2 = new T.Matrix4();
/** بُعد سطح التسلّق عن الجدار عند الارتفاع y: السلّم مائل على الجدار */
export const off = (g, y) => g.lad ? clamp(g.o0 + g.o1 * (y - g.b0), .12, .70) : 0;
const bump = (t, a, b, c) => smooth(a, b, t) * (1 - smooth(b, c, t));
/** منحنى ناعم يمر بمفاتيح [زمن، قيمة] */
const kf = (K, t) => { let i = 1; while (i < K.length - 1 && K[i][0] < t) i++; const a = K[i - 1], b = K[i], h = b[0] - a[0], u = clamp((t - a[0]) / h), sl = j => j <= 0 || j >= K.length - 1 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]), u2 = u * u, u3 = u2 * u; return a[1] * (2 * u3 - 3 * u2 + 1) + b[1] * (3 * u2 - 2 * u3) + h * (sl(i - 1) * (u3 - 2 * u2 + u) + sl(i) * (u3 - u2)); };
/** نقطة على الجدار: x إلى يساره، وo بُعدها عن السطح */
const at = (g, x, y, o, out = v()) => out.set(g.x - g.nz * x + g.nx * o, y, g.z + g.nx * x + g.nz * o);
/** اتجاه الكف: F جهة الأصابع. على الجدار إلى أعلى، وعلى الحافة منبسطة إلى الأمام */
function palms(H, fy, fz) {
  const B = H.B, out = []; for (const [k, sg] of [['l', 1], ['r', -1]]) {
    const f = a1.copy(B['middle_01_' + k].position).normalize(), s = a2.copy(B['index_01_' + k].position).sub(B['pinky_01_' + k].position); s.addScaledVector(f, -s.dot(f)).normalize(); const p = a3.crossVectors(f, s).multiplyScalar(sg);
    m1.makeBasis(s, f, p).transpose(); const F = a4.set(0, fy, fz).normalize(), S = a1.set(-sg, 0, 0), Q = a5.crossVectors(F, S).multiplyScalar(sg); m2.makeBasis(S, F, Q).multiply(m1); out.push(new T.Quaternion().setFromRotationMatrix(m2));
  } return out;
}
/** مواضع اليدين بالترتيب: أحجار متبادلة يمينًا ويسارًا ثم الحافة لليدين. s: ١ يسار، −١ يمين */
function rungs(g) {
  if (g.H) return g.H; const H = []; let s = -1;
  for (let i = 0; i < g.S.length; i += 2) { const h = g.S[i]; if (h[1] > g.y1 - .34) break; s = g.lad ? H.length % 2 ? 1 : -1 : h[0] > 0 ? -1 : 1; H.push({ x: g.lad ? s * .135 : -h[0], y: h[1], s }); }
  H.push({ x: -s * .22, y: g.y1, s: -s, e: 1 }, { x: s * .22, y: g.y1, s, e: 1 }); return g.H = H;
}
const hand = (g, h) => h.e ? at(g, h.x, g.y1 + .03, .055 + off(g, g.y1)) : g.lad ? at(g, h.x, h.y - .045, off(g, h.y) + .055) : at(g, h.x, h.y, .185);
/** موطئ القدم: حجر قريب من الارتفاع المطلوب، وإلا فباطن القدم على الجدار نفسه */
function foot(g, s, w) {
  if (w < g.y0 + .16) return at(g, s * .13, g.y0 + .10, .30 + off(g, g.y0)); w = Math.min(w, g.y1 - .16); let b = null, bd = .17;
  for (const h of g.S) { if (!g.lad && (h[0] > 0 ? -1 : 1) !== s) continue; const d = Math.abs(h[1] + (g.lad ? .125 : .15) - w); if (d < bd) { bd = d; b = h; } }
  return b ? g.lad ? at(g, s * .10, b[1] + .125, off(g, b[1]) + .10) : at(g, -b[0], b[1] + .15, .24) : at(g, s * .17, w, .175 + off(g, w));
}
/** ينقل طرفًا إلى b بعد انتظار d خلال مدة t، بقوس يبتعد عن الجدار */
const set = (l, b, d, t, arc = .10, up = .05) => { l.b.copy(b); l.c = -d; l.T = Math.max(.05, t); l.arc = arc; l.up = up; l.on = l.fr = l.go = 0; };
const rest = (q, n) => { const g = q.g, R = q.R; return Math.max(q.y0, n === R.length - 1 ? g.y1 - 1.58 : R[n].y - (R[n].e ? 1.80 : 1.82)); };
/** بداية المسك: من ركض (دفعة بالقدم وقفزة)، أو من وقوف، أو من فوق السطح للنزول */
function enter(H) {
  const q = H.gp, g = q.g, R = q.R = rungs(g), N = R.length - 1, y0 = q.y0 = Math.max(g.y0, Math.min(H.p.y, g.y1 - 1.2)), L = q.L = [0, 1, 2, 3].map(i => ({ p: (i < 2 ? H.arms[i] : H.legs[i - 2]).c.getWorldPosition(v()), a: v(), b: v(), c: 0, T: 0, on: 1, fr: 0, go: 0 }));
  q.js = new Spring(16, .34); q.sw = new Spring(6.2, .13); q.P = null; q.v = 0; q.u = 0; q.rt = 0; q.m = null; q.ya = H.p.y; q.oa = (H.p.x - g.x) * g.nx + (H.p.z - g.z) * g.nz; q.xa = (H.p.x - g.x) * -g.nz + (H.p.z - g.z) * g.nx;
  if (q.top) {
    q.s = 'top'; q.T = 1.02; q.n = N; q.y0 = g.y0; q.y1 = rest(q, N); const T_ = q.T;
    set(L[2], at(g, .12, g.y1 + .09, -.10), .02 * T_, .22 * T_, 0, .16); set(L[3], at(g, -.13, g.y1 + .09, -.04), .14 * T_, .22 * T_, 0, .16);
    set(L[0], at(g, .22, g.y1 + .03, .03), .26 * T_, .16 * T_, 0, .06); set(L[1], at(g, -.22, g.y1 + .03, .03), .34 * T_, .16 * T_, 0, .06); return;
  }
  let n = -1; if (q.s0 > 3.2) { for (let i = 1; i <= N; i++) if (R[i].y <= y0 + 2.98 && rest(q, i) < y0 + 1.42) n = i; if (n > 0 && rest(q, n) < y0 + .34) n = -1; }
  if (n > 0) {
    q.s = 'leap'; q.n = n; q.y1 = rest(q, n); q.T = clamp(.36 + (q.y1 - q.ya) * .15, .40, .54); const t = q.T, e = q.e = R[n].s, f = e > 0 ? 3 : 2, h = e > 0 ? 0 : 1;
    set(L[f], at(g, -e * .10, Math.min(q.ya + .64, g.y1 - .5), .17 + off(g, q.ya + .64)), 0, .20 * t, .02, .05); L[5 - f].fr = 1; set(L[h], hand(g, R[n]), .34 * t, .38 * t, .10, .10); set(L[1 - h], hand(g, R[n - 1]), .56 * t, .42 * t, .12, .08);
  } else {
    n = 1; for (let i = 1; i <= N; i++) if (R[i].y <= y0 + 2.04) n = i; q.s = 'in'; q.n = n; q.y1 = rest(q, n); q.T = .36; const t = q.T, e = q.e = R[n].s, f = e > 0 ? 3 : 2, h = e > 0 ? 0 : 1;
    set(L[1 - h], hand(g, R[n - 1]), 0, .55 * t, .08, .08); set(L[h], hand(g, R[n]), .28 * t, .66 * t, .08, .08); set(L[f], foot(g, -e, q.y1 + .34), .34 * t, .6 * t, .10, .05); set(L[5 - f], foot(g, e, q.y1 + .03), .74 * t, .6 * t, .10, .05);
  }
}
/** المسكة التالية: +١ صعود، −١ نزول، −٢ سقطة قصيرة ثم إمساك */
function step(H, q, u, run, cs) {
  const g = q.g, R = q.R, N = R.length - 1, L = q.L; if (!u) return;
  if (u > 0) { if (q.n >= N) { q.s = 'over'; q.u = 0; q.T = run ? .80 : .94; const t = q.T, i = q.lf = L[2].p.y > L[3].p.y ? 0 : 1, s = i ? -1 : 1; q.ya = q.y; set(L[2 + i], at(g, s * .16, g.y1 + .10, -.13), .40 * t, .30 * t, .16, .16); set(L[3 - i], at(g, -s * .12, g.y1 + .10, -.52), .66 * t, .34 * t, .05, .22); L[3 - i].fr = 2; for (const l of [L[0], L[1]]) if (!l.on) { l.p.copy(l.b); l.on = 1; } return; } }
  else if (q.n <= 1 || q.y - q.y0 < .62) { H.letGo(1, 1); return; }
  const d = u > 0 ? 1 : run && q.n >= 4 && !R[q.n].e && rest(q, q.n - 2) > q.y0 + .5 ? -2 : -1, to = q.n + d, y1 = rest(q, to), D = Math.abs(y1 - q.y), t = d > 0 ? clamp(D / ((run ? 2.05 : 1.45) * cs), .27, .62) : d < -1 ? .44 : clamp(D / 2.2, .20, .40), e = d > 0 ? R[to].s : R[q.n].s, f = e > 0 ? 3 : 2, h = e > 0 ? 0 : 1; q.m = { t: 0, T: t, d, a: q.y, b: y1, to, e };
  if (d > 0) { set(L[h], hand(g, R[to]), .14 * t, .46 * t, .12, .08); set(L[f], foot(g, -e, y1 + .37), .20 * t, .52 * t, .13, .05); }
  else if (d === -1) { set(L[h], hand(g, R[Math.max(0, q.n - 2)]), .10 * t, .60 * t, .12, .02); set(L[f], foot(g, -e, y1 + .03), .0, .55 * t, .11, .02); set(L[5 - f], foot(g, e, y1 + .37), .40 * t, .55 * t, .11, .02); }
  else { set(L[h], hand(g, R[q.n - 2]), .02 * t, .90 * t, .13, 0); set(L[1 - h], hand(g, R[q.n - 3]), .08 * t, .92 * t, .13, 0); set(L[f], foot(g, -e, y1 + .06), .0, .92 * t, .05, 0); set(L[5 - f], foot(g, e, y1 + .34), .05 * t, .90 * t, .05, 0); H.on.scrape && H.on.scrape(H.p); }
}
export function gripTick(H, dt, inp) {
  const q = H.gp, g = q.g; if (!q.s) enter(H); q.t += dt; H.sp = q.t < .4 ? (q.s0 || 0) * Math.exp(-9 * q.t) : 0; const tr = Math.atan2(-g.nx, -g.nz), run = inp && inp.run && !H.tired, cs = (H.cs || 1) * (H.tired ? .68 : 1), y9 = q.y;
  // العصا: من دفع نفسه إلى الجدار أو إلى خارج السطح يبقى مقصوده حتى يتركها، مهما دارت الكاميرا
  let u = 0; if (inp && inp.k > .25) { const f = inp.f ?? 0, r = inp.r ?? 0, l = Math.hypot(f, r) || 1; if (q.f0 === undefined) q.f0 = [f / l, r / l, q.top ? -1 : 1]; if (q.f0 && q.f0[0] * f / l + q.f0[1] * r / l > .5) u = q.f0[2]; else { q.f0 = null; u = Math.abs(f) / l > .4 ? Math.sign(f) : 0; } } else q.f0 = null;
  const O = y => .42 + off(g, y + .95);
  if (q.s === 'top') {
    const k = q.u = Math.min(1, q.t / q.T), hg = g.roof, o = kf([[0, q.oa], [.30, -.12], [.52, .10], [.80, O(q.y1) + .06], [1, O(q.y1)]], k); q.y = kf([[0, q.ya], [.20, g.y1 - .02], [.38, g.y1], [.60, g.y1 - .72], [.84, q.y1 - .06], [1, q.y1]], k); H.p.copy(at(g, q.xa * (1 - smooth(0, .4, k)), q.y, o)); H.ry = q.r0 + angd(q.r0, tr) * smooth(.06, .44, k); for (const [i, a, h] of [[2, .40, .37], [3, .50, .03]]) if (k > a && !(q.dn & i)) { q.dn |= i; set(q.L[i], foot(g, i === 2 ? 1 : -1, q.y1 + h), 0, .40 * q.T, .20, .02); } if (k >= 1) { q.s = 'hang'; q.rt = 0; }
  } else if (q.s === 'leap' || q.s === 'in') {
    const k = q.u = Math.min(1, q.t / q.T), D = q.y1 - q.ya; q.y = q.ya + D * (q.s === 'leap' ? kf([[0, 0], [.20, .09], [.48, .60], [.72, 1.0], [1, 1]], k) : smooth(.2, 1, k)); H.p.copy(at(g, q.xa * (1 - smooth(0, .7, k)), q.y, lerp(q.oa, O(q.y), smooth(0, .55, k)))); H.ry = q.r0 + angd(q.r0, tr) * smooth(0, .45, k); if (k >= 1) { if (q.s === 'leap') { q.sw.kick(q.e * 2.6); q.js.kick(-.9); } q.s = 'hang'; q.rt = 0; }
  } else if (q.s === 'over') {
    q.u += dt / q.T; const k = Math.min(1, q.u), a = q.ya - g.y1; q.y = g.y1 + kf([[0, a], [.30, -1.14], [.52, -.74], [.74, -.14], [1, 0]], k); H.p.copy(at(g, 0, q.y, kf([[0, O(q.ya)], [.30, .40 + off(g, g.y1)], [.52, .25], [.74, -.02], [1, -.30]], k))); H.ry = tr;
    if (k >= 1) { H.st = 'free'; H.gr = true; H.p.y = g.y1; H.sp = inp && inp.k > .3 ? inp.run ? 4.4 : 2.4 : 0; H.bd.vd = H.ry; return; }
  } else {
    if (!q.m) step(H, q, u, run, cs); if (H.st !== 'grip') return;
    if (q.m) { const m = q.m; m.t += dt; const k = m.t / m.T; if (k >= 1) { q.y = m.b; q.n = m.to; q.m = null; q.rt = 0; q.e = q.R[q.n].s; if (m.d < 0) q.js.kick(m.d < -1 ? -1.5 : -.55); step(H, q, u, run, cs); if (H.st !== 'grip') return; if (q.m) q.m.t = Math.min(m.t - m.T, .03); } else q.y = lerp(m.a, m.b, m.d > 0 ? k - .80 / TAU * Math.sin(TAU * k) : m.d < -1 ? k ** 1.9 : lerp(smooth(0, 1, k), k ** 1.7, .6)); } else q.rt += dt;
    if (q.s === 'over') return; H.p.copy(at(g, 0, q.y, O(q.y))); H.ry = tr;
  }
  q.v = (q.y - y9) / Math.max(dt, .001);
}
const turn = (b, p, w, r) => b && b.quaternion.premultiply(q1.setFromEuler(e1.set(p, w, r)));
/** وضعية الجسم: إزاحة الحوض (يسار، أعلى، نحو الجدار)، ميله ولفّه وإمالته، ثم الظهر، ثم الرأس، ثم انبساط الكفين */
function want(H, q) {
  const e = q.e ?? 1, br = Math.sin(H.gt * 1.7), k = q.u;
  if (q.s === 'top') return [0, kf([[0, 0], [.18, -.22], [.38, -.44], [.60, -.30], [.84, .02], [1, -.12]], k), kf([[0, 0], [.38, -.10], [.62, -.06], [1, -.02]], k), kf([[0, 0], [.36, .55], [.60, .40], [.85, .02], [1, .06]], k), 0, 0, kf([[0, 0], [.36, .55], [.60, .55], [.85, .05], [1, .04]], k), 0, 0, kf([[0, .1], [.36, .10], [.60, -.30], [1, -.18]], k), 0, bump(k, .2, .5, .95)];
  if (q.s === 'leap') { const w = bump(k, -.1, .14, .34), s = bump(k, .20, .58, .95); return [e * .07 * smooth(.3, .7, k), -.08 - .10 * w + .15 * s - .20 * smooth(.74, 1, k), -.04 - .06 * w + .04 * s, .10 + .06 * w, e * .14 * s, -e * .14 * s, .16 * (1 - smooth(.1, .4, k)) - .20 * s + .04, -e * .34 * s, e * .30 * s + e * .06, -.36, e * .16, 0]; }
  if (q.s === 'over') return [0, kf([[0, -.12], [.30, -.12], [.52, -.02], [.74, -.36], [1, -.05]], k), kf([[0, -.02], [.30, .02], [.52, .0], [1, 0]], k), kf([[0, .06], [.30, .24], [.52, .55], [.74, .55], [1, .06]], k), 0, (q.lf ? 1 : -1) * .16 * bump(k, .3, .62, .95), kf([[0, .04], [.30, .22], [.52, .42], [.74, .55], [1, .08]], k), 0, 0, kf([[0, -.2], [.30, -.36], [.55, -.62], [.74, -.5], [1, 0]], k), 0, smooth(.12, .40, k)];
  const m = q.m; if (m && m.d < -1) { const t = m.t / m.T; return [0, .06 - .30 * smooth(.72, 1, t), -.06, .02, 0, 0, -.06 + .10 * smooth(.7, 1, t), 0, 0, .16, m.e * .3, 0]; }
  if (m) {
    const t = m.d > 0 ? m.t / m.T : 1 - m.t / m.T, E = m.e, w = bump(t, -.10, .12, .32), s = bump(t, .20, .58, 1.04), c = smooth(.08, .68, t), f = m.d > 0 ? 1 : .72, lk = m.d > 0 ? 1 : 0;
    return [(lerp(-E * .06, E * .06, c) + E * .04 * s) * f, -.17 - .11 * w * f + .20 * s * f, -.02 - .09 * w + .05 * s, .06 + .12 * w - .05 * s, lerp(-E * .07, E * .07, c) + E * .13 * s * f, lerp(E * .07, -E * .07, c) - E * .15 * s * f, .04 + .16 * w - .18 * s * f, lerp(E * .12, -E * .12, c) - E * .30 * s * f, lerp(-E * .11, E * .11, c) + E * .22 * s * f, lk ? -.30 + .10 * w : .22, E * (lk ? .26 : -.34) * (.4 + .6 * s), 0];
  }
  if (q.n === q.R.length - 1) return [0, -.12 + br * .008, -.03, .08, 0, 0, .04, 0, 0, -.18 + br * .02, 0, 0]; return [e * .06, -.17 + br * .009, -.03, .07, e * .07, -e * .07, .05, -e * .12, e * .11, -.18 + br * .02, e * .12 + Math.sin(H.gt * .5) * .12, 0];
}
/** الأطراف الأربعة: 0 يد يسار، 1 يد يمين، 2 قدم يسار، 3 قدم يمين */
export function holds(H, k, dt) {
  const q = H.gp, g = q.g; if (!q.s || !q.L) return; const R = H.r, B = H.B, L = q.L, on = H.st === 'grip', y = H.p.y; if (!H.pq) { H.pq = palms(H, .80, .60); H.pf = palms(H, -.08, 1); }
  const W = on ? want(H, q) : q.P || want(H, q), P = q.P || (q.P = W.slice()), kd = 1 - Math.exp(-21 * dt); for (let i = 0; i < P.length; i++) P[i] += (W[i] - P[i]) * kd;
  const J = q.js.to(0, dt), S = q.sw.to(0, dt), pe = B.pelvis; pe.position.x += (P[0] + S * .10) * k; pe.position.y += (P[1] + J) * k; pe.position.z += P[2] * k; turn(pe, P[3] * k, P[4] * k, (P[5] - S * .16) * k); const a = P[6] / 3 * k, b = P[7] / 3 * k, c = (P[8] + S * .10) / 3 * k; turn(B.spine_01, a, b, c); turn(B.spine_02, a, b, c); turn(B.spine_03, a, b, c); turn(B.neck_01, P[9] * .45 * k, P[10] * .45 * k, -c); turn(B.head, P[9] * .55 * k, P[10] * .55 * k, -c);
  const sh = y + 1.40 + P[1]; for (const [i, n, s] of [[0, 'clavicle_l', 1], [1, 'clavicle_r', -1]]) turn(B[n], 0, 0, s * clamp((L[i].p.y - sh) / .5) * .40 * k); pe.updateMatrixWorld(true);
  // بعد التوقف لحظة تبحث القدم المتدلية أو الممدودة عن موطئ
  if (on && q.s === 'hang' && !q.m && q.rt > .07) { const e = q.R[q.n].s; for (let i = 0; i < 2; i++) { const l = L[2 + i], s = i ? -1 : 1, w = y + (s === -e ? .37 : .03); if ((l.on || l.fr) && (l.fr || Math.abs(l.p.y - w) > .20) && !(L[3 - i].T && !L[3 - i].on && !L[3 - i].fr)) set(l, foot(g, s, w), i * .02, .19, .12, .05); } }
  for (let i = 0; i < 4; i++) {
    const h = i < 2, s = i % 2 ? -1 : 1, lim = h ? H.arms[i] : H.legs[i - 2], l = L[i]; let tw = 0;
    if (on && !l.on && l.fr !== 1) { l.c += dt; if (l.c > 0) { if (!l.go) { l.go = 1; l.a.copy(l.p); l.fr = 0; } const u = Math.min(1, l.c / l.T), e = smooth(0, 1, u), m = Math.sin(PI * e); l.p.lerpVectors(l.a, l.b, e); l.p.x += g.nx * m * l.arc; l.p.z += g.nz * m * l.arc; l.p.y += m * l.up; tw = m; if (u >= 1) { l.on = 1; if (q.s === 'hang') { if (h) q.js.kick(-.36); } if (q.s !== 'top' || h) H.on.grip && H.on.grip(h, l.b, g.lad); } } }
    if (!h && (l.fr || on)) { const o = lim.a.getWorldPosition(b1); if (l.fr) { a3.set(s * .07 + S * .22, -.84, -.10 + J * .3).applyQuaternion(R.quaternion).add(o); l.p.lerp(a3, 1 - Math.exp(-13 * dt)); } else if (l.on) { const d = l.p.distanceTo(o); if (d > .955) { l.p.sub(o).multiplyScalar(.955 / d).add(o); if (d > 1.02) l.fr = 1; } } }
    const t = a4.copy(l.p); if (k < 1) t.lerp(lim.c.getWorldPosition(a5), 1 - k); const fl = P[11];
    H.leg(lim, t, (h ? a5.set(lerp(.70, .62, fl) * s, lerp(-.7, .05, fl), lerp(-.22, -.8, fl)) : l.fr ? a5.set(.35 * s, .1, .9) : a5.set(.95 * s, .15, .55)).applyQuaternion(R.quaternion), k); const c = lim.c; q2.copy(R.quaternion); if (h) q2.multiply(q3.copy(H.pq[i]).slerp(H.pf[i], fl)); else { const sm = l.on && !l.fr ? -.34 : .62; l.tp = damp(l.tp ?? 0, sm, 14, dt); q2.multiply(q1.setFromEuler(e1.set(l.tp, .24 * s, 0))); } c.parent.getWorldQuaternion(q1); c.quaternion.slerp(q1.invert().multiply(q2), k * (h ? 1 - .45 * tw : 1)); c.updateMatrixWorld(true);
  }
}
/** فوق الحبل: ذراعان مفتوحتان، وقدم أمام قدم على خط الحبل نفسه */
export function balance(H, k) {
  const R = H.r, q = H.rp, t = H.gt, sp = q ? Math.min(1, Math.abs(q.v) / 3) : 0, m = lerp(.8, 1.5, sp), w = (Math.sin(t * 2.2) * .10 + Math.sin(t * 3.7) * .045) * m;
  for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a = H.arms[i]; a4.set(.60 * s, 1.20 + w * s, .12 - sp * .10); R.localToWorld(a4); const c = a.c.getWorldPosition(a5).lerp(a4, k).clone(); H.leg(a, c, a5.set(.2 * s, -.9, -.35).applyQuaternion(R.quaternion), k); }
  if (!q || H.st !== 'rope') return; const Q = q.R, ux = (Q.b[0] - Q.a[0]) / Q.d, uz = (Q.b[2] - Q.a[2]) / Q.d;
  for (const l of H.legs) { const c = l.c.getWorldPosition(a4), dx = c.x - H.p.x, dz = c.z - H.p.z, al = dx * ux + dz * uz, y0 = Q.pt(clamp((q.s + al) / Q.d))[1], up = Math.max(0, c.y - H.p.y - .10); a5.set(H.p.x + ux * al + (dx - ux * al) * .12, y0 + .115 + up, H.p.z + uz * al + (dz - uz * al) * .12); H.leg(l, c.clone().lerp(a5, k)); }
}
