// الركوب: خيل وجمال
import { T, G, v, clamp, lerp, smooth, damp, angd, std } from './core.js';
import { tilt } from './people.js';
const m4 = new T.Matrix4(), t = v();
/** اللجام في يد الراكب: يصل فم الدابة باليدين، ويتبع حركة الرأس واليد */
const RN = 12, RS = 5, p0 = v(), p1 = v(), p2 = v(), tn = v(), ux = v(), uz = v(), sd = v(), UP = v(0, 1, 0);
export class Rein {
  constructor(E) {
    const n = 3 * RN * RS, g = new T.BufferGeometry(), ix = []; this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); for (const [k, a] of [['position', this.P], ['normal', this.N]]) g.setAttribute(k, new T.BufferAttribute(a, 3).setUsage(T.DynamicDrawUsage)); for (let s = 0; s < 3; s++) for (let i = 0; i < RN - 1; i++) for (let j = 0; j < RS; j++) { const a = (s * RN + i) * RS, b = a + RS, k = (j + 1) % RS; ix.push(a + j, b + j, b + k, a + j, b + k, a + k); } g.setIndex(ix);
    this.mt = [std({ color: '#4a2e1b', roughness: .7 }, { key: 'rein' }), std({ color: '#a5875a', roughness: .95 }, { key: 'rein' })]; const o = this.o = new T.Mesh(g, this.mt[0]); o.frustumCulled = false; o.castShadow = true; o.visible = false; E.scene.add(o);
  }
  /** خيط من a إلى b: ارتخاء sag وانتفاخ جانبي bl يبتعد عن الرقبة */
  line(s, a, b, sag, bl, r, e = 1) {
    const P = this.P, N = this.N, at = (u, o) => o.lerpVectors(a, b, u).addScaledVector(sd, bl * Math.sin(Math.PI * u ** e)).addScaledVector(UP, -sag * Math.sin(Math.PI * u)); for (let i = 0; i < RN; i++) { const u = i / (RN - 1); at(u, p2); at(Math.min(1, u + .02), tn).sub(at(Math.max(0, u - .02), ux)).normalize(); ux.crossVectors(tn, Math.abs(tn.y) > .95 ? sd : UP).normalize(); uz.crossVectors(tn, ux); for (let j = 0; j < RS; j++) { const w = j / RS * 6.2832, c = Math.cos(w), n = Math.sin(w), k = ((s * RN + i) * RS + j) * 3, x = ux.x * c + uz.x * n, y = ux.y * c + uz.y * n, z = ux.z * c + uz.z * n; N[k] = x; N[k + 1] = y; N[k + 2] = z; P[k] = p2.x + x * r; P[k + 1] = p2.y + y * r; P[k + 2] = p2.z + z * r; } }
  }
  grip(H, s, o) { const a = H.B['hand_' + s], b = H.B['middle_01_' + s]; a.getWorldPosition(o); return b ? o.lerp(b.getWorldPosition(tn), .75) : o; }
  update(H) {
    const m = H.st === 'ride' && H.rk > .5 && H.mt && H.mt.h.h.bit ? H.mt : null, o = this.o; if (this.m !== m) { if (this.m) this.m.p.rn = 0; this.m = m; o.visible = !!m; if (m) { m.p.rn = 1; o.material = this.mt[m.camel ? 1 : 0]; } } if (!m) return;
    const B = m.h.h.bit, p = m.p, s = p.s || 1, c = Math.cos(p.ry), n = Math.sin(p.ry); m.h.boneF(p, 7, m4); const bit = (q, e) => { tilt(p, e.set(q[0], q[1], q[2]).applyMatrix4(m4)).multiplyScalar(s); const x = e.x, z = e.z; return e.set(p.x + c * x + n * z, p.y + e.y, p.z - n * x + c * z); }, side = g => sd.set(c * g, 0, -n * g), r = m.camel ? .011 : .0085;
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1; side(m.camel ? 1 : g); bit(B[i] || B[0], p0); this.grip(H, i ? 'r' : 'l', p1); if (m.camel && i) { this.grip(H, 'l', p0); this.line(1, p0, p1, .03, 0, r); } else this.line(i, p0, p1, clamp(.30 - p0.distanceTo(p1) * .16, .03, m.camel ? .2 : .07), m.camel ? .20 : .15, r, m.camel ? 1 : 1.8); }
    this.grip(H, 'l', p0); this.grip(H, 'r', p1); side(1); this.line(2, p0, p1, m.camel ? .30 : .20, m.camel ? .10 : 0, r); const g = o.geometry; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
}
/** مواضع وقع الحوافر من دورة كل حركة */
const BEAT = { horse: { Walk_Loop: [0, .25, .5, .75], Trot_Loop: [0, .5], Canter_Loop: [0, .285, .55], Run_Loop: [0, .12, .38, .52] }, camel: { Walk_Loop: [0, .19, .5, .69], Run_Loop: [0, .53] } }, PI = Math.PI;
export class Mount {
  constructor(herd, o) { this.h = herd; this.kind = herd.o?.key || o.kind; this.camel = o.kind === 'camel'; this.p = herd.add({ x: o.x, y: 0, z: o.z, ry: o.ry || 0, s: o.s || 1, mask: o.mask, clip: this.camel ? 'Sit_Loop' : 'Idle_Loop', look: false, col: o.col }); this.x = o.x; this.z = o.z; this.y = 0; this.ry = o.ry || 0; this.sp = 0; this.st = this.camel && o.sit !== false ? 'sit' : 'stand'; if (this.st === 'stand' && this.camel) herd.play(this.p, 'Idle_Loop', 0); this.pitch = this.roll = this.bend = this.nk = this.av = this.px = this.rx = this.lf = this.ac = this.ah = this.rst = 0; this.still = 9; this.max = this.camel ? 6.0 : 10.7; this.name = o.name || (this.camel ? 'الجمل' : 'الحصان'); this.rider = null; this.on = {}; this.free = true; }
  set W(w) { this.w = w; this.y = w.phys.floor(this.x, this.z, 1e3); this.put(); }
  put() { const p = this.p; p.x = this.x; p.y = this.y + this.lf; p.z = this.z; p.ry = this.ry; p.pitch = this.pitch + this.px; p.roll = this.roll + this.rx; p.bend = this.bend; p.nk = this.nk; }
  play(c, f = .25, s = 1) { this.h.play(this.p, c, f, s); }
  /** أين وصلت الدابة من دورة خطوتها 0..1 */
  ph() { const p = this.p, c = this.h.clip[p.clip]; return ((p.t / c.d) % 1 + 1) % 1; }
  /** موضع السرج في العالم كما سيُرسم في هذا الإطار */
  seat(o) { const p = this.p, t0 = p.t; p.t += this.ah * p.sp; this.h.saddle(p, o); p.t = t0; return o; }
  /** من العالم إلى محاور الدابة وبالعكس: س يسارها، ع أمامها */
  loc(x, z) { const c = Math.cos(this.ry), n = Math.sin(this.ry); x -= this.x; z -= this.z; return [c * x - n * z, n * x + c * z]; }
  out(x, z) { const c = Math.cos(this.ry), n = Math.sin(this.ry); return [this.x + c * x + n * z, this.z - n * x + c * z]; }
  clipAt(sp) { return this.h.gaitOf(sp, this.p.clip); }
  /** يلتف بثقله: تبدأ اللفّة وتنتهي بالتدريج، والعنق يسبق الجسم، والجسم يميل إلى داخلها */
  turn(d, tr, dt) { this.av = damp(this.av, clamp(d * 4.2, -tr, tr), 7, dt); if (Math.abs(d) < .004 && Math.abs(this.av) < .05) this.av = 0; this.ry += this.av * dt; this.bend = damp(this.bend, clamp(d * .62, -.46, .46) * (this.camel ? .4 : 1), 5, dt); this.roll = damp(this.roll, clamp(-this.av * this.sp * .017, -.21, .21), 5, dt); }
  drive(dt, inp) {
    let tg = 0, d = 0, up = this.camel ? 2.6 : 3.8; this.ah = dt; this.still = this.sp < .15 ? this.still + dt : 0; this.rst = Math.max(0, this.rst - dt);
    if (this.st === 'stand' && inp && inp.k > .08) { d = angd(this.ry, Math.atan2(inp.x, inp.y)); const mx = inp.run ? this.max : this.camel ? 2.4 : 4.4; tg = inp.v ?? (inp.k < .45 ? 1.45 : mx); if (Math.abs(d) > 1.7) tg = Math.min(tg, 1.6); if (this.w.slowMount) tg = Math.min(tg, this.w.slowMount); if (inp.run && !this.camel) up = 6.2; if (!this.camel && !this.rr && tg > 8 && this.still > .25 && !this.rst && Math.abs(d) < 1.2) { this.rr = 1e-6; this.rst = 9; this.on.rear && this.on.rear(this); } }
    this.turn(d, lerp(2.7, 1.6, clamp(this.sp / 9)), dt); this.gl = !this.camel && tg > 8;
    // الانطلاق من الوقوف: يرفع صدره على رجليه ثم يندفع
    if (this.rr) { this.rr += dt; const r = this.rr, a = .36 * smooth(0, .23, r) * (1 - smooth(.30, .60, r)); this.px = -a; this.lf = Math.sin(a) * .74 * (this.p.s || 1); if (r < .30) tg = 0; if (r > .60) this.rr = this.px = this.lf = 0; } const s0 = this.sp; this.sp += clamp(tg - this.sp, -7.5 * dt, up * dt); if (this.sp < .03) this.sp = 0; this.go(dt); this.ac = damp(this.ac, dt > 0 ? (this.sp - s0) / dt : 0, 8, dt);
    // العنق: يرتفع إذا شُدّ اللجام، ويمتد للأمام إذا عدا
    const bk = smooth(2.5, 6.5, -this.ac); this.nk = damp(this.nk, this.rr ? -.10 : -.30 * bk + (this.gl && this.sp > 6 ? .10 : 0), 7, dt); if (!this.rr) this.px = damp(this.px, -.07 * bk, 7, dt); this.put();
  }
  /** الجسم على ميل الأرض تحت يديه ورجليه */
  level(dt) { const g = this.w.ground, L = this.camel ? 1.0 : .85, fx = Math.sin(this.ry), fz = Math.cos(this.ry), f = g.y(this.x + fx * L, this.z + fz * L), k = g.y(this.x - fx * L, this.z - fz * L); this.y = damp(this.y, (f + k) / 2, 12, dt); this.pitch = damp(this.pitch, Math.atan2(k - f, 2 * L), 6, dt); }
  go(dt) {
    const W = this.w, fx = Math.sin(this.ry), fz = Math.cos(this.ry), ox = this.x, oz = this.z, q = t.set(this.x + fx * this.sp * dt, 0, this.z + fz * this.sp * dt), R = this.camel ? .75 : .62; const h = W.phys.push(q, R, this.y, 2, .45); if (h) this.sp *= Math.exp(-3 * dt); const a = W.ground.y(ox, oz), b = W.ground.y(q.x, q.z), ds = Math.hypot(q.x - ox, q.z - oz); if (ds > 1e-4 && (b - a) / ds > 1.0) { q.x = ox; q.z = oz; this.sp *= .5; } const cx = G.uCenter.value, dd = Math.hypot(q.x - cx.x, q.z - cx.y); if (cx.z > 0 && dd > cx.z) { q.x = cx.x + (q.x - cx.x) * cx.z / dd; q.z = cx.y + (q.z - cx.y) * cx.z / dd; } if (W.sea && W.sea.lv - b > .7) { q.x = ox; q.z = oz; this.sp = 0; } if (W.lim) W.lim(q, ox, oz); this.x = q.x; this.z = q.z; this.level(dt);
    if (this.st === 'stand') { let [c, s] = this.clipAt(this.sp); if (this.rr) { c = 'Canter_Loop'; s = .36; } else if (this.gl && c !== 'Run_Loop' && c !== 'Idle_Loop') { c = 'Canter_Loop'; s = Math.max(.62, this.sp / this.h.h.speed[c]); } if (this.cc !== c) { const st = this.rr && this.cc !== 'Canter_Loop'; this.cc = c; this.play(c, st ? .16 : .26, s); if (st) this.p.t = 0; } else this.p.sp = s; const B = BEAT[this.camel ? 'camel' : 'horse'][c], n = this.ph(), o = this.bp ?? n; if (B && this.sp > .5) for (let i = 0; i < B.length; i++) if (o <= n ? B[i] > o && B[i] <= n : B[i] > o || B[i] <= n) this.on.hoof && this.on.hoof(this.sp, this, i); this.bp = n; } this.put();
  }
  /** السرج بمحاور الدابة: ارتفاعه وبعده */
  sadl(q) { this.seat(t); q.hs = t.y - this.y; q.sz = this.loc(t.x, t.z)[1]; }
  /** يقترب البطل من جانب السرج بخطواته حتى يواجهه */
  come(H, s, v0) {
    const q = {}, x0 = .74 * s, top = clamp(v0, 2.8, 5.4); this.sadl(q); const z0 = q.sz - .12, fc = this.ry - s * PI / 2; let u = Math.max(v0, 1.3); H.stop(.15);
    return this.tween(2, (k, dt) => { const [x, z] = this.loc(H.p.x, H.p.z), D = Math.hypot(x0 - x, z0 - z); let tx = x0, tz = z0; if (Math.abs(z - z0) > .75 && x * s < .95) { tx = s * 1.15; tz = z + clamp(z0 - z, -.6, .6); } const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz) || 1; u = damp(u, clamp(D * 4.6, .8, top), 11, dt); const st = Math.min(u * dt, d), [wx, wz] = this.out(x + dx / d * st, z + dz / d * st), nr = D < .60; H.ry += angd(H.ry, nr ? fc : Math.atan2(wx - H.p.x, wz - H.p.z)) * (1 - Math.exp(-(nr ? 10 : 13) * dt)); H.p.x = wx; H.p.z = wz; H.p.y = H.floor(wx, wz, H.p.y + 1); H.sp = D < .06 ? 0 : u; return D < .05 && Math.abs(angd(H.ry, fc)) < .35; });
  }
  async mount(H) {
    if (this.busy) return; this.busy = true; this.call = null; const v0 = H.sp; H.st = 'lock'; if (this.camel && this.st === 'stand') { H.sp = 0; this.on.voice && this.on.voice(this, 'down'); this.play('Kneel', .3); this.st = 'moving'; await this.wait(3.3); this.st = 'sit'; } const s = this.side(H.p); await this.come(H, s, v0); H.sp = 0;
    const q = H.rq = { m: this, s, u: 0 }; this.sadl(q); this.on.up && this.on.up(this); await this.tween(this.camel ? 1.15 : v0 > 3 ? 1.08 : 1.28, k => { this.sadl(q); q.u = k; const w = smooth(.14, .30, k) * (1 - smooth(.50, .86, k)); this.rx = -s * .055 * w; this.nk = -.16 * w + .05 * smooth(.90, 1, k); this.put(); }); H.rq = null; H.ride(this); this.rider = H; this.on.voice && this.on.voice(this, 'up'); if (this.camel) { this.play('Rise', .2); this.st = 'moving'; await this.wait(2.9); } this.st = 'stand'; this.cc = null; this.rst = 0; this.still = 9; this.busy = false;
  }
  async dismount(H) {
    if (this.busy) return; this.busy = true; await this.tween(.32, () => { this.sp *= .82; }); this.sp = 0; if (this.camel) { this.on.voice && this.on.voice(this, 'down'); this.play('Kneel', .3); this.st = 'moving'; await this.wait(3.3); this.st = 'sit'; } const X = 1.0; let s = 1, bx, bz; for (const g of [1, -1]) { [bx, bz] = this.out(g * X, 0); const f = this.w.phys.floor(bx, bz, this.y, .6); if (Math.abs(f - this.y) < .8 && this.w.phys.ray(v(this.x, this.y + 1.1, this.z), v(bx - this.x, 0, bz - this.z).normalize(), 1.2, .25) > 1.0) { s = g; break; } }
    const q = { m: this, s, u: 1, dn: X, dy: this.w.phys.floor(bx, bz, this.y, .8) - this.y }; this.sadl(q); H.rq = q; H.st = 'lock'; H.mt = null; H.rk = 0; H.sp = 0; H.stop(.2); await this.tween(this.camel ? .85 : .98, k => { this.sadl(q); q.u = 1 - k; const w = smooth(.14, .30, q.u) * (1 - smooth(.50, .86, q.u)); this.rx = -s * .05 * w; this.nk = -.10 * w; this.put(); }); H.rq = null; this.rider = null; H.unride(H.p.x, H.p.z); if (!this.camel) { this.st = 'stand'; this.cc = null; } this.busy = false;
  }
  side(p) { return this.loc(p.x, p.z)[0] > 0 ? 1 : -1; }
  wait(s) { return this.tween(s, () => {}); }
  /** f(k, dt) ترجع true إذا انتهت قبل وقتها */
  tween(d, f) { return new Promise(r => { this.tw = { t: 0, d, f, r }; }); }
  update(dt) {
    if (this.rider && this.rider.st !== 'ride' || !this.rider) this.ah = dt; if (this.tw) { const w = this.tw; w.t += dt; const k = clamp(w.t / w.d), e = w.f(k, dt); if ((k >= 1 || e === true) && this.tw === w) { this.tw = null; w.r(); } } if (this.rider && this.st === 'moving') this.put(); if (this.rider || this.busy && !this.call) return;
    if (this.call) { const dx = this.call.x - this.x, dz = this.call.z - this.z, d = Math.hypot(dx, dz); if (this.st === 'sit') { this.st = 'moving'; this.play('Rise', .25); this.wait(2.9).then(() => { this.st = 'stand'; this.cc = null; }); } else if (this.st === 'stand') { if (d < 3.2) { this.call = null; this.sp = 0; this.go(dt); } else { const a = angd(this.ry, Math.atan2(dx, dz)); this.turn(a, 2.6, dt); this.sp = damp(this.sp, Math.abs(a) > 1.2 ? 1.4 : Math.min(this.max * .8, d * .8), 2, dt); this.go(dt); } } return; }
    if (this.sp > 0) { this.sp = Math.max(0, this.sp - 6 * dt); this.go(dt); } this.av = this.lf = this.px = this.rx = this.rr = 0; this.bend = damp(this.bend, 0, 3, dt); this.roll = damp(this.roll, 0, 4, dt); this.nk = damp(this.nk, 0, 3, dt); if (this.w) { this.level(dt); this.put(); }
  }
  whistle(p) { this.call = { x: p.x, z: p.z }; }
}
