// النواة: العارض، المتغيرات المشتركة للمظللات، المعالجة النهائية (توهج، أشعة، تدرج لوني)
import * as T from '../lib/three.module.js';
export { T };
export const V3 = T.Vector3, C = T.Color;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), angd = (a, b) => { let d = (b - a) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
export function rng(s = 1) { let a = s >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(f.r(a, b + 1)); f.p = l => l[Math.floor(f() * l.length)]; return f; }
export const v = (x = 0, y = 0, z = 0) => new V3(x, y, z);
// متغيرات مشتركة
const U = x => ({ value: x });
export const G = { uTime: U(0), uSunDir: U(v(0, 1, 0)), uSunCol: U(new C(1, 1, 1)), uZen: U(new C(.2, .4, .8)), uHor: U(new C(.8, .85, .9)), uBand: U(new C(1, .6, .3)), uGlow: U(new C(1, .8, .5)), uFogDen: U(.001), uFogH: U(.02), uFogMul: U(new C(1, 1, 1)), uCamW: U(new T.Matrix4()), uWet: U(0), uWind: U(new T.Vector4(1, 0, .4, 0)), uScan: U(new T.Vector4(0, 0, 0, -1)), uNight: U(0), uSeason: U(0), uNoise: U(null), uCloud: U(0), uCenter: U(new T.Vector4(0, 0, 9999, 0)), uFlash: U(0), uFrost: U(0), uDust: U(0) };
// ضباب جوي بارتفاع + توهج الشمس + نبضة المسح + حد عالم الهولوجرام
export const SKYF = `uniform vec3 uSunDir,uSunCol,uZen,uHor,uBand,uGlow,uFogMul;uniform float uFogDen,uFogH,uTime,uNight,uFlash,uDust;uniform vec4 uScan,uCenter;
vec3 skyBase(vec3 r){float y=max(r.y,0.);float s=max(dot(r,uSunDir),0.);float az=dot(normalize(r.xz+1e-5),normalize(uSunDir.xz+1e-5))*.5+.5;vec3 c=mix(uHor,uZen,1.-exp(-y*2.9));c=mix(c,uBand,exp(-y*7.5)*(.12+.88*az*az*az));c+=uGlow*(pow(s,5.)*.16+pow(s,40.)*.35)*(1.-uDust*.5);return c;}`;
T.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG\nvarying vec3 vFW;uniform mat4 uCamW;\n#endif`;
T.ShaderChunk.fog_vertex = `#ifdef USE_FOG\nvFW=(uCamW*mvPosition).xyz;\n#endif`;
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\nvarying vec3 vFW;${SKYF}\n#endif`;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{vec3 V=vFW-cameraPosition;float d=length(V);vec3 rd=V/max(d,1e-4);float a=uFogDen*exp(-max(cameraPosition.y,-20.)*uFogH);float ry=rd.y*uFogH;float od=abs(ry)>1e-5?a*(1.-exp(-d*ry))/ry:a*d;float f=1.-exp(-max(od,0.));vec3 fr=normalize(vec3(rd.x,max(rd.y,0.)*.35+.015,rd.z));gl_FragColor.rgb=mix(gl_FragColor.rgb,skyBase(fr)*uFogMul,clamp(f,0.,1.));
if(uScan.w>0.){float sd=distance(vFW.xz,uScan.xz);float w=smoothstep(uScan.w-9.,uScan.w,sd)*step(sd,uScan.w);float g=smoothstep(.93,1.,max(abs(fract(vFW.x*.5)-.5),abs(fract(vFW.z*.5)-.5))*2.);gl_FragColor.rgb+=vec3(.1,.85,1.)*(w*w*.5+w*g*1.2)*smoothstep(90.,40.,uScan.w);}
if(uCenter.w>.01){float eb=abs(distance(vFW.xz,uCenter.xy)-uCenter.z);float k=smoothstep(2.6,0.,eb);if(k>0.){vec2 q=abs(fract(vFW.xz*.5)-.5);float ln=smoothstep(.40,.5,max(q.x,q.y));gl_FragColor.rgb+=vec3(.08,.75,1.)*(k*k*.55+k*ln*.9)*uCenter.w;}}}
#endif`;
let pid = 0;
/** يربط خامة بالنظام: ضباب + بلل + تعديلات إضافية */
export function patch(m, o = {}) {
  const id = o.key || ('p' + (++pid)); m.fog = o.fog !== false;
  m.onBeforeCompile = s => {
    for (const k in G) s.uniforms[k] = G[k]; if (o.u) Object.assign(s.uniforms, o.u); m.userData.sh = s;
    if (o.wet !== false && s.fragmentShader.includes('#include <roughnessmap_fragment>')) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet;').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,uWet*.8);diffuseColor.rgb*=1.-.38*uWet;`);
    if (o.v) s.vertexShader = o.v(s.vertexShader); if (o.f) s.fragmentShader = o.f(s.fragmentShader);
  };
  m.customProgramCacheKey = () => id; return m;
}
export const std = (p, o) => patch(new T.MeshStandardMaterial(p), o), lam = (p, o) => patch(new T.MeshLambertMaterial(p), o), bas = (p, o) => patch(new T.MeshBasicMaterial(p), o);
// ضوضاء متكررة (قنوات: fbm ناعم، خشن، خلايا، دقيقة)
export function noiseTex(n = 256) {
  const r = rng(7), per = (p, seed) => { const g = new Float32Array(p * p), q = rng(seed); for (let i = 0; i < p * p; i++) g[i] = q(); return (x, y) => { x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h), I = (i % p + p) % p, J = (j % p + p) % p, I1 = (I + 1) % p, J1 = (J + 1) % p; return lerp(lerp(g[J * p + I], g[J * p + I1], a), lerp(g[J1 * p + I], g[J1 * p + I1], a), b); }; };
  const oc = [4, 8, 16, 32, 64].map((p, i) => per(p, 11 + i)), od = [16, 32, 64, 128].map((p, i) => per(p, 31 + i)), pts = []; for (let i = 0; i < 64; i++) pts.push([(i % 8 + r()) / 8, (Math.floor(i / 8) + r()) / 8]);
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, w = y / n; let a = 0, b = 0, s = .5, t = .5; for (const f of oc) { a += f(u, w) * s; s *= .5; } for (const f of od) { b += f(u, w) * t; t *= .5; } let m1 = 9, m2 = 9; const cx = Math.floor(u * 8), cy = Math.floor(w * 8); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = pts[((cy + j + 8) % 8) * 8 + (cx + i + 8) % 8]; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - w); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const e = Math.hypot(dx, dy) * 8; if (e < m1) { m2 = m1; m1 = e; } else if (e < m2) m2 = e; } const k = (y * n + x) * 4; d[k] = a / .97 * 255; d[k + 1] = b / .94 * 255; d[k + 2] = clamp(m2 - m1) * 255; d[k + 3] = r() * 255; }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export const Q = { level: 2, dpr: 1.5, msaa: 4, shadow: 2048, bloom: 1, far: 1, grass: 1, crowd: 1 };
export function setQuality(l) { Q.level = l; const a = [{ dpr: 2, px: 1.0e6, msaa: 0, shadow: 1024, bloom: 1, far: .6, grass: .35, crowd: .5 }, { dpr: 2, px: 1.7e6, msaa: 2, shadow: 1536, bloom: 1, far: .8, grass: .7, crowd: .8 }, { dpr: 2, px: 2.7e6, msaa: 4, shadow: 2048, bloom: 1, far: 1, grass: 1, crowd: 1 }][l]; Object.assign(Q, a); }
const fsv = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Engine {
  constructor(cv) {
    const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = false; r.autoClear = false;
    this.scene = new T.Scene(); this.scene.fog = new T.FogExp2(0xffffff, .001); this.cam = new T.PerspectiveCamera(58, 1, .12, 4000); G.uNoise.value = noiseTex(); this.post = { exp: 1, bloom: .55, thr: 1.0, sat: 1.05, con: 1.04, tint: new C(1, 1, 1), vig: .32, glitch: 0, fade: 0, fadeC: new C(0, 0, 0), rays: .5, frost: 0, heat: 0, rain: 0, grain: .035, holo: 0, blurE: 0, flash: 0 };
    this.scale = 1; this.fsq = new T.Mesh(new T.PlaneGeometry(2, 2)); this.fsq.frustumCulled = false; this.oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sun2 = v(); this.tick = []; this.avg = 16; this.mk();
  }
  mk() {
    const S = (f, u, d) => new T.ShaderMaterial({ vertexShader: fsv, fragmentShader: f, uniforms: u, defines: d || {}, depthTest: false, depthWrite: false, toneMapped: false });
    this.mD = S(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float thr;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.75:.75,(i==0||i==2)?-.75:.75)*px;vec3 q=min(texture2D(t,vUv+o).rgb,vec3(24.));if(thr>0.){float l=max(q.r,max(q.g,q.b));q*=smoothstep(thr*.75,thr*1.7,l);q/=1.+l*.06;}c+=q;}gl_FragColor=vec4(c*.25,1.);}`, { t: U(null), px: U(new T.Vector2()), thr: U(1) });
    this.mU = S(`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv-px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb+texture2D(t,vUv-px*vec2(0.,1.)).rgb)*2.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`, { t: U(null), b: U(null), px: U(new T.Vector2()), k: U(.85) });
    this.mF = S(`varying vec2 vUv;uniform sampler2D t,b,uNoise;uniform vec2 px;uniform float uTime,ex,bl,sat,con,vig,gl,fade,rays,frost,heat,rain,grain,holo,blurE,flash;uniform vec3 tint,fadeC;uniform vec3 sun;
vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,c=x*(.983729*x+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/c),0.,1.);}
vec3 T(vec2 u){
#ifdef FXAA
vec3 m=texture2D(t,u).rgb;vec3 nw=texture2D(t,u+vec2(-1.,-1.)*px).rgb,ne=texture2D(t,u+vec2(1.,-1.)*px).rgb,sw=texture2D(t,u+vec2(-1.,1.)*px).rgb,se=texture2D(t,u+px).rgb;vec3 L=vec3(.299,.587,.114);float a=log(1.+dot(nw,L)),bb=log(1.+dot(ne,L)),cc=log(1.+dot(sw,L)),dd=log(1.+dot(se,L)),mm=log(1.+dot(m,L));float mn=min(mm,min(min(a,bb),min(cc,dd))),mx=max(mm,max(max(a,bb),max(cc,dd)));vec2 dr=vec2(-((a+bb)-(cc+dd)),((a+cc)-(bb+dd)));float rd=max((a+bb+cc+dd)*.03125,.0078);float rm=1./(min(abs(dr.x),abs(dr.y))+rd);dr=clamp(dr*rm,-8.,8.)*px;vec3 A=.5*(texture2D(t,u+dr*(1./3.-.5)).rgb+texture2D(t,u+dr*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture2D(t,u-dr*.5).rgb+texture2D(t,u+dr*.5).rgb);float lb=log(1.+dot(B,L));return(lb<mn||lb>mx)?A:B;
#else
return texture2D(t,u).rgb;
#endif
}
void main(){vec2 u=vUv;vec2 c=u-.5;float r2=dot(c,c);
if(heat>0.){float h=texture2D(uNoise,vec2(u.x*3.,u.y*5.-uTime*.35)).g-.5;u.x+=h*heat*.006*smoothstep(.75,.35,u.y)*smoothstep(.05,.3,u.y);}
if(rain>0.){vec3 n=texture2D(uNoise,u*vec2(1.6,1.)).rgb;vec2 g=u*vec2(9.,5.);vec2 id=floor(g);float rn=fract(sin(dot(id,vec2(12.7,78.2)))*4375.5);float tt=fract(uTime*(.12+rn*.15)+rn);vec2 q=fract(g)-vec2(.2+rn*.6,.8-tt*.6);float dr=smoothstep(.09,.0,length(q*vec2(1.6,1.)))*step(.72,rn)*(1.-tt);u+=q*dr*.55*rain;}
float gg=gl;if(gg>0.){float ln=floor(u.y*90.);float n=fract(sin(ln*91.7+floor(uTime*24.))*4375.);u.x+=(n-.5)*.09*gg*step(1.-gg*.8,n);vec2 bk=vec2(48.,27.)/(.2+gg);u=mix(u,(floor(u*bk)+.5)/bk,step(.65,gg)*.0+smoothstep(.55,1.,gg)*.85);}
vec3 col;float ca=(.0012+gg*.018)*(.3+r2*4.);if(ca>.0008){col=vec3(T(u+c*ca).r,T(u).g,T(u-c*ca).b);}else col=T(u);
if(blurE>0.){vec3 s=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;s+=texture2D(t,u+vec2(cos(a),sin(a))*px*9.*blurE).rgb;}col=mix(col,s/8.,smoothstep(.03,.22,r2)*blurE);}
vec3 bm=texture2D(b,u).rgb;col+=bm*bl;
if(rays>0.&&sun.z>0.){vec2 d=(sun.xy-u)/12.;vec2 p=u;float w=1.;vec3 s=vec3(0.);float jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*4375.5);p+=d*jt;for(int i=0;i<12;i++){s+=texture2D(b,p).rgb*w;w*=.9;p+=d;}col+=s*.05*rays*sun.z*smoothstep(1.1,.0,distance(u,sun.xy));}
col*=ex*tint;col=aces(col*1.05);float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,sat);col=pow(max(col,0.),vec3(con));col=mix(col,col*vec3(1.03,1.,.95)+vec3(0.,.004,.012),.6);
col*=1.-vig*smoothstep(.12,.62,r2);
if(frost>0.){vec3 n=texture2D(uNoise,u*vec2(2.4,1.5)).rgb;float e=smoothstep(.62-frost*.35,.95,sqrt(r2)*1.35+n.g*.35-n.b*.25);col=mix(col,vec3(.82,.91,1.),e*frost*.75);}
if(holo>0.||gg>0.){float sl=.5+.5*sin(vUv.y/px.y*1.6);float h=max(holo,gg);col=mix(col,(vec3(l)*vec3(.25,.95,1.15)+vec3(0.,.02,.04))*(.82+.18*sl),h*.85);col+=vec3(.05,.5,.6)*h*.12*step(.996,fract(vUv.y*3.-uTime*.4));}
col+=flash;col=mix(col,fadeC,fade);col=mix(col*12.92,1.055*pow(max(col,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,col));col+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*grain;gl_FragColor=vec4(col,1.);}`, { t: U(null), b: U(null), uNoise: G.uNoise, px: U(new T.Vector2()), uTime: G.uTime, ex: U(1), bl: U(.6), sat: U(1), con: U(1), vig: U(.3), gl: U(0), fade: U(0), rays: U(0), frost: U(0), heat: U(0), rain: U(0), grain: U(.03), holo: U(0), blurE: U(0), flash: U(0), tint: U(new C(1, 1, 1)), fadeC: U(new C(0, 0, 0)), sun: U(v()) });
  }
  size(w, h) {
    this.w = w; this.h = h; const d = Math.min(devicePixelRatio || 1, Q.dpr, Math.max(.8, Math.sqrt((Q.px || 2e6) / (w * h)))) * this.scale, W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.r.domElement.style.width = w + 'px'; this.r.domElement.style.height = h + 'px'; this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.rt) { this.rt.dispose(); this.bl.forEach(b => { b[0].dispose(); b[1].dispose(); }); }
    const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; this.rt = new T.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: Q.msaa }); this.bl = []; let a = W, b = H; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.bl.push([new T.WebGLRenderTarget(a, b, o), new T.WebGLRenderTarget(a, b, o)]); }
    this.mF.defines = Q.msaa ? {} : { FXAA: 1 }; this.mF.needsUpdate = true; this.W = W; this.H = H;
  }
  pass(m, to) { this.fsq.material = m; this.r.setRenderTarget(to || null); this.r.render(this.fsq, this.oc); }
  draw(dt) {
    const r = this.r, p = this.post, f = this.mF.uniforms, c = this.cam; c.updateMatrixWorld(); G.uCamW.value.copy(c.matrixWorld); r.info.reset(); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c);
    let s = this.rt.texture, sw = this.W, sh = this.H; for (let i = 0; i < this.bl.length; i++) { const u = this.mD.uniforms, q = this.bl[i][0]; u.t.value = s; u.px.value.set(1 / sw, 1 / sh); u.thr.value = i ? 0 : p.thr; this.pass(this.mD, q); s = q.texture; sw = q.width; sh = q.height; }
    for (let i = this.bl.length - 2; i >= 0; i--) { const u = this.mU.uniforms, lo = i === this.bl.length - 2 ? this.bl[i + 1][0] : this.bl[i + 1][1]; u.t.value = lo.texture; u.b.value = this.bl[i][0].texture; u.px.value.set(1 / lo.width, 1 / lo.height); this.pass(this.mU, this.bl[i][1]); }
    f.t.value = this.rt.texture; f.b.value = this.bl[0][1].texture; f.px.value.set(1 / this.W, 1 / this.H); f.ex.value = p.exp; f.bl.value = p.bloom * .34; f.sat.value = p.sat; f.con.value = p.con; f.vig.value = p.vig; f.gl.value = p.glitch; f.fade.value = p.fade; f.fadeC.value.copy(p.fadeC); f.frost.value = p.frost; f.heat.value = p.heat; f.rain.value = p.rain; f.grain.value = p.grain; f.holo.value = p.holo; f.blurE.value = p.blurE; f.flash.value = p.flash; f.tint.value.copy(p.tint);
    const q = this.sun2.copy(G.uSunDir.value).multiplyScalar(1000).add(c.position).project(c), on = q.z < 1 && Math.abs(q.x) < 1.6 && Math.abs(q.y) < 1.6; f.sun.value.set(q.x * .5 + .5, q.y * .5 + .5, on ? 1 : 0); f.rays.value = p.rays; this.pass(this.mF, null);
  }
  // دقة ديناميكية: تصغّر الصورة إذا كان التصغير يسرّع الجهاز فعلًا. إن لم ينفع (وضع الطاقة المنخفضة يثبّت السرعة على ٣٠) ترجع الصورة كاملة، وإذا خفّ المشهد تكبر من جديد
  adapt(ms) {
    if (ms > 250) return; this.avg = lerp(this.avg, ms, .04); this.at = (this.at || 0) + 1; if (this.at < 90 || this.lock) return; const s = this.scale, a = this.avg; let n = s, p = this.pb;
    if (a > 24) {
      this.calm = 0; if (this.up) { n = this.up; this.up = 0; this.wk = Math.min(8, (this.wk || 1) * 2); this.wt = performance.now() + 30000 * this.wk; }
      else if (p || !(this.cap && a < this.cap * 1.25)) { if (!p) p = this.pb = { s, a, k: 0 }; else if (a < p.a * .9) { p.s = s; p.a = a; p.k = 0; } if (p.k > 2 || s < .51) { n = p.s; this.cap = a; this.pb = null; } else { n = Math.max(.5, s * .86); p.k++; } }
    } else {
      this.pb = null; if (this.up) { this.up = 0; this.wk = 1; } if (a < 20) this.cap = 0; if (s < 1) { if (a < 14.5) n = Math.min(1, s * 1.1); else if (a < 18 && (this.calm = (this.calm || 0) + 1) > 500 && performance.now() > (this.wt || 0)) { this.calm = 0; this.up = s; n = Math.min(1, s * 1.16); } }
    }
    if (Math.abs(n - s) > .02) { this.scale = n; this.size(this.w, this.h); this.at = 0; }
  }
}
