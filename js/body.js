// ثقل الجسم: زخم الحركة، نوابض الميل واللفّة والنزول، أثر الضربات، وتثبيت القدمين على الأرض
import { T, v, clamp, lerp, smooth, damp, angd, Q } from './core.js'; import { dashSteps, pant } from './moves.js';
const t1 = v(), t2 = v(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(0, 0, 0, 'YXZ'), UP = v(0, 1, 0), PI = Math.PI;
/** نابض: w سرعته، z تخميده. أقل من 1 يعني أنه يتجاوز الهدف قليلًا ثم يرجع، وهذا هو الإحساس بالوزن */
export class Spring {
  constructor(w, z = 1) { this.w = w; this.z = z; this.x = 0; this.u = 0; }
  to(g, dt, w = this.w, z = this.z) { const n = dt > .018 ? dt > .034 ? 3 : 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { this.u += (w * w * (g - this.x) - 2 * z * w * this.u) * h; this.x += this.u * h; } return this.x; }
  kick(u) { this.u += u; } set(x = 0) { this.x = x; this.u = 0; }
}
/** حركات تملك الجسم كله، فلا نميّلها ولا نثبّت قدميها */
const OWN = /^(Roll|M_(Roll|St|Leap|Jump|Land|Fall|Slip|Up|Back|Trip|Pull|Mount)|Climb|Lay|Death|Swim|Ride|Sit|Driving|Slide|Hit_Knock|Fixing|Push|PickUp|Farm|Tree)/;
export class Body {
  constructor(H) {
    this.H = H; this.rv = 0; this.vd = 0; this.slp = 0; this.pl = null; this.pw = 0; this.lw = 0; this.td = 0; this.sway = 0; this.own = 1;
    this.sl = new Spring(9, .5); this.sf = new Spring(8.5, .55); this.tw = new Spring(12, .72); this.dy = new Spring(15, .42);
    this.ip = new Spring(15, .32); this.ir = new Spring(15, .32); this.iy = new Spring(14, .34);
    this.fl = [0, 1].map(() => ({ on: 0, x: 0, z: 0, a: 0, t: 1, d: .3, x0: 0, z0: 0, a0: 0, w: 0 })); this.x = { on: 0, rx: 0, rz: 0, dy: 0, px: 0, pz: 0, py: 0, sp: 0, sr: 0, sy: 0, ar: 0 }; this.tk = this.kn = this.bp = this.st = 0; this.D = [v(), v()]; this.Dq = [new T.Quaternion(), new T.Quaternion()]; this.o = v();
  }
  /** بعد نقل البطل إلى مكان جديد */
  reset() { const H = this.H; this.rv = 0; this.vd = H.ry; this.slp = 0; this.pl = null; this.pw = this.lw = 0; for (const s of [this.sl, this.sf, this.tw, this.dy, this.ip, this.ir, this.iy]) s.set(); for (const f of this.fl) f.on = 0; for (const k in this.x) this.x[k] = 0; this.o.copy(H.p); }
  /** ضربة على الجسم من اتجاه a (زاوية العالم التي تدفع إليها) بقوة s */
  hit(a, s = 1, lo = 0) { const d = angd(this.H.ry, a); this.ip.kick(Math.cos(d) * s * 4.6); this.ir.kick(-Math.sin(d) * s * 4.2); this.iy.kick((Math.sin(d) || (Math.random() - .5)) * s * 3.4 + (Math.random() - .5) * s * 1.6); this.dy.kick(-s * (1.1 + lo)); }
  /** النزول على الأرض بسرعة vi: الركبتان تمتصانها */
  land(vi) { this.dy.kick(-clamp(vi * .62, 0, 7)); this.ip.kick(clamp(vi * .16, 0, 1.6)); }
  /** اتجاه الجسم والزخم والسرعة: الرأس والصدر يسبقان، ثم الورك، ثم يتبعهما الزخم */
  steer(dt, tgt, want) {
    const H = this.H, hv = H.held && H.held.heavy, os = H.sp; let sp = os; const run = smooth(1, 7, sp), air = !H.gr; if (sp < .1) this.vd = H.ry;
    const tn = tgt > 0 ? H.tn = null : H.tn; if (tn != null) want = tn; const on = tgt > 0 || tn != null; let da = on ? angd(H.ry, want) : 0; if (tn != null && Math.abs(da) < .02 && Math.abs(this.rv) < .25) H.tn = null; if (Math.abs(da) > 2.3) { if (!this.td) this.td = Math.sign(da) || 1; if (Math.sign(da) !== this.td) da += this.td * 2 * PI; } else this.td = 0; const ad = Math.abs(da);
    if (!this.pl && tgt > 0 && sp > 3.2 && ad > 2 && !air && !H.plat) { this.pl = { t: 0, s: sp, i: this.fore(), n: 0 }; H.on.plant && H.on.plant(sp); }
    if (this.pl) { const p = this.pl; p.t += dt; if (sp < 1.15 || p.t > .6 || ad < .9 || air) this.pl = null; }
    const pl = !!this.pl, k = (pl ? lerp(16, 95, smooth(4.4, 1.7, sp)) : hv ? 30 : lerp(125, 46, run)) * (air ? .45 : 1), z = pl ? .95 : lerp(.92, .8, run), wm = hv ? 3.4 : lerp(9.5, 5.6, run), m = dt > .02 ? 2 : 1, h = dt / m;
    for (let i = 0; i < m; i++) { this.rv += (on ? k * da - 2 * z * Math.sqrt(k) * this.rv : -15 * this.rv) * h; this.rv = clamp(this.rv, -wm, wm); H.ry += this.rv * h; da -= this.rv * h; }
    if (tgt > 0) tgt *= (1 - clamp(this.slp, 0, .9) * .28) * (sp < 1 ? lerp(1, .10, smooth(.7, 2.2, ad)) : lerp(1, .42, smooth(.45, 1.9, ad))); if (pl) tgt = 0;
    const ac = air ? 7 : hv ? 3.2 : tgt > sp ? (sp < 1.5 ? 11 : sp < 4.4 ? 8.6 : 4.8) : pl ? 19 : tgt > 0 ? 10 : sp > 5 ? 14 : 16; sp += clamp(tgt - sp, -ac * dt, ac * dt); if (tgt === 0 && sp < .07) sp = 0; H.sp = sp;
    const dv = angd(this.vd, H.ry), lim = (air ? 11 : 25) / Math.max(.45, sp); let r = clamp(dv * lerp(20, 12, run), -lim, lim); if (pl) r *= .12; this.vd += r * dt; const dd = angd(this.vd, H.ry); if (!pl && Math.abs(dd) > .7) this.vd = H.ry - Math.sign(dd) * .7;
    this.lean(dt, r * sp * .0125 + this.rv * .014 * Math.min(1, sp), (sp - os) / Math.max(dt, 1e-3), clamp(da * .72 + this.rv * .05, -1.05, 1.05), pl);
  }
  /** المشي والوجه ثابت على هدف: التصويب والمبارزة */
  strafe(dt, tgt, want) {
    const H = this.H, os = H.sp; this.pl = null; this.rv = 0; if (os < .3) this.vd = want; const lim = 22 / Math.max(.4, os), r = clamp(angd(this.vd, want) * 13, -lim, lim); if (tgt > 0) this.vd += r * dt; const ac = tgt > os ? 9 : 15; H.sp += clamp(tgt * (1 - .6 * smooth(1.4, 3, Math.abs(angd(this.vd, want)))) - os, -ac * dt, ac * dt); if (tgt === 0 && H.sp < .07) H.sp = 0; this.lean(dt, tgt > 0 ? r * os * .009 : 0, (H.sp - os) / Math.max(dt, 1e-3), 0, false);
  }
  lean(dt, side, acc, tw, pl) { this.sl.to(-clamp(side, -.34, .34), dt); this.sf.to(clamp(acc * .0125, -.19, .15) + clamp(this.slp * .26, -.13, .22) + (pl ? -.12 : 0), dt); this.tw.to(tw, dt); }
  rest(dt) { this.rv = 0; this.pl = null; this.vd = this.H.ry; this.slp = damp(this.slp, 0, 6, dt); this.lean(dt, 0, 0, 0, false); }
  /** ميل الأرض من حركة البطل نفسها: طلوع ونزول ودرج */
  slope(dt) { const p = this.H.p, o = this.o, ds = Math.hypot(p.x - o.x, p.z - o.z); this.slp = damp(this.slp, this.H.gr && ds > .004 && ds < .8 ? clamp((p.y - o.y) / ds, -1.1, 1.1) : 0, 5, dt); o.copy(p); }
  /** أي القدمين أقرب للأمام في اتجاه الزخم */
  fore() { const L = this.H.legs, c = Math.sin(this.vd), s = Math.cos(this.vd), f = i => { L[i].c.getWorldPosition(t1); return t1.x * c + t1.z * s; }; return f(0) > f(1) ? 0 : 1; }
  /** ميل الجسم كله من عند القدمين */
  root(R, ow, wob) {
    const H = this.H, own = H.ov && OWN.test(H.ov.n) ? 1 - ow : 1, d = angd(H.ry, this.vd), f = this.sf.x * own, s = this.sl.x * own; R.rotation.order = 'YXZ'; R.rotation.set(f * Math.cos(d) * .8 + this.x.rx, H.ry, (s - f * Math.sin(d)) * .85 + wob + this.x.rz); this.own = own; if (H.gk > .01 && H.gp && H.gp.g.lad) R.rotation.x += .09 * H.gk;
  }
  /** الصدر والرأس يسبقان اللفّة، والرأس يبقى معتدلًا، والضربة تلوي الجذع */
  spine() {
    const H = this.H, B = H.B, own = this.own, aim = 1 - Math.min(1, H.aimK || 0), y = this.tw.x * own * aim, f = this.sf.x * own, s = this.sl.x * own, X = this.x, tk = this.tk, kn = this.kn, br = Math.sin(this.bp) * tk, ip = clamp(this.ip.x, -.6, .6) + X.sp + tk * .12 * (1 - kn) + kn * 1.02 + br * (.05 + .03 * kn), ir = clamp(this.ir.x, -.5, .5) + X.sr, iy = clamp(this.iy.x, -.6, .6) + X.sy; if (!X.on && tk + kn + Math.abs(y) + Math.abs(f) + Math.abs(s) + Math.abs(ip) + Math.abs(ir) + Math.abs(iy) < .003) return;
    const t = (b, p, w, r) => b && b.quaternion.premultiply(q1.setFromEuler(e1.set(p, w, r)));
    if (tk > .02) { t(B.clavicle_l, 0, 0, br * .07); t(B.clavicle_r, 0, 0, -br * .07); } if (X.py) t(B.pelvis, 0, X.py, 0); t(B.spine_01, f * .22 + ip * .30, y * .20 + iy * .25, s * .12 + ir * .30); t(B.spine_02, f * .22 + ip * .35, y * .24 + iy * .35, s * .14 + ir * .35); t(B.spine_03, ip * .20, y * .22 + iy * .25, ir * .2);
    t(B.neck_01, -f * .30 - ip * .22, y * .16 - iy * .3, -s * .40 - ir * .2); t(B.head, -f * .45 - ip * .25, y * .22 - iy * .3, -s * .55 - ir * .25);
    const a = Math.min(.5, Math.abs(s) * 1.1 + Math.abs(ip) * .5 + Math.abs(ir) * .5) * aim * (H.up ? 0 : 1) + X.ar; if (a > .01) { t(B.upperarm_l, 0, 0, a); t(B.upperarm_r, 0, 0, -a); }
  }
  /** التعب: الصدر ينحني ويعلو ويهبط مع النفَس، والواقف المنهك يضع يديه على ركبتيه */
  tire(dt) {
    const H = this.H, k = H.slk || 0, free = H.st === 'free' && H.gr && !H.ov && !H.up && !H.mq && !H.bt && !H.held && !H.crouch && !((H.aimK || 0) > .05); this.tk = damp(this.tk, H.st === 'free' ? k : 0, k > this.tk ? 1.2 : 2.2, dt); this.st = free && H.pn && H.sp < .25 && k > .5 ? this.st + dt : 0; this.kn = damp(this.kn, this.st > .55 ? 1 : 0, this.st > 0 ? 4 : 9, dt); if (this.kn < .003) this.kn = 0; if (this.tk < .003) this.tk = 0; this.bp = (this.bp + dt * lerp(2.6, 8.4, this.tk)) % (2 * PI);
  }
  /** القدمان: ارتفاع الأرض تحت كل قدم، وامتصاص النزول، والثبات في المكان عند الوقوف واللفّ */
  feet(dt, bw) {
    const H = this.H, L = H.legs, act = H.st === 'free' && H.gr && !H.plat, hi = Q.level > 0, y0 = H.p.y, F = H.ikF, lk = bw > .8 || H.ov && H.ov.lk && !H.ov.end;
    const dip = clamp(this.dy.to(this.pl ? -.11 : -Math.abs(this.sl.x) * .12 - Math.max(0, -this.sf.x) * .16, dt), -.40, .06), k = act && hi ? clamp(1 - (H.sp - 2) / 4, Math.abs(this.slp) > .2 ? .8 : .25, 1) * (lk ? 1 : bw) : 0;
    let lo = 0; for (let i = 0; i < 2; i++) { let d = 0; L[i].c.getWorldPosition(this.D[i]); if (k > .02) { const c = this.D[i], f = H.W.phys.floor(c.x, c.z, y0, .45, .05); d = clamp(f - y0, -.38, .42) * k; } F[i] = damp(F[i], d, 14, dt); lo = Math.min(lo, F[i]); } H.ikP = damp(H.ikP, lo, 12, dt);
    const idle = act && H.sp < .3 && lk && (H.cw || 0) < .3 && !(H.seat > .05); this.lw = clamp(this.lw + (idle ? 7 : -9) * dt); this.pw = clamp(this.pw + (this.pl ? 16 : -8) * dt); const on = act || this.lw > 0 || this.pw > 0 ? 1 : 0, X = this.x, dd = on * dip * (this.own ?? 1) + X.dy - this.kn * .11;
    if (H.mq && H.mq.L) { this.lw = clamp(this.lw + 14 * dt); dashSteps(H, dt); } else if (this.lw > 0 || idle) this.steps(dt); else for (const f of this.fl) f.on = 0;
    const P = this.pl; if (P && !P.on) { P.on = 1; const s = Math.sin(this.vd), c = Math.cos(this.vd), d = .30 + P.s * .075, e = P.i ? -.09 : .09; this.pf = { i: P.i, x: H.p.x + s * d + c * e, z: H.p.z + c * d - s * e }; } if (P && P.t < .16) { this.pf.x += Math.sin(this.vd) * H.sp * .16 * dt; this.pf.z += Math.cos(this.vd) * H.sp * .16 * dt; }
    if (!X.on && Math.abs(H.ikP) + Math.abs(F[0]) + Math.abs(F[1]) + Math.abs(dd) < .005 && this.lw <= 0 && this.pw <= 0) return;
    for (let i = 0; i < 2; i++) L[i].c.getWorldQuaternion(this.Dq[i]); const pe = H.B.pelvis; pe.position.y += H.ikP + dd; pe.position.x += this.sway * this.lw + X.px; pe.position.z += X.pz - this.kn * .12; pe.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      const D = this.D[i], f = this.fl[i], pf = this.pw > 0 && this.pf && this.pf.i === i ? this.pw : 0, h = smooth(.30, .13, D.y - y0); t2.set(D.x, D.y + F[i] + dd * (1 - h), D.z); let ya = 0; if (this.lw > 0 && f.on) { const w = smooth(0, 1, this.lw); t2.x += (f.x - D.x) * w; t2.z += (f.z - D.z) * w; t2.y += f.w * w; ya = angd(H.ry, f.a) * w; } if (pf) { t2.x += (this.pf.x - t2.x) * pf; t2.z += (this.pf.z - t2.z) * pf; t2.y += (y0 + .09 + F[i] - t2.y) * pf * .8; }
      const c = L[i].c.getWorldPosition(t1); if (Math.abs(c.x - t2.x) + Math.abs(c.y - t2.y) + Math.abs(c.z - t2.z) < .004 && !ya) continue; H.leg(L[i], t2); const q = this.Dq[i]; if (ya) q.premultiply(q2.setFromAxisAngle(UP, ya)); L[i].c.parent.getWorldQuaternion(q1); L[i].c.quaternion.copy(q1.invert().multiply(q)); L[i].a.updateMatrixWorld(true);
    }
  }
  /** خطوات صغيرة في المكان: قدم تثبت وقدم تنتقل، بدل أن يدور الجسم كأنه تمثال */
  steps(dt) {
    const H = this.H, F = this.fl, pa = clamp(this.rv * .1, -.4, .4), c = Math.cos(pa), s = Math.sin(pa); let sw = 0;
    for (let i = 0; i < 2; i++) { const f = F[i], D = this.D[i], x = D.x - H.p.x, z = D.z - H.p.z, X = H.p.x + x * c + z * s, Z = H.p.z - x * s + z * c, A = H.ry + pa; if (!f.on || Math.hypot(f.x - D.x, f.z - D.z) > .75) { f.on = 1; f.x = D.x; f.z = D.z; f.a = H.ry; f.t = 1; f.w = 0; f.q = 0; } if (f.t < 1) { f.t = Math.min(1, f.t + dt / f.d); const e = smooth(0, 1, f.t); f.x = lerp(f.x0, X, e); f.z = lerp(f.z0, Z, e); f.a = f.a0 + angd(f.a0, A) * e; f.w = Math.sin(PI * f.t) * f.h; sw += (i ? 1 : -1) * Math.sin(PI * f.t) * .032; if (f.t >= 1) { f.w = 0; f.q = 0; f.e = 0; H.on.step && H.on.step(.8); } } else { f.e = Math.hypot(f.x - X, f.z - Z) + Math.abs(angd(f.a, A)) * .20; f.q = f.e > .05 ? (f.q || 0) + dt : 0; } }
    this.sway = damp(this.sway, sw, 14, dt); if (F[0].t >= 1 && F[1].t >= 1) { const i = F[0].e > F[1].e ? 0 : 1, f = F[i]; if (f.e > .13 || f.q > .45) { f.t = 0; f.x0 = f.x; f.z0 = f.z; f.a0 = f.a; f.d = clamp(.32 - Math.abs(this.rv) * .02 - Math.max(0, f.e - .2) * .2, .15, .32); f.h = clamp(.035 + f.e * .12, .04, .09); } }
  }
}
