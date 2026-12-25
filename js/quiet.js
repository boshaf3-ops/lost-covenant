// الاغتيال الصامت: ضربة واحدة على الرأس يُغمى بها على الحارس، ثم يفيق بعد دقائق. لا موت ولا دم.
// المراحل: ١ من خلفه، ٢ من داخل القش بعد الصفير، ٣ القفز من السطح على حارس، ٤ من السطح على حارسين معًا
import { v, clamp, lerp, smooth, angd } from './core.js'; import { lvl } from './grow.js'; import { Tl } from './hide.js';
const PI = Math.PI, hyp = Math.hypot, OK = /^(pat|look|sus|go|ret|srch|dz|seek|fix|chk)$/;
export class Quiet {
  constructor(R) { this.R = R; this.on = null; this.wh = 0; this.wt = 0; this.t1 = this.t2 = null; }
  reset() { this.on = null; if (this.cm) { this.cm = 0; this.R.M.cam.free(); } this.wh = 0; this.t1 = this.t2 = null; }
  /** خط خالٍ من الجدران بين نقطتين */
  free(ax, ay, az, bx, by, bz, r = .12) { const d = v(bx - ax, by - ay, bz - az), L = d.length(); return L < .05 || this.R.M.W.phys.ray({ x: ax, y: ay, z: az }, d.divideScalar(L), L, r) >= L - .06; }
  /** قوس القفزة من السطح: خالٍ من الحواجز؟ */
  arc(p) { const H = this.R.M.H.p, P = k => [lerp(H.x, p.x, k), lerp(H.y + 1.25, p.y + 1.35, k) + 4 * k * (1 - k) * .8, lerp(H.z, p.z, k)]; let a = P(0); for (const k of [.2, .45, .72, 1]) { const b = P(k); if (!this.free(...a, ...b, .2)) return false; a = b; } return true; }
  /** هل توجد فرصة الآن؟ */
  scan() {
    const R = this.R, M = R.M, H = M.H, L = lvl('igh'), q = R.q; this.wh = 0; this.t1 = this.t2 = null; if (!L || this.on || R.hb || R.brawl || !R.live || R.ct || R.ms && R.ms.nf || H.ih || H.held || H.plat || !R.G.length) return null; if (q.lock > 0 || M.holo.on || q.cin || q.con || q.ctl || q.ft || !H.clips.Punch_Jab) return null; if (M.reg === 'makkah' && hyp(H.p.x, H.p.z) < 40) return null;
    if (R.hid) {
      if (L < 2 || !/hay|bush/.test(R.hid.k)) return null; if (this.wt <= 0) this.wh = 1; let b = null, bd = 2.7; for (const g of R.G) { if (!OK.test(g.st) || g.p.gone || Math.abs(g.p.y - H.p.y) > 1.6) continue; const d = hyp(g.p.x - H.p.x, g.p.z - H.p.z); if (d < bd) { bd = d; b = g; } } if (!b) return null; this.t1 = b; return { label: 'ضربة على الرأس', k: 'atk', q: 1, f: () => this.hay(b) };
    }
    if (H.st !== 'free' || !H.gr || !R.can) return null; let b = null, bs = 9;
    for (const g of R.G) { if (!OK.test(g.st) || g.p.gone) continue; const p = g.p, dx = p.x - H.p.x, dz = p.z - H.p.z, d = hyp(dx, dz); if (d > 2.2 || Math.abs(H.p.y - p.y) > .9) continue; const to = Math.atan2(dx, dz); if (g.st !== 'dz' && (Math.abs(angd(p.ry, to + PI)) < 1.75 || g.see > .92) || Math.abs(angd(H.ry, to)) > 1.5) continue; if (d < bs && this.free(H.p.x, H.p.y + 1.2, H.p.z, p.x, p.y + 1.2, p.z)) { bs = d; b = g; } }
    if (b) { this.t1 = b; return { label: 'ضربة على الرأس', k: 'atk', q: 1, f: () => this.behind(b) }; }
    if (L < 3) return null; bs = 1e9; for (const g of R.G) { if (!OK.test(g.st) || g.p.gone) continue; const p = g.p, h = H.p.y - p.y; if (h < 2.1 || h > 10.5) continue; const dx = p.x - H.p.x, dz = p.z - H.p.z, d = hyp(dx, dz); if (d < .4 || d > 5.6) continue; const to = Math.atan2(dx, dz), a = Math.min(Math.abs(angd(H.ry, to)), Math.abs(angd(M.cam.yaw, to))); if (a > 1.5) continue; const s = d + a * 1.4; if (s < bs && this.arc(p)) { bs = s; b = g; } }
    if (!b) return null; this.t1 = b; if (L > 3) this.t2 = this.mate(b); const two = this.t2; return { label: two ? 'اقفز على الحارسين' : 'اقفز على الحارس', k: 'atk', q: 1, f: () => this.top(b, two) };
  }
  /** الحارس الثاني القريب جدًا من الأول */
  mate(g) { let b = null, bd = 3; for (const o of this.R.G) if (o !== g && OK.test(o.st) && !o.p.gone && Math.abs(o.p.y - g.p.y) < 1) { const d = hyp(o.p.x - g.p.x, o.p.z - g.p.z); if (d < bd) { bd = d; b = o; } } return b; }
  /** يثبت الحارس مكانه حتى تصله الضربة */
  lock(g, a) { this.R.go(g, 'hld'); g.la = a ?? g.p.ry; g.see = g.vs = 0; g.hr = 0; g.wb = null; }
  begin(T, L) { const R = this.R, H = R.M.H; R.shot0(); H.stop(.08); H.upOff(); H.sp = 0; H.crouch = false; H.st = 'hid'; H.vy = 0; H.gr = true; T.G = L; this.on = T; }
  done() { const R = this.R, H = R.M.H, T = this.on; this.on = null; if (this.cm) { R.M.cam.yaw = this.cm.y; R.M.cam.pit = -.14; this.cm = 0; R.M.cam.free(); } if (T) for (const g of T.G) if (g.st === 'hld') R.go(g, 'ret'); if (!R.hid) { H.st = 'free'; H.gr = true; H.vy = 0; H.stop(.22); H.upOff(); } }
  /** لحظة الضربة: صوت وثقل، ثم يسقط الحارس مغمى عليه */
  hit(g, a, first = 1) {
    const R = this.R, M = R.M, p = g.p; if (first) { M.snd.play('punch', { v: .9, rate: .72 }); M.hs = .17; M.hk = .2; M.cam.kick(a, .85); M.inp.rumble(.85, .5, 140); } if (g.ty !== 'thug') M.snd.play('clang', { v: .13, rate: .62 }); M.snd.play('fall', { v: .55, delay: .5, at: [p.x, p.y + .3, p.z], d0: 7 }); M.W.fx.burst(p.x, p.y + 1.64, p.z, 8, [1.9, 1.7, 1.1], 1.6); R.faint(g, 'Death01', 1.35);
    R.tip('igk', 'أُغمي على الحارس. سيفيق بعد دقائق ويبحث عمّن ضربه، فابتعد. وإن رآه حارس آخر أيقظه.', 9);
  }
  /** من رأى الضربة؟ R0: أبعد مدى. ومن داخل القش يذهب الشاهد إلى المخبأ نفسه */
  seen(g, R0 = 24) {
    const R = this.R, H = R.M.H, p = g.p, T = this.on; let n = 0; for (const o of R.G) {
      if (T && T.G.includes(o) || !OK.test(o.st) && o.st !== 'chase' || o.p.gone) continue; const s = o.p, dx = p.x - s.x, dz = p.z - s.z, d = hyp(dx, dz); if (d > R0 || Math.abs(s.y - p.y) > 7) continue; const a = Math.abs(angd(s.ry, Math.atan2(dx, dz))); if (!(d < 2.6 || d < 7.5 && a < 1.9 || a < .95) || !this.free(s.x, s.y + 1.6, s.z, p.x, p.y + 1.1, p.z, .03)) continue; if (!n++) { R.last = { x: H.p.x, y: H.p.y, z: H.p.z }; R.cr = { x: H.p.x, z: H.p.z }; if (R.lv < 2 || R.gold) { R.M.snd.play('whistle', { v: .7, at: [s.x, s.y + 1.6, s.z], d0: 12, rate: .86 }); if (R.ms) R.ms.n++; R.set(R.gold ? 3 : 2); } }
      o.see = 1; o.vs = 1; if (R.hid) { R.go(o, 'srch'); o.ck = 1; o.hq = R.hid; o.pt = [R.hid.ex, R.hid.ez]; o.bang = 1.5; } else if (o.st !== 'chase') R.go(o, 'chase');
    } return n;
  }
  /** ١ من خلفه */
  behind(g) {
    const R = this.R, M = R.M, H = M.H, p = g.p, x = H.p.x, y = H.p.y, z = H.p.z, a = Math.atan2(p.x - x, p.z - z), d = hyp(p.x - x, p.z - z), bx = p.x - Math.sin(a) * .74, bz = p.z - Math.cos(a) * .74, r0 = p.ry, m = d > .95 ? .2 : .08; this.lock(g);
    const T = new Tl([
      [0, () => { if (d > .95) H.play('Walk_Loop', { fade: .08, sp: 1.6, loop: true }); }],
      [m, () => { H.play('OverhandThrow', { fade: .09, at: .06, sp: 1.2, hold: true }); M.snd.play('swing', { v: .4, rate: .9, delay: .12 }); }],
      [m + .27, () => this.hit(g, a)], [m + .46, () => { H.stop(.3); this.seen(g); }], [m + .92, () => this.done()]
    ], [[0, m + .16, k => { const e = smooth(0, 1, k); H.p.x = lerp(x, bx, e); H.p.z = lerp(z, bz, e); H.p.y = lerp(y, M.W.phys.floor(H.p.x, H.p.z, y + .3, .3), .5); H.ry += angd(H.ry, a) * .3; }], [m + .28, m + .78, k => { p.ry = r0 + 2 * smooth(0, 1, k); }]]); this.begin(T, [g]);
  }
  /** ٢ من داخل القش: يخرج نصفه، يضربه، ثم يسحبه إلى الداخل */
  hay(g) {
    const R = this.R, M = R.M, H = M.H, h = R.hid, p = g.p, dx = p.x - h.x, dz = p.z - h.z, d = Math.max(.1, hyp(dx, dz)), a = Math.atan2(dx, dz), s = Math.sin(a), c = Math.cos(a), k0 = Math.max(.35, d - .78), sx = h.x + s * k0, sz = h.z + c * k0, gy = p.y, px = p.x, pz = p.z; this.lock(g, a + PI);
    const T = new Tl([
      [0, () => { H.p.set(h.x, h.y + .2, h.z); H.ry = a; H.r.visible = true; H.play('Melee_Hook', { fade: 0, at: .03, sp: 1, hold: true }); R.hs.fluff(h, 1.4); M.snd.play('broom', { v: .7, rate: 1.4 }); M.snd.play('swing', { v: .4, rate: .9 }); }],
      [.23, () => { this.hit(g, a); this.seen(g, 9); }], [.44, () => { H.stop(.12); M.snd.play('broom', { v: .7, rate: 1.1 }); }], [.66, () => R.hs.fluff(h, 1.4)], [.80, () => { p.vis = false; H.r.visible = false; }],
      [.92, () => { g.hb = h; p.x = h.x; p.z = h.z; H.stop(0); H.p.set(h.x, h.y, h.z); this.done(); }]
    ], [[0, .24, k => { H.p.x = lerp(h.x, sx, k); H.p.z = lerp(h.z, sz, k); H.p.y = lerp(h.y + .2, gy, k) + Math.sin(k * PI) * .5; }], [.42, .82, k => { const e = k * k; p.x = lerp(px, h.x, e); p.z = lerp(pz, h.z, e); H.p.x = lerp(sx, h.x, e); H.p.z = lerp(sz, h.z, e); H.p.y = lerp(gy, h.y, e); }]]); this.begin(T, [g]);
  }
  /** ٣ و٤ من السطح: قفزة على حارس، أو بين حارسين */
  top(g, g2) {
    const R = this.R, M = R.M, H = M.H, p = g.p, x = H.p.x, y = H.p.y, z = H.p.z, mx = g2 ? (p.x + g2.p.x) / 2 : p.x, mz = g2 ? (p.z + g2.p.z) / 2 : p.z, a = Math.atan2(mx - x, mz - z), bk = g2 ? 0 : .5, tx = mx - Math.sin(a) * bk, tz = mz - Math.cos(a) * bk, ty = M.W.phys.floor(tx, tz, p.y + .5, .3), vy = 2.7, t = clamp(Math.sqrt(2 * (y - ty + .4) / 19) + .13, .5, 1.08), G = 2 * (y + vy * t - ty) / (t * t), L = g2 ? [g, g2] : [g]; for (const o of L) this.lock(o); this.film(tx, ty, tz, a);
    const T = new Tl([
      [0, () => { H.play('Jump_Start', { fade: .06, at: .05, sp: 1.5, hold: true }); M.snd.play('rope', { v: .35 }); M.snd.play('swish', { v: .4, rate: .8, delay: .15 }); }],
      [.2, () => { H.play('NinjaJump_Idle_Loop', { fade: .14, loop: true }); H.upper('OverhandThrow', { hold: 1, freeze: 1, at: .17 }); }],
      [Math.max(.22, t - .34), () => { for (const o of L) o.la = Math.atan2(tx - o.p.x, tz - o.p.z); }],
      [t - .11, () => { H.upper('OverhandThrow', { hold: 1, at: .2, sp: 1.35, re: 1 }); M.snd.play('swing', { v: .45, rate: .85 }); }],
      [t, () => { L.forEach((o, i) => { o.p.ry = Math.atan2(tx - o.p.x, tz - o.p.z); this.hit(o, a, !i); }); M.snd.step(M.surf(), true, null, 1.7); M.cam.shake(.34); M.W.fx.dust(tx, ty + .05, tz, .9); H.play('NinjaJump_Land', { fade: .05, at: .1, to: 1.05, sp: 1.35 }); }],
      [t + .2, () => { H.upOff(); this.seen(g); }], [t + .72, () => this.done()]
    ], [[0, t, k => { const s = k * t; H.p.x = lerp(x, tx, k); H.p.z = lerp(z, tz, k); H.p.y = Math.max(ty, y + vy * s - .5 * G * s * s); H.ry += angd(H.ry, a) * .2; }]]); this.begin(T, L);
  }
  /** لقطة جانبية قصيرة للقفزة، إذا كان الجانب مفتوحًا */
  film(x, y, z, a) { const M = this.R.M, P = M.W.phys, H = M.H; let b = null, bs = 3.2; for (const s of [1.25, -1.25, 1.8, -1.8]) { const q = a + s, d = P.ray({ x, y: y + 1.7, z }, { x: Math.sin(q), y: .1, z: Math.cos(q) }, 5.6, .3) - .3; if (d > bs + .25) { bs = d; b = q; } } if (b == null || M.cam.hd) return; const k = Math.min(bs, 5.2), p = v(x + Math.sin(b) * k, y + 1.75, z + Math.cos(b) * k), t = v(); this.cm = { y: b + PI }; M.cam.hold(p, () => t.set(lerp(x, H.p.x, .5), Math.max(y + 1.05, lerp(y, H.p.y, .62) + .9), lerp(z, H.p.z, .5)), 47); }
  /** صفير من داخل القش: أقرب حارس يأتي ليرى */
  whistle() {
    const R = this.R, M = R.M, h = R.hid; if (!h || this.wt > 0) return; this.wt = 3; M.snd.play('whistle', { v: .5, rate: 1.24 }); let b = null, bd = 26; for (const g of R.G) if (/^(pat|look|ret|sus|srch|seek|go)$/.test(g.st) && !g.rf && !g.p.gone && Math.abs(g.p.y - h.y) < 4) { const d = hyp(g.p.x - h.x, g.p.z - h.z); if (d < bd) { bd = d; b = g; } }
    if (!b) return R.say('whn', 'لا يوجد حارس قريب يسمع صفيرك', '◈', 2); if (hyp(b.p.x - h.x, b.p.z - h.z) < 2.7) return; b.see = Math.min(b.see, .3); R.go(b, 'sus'); b.nt = [h.ex, h.ez]; b.wb = [h.x, h.z]; b.hr = 1; b.bang = 1.1;
  }
  tick(dt) { if (this.wt > 0) this.wt -= dt; const T = this.on; if (T) { T.tick(dt); if (this.on === T && T.t > 4.5) this.done(); } }
}
