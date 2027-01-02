// الفيل محمود ومن حوله: سائق على رقبته، ورجال يجرّونه بالحبال، ورجال معهم العصي
import { T, G, v, clamp, lerp, smooth, damp, angd, rng, lam } from './core.js';
import { tilt } from './people.js';
const S = 1.3, VW = 1.09 * S, VR = 3.038 * S, hyp = Math.hypot, M4 = new T.Matrix4(), UP = v(0, 1, 0), COL = { 0: '#ffffff', 3: '#7d1620', 4: '#c79a3c', 5: '#3a2618', 6: '#d8b048' };
const R = rng(77), pk = a => a[Math.floor(R() * a.length)];
export class Mahmud {
  constructor(M, x, z, ry = -Math.PI / 2) {
    this.M = M; const W = this.W = M.W, h = this.h = M.F.H.eleph; this.F = M.F; this.t = 0; this.v = 0; this.tv = 0; this.w = 0; this.ty = ry; this.to = null; this.mode = 'go'; this.idle = 'Idle_Loop'; this.ph = 0; this.U = []; this.ev = [];
    this.p = h.add({ x, z, y: W.ground.y(x, z), s: S, ry, clip: 'Idle_Loop', mask: 6, col: COL }); this.lry = ry; this.crew(); this.ropes(); W.ups.push(dt => this.update(Math.min(dt, .1)));
  }
  // ——— الرجال ———
  crew() {
    const F = this.F, add = (k, lx, lz, o = {}) => { const [x, z] = this.loc(lx, lz), p = F.add({ k: 'habash', x, z, ry: this.p.ry, clip: 'Idle_Loop', ...o }); if (!p) return; p.grp = this; p.nolook = 1; const u = { p, k, lx, lz, ph: R(), sp: 0, st: 'on' }; this.U.push(u); return u; };
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) add('rope', s * (1.0 + i * .22), 6.1 + i * 1.55 + (s > 0 ? .5 : 0), { c: { 2: pk(['#efe9da', '#d8cdb8', '#b9a17a']), 3: pk(['#8a2f2a', '#5f6b52', '#a8672f']) } });
    for (const [x, z] of [[-2.5, -.6], [2.6, .5], [-1.9, -3.6], [1.7, -4.1]]) add('stick', x, z, { m: [14, 5, 6, 17].reduce((a, i) => a | 1 << i, 1), c: { 2: pk(['#8a2f2a', '#7a4a3a', '#4f5a4a']), 5: '#4a3020' } });
    const d = this.drv = add('drv', 0, 0, { clip: 'Ride_Loop', c: { 2: '#efe9da', 3: '#8a2f2a', 4: '#c79a3c' } }); if (d) { d.p.ln = 0; this.F.play(d.p, 'Ride_Loop', 0); }
  }
  /** موضع أمام الفيل بعيدًا عن جسمه: س يمينه، ع أمامه. a وجهة القياس */
  loc(x, z, a = this.p.ry) { const c = Math.cos(a), s = Math.sin(a), p = this.p; return [p.x + c * x + s * z, p.z - s * x + c * z]; }
  /** نقطة على جسم الفيل كما يُرسم الآن */
  on(j, x, y, z, o = v()) { const p = this.p; tilt(p, o.set(x, y, z).applyMatrix4(this.h.boneF(p, j, M4))).multiplyScalar(S); const c = Math.cos(p.ry), n = Math.sin(p.ry), a = o.x, b = o.z; return o.set(p.x + c * a + n * b, p.y + o.y, p.z - n * a + c * b); }
  /** الحبلان: من رقبة الفيل إلى أيدي الرجال */
  ropes() { const n = 2 * 4 * 5, g = new T.CylinderGeometry(.026, .026, 1, 5, 1, true).translate(0, .5, 0), m = this.rp = new T.InstancedMesh(g, lam({ color: '#a88a5c' }), n); m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.W.extra.push(m); this.M.E.scene.add(m); this.q = new T.Quaternion(); this.a = v(); this.b = v(); this.c = v(); this.d = v(); this.L = [v(), v(), v(), v(), v()]; }
  rope(dt) {
    const m = this.rp; let n = 0; const Z = this.U.filter(u => u.k === 'rope' && u.st === 'on'), pull = this.pl; m.visible = Z.length > 0; if (!m.visible) return;
    for (const s of [-1, 1]) {
      const P = [this.on(4, s * .40, 2.25, .62, this.L[0])]; let k = 1; for (const u of Z) if (u.lx * s > 0) { const q = u.p, c = Math.cos(q.ry), e = Math.sin(q.ry), f = pull ? .34 : .12, r = pull ? -s * .16 : -s * .30; P.push(this.L[k++].set(q.x + c * r + e * f, q.y + (pull ? 1.20 + Math.sin(this.t * 2.3 + u.ph * 6) * .04 : .98), q.z - e * r + c * f)); }
      for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], l = A.distanceTo(B), sg = (pull ? .03 : .16) * l * (i ? .8 : 1); for (let j = 0; j < 5; j++) { const f = (x, o) => { o.lerpVectors(A, B, x); o.y -= sg * 4 * x * (1 - x); return o; }; f(j / 5, this.a); f((j + 1) / 5, this.b); this.d.subVectors(this.b, this.a); const L = this.d.length() || .01; this.q.setFromUnitVectors(UP, this.d.divideScalar(L)); M4.compose(this.a, this.q, this.c.set(1, L, 1)); if (n < 40) m.setMatrixAt(n++, M4); } }
    } m.count = n; m.instanceMatrix.needsUpdate = true;
  }
  /** خطوات الرجل نحو مكانه */
  man(u, tx, tz, face, mx, dt, still) {
    const p = u.p, dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz), F = this.F; let sp = d < .1 ? 0 : Math.min(mx, d * 1.9); u.sp = damp(u.sp, sp, 6, dt); sp = u.sp; if (sp > .12 && d > .02) { const s = Math.min(d, sp * dt); p.x += dx / d * s; p.z += dz / d * s; } p.y = this.W.ground.y(p.x, p.z);
    if (still) { p.ry += angd(p.ry, face) * Math.min(1, dt * 5); return; } if (sp > .3) { p.ry += angd(p.ry, Math.atan2(dx, dz)) * Math.min(1, dt * 6); p.ln = damp(p.ln || 0, 0, 5, dt); const [c, k] = p.herd.foot(p, sp); if (p.clip !== c) F.play(p, c, .22, k); else p.sp = k; } else { p.ry += angd(p.ry, face) * Math.min(1, dt * 5); p.ln = damp(p.ln || 0, 0, 5, dt); if (p.clip !== 'Idle_Loop') F.play(p, 'Idle_Loop', .3, 1); }
  }
  men(dt) {
    const E = this.p, W = this.W, F = this.F, snd = this.M.snd; this.lry += clamp(angd(this.lry, this.pull ?? E.ry), -1, 1) * Math.min(1, dt * 1.5); this.pl = this.pull != null; const mv = Math.abs(this.v);
    for (const u of this.U) {
      const p = u.p; if (u.st === 'down') continue; if (u.st === 'run') { u.t += dt; if (u.t < 0) { continue; } u.sp = damp(u.sp, u.top, 3, dt); { /* يدور حول جسم الفيل ولا يمر فيه */ const ex = E.x - p.x, ez = p.z - E.z, d = hyp(ex, ez), sd = u.sd || (u.sd = ez >= 0 ? 1 : -1); let a = u.a + Math.sin(this.t * .8 + u.ph * 9) * .2; if (ex > -1.2 && d < 7.5) a = Math.PI / 2 - sd * lerp(.45, 1.5, smooth(7.5, 3.4, d)); p.ry += angd(p.ry, a) * Math.min(1, dt * 6); p.x += Math.sin(p.ry) * u.sp * dt; p.z += Math.cos(p.ry) * u.sp * dt; const qx = p.x - E.x, qz = p.z - E.z, q = hyp(qx, qz); if (q < 2.7 && q > .01) { p.x += qx / q * (2.7 - q) * Math.min(1, dt * 7); p.z += qz / q * (2.7 - q) * Math.min(1, dt * 7); } } p.y = W.ground.y(p.x, p.z); p.ln = damp(p.ln || 0, 0, 5, dt); const [c, k] = p.herd.foot(p, u.sp); if (p.clip !== c) F.play(p, c, .2, k); else p.sp = k; if (p.x > 520) p.vis = false; continue; }
      if (u.st === 'jump') { u.t += dt / .75; const k = Math.min(1, u.t); p.x = lerp(u.A[0], u.B[0], k); p.z = lerp(u.A[2], u.B[2], k); p.y = lerp(u.A[1], u.B[1], k) + Math.sin(k * Math.PI) * .7; if (k >= 1) { W.fx.dust(p.x, p.y, p.z, .7); this.run1(u, .35); } continue; }
      if (u.k === 'drv') { this.h.saddle(E, this.a); p.x = this.a.x; p.y = this.a.y - .06; p.z = this.a.z; p.ry = E.ry; if (this.pl && p.clip !== 'Ride_Loop') F.play(p, 'Ride_Loop', .3); continue; }
      if (u.k === 'rope') { const [x, z] = this.loc(u.lx, u.lz, this.lry), f = this.lry, d = hyp(x - p.x, z - p.z); if (this.pl && d < .7) { this.man(u, x, z, f, .5, dt, 1); if (p.clip !== 'Push_Loop') F.play(p, 'Push_Loop', .35, .8); p.sp = .62 + .3 * Math.sin(this.t * 1.9 + u.ph * 2); p.ln = damp(p.ln || 0, .16 + .12 * Math.sin(this.t * 2.3 + u.ph * 2), 3, dt); } else this.man(u, x, z, f, mv > 1.8 ? 5 : 2.6, dt); }
      else { const r = this.hit ? .82 : 1.1, [x, z] = this.loc(u.lx * r, u.lz), f = Math.atan2(E.x - p.x, E.z - p.z), d = hyp(x - p.x, z - p.z); if (this.hit && d < .6) { this.man(u, x, z, f, .6, dt, 1); if (p.clip !== 'TreeChopping_Loop') F.play(p, 'TreeChopping_Loop', .25, .92 + u.ph * .2); const d0 = p.herd.clip.TreeChopping_Loop.d, k = (p.t / d0 % 1 + 1) % 1; if (u.k0 != null && u.k0 < .5 && k >= .5) { snd.play('stick', { v: .5, at: [p.x, p.y + 1.4, p.z], d0: 16, max: 300, rate: .8 + R() * .3 }); W.fx.dust(lerp(p.x, E.x, .55), p.y + 1.5, lerp(p.z, E.z, .55), .25); } u.k0 = k; } else { u.k0 = null; this.man(u, x, z, this.hit ? f : E.ry, mv > 1.8 ? 5 : 2.6, dt); } }
    }
  }
  run1(u, wait = 0) { u.st = 'run'; u.t = -wait; u.top = lerp(3.4, 4.9, R()); u.a = Math.PI / 2 + (R() - .5) * 1.1; }
  /** الرجال يتركون الحبال ويهربون */
  flee() { this.pull = null; this.hit = 0; for (const u of this.U) { if (u.st !== 'on') continue; if (u.k === 'drv') { const a = this.p.ry + 1.9, A = [u.p.x, u.p.y, u.p.z], x = this.p.x + Math.sin(a) * 2.9, z = this.p.z + Math.cos(a) * 2.9; u.st = 'jump'; u.t = -.4; u.A = A; u.B = [x, this.W.ground.y(x, z), z]; this.F.play(u.p, 'M_Slip', .2); continue; } this.run1(u, R() * 1.3); } }
  /** واحد من الرجال يصيبه حجر فيسقط */
  down(u) { if (!u || u.st === 'down') return; u.st = 'down'; u.p.ln = 0; u.p.herd.shot(u.p, pk(['Death01', 'M_Fall', 'M_Slip']), .1, 1.1); }
  // ——— الفيل ———
  /** يضع الفيل ومن حوله في مكان واحد فورًا: للقطع بين لقطتين، ولمن يكمل من مكانه */
  set(x, z, ry = this.p.ry, { balk = 0, pull = null, hit = 0, sit = 0, no = 0 } = {}) {
    if (this.dead) return; const p = this.p; this.done(); this.ev.length = 0; p.x = x; p.z = z; p.ry = this.ty = ry; p.y = this.W.ground.y(x, z); this.v = this.tv = this.w = 0; this.to = null; this.tn = 0; this.sit = sit ? 1 : 0; this.mode = sit ? 'hold' : 'go'; this.idle = balk ? 'Balk_Loop' : 'Idle_Loop'; this.h.play(p, sit ? no ? 'SitNo_Loop' : 'Sit_Loop' : this.idle, 0, 1); this.pull = pull; this.hit = hit; this.lry = pull ?? ry;
    for (const u of this.U) { if (u.st !== 'on' || u.k === 'drv') continue; const rp = u.k === 'rope', r = rp ? 1 : hit ? .82 : 1.1, [a, b] = this.loc(u.lx * r, u.lz, rp ? this.lry : ry); u.p.x = a; u.p.z = b; u.p.y = this.W.ground.y(a, b); u.sp = 0; u.p.ry = rp ? this.lry : hit ? Math.atan2(x - a, z - b) : ry; }
  }
  /** واقع على جنبه منذ البداية */
  gone() { if (this.dead) return; this.dead = 1; this.done(); this.ev.length = 0; this.v = this.tv = this.w = 0; this.to = null; this.mode = 'hold'; this.h.shot(this.p, 'Death_Side', 0, 60); }
  wait() { return new Promise(r => { if (this.res) this.res(); this.res = r; }); } done() { const r = this.res; this.res = null; if (r) r(); }
  /** يمشي إلى موضع، ثم يلتفت إلى ry */
  go(x, z, sp = 1.25, ry) { this.mode = 'go'; this.to = [x, z]; this.tv = sp; this.fy = ry; return this.wait(); }
  /** يلتفت في مكانه بخطوات بطيئة */
  turn(ry) { this.mode = 'go'; this.to = null; this.tv = 0; this.ty = ry; this.tn = 1; return this.wait(); }
  stop() { this.to = null; this.tv = 0; this.ty = this.p.ry; this.tn = 0; }
  act(c, nx, f = .35, sp = 1) { this.mode = 'act'; this.v = this.tv = this.w = 0; this.to = null; this.nx = nx; this.at = this.h.shot(this.p, c, f, sp); return this.wait(); }
  /** يبرك على ركبه ثم يجلس */
  kneel() { this.sit = 1; this.say('elgrowl', .8); this.ev.push([1.5, () => this.thud(.7)], [2.5, () => this.thud(1)]); return this.act('Kneel', 'Sit_Loop'); }
  rise() { this.sit = 0; this.say('elgrowl', .6); return this.act('Rise', this.idle); }
  no(b = 1) { if (this.sit) this.h.play(this.p, b ? 'SitNo_Loop' : 'Sit_Loop', .6, 1); else this.idle = b ? 'Balk_Loop' : 'Idle_Loop'; }
  trumpet() { this.say('eleph', 1); return this.act('Stand_Trumpet', this.idle, .3); }
  /** يقع على جنبه */
  die() { this.dead = 1; this.say('eleph', .8, .84); this.ev.push([1.75, () => { this.thud(2.2); const [x, z] = this.loc(1.5, 0), y = this.p.y; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; this.W.fx.dust(x + Math.cos(a) * 2.6, y + .1, z + Math.sin(a) * 3.4, 1.7); } }]); return this.act('Death_Side', null, .3); }
  say(n, k = 1, rate = 1) { const p = this.p; this.M.snd.play(n, { v: k, at: [p.x, p.y + 3.4, p.z], d0: 46, max: 900, rate }); }
  thud(k = 1) { const p = this.p, c = this.M.E.cam.position, d = hyp(c.x - p.x, c.y - p.y, c.z - p.z); this.M.snd.play('stomp', { v: Math.min(1, .55 * k), at: [p.x, p.y, p.z], d0: 24, max: 420, rate: k > 1 ? .8 : .94 + R() * .14 }); if (d < 34) this.M.cam.shake(clamp(.13 * k * (1 - d / 34), 0, .3)); }
  update(dt) {
    const p = this.p, h = this.h, W = this.W; if (!p) return; this.t += dt; for (let i = this.ev.length - 1; i >= 0; i--) { const e = this.ev[i]; if ((e[0] -= dt) <= 0) { this.ev.splice(i, 1); e[1](); } }
    if (this.mode === 'act') { this.at -= dt; if (this.at <= 0) { if (this.nx) { h.play(p, this.nx, .5, 1); this.mode = this.sit ? 'hold' : 'go'; this.ty = p.ry; this.tv = 0; } else this.mode = 'hold'; this.done(); } }
    else if (this.mode === 'go') {
      let a = this.ty; if (this.to) { const dx = this.to[0] - p.x, dz = this.to[1] - p.z, d = hyp(dx, dz); a = Math.atan2(dx, dz); if (d < .5 + Math.abs(this.v) * .35) { this.to = null; this.tv = 0; this.ty = a = this.fy ?? p.ry; this.tn = 1; } } const da = angd(p.ry, a), w = clamp(da * 1.6, -.62, .62); this.w = damp(this.w, Math.abs(da) < .02 ? 0 : w, 3.2, dt); p.ry += this.w * dt; this.v = damp(this.v, this.tv * clamp(1.25 - Math.abs(da) * 1.25), 1.7, dt);
      if (Math.abs(this.v) < .02) this.v = 0; p.x += Math.sin(p.ry) * this.v * dt; p.z += Math.cos(p.ry) * this.v * dt; const s = Math.abs(this.v) + Math.abs(this.w) * 1.5; let c = this.idle, k = 1; if (s > .09) { if (this.v > 2.3) { c = 'Run_Loop'; k = this.v / VR; } else { c = 'Walk_Loop'; k = (this.v < 0 ? -1 : 1) * Math.max(s, .4) / VW; } } if (p.clip !== c) h.play(p, c, c === 'Run_Loop' ? .5 : .45, k); else p.sp = k;
      if (s > .09) { const q = this.h.clip[c].d, n = c === 'Run_Loop' ? 2 : 4, f = Math.floor(((p.t / q) % 1 + 1) % 1 * n); if (f !== this.f0) { this.f0 = f; this.thud(c === 'Run_Loop' ? .9 : .5); const [x, z] = this.loc((f & 1 ? 1 : -1) * .7, f < n / 2 ? 1.5 : -1.5); W.fx.dust(x, p.y + .05, z, c === 'Run_Loop' ? .8 : .4); } }
      if (!this.to && this.tn && Math.abs(angd(p.ry, this.ty)) < .04 && Math.abs(this.v) < .1) { this.tn = 0; this.done(); }
    } p.y = W.ground.y(p.x, p.z); this.men(dt); this.rope(dt);
  }
}
