// الجيب: حجارة تُجمع من الأرض وخناجر للرمي. الحجر يشغل الحارس، ومع التطوير يدوّخ من يصيبه، والخنجر يصيب من بعيد
import { T, v, clamp, angd, std } from './core.js'; import { S, save } from './save.js'; import { lvl } from './grow.js'; import { model } from './wear.js';
const hyp = Math.hypot, CS = [0, 3, 6, 6, 6, 6], CK = [0, 0, 0, 2, 4, 6];
export const cap = k => (k === 'k' ? CK : CS)[Math.min(5, lvl('jyb'))];
export const pock = () => S.pk ||= { s: 0, k: 0, m: 's' };
export class Pocket {
  constructor(M) { this.M = M; this.L = []; this.Q = []; this.cd = this.wk = this.ht = this.mt = 0; this.tg = null; }
  fill() { const o = pock(), k0 = o.k; o.s = cap('s'); o.k = cap('k'); if (o.k && !k0) o.m = 'k'; save(); }
  clear() { for (const o of this.L) this.M.E.scene.remove(o.m); this.L.length = 0; this.Q.length = 0; if (this.hm) this.drop(); this.tg = null; this.M.ui.mark('pk', null); }
  /** معركة سيوف أو قبضات، لا ميدان رمي */
  get ft() { const f = this.M.q.ft; return f && f.fo && f.E && !f.over && !f.dn ? f : null; }
  /** أيمكن الرمي الآن؟ */
  get can() { const M = this.M, H = M.H; return lvl('jyb') > 0 && M.reg !== 'room' && H.st === 'free' && !H.held && !M.fnt && (!!this.ft || !M.q.ft && M.roam.can); }
  /** ما يُرمى الآن: الذي اختاره اللاعب إن وُجد معه، وإلا الآخر */
  kind() { const o = pock(), f = this.ft, nk = f && f.o.fist; return o.m === 'k' && o.k && !nk ? 'k' : o.s ? 's' : o.k && !nk ? 'k' : ''; }
  flip() { const o = pock(); if (!(o.s > 0 && o.k > 0) || this.ft && this.ft.o.fist) return; o.m = this.kind() === 'k' ? 's' : 'k'; save(); this.M.snd.ui('tick'); this.M.ui.toast(o.m === 'k' ? 'خنجر الرمي' : 'الحجارة', '◈'); }
  peb() { const g = this.sg ||= new T.IcosahedronGeometry(.062, 0), m = new T.Mesh(g, this.sm ||= std({ color: '#8b7d6c', roughness: .9 }, { key: 'pebble' })); m.castShadow = true; return m; }
  make(k) { if (k === 's') return this.peb(); const g = new T.Group(), b = model('khanjar'); b.position.y = -.07; g.add(b); return g; }
  drop() { if (this.hm.parent) this.hm.parent.remove(this.hm); this.hm = null; }
  tick(dt, tap, bz) {
    const { M } = this, H = M.H, o = pock(), inp = M.inp, L = lvl('jyb'); this.cd = Math.max(0, this.cd - dt); for (let i = this.Q.length - 1; i >= 0; i--) if ((this.Q[i][0] -= dt) <= 0) this.Q.splice(i, 1)[0][1](); if (this.L.length) this.fly(dt);
    if (this.tn > 0) { this.tn -= dt; if (H.st === 'free' && !H.mq) H.ry += angd(H.ry, this.dir) * (1 - Math.exp(-16 * dt)); }
    if (!L) { document.body.classList.contains('pkt') && document.body.classList.remove('pkt'); return; }
    const n = o.s + o.k, out = M.reg !== 'room' && !bz, can = !bz && this.can, k = this.kind(), both = o.s > 0 && o.k > 0 && !(this.ft && this.ft.o.fist);
    // يلتقط الحجارة وهو يمشي، والخناجر حين يمر فوقها
    if (out && !this.ft && H.gr && H.st === 'free' && H.sp > .8) { this.wk += H.sp * dt; if (this.wk > 24) { this.wk = 0; if (o.s < cap('s')) { o.s++; M.snd.play('rock', { v: .22, rate: 1.8 }); } } }
    if (H.st === 'free') for (let i = this.L.length - 1; i >= 0; i--) { const e = this.L[i]; if (e.k === 'k' && e.st === 'g' && hyp(e.p.x - H.p.x, e.p.z - H.p.z) < 1.15 && Math.abs(e.p.y - H.p.y) < 1.4) { M.E.scene.remove(e.m); this.L.splice(i, 1); if (o.k < cap('k')) o.k++; M.snd.play('unsheath', { v: .3, rate: 1.5 }); } }
    const pt = !!(k && can); if (this.pt !== pt) { this.pt = pt; document.body.classList.toggle('pkt', pt); }
    // زر واحد: ضغطة ترمي، وضغطة طويلة تبدّل بين الحجر والخنجر
    const t = tap('thr'), dn = inp.k.thr || inp.mode === 'pad' && inp.k.R; if (t && !can) { if (out && !this.ft && L && H.st === 'free') M.snd.ui('bad'); } else if (t && !k) { M.roam.say('pk0', L > 2 ? 'جيبك فارغ. امشِ قليلًا لتجمع حجارة، والخناجر في محل الأسلحة' : 'جيبك فارغ. امشِ قليلًا لتجمع حجارة', '◈', 3); M.snd.ui('bad'); } else if (t && both) this.ht = 1e-4; else if (t) this.throw(k);
    if (this.ht > 0) { if (!can) this.ht = 0; else if (!dn) { this.ht = 0; this.throw(k); } else if ((this.ht += dt) > .32) { this.ht = 0; this.flip(); } }
    // من سيصيبه الخنجر
    if ((this.mt -= dt) <= 0) { this.mt = .1; this.tg = can && k === 'k' && !this.ft && this.cd <= 0 ? this.aim('k') : null; } const g = this.tg; if (g && !g.p.gone && g.st !== 'out') M.ui.mark('pk', v(g.p.x, g.p.y + 2.15 * (g.p.s || 1), g.p.z), M.E.cam, '◆', '#ffd47a'); else M.ui.mark('pk', null);
  }
  /** الحارس الذي أمام الكاميرا وفي المدى وبلا حاجز */
  aim(k) { const { M } = this, H = M.H, c = M.E.cam, d = v(0, 0, -1).applyQuaternion(c.quaternion), mx = this.far(k), A = k === 'k' ? .52 : .15; let b = null, bs = 1e9; for (const g of M.roam.G) { const p = g.p; if (g.st === 'out' || p.gone) continue; const e = v(p.x - H.p.x, p.y + 1.3 - H.p.y - 1.45, p.z - H.p.z), D = e.length(); if (D > mx || D < .6) continue; const q = v(p.x - c.position.x, p.y + 1.35 - c.position.y, p.z - c.position.z), a = q.angleTo(d); if (a > A || a * 14 + D * .3 > bs) continue; if (M.W.phys.ray({ x: H.p.x, y: H.p.y + 1.45, z: H.p.z }, e.divideScalar(D), D, .05) < D - .55) continue; bs = a * 14 + D * .3; b = g; } return b; }
  foe(f, mx) { const { M } = this, H = M.H, a0 = f.mk > .3 ? f.ma : H.ry; let b = null, bs = 1e9; for (const e of f.E) { if (!f.fo(e)) continue; const dx = e.p.x - H.p.x, dz = e.p.z - H.p.z, d = hyp(dx, dz), a = Math.abs(angd(a0, Math.atan2(dx, dz))); if (d > mx || a > 1.5) continue; const s = d * .35 + a * 4 - (e.st === 'wind' ? 1 : 0); if (s < bs) { bs = s; b = e; } } return b; }
  far(k) { const L = lvl('jyb'); return k === 'k' ? L > 4 ? 22 : 14 : L > 1 ? 18 : 14; }
  /** المكان الذي ينظر إليه اللاعب */
  spot(mx) { const { M } = this, H = M.H, W = M.W, c = M.E.cam, o = c.position, d = v(0, 0, -1).applyQuaternion(c.quaternion); let D = W.phys.ray(o, d, 46, .05); for (let t = 2; t < D; t += .5) if (o.y + d.y * t < W.ground.y(o.x + d.x * t, o.z + d.z * t)) { D = t; break; } let x = o.x + d.x * D, z = o.z + d.z * D, y = o.y + d.y * D, h = hyp(x - H.p.x, z - H.p.z); const a = M.cam.yaw; if (h > mx || h < 4 || D > 45) { const r = h < 4 ? 5 : mx * .92, e = { x: H.p.x, y: H.p.y + 1.6, z: H.p.z }, q = v(Math.sin(a), 0, Math.cos(a)), l = Math.min(r, W.phys.ray(e, q, r, .1)); x = H.p.x + q.x * l; z = H.p.z + q.z * l; y = Math.max(W.ground.y(x, z), W.phys.floor(x, z, H.p.y + 2.2, .3)); } return v(x, y + .05, z); }
  throw(k) {
    const { M } = this, H = M.H, R = M.roam, f = this.ft; if (this.cd > 0 || !k) return; if (!f && !R.ok()) return; if (f && (f.mv || f.rl || f.a && f.a.t < f.a.s.h)) return;
    const mx = this.far(k), tg = f ? this.foe(f, mx) : this.aim(k), P = tg ? null : f ? v(H.p.x + Math.sin(H.ry) * mx * .8, H.p.y, H.p.z + Math.cos(H.ry) * mx * .8) : this.spot(mx), q = tg ? tg.p : P, o = pock(); o[k]--; if (!o[k] && o[k === 'k' ? 's' : 'k'] && !(f && f.o.fist)) o.m = k === 'k' ? 's' : o.m; save(); this.cd = .66; this.dir = Math.atan2(q.x - H.p.x, q.z - H.p.z); this.tn = .26; if (R.am.on) R.am.off(); if (f) { f.a = null; f.df = 0; }
    H.upper('OverhandThrow', { re: 1, hold: 1, at: .16, sp: 1.6 }); if (this.hm) this.drop(); this.hm = this.make(k); H.sk.r.add(this.hm); const w = f && H.wp && H.wp.on && H.wp.m; if (w) w.visible = false; M.snd.play('swing', { v: .45, rate: k === 'k' ? 1.35 : 1.1, delay: .1 });
    this.Q.push([.17, () => this.send(k, tg, P, f)], [.60, () => { if (w) w.visible = true; if (H.up && H.up.n === 'OverhandThrow') { if (this.ft) { H.upOff(); this.ft.stance(); } else H.upOff(); } }]);
  }
  send(k, tg, P, f) {
    const { M } = this, H = M.H, a = H.sk.r.getWorldPosition(v()); if (this.hm) this.drop(); if (H.mq || H.st !== 'free') return; const m = this.make(k); if (k === 'k') m.scale.setScalar(1.25); M.E.scene.add(m); const b = tg ? this.at(tg, k) : P, D = hyp(b.x - a.x, b.z - a.z), T0 = clamp(D / (k === 'k' ? 25 : 14), .1, 1.4), g = k === 'k' ? 3 : 9.8; const o = { k, m, p: a, v: v((b.x - a.x) / T0, (b.y - a.y) / T0 + g * T0 / 2, (b.z - a.z) / T0), g, T: T0, t: 0, tg, f, st: 'f', big: lvl('jyb') > 1, b: 0, ry: Math.atan2(b.x - a.x, b.z - a.z), hx: H.p.x, hz: H.p.z }; m.position.copy(a); this.L.push(o); M.inp.rumble(.1, .3, 60); if (this.L.length > 14) { const i = this.L.findIndex(e => e.st !== 'f'); if (i >= 0) { M.E.scene.remove(this.L[i].m); this.L.splice(i, 1); } }
  }
  at(tg, k) { const p = tg.p; return v(p.x, p.y + (k === 'k' ? 1.28 : 1.6) * (p.s || 1), p.z); }
  fly(dt) {
    const { M } = this, W = M.W; for (let i = this.L.length - 1; i >= 0; i--) {
      const o = this.L[i], p = o.p; o.t += dt; if (o.st === 'g') { if (o.t > (o.k === 'k' ? 240 : 7)) { M.E.scene.remove(o.m); this.L.splice(i, 1); } continue; }
      const alive = o.tg && !o.tg.p.gone && (o.f ? o.f.fo(o.tg) : o.tg.st !== 'out'); if (o.st === 'f' && alive) { const r = o.T - o.t; if (r > .03) { const b = this.at(o.tg, o.k); o.v.x = (b.x - p.x) / r; o.v.z = (b.z - p.z) / r; o.v.y = (b.y - p.y) / r + o.g * r / 2; } else { this.hit(o); continue; } }
      const ox = p.x, oz = p.z; o.v.y -= o.g * dt; p.addScaledVector(o.v, dt); o.m.position.copy(p); if (o.k === 'k') { o.m.rotation.set(o.t * 21, o.ry, 0, 'YXZ'); } else { o.m.rotation.x += dt * 9; o.m.rotation.y += dt * 7; }
      const y = Math.max(W.ground.y(p.x, p.z), W.phys.floor(p.x, p.z, p.y + .15, .3)); if (p.y < y + .05) { p.y = y + .05; this.land(o); continue; } let w = 0; W.phys.near(p.x, p.z, .04, q => { if (w || q.off || p.y > q.y1 || p.y < q.y0) return; if (q.t) w = hyp(p.x - q.x, p.z - q.z) < q.r; else { const l = W.phys.loc(q, p.x, p.z); w = Math.abs(l[0]) < q.hw && Math.abs(l[1]) < q.hd; } }); if (w) { p.x = ox; p.z = oz; o.v.x *= -.22; o.v.z *= -.22; o.v.y *= .3; o.tg = null; this.bang(o); } if (o.t > 6) { o.st = 'g'; }
    }
  }
  /** صوت الوقوع: يسمعه الحرّاس القريبون */
  bang(o) { if (o.bg) return; o.bg = 1; const { M } = this, p = o.p; M.snd.play(o.k === 'k' ? 'stick' : 'rock', { v: .9, at: [p.x, p.y, p.z], d0: 9, rate: o.big ? 1 : 1.25 }); M.W.fx.dust(p.x, p.y, p.z, .6); if (!o.f && !o.tg) this.heard = M.roam.noise(p.x, p.z, o.k === 'k' ? 7 : o.big ? 18 : 13); }
  land(o) { this.bang(o); if (o.k === 'k') { o.st = 'g'; o.t = 0; o.m.rotation.set(2.45, o.ry, 0, 'YXZ'); o.m.position.set(o.p.x, o.p.y + .06, o.p.z); return; } if (o.v.y < -1.6 && o.b < 3) { o.b++; o.v.y *= -.32; o.v.x *= .45; o.v.z *= .45; if (o.b > 1) this.M.snd.play('rock', { v: .25, at: [o.p.x, o.p.y, o.p.z], d0: 5, rate: 1.7 }); } else { o.st = 'g'; o.t = 0; o.tg = null; } }
  hit(o) {
    const { M } = this, g = o.tg, p = g.p, fx = M.W.fx, P = [o.p.x, o.p.y, o.p.z], L = lvl('jyb'); o.tg = null; o.bg = 1; o.v.set(-o.v.x * .06, 1.4, -o.v.z * .06); o.g = 9.8; o.st = 'r'; M.snd.play('punch', { v: .8, at: P, d0: 6, rate: o.k === 'k' ? 1.1 : 1.4 }); if (o.k === 'k') M.snd.play('stick', { v: .6, at: P, d0: 6 }); fx.burst(...P, 14, [2.2, 1.6, .8], 1.9);
    if (o.f) { const f = o.f, e = g; if (o.k === 'k') { e.hp -= 4.4; if (e.hp <= 0) return f.ko(e, 1); f.daze(e, .9, 1.25); } else { e.hp -= o.big ? .7 : .3; if (e.hp <= 0) return f.ko(e, 1); f.daze(e, o.big ? 2.1 : .6, o.big ? 1.35 : 1); } return; }
    const R = M.roam, saw = g.vs > 0 || /chase|fgt/.test(g.st) || R.vis(g, hyp(p.x - M.H.p.x, p.z - M.H.p.z), 1) > 0; if (o.k === 'k') { if (!saw && g.see < .85) return R.faint(g); return R.pierce(g, 2.7 + L * .3); } if (o.big) R.stun(g, 3.2, o.hx, o.hz); else if (saw) { p.herd.shot(p, 'Hit_Chest', .08, 1); g.bz = .5; } else { g.nt = [p.x - Math.sin(p.ry) * 6, p.z - Math.cos(p.ry) * 6]; R.go(g, 'sus'); p.herd.shot(p, 'Hit_Chest', .08, 1); }
  }
}
