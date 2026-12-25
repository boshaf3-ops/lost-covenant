// مهام حيّة داخل القصة: إنقاذ، وعمل، وسباق مع الوقت
import { T, G, v, clamp, lerp, smooth, damp, std } from './core.js';
import { S, save } from './save.js'; import { PROPS } from './quest.js';
import { beat } from './mini.js'; import { coins } from './shop.js'; import { work } from './grow.js';
import { JOB, CALL, CT, spot, clock, multi, follow, lift, grip, blaze, hadith } from './life.js';
const R = Math.random, rr = (a, b) => a + R() * (b - a), W4 = 14; let mk = 0;
Object.assign(PROPS, {
  ihr: b => { b.box(0, 0, 0, .78, .38, .46, { lay: 10, tint: '#6a4a30', r: .02 }); for (const s of [-1, 1]) b.box(s * .27, 0, 0, .05, .39, .47, { lay: 10, tint: '#4c3422' }); b.box(0, .38, 0, .54, .075, .36, { lay: 12, tint: '#efe9da', r: .034 }); b.box(.015, .455, .005, .50, .065, .33, { lay: 12, tint: '#fbf8f0', r: .03 }); },
  mallet: b => { b.tube([[0, -.30, 0], [0, .34, 0]], .016, 6, { lay: 10, tint: '#8a6440' }); b.box(0, .29, 0, .09, .10, .18, { lay: 10, tint: '#6a4a30', r: .012 }); },
  peg: b => b.tube([[0, -.06, 0], [.08, .34, 0]], .028, 6, { lay: W4, tint: '#6a4c33' }),
  cover: b => { b.box(0, 0, 0, .62, .10, .44, { lay: 12, tint: '#7d3f34', r: .04 }); b.box(0, .09, 0, .60, .08, .42, { lay: 12, tint: '#c7a878', r: .04 }); },
  tpost: b => { b.tube([[0, -.25, 0], [0, 1.22, 0]], .036, 7, { lay: W4, tint: '#5a4330' }); b.lathe(0, 1.18, 0, [[.03, 0], [.14, .09], [.16, .20], [.13, .20], [.10, .10], [0, .08]], 12, { lay: 16, tint: '#3a3632' }); }
});
/** مكافأة مهمة داخل القصة: دراهم وقيمة تُحفظ في الأرشيف */
export function paid(g, t, val, q, a = 3, b = 9) { const L = S.life ||= {}; L.val ||= {}; L.n ||= 0; g.title(q > .92 ? 'ممتاز!' : q > .58 ? 'أحسنت!' : 'تمت المهمة', `${t}  •  ${val}`, 3); g.snd.ui('win'); coins(g.M, Math.max(1, Math.round(lerp(a, b, clamp(q)))), t); work(g.M, t, t); L.val[val] = (L.val[val] || 0) + 1; L.n++; save(); return q; }
/** عمل أو نداء من أعمال المدينة، داخل القصة. c مواقع بديلة، s كلام بديل، w [شكل، اسم]، p شخص موجود */
export async function duty(g, k, o = {}) {
  const { M } = g, u = CALL[k], J = { ...(u || JOB[k]), ...o }, c = { ...(CT[M.reg] || {}), rate: .012, ...(o.c || {}) }, rid = g.rid; let q = .5;
  const run = async f => { try { q = await f(); } catch (x) { if (rid !== g.rid) throw x; console.error(x); g.errs.push(`مهمة ${k}: ${x && x.stack ? x.stack.slice(0, 380) : x}`); } M.ui.fight(null); g.tgt = null; g.run(true, .012); if (g.H.held) g.H.drop(); };
  if (u) {
    const a = J.at(c), [x, z] = spot(g, a[0], a[1], k === 'hariq' ? 3.4 : 1.2), e = { x, z }; J.set && J.set(g, c, e); g.snd.ui('obj'); g.snd.play('cheer', { v: .35, at: [x, 2, z], d0: 20 }); g.say(J.say, 'نداء');
    g.obj(`نداء: ${J.t}`, 'اركض إلى المكان!'); g.tgt = { x, y: g.y(x, z), z, r: 6, n: J.t, far: 1 }; if (g.auto) g.tele(x, z); await g.k(g.until(() => g.H.st === 'free' && g.dist(x, z) < 7.5)); g.tgt = null; await run(() => J.run(g, c, e));
  } else {
    let p = o.p; if (!p) { const a = c[k].p, [x, z] = spot(g, a[0], a[1], 1); p = g.npc(J.w[0], x, z, Math.atan2(g.H.p.x - x, g.H.p.z - z), J.w[1], { in: 1, clip: o.clip || 'Idle_FoldArms_Loop' }); }
    await g.talk(p, J.s, { t: o.go || `ساعد ${p.name}` }); await run(() => J.run(g, c, p)); await g.talk(p, [J.ty], { t: `ارجع إلى ${p.name}`, l: 'أنهيت العمل' });
  }
  paid(g, J.t, J.v, q, ...J.pay); if (J.hd) hadith(g, J.hd); await g.wait(1.4); return q;
}
/** سقط متاع شخص على الطريق: اجمعه قبل أن تدوسه الدواب */
export async function spill(g, p, o = {}) { const K = clock(g, o.sec || 60, o.lab || 'قبل أن يزدحم الطريق'), n = o.n || 6, L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * .7, d = rr(3, 6.2); L.push(g.freeAt(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, .5)); } await g.collect(L, { t: o.t || 'اجمع المتاع', m: o.m || 'bread', l: 'التقط' }); await g.talk(p, o.ty || ['لك الشكر يا بني! جزاك الله خيرًا.'], { t: `أعد المتاع إلى ${p.name}`, l: 'سلّمه المتاع' }); return paid(g, o.nm || 'جمع المتاع', o.v || 'توقير الكبير', .45 + .7 * K.stop()); }

/** ماء السيل: خطوط رغوة تجري مع التيار */
const foam = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#6b563e'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round'; for (let i = 0; i < 300; i++) { const a = R() * 256, b = R() * 256, l = 14 + R() * 60, w = .6 + R() * 2.2, k = (R() - .5) * 16, d = R() < .45; x.strokeStyle = d ? `rgba(48,36,24,${.10 + R() * .22})` : `rgba(214,198,170,${.06 + R() * R() * .55})`; x.lineWidth = d ? w * 2.4 : w; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { if (a + ox < -20 || a + ox > 276 || b + oy < -80 || b + oy > 336) continue; x.beginPath(); x.moveTo(a + ox, b + oy); x.quadraticCurveTo(a + ox + k, b + oy + l / 2, a + ox + k * .3, b + oy + l); x.stroke(); } } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(11, 10); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t; };
export const wet = fm => std({ map: fm, bumpMap: fm, bumpScale: 2.2, roughness: .36, transparent: true, opacity: .93 });
/** سيل حول الكعبة: الماء يرتفع مع الوقت، والبطل يقود العالقين إلى مكان مرتفع. L: [{k,x,z,n,s}] */
export async function flood(g, o) {
  const { M, W } = g, H = g.H, [sx, sz] = o.safe, geo = new T.PlaneGeometry(128, 160, 40, 52).rotateX(-Math.PI / 2).translate(0, 0, 14), P = geo.attributes.position, N = geo.attributes.normal, fm = foam(), m = new T.Mesh(geo, wet(fm));
  m.frustumCulled = false; m.receiveShadow = true; g.E.scene.add(m); g.P.push(m); let d = -.3, sv = 0, wt = 0; const n = o.L.length, Fl = [], lv = z => d - smooth(14, 72, z), K0 = { t: 1, tt: 1 }; let K = K0;
  const D = [['wood', -13, -30], ['basket', 15, -12], ['wood', 21, 6], ['jar', -17, 20], ['wood', 11, 40], ['basket', -12, 58]].map(([k, x, z], i) => ({ m: g.prop(k, x, -3, z, i), x, z, i }));
  const w = g.each(dt => {
    const t = G.uTime.value; fm.offset.y += dt * .16; d = damp(d, lerp(.04, .64, smooth(0, .95, 1 - K.t / K.tt)), .8, dt);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = x * .8 + t * 1.7, b = z * 1.1 - t * 3.6, c = (x + z) * .45 - t * 2.3; P.setY(i, lv(z) + .03 * Math.sin(a) + .035 * Math.sin(b) + .05 * Math.sin(c)); N.setXYZ(i, -(.036 * Math.cos(a) + .036 * Math.cos(c)), 1, -(.058 * Math.cos(b) + .036 * Math.cos(c))); } P.needsUpdate = N.needsUpdate = true;
    for (const e of D) { e.z += dt * 2.2; if (e.z > 86) e.z = -46; e.m.position.set(e.x + Math.sin(e.z * .15 + e.i) * 2, Math.max(lv(e.z) - .06, W.ground.y(e.x, e.z) - .02), e.z); e.m.rotation.set(Math.sin(t * 2 + e.i) * .16, e.i + t * .3, Math.cos(t * 1.7 + e.i) * .16); }
    const h = lv(H.p.z) - W.ground.y(H.p.x, H.p.z), wet = h > .1 && H.p.y < W.ground.y(H.p.x, H.p.z) + .4; H.slow = wet && !K.fin ? lerp(6.4, 4.2, clamp(h / .6)) : 0; wt -= dt; if (wet && H.sp > .8 && wt <= 0) { wt = H.sp > 4 ? .27 : .45; W.fx.splash(H.p.x, lv(H.p.z), H.p.z, .3 + H.sp * .05); g.snd.play('wade', { v: .5 }); }
  }); g.late(() => { w(); H.slow = 0; fm.dispose(); });
  if (o.pre) await o.pre(); K = clock(g, o.sec || 110, 'السيل يرتفع');
  const up = () => { g.obj('أنقذ العالقين قبل أن يرتفع السيل', `${sv} / ${n}${Fl.length ? `  •  معك الآن: ${Fl.length}. خذهم إلى المكان المرتفع` : ''}`); g.tgt = Fl.length ? { x: sx, y: g.y(sx, sz), z: sz, r: 5, n: 'مكان مرتفع', far: 1 } : null; }; up();
  const I = o.L.map(e => { const p = g.npc(e.k, e.x, e.z, 0, e.n, { clip: 'Crouch_Idle_Loop' }); p.nolook = 1; const i = g.add({ p, r: 2.7, hy: 1.7, label: 'أمسك بيدي!', mark: 'fl' + (mk++), nm: e.n, c: '#8fe9ff', f: () => { g.del(i); M.ui.mark(i.mark, null); p.base = 'Idle_Loop'; p.clip2 = null; g.say(e.s, e.n); Fl.push({ p, off: follow(g, p, 1.5 + Fl.length * 1.1, 5.6) }); g.snd.ui('snap', sv + Fl.length); up(); } }); return i; });
  const ck = g.each(() => { if (g.dist(sx, sz) > 7) return; for (const f of Fl.slice()) if (Math.hypot(f.p.x - sx, f.p.z - sz) < 12) { Fl.splice(Fl.indexOf(f), 1); f.off(); sv++; g.snd.ui('good'); f.p.base = 'Cheer_Loop'; g.F.go(f.p, [g.freeAt(sx + rr(-3.5, 3.5), sz + rr(-3.5, 3.5), .5)], { sp: 2.2 }).then(() => g.F.play(f.p, 'Cheer_Loop', .3, 1)).catch(() => { }); up(); } });
  if (g.auto) for (const i of I) { i.f(); g.tele(sx, sz); for (const f of Fl) { f.p.x = sx; f.p.z = sz; } await g.wait(.05); } await g.k(g.until(() => sv >= n)); ck(); g.tgt = null; K.fin = 1; H.slow = 0; return paid(g, 'إنقاذ العالقين في السيل', 'النجدة', .45 + .8 * K.stop(), 6, 14);
}

/** رفع الحجر في الرداء: كل قبيلة تمسك بطرف. m ستة رجال حول المكان */
export async function cloth(g, m, x, z) {
  const { M, F } = g, H = g.H, y = g.y(x, z), geo = new T.PlaneGeometry(2.9, 2.9, 16, 16).rotateX(-Math.PI / 2), P = geo.attributes.position, c = new T.Mesh(geo, std({ color: '#d8ccb2', roughness: .95, side: T.DoubleSide })); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; g.E.scene.add(c); g.P.push(c);
  const st = g.prop(b => b.rock(0, 0, 0, .21, 5, { lay: 3, tint: '#14100d', n: 9 }), x, y + .2, z); let h = .05, tg = .05, t = 0;
  const f = g.each(dt => { t += dt; h = damp(h, tg, 3.2, dt); const s = Math.min(.36, h * .9); for (let i = 0; i < P.count; i++) { const a = P.getX(i) / 1.45, b = P.getZ(i) / 1.45, r = Math.min(1, Math.hypot(a, b)); P.setY(i, h - s * (1 - r * r) + .012 * Math.sin(a * 9 + t * 2) * Math.cos(b * 8) * r); } P.needsUpdate = true; geo.computeVertexNormals(); st.position.y = y + h - s + .17; });
  for (const p of m) { p.fix = 1; p.nolook = 1; p.ry = Math.atan2(x - p.x, z - p.z); F.play(p, 'Walk_Carry_Loop', .4, 0); p.base = 'Walk_Carry_Loop'; } const hx = x + Math.cos(.52) * 2.05, hz = z + Math.sin(.52) * 2.05; await g.at(hx, hz, 'أمسك طرف الرداء', { t: 'ساعد الشيخ الكبير، وأمسك معه طرف الرداء', r: 1.8 });
  if (!g.auto) { await g.fade(1, .25); H.place(hx, hz, Math.atan2(x - hx, z - hz)); M.cam.snap(H); await g.fade(0, .3); } await beat(g, { t: 'ارفعوا معًا! اضغط مع القبائل', n: 5, l: 'ارفع', a: 'Interact', snd: 'rope', f: [x, z], sp: .95, e: n => { tg = .05 + n * .22; g.snd.play('cheer', { v: .22, max: .9 }); } });
  return { st, end: () => { tg = .05; g.rm(st); for (const p of m) { p.fix = 0; p.nolook = 0; p.base = 'Idle_Loop'; F.play(p, 'Cheer_Loop', .4, 1); } g.wait(1.4).then(() => { f(); g.rm(c); }).catch(() => { }); } };
}

/** مشعل مطفأ على الطريق: يرجع دالة الإشعال */
export const torch = (g, x, z) => { const [a, b] = g.freeAt(x, z, .4), y = g.y(a, b); g.prop('tpost', a, y, b); return { x: a, z: b, on: () => { blaze(g, a, b, .42, 1.22); g.snd.play('whoosh', { v: .6 }); g.W.fx.burst(a, y + 1.4, b, 12, [2.4, 1.1, .3], 1.3); } }; };

/** كل شخص يحتاج شيئًا مختلفًا: اسأله، ثم خذ من المخزن ما يناسبه. from:[{k,n,m,x,z}] to:[{k,w,nm,x,z,s,ty}] */
export async function needs(g, o) {
  const { M } = g, K = clock(g, o.sec || 120, o.lab || ''), n = o.to.length; let c = 0, bad = 0, bz = 0, have = null, dr = null;
  const up = () => g.obj(o.t, `${have ? `معك: ${have.n}` : 'اسأل، ثم خذ ما يناسب من المخزن'}  •  ${c} / ${n}`), put = () => { if (dr) dr(); dr = have = null; };
  const F = o.from.map(s => { const [x, z] = g.freeAt(s.x, s.z, .6); g.prop(s.m, x, null, z, R() * 6, s.sc || 1); const e = { s, x, z }; e.i = g.add({ x, z, r: 2, label: `خذ: ${s.n}`, mark: 'nd' + (mk++), nm: s.n, eq: 1, f: async () => { if (bz) return; bz = 1; put(); await g.act('pick', { x, z }); have = window.BOT ? (o.from.find(q => L.some(a => a.a && !a.d && a.t.k === q.k)) || s) : s; dr = lift(g, have.m, { s: .85, y: -.16 }); bz = 0; up(); } }); return e; });
  const L = o.to.map(t => { const p = t.p || g.npc(t.w, t.x, t.z, t.ry ?? 0, t.nm, { clip: t.clip || 'Sit_Ground' }), e = { t, p }; e.i = g.add({ p, r: 2.6, hy: 1.9, label: 'اسأله: ماذا تحتاج؟', mark: 'nd' + (mk++), nm: t.nm, eq: 1, f: async () => { if (bz || e.d) return; bz = 1; if (!e.a) { e.a = 1; e.i.label = 'أعطه ما يحتاج'; await g.conv(p, [t.s]); if (!have || have.k !== t.k) { bz = 0; return; } } if (!have) g.toast(`${t.nm}: ${t.s}`, '◈'); else if (have.k !== t.k) { bad++; g.snd.ui('bad'); g.toast(`ليس هذا ما يحتاجه ${t.nm}. ${t.s}`, '◈'); } else { e.d = 1; g.del(e.i); M.ui.mark(e.i.mark, null); put(); await g.act('table', p); c++; g.snd.ui('snap', c); if (t.e) t.e(p); await g.conv(p, [t.ty || 'جزاك الله خيرًا!']); } bz = 0; up(); } }); return e; }); up();
  if (g.auto) for (const e of L) { await F.find(q => q.s.k === e.t.k).i.f(); await e.i.f(); } await g.k(g.until(() => c >= n)); put(); for (const s of F) { g.del(s.i); M.ui.mark(s.i.mark, null); } return paid(g, o.nm || o.t, o.v || 'التعاون', clamp(.45 + .75 * K.stop() - bad * .08, 0, 1.1), ...(o.pay || [4, 11]));
}

/** صخور تتدحرج من الجبل على الطريق: P نقاط الطريق، والدوائر الحمراء أماكن السقوط */
export async function rocks(g, o) {
  const { M, W } = g, H = g.H, L = [], E = o.P[o.P.length - 1], Y = (x, z) => W.ground.y(x, z); let t = .8, hit = 0, stun = 0, B = o.P[0]; const rg = new T.RingGeometry(.86, 1, 40).rotateX(-Math.PI / 2);
  const mk1 = () => {
    const a = Math.atan2(B[0] - H.p.x, B[1] - H.p.z), ah = clamp(H.sp, 0, 6.5) * 1.75 + rr(-1.6, 1.6), x = H.p.x + Math.sin(a) * ah + rr(-1, 1), z = H.p.z + Math.cos(a) * ah + rr(-1, 1); let gx = Y(x + 3, z) - Y(x - 3, z), gz = Y(x, z + 3) - Y(x, z - 3), l = Math.hypot(gx, gz); if (l < .25) { gx = Math.cos(a); gz = -Math.sin(a); if (Y(x + gx * 12, z + gz * 12) < Y(x - gx * 12, z - gz * 12)) { gx = -gx; gz = -gz; } l = 1; } gx /= l; gz /= l;
    const r = rr(.62, 1.02), m = g.prop(b => b.rock(0, 0, 0, 1, Math.floor(R() * 90), { lay: 3, tint: '#8a7866', n: 9 }), x + gx * 17, Y(x + gx * 17, z + gz * 17) + r, z + gz * 17, 0, r), q = new T.Mesh(rg, new T.MeshBasicMaterial({ color: new T.Color(2.4, .5, .2), transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); q.position.set(x, Y(x, z) + .1, z); g.E.scene.add(q); g.P.push(q); L.push({ m, q, r, x, z, gx, gz, s: 17, v: 7.2, h: 0, vy: 0 }); g.snd.play('rock', { v: .8, at: [x + gx * 12, Y(x, z) + 5, z + gz * 12], d0: 12, rate: .75 });
  };
  const off = g.each(dt => {
    if (g.lock && !stun || M.holo.on || g.cin) return; t -= dt; stun = Math.max(0, stun - dt); if (t <= 0 && g.dist(E[0], E[1]) > 9) { t = rr(1.15, 1.9); mk1(); }
    for (const e of L.slice()) { e.v = Math.min(11, e.v + dt * 2.6); e.s -= e.v * dt; const px = e.x + e.gx * e.s, pz = e.z + e.gz * e.s, y = Y(px, pz) + e.r * .82; e.vy -= 20 * dt; e.h = Math.max(0, e.h + e.vy * dt); if (e.h <= 0 && e.vy < -1) { e.vy = R() < .5 ? rr(1.4, 3) : 0; W.fx.dust(px, y - e.r * .6, pz, .9); } e.m.position.set(px, y + e.h, pz); const ax = v(-e.gz, 0, e.gx); e.m.rotateOnWorldAxis(ax, e.v * dt / e.r); const k = clamp(e.s / 17); e.q.scale.setScalar(e.r * (1.35 + k * 1.6)); e.q.material.opacity = e.s > 0 ? .35 + .6 * (1 - k) : Math.max(0, .9 + e.s * .3);
      if (!stun && H.st === 'free' && Math.hypot(px - H.p.x, pz - H.p.z) < e.r + .42 && Math.abs(y + e.h - H.p.y - .9) < e.r + .9) { hit++; stun = 1.3; H.play('Hit_Chest', { fade: .06 }); const n = { x: H.p.x - e.gx * 1.3, z: H.p.z - e.gz * 1.3 }; W.phys.push(n, .35, H.p.y, 1.7, .5); H.place(n.x, n.z, H.ry); M.cam.shake(.6); M.vit(-.08, -.04); g.snd.play('fall', { v: .9 }); g.toast('انتبه! ابتعد عن الدوائر الحمراء', '◈'); }
      if (e.s < -15) { L.splice(L.indexOf(e), 1); g.rm(e.m); g.rm(e.q); e.q.material.dispose(); W.fx.dust(px, y, pz, 1.4); } }
  }); g.late(off); g.say(o.s || 'انتبه! صخور تتدحرج من الجبل! راقب الدوائر الحمراء، واعبر بسرعة.'); for (const q of o.P) { B = q; await g.go(q[0], q[1], { t: o.t || 'اعبر ممر الصخور', s: 'الدائرة الحمراء مكان سقوط الصخرة', r: q === E ? 5 : 7, far: 1 }); } off(); for (const e of L) { g.rm(e.m); g.rm(e.q); } return paid(g, o.nm || 'عبور ممر الصخور', 'الشجاعة', clamp(1 - hit * .22, .15, 1), 3, 8);
}

const tentP = c => b => { b.tube([[-2.7, 0, 0], [-2.7, 2.35, 0]], .05, 6, { lay: W4, tint: '#5a4330' }); b.tube([[2.7, 0, 0], [2.7, 2.35, 0]], .05, 6, { lay: W4, tint: '#5a4330' }); for (const s of [-1, 1]) b.cloth([-2.9, 2.35, 0], [2.9, 2.35, 0], [3.1, .1, 2.3 * s], [-3.1, .1, 2.3 * s], { lay: 12, tint: c, sag: .14, n: 8, m: 5 }); };
/** نصب الخيام: دق الأوتاد ثم رفع العمود. L: [{x,z,ry,c}] */
/** عائق مؤقت يزول مع المشهد: w نصف العرض، d نصف العمق (أو أسطوانة إذا لم يُذكر d) */
/** لبس الإحرام: ثياب على صندوق، تظلم الشاشة لحظة، ثم تدور اللقطة حول البطل */
async function robe(g, x, z, on, t, say) { const H = g.H, [X, Z] = spot(g, x, z, 2), b = g.prop('ihr', X, g.y(X, Z), Z, .4); await g.at(X, Z, t, { t, a: 'table', r: 2.4 }); g.lock++; await g.fade(1, .5); g.ihram(on); g.snd.play('rope', { v: .5 }); g.rm(b); if (!on) for (const p of g.F.L) if (p.herd === g.F.H.hajj) g.F.redress(p, p.o.k === 'ihramO' ? 'old' : ['man', 'worker', 'man', 'merchant'][p.id % 4]); await g.wait(.35); const a = H.ry, t0 = G.uTime.value; g.fade(0, .7); g.lock--; await g.cine([{ p: () => { const k = a + .95 - (G.uTime.value - t0) * .2; return v(H.p.x + Math.sin(k) * 3.1, H.p.y + 1.4, H.p.z + Math.cos(k) * 3.1); }, t: () => v(H.p.x, H.p.y + 1.02, H.p.z), d: 6, f: 42, cut: 1 }], { say }); }
export const ihramOn = (g, x, z, say) => robe(g, x, z, 1, 'البس ملابس الإحرام', say), ihramOff = (g, x, z, say) => robe(g, x, z, 0, 'البس ثيابك المعتادة', say);
export function solid(g, x, z, w, d, ry = 0, h = 2.3) { const P = g.W.phys, y = g.y(x, z), o = d ? P.box(x, z, w, d, ry, y - 1, y + h) : P.cyl(x, z, w, y - 1, y + h); g.late(() => P.del(o)); return o; }
export async function pitch(g, L, o = {}) {
  const K = clock(g, o.sec || 110, o.lab || 'قبل وصول الضيوف'); for (const e of L) { [e.x, e.z] = spot(g, e.x, e.z, 3.4); e.ry = e.ry || 0; e.y = g.y(e.x, e.z); e.m = g.prop(tentP(e.c || '#cbb891'), e.x, e.y, e.z, e.ry); e.m.scale.y = .05; e.m.castShadow = false; const s = Math.sin(e.ry), k = Math.cos(e.ry); e.pg = [[3.5, 2.5], [-3.5, 2.5], [3.5, -2.5], [-3.5, -2.5]].map(([a, b]) => { const x = e.x + a * k + b * s, z = e.z - a * s + b * k, m = g.prop('peg', x, null, z, e.ry); m.visible = false; return m; }); }
  await multi(g, L.map(e => ({ x: e.x + Math.sin(e.ry) * 3, z: e.z + Math.cos(e.ry) * 3, e })), { t: o.t || 'انصب الخيام', l: 'انصب الخيمة', r: 2.8, f: async ({ e }) => {
    const un = grip(g, 'mallet'); await beat(g, { t: 'دقّ الأوتاد الأربعة', n: 4, l: 'دقّ الوتد', a: 'Farm_Harvest', snd: 'hammer', f: [e.x, e.z], sp: 1.05, e: n => { e.pg[n - 1].visible = true; g.W.fx.dust(e.pg[n - 1].position.x, e.y + .1, e.pg[n - 1].position.z, .5); } }); un(); await g.act('fix', { x: e.x, z: e.z }); g.snd.play('flap', { v: .9 }); g.snd.play('rope', { v: .7 }); e.m.castShadow = true; await g.tw(1.1, k => { e.m.scale.y = .05 + .95 * (k < .8 ? smooth(0, .8, k) * 1.06 : lerp(1.06, 1, (k - .8) / .2)); }); g.W.fx.dust(e.x, e.y + .2, e.z, 1.6); solid(g, e.x, e.z, 2.8, 1.5, e.ry); } });
  return paid(g, o.nm || 'نصب الخيام', o.v || 'إكرام الضيف', .45 + .75 * K.stop(), 5, 12);
}

/** سباق إلى مكان: P الطريق، L المتسابقون [{k,x,z,n}] */
export async function race(g, o) {
  const E = o.P[o.P.length - 1]; let ar = 0; for (const [i, e] of o.L.entries()) { const p = e.p || g.npc(e.k, e.x, e.z, 0, e.n || ''); p.q = 0; p.nolook = 1; g.wait(.5 + i * .3).then(() => g.F.go(p, o.P.map(([x, z], j) => [x + (i % 3 - 1) * 1.1 + (j === o.P.length - 1 ? (i % 2 ? 2.6 : -2.6) : 0), z + (i % 2) * 1.2]), { sp: (o.sp || 5) - i * .16 })).then(() => { ar++; p.q = 1; p.nolook = 0; }).catch(() => { }); }
  g.snd.ui('obj'); for (const [j, [x, z]] of o.P.entries()) await g.go(x, z, { t: o.t, s: o.s || `اركض! (${g.M.ui.kn('run')})`, r: j < o.P.length - 1 ? 7 : 4.5, far: 1 }); const q = g.auto ? 1 : ar === 0 ? 1 : ar < 3 ? .7 : .4; g.toast(ar ? 'وصلت معهم!' : 'وصلت أول واحد!', '✓'); return paid(g, o.nm || 'سباق', o.v || 'النشاط', q, 3, 8);
}

/** تحميل جمل بارك: الأحمال متفرقة حوله، وكل حمل يُربط على جانبه. L: [{x,z,ry,from:[[x,z]…]}] */
export async function load(g, L, o = {}) {
  const K = clock(g, o.sec || 90, o.lab || ''), Q = []; for (const [i, e] of L.entries()) { [e.x, e.z] = spot(g, e.x, e.z, 2.6); const y = g.y(e.x, e.z), ry = e.ry || 0, s = Math.sin(ry), k = Math.cos(ry), b = g.F.beast('camel', { x: e.x, z: e.z, ry, clip: 'Sit_Loop', m: i % 2 ? 31 : 27 }); if (b) b.fix = 1; for (const [j, f] of e.from.entries()) { const a = j % 2 ? -1 : 1, c = (j >> 1) * -.62 + .1, m = o.m || ['sack', 'skin', 'basket'][j % 3], [fx, fz] = g.freeAt(f[0], f[1], .5); Q.push({ x: fx, z: fz, m, g: g.prop(m, fx, null, fz, j * 2), to: [e.x + k * a * 1.45 + s * c, e.z - s * a * 1.45 + k * c], at: [e.x + k * a * .56 + s * c, y + .92, e.z - s * a * .56 + k * c], ry }); } }
  let c = 0; const n = Q.length, up = t => g.obj(o.t || 'حمّل الأحمال على الجمال', `${t || 'احمل حملًا'}  •  ${c} / ${n}`); let have = null; up();
  await new Promise((res, rej) => { const step = async () => { while (c < n) { const I = Q.filter(q => !q.d); let pk1 = null; const it = I.map(q => g.add({ x: q.x, z: q.z, r: 2, label: 'احمل', mark: 'ld' + (mk++), c: '#8fe9ff', f: () => { pk1 = q; } })); if (g.auto) { g.tele(I[0].x, I[0].z); pk1 = I[0]; } await g.k(g.until(() => pk1)); for (const i of it) { g.del(i); g.M.ui.mark(i.mark, null); } have = pk1; have.d = 1; await g.act('pick', have); g.rm(have.g); const dr = lift(g, have.m, { s: .9 }); up('اربطه على الجمل'); await g.k(g.use({ x: have.to[0], z: have.to[1], label: 'اربط الحمل', r: 2.2 })); dr(); await g.act('fix', { x: have.at[0], z: have.at[2] }); g.snd.play('rope', { v: .8 }); g.prop(have.m, have.at[0], have.at[1], have.at[2], have.ry, .95); c++; g.snd.ui('snap', c); up(); } }; step().then(res, rej); });
  return paid(g, o.nm || 'تحميل القافلة', o.v || 'التعاون', .45 + .75 * K.stop(), 4, 11);
}

/** حظيرة من أغصان: سور دائري فيه فتحة جهة a (زاوية) */
export function kraal(g, x, z, r = 5.6, a = -Math.PI / 2, gap = .42) {
  const { W } = g, y0 = g.y(x, z), n = 26, P = []; for (let i = 0; i <= n; i++) { const t = a + gap + (Math.PI * 2 - gap * 2) * i / n, px = Math.sin(t) * r, pz = Math.cos(t) * r; P.push([px, W.ground.y(x + px, z + pz) - y0, pz]); if (i % 2 === 0) solid(g, x + px, z + pz, .45, 0, 0, 1.5); }
  g.prop(b => { for (const [i, [px, py, pz]] of P.entries()) { const h = 1.15 + ((i * 7) % 5) * .07, e = ((i * 13) % 7 - 3) * .025; b.tube([[px, py - .25, pz], [px + e, py + h, pz - e]], .055 + ((i * 3) % 4) * .006, 5, { lay: 14, tint: '#5d4632' }); } for (const h of [.42, .78, 1.08]) for (let i = 0; i < n; i++) { const p = P[i], q = P[i + 1], w = ((i * 5 + h * 10) % 3 - 1) * .035; b.tube([[p[0], p[1] + h + w, p[2]], [(p[0] + q[0]) / 2 * 1.012, (p[1] + q[1]) / 2 + h - w, (p[2] + q[2]) / 2 * 1.012], [q[0], q[1] + h + w, q[2]]], .034, 4, { lay: 14, tint: '#7a5f42' }); } }, x, y0, z); g.prop('hay', x + Math.sin(a + Math.PI) * r * .55, null, z + Math.cos(a + Math.PI) * r * .55, 1);
}
