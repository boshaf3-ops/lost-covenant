// الرمي بالقوس والرمح: زر التصويب يرفع السلاح، وزر الضرب يشحن الرمية، وحين يُترك تنطلق. مع التطوير تثبت يده، ثم يقرّب، ثم يركّز
import { T, v, clamp, lerp, smooth, damp, angd } from './core.js'; import { lvl } from './grow.js'; import { Arrows } from './fight.js';
const hyp = Math.hypot, sin = Math.sin, PI = Math.PI;
/** sw اهتزاز اليد بالراديان، dr زمن الشد، V سرعة السهم، R المدى بالمتر، pw القوة، as جذب التصويب، zm تقريب، fc تركيز */
export const BOW = [{ sw: .050, dr: 1, V: 38, R: 34, pw: 1, as: .010 }, { sw: .021, dr: .82, V: 46, R: 48, pw: 1.15, as: .016 }, { sw: .012, dr: .72, V: 52, R: 62, pw: 1.3, as: .018, zm: 1 }, { sw: .007, dr: .64, V: 62, R: 100, pw: 1.5, as: .020, zm: 1, fc: 1 }, { sw: .004, dr: .54, V: 70, R: 120, pw: 2.4, as: .022, zm: 1, fc: 1 }];
export const bowL = () => BOW[Math.min(4, lvl('qaw'))];
/** قوة الرمح المرمي، وأقل شحن تنطلق به الرمية، ومهلة ترك زر التصويب قبل إلغائها */
const SPW = 4.6, K0 = .35, NA = .13, UP = v(0, 1, 0), AX = v(1, 0, 0), dr1 = v(), hw = v(), qa = new T.Quaternion(), qb = new T.Quaternion();
/** الرمح المرفوع يتجه نحو ما يصوّب إليه مهما مال المعصم. o يحفظ زاوية الانقلاب ومقدار التوجيه، up: ‏1 مرفوع و0 منخفض */
export function point(E, H, o, up, dt) {
  const m = H.wp && H.wp.m, c = E.cam; if (!m) return; o.a = damp(o.a || 0, up ? PI : 0, 15, dt); o.k = damp(o.k || 0, up ? 1 : 0, up ? 11 : 20, dt); m.quaternion.setFromAxisAngle(AX, o.a); if (o.k < .01) return;
  H.sk.r.getWorldPosition(hw); dr1.set(0, 0, -16).applyQuaternion(c.quaternion).add(c.position).sub(hw).normalize(); dr1.y += .05; dr1.normalize().applyQuaternion(H.sk.r.getWorldQuaternion(qa).invert()); m.quaternion.slerp(qb.setFromUnitVectors(UP, dr1), smooth(0, 1, o.k));
}
/** سحبة الذراع إلى الخلف: تكتمل مع اكتمال الشحن k */
export function wind(H, k, dt) { const u = H.up, q = H.upo; if (!u || u.n !== 'M_Throw' || !u.a.paused) return; u.a.time = lerp(.14, .205, smooth(0, 1, k)); if (q) q.k = Math.max(0, 1 - Math.min(1, k * 1.15)) + dt / .18; }
/** تنطلق الذراع إلى الأمام من حيث سحبها. ترجع زمن خروج الرمح من اليد */
export function whip(H) { const u = H.up; if (u && u.n === 'M_Throw' && !u.end) { u.a.paused = false; u.a.time = Math.max(u.a.time, .185); u.a.timeScale = 1.5; } else H.upper('M_Throw', { re: 1, hold: 1, at: .19, sp: 1.5, f: .08 }); return .115; }
/** الحالات: rdy مرفوع ينتظر، draw يشحن، rel بعد الرمية، low أنزله وما زال في يده */
export class Aim {
  constructor(R) { this.R = R; this.on = 0; this.st = ''; this.ox = this.oy = 0; }
  /** قتال جارٍ الآن: عراك أو معركة، لا ميدان رمي */
  get ft() { const f = this.R.q.ft; return f && f.fo && f.E && !f.ar && !f.fin ? f : null; }
  /** السلاح مرفوع، فزر الضرب للشحن لا للتفاعل */
  get up() { return !!this.on && this.st !== 'low'; }
  /** يرفع السلاح ويصوّب */
  raise(w) {
    const R = this.R, M = R.M, H = M.H, f = this.ft; this.w = w; this.sp = w.cls === 'spear';
    if (!this.on) { this.on = 1; this.po = {}; this.t = Math.random() * 9; this.z = 0; this.thr = 0; if (!f) { H.weapon(w.id, H.wp && H.wp.id === w.id ? H.wp.sh : ''); if (!H.wp.on) H.draw(true); if (H.sp > 4) H.sp = 4; } if (!R.AR) R.AR = { a: new Arrows(R.E, H.weaponModel('arrow'), 24) }; M.snd.play('swing', { v: .28, rate: this.sp ? .8 : 1.25 }); }
    this.st = 'rdy'; this.k = this.f = this.ht = this.tp = this.na = this.pt = this.fs = this.rl = 0; this.sn = f ? .3 : 0; this.pose(); return 1;
  }
  /** وقفة الاستعداد: الرمح على الكتف، والقوس مرفوع وفيه سهم */
  pose() { const H = this.R.M.H, m = H.wp && H.wp.m; if (m) m.visible = true; if (this.sp) { if (m) m.position.set(0, 0, 0); H.upper('Spear_Aim', { loop: 1, re: 1 }); } else { H.upper('Bow_Draw', { hold: 1, freeze: 1, at: 0, re: 1 }); if (m && m.pull) { m.pull(0); m.arr.visible = true; } } }
  /** يبدأ الشحن */
  load() { const M = this.R.M, H = M.H, L = bowL(), m = H.wp && H.wp.m; this.st = 'draw'; this.k = this.ht = this.f = this.fs = this.tp = 0; if (this.sp) { H.upper('M_Throw', { re: 1, hold: 1, freeze: 1, at: .14 }); M.snd.play('draw', { v: .3, rate: .7 }); } else { H.upper('Bow_Draw', { hold: 1, re: 1, sp: H.clips.Bow_Draw.duration / L.dr }); if (m && m.arr) m.arr.visible = true; M.snd.play('draw', { v: .5, rate: clamp(.75 / L.dr, .7, 1.3) }); } }
  /** aim: زر التصويب، hold: زر الضرب، tp: ضُغط الآن */
  tick(dt, aim, hold, tp) {
    if (!this.on) return; const R = this.R, M = R.M, H = M.H, cam = M.cam, L = bowL(), m = H.wp && H.wp.m, u = M.vt, sp = this.sp; if (H.st !== 'free') return this.off(); this.t += dt; this.pt -= dt;
    // الرمح ينقلب في يده بين حمله ورفعه
    if (sp && m && m.visible) point(R.E, H, this.po, this.st !== 'low', dt);
    // أنزله: يبقى السلاح في يده لحظة ثم يعود إلى مكانه
    if (this.st === 'low') { cam.zm = damp(cam.zm || 0, 0, 9, dt); if (aim) this.raise(this.w); else { if (this.pt <= 0 || H.sp > 4.6) this.off(); return; } }
    this.na = aim ? 0 : this.na + dt;
    if (this.st === 'rel') { if (this.rl > 0 && (this.rl -= dt) <= 0) this.go(); if (this.pt <= 0 || !sp && !aim && H.sp > .5 && this.pt < .26) { if (sp) return this.off(); if (!aim) return this.lower(); this.st = 'rdy'; this.k = 0; this.pose(); } }
    else if (this.st === 'rdy') { if (!aim) return this.lower(); if (hold || tp) { this.load(); if (!hold) this.tp = 1; } }
    else if (this.na > NA && hold) return this.lower(); /* ترك زر التصويب وهو يشحن: تراجع عن الرمية */
    const tr = sp ? L.dr * .85 : L.dr, dr = this.st === 'draw'; cam.idle = 0; cam.aim = dr ? 1.3 : 1.05; H.aimY = cam.yaw; H.aimP = clamp(cam.pit + .03, -.7, .6); H.aimS = -.9; H.aimW = 1; H.slow = dr ? 1.5 : 2.8;
    // وسط القتال: تتجه الكاميرا أول الرفع إلى أقرب خصم، ثم يصوّب اللاعب بنفسه
    if (this.sn > 0) { this.sn -= dt; const f = this.ft, e = f && (f.near(3.2) || f.pick(16)), p = e && e.p, c = R.E.cam.position; if (p) { const a = Math.atan2(p.x - c.x, p.z - c.z), D = hyp(p.x - c.x, p.z - c.z); if (Math.abs(angd(cam.yaw, a)) < 1.5) { const k = 1 - Math.exp(-11 * dt); cam.yaw += angd(cam.yaw, a) * k; cam.pit += (Math.atan2(p.y + 1.2 - c.y, D) - cam.pit) * k; } } }
    if (dr) {
      const k0 = this.k; this.k = Math.min(1, this.k + dt / tr); if (sp) wind(H, this.k, dt); else if (m && m.pull) m.pull(smooth(0, 1, this.k)); if (this.k >= 1) this.ht += dt; if (!hold && this.k < K0) this.tp = 1;
      const foc = L.fc && hold && this.k >= 1 && this.ht > .22 && u.has(3); this.f = damp(this.f, foc ? 1 : 0, 9, dt / (M.hs > 0 ? M.hk || 1 : 1)); if (foc) { if (!this.fs) { this.fs = 1; M.snd.play('swing', { v: .35, rate: .5 }); } M.hs = .07; M.hk = .36; u.use(26 * dt); } else this.fs = 0;
      if (this.k >= 1 && k0 < 1) M.inp.rumble(.1, .25, 60); if (!hold && this.k >= K0) { if (this.bar()) return; this.loose(); }
    } else this.f = damp(this.f, 0, 8, dt);
    this.z = L.zm ? this.st === 'draw' ? lerp(.5, 1, this.k) : .5 : 0; cam.zm = damp(cam.zm || 0, this.z, 9, dt / (M.hs > 0 ? M.hk || 1 : 1)); M.cap.zs = 1 - cam.zm * .6;
    // اهتزاز اليد: أكثر في أول الشد، ومع المشي والتعب، ويقل مع الجلوس والتركيز
    const A = L.sw * (this.st === 'draw' ? 1.5 - .5 * this.k + clamp((this.ht - 2.2) * .25, 0, 1) : .9) * (1 + clamp(H.sp / 1.5) * .7) * (H.crouch ? .65 : 1) * (1 + (u.slack || 0) * .8) * (1 - this.f * .85) * (sp ? 1.15 : 1), t = this.t; this.ox = A * (sin(t * 1.9) + .55 * sin(t * 4.3 + 1.3) + .22 * sin(t * 10.7)) / 1.35; this.oy = A * (sin(t * 2.3 + .8) + .5 * sin(t * 5.1) + .22 * sin(t * 9.1 + 2)) / 1.35;
    if ((this.ct = (this.ct || 0) - dt) <= 0) { this.ct = .07; const h = this.st === 'rel' ? null : this.ray(); this.tg = h && h.o ? h.D < L.R * (sp ? .55 : 1) ? 2 : 1 : 0; } const c = R.E.cam, q = innerHeight / 2 / Math.tan(c.fov * PI / 360); M.ui.aim({ x: Math.tan(this.ox) * q, y: -Math.tan(this.oy) * q, k: this.st === 'draw' ? this.k : 0, on: this.tg, z: this.z, f: this.f }); R.E.post.dk = this.f * .36;
  }
  /** ما الذي تقع عليه علامة التصويب؟ {P نقطة، D بعدها، o الشخص، hd الرأس} */
  ray() {
    const R = this.R, M = R.M, W = M.W, c = R.E.cam, o = c.position, L = bowL(), d = v(Math.tan(this.ox), Math.tan(this.oy), -1).normalize().applyQuaternion(c.quaternion), H = M.H, mx = 170; let D = W.phys.ray(o, d, mx, .03), b = null; for (let t = 3; t < D; t += t < 40 ? .7 : 1.6) if (o.y + d.y * t < W.ground.y(o.x + d.x * t, o.z + d.z * t)) { D = t; break; }
    const n0 = hyp(H.p.x - o.x, H.p.z - o.z) * .6; let bs = 1e9; for (const [p, g] of R.marks()) { const h = 1.78 * (p.s || 1), ux = p.x - o.x, uz = p.z - o.z, e = d.x * d.x + d.z * d.z || 1e-6, t = (ux * d.x + uz * d.z) / e; if (t < n0 || t > D + .6) continue; const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t, ox = p.x - x, oz = p.z - z, oy = y < p.y + .1 ? p.y + .1 - y : y > p.y + h ? p.y + h - y : 0, l = hyp(ox, oy, oz); if (l > .30 + L.as * t || t + l * 30 > bs) continue; bs = t + l * 30; const k = l > .26 ? .24 / l : 1; b = { P: v(p.x - ox * (l > .26 ? k : 1), y + oy * (l > .26 ? 1 : 1), p.z - oz * (l > .26 ? k : 1)), D: t, o: p, g, hd: y + oy > p.y + h * .845 }; }
    return b || { P: o.clone().addScaledVector(d, D), D };
  }
  /** لا يُرمى نحو الكعبة: مسار الرمية يمر بها أو يقع حولها */
  bar() { const M = this.R.M; if (M.reg !== 'makkah') return 0; const H = M.H, q = this.ray(), dx = q.P.x - H.p.x, dz = q.P.z - H.p.z, l = hyp(dx, dz) || 1, e = q.o ? l : Math.min(l, bowL().R * 1.3), t = clamp(-(H.p.x * dx + H.p.z * dz) / l, 0, e); if (hyp(H.p.x + dx / l * t, H.p.z + dz / l * t) > 34) return 0; this.R.say('hrk', 'لا تُوجّه سلاحك نحو الكعبة', '✋', 3); M.snd.ui('bad'); this.lower(); return 1; }
  /** ترك زر الضرب: السهم ينطلق فورًا، والرمح حين تصل الذراع إلى الأمام */
  loose() { this.st = 'rel'; this.q = this.ray(); this.ht = 0; this.pt = this.sp ? .62 : .42; if (this.sp) { this.rl = whip(this.R.M.H); this.R.M.snd.play('swing', { v: .45, rate: .8 }); } else this.go(); }
  go() {
    const R = this.R, M = R.M, H = M.H, L = bowL(), sp = this.sp, w = this.w, m = H.wp && H.wp.m, k = this.k, h = (sp ? H.sk.r : H.sk.l).getWorldPosition(v()), q = this.q, s2 = w.id === 'qaws2' ? 1.15 : 1, V = L.V * (sp ? .64 : 1) * s2 * lerp(.62, 1, k), Rg = L.R * (sp ? .55 : 1) * s2 * lerp(.6, 1, k), d = q.P.clone().sub(h), D = Math.max(.6, d.length()), g = sp ? 9 : 6; d.multiplyScalar(V / D); d.y += .5 * g * Math.min(D, Rg) / V;
    this.rl = 0; if (sp) { if (m) m.visible = false; this.thr = M.spr.fire(h, d, { g, d: SPW * L.pw * lerp(.5, 1.1, k), f: this.ft }); } else { if (m && m.pull) { m.pull(0); m.arr.visible = false; } H.upper('Bow_Release', { re: 1, hold: 1, sp: 1.15 }); R.AR.a.fire(h, d, { own: 'me', d: w.pw * L.pw * lerp(.5, 1.15, k), g }); }
    M.snd.play(sp ? 'spear' : 'shot', { v: .9 }); M.cam.shake(.07); M.inp.rumble(.25, .5, 70); this.n = (this.n || 0) + 1;
  }
  /** الكاميرا والشاشة كما كانتا */
  calm() { const M = this.R.M, H = M.H; this.f = this.fs = 0; this.R.E.post.dk = 0; M.cam.aim = 0; M.cap.zs = 1; H.aimY = null; H.aimW = 0; H.slow = 0; M.ui.aim(null); }
  /** ترك زر التصويب: ينزل السلاح ويعتدل الجسم */
  lower() {
    if (!this.on) return; const M = this.R.M, H = M.H, m = H.wp && H.wp.m, f = this.ft; if (m && m.pull) { m.pull(0); m.arr.visible = false; } if (f) return this.off(); this.calm(); this.k = 0; this.st = 'low'; this.pt = 1.1; if (this.sp) H.upper('M_SpearC', { loop: 1, m: .9 }); else H.upOff();
  }
  off() {
    if (!this.on) return; const M = this.R.M, H = M.H, th = this.thr, f = this.ft; this.on = 0; this.st = ''; this.thr = 0; this.calm(); M.cam.zm = 0; if (f) { H.upOff(); f.gy = 0; if (th) f.rearm(th); else f.stance(); return; } H.upOff(); H.draw(false); M.gear && M.gear();
  }
}
