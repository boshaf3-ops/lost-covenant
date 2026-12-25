// أغطية الصناديق: تُرفع باليد، وتسقط بثقلها وترتد قليلًا
import { T, C } from './core.js'; import { Batch, L } from './build.js'; import { mats } from './flora.js';
const W = 1.62, D = .92, H = .84; let GE = null;
/** غطاء واحد: المفصل عند الصفر، والحافة الأمامية باتجاه +z */
const geo = () => { if (GE) return GE; const b = new Batch({ scene: null }, { mat: 1, matD: 1 }); b.at(0, 0, 0, 0); b.box(0, 0, D / 2 + .03, W + .08, .11, D + .10, { lay: L.wood, tint: '#7a5434', r: .03, sc: 1.4 }); for (const x of [-.62, 0, .62]) b.box(x, .10, D / 2 + .03, .085, .025, D + .11, { lay: L.flat, tint: '#3b3530', r: .004 }); b.box(0, -.05, D + .085, .15, .13, .025, { lay: L.flat, tint: '#8a7040', r: .008 }); return GE = b.geo()[0][0]; };
export class Lids {
  constructor(W2, hides) {
    this.W = W2; this.L = hides.map((h, i) => ({ h, i, a: 0, v: 0, m: 0, tg: 0, k: 60 })); const n = this.L.length, m = this.m = new T.InstancedMesh(geo(), mats().env, n), w = new C(1, 1, 1); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.p = new T.Matrix4(); this.q = new T.Matrix4(); for (const l of this.L) { m.setColorAt(l.i, w); this.put(l); } W2.E.scene.add(m);
  }
  put(l) { const h = l.h, p = this.p.makeRotationY(h.ry), s = Math.sin(h.ry), c = Math.cos(h.ry), z = -D / 2; p.setPosition(h.x + s * z, h.y + H, h.z + c * z); this.m.setMatrixAt(l.i, p.multiply(this.q.makeRotationX(-l.a))); this.m.instanceMatrix.needsUpdate = true; }
  of(h) { return this.L.find(l => l.h === h); }
  /** يرفعه إلى زاوية a بنابض صلابته k */
  open(l, a = 1.6, k = 60) { l.m = 1; l.tg = a; l.k = k; }
  /** يتركه يسقط بدفعة v */
  fall(l, v = 1.6) { l.m = 2; l.v = -v; l.b = 0; }
  shut(l) { l.m = 0; l.a = l.v = l.tg = 0; this.put(l); }
  tick(dt) {
    dt = Math.min(dt, .034); for (const l of this.L) {
      if (!l.m) continue; if (l.m === 1) { l.v += ((l.tg - l.a) * l.k - l.v * 1.7 * Math.sqrt(l.k)) * dt; l.a += l.v * dt; if (Math.abs(l.tg - l.a) < .004 && Math.abs(l.v) < .03) { l.a = l.tg; l.v = 0; l.m = l.tg ? 3 : 0; } }
      else if (l.m === 2) { l.v -= (2.5 + 15 * Math.cos(l.a)) * dt; l.a += l.v * dt; if (l.a <= 0) { const v = -l.v; l.a = 0; if (this.on) this.on(l, v); if (v > 1.1 && l.b < 2) { l.b++; l.v = v * .2; } else { l.v = 0; l.m = 0; } } }
      this.put(l);
    }
  }
  dispose() { this.W.E.scene.remove(this.m); this.m.dispose(); }
}
