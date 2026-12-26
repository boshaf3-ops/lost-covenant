// الرمي الحر بالقوس والرمح: يشدّ اللاعب ويصوّب حتى يترك الزر. مع التطوير تثبت يده، ثم يقرّب، ثم يركّز
import { v, clamp, lerp, smooth, damp } from './core.js'; import { lvl } from './grow.js'; import { Arrows } from './fight.js';
const hyp = Math.hypot, sin = Math.sin;
/** sw اهتزاز اليد بالراديان، dr زمن الشد، V سرعة السهم، R المدى بالمتر، pw القوة، as جذب التصويب، zm تقريب، fc تركيز */
export const BOW = [{ sw: .050, dr: 1, V: 38, R: 34, pw: 1, as: .010 }, { sw: .021, dr: .82, V: 46, R: 48, pw: 1.15, as: .016 }, { sw: .012, dr: .72, V: 52, R: 62, pw: 1.3, as: .018, zm: 1 }, { sw: .007, dr: .64, V: 62, R: 100, pw: 1.5, as: .020, zm: 1, fc: 1 }, { sw: .004, dr: .54, V: 70, R: 120, pw: 2.4, as: .022, zm: 1, fc: 1 }];
export const bowL = () => BOW[Math.min(4, lvl('qaw'))];
export class Aim {
  constructor(R) { this.R = R; this.on = 0; this.ox = this.oy = 0; }
  /** يبدأ الشد. tp: ضغطة قصيرة، يكتمل الشد وحده ثم ينطلق السهم */
  start(w, tp) {
    const R = this.R, M = R.M, H = M.H, L = bowL(); this.w = w; this.sp = w.cls === 'spear'; if (!this.on) { this.on = 1; this.t = Math.random() * 9; this.z = 0; H.weapon(w.id, ''); H.draw(true); H.sp > 4 && (H.sp = 4); if (!R.AR) R.AR = { a: new Arrows(R.E, H.weaponModel('arrow'), 24), s: new Arrows(R.E, H.weaponModel('spear'), 12) }; }
    this.st = 'draw'; this.k = 0; this.f = 0; this.ht = 0; this.tp = tp; this.lx = 0; const m = H.wp && H.wp.m; if (m) m.visible = true; if (this.sp) { if (m) m.rotation.x = Math.PI; H.upper('Spear_Aim', { loop: 1, re: 1 }); } else { H.upper('Bow_Draw', { hold: 1, re: 1, sp: H.clips.Bow_Draw.duration / L.dr }); if (m && m.arr) m.arr.visible = true; M.snd.play('draw', { v: .5, rate: clamp(.75 / L.dr, .7, 1.3) }); }
  }
  /** hold: الزر مضغوط الآن، zm: زر التقريب */
  tick(dt, hold, zm) {
    if (!this.on) return; const R = this.R, M = R.M, H = M.H, cam = M.cam, L = bowL(), m = H.wp && H.wp.m, u = M.vt; if (H.st !== 'free') return this.off(); this.t += dt; /* بعد الرمية يعتدل الجسم: فورًا إذا تحرك، وبعد لحظة إذا وقف. والقوس يبقى في يده قليلًا */ if (!hold && !this.lx && (this.st === 'rdy' ? H.sp > .5 || this.pt < .7 : this.st === 'rel' && !this.sp && H.sp > .5 && this.pt < .26)) { if (this.sp) return this.off(); this.lx = 1; this.st = 'rdy'; this.pt = .9; this.f = 0; H.aimY = null; H.aimW = 0; H.slow = 0; H.upOff(); cam.aim = 0; R.E.post.dk = 0; M.cap.zs = 1; M.ui.aim(null); } if (this.lx) { cam.zm = damp(cam.zm || 0, 0, 9, dt); this.pt -= dt; if (hold) this.start(this.w, 0); else { if (this.pt <= 0 || H.sp > 4.6) this.off(); return; } } const tr = this.sp ? L.dr * .62 : L.dr; cam.idle = 0; cam.aim = this.st === 'draw' ? 1.25 : 1; H.aimY = cam.yaw; H.aimP = clamp(cam.pit + .03, -.7, .6); H.aimS = -.9; H.aimW = 1; H.slow = this.st === 'draw' ? 1.5 : 2.8;
    if (this.st === 'draw') {
      const k0 = this.k; this.k = Math.min(1, this.k + dt / tr); if (!this.sp && m && m.pull) m.pull(smooth(0, 1, this.k)); if (this.k >= 1) this.ht += dt; if (!hold && !this.tp && this.k < .5) this.tp = 1; const foc = L.fc && !this.tp && this.k >= 1 && this.ht > .22 && u.has(3); this.f = damp(this.f, foc ? 1 : 0, 9, dt / (M.hs > 0 ? M.hk || 1 : 1)); if (foc) { if (!this.fs) { this.fs = 1; M.snd.play('swing', { v: .35, rate: .5 }); } M.hs = .07; M.hk = .36; u.use(26 * dt); } else this.fs = 0;
      if (this.tp ? this.k >= 1 && this.ht > .1 : !hold) this.loose(); if (this.k >= 1 && k0 < 1) M.inp.rumble(.1, .25, 60);
    } else { this.f = damp(this.f, 0, 8, dt); this.pt -= dt; if (this.pt <= 0 && this.st === 'rel') { this.st = 'rdy'; this.pt = 1.25; if (this.sp) { if (m) { m.visible = true; m.rotation.x = Math.PI; } H.upper('Spear_Aim', { loop: 1, re: 1 }); } else { H.upper('Bow_Draw', { hold: 1, freeze: 1, at: 0, re: 1 }); if (m && m.pull) m.pull(0); } } if (this.st === 'rdy') { if (hold) this.start(this.w, 0); else if (this.pt <= 0) return this.off(); } }
    this.z = L.zm && zm ? 1 : 0; cam.zm = damp(cam.zm || 0, this.z, 9, dt / (M.hs > 0 ? M.hk || 1 : 1)); M.cap.zs = 1 - cam.zm * .6;
    // اهتزاز اليد: أكثر في أول الشد، ومع المشي والتعب، ويقل مع الجلوس والتركيز
    const A = L.sw * (this.st === 'draw' ? 1.5 - .5 * this.k + clamp((this.ht - 2.2) * .25, 0, 1) : .9) * (1 + clamp(H.sp / 1.5) * .7) * (H.crouch ? .65 : 1) * (1 + (u.slack || 0) * .8) * (1 - this.f * .85) * (this.sp ? 1.15 : 1), t = this.t; this.ox = A * (sin(t * 1.9) + .55 * sin(t * 4.3 + 1.3) + .22 * sin(t * 10.7)) / 1.35; this.oy = A * (sin(t * 2.3 + .8) + .5 * sin(t * 5.1) + .22 * sin(t * 9.1 + 2)) / 1.35;
    if ((this.ct = (this.ct || 0) - dt) <= 0) { this.ct = .07; const h = this.st === 'rel' ? null : this.ray(); this.tg = h && h.o ? h.D < L.R * (this.sp ? .55 : 1) ? 2 : 1 : 0; } const c = R.E.cam, q = innerHeight / 2 / Math.tan(c.fov * Math.PI / 360); M.ui.aim({ x: Math.tan(this.ox) * q, y: -Math.tan(this.oy) * q, k: this.st === 'draw' ? this.k : 0, on: this.tg, z: this.z, f: this.f }); R.E.post.dk = this.f * .36;
  }
  /** ما الذي تقع عليه علامة التصويب؟ {P نقطة، D بعدها، o الشخص، hd الرأس} */
  ray() {
    const R = this.R, M = R.M, W = M.W, c = R.E.cam, o = c.position, L = bowL(), d = v(Math.tan(this.ox), Math.tan(this.oy), -1).normalize().applyQuaternion(c.quaternion), H = M.H, mx = 170; let D = W.phys.ray(o, d, mx, .03), b = null; for (let t = 3; t < D; t += t < 40 ? .7 : 1.6) if (o.y + d.y * t < W.ground.y(o.x + d.x * t, o.z + d.z * t)) { D = t; break; }
    const n0 = hyp(H.p.x - o.x, H.p.z - o.z) * .6; let bs = 1e9; for (const [p, g] of R.marks()) { const h = 1.78 * (p.s || 1), ux = p.x - o.x, uz = p.z - o.z, e = d.x * d.x + d.z * d.z || 1e-6, t = (ux * d.x + uz * d.z) / e; if (t < n0 || t > D + .6) continue; const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t, ox = p.x - x, oz = p.z - z, oy = y < p.y + .1 ? p.y + .1 - y : y > p.y + h ? p.y + h - y : 0, l = hyp(ox, oy, oz); if (l > .30 + L.as * t || t + l * 30 > bs) continue; bs = t + l * 30; const k = l > .26 ? .24 / l : 1; b = { P: v(p.x - ox * (l > .26 ? k : 1), y + oy * (l > .26 ? 1 : 1), p.z - oz * (l > .26 ? k : 1)), D: t, o: p, g, hd: y + oy > p.y + h * .845 }; }
    return b || { P: o.clone().addScaledVector(d, D), D };
  }
  loose() {
    const R = this.R, M = R.M, H = M.H, L = bowL(), sp = this.sp, w = this.w, m = H.wp && H.wp.m, k = this.k, h = (sp ? H.sk.r : H.sk.l).getWorldPosition(v()), q = this.ray(), s2 = w.id === 'qaws2' ? 1.15 : 1, V = L.V * (sp ? .64 : 1) * s2 * lerp(.62, 1, k), Rg = L.R * (sp ? .55 : 1) * s2 * lerp(.6, 1, k), d = q.P.clone().sub(h), D = Math.max(.6, d.length()), g = sp ? 9 : 6; d.multiplyScalar(V / D); d.y += .5 * g * Math.min(D, Rg) / V;
    this.st = 'rel'; this.pt = sp ? .7 : .42; this.ht = 0; if (sp) { H.upper('M_Throw', { re: 1, hold: 1, at: .2, sp: 1.5 }); if (m) m.visible = false; } else { if (m && m.pull) { m.pull(0); m.arr.visible = false; } H.upper('Bow_Release', { re: 1, hold: 1, sp: 1.15 }); } (sp ? R.AR.s : R.AR.a).fire(h, d, { own: 'me', d: w.pw * L.pw * (sp ? 1.5 : 1.1), g }); M.snd.play(sp ? 'spear' : 'shot', { v: .9 }); M.cam.shake(.07); M.inp.rumble(.25, .5, 70); this.n = (this.n || 0) + 1;
  }
  off() { if (!this.on) return; this.on = 0; this.f = 0; const R = this.R, M = R.M, H = M.H; R.E.post.dk = 0; M.cam.aim = 0; M.cam.zm = 0; M.cap.zs = 1; H.aimY = null; H.aimW = 0; H.slow = 0; H.upOff(); H.draw(false); M.ui.aim(null); M.gear && M.gear(); }
}
