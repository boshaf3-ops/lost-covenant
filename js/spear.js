// الرمح المرمي: رمح واحد يبقى حيث وقع حتى يأخذه صاحبه، وفوقه علامة حمراء بشكل رمح. ومن ابتعد عنه فقده
import { T, C, v, clamp, lerp } from './core.js'; import { S, save } from './save.js'; import { W0, melee, model } from './wear.js';
const hyp = Math.hypot, TIP = 1.24, UP = v(0, 1, 0), a = v(), b = v(), dir = v(), qa = new T.Quaternion();
/** أقصى بُعد عنه، ومتى ينبّه قبل أن يفقده، ومدى التقاطه */
const FAR = 45, WARN = 14, GET = 1.35;
export class Spear {
  constructor(M) { this.M = M; this.o = null; this.hp = null; this.gr = 0; }
  /** أين هو الآن؟ للشاشة والخريطة */
  get at() { const o = this.o; return o && o.st === 'g' ? o.p : null; }
  make() {
    const g = new T.Group(), m = model('rumh'), k = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }; g.add(m); m.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const s = new T.Mesh(this.g1 ||= new T.CylinderGeometry(.034, .034, 2.34, 9, 1, true).translate(0, .11, 0), new T.MeshBasicMaterial({ color: new C(2.6, .20, .13), opacity: 0, ...k })), r = new T.Mesh(this.g2 ||= new T.RingGeometry(.50, .60, 44).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new C(2.6, .22, .15), opacity: 0, ...k })); s.visible = r.visible = false; g.add(s); this.M.E.scene.add(g, r); return { g, s, r };
  }
  /** يزيل الرمح المرسوم فقط */
  rm() { const o = this.o; this.M.ui.mark('spr', null); if (!o) return; this.M.E.scene.remove(o.m.g, o.m.r); o.m.s.material.dispose(); o.m.r.material.dispose(); this.o = null; }
  put(d) { const o = this.o; if (d) o.m.g.quaternion.setFromUnitVectors(UP, d); o.m.g.position.copy(o.p); }
  /** يخرج من يده. يرجع السلاح الذي يمسكه بعده */
  fire(p, vel, o) {
    this.rm(); const { M } = this, R = M.roam, w = W0(), i = w.wpn.indexOf('rumh'); if (i >= 0) w.wpn.splice(i, 1); const nx = melee(w, '') || (w.wpn.includes('staff') ? 'staff' : 'fist'); if (w.hand === 'rumh') w.hand = nx; if (R.arm === 'rumh') R.arm = nx; if (!o.f) R.icon();
    this.o = { st: 'f', p: p.clone(), q: p.clone(), v: vel.clone(), t: 0, i: Math.max(0, i), ...o, m: this.make() }; this.put(dir.copy(vel).normalize()); this.keep(M.H.p.x, M.H.p.y, M.H.p.z, this.o.i); save(); return nx;
  }
  /** يحفظ مكانه، فيجده حيث تركه إذا عاد إلى اللعبة */
  keep(x, y, z, i) { const r = n => Math.round(n * 100) / 100; S.spr = { r: this.M.reg, x: r(x), y: r(y), z: r(z), i }; }
  tick(dt, bz) {
    const { M } = this, H = M.H, R = M.roam, f = R.am.ft; let o = this.o; if (this.gr > 0) this.gr -= dt; if (this.ms) { if ((this.ms[0] -= dt) <= 0) { M.ui.toast(this.ms[1], '↟'); this.ms = null; } }
    // نقلته مهمة أو أمسكه الحراس: يعود رمحه معه
    const h = this.hp, far = h && this.gr <= 0 && hyp(H.p.x - h[0], H.p.z - h[1]) > 12; if (h) { h[0] = H.p.x; h[1] = H.p.z; } else this.hp = [H.p.x, H.p.z]; if (!o) return; if (far) o.bk = 1; if (o.bk) { if (!bz && !(f && (f.dn || f.a))) this.take('عاد إليك رمحك'); else M.ui.mark('spr', null); return; }
    if (o.st !== 'g') return this.fly(dt); if (W0().wpn.includes('rumh')) { S.spr = 0; save(); return this.rm(); } o.t += dt;
    const d = hyp(H.p.x - o.p.x, H.p.z - o.p.z), k = .5 + .5 * Math.sin(o.t * 4.4), { s, r } = o.m; s.visible = r.visible = true; s.material.opacity = .16 + .30 * k; r.material.opacity = .25 + .5 * k; r.scale.setScalar(1 + .22 * (o.t * .9 % 1)); M.ui.mark('spr', bz || M.hide ? null : a.set(o.p.x, o.gy + 2.05, o.p.z), M.E.cam, `رمحك  ${Math.max(1, Math.round(d))} م`, '#ff4633');
    if (bz || this.gr > 0) return; if (o.lim == null) o.lim = Math.max(FAR, d + 22);
    if (!R.am.on && d < (H.st === 'ride' ? 2.4 : GET) && Math.abs(H.p.y - o.gy) < 2 && (H.st === 'ride' || H.st === 'free' && H.gr && !H.held) && !(f && (f.a || f.dn || f.rl || f.mv))) return this.take();
    if (d > o.lim) return this.lose(); if (d > o.lim - WARN) { if (!o.wn) { o.wn = 1; M.ui.toast('ابتعدت عن رمحك! ارجع وخذه قبل أن تفقده', '⚠'); M.snd.ui('bad'); } } else if (d < o.lim - WARN - 6) o.wn = 0;
  }
  // ——— الطيران والوقوع ———
  fly(dt) {
    const { M } = this, W = M.W, o = this.o, p = o.p; o.t += dt;
    if (o.st === 'h') { /* وثبة أخيرة إلى مكان يصله اللاعب */ o.u = Math.min(1, o.u + dt / o.T); p.lerpVectors(o.A, o.B, o.u); p.y += Math.sin(o.u * Math.PI) * o.hh; o.m.g.quaternion.slerpQuaternions(o.Q, o.Z, Math.min(1, o.u * 1.2)); o.m.g.position.copy(p); if (o.u >= 1) this.land(); return; }
    o.v.y -= o.g * dt; p.addScaledVector(o.v, dt); dir.copy(o.v).normalize(); const t = a.copy(p).addScaledVector(dir, TIP), ox = o.q.x, oy = o.q.y, oz = o.q.z, dx = t.x - ox, dy = t.y - oy, dz = t.z - oz;
    for (const [c, g] of M.roam.marks()) { const k = clamp(((c.x - ox) * dx + (c.z - oz) * dz) / (dx * dx + dz * dz + 1e-6)), x = ox + dx * k, y = oy + dy * k, z = oz + dz * k; if (hyp(c.x - x, c.z - z) < .52 && y > c.y && y < c.y + 1.95 * (c.s || 1)) { this.hit(c, g, b.set(x, y, z)); return this.drop(c.x - dir.x * .9, c.z - dir.z * .9, 1.1); } }
    let w = 0; W.phys.near(t.x, t.z, .05, q => { if (w || q.off || t.y > q.y1 || t.y < q.y0) return; if (q.t) w = hyp(t.x - q.x, t.z - q.z) < q.r; else { const l = W.phys.loc(q, t.x, t.z); w = Math.abs(l[0]) < q.hw && Math.abs(l[1]) < q.hd; } }); if (w) { M.snd.play('stick', { at: [t.x, t.y, t.z], v: .8, d0: 9 }); W.fx.dust(t.x, t.y, t.z, .6); return this.drop(ox - dir.x * .7, oz - dir.z * .7, .5); }
    const gy = W.ground.y(t.x, t.z); if (t.y < gy + .02) { /* ينغرز في الأرض */ if (this.ok(t.x, t.z) == null) return this.drop(t.x, t.z, .8); if (dir.y > -.62) { const h = hyp(dir.x, dir.z) || 1, k = .785 / h; dir.set(dir.x * k, -.62, dir.z * k).normalize(); } o.p.set(t.x, gy, t.z).addScaledVector(dir, -(TIP - .20)); o.stk = 1; this.put(dir); return this.land(t.x, t.z); }
    if (o.t > 6 || p.y < -60) return this.drop(M.H.p.x, M.H.p.z, .1); o.q.copy(t); this.put(dir);
  }
  /** أصاب شخصًا */
  hit(c, g, P) {
    const { M } = this, o = this.o, R = M.roam, f = M.q.ft, L = [P.x, P.y, P.z]; M.snd.play('stick', { at: L, v: .9, d0: 9 }); M.snd.play('punch', { at: L, v: .8, d0: 7, rate: .85 }); M.W.fx.burst(...L, 18, [2.3, 1.6, .7], 2.2); M.cam.shake(.14); M.inp.rumble(.5, .6, 120); M.snd.ui('tick');
    if (f && f.fo && f !== R.brawl) { if (!f.fo(g)) return; g.hp -= o.d; if (g.hp <= 0) f.ko(g, 1); else f.daze(g, 1.5, 1.4); }
    else if (g) { const saw = g.vs > 0 || /chase|fgt/.test(g.st) || R.vis(g, hyp(c.x - M.H.p.x, c.z - M.H.p.z), 1) > 0; if (!saw && g.see < .85) R.faint(g); else { R.pierce(g, o.d * .75); if (g.e && R.brawl && g.e.hp > 0) R.brawl.daze(g.e, 1.4, 1.4); } } else R.blow(c, 'spear', 9);
  }
  /** ارتفاع الموضع إن كان اللاعب يستطيع أن يقف عنده، وإلا null. السطح يصح إن كان اللاعب فوقه الآن */
  ok(x, z) {
    const { M } = this, W = M.W, H = M.H, D = W.def || {}, g = W.ground.y(x, z), fr = y => { const P = { x, z }; if (W.lim) W.lim(P, H.p.x, H.p.z); W.phys.push(P, .34, y, 1.7, .5); return hyp(P.x - x, P.z - z) < .12; }; if (D.bound && hyp(x - (D.cx || 0), z - (D.cz || 0)) > D.bound - 1.5) return null; if (M.reg === 'makkah' && hyp(x, z) < 12) return null;
    if (H.p.y > W.ground.y(H.p.x, H.p.z) + 1.5) { const f = W.phys.floor(x, z, H.p.y + .4, .5); if (f > g + 1 && Math.abs(f - H.p.y) < .8 && fr(f)) return f; } if (W.sea && g < (W.seaLv || 0) + .05) return null; return W.phys.floor(x, z, g + 1.2, .3) - g < .45 && fr(g) ? g : null;
  }
  /** أقرب مكان يُؤخذ منه: حول موضعه أولًا، ثم نحو اللاعب */
  spot(x, z) {
    const H = this.M.H; let y = this.ok(x, z); if (y != null) return [x, z, y]; for (let r = .6; r < 3.4; r += .55) for (let i = 0, n = Math.round(r * 5) + 4; i < n; i++) { const k = i / n * 6.2832, X = x + Math.sin(k) * r, Z = z + Math.cos(k) * r; if ((y = this.ok(X, Z)) != null) return [X, Z, y]; }
    const dx = H.p.x - x, dz = H.p.z - z, l = hyp(dx, dz) || 1; for (let t = 1; t < l; t += .7) { const X = x + dx / l * t, Z = z + dz / l * t; if ((y = this.ok(X, Z)) != null) return [X, Z, y]; } return [H.p.x, H.p.z, H.floor(H.p.x, H.p.z, H.p.y)];
  }
  /** يرتد ويقع على جنبه */
  drop(x, z, up) { const o = this.o, [X, Z, Y] = this.spot(x, z), y = Y + .05; o.sy = Y; const e = Math.atan2(o.v.x, o.v.z) + .5, l = hyp(X - o.p.x, Z - o.p.z); o.st = 'h'; o.u = 0; o.A = o.p.clone(); o.B = v(X, y, Z); o.hh = up; o.T = clamp(.42 + l * .045, .42, 1.1); o.Q = o.m.g.quaternion.clone(); o.Z = new T.Quaternion().setFromUnitVectors(UP, this.flat(X, Z, e, Y)); }
  /** اتجاه مستلقٍ يتبع ميل الأرض */
  flat(x, z, e, y) { const g = this.M.W.ground, sx = Math.sin(e), sz = Math.cos(e); return y > g.y(x, z) + .5 ? v(sx, 0, sz) : v(sx * 2, g.y(x + sx, z + sz) - g.y(x - sx, z - sz), sz * 2).normalize(); }
  land(x, z) {
    const { M } = this, o = this.o, p = o.p, W = M.W; if (x == null) { x = p.x; z = p.z; } o.st = 'g'; o.t = 0; o.gy = o.sy ?? W.ground.y(x, z); if (o.stk) p.set(x, p.y, z); o.m.r.position.set(x, o.gy + .06, z); M.snd.play('stick', { at: [x, o.gy, z], v: .8, d0: 10, rate: .85 }); W.fx.dust(x, o.gy, z, .7); if (!o.f) M.roam.noise(x, z, 9);
    if (o.stk) { /* المؤخرة تميل عن موضع الغرز، فنُبقي السن في مكانه */ const d = a.set(0, 1, 0).applyQuaternion(o.m.g.quaternion); p.set(x, o.gy, z).addScaledVector(d, -(TIP - .20)); o.m.g.position.copy(p); p.set(x, o.gy, z); } const d = hyp(M.H.p.x - x, M.H.p.z - z); o.lim = Math.max(FAR, d + 22); this.keep(x, o.gy, z, o.i); save(); if (d > GET) M.roam.tip('spg', 'رمحك وقع هناك: اتبع علامة الرمح الحمراء لتأخذه. إن ابتعدت عنه فقدته', 8);
  }
  // ——— أخذه وفقده ———
  take(t) {
    const { M } = this, H = M.H, R = M.roam, f = R.am.ft, w = W0(), s = S.spr || {}; this.rm(); S.spr = 0; if (!w.wpn.includes('rumh')) w.wpn.splice(clamp(s.i ?? 99, 0, w.wpn.length), 0, 'rumh');
    if (!R.am.on && !(M.q.ft && !f) && !(f && !f.free && (f.o.fist || f.o.wpn === 'staff'))) { w.hand = 'rumh'; R.arm = 'rumh'; if (f) f.rearm('rumh'); else { M.gear && M.gear(); R.icon(); if (!t && H.st === 'free' && H.sp < 1 && !H.busy) { H.play('PickUp_Ground', { fade: .12, at: .25, sp: 1.9, to: 1.15 }); H.ov.soft = true; } } }
    save(); M.snd.play('unsheath', { v: .45, rate: .7 }); M.snd.ui('good'); M.inp.rumble(.2, .45, 90); M.ui.toast(t || 'أخذت رمحك', '↟');
  }
  lose() { const { M } = this; this.rm(); S.spr = 0; save(); M.snd.ui('bad'); M.ui.toast('ابتعدت عن رمحك ففقدته. اشترِ غيره من محل الأسلحة', '↟'); }
  /** دخل منطقة: يجده حيث تركه. وإن سافر عنه فقده، إلا إذا نقلته القصة فيعود إليه */
  enter() {
    const { M } = this, s = S.spr; this.rm(); this.hp = null; this.gr = 2.5; if (!s || !M.reg || M.reg === 'room') return; const w = W0(); if (w.wpn.includes('rumh')) { S.spr = 0; return; }
    if (s.r !== M.reg) { S.spr = 0; if (M.q.ch) { w.wpn.splice(clamp(s.i ?? 99, 0, w.wpn.length), 0, 'rumh'); w.hand = 'rumh'; M.roam.arm = 'rumh'; M.gear && M.gear(); M.roam.icon(); } else this.ms = [3.5, 'تركت رمحك بعيدًا ففقدته. اشترِ غيره من محل الأسلحة']; save(); return; }
    const y = Math.max(s.y ?? -1e3, M.W.ground.y(s.x, s.z)), o = this.o = { st: 'g', p: v(s.x, y + .05, s.z), v: v(), t: 0, gy: y, i: s.i, m: this.make() }; this.put(this.flat(s.x, s.z, s.x + s.z, y)); o.m.r.position.set(s.x, y + .06, s.z);
  }
}
