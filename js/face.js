// وجه البطل في اللعبة: رمش ونظرة تتبع الكاميرا وتعبير خفيف، وشكله من facecfg.js
import { T, G, v, patch } from './core.js';
import CFG from './facecfg.js';
import { vertex, fragment, uniforms, lashGeo, beardGeo, hairGeo, clothVertex, pieceOf, HAIRS } from './facekit.js';

let U = null; const U0 = () => U || (U = uniforms(T, CFG));
/** يلف مؤثر الخامة (مسح تغيير الزي) بمؤثرات الوجه للوجه والبشرة */
export const faceFx = (name, sw) => name === 'face' || name === 'skin' ? { u: { ...sw.u, ...U0() }, v: s => sw.v(vertex(name)(s)), f: s => sw.f(fragment(name)(s)) } : sw;

/** يلف مؤثر قطعة قماش بتشكيل غطاء الراس والثياب. tag اسم القطعة */
export const clothFx = (tag, sw, hard) => ({ u: { ...sw.u, uHw: U0().uHw, uRobe: U0().uRobe, uPiece: { value: pieceOf(T, tag, hard) } }, v: s => clothVertex(sw.v(s)), f: sw.f });

/** يبدّل شعر المجسم القديم بخصل بالقصّة المختارة */
export function hair(mesh, skin, head, sw) {
  const hi = mesh.skeleton.bones.indexOf(head); if (hi < 0 || !skin) return;
  const m = new T.MeshStandardMaterial({ color: HAIRS[CFG.hair] ?? HAIRS.black, roughness: .62, vertexColors: true, side: T.DoubleSide, name: 'strand' });
  patch(m, { key: 'hstrand', wet: false, u: { ...sw.u, ...U0() }, v: s => sw.v(vertex('scalp')(s)), f: s => sw.f(fragment('scalp')(s)) });
  const q = new T.SkinnedMesh(hairGeo(T, skin.geometry, hi, CFG), m); q.name = 'strands'; q.frustumCulled = false; q.layers.mask = mesh.layers.mask; mesh.add(q); q.bind(mesh.skeleton, mesh.bindMatrix);
  mesh.geometry.setDrawRange(0, 0); mesh.castShadow = false;
}

/** رموش وحواجب ولحية لهذا الوجه، ومعها توجيه النظرة نحو الكاميرا */
export function lashes(face, skin, head, sw, covered) {
  const hi = face.skeleton.bones.indexOf(head); if (hi < 0) return;
  const m = new T.MeshLambertMaterial({ color: HAIRS[CFG.hair] ?? HAIRS.black, side: T.DoubleSide, name: 'lash' });
  patch(m, { key: 'hlash_' + face.material.userData.k, wet: false, u: { ...sw.u, ...U0() }, v: s => sw.v(vertex('hair')(s)), f: sw.f });
  const add = (geo, src, name) => { const q = new T.SkinnedMesh(geo, m); q.name = name; q.frustumCulled = false; q.layers.mask = face.layers.mask; face.add(q); q.bind(src.skeleton, src.bindMatrix); return q; };
  const q = add(lashGeo(T, hi, CFG), face, 'lash');
  if (skin && CFG.style !== 'none') add(beardGeo(T, skin.geometry, CFG), skin, 'beard');
  // بطاقات اللحية والحواجب القديمة لا تُرسم ولا تلقي ظلًا: تبقى العينان فقط
  const G0 = face.geometry, uv = G0.attributes.uv, eye = []; for (let i = 0, I = G0.index.array; i < I.length; i += 3) if ([0, 1, 2].every(j => uv.getX(I[i + j]) < .5 && uv.getY(I[i + j]) < .5)) eye.push(I[i], I[i + 1], I[i + 2]); G0.setIndex(eye);
  const M = new T.Matrix4(), BI = face.bindMatrix.clone().invert(), p = v(), clamp = (x, m) => Math.max(-m, Math.min(m, x));
  q.onBeforeRender = (r, sc, cam) => {
    U.uShade.value = covered() ? CFG.hwShade : 0; // ظل الغترة على العين فقط وهي على الراس
    p.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(M.multiplyMatrices(head.matrixWorld, face.skeleton.boneInverses[hi]).invert()).applyMatrix4(BI);
    p.y -= 1.741; p.z -= .14;
    const yaw = Math.atan2(p.x, p.z), pit = Math.atan2(p.y, Math.hypot(p.x, p.z)), t = performance.now() / 1000;
    const see = Math.abs(yaw) < .9 && p.length() < 6 ? 1 : 0, j = Math.floor(t / 1.6), h = n => (Math.sin(n * 91.7) * 4375.5 % 1);
    U.uGaze.value.set(clamp(yaw * .075, .032) * see + h(j) * .010, -(clamp(pit * .06, .016) * see + h(j + 13) * .005));
  };
}
