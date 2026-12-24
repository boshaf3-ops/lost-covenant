// مشاهد المعارك من بعيد: كتائب وغبار وأصوات، بدون تفاصيل وبدون مشاركة اللاعب
import { G, v, clamp, lerp, smooth, Q } from './core.js';
export class War {
  constructor(g, o = {}) { this.g = g; this.T = []; this.t = 0; this.ac = 0; this.dk = o.dust ?? 1; this.vol = o.vol ?? 1; this.off = g.each(dt => this.tick(dt)); g.war = this; }
  /** كتيبة: خيارات Troop + side */
  add(o) { const t = this.g.F.troop(o); this.T.push(t); if (o.flag) { const f = t.fl = this.g.prop(b => { b.tube([[0, 0, 0], [0, 4.6, 0]], .035, 6, { lay: 10, tint: '#5e4330' }); b.cloth([0, 4.5, 0], [0, 3.2, 0], [1.9, 3.3, .1], [1.9, 4.4, .1], { lay: 12, tint: o.flag, sag: .12, n: 6, m: 4 }); }, t.x, 0, t.z, t.ry); f.bnr = 1; } return t; }
  side(s) { return this.T.filter(t => t.o.side === s); }
  go(L, dx, dz, sp, face) { const w = Promise.all(L.map(t => t.march(t.x + dx, t.z + dz, sp * (t.o.ride ? 1.05 : 1), face))); if (this.g.auto) for (const t of L) { t.x = t.tg[0]; t.z = t.tg[1]; for (const u of t.M) { u.x = t.x + u.ox; u.z = t.z + u.oz; } } return this.g.k(w); }
  fight(a, b, sec = 24, la = .05, lb = .1) { const A = this.side(a), B = this.side(b); A.forEach((t, i) => t.fight(B[i % B.length], sec, la)); B.forEach((t, i) => t.fight(A[i % A.length], sec, lb)); }
  flee(s, x, z, sp = 5.4) { for (const t of this.side(s)) t.flee(x + (t.x - x) * .3, z, sp); }
  cheer(s, sec = 8) { for (const t of this.side(s)) t.cheer(sec); this.g.snd.play('cheer', { v: 1, at: this.mid(s), d0: 60, max: 900 }); }
  mid(s) { const L = s == null ? this.T : this.side(s); let x = 0, z = 0; for (const t of L) { x += t.x; z += t.z; } const n = L.length || 1; return [x / n, this.g.W.ground.y(x / n, z / n) + 2, z / n]; }
  /** مركز الجنود الفعلي (حتى أثناء الفرار) */
  cen(s) { let x = 0, z = 0, n = 0; for (const t of s == null ? this.T : this.side(s)) for (const u of t.M) if (!u.dead) { x += u.x; z += u.z; n++; } n = n || 1; return v(x / n, this.g.W.ground.y(x / n, z / n) + 1.5, z / n); }
  tick(dt) {
    this.t += dt; const g = this.g, fx = g.W.fx, S = g.snd; let mv = 0, ft = 0, rd = 0; const pk = []; for (const t of this.T) { if (t.M.length < 5) continue; const m = t.mode; if (m === 'fight' || m === 'flee') { ft += m === 'fight' ? 1 : .3; pk.push(t); if (t.o.ride) rd++; } else if (m === 'march' && t.sp > .4) { mv++; pk.push(t); if (t.o.ride) rd++; } }
    this.dz = (this.dz || 0) + dt * (ft ? 30 : mv ? 20 : 0) * this.dk * (Q.level ? 1 : .6); while (this.dz > 1 && pk.length) { this.dz--; const t = pk[Math.floor(Math.random() * pk.length)], u = t.M[Math.floor(Math.random() * t.M.length)]; if (!u || u.dead && Math.random() < .7) continue; const r = t.o.ride || t.o.beast; fx.puff(u.x, g.W.ground.y(u.x, u.z) + .5, u.z, r ? 3.4 : 2.1, ft ? .42 : .3, ft ? 5.2 : 4, [.86, .7, .5]); }
    for (const t of this.T) if (t.fl) { const u = t.M[0], x = u ? u.x : t.x, z = u ? u.z : t.z; t.fl.position.set(x, g.W.ground.y(x, z), z); t.fl.rotation.y = t.ry + .6 + Math.sin(G.uTime.value * 1.4 + t.o.n) * .22; }
    const c = this.mid(); const n = Math.max(1, this.T.length); this.vb = lerp(this.vb || 0, clamp(ft / n * 2), 1 - Math.exp(-dt * .9)); this.vm = lerp(this.vm || 0, clamp(mv / n * 2), 1 - Math.exp(-dt)); this.vg = lerp(this.vg || 0, clamp(rd / 2), 1 - Math.exp(-dt)); const o = { d0: 45, max: 900 }; S.loop('warb', 'battle', this.vb * .95 * this.vol, c, o); S.loop('warm', 'march', this.vm * .8 * this.vol, c, o); S.loop('warg', 'gallop', this.vg * .5 * this.vol, c, o);
    this.ac -= dt; if (this.ac < 0) { this.ac = ft ? .25 + Math.random() * .8 : 1.6 + Math.random() * 3; const t = this.T[Math.floor(Math.random() * this.T.length)]; if (t) { const p = [t.x + (Math.random() - .5) * 30, c[1], t.z + (Math.random() - .5) * 20]; S.play(ft ? ['clang', 'clang', 'sword', 'neigh', 'cheer', 'arrow'][Math.floor(Math.random() * 6)] : t.o.ride === 'horse' ? 'neigh' : t.o.beast === 'camel' || t.o.ride === 'camel' ? 'camel' : 'snort', { v: ft ? .8 : .6, at: p, d0: 40, max: 800 }); } }
  }
  stop() { this.off(); for (const k of ['warb', 'warm', 'warg']) this.g.snd.stop(k); }
  end() { this.stop(); for (const t of this.T) { t.del(); if (t.fl) this.g.rm(t.fl); } this.T.length = 0; if (this.g.war === this) this.g.war = null; }
}
/** حد المشاهدة: يمنع الاقتراب من ساحة المعركة */
export const limit = (g, x, z, R, msg = 'نشاهد من بعيد احترامًا، ولا ندخل ساحة المعركة') => { let t = 0; const W = g.W, old = W.lim; W.lim = (p, ox, oz) => { if (old) old(p, ox, oz); if (Math.hypot(p.x - x, p.z - z) < R && Math.hypot(p.x - x, p.z - z) < Math.hypot(ox - x, oz - z)) { p.x = ox; p.z = oz; const n = performance.now(); if (n - t > 6000) { t = n; g.toast(msg, '◈'); } } }; return () => { W.lim = old; }; };
