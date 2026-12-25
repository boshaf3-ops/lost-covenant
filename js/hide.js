// الاختباء بحركة كاملة: يفتح الصندوق ويدخل ويغلقه على نفسه، ويغوص في القش. والزوايا السوداء تخبر اللاعب أنه مختبئ
import { clamp, lerp, smooth, damp, angd } from './core.js';
const PI = Math.PI, hyp = Math.hypot;
/** خط زمني: S لحظات [t, دالة]، و P حركات [من، إلى، دالة(٠..١)] */
export class Tl {
  constructor(S, P, o = {}) { this.S = S.sort((a, b) => a[0] - b[0]); this.P = P; this.t = 0; this.f = 1; Object.assign(this, o); }
  tick(dt) { this.t += dt * this.f; const t = this.t; for (const p of this.P) if (!p.e && t >= p[0]) { const k = clamp((t - p[0]) / (p[1] - p[0])); p[2](k); if (k >= 1) p.e = 1; } while (!this.x && this.S.length && t >= this.S[0][0]) this.S.shift()[1](); }
}
export class Hide {
  constructor(R) { this.R = R; this.dk = 0; this.bt = 0; }
  lid(h) { const L = this.R.M.W.lids; return h.k === 'box' && L ? L.of(h) : null; }
  snd(n, o) { this.R.M.snd.play(n, o); }
  fluff(h, k = 1) { const fx = this.R.M.W.fx; if (h.k === 'hay') { fx.burst(h.x, h.y + 1, h.z, 16 * k, [1.3, .95, .4], 1.8 * k); fx.dust(h.x, h.y + .6, h.z, 1.4); } else if (h.k === 'bush') fx.burst(h.x, h.y + .8, h.z, 12 * k, [.55, .7, .25], 1.4); else if (h.k !== 'box') fx.dust(h.ex, h.y + .2, h.ez, .8); }
  turn(a, k) { const H = this.R.M.H; H.ry += angd(H.ry, a) * k; }
  // ——— الدخول ———
  enter(h, top) {
    const R = this.R, M = R.M, H = M.H, hot = R.lv >= 2 && !R.gold, f = hot ? 1.3 : 1, L = this.lid(h), x = H.p.x, y = H.p.y, z = H.p.z; H.stop(.1); if (!H.held) H.upOff(); H.sp = 0; H.crouch = false; H.st = 'hid'; H.vy = 0; H.gr = true; if (h.col) h.col.nocam = 1;
    const to = Math.atan2(h.x - x, h.z - z), go = k => { H.p.x = lerp(x, h.x, k); H.p.z = lerp(z, h.z, k); }; let T;
    if (top) T = new Tl([[0, () => { this.fluff(h, 2); this.snd('broom', { v: .9, rate: 1.25 }); M.cam.shake(.12); }], [.15, () => { H.r.visible = false; }], [.3, () => this.inn(h)]], [[0, .26, k => { go(smooth(0, 1, k)); H.p.y = lerp(y, h.y - .2, k * k); }]]);
    else if (L) {
      const sx = Math.sin(h.ry), sz = Math.cos(h.ry), fx = h.x + sx * .88, fz = h.z + sz * .88, side = h.ry + PI / 2;
      T = new Tl([
        [0, () => H.play('Chest_Open', { fade: .14, at: .10, sp: 1.25 * f, hold: true })],
        [.30, () => { M.W.lids.open(L, 1.6, 42 * f); this.snd('creak', { v: .6, rate: 1.1 }); this.snd('chest', { v: .45, rate: 1.1 }); }],
        [.84, () => { H.play('Jump_Start', { fade: .07, at: .1, sp: 1.6 * f, hold: true }); this.snd('swish', { v: .3 }); }],
        [1.24, () => { H.play('Crouch_Idle_Loop', { fade: .1, loop: true }); this.snd('wood', { v: .55, rate: .85 }); }],
        [1.34, () => { M.W.lids.fall(L, 2.2 * f); T.fl = 1; }]
      ], [
        [0, .26, k => { const e = smooth(0, 1, k); H.p.x = lerp(x, fx, e); H.p.z = lerp(z, fz, e); H.p.y = lerp(y, h.y + .05, e); this.turn(h.ry + PI, .28); }],
        [.86, 1.24, k => { H.p.x = lerp(fx, h.x, k); H.p.z = lerp(fz, h.z, k); H.p.y = h.y + .05 + .05 * k + Math.sin(k * PI) * .66; this.turn(side, .22); }],
        [1.30, 1.72, k => { H.p.y = h.y + .1 - .42 * smooth(0, 1, k); }]
      ], { f });
      T.end = () => { if (!T.fl) return; if (L.a < .7) H.r.visible = false; if (!L.m || T.t > 2.6) this.inn(h); };
    } else { const w = /hay|bush/.test(h.k), d = .42; T = new Tl([[0, () => { H.play(w ? 'Jump_Start' : 'Walk_Loop', { fade: .08, sp: 1.3 }); this.snd({ hay: 'broom', bush: 'broom', store: 'creak', house: 'door' }[h.k] || 'broom', { v: .7, rate: h.k === 'hay' ? 1.5 : 1.15 }); }], [.28, () => this.fluff(h)], [.35, () => { if (w) H.r.visible = false; }], [d, () => this.inn(h)]], [[0, d, k => { go(smooth(0, 1, k)); H.p.y = lerp(y, h.y, k) + (w ? Math.sin(k * PI) * .75 : 0); this.turn(to, .3); }]]); }
    R.hb = T; T.h = h; T.d = 'in'; if (!this.R.ms && this.R.vg == null) R.vg = R.E.post.vig; if (R.ms && R.vg == null) R.vg = R.ms.v0;
  }
  /** صار داخل المخبأ */
  inn(h) { const R = this.R, H = R.M.H; if (R.hb) R.hb.x = 1; R.hb = null; R.hid = h; H.r.visible = false; H.stop(0); H.p.x = h.x; H.p.z = h.z; H.p.y = h.y; const L = this.lid(h); if (L) R.M.W.lids.shut(L); this.view(h); R.tip('hid', 'أنت مختبئ. انتظر حتى يبتعد الحرّاس، ثم اخرج.', 7); }
  /** ينظر على طول الجدار ليرى من يقترب، ما لم يحرّك اللاعب الكاميرا بنفسه */
  view(h) { const P = this.R.M.W.phys, c = this.R.M.cam, o = { x: h.x, y: h.y + 1.7, z: h.z }; let b = null, bs = -99; for (const s of [-1, 1]) { const a = h.ry + s * 1.42, r = (q, d) => P.ray(o, { x: Math.sin(q), y: 0, z: Math.cos(q) }, d, .2), k = Math.min(4, r(a + PI, 4.2)) + r(a, 14) * .12 - Math.abs(angd(c.yaw, a)) * .6; if (k > bs) { bs = k; b = a; } } this.cy = b; }
  // ——— الخروج ———
  /** q: في الحال بلا حركة. at: موضع محدد للخروج */
  leave(q, at) {
    const R = this.R, M = R.M, H = M.H, h = R.hid || R.hb && R.hb.h; if (!h) return; if (R.hb) R.hb.x = 1; R.hid = R.hb = null; const L = this.lid(h), ex = at ? at[0] : h.ex, ez = at ? at[1] : h.ez, out = h.k === 'house' ? h.ry : Math.atan2(ex - h.x, ez - h.z);
    const free = () => { if (R.hb === T) R.hb = null; T.x = 1; H.st = 'free'; H.gr = true; H.vy = 0; H.r.visible = true; if (h.col) h.col.nocam = 0; H.stop(.15); }; let T = { x: 0 }; if (q) { free(); H.stop(0); if (L) M.W.lids.shut(L); if (R.vg != null) { R.E.post.vig = R.vg; R.vg = null; } this.dk = 0; R.E.post.dk = 0; return; }
    H.p.x = h.x; H.p.z = h.z; H.st = 'hid'; H.sp = 0; const y0 = h.y; let fast = R.lv >= 2 && !R.gold || !!at;
    if (L) {
      const sx = Math.sin(h.ry), sz = Math.cos(h.ry); H.ry = h.ry + PI / 2; let d = 1.0;
      T = new Tl([
        [0, () => { M.W.lids.open(L, 1.6, 150); this.snd('creak', { v: .55, rate: 1.35 }); }],
        [.10, () => { H.p.y = y0 - .3; H.r.visible = true; H.play('Crouch_Idle_Loop', { fade: 0, loop: true }); }],
        [.30, () => { if (this.mv > .3) fast = 1; if (fast) d = 1.31; H.play('Jump_Start', { fade: .07, at: .1, sp: 1.6, hold: true }); this.snd('swish', { v: .3 }); }],
        [.70, () => { M.snd.step(M.surf(), true); if (fast) { M.W.lids.fall(L, .9); free(); return; } H.play('Chest_Open', { fade: .12, at: .28, to: 1.0, sp: 1.15 }); T.sh = 1; }],
        [.84, () => M.W.lids.fall(L, 1.1)], [1.34, free]
      ], [
        [.12, .30, k => { H.p.y = y0 - .3 + .4 * k; }],
        [.32, .70, k => { H.p.x = h.x + sx * d * k; H.p.z = h.z + sz * d * k; H.p.y = lerp(y0 + .1, M.W.phys.floor(h.x + sx * d, h.z + sz * d, y0 + .4, .3), k) + Math.sin(k * PI) * .64; this.turn(fast ? h.ry : h.ry + PI, .24); }]
      ]);
      T.end = () => { if (T.sh && T.t > .86 && this.mv > .3) free(); };
    } else {
      const w = /hay|bush/.test(h.k), d = w ? .40 : .34, ye = M.W.phys.floor(ex, ez, y0 + .5, .3); H.ry = out; H.p.y = y0; this.fluff(h); this.snd({ hay: 'broom', bush: 'broom', store: 'creak', house: 'door' }[h.k] || 'broom', { v: .6, rate: 1.3 }); H.r.visible = true; H.play(w ? 'Jump_Start' : 'Walk_Loop', { fade: 0, at: .1, sp: w ? 1.5 : 1.4, hold: w });
      T = new Tl([[d, () => { M.snd.step(M.surf(), true); free(); }]], [[0, d, k => { H.p.x = lerp(h.x, ex, k); H.p.z = lerp(h.z, ez, k); H.p.y = lerp(y0, ye, k) + (w ? Math.sin(k * PI) * .72 : 0); }]]);
    }
    R.hb = T; T.h = h; T.d = 'out';
  }
  /** حارس يفتش هنا أو قريب: ٠ لا، ١ قريب، ٢ يفتش هذا المكان */
  danger(h) { let k = 0; for (const g of this.R.G) if (/srch|seek|chk|sus|fix/.test(g.st)) { const d = hyp(g.p.x - h.x, g.p.z - h.z); if (g.hq === h && d < 14) k = 2; else if (d < 5.5) k = Math.max(k, 1); } return k; }
  /** الهبوط نحو القش: يميل جسمه إلى الكومة وهو يسقط، فلا يضيع القفز من السطح بجانبها */
  pull(dt) {
    const R = this.R, H = R.M.H; if (H.st !== 'free' || H.gr || H.vy > -3.5) { this.ph = null; return; } let h = this.ph; if (h === null || h === undefined) { h = 0; for (const e of R.M.W.hides || []) if (e.k === 'hay') { const d = hyp(e.x - H.p.x, e.z - H.p.z); if (d < 3.4 && H.p.y > e.y + 1 && H.p.y < e.y + 16 && (!h || d < h.d)) h = { e, d }; } this.ph = h; }
    if (!h) return; const dx = h.e.x - H.p.x, dz = h.e.z - H.p.z, d = hyp(dx, dz), y = H.p.y - h.e.y - 1, t = y > 0 ? (-(-H.vy) + Math.sqrt(H.vy * H.vy + 30 * y)) / 15 : .05; if (d < .25 || d > 3.6) return; const v = Math.min(4.2, d / Math.max(.09, t)), k = Math.min(d, v * dt) / d; H.shift(dx * k, dz * k);
  }
  /** كل فريم: الحركة الجارية، والزوايا السوداء */
  tick(dt) {
    const R = this.R, P = R.E.post, b = R.hb; this.pull(dt); if (b) { b.tick(dt); if (!b.x && b.end) b.end(); } const h = R.hid, on = h || R.hb && R.hb.d === 'in' && R.hb.t > (R.hb.h.k === 'box' ? 1.25 : .2); this.dg = h ? this.danger(h) : 0; if (h && this.cy != null) { const c = R.M.cam; if (c.idle < .06) this.cy = null; else c.yaw += angd(c.yaw, this.cy) * (1 - Math.exp(-1.9 * dt)); }
    this.dk = damp(this.dk, on ? 1 : 0, on ? 7 : 5.5, dt); if (on || this.dk > .004) { let k = .93; if (this.dg) { this.bt += dt * (this.dg > 1 ? 2.1 : 1.3); const u = this.bt % 1, bt = Math.exp(-u * 9) + .6 * Math.exp(-Math.abs(u - .28) * 14); k = .86 + .14 * Math.min(1, bt); if (this.dg > 1 && u < this.bu) R.M.inp.rumble(.35, .1, 70); this.bu = u; } P.dk = this.dk * k; this.was = 1; if (on) P.vig = damp(P.vig, .95, 5, dt); } else if (this.was) { this.was = 0; P.dk = 0; }
    /* ما زال يدخل: نحفظ ضوء الأطراف الأصلي حتى يخرج */ if (R.hb && R.hb.d === 'in') return; if (!on && R.vg != null && !R.ms) { P.vig = damp(P.vig, R.vg, 6, dt); if (Math.abs(P.vig - R.vg) < .004) { P.vig = R.vg; R.vg = null; } } else if (!on && R.ms) R.vg = null;
  }
}
