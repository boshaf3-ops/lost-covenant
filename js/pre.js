// نماذج مخفية من كل ما قد يظهر فجأة أثناء اللعب. تُرسم مرة مع تحميل كل منطقة (Engine.prime) فتكون جاهزة قبل أن نحتاجها
import { T, C, std } from './core.js'; import { Trail, Arrows, glyph } from './fight.js'; import { Cone, glyph as mark, paper, sheet } from './roam.js'; import { model, WPN, SHD } from './wear.js'; import { Panel, holoMat, COL } from './holo.js'; import { wet } from './deeds.js'; import { mats } from './flora.js'; import { ribM } from './join.js'; import { eyeM, lampM, pillM } from './march.js'; import { embM } from './ch/c13.js';
export function samples(M) {
  const E = M.E, S = o => E.sample(o), P = new T.PlaneGeometry(.1, .1), tx = glyph(), add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }, col = new C(1, .8, .4);
  for (const id of [...WPN.slice(1).map(w => w.id), 'foe', 'khanjar', 'arrow', 'quiver', 'scab_saif', 'scab_yamani', 'scab_hindi', ...SHD.map(s => s.id)]) { const g = model(id); if (g) S(g); }
  for (const t of [new Trail(E), new Cone(E)]) S(t.m); { const a = new Arrows(E, model('arrow'), 1); E.sample(...a.P); }
  // العلامات فوق الرؤوس، وحلقات الأرض
  S(new T.Sprite(new T.SpriteMaterial({ map: tx, ...add, depthTest: false }))); mark('!'); mark('▼'); S(new T.Sprite(new T.SpriteMaterial({ map: mark('؟'), transparent: true, depthTest: false, depthWrite: false, fog: false }))); S(new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false })));
  S(new T.Mesh(P, new T.MeshBasicMaterial({ color: col, ...add }))); S(new T.InstancedMesh(P, new T.MeshBasicMaterial({ color: col, ...add }), 1)); { const N = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, .1, 0), new T.Vector3(.1, 0, 0)]); S(new T.Line(N, new T.LineBasicMaterial({ color: col, transparent: true, opacity: .8, depthTest: false }))); for (const m of [ribM(), eyeM()]) S(new T.Mesh(N, m)); for (const m of [lampM(), embM()]) S(new T.Points(N, m)); S(new T.Mesh(P, pillM())); }
  S(new Panel(.1, .1).g); S(new T.Mesh(P, holoMat(COL.cy)));
  // خامات عادية: حصى، ورق، قماش
  for (const mt of [std({ color: '#8b7d6c', roughness: .9 }), std({ color: '#d8ccb2', roughness: .95, side: T.DoubleSide }), paper(tx), wet(tx)]) { const m = new T.Mesh(P, mt); m.castShadow = m.receiveShadow = true; S(m); } sheet();
  { const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 4], ['lay', 1], ['uvm', 2]]) g.setAttribute(k, new T.Float32BufferAttribute(new Float32Array(n * 3), n)); const m = new T.InstancedMesh(g, mats().env, 1); m.setColorAt(0, col); m.castShadow = m.receiveShadow = true; S(m); }
}
