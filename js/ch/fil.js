// مقدمة الرحلة: «عام الفيل». ساري على قمة جبل لا يعرف أين هو، ثم يرى الكعبة وجيش أبرهة، ويشاهد كيف حمى الله بيته، ثم يبدأ الفصل الأول.
// الكلام كله كتابة بلا صوت (VO = 0). جمله مرتبة في _tools/vo/later.json، فإذا سُجّلت يصير VO = undefined
import { T, G, C, v, clamp, lerp, smooth, damp, angd, rng, Q } from '../core.js';
import { S, save } from '../save.js'; import { icon, COL } from '../holo.js'; import { tag } from '../join.js';
import { AT, WL, way, wayAt, STOP } from '../reg/fil.js'; import { Mahmud } from '../eleph.js';
const VO = 0, D = 'راصد', ME = 'ساري', PI = Math.PI, W0 = -PI / 2, hyp = Math.hypot;
export const TX = {
  // القمة
  t1: [ME, 'أين نحن الآن يا راصد؟'], t2: [D, 'أبحث… انتظر لحظة.'], t3: [D, 'لا أعلم! التاريخ عندي *مشوَّش*.'], t4: [ME, 'لا أرى إلا الجبل والضباب.'], t5: [D, 'تحرّك، واستكشف المنطقة من حولك. كل أثر نجده يقوّي الإشارة.'],
  // الاستكشاف
  h1: [D, 'نحن على قمة جبل. امشِ مع الطريق بين الصخور.'], f1: [ME, 'حجارة مرصوصة بعضها فوق بعض!'], f2: [D, 'هذا رُجم، يبنيه الناس ليعرفوا الطريق. إذن يمرّ من هنا ناس.'], f3: [ME, 'الرماد ما زال دافئًا!'], f4: [D, 'كان هنا ناس قبل قليل… فأين ذهبوا؟'], f5: [ME, 'سلة ونعلان وتمر متناثر. سقطت من شخص مستعجل!'], f6: [D, 'كأن الناس يهربون من شيء…'], n1: [ME, 'ما هذا الصوت؟!'], n2: [D, 'لا أعرفه! الإشارة أقوى من جهة الوادي.'], e1: [D, 'هنا حافة الجبل. اقترب وانظر.'],
  // الحافة
  e2: [ME, 'الكعبة! نحن في *مكة*!'], e3: [D, 'نعم… لكن البيوت حولها قليلة. هذا زمن قديم.'], e4: [ME, 'وما ذاك على اليسار؟!'], e5: [ME, 'فيل ضخم… وجيش كبير لا أرى آخره!'], e6: [D, 'يا ساري، الآن وصلتني المعلومات، وعرفت في أي عام نحن!'], e7: [ME, 'وأنا أيضًا عرفت. نحن في *عام الفيل*!'], e8: [D, 'نعم. هذا جيش *أبرهة*، جاء من اليمن ليهدم الكعبة.'], e9: [D, 'تعال ننزل قليلًا، وننظر.'],
  // أهل مكة على الجبل
  p1: [D, 'هؤلاء أهل مكة. تركوا بيوتهم، وصعدوا الجبل خوفًا من الجيش.'],
  a1: ['رجل خائف', 'سوف يهدمون الكعبة! ونحن لا نقدر على هذا الجيش.'], a2: [ME, 'ألا يستطيع أحد أن يردّهم؟'], a3: ['رجل خائف', 'لم ترَ العرب جيشًا مثله، ولا فيلًا مثل فيلهم. ليس لنا إلا الله.'],
  b1: ['أم ومعها أولادها', 'تركنا بيتنا، وحملنا الأولاد، وصعدنا.'], b2: ['طفل', 'أمي، هل سيصل الفيل إلى بيتنا؟'], b3: ['أم ومعها أولادها', 'لا تخف يا صغيري. ادعُ الله أن يحفظ الكعبة.'],
  c1: ['شيخ يدعو', 'يا ربّ، احفظ بيتك الحرام! يا ربّ، ردّ عنه هذا الجيش!'], c2: ['شيخ يدعو', 'ادعُ معنا يا بني.'], c3: [ME, 'اللهم احفظ بيتك.'],
  d1: ['شاب من قريش', 'أتعرف لماذا جاء أبرهة؟'], d2: ['شاب من قريش', 'بنى بناءً عظيمًا في اليمن، وأراد أن يترك الناس الكعبة ويذهبوا إليه.'], d3: ['شاب من قريش', 'فلما بقي الناس يعظّمون الكعبة، غضب وجاء ليهدمها.'],
  r1: ['رجل من قريش', 'هل سمعت ما جرى بين *عبد المطلب* وأبرهة؟'], r2: ['رجل من قريش', 'أخذ جيش أبرهة مئتي بعير لعبد المطلب، فذهب إليه يطلبها.'], r3: ['رجل من قريش', 'فقال أبرهة: جئتُ لأهدم الكعبة، وأنت تسألني عن الإبل؟!'], r4: ['رجل من قريش', 'فقال عبد المطلب: *أنا ربُّ الإبل، وللبيت ربٌّ سيحميه*.'], r5: [ME, 'ما أعظمها من كلمة!'],
  k1: ['أهل مكة', 'أسرعوا! اصعدوا!'], k2: ['أهل مكة', 'يا ربّ، احفظ بيتك!'], k3: ['أهل مكة', 'أمسك يدي يا بني.'], k4: ['أهل مكة', 'الجيش قريب! إلى أعلى الجبل!'],
  // الجيش يتحرك
  m1: [D, 'هنا سفح الجبل، ومنه نرى الوادي كله.'], m2: [D, 'انظر! الجيش يتحرك.'], m3: [D, 'الآن بدأت اللحظة التي سيهجم فيها أبرهة على الكعبة. دعنا نشاهد.'], m4: [ME, 'توقّف الفيل! لماذا توقّف؟'], m5: [D, 'هذا الفيل اسمه *محمود*.'], m6: [D, 'يضربونه ليمشي، لكنه لا يتحرك الآن… ولن يتحرك.'],
  // الجهات
  g1: [D, 'يوجّهونه إلى اليمين… فيمشي.'], g2: [D, 'وإلى اليسار… فيمشي.'], g3: [D, 'وإلى الخلف… فيهرول!'], g4: [D, 'ثم يوجّهونه إلى الكعبة… فيبرُك على الأرض!'], g5: [D, 'يحاولون أن يوجّهوه إلى الكعبة، ولا يستطيعون… ولن يستطيعوا.'], g6: [ME, 'سبحان الله!'],
  // الطيور
  i1: [D, 'ساري! انظر إلى اليمين!'], i2: [D, 'انظر… طيور كثيرة! جماعات وراء جماعات.'], i3: [ME, 'إنها تتجه إلى الجيش!'], i4: [D, 'ومعها حجارة ترميهم بها… حجارة من *سجّيل*!'],
  // النهاية
  x1: [ME, 'الجيش يهرب!'], x2: [D, 'انتهى جيش أبرهة، ولم تُمسّ الكعبة.'], x3: ['أهل مكة', 'الحمد لله! حمى الله بيته!'], x4: [D, 'في هذا اليوم حمى الله الكعبة، وحفظ بيته.'], x5: [D, 'ولأن أبرهة جاء بالفيل ليهدمها، سُمّي هذا العام *عام الفيل*.'],
  // النور
  l1: [ME, 'انظر يا راصد… النور على الكعبة!'], l2: [D, 'وفي هذا العام نفسه، وُلد النبي *محمد ﷺ* هنا، في مكة.'], l3: [ME, 'صلى الله عليه وسلم.'], z1: [ME, 'ما الذي يحدث يا راصد؟!'], z2: [D, 'لا أعلم! لكن يبدو أننا ننتقل إلى زمن آخر…'],
  // أول الفصل الأول
  w1: [D, 'هدأ التشويش. نحن الآن في *عام الفيل* نفسه، نحو سنة ٥٧١ للميلاد، بعد أن ردّ الله الجيش.'], w2: [D, 'لنتجوّل في مكة، ونسأل أهلها.']
};
/** جملة أو أكثر، واحدة بعد الأخرى */
const say = async (g, ...k) => { for (const q of k) await g.say(TX[q][1], TX[q][0], { v: VO }); };
const line = k => [...TX[k], VO], el = (c, h = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; document.body.append(e); return e; };
// ————————————————— أدوات المشهد —————————————————
/** لقطات متصلة بقفل واحد، وزر واحد يتخطاها كلها. run يبني اللقطات، وfin يثبّت النتيجة سواء اكتملت أو تُخطّيت */
async function film(g, run, fin) {
  const { M } = g; if (g.auto) { fin && fin(1); return; }
  let dead = 0; const k = p => new Promise((o, j) => p.then(x => { if (!dead && !g.csk) o(x); }, e => { if (!dead) j(e); }));
  const fx = q => typeof q === 'function' ? u => { const a = q(u); return Array.isArray(a) ? v(a[0], a[1], a[2]) : a; } : q; const f = { shot: (L, o) => k(M.cam.cine([].concat(L).map(a => ({ ...a, p: fx(a.p), t: fx(a.t) })), { cut: 1, keep: 1, ...o })), say: (...q) => k((async () => { for (const x of q) { if (dead || g.csk) return; await say(g, x); } })()), wait: s => k(g.wait(s)), to: p => k(p) };
  g.lock++; M.inp.want = false; document.body.classList.add('bars'); M.ui.show(false); g.cin = 1; g.csk = 0; M.ui.skip(1); M.cam.zm = 0;
  await g.k(new Promise((o, j) => { const off = g.each(() => { if (g.csk) { off(); o(); } }); run(f).then(() => { off(); o(); }, e => { off(); j(e); }); }));
  const sk = g.csk; dead = 1; if (sk) { M.cap.hide(); g.skp = 1; await g.fade(1, .2); } g.press = null; M.cam.cn = null; M.cam.free(); M.cam.hard = 1; fin && fin(sk); if (sk) g.fade(0, .4);
  g.cin = 0; g.csk = 0; M.ui.skip(0); document.body.classList.remove('bars'); M.ui.show(true); g.lock--; M.inp.want = true;
}
/** لوحة «إشارة التاريخ»: أرقام مشوّشة تتضح كلما وجد ساري أثرًا */
class Sig {
  constructor(g) { this.g = g; this.e = el('sig', '<small>إشارة التاريخ</small><b></b><i><u></u></i>'); this.b = this.e.querySelector('b'); this.u = this.e.querySelector('u'); this.k = this.v = this.t = 0; g.each(dt => this.tick(dt)); g.late(() => this.e.remove()); setTimeout(() => this.e.classList.add('in'), 60); }
  set(k) { this.k = k; this.g.snd.ui('scan'); }
  tick(dt) { if (this.ok) return; this.v = damp(this.v, this.k, 2.4, dt); this.u.style.transform = `scaleX(${this.v.toFixed(3)})`; if ((this.t -= dt) > 0) return; this.t = .06 + Math.random() * .09; const q = '٠١٢٣٤٥٦٧٨٩؟؟#×'; let s = ''; for (let i = 0; i < 4; i++) s += q[Math.random() * q.length | 0]; this.b.textContent = s; this.b.style.opacity = .55 + Math.random() * .45; }
  done() { this.ok = 1; this.b.textContent = 'عام الفيل'; this.b.style.opacity = 1; this.u.style.transform = 'scaleX(1)'; this.e.classList.add('ok'); this.g.snd.ui('unlock'); }
  off() { this.e.classList.remove('in'); }
}
/** «عدسة راصد»: زر التصويب يقرّب النظر، ولا سلاح في هذا المكان */
class Lens {
  constructor(g) { const { M } = g; this.g = g; this.k = 0; this.e = el('lens', '<i></i>'); M.lens = 1; document.body.classList.add('lns'); g.each(dt => this.tick(dt)); g.late(() => { M.lens = 0; document.body.classList.remove('lns'); M.inp.aims(0, 0); M.cam.zm = 0; M.cam.near = 1; this.e.remove(); }); }
  tick(dt) { const { M } = this.g, on = !this.g.cin && !this.g.lock && M.inp.aim; if (on && !this.on) this.g.snd.ui('hover'); this.on = on; this.k = this.g.cin ? 0 : damp(this.k, on ? 1 : 0, 8, dt); if (this.k < .004) this.k = 0; M.cam.zm = this.k * 1.3; M.cam.near = lerp(1, .05, smooth(0, .55, this.k)); this.e.style.opacity = this.k.toFixed(2); }
}
const keyLens = M => M.ui.md === 'touch' ? 'زر التصويب: <b>عدسة راصد</b> تقرّب البعيد' : `${M.ui.key('aim')} عدسة راصد: تقرّب البعيد`;
/** ينتظر حتى ينظر اللاعب نحو هدف، ولو لم ينظر يكمل المشهد بعد max ثانية */
async function watch(g, P, { t, s, n, sec = 1.6, max = 20, cone = .5 } = {}) {
  if (g.auto) return; const { M } = g, a = v(), b = v(); g.obj(t, s); let k = 0, e = 0; await g.k(g.until(dt => { e += dt; const c = M.E.cam, q = P(); a.set(...q).sub(c.position).normalize(); c.getWorldDirection(b); const r = Math.acos(clamp(a.dot(b), -1, 1)), ok = r < c.fov * PI / 180 * cone; k = clamp(k + (ok ? dt * (M.cam.zm > .5 ? 1.6 : .6) : -dt * .4), 0, sec); M.ui.mark('see', v(...q), c, n, '#ffd47a'); return k >= sec || e > max; })); M.ui.mark('see', null);
}
/** سهم هولوجرام على الأرض: الجهة التي يوجّهون إليها الفيل */
class Arrow {
  constructor(g) { const h = new T.Shape([[-.55, 0], [-.55, 3.1], [-1.5, 3.1], [0, 5.4], [1.5, 3.1], [.55, 3.1], [.55, 0]].map(p => new T.Vector2(...p))), q = new T.ShapeGeometry(h).rotateX(-PI / 2).rotateY(PI); this.g = g; this.a = 0; this.ta = 0; this.m = new T.Mesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: G.uTime, uA: { value: 0 }, uC: { value: new C(.3, 1.5, 2) } }, vertexShader: 'varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float z;uniform float uTime,uA;uniform vec3 uC;void main(){float s=.45+.55*smoothstep(.35,.0,abs(fract(z*.42-uTime*.9)-.5));gl_FragColor=vec4(uC*s*uA*smoothstep(-.2,1.4,z),1.);}' })); this.m.renderOrder = 30; this.m.visible = false; g.E.scene.add(this.m); g.each(dt => { const u = this.m.material.uniforms.uA; u.value = damp(u.value, this.ta, 6, dt); this.m.visible = u.value > .01; }); g.late(() => { g.E.scene.remove(this.m); q.dispose(); this.m.material.dispose(); }); }
  /** من موضع الفيل باتجاه ry */
  show(x, z, ry, t, ok = 1) { const g = this.g, X = x + Math.sin(ry) * 5.4, Z = z + Math.cos(ry) * 5.4; this.m.position.set(X, g.W.ground.y(X, Z) + .35, Z); this.m.rotation.y = ry; this.m.scale.setScalar(1.15); this.m.material.uniforms.uC.value.set(...(ok ? [.3, 1.5, 2] : [2, 1.2, .3])); this.ta = .8; if (this.un) this.un(); this.un = tag(g, t, X + Math.sin(ry) * 3, Z + Math.cos(ry) * 3, { s: 9, h: 3.6, c: ok ? '#8fe9ff' : '#ffd47a' }); g.snd.ui('tick'); }
  hide() { this.ta = 0; if (this.un) { this.un(); this.un = null; } }
}
/** سورة الفيل برسم المصحف: آية آية من اليمين إلى اليسار */
class Sura {
  constructor(g) { this.g = g; this.e = el('sura', '<small>سورة الفيل</small><div class="bs"></div><div class="ay"></div><em></em>'); this.a = this.e.querySelector('.ay'); this.h = this.e.querySelector('em'); g.late(() => this.e.remove()); }
  async pic(i, par) { const im = await this.g.M.img(`a_fil${i}.webp`), e = document.createElement('i'), u = `url("${im.src}")`; e.style.cssText = `aspect-ratio:${im.naturalWidth}/${im.naturalHeight};-webkit-mask-image:${u};mask-image:${u}`; par.append(e); void e.offsetWidth; e.classList.add('in'); return e; }
  async open() { this.e.classList.add('in'); await this.pic(0, this.e.querySelector('.bs')); for (let i = 1; i < 6; i++) this.g.M.img(`a_fil${i}.webp`); }
  async ayah(i) { for (const o of [...this.a.children]) { o.classList.add('out'); setTimeout(() => o.remove(), 700); } await this.pic(i, this.a); }
  hint(t) { this.h.innerHTML = t || ''; this.h.classList.toggle('in', !!t); }
  close() { this.e.classList.remove('in'); }
}
// ————————————————— أهل مكة يصعدون الجبل —————————————————
const KIN = [['man'], ['woman', 'boy'], ['old'], ['carry'], ['wbasket', 'girl'], ['man', 'man'], ['traveller'], ['woman', 'girl', 'boy'], ['sack'], ['old', 'boy'], ['shepherd'], ['wjar'], ['man', 'boy'], ['woman']];
class Crowd {
  constructor(g, n) { this.g = g; this.U = []; this.r = rng(23); this.i = 0; const a = 150, b = WL - 4; for (let i = 0; i < n; i++) this.add(lerp(a, b, (i + .5) / n) + this.r.r(-3, 3)); this.off = g.each(dt => this.tick(dt)); }
  add(s) { const { g, r } = this, K = KIN[this.i++ % KIN.length], sp = /old/.test(K[0]) ? .95 : /^w/.test(K[0]) ? 1.15 : K[0] === 'carry' || K[0] === 'sack' ? 1.1 : r.r(1.25, 1.6), o = r.r(-1.3, 1.3); K.forEach((k, j) => { const q = s + j * .55 + (j ? r.r(-.2, .3) : 0), oo = o + (j ? (o > 0 ? -1 : 1) * (.55 + j * .25) : 0), [x, z, a] = wayAt(q, oo), p = g.F.add({ k, x, z, ry: a + PI, clip: 'Walk_Loop' }); if (!p) return; p.grp = this; p.q = 1; this.U.push({ p, s: q, o: oo, o0: oo, v: sp, sp, w: 0 }); }); }
  tick(dt) {
    const { g } = this, H = g.H, F = g.F, h = way(H.p.x, H.p.z), W = g.W; for (const u of this.U) {
      const p = u.p, dx = H.p.x - p.x, dz = H.p.z - p.z, d = hyp(dx, dz), near = d < 2.4 && Math.abs(H.p.y - p.y) < 1.6; let v0 = u.v;
      // يفسح الطريق لساري
      if (near) { const ho = h[0] * h[5], sd = Math.sign(u.o - ho || .5); u.o = clamp(u.o + sd * dt * 1.5, -2, 2); if (d < 1.15) v0 *= .35; } else u.o = damp(u.o, u.o0, .4, dt);
      if (u.gz && !u.look && d > 5.6) { u.look = 1e9; u.face = Math.atan2(u.gz[0] - p.x, u.gz[1] - p.z); } if (u.look > 0) { u.look -= dt; v0 = 0; } u.sp = damp(u.sp, v0, 3, dt); u.s -= u.sp * dt; if (u.s < 86 && (d > 24 || u.s < 6)) { if (hyp(H.p.x - 22, H.p.z + 48) < 30) { u.s = Math.max(u.s, 5); u.sp = 0; } else { u.s = WL - 1 - this.r() * 6; const [x, z] = wayAt(u.s, u.o); p.x = x; p.z = z; } }
      const [x, z, a] = wayAt(u.s, u.o), k = Math.min(1, dt * 3.5); p.x += (x - p.x) * k; p.z += (z - p.z) * k; if (d < .5 && d > .01 && near) { p.x -= dx / d * (.5 - d); p.z -= dz / d * (.5 - d); } p.y = W.ground.y(p.x, p.z); const f = u.sp < .12 && u.face != null ? u.face : a + PI; p.ry += angd(p.ry, f) * Math.min(1, dt * 4); p.ln = damp(p.ln || 0, u.sp > .3 ? .07 : 0, 3, dt);
      if (u.sp > .15) { const [c, q] = p.herd.foot(p, Math.max(.5, u.sp)), cc = p.base === 'Walk_Carry_Loop' ? 'Walk_Carry_Loop' : c; if (p.clip !== cc) F.play(p, cc, .3, q); else p.sp = q; } else { const c = this.joy ? 'Cheer_Loop' : u.du ? 'Dua_Loop' : 'Idle_Loop'; if (p.clip !== c) F.play(p, c, .4, 1); }
    }
  }
  /** من يمر قرب ساري يقول كلمة */
  bark(L) { const { g } = this; let i = 0, t = 3; const off = g.each(dt => { if ((t -= dt) > 0 || i >= L.length || g.M.cap.p || g.con || g.lock || g.busy2) return; if (this.U.some(u => hyp(u.p.x - g.H.p.x, u.p.z - g.H.p.z) < 3.4)) { t = 9; say(g, L[i++]); } }); return off; }
  /** يقف بعضهم ينظرون إلى الوادي */
  gaze(x, z, n = .4) { for (const u of this.U) if (this.r() < n) { u.gz = [x, z]; u.du = this.r() < .5 && /^(man|merchant|worker|traveller)$/.test(u.p.o.k) && u.p.herd.clip.Dua_Loop; } }
  /** يجتمعون على الحافة العريضة مهللين (يُستدعى عند قطع اللقطة فقط) */
  rally(s0, n, x, z) { const r = rng(5); let i = 0; for (const u of this.U) { if (i >= n) break; u.s = s0 + (i % 5) * 1.75 + r.r(-.4, .4); u.o = u.o0 = -3.6 + Math.floor(i / 5) * 2.3 + (i % 2) * .7 + r.r(-.3, .3); i++; const [a, b] = wayAt(u.s, u.o), p = u.p; p.x = a; p.z = b; p.y = this.g.W.ground.y(a, b); u.sp = u.v0 = 0; u.gz = null; u.look = 1e9; p.ry = u.face = Math.atan2(x - a, z - b) + r.r(-.35, .35); this.g.F.play(p, 'Cheer_Loop', 0, r.r(.85, 1.15)); } }
}
/** رجل أو امرأة يقف على الطريق، يكلّمه اللاعب إن أراد */
function chat(g, X, k, s, o, name, L, opt = {}) {
  const [x, z, a] = wayAt(s, o), p = g.npc(k, x, z, opt.ry ?? a + PI, name, { clip: opt.clip, in: 1, ...(opt.m ? { m: opt.m } : {}) }); p.nm0 = name; (X.np = X.np || []).push(p); const q = icon('star', COL.go, { dt: 1 }); q.scale.setScalar(.34); g.E.scene.add(q); g.P.push(q); q.spin = 1; q.fol = p; q.hid = 1; X.nt++;
  const i = g.add({ p, label: 'تكلّم', r: 2.7, side: 1, f: async () => { g.del(i); g.rm(q); g.busy2 = 1; await g.conv(p, L.map(l => typeof l === 'string' ? line(l) : l)); g.busy2 = 0; X.n++; X.say0(); if (opt.e) opt.e(p); } }); X.it.push([i, q]); return p;
}
// ————————————————— المراحل —————————————————
const hi = () => Q.level > 1 ? 15 : Q.level ? 11 : 7;
const at = (g, x, z, h = 0) => [x, g.W.ground.y(x, z) + h, z];
/** أصوات المكان: ريح على الجبل، وهدير الجيش من بعيد */
function amb(g, { wind = .5, host = 0, swarm = 0, rout = 0 } = {}) { const s = g.snd; g.am = { wind, host, swarm, rout }; if (g.amo) return; g.amo = g.each(() => { const a = g.am, f = g.W.flock; s.loop('fw', 'wind', a.wind); s.loop('fh', 'host', a.host, [g.W.host ? 236 - g.W.host.mx : 236, 6, -18], { d0: 90, max: 1600, roll: .8 }); s.loop('fr', 'rout', a.rout, [250, 6, -18], { d0: 80, max: 1400, roll: .8 }); if (f && f.n) { const m = f.mid(); s.loop('fs', 'swarm', a.swarm, [m.x, m.y, m.z], { d0: 70, max: 1400, roll: .8 }); } else s.loop('fs', 'swarm', 0); }); g.late(() => { for (const k of ['fw', 'fh', 'fr', 'fs']) s.stop(k); g.amo = null; }); }
/** الحجارة: تسقط من الطيور على الجنود، فيقعون بلا دم */
function rain(g, X) {
  if (X.rn) return; X.rn = 1; X.rate = 0; let t = 0, sn = 0; g.each(dt => { sn -= dt; if (!X.rate || g.auto) return; t += dt * X.rate; while (t > 1) { t--; const W = g.W, h = W.host, f = W.flock; if (!f || !f.n) return; const c = X.aim || [212, -18, 62], i = h.pick(c[0] + (Math.random() - .5) * c[2], c[1] + (Math.random() - .5) * c[2], 50); if (i < 0) continue; const o = f.one(), e = [h.D.x[i], h.D.y[i], h.D.z[i]]; o[0] = lerp(o[0], e[0], .45); o[2] = lerp(o[2], e[2], .45); W.hail.drop(o, () => [h.D.x[i], h.D.y[i] + 1, h.D.z[i]], (x, y, z) => { h.fall(i); W.fx.dust(x, y - .8, z, 1.3); W.fx.burst(x, y - .2, z, 6, [2.6, 1.1, .25], 3); if (sn <= 0) { sn = .09; g.snd.play('sijjil', { v: .55, at: [x, y, z], d0: 26, max: 500 }); } }, .85 + Math.random() * .4); } });
}
/** يضع المشهد على حاله عند المرحلة k، لمن يكمل من مكانه */
function setup(g, X, k) {
  const { W, M } = g, L = g.W.host; g.sky.to(9.2, 0); g.sky.run = false; g.wx(k < 2 ? 'fil0' : 'fil', 0); X.el = new Mahmud(M, 197, -16, W0); W.host.jump(0); amb(g, { wind: k < 2 ? .6 : .4, host: k < 2 ? 0 : .5 });
  const P = k < 1 ? [...AT.top, .24] : k < 2 ? [-28, -257, .2] : k < 3 ? [6, -197, -.5] : k < 4 ? [...AT.edge, 1] : [...AT.low, .95]; if (k === 0) P[1] += 1; if (k >= 4) { const q = wayAt(222, 0); P[0] = k > 4 ? AT.low[0] : q[0]; P[1] = k > 4 ? AT.low[1] : q[1]; } g.H.place(P[0], P[1], P[2]);
  if (k >= 3) { X.cr = new Crowd(g, hi()); } if (k >= 5) { W.host.jump(24); X.el.set(STOP[0], STOP[1], W0, { balk: 1, pull: W0, hit: 1 }); } if (k >= 6) X.el.set(STOP[0], STOP[1], W0, { sit: 1, pull: W0, hit: 1 }); if (k >= 3) X.lens = new Lens(g); M.filQ = k < 3 ? 1 : 0; M.cam.snap(g.H);
}
const ST = [
  // ٠ — القمة: أين نحن؟
  async (g, X) => {
    const { M, H, snd } = g, P = M.E.post, hp = h => [H.p.x, H.p.y + h, H.p.z]; snd.play('static', { v: .55 }); P.glitch = 1.9; g.fade(0, .2); g.tw(2.2, k => { P.glitch = 1.9 * (1 - smooth(.25, 1, k)); });
    await film(g, async f => {
      f.shot({ p0: [-60, 89, -317], p: [-33.8, 71.5, -280.5], t: hp(1.2), f0: 50, f: 38, d: 6.2 }); await f.wait(2.6); H.tn = -.55; await f.wait(1.5); H.tn = 1; await f.wait(1.3); H.tn = .35;
      f.shot({ p0: [-29.3, 64.0, -265.2], p: [-29.7, 63.9, -265.7], t: hp(1.45), f: 40, d: 8, e: 0 }); await f.say('t1'); X.sig = new Sig(g); await f.say('t2'); snd.ui('glitch'); P.glitch = .5; g.tw(.9, k => { P.glitch = .5 * (1 - k); }); f.shot({ p0: [-33.2, 64.3, -272.6], p: [-32.6, 64.2, -272], t: [-25, 62.4, -243], f: 50, d: 12, e: 0 }); await f.say('t3', 't4', 't5');
    }, () => { P.glitch = 0; H.stop(.3); X.sig = X.sig || new Sig(g); });
    X.sig.set(.08); if (!g.auto) { const u = M.ui; u.hint(u.md === 'touch' ? 'العصا للمشي • اسحب الشاشة للنظر' : `${u.key('run')} للركض • ${u.key('act')} لفحص الأشياء`, 9); }
  },
  // ١ — الاستكشاف: رُجم ورماد ومتاع، ثم صوت غريب
  async (g, X) => {
    const { M, W, snd } = g, K = W.marks; X.sig = X.sig || new Sig(g); let n = 0; const T0 = 'استكشف المنطقة من حولك', ob = () => g.obj(T0, `${n} / 3`); ob(); let h = 0; const off = g.each(() => { if (!h && way(g.H.p.x, g.H.p.z)[4] > 11 && !M.cap.p) { h = 1; say(g, 'h1'); } });
    const F = [[K.cairn, 'افحص الحجارة', 'use', .3, ['f1', 'f2'], 1.9], [K.fire, 'افحص الرماد', 'kneel', .55, ['f3', 'f4'], 1.8], [K.lost, 'افحص المتاع', 'kneel', .78, ['f5', 'f6'], 1.9]];
    await g.k(Promise.all(F.map(([p, l, a, , L, r], j) => new Promise(o => { const i = g.add({ x: p[0], z: p[2], y: p[1], r: r + .7, h: 1.5, label: l, mark: 'fil' + j, f: async () => { if (i.d) return; i.d = 1; g.del(i); M.ui.mark(i.mark, null); await g.act(a, { x: p[0], z: p[2], sec: 1.5 }); n++; X.sig.set([.08, .32, .56, .8][n]); W.fx.burst(p[0], p[1] + .6, p[2], 14, [.4, 1.7, 2.2], 1.4); ob(); await say(g, ...L); o(); } }); if (g.auto) { g.tele(p[0], p[2]); i.f(); } }))));
    off(); snd.play('eleph', { v: 1, at: [150, 50, -60], d0: 110, max: 2000, lp: 1100, rate: .92 }); g.cam.shake(.16); await g.wait(1.5); await say(g, 'n1', 'n2');
  },
  // ٢ — الحافة: الكعبة، ثم الجيش والفيل
  async (g, X) => {
    const { M, H, W, snd } = g; X.sig = X.sig || new Sig(g); X.sig.set(.86); let e = 0; const off = g.each(() => { if (!e && g.dist(0, -180) < 17 && !M.cap.p) { e = 1; say(g, 'e1'); } }); await g.go(0, -180, { t: 'اتبع الطريق إلى حافة الجبل', r: 4.6, n: 'الحافة' }); off(); g.obj('');
    await film(g, async f => {
      const R = at(g, 0, -176.4, 0), y = R[1]; M.cam.hold(v(1.6, y + 2.2, -181.4), v(-1, y + .6, -168), 50); H.place(0, -180.9, 0); g.walk(0, -176.4, 0, { k: .42, max: 4 }); await f.wait(2.2); g.wx('fil', 7); amb(g, { wind: .45, host: .25 });
      f.shot({ p0: [1.7, y + 2.25, -180.6], p: [1.15, y + 2.1, -179.2], t0: [-2, y - 9, -120], t: [-.6, y - 20, -110], f0: 52, f: 44, d: 10, e: 0 }); await f.wait(4.6); await f.say('e2'); g.title('مكة المكرمة', 'الكعبة المشرفة', 3.4);
      f.shot({ p0: [26, 62, -128], p: [18, 30, -56], t0: [0, 8, 0], t: [0, 5, 2], f0: 40, f: 46, d: 11, e: 0 }); await f.wait(2.6); await f.say('e3'); snd.play('eleph', { v: .8, at: [150, 20, -40], d0: 90, max: 2000 }); M.cam.shake(.2); amb(g, { wind: .4, host: .5 }); H.tn = 1.05;
      f.shot({ p0: [2.6, y + 1.75, -173.9], p: [2.3, y + 1.7, -174.2], t: [0, y + 1.5, -176.4], f: 40, d: 7, e: 0 }); await f.say('e4');
      f.shot([{ p0: [-2.2, y + 2.3, -178.4], p: [-1.9, y + 2.25, -178.1], t0: [30, y - 12, -100], t: [200, 8, -20], f0: 46, f: 30, d: 3.4, cut: 1 }, { p: [-1.5, y + 2.2, -177.8], t: [212, 6, -18], f: 17, d: 5, e: 0 }]); await f.wait(4.4);
      f.shot({ p0: [322, 46, 62], p: [262, 20, 30], t0: [240, 2, -20], t: [204, 4, -17], f0: 46, f: 42, d: 9, e: 0 }); await f.say('e5'); X.el.trumpet();
      f.shot({ p0: [178, -1.1, -7], p: [181, -1.3, -8.4], t: [197, -3.4, -16], f: 44, d: 6, e: 0 }); await f.wait(3.2); X.sig.set(1);
      f.shot({ p0: [3.1, y + 1.8, -173.4], p: [2.7, y + 1.72, -173.8], t: [0, y + 1.5, -176.4], f: 42, d: 9, e: 0 }); M.ras.tg = v(1.05, y + 1.95, -175.6); await f.say('e6'); X.sig.done(); await f.say('e7'); M.ras.tg = null; snd.play('thunder', { v: .6 }); M.cam.shake(.3); g.title('عام الفيل', 'نحو سنة ٥٧١ للميلاد', 4.6);
      f.shot({ p0: [236, 30, -96], p: [206, 20, -74], t0: [232, 2, -18], t: [214, 3, -16], f0: 46, f: 44, d: 9, e: 0 }); await f.wait(2.2); await f.say('e8');
    }, () => { H.place(AT.edge[0], AT.edge[1], 1.05); g.wx('fil', 0); amb(g, { wind: .4, host: .5 }); if (!X.sig.ok) X.sig.done(); M.ras.tg = null; M.filQ = 0; M.cam.snap(H); M.map.wn = null; });
    setTimeout(() => X.sig && X.sig.off(), 5200); await say(g, 'e9');
  },
  // ٣ — أهل مكة يصعدون: كلام اختياري
  async (g, X) => {
    const { M } = g; X.cr = X.cr || new Crowd(g, hi()); X.lens = X.lens || new Lens(g); X.n = X.nt = 0; X.it = []; const nm = '٠١٢٣٤٥'; X.say0 = () => g.obj('انزل مع الطريق إلى سفح الجبل', `تكلّم مع الناس إن أردت  •  ${nm[X.n]} من ${nm[X.nt]}`);
    chat(g, X, 'man', 131, -1.9, 'رجل خائف', ['a1', 'a2', 'a3'], { clip: 'Idle_Loop' }); const kd = [], kid = () => { const c = kd[0], R = g.H.r.position, dx = c.x - R.x, dz = c.z - R.z, d = hyp(dx, dz) || 1; c.clip2 = 'Idle_Talking_Loop'; M.cam.hold(v(R.x + dx / d * .45, R.y + 1.5, R.z + dz / d * .45), v(c.x, c.y + .9, c.z), 36); }; const m = chat(g, X, 'woman', 148, -1.7, 'أم ومعها أولادها', ['b1', kid, 'b2', () => { kd[0].clip2 = 'Idle_Loop'; }, 'b3'], { clip: 'Idle_Loop' }); for (const [k, a, b] of [['boy', .8, .5], ['girl', -.8, .35]]) kd.push(g.npc(k, m.x + a, m.z + b, 2.6, '', { in: 1 })); X.np.push(...kd);
    chat(g, X, 'harsh', 166, -1.9, 'شاب من قريش', ['d1', 'd2', 'd3'], { clip: 'Idle_FoldArms_Loop' }); chat(g, X, 'old', 189, 3.6, 'شيخ يدعو', ['c1', 'c2', 'c3'], { clip: 'Dua_Loop', ry: Math.atan2(-66, 150), m: 65559 });
    const t = chat(g, X, 'merchant', 197, -3.2, 'رجل من قريش', ['r1', 'r2', 'r3', 'r4', 'r5', { f: 'ibil' }], { clip: 'Sit_Talk', ry: .4 }); for (const [k, a, b] of [['man', 1.5, 1.2], ['boy', .2, 1.9]]) X.np.push(g.npc(k, t.x + a, t.z + b, Math.atan2(-a, -b), '', { clip: 'Sit_Ground', in: 1 }));
    X.say0(); const bk = X.cr.bark(['k1', 'k3', 'k2', 'k4']); g.wait(1.4).then(() => say(g, 'p1')); let hn = 0; const off = g.each(() => { if (!hn && !M.cap.p && g.dist(...AT.look) < 9) { hn = 1; M.ui.hint(keyLens(M), 9); } });
    const q = wayAt(222); g.tgt = null; await g.go(q[0], q[1], { r: 4.5, n: 'سفح الجبل' }); bk(); off(); for (const [i, s] of X.it) { g.del(i); g.rm(s); } await g.k(g.until(() => !g.con && !g.busy2));
  },
  // ٤ — الجيش يتحرك، ثم يتوقف الفيل
  async (g, X) => {
    const { M, H, W, snd } = g, E = X.el; X.cr = X.cr || new Crowd(g, hi()); say(g, 'm1'); await g.go(...AT.low, { t: 'قف على السفح وانظر إلى الوادي', r: 2.6, n: 'هنا' }); g.obj('');
    const y = W.ground.y(...AT.low), x0 = AT.low[0], z0 = AT.low[1];
    await film(g, async f => {
      g.walk(x0, z0, .95, { k: .4, max: 2.4 }); M.cam.hold(v(x0 - 3.4, y + 2.5, z0 - 2.6), v(140, 8, -40), 44); await f.wait(1.1); snd.play('thunder', { v: .35, rate: .8 }); W.host.march(1.35); E.go(STOP[0], STOP[1], 1.5); amb(g, { wind: .35, host: .9 }); M.cam.shake(.3);
      f.shot({ p0: [x0 - 3.2, y + 2.5, z0 - 2.5], p: [x0 - 2.2, y + 2.35, z0 - 1.9], t0: v(150, -2, -40), t: v(200, -7, -24), f0: 42, f: 25, d: 10, e: 0 }); await f.say('m2', 'm3'); W.host.jump(9); W.host.v = W.host.vt = 1.35; E.set(184, -16); E.go(STOP[0], STOP[1], 1.5);
      f.shot({ p0: [209.5, -.9, -38.5], p: [207.6, -.95, -37.6], t0: [221, -1.75, -50], t: [218, -1.7, -49], f: 44, d: 5, e: 0 }); await f.wait(3.6);
      E.set(166, -16); W.host.jump(20); W.host.v = W.host.vt = 1.35; const o = E.go(STOP[0], STOP[1], 1.5); f.shot({ p: () => [E.p.x - 11.5, W.ground.y(E.p.x - 11.5, -25) + 1.5, -25], t: () => [E.p.x + .5, E.p.y + 2.5, E.p.z], f0: 46, f: 40, d: 12, e: 0 }); await f.to(Promise.race([o, g.wait(11)])); W.host.march(0); amb(g, { wind: .35, host: .55 });
      E.no(1); E.say('elgrowl', 1); f.shot({ p0: [143.5, -1.7, -21.5], p: [144.3, -1.8, -20.8], t: [151, -2.3, -16], f: 44, d: 7, e: 0 }); await f.say('m4'); E.pull = W0; E.hit = 1;
      f.shot({ p0: [139, -3.6, -31], p: [141.5, -2.9, -28], t: [149.8, -1.0, -16], f: 44, d: 14, e: 0 }); await f.say('m5', 'm6');
    }, () => { H.place(x0, z0, .95); W.host.jump(24); E.set(STOP[0], STOP[1], W0, { balk: 1, pull: W0, hit: 1 }); amb(g, { wind: .35, host: .55 }); M.cam.snap(H); M.cam.pit = -.1; });
    M.ui.hint(keyLens(M), 9); await watch(g, () => [STOP[0], W.ground.y(...STOP) + 3, STOP[1]], { t: 'انظر إلى الفيل من قريب', s: M.ui.md === 'touch' ? 'المس زر التصويب لتقرّب' : `${M.ui.key('aim')} عدسة راصد`, n: 'محمود', sec: 2.4, max: 16 });
  },
  // ٥ — يمين ويسار وخلف، ثم إلى الكعبة فيبرك
  async (g, X) => {
    const { M, H, W } = g, E = X.el, [x, z] = STOP; g.obj(''); const A = X.ar = X.ar || new Arrow(g), go = async (f, ry, t, k, d, sp, sh) => { E.pull = null; E.hit = 0; E.idle = 'Idle_Loop'; A.show(E.p.x, E.p.z, ry, t, 1); f.shot(sh); const w = f.say(k); await f.to(Promise.race([E.turn(ry), g.wait(3.2)])); E.go(E.p.x + Math.sin(ry) * d, E.p.z + Math.cos(ry) * d, sp); await f.wait(2.9); await w; A.hide(); };
    await film(g, async f => {
      await go(f, PI, 'اليمين', 'g1', 12, 1.5, { p0: [140, -2.6, -38], p: [141, -2.5, -36.5], t: () => [E.p.x, E.p.y + 1.2, E.p.z], f: 40, d: 12, e: 0 }); E.set(x, z + 1, PI);
      await go(f, 0, 'اليسار', 'g2', 12, 1.5, { p0: [138, -3.2, 8], p: [139.5, -3.0, 7], t: () => [E.p.x, E.p.y + 1.2, E.p.z], f: 40, d: 12, e: 0 }); E.set(x - 5, z, 0);
      await go(f, PI / 2, 'الخلف', 'g3', 24, 3.6, { p0: [150, -2.8, -30], p: [158, -2.6, -31], t: () => [E.p.x + 1, E.p.y + 1.3, E.p.z], f: 46, d: 12, e: 0 }); E.set(x + 7, z, PI / 2);
      f.to(E.turn(W0)).then(() => E.go(x, z, 1.3)); A.show(x + 3, z, W0, 'الكعبة', 0); f.shot({ p0: [176, -4.2, -6], p: [172, -3.9, -7.5], t0: [150, -1.9, -17], t: [141, -1.0, -17.5], f: 42, d: 15, e: 0 }); await f.wait(3.4); const w = f.say('g4'); await f.wait(2.6); E.stop(); E.pull = W0; const kn = E.kneel(); await f.wait(1.6); A.hide(); E.hit = 1; await w; await f.to(Promise.race([kn, g.wait(3)])); E.no(1);
      f.shot({ p0: [139.5, -1.7, -24.5], p: [141, -1.8, -23.4], t: v(150.4, .25, -16), f: 42, d: 14, e: 0 }); await f.say('g5', 'g6');
    }, () => { A.hide(); E.set(x, z, W0, { sit: 1, no: 1, pull: W0, hit: 1 }); H.place(...AT.low, .95); M.cam.snap(H); M.cam.pit = -.1; });
  },
  // ٦ — الطيور والحجارة، وسورة الفيل، ونهاية الجيش، ثم النور
  async (g, X) => {
    const { M, H, W, snd } = g, E = X.el, y = W.ground.y(...AT.low), [x0, z0] = AT.low, h = W.host; rain(g, X); g.obj('شاهد ما يحدث في الوادي', M.ui.md === 'touch' ? '' : `${M.ui.key('aim')} عدسة راصد`); await g.wait(4.5); amb(g, { wind: .35, host: .5, swarm: .8 }); snd.play('wings', { v: .8 }); g.obj('');
    const fly = () => W.flock.start(W.flock.max, [[-106, 204, 262], [-72, 142, 142], [-30, 94, 50], [90, 62, 8], [215, 50, -12]], [226, 44, -18, 66], { dur: 15 });
    await film(g, async f => {
      fly(); const c0 = M.E.cam.position.clone(), l0 = M.cam.lt.clone(); g.say(TX.i1[1], D, { v: VO, k: .7 }); f.shot([{ p: [x0 + 1.5, y + 2.5, z0 - 3.2], t: [-43, 112, 104], f: 40, d: 2.1 }, { p: [x0 + 1.2, y + 2.4, z0 - 3], t: () => { const m = W.flock.mid(); return [m.x, m.y - Math.hypot(m.x - x0, m.z - z0) * .042, m.z]; }, f: 20, d: 4.4, e: 0 }], { cut: 0 }); await f.wait(4.4); await f.say('i2');
      f.shot({ p0: [-36, -1.9, 14], p: [-32.5, -1.9, 12], t0: [60, 27, 2], t: [62, 20, 0], f0: 58, f: 52, d: 5, e: 0 }); await f.wait(3.9);
      f.shot({ p: () => { const m = W.flock.mid(); return [m.x - 46, m.y + 15, m.z - 24]; }, t: () => { const m = W.flock.mid(); return [m.x + 46, m.y - 14, m.z - 6]; }, f: 52, d: 9, e: 0 }, { fly: 1 }); await f.say('i3'); await f.wait(.6); X.rate = 9; amb(g, { wind: .3, host: .7, swarm: 1 }); E.pull = null; E.hit = 0;
      f.shot({ p0: [170, -2.2, -42], p: [173, -2.4, -40], t0: [206, 26, -18], t: [208, 9, -18], f0: 58, f: 50, d: 8, e: 0 }); await f.wait(1.8); await f.say('i4');
    }, sk => { if (!W.flock.n) fly(); if (W.flock.t < 15.5) W.flock.t = 15.5; X.rate = 9; amb(g, { wind: .3, host: .7, swarm: 1 }); E.pull = null; E.hit = 0; H.place(x0, z0, .95); });
    await sura(g, X);
    // الجيش يهرب والفيل يسقط
    await film(g, async f => {
      snd.ui('fact'); X.rate = 26; h.flee(176, -18, { wave: 26, t: 2.6 }); E.flee(); amb(g, { wind: .35, host: .1, swarm: .8, rout: 1 }); M.cam.shake(.3);
      f.shot({ p0: [196, -1.5, -44], p: [200, -1.7, -46], t0: [226, -1.5, -24], t: [238, -1.6, -22], f: 52, d: 7, e: 0 }); await f.wait(1); await f.say('x1'); X.rate = 8;
      f.shot({ p0: [139, -2.5, -30], p: [141, -2.3, -28.5], t0: [151, -2.3, -16], t: [152, -1.5, -16], f: 44, d: 8, e: 0 }); await f.wait(.5); const de = E.die(); await f.to(Promise.race([de, g.wait(4.4)])); X.rate = 0; W.flock.out = .001;
      f.shot({ p0: [128, 50, -92], p: [114, 58, -103], t0: v(178, -7, -20), t: v(190, -6, -18), f0: 46, f: 50, d: 9, e: 0 }); await f.say('x2'); amb(g, { wind: .4, rout: .45 }); if (X.cr) { X.cr.joy = 1; X.cr.gaze(160, -16, .75); }
      if (X.cr) X.cr.rally(187, 14, 170, -20); for (const p of X.np || []) g.F.play(p, 'Cheer_Loop', .2, .95); f.shot({ p0: [55, -2.5, -162.4], p: [56.6, -2.35, -161.4], t0: v(90, 36, -139), t: v(92, 35.4, -137), f: 42, d: 8, e: 0 }); await f.say('x3');
    }, sk => { X.rate = 0; if (sk || g.auto) { h.flee(176, -18, { wave: 60, t: .6 }); E.flee(); } if (!E.dead) E.gone(); W.flock.out = W.flock.out || .001; amb(g, { wind: .4, rout: .2 }); if (X.cr) { X.cr.joy = 1; X.cr.gaze(160, -16, .75); } H.place(x0, z0, -.35); });
    await say(g, 'x4', 'x5'); await g.fact('fil'); amb(g, { wind: .3 });
    // الغيوم تنفتح والنور على الكعبة، ثم التشويش
    await film(g, async f => {
      g.wx('fil2', 8); h.v = h.vt = 0; f.shot([{ p0: [x0 + 1.6, y + 2.5, z0 - 3.4], p: [x0 + 1.2, y + 2.6, z0 - 2.8], t0: [20, 22, -50], t: [0, 20, 0], f0: 50, f: 44, d: 6, e: 0, cut: 1 }]); H.tn = Math.atan2(-x0, -z0); await f.wait(4); await f.say('l1');
      f.shot({ p0: [-46, 74, -132], p: [-34, 50, -92], t0: [0, 16, 0], t: [0, 10, 0], f0: 46, f: 42, d: 17, e: 0 }); await f.wait(1.6); await f.say('l2'); await f.to(ask(g, 'صلِّ على النبي ﷺ', 9)); snd.ui('win'); await f.say('l3'); await f.wait(1.6);
      const P = M.E.post; snd.play('static', { v: .5 }); g.tw(1.2, k => { P.glitch = .55 * k; }); await f.wait(.8); f.shot({ p0: [x0 + 2.5, y + 1.8, z0 + 2.9], p: [x0 + 2.2, y + 1.75, z0 + 2.5], t: [x0, y + 1.45, z0], f: 42, d: 8, e: 0 }); await f.say('z1'); g.tw(3, k => { P.glitch = lerp(.55, .95, k); }); await f.say('z2'); snd.play('static', { v: .8 }); g.tw(1.1, k => { P.glitch = lerp(.95, 2, k); M.cam.shake(.3 * k); }); await f.wait(1.5);
    }, () => { M.E.post.glitch = 2; });
  }
];
/** زر يضغطه اللاعب داخل اللقطة، ويكمل وحده بعد max ثانية */
function ask(g, t, max = 9) { const { M } = g, e = el('ask', `${M.ui.md === 'touch' ? '<kbd>المس</kbd>' : M.ui.key('act')}<b>${t}</b>`); setTimeout(() => e.classList.add('in'), 30); const un = g.late(() => e.remove()); let ok = 0, n = 0; g.press = () => { ok = 1; }; return g.until(dt => ok || (n += dt) > max).then(() => { g.press = null; e.classList.remove('in'); setTimeout(un, 500); }); }
/** ساري يقرأ سورة الفيل: البسملة ثم خمس آيات، ومع كل آية مشهدها */
async function sura(g, X) {
  const { M, W, H } = g, E = X.el, h = W.host, y = W.ground.y(...AT.low), [x0, z0] = AT.low, U = X.su = g.auto ? null : new Sura(g), mid = () => W.flock.mid();
  await film(g, async f => {
    const nx = async (n, t) => { U.hint(M.ui.md === 'touch' ? 'المس الشاشة للآية التالية' : `${M.ui.key('act')} الآية التالية`); let ok = 0, e = 0; g.press = () => { ok = 1; }; await f.to(g.until(dt => (e += dt) > n + .5 && ok || e > t + .5)); g.press = null; U.hint(''); };
    amb(g, { wind: .25, host: .35, swarm: .55 }); f.shot({ p0: [x0 - 1.9, y + 1.7, z0 + 3.1], p: [x0 - 1.5, y + 1.65, z0 + 2.8], t: [x0 + .55, y + 1.0, z0 + .34], f: 42, d: 12, e: 0 }); await f.to(U.open()); await f.wait(3.2);
    // ألم تر كيف فعل ربك بأصحاب الفيل
    await f.to(U.ayah(1)); f.shot({ p0: [122, 12, -52], p: [127, 9, -47], t0: v(176, 2, -17), t: v(172, -1.5, -17), f0: 50, f: 46, d: 14, e: 0 }); await nx(2.6, 9);
    // ألم يجعل كيدهم في تضليل
    await f.to(U.ayah(2)); E.pull = W0; f.shot({ p0: [138, -2.4, -4], p: [140, -2.2, -6], t: v(151, .2, -16), f: 44, d: 14, e: 0 }); await nx(2.4, 8);
    // وأرسل عليهم طيرًا أبابيل
    await f.to(U.ayah(3)); f.shot({ p0: [176, -2, -52], p: [181, -2, -49], t0: [214, 42, -18], t: [224, 46, -16], f0: 62, f: 56, d: 14, e: 0 }); await nx(2.4, 8);
    // ترميهم بحجارة من سجيل
    await f.to(U.ayah(4)); X.rate = 42; X.aim = [214, -26, 54]; f.shot({ p0: [176, -2.4, -50], p: [180, -2.6, -47], t0: [212, 11, -24], t: [214, 4.2, -24], f0: 56, f: 50, d: 14, e: 0 }); await nx(3, 9);
    // فجعلهم كعصف مأكول
    await f.to(U.ayah(5)); X.rate = 60; X.aim = [232, -18, 90]; f.shot({ p0: [184, 26, -74], p: [194, 34, -84], t0: v(224, -9, -24), t: v(230, -9, -22), f0: 48, f: 50, d: 14, e: 0 }); await nx(3.4, 9);
  }, sk => { if (U) { U.hint(''); U.close(); } X.rate = sk || g.auto ? 0 : 30; if (sk) for (let i = 0; i < 260; i++) h.fall(h.pick(214 + (Math.random() - .5) * 60, -18 + (Math.random() - .5) * 90, 60)); });
}
/** ستار تشويش يتحرك وحده فوق الشاشة، فلا تبدو اللعبة واقفة وهي تبني مكة الجديدة */
function veil(on) {
  let e = document.getElementById('stc'); if (!on) { if (e) { e.id = ''; e.classList.remove('in'); setTimeout(() => e.remove(), 900); } return; } if (e) return;
  const c = document.createElement('canvas'), n = 128; c.width = c.height = n; const x = c.getContext('2d'), r = rng(8); for (let y = 0; y < n; y++) { const w = r() < .22 ? 1 : 0; for (let i = 0; i < n;) { const l = 1 + Math.floor(r() * (w ? 22 : 4)), q = r(); x.fillStyle = q < .5 ? `rgba(3,16,26,${(.1 + q * .7).toFixed(2)})` : `rgba(${150 + q * 80 | 0},${215 + q * 30 | 0},240,${((q - .5) * (w ? .8 : .42)).toFixed(2)})`; x.fillRect(i, y, l, 1); i += l; } }
  e = el('stc', '<i></i><b></b><b></b><em>ننتقل إلى زمن آخر…</em>'); e.id = 'stc'; e.firstChild.style.backgroundImage = `url(${c.toDataURL()})`; requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('in'))); setTimeout(() => veil(0), 45e3);
}
export const filSeen = () => !!S.seen.fil;
/** يشغّل المقدمة من آخر مكان وصل إليه اللاعب */
export async function prologue(g) {
  const { M } = g, n = ST.length, k0 = g.auto ? 0 : clamp(S.fil || 0, 0, n - 1), X = { n: 0, nt: 0, it: [], say0() {} }; g.first = 0; M.E.post.fade = 1; M.E.post.glitch = 0; await M.region('fil'); M.ui.load(false); M.fil = 1; g.late(() => { M.fil = 0; M.filQ = 0; }); M.ras.p.set(1e4, 0, 0); M.cam.free(); M.cam.cn = null; setup(g, X, k0); M.vt.en = 1; M.vt.full(); await g.wait(.1); g.H.stop(0); if (k0) g.fade(0, .9);
  for (let k = k0; k < n; k++) { S.fil = k; save(); await ST[k](g, X); await g.sq; } S.fil = 0; S.seen.fil = 1; save(true); M.filOut = 1; if (!g.auto) { veil(1); await g.wait(.5); }
}
/** أول الفصل الأول: يهدأ التشويش، ويذكر راصد العام. يرجع ١ إن جاء اللاعب من المقدمة */
export async function arrive(g) { const P = g.E.post, M = g.M; if (!M.filOut) { veil(0); return 0; } M.filOut = 0; veil(0); M.vt.en = 1; if (!g.auto) { P.glitch = 1.9; g.snd.play('static', { v: .4 }); g.tw(2.2, k => { P.glitch = 1.9 * (1 - smooth(.3, 1, k)); }); await g.wait(2.1); } P.glitch = 0; await say(g, 'w1'); return 1; }
export const roamIn = g => say(g, 'w2');
