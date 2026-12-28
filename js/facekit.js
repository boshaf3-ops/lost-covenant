// أدوات الوجه المشتركة بين اللعبة وصفحة التصميم: تشكيل الملامح، البشرة، العين، اللحية، والشعر شعرة شعرة
export const KEYS = ['noseW', 'noseL', 'noseP', 'noseB', 'eyeSize', 'eyeGap', 'eyeY', 'eyeOpen', 'browY', 'browTilt', 'browRidge', 'fore', 'mouthW', 'lips', 'mouthY', 'smile', 'jawW', 'chinL', 'chinP', 'cheek3', 'faceW'];
export const EYES = { brown: [[.19, .085, .022], [.062, .026, .010]], dark: [[.075, .032, .012], [.022, .010, .005]], hazel: [[.24, .15, .04], [.07, .07, .025]], green: [[.11, .18, .08], [.025, .07, .045]], grey: [[.17, .20, .23], [.05, .065, .085]] };
export const HAIRS = { black: 0x050303, brown: 0x26150b, lbrown: 0x4a2c14 };
export const STYLES = { none: 'بدون', mus: 'شنب فقط', sak: 'سكسوك', sakarid: 'سكسوك وعارض', arid: 'عارض فقط', full: 'لحية كاملة' };

const lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const line = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };

// حدود اللحية مقيسة على وجه المجسم
const MHI = [[0, 1.6850], [.008, 1.6868], [.030, 1.6795], [.040, 1.6660]], MLO = [[0, 1.6755], [.012, 1.6762], [.0250, 1.6710], [.0295, 1.6665]], LIP = [[0, 1.6515], [.012, 1.6525], [.022, 1.6570], [.0295, 1.6665]];
const GBOT = [[0, 1.6055], [.030, 1.6110], [.040, 1.6220]], OUT = [[1.604, .022], [1.613, .031], [1.627, .0355], [1.645, .0375], [1.662, .0392], [1.671, .0372], [1.679, .032], [1.688, .028]];
const TOP = [[0, 1.6505], [.022, 1.650], [.0295, 1.664], [.033, 1.669], [.042, 1.668], [.052, 1.678], [.060, 1.690], [.064, 1.703], [.066, 1.720], [.067, 1.740]], BOT = [[0, 1.606], [.030, 1.610], [.045, 1.620], [.055, 1.640], [.065, 1.668], [.074, 1.700]];

/** كثافة الشعر من 0 إلى 1 عند نقطة من وجه المجسم */
export function beard(x, y, z, c) {
  const ax = Math.abs(x), S = c.style; if (S === 'none' || ax > .08 || y < 1.585 || y > 1.742) return 0;
  const front = ss(.068, .076, z), lips = (1 - ss(.0285, .0300, ax)) * ss(-.0008, .0008, y - line(LIP, ax)) * (1 - ss(-.0008, .0008, y - line(MLO, ax)));
  const mw = .033 + .007 * c.mW, hiY = line(MHI, ax / (1 + .2 * c.mW)) + .0045 * c.mTh;
  const mus = S === 'arid' ? 0 : ss(-.0012, .0012, y - line(MLO, ax)) * (1 - ss(-.0009, .0009, y - hiY)) * (1 - ss(mw, mw + .004, ax)) * ss(.138, .145, z);
  let goat = 0;
  if (S === 'sak' || S === 'sakarid') {
    const w = line(OUT, y + .006 * c.chinD * (y < 1.62 ? 1 : 0)) * (1 + .28 * c.chinW), lim = c.connect ? line(MHI, ax) : line(LIP, ax) - .001;
    goat = (1 - ss(-.0009, .0009, y - lim)) * ss(-.0012, .0015, y - (line(GBOT, ax) - .007 * c.chinD)) * (1 - ss(-.0009, .0009, ax - w)) * front * (1 - lips);
  }
  let jaw = 0;
  const zn = y < 1.625 && ax < .03 ? .095 : lerp(.058, .090, ss(1.676, 1.704, y)), deep = ss(zn - .004, zn + .004, z), bot = line(BOT, ax) - .006 * c.chinD * (1 - ss(.02, .05, ax));
  if (S === 'sakarid' || S === 'arid') {
    const th = .012 + .008 * c.arid;
    const strip = (1 - ss(-.0015, .0015, y - (line(BOT, ax) + th))) * ss(.022, .030, ax);
    const burn = ss(.0665 - th * .55, .0680 - th * .55, ax) * (1 - ss(-.002, .002, y - 1.738));
    jaw = Math.max(strip, burn) * ss(-.002, .003, y - bot) * deep;
  }
  if (S === 'full') {
    const top = line(TOP, ax) + .014 * c.cheek * ss(.032, .05, ax) * (1 - ss(.062, .066, ax));
    jaw = (1 - ss(-.0022, .0022, y - top)) * ss(-.002, .003, y - bot) * deep;
  }
  return Math.max(mus, goat, jaw);
}

/** صورة صغيرة لحدود اللحية يقرؤها مظلل البشرة */
export function maskData(c, N = 384) {
  const d = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) { const y = 1.58 + .18 * (j + .5) / N; for (let i = 0; i < N; i++) d[j * N + i] = 255 * beard(-.08 + .16 * (i + .5) / N, y, .16, c); }
  return d;
}

const DEFS = KEYS.map((k, i) => `#define M_${k} uM[${i}]`).join('\n');
const MOVE = `uniform float uTime,uM[${KEYS.length}];
${DEFS}
float G2(vec2 d){return exp(-dot(d,d));}
vec3 lidMove(vec3 r){if(r.y<=1.73||r.y>=1.766||r.z<=.12)return vec3(0.);float ex=(abs(r.x)-.0305)/.0150,up=smoothstep(1.7392,1.7420,r.y)*(1.-smoothstep(1.7435,1.7560,r.y))*exp(-ex*ex*ex*ex),t=mod(uTime,4.7),bk=smoothstep(0.,.07,t)*(1.-smoothstep(.10,.21,t));float o=.0022*M_eyeOpen;return up*vec3(0.,o-(.0004+.0074*bk+o*bk),.0002+.0040*bk);}
vec3 feel(vec3 p){float br=pow(max(sin(uTime*.41)*sin(uTime*.23+1.7),0.),3.)*.0016,sm=smoothstep(.1,.8,sin(uTime*.29+.6))*.0014;vec2 b=vec2((abs(p.x)-.028)/.024,(p.y-1.755)/.011),m=vec2((abs(p.x)-.029)/.012,(p.y-1.666)/.010);float em=exp(-dot(m,m));return step(.11,p.z)*vec3(sign(p.x)*sm*.5*em,br*exp(-dot(b,b))+sm*em,0.);}
vec3 morph(vec3 p){if(p.y<1.57)return p;vec3 r=p;float x=r.x,y=r.y,ax=abs(x),s=sign(x),front=smoothstep(.04,.10,r.z),w;
w=G2(vec2(x/.022,(y-1.697)/.017))*smoothstep(.13,.155,r.z);p.x+=x*.5*M_noseW*w;p.y-=.006*M_noseL*w;p.z+=.008*M_noseP*w;
p.z+=.0045*M_noseB*G2(vec2(x/.009,(y-1.724)/.020))*step(.13,r.z);
vec2 e=vec2(x-s*.0305,y-1.741);w=(1.-smoothstep(.95,1.9,length(e/vec2(.0175,.0155))))*step(.11,r.z);p.xy+=e*.20*M_eyeSize*w;p.z+=(r.z-.135)*.20*M_eyeSize*w;
w=G2(vec2((ax-.031)/.026,(y-1.743)/.019))*front;p.x+=s*.0045*M_eyeGap*w;p.y+=.0045*M_eyeY*w;
w=G2(vec2((ax-.031)/.027,(y-1.756)/.0095))*step(.11,r.z);p.y+=(.0055*M_browY+.0045*M_browTilt*clamp((ax-.030)/.018,-1.,1.))*w;
p.z+=.0055*M_browRidge*G2(vec2(x/.048,(y-1.757)/.012))*front;p.z+=.009*M_fore*G2(vec2(x/.058,(y-1.787)/.022))*front;
w=G2(vec2(x/.034,(y-1.666)/.016))*step(.12,r.z);p.x+=x*.24*M_mouthW*w;p.y+=.0045*M_mouthY*G2(vec2(x/.036,(y-1.666)/.019))*step(.12,r.z);
w=G2(vec2(x/.026,(y-1.665)/.0125))*step(.13,r.z);p.y+=(y-1.6655)*.55*M_lips*w;p.z+=.0030*M_lips*w;
w=G2(vec2((ax-.029)/.013,(y-1.666)/.012))*step(.12,r.z);p.y+=.0048*M_smile*w;p.x+=s*.0016*M_smile*w;
p.x+=x*.17*M_jawW*(1.-smoothstep(1.650,1.700,y))*smoothstep(1.590,1.625,y)*front;
w=G2(vec2(x/.036,(y-1.617)/.022))*front;p.y-=.011*M_chinL*w;p.z+=.009*M_chinP*G2(vec2(x/.028,(y-1.624)/.020))*front;
w=G2(vec2((ax-.047)/.022,(y-1.692)/.025))*smoothstep(.07,.11,r.z);p.x+=s*.0042*M_cheek3*w;p.z+=.0046*M_cheek3*w;
p.x+=x*.075*M_faceW*smoothstep(1.59,1.64,y)*(1.-smoothstep(1.772,1.815,y));return p;}`;

/** مظلل الرؤوس: kind = 'skin' أو 'face' (العينان) أو 'hair' */
export const vertex = kind => s => s.replace('#include <common>', `#include <common>\nvarying vec3 vFp;${kind === 'hair' ? 'attribute vec3 aRoot;' : kind === 'scalp' ? 'attribute vec3 aRoot,aFlow;attribute vec2 aHd;varying vec3 vFlow;varying vec2 vHd;' : ''}\n${MOVE}`).replace('#include <begin_vertex>', `#include <begin_vertex>
vFp=position;${kind === 'scalp' ? 'vFlow=aFlow;vHd=aHd;' : ''}${kind === 'skin' ? 'transformed=morph(position+lidMove(position)+feel(position));' : kind === 'hair' || kind === 'scalp' ? 'transformed=morph(position+lidMove(aRoot)+feel(aRoot));' : 'transformed=morph(position);'}`);

const NOISE = `float fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const WRINKLE = `float ln(float d,float w){return exp(-d*d/(w*w));}
float sg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)+.0012*pow(abs(h-.45),3.);}
float wrinkles(vec3 P){if(P.z<.10||P.y<1.64||P.y>1.80)return 0.;float ax=abs(P.x),y=P.y,n=(fn(P*150.)-.5)*.0018,w=0.;
w+=(1.-smoothstep(.018,.042,ax))*smoothstep(.35,.7,fn(P*75.))*ln(y+n-1.7715-P.x*P.x*.9,.0010)*.35;
vec2 p=vec2(ax,y)+n*.3;
float u=ax-.0305;w+=ln(y+n*.4-(1.7298+u*u*13.),.0011)*(1.-smoothstep(.009,.019,abs(u)))*.45;
w+=(ln(sg(p,vec2(.0195,1.694),vec2(.0300,1.681)),.0017)+ln(sg(p,vec2(.0300,1.681),vec2(.0360,1.668)),.0017)*.6)*.45;
return min(w,1.2);}`;

const EYE = `if(vMapUv.x<.5&&vMapUv.y<.5){vec2 c=vMapUv-.25,d=c-uGaze;float r=length(d),R=.120,a=atan(d.y,d.x);
vec3 sc=vec3(.40,.31,.27)*(1.-.42*smoothstep(.15,.34,length(c)));sc=mix(sc,vec3(.30,.10,.08),smoothstep(.62,.80,fn(vec3(c*55.,1.)))*smoothstep(.15,.30,length(c))*.6);
float q=r/R,fib=fn(vec3(a*13.,q*4.,0.))*.65+fn(vec3(a*34.,q*9.,3.))*.35;
vec3 ir=mix(uIris,uIris2,smoothstep(.38,.85,q))*(.45+1.15*fib);ir*=1.-.78*smoothstep(.74,1.,q);ir=mix(ir,vec3(.004),1.-smoothstep(.36,.43,q));
diffuseColor.rgb=mix(ir,sc,smoothstep(.93,1.08,q));diffuseColor.rgb*=1.-.45*smoothstep(1.7381,1.7424,vFp.y);diffuseColor.rgb*=1.-uShade*.75;}
else diffuseColor.a=0.;`;

const SKIN = `{float px=length(fwidth(vFp)),k=1.-smoothstep(.0010,.0035,px),ax=abs(vFp.x),y=vFp.y;
diffuseColor.rgb*=1.+(fn(vFp*520.)-.5)*.13*k+(fn(vFp*1300.)-.5)*.09*k;
diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.93,.90),smoothstep(.45,.75,fn(vFp*48.)));
diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.82,.80),smoothstep(.66,.82,fn(vFp*210.+3.))*.30*k);
float bm=beardAt(vFp);diffuseColor.rgb*=mix(vec3(1.),uHairC*1.0+vec3(.043,.035,.033),bm*(.90+.10*fn(vFp*1100.)*k+.10*(1.-k)));
float nose=exp(-(ax*ax/.0003+(y-1.697)*(y-1.697)/.0002))*step(.15,vFp.z);diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.88,.86),nose);
vec2 ue=vec2((ax-.029)/.017,(y-1.7305)/.0055);diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.90,.90),exp(-dot(ue,ue))*step(.13,vFp.z));
float u=(ax-.0318)/.0112,top=1.7424-.0022*u*u;float lid=exp(-pow((y-top-.0003)/.00075,2.))*(1.-smoothstep(.95,1.25,abs(u)))*step(.135,vFp.z);
diffuseColor.rgb*=1.-.55*lid;
{float t=clamp((ax-.0125-.005*uBrow.z)/.0395,0.,1.),yc=1.7532+.0028*sin(t*3.6)-.0012*t*t+.0028*uBrow.x*sin(t*3.14),h=.0036*(1.+.6*uBrow.y)*(1.-.65*t*t);float br=exp(-pow((y-yc)/h,2.))*smoothstep(.010,.016,ax-.005*uBrow.z)*(1.-smoothstep(.046,.053,ax))*step(.12,vFp.z);diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.31,.29),br*(.55+.5*fn(vec3(vFp.x*900.,(y-ax*.3)*2600.,0.))));}
diffuseColor.rgb*=1.-wrinkles(vFp)*vec3(.08,.12,.13)*(.4+.6*k)*(1.+2.2*uAge);
diffuseColor.rgb*=uTone;
if(uScalp.x>0.)diffuseColor.rgb=mix(diffuseColor.rgb,uHairC*1.0+vec3(.035,.027,.024),scalpAt(vFp)*uScalp.x*(.75+.25*fn(vFp*900.)));
diffuseColor.rgb*=1.-uShade*.8*smoothstep(1.722,1.750,vFp.y);}`;

const MASK = `uniform sampler2D uMask;
float beardAt(vec3 P){if(abs(P.x)>.08||P.y<1.58||P.y>1.76)return 0.;float zn=P.y<1.625&&abs(P.x)<.03?.085:mix(.055,.088,smoothstep(1.676,1.704,P.y));return texture2D(uMask,vec2((P.x+.08)/.16,(P.y-1.58)/.18)).r*smoothstep(zn-.004,zn+.004,P.z);}`;

/** مظلل البكسلات للبشرة ('skin') أو العينين ('face') */
export const fragment = kind => src => {
  if (kind === 'scalp') return hairFrag(src);
  const face = kind === 'face';
  const s = src.replace('#include <common>', `#include <common>\nvarying vec3 vFp;${face ? 'uniform vec2 uGaze;uniform vec3 uIris,uIris2;uniform float uShade;' : 'uniform float uAge,uShade;uniform vec2 uScalp;uniform vec3 uTone,uHairC,uBrow;'}\n${NOISE}${face ? '' : '\n' + WRINKLE + '\n' + MASK + '\n' + SCALP_GL}`)
    .replace('#include <map_fragment>', `#include <map_fragment>\n${face ? EYE : SKIN}`);
  if (face) return s.replace('#include <color_fragment>', `#include <color_fragment>\nif(vMapUv.x>.5&&vMapUv.y<.5)diffuseColor.a=0.;`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vMapUv.x<.5&&vMapUv.y<.5)roughnessFactor=.14;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vMapUv.x<.5&&vMapUv.y<.5){vec2 g=vec2(vFp.x-sign(vFp.x)*.0305-uGaze.x*.05-.0014,vFp.y-1.7418);totalEmissiveRadiance+=smoothstep(.0008,.0003,length(g))*.22;}');
  return s.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor+(fn(vFp*240.)-.5)*.24-.04,.3,.9),1.,beardAt(vFp));')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float px=length(fwidth(vFp)),k=1.-smoothstep(.0008,.0028,px);if(k>0.){float h=k*(-wrinkles(vFp)*.00032*(1.+2.6*uAge)+(fn(vFp*640.)-.5)*.00011);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));}}`);
};

/** قيم المظللات لهذا التصميم. تُكتب فوق uniforms الموجودة إن مُرّرت */
export function uniforms(T, c, U = {}) {
  const set = (k, x) => (U[k] ||= { value: x }).value = x;
  set('uM', KEYS.map(k => c[k] || 0));
  const eye = EYES[c.eye] || EYES.brown; set('uIris', new T.Vector3(...eye[0])); set('uIris2', new T.Vector3(...eye[1]));
  set('uAge', c.age); const t = c.tone; set('uTone', t >= 0 ? new T.Vector3(1 - .42 * t, 1 - .48 * t, 1 - .52 * t) : new T.Vector3(1 - .10 * t, 1 - .16 * t, 1 - .22 * t));
  const hc = new T.Color(HAIRS[c.hair] ?? HAIRS.black); set('uHairC', new T.Vector3(hc.r, hc.g, hc.b));
  set('uBrow', new T.Vector3(c.browArch, c.browTh, c.browGap));
  U.uGaze ||= { value: new T.Vector2() };
  set('uHw', new T.Vector4(c.hwCover, c.hwBrim, c.hwWide, 0)); set('uRobe', new T.Vector3(c.robeLen, c.robeWide, c.capeLen));
  set('uShade', c.hwShade); set('uScalp', new T.Vector2({ none: 0, buzz: .62 }[c.hairStyle] ?? .85, c.hairLine));
  const data = maskData(c);
  if (U.uMask) { U.uMask.value.image.data.set(data); U.uMask.value.needsUpdate = true; }
  else { const N = Math.sqrt(data.length), tx = new T.DataTexture(data, N, N, T.RedFormat); tx.magFilter = tx.minFilter = T.LinearFilter; tx.needsUpdate = true; U.uMask = { value: tx }; }
  return U;
}

// حد الجفنين والحاجب مقيسة من المجسم: [|س|، ص، ع]
const UP = [[.0233, 1.7400, .1499], [.0269, 1.7415, .1516], [.0305, 1.7422, .1510], [.0353, 1.7424, .1518], [.0401, 1.7415, .1498], [.0430, 1.7404, .1464]];
const LO = [[.0245, 1.7356, .1492], [.0281, 1.7353, .1501], [.0329, 1.7348, .1511], [.0377, 1.7351, .1482], [.0420, 1.7361, .1440]];
const BROW = [[.0125, 1.7532, .1613], [.020, 1.7542, .1604], [.028, 1.7553, .1597], [.036, 1.7559, .1578], [.044, 1.755, .1536], [.052, 1.7527, .1466]];
const at = (L, k) => { const i = Math.min(L.length - 2, Math.floor(k * (L.length - 1))), t = k * (L.length - 1) - i; return L[i].map((a, j) => a + (L[i + 1][j] - a) * t); };

/** الرموش والحواجب */
export function lashGeo(T, head, c) {
  const P = [], R = [], N = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const side of [1, -1]) for (const [L, n, len, dy, curl, w] of [[UP, 52, .0050, -.0007, .0014, .00040], [LO, 26, .0024, -.0010, -.0002, .00022]])
    for (let i = 0; i < n; i++) {
      const k = (i + rnd() * .8) / n, r = at(L, k), l = len * (1 + .55 * c.lashL) * (.65 + .5 * rnd()) * (.6 + .4 * Math.sin(Math.PI * (.15 + .75 * k))), out = (k - .35) * .9 + (rnd() - .5) * .25;
      const a = [r[0], r[1], r[2] + .0001], m = [a[0] + out * l * .35, a[1] + dy, a[2] + l * .6], t = [a[0] + out * l * .7, a[1] + dy + curl, a[2] + l * .9];
      const q = (p, s) => [side * (p[0] + s), p[1], p[2]], h = w / 2;
      for (const p of [q(a, -h), q(a, h), q(m, h * .6), q(a, -h), q(m, h * .6), q(m, -h * .6), q(m, -h * .6), q(m, h * .6), q(t, 0)]) { P.push(...p); R.push(side * a[0], a[1], a[2]); N.push(0, .35, .94); }
    }
  const count = Math.round(230 * (1 + .7 * c.browD));
  for (const side of [1, -1]) for (let i = 0; i < count; i++) {
    const k = Math.pow(rnd(), 1.1), b = at(BROW, k), h = .0036 * (1 + .6 * c.browTh) * (1 - .65 * k * k), j = rnd() - .5, l = (.0034 + .0026 * rnd()) * (1 + .5 * c.browL), ang = lerp(1.25, -.35, Math.min(1, k * 1.25)) + (rnd() - .5) * .5 - j * .5;
    const o = [b[0] + .005 * c.browGap * (1 - k), b[1] + .0028 * c.browArch * Math.sin(Math.PI * k)];
    const a = [o[0], o[1] + j * h * 1.7, b[2] + .0007], e = [a[0] + Math.cos(ang) * l, a[1] + Math.sin(ang) * l * .7, at(BROW, Math.min(1, k + Math.cos(ang) * l / .04))[2] + .0014], w = .00017 * (1 + .25 * c.browTh);
    const d = [-Math.sin(ang) * w, Math.cos(ang) * w], q = (p, s) => [side * (p[0] + d[0] * s), p[1] + d[1] * s, p[2]];
    for (const p of [q(a, -1), q(a, 1), q(e, 0)]) { P.push(...p); R.push(side * a[0], a[1], a[2]); N.push(0, .35, .94); }
  }
  const g = new T.BufferGeometry(), n = P.length / 3; const f = (a, m) => g.setAttribute(m, new T.Float32BufferAttribute(a, 3)); f(P, 'position'); f(R, 'aRoot'); f(N, 'normal');
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : head), 4));
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : 1), 4));
  return g;
}

/** شعيرات اللحية والشارب على سطح البشرة، بأوزان عظامها نفسها */
export function beardGeo(T, src, c) {
  const A = src.attributes, ix = src.index.array, T3 = [], cum = []; let area = 0, seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const V = () => new T.Vector3(), a = V(), b = V(), cc = V(), e = V(), f = V(), n = V(), p = V(), d = V(), s = V(), tip = V(), hang = V().set(0, -1, .10).normalize();
  const B = (x, y, z) => beard(x, y, z, c);
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(A.position, ix[i]); b.fromBufferAttribute(A.position, ix[i + 1]); cc.fromBufferAttribute(A.position, ix[i + 2]);
    if (Math.min(a.y, b.y, cc.y) > 1.745 || Math.max(a.y, b.y, cc.y) < 1.583) continue;
    let w = 0; for (const [u, q, r] of [[.33, .33, .34], [.8, .1, .1], [.1, .8, .1], [.1, .1, .8]]) w += B(a.x * u + b.x * q + cc.x * r, a.y * u + b.y * q + cc.y * r, a.z * u + b.z * q + cc.z * r) / 4;
    if (w <= 0) continue;
    if (Math.abs(a.x + b.x + cc.x) < .09 && a.y + b.y + cc.y > 5.025 && a.z > .14) w *= 1.9; // الشارب أكثف من الخد
    area += e.subVectors(b, a).cross(f.subVectors(cc, a)).length() / 2 * w; T3.push(i); cum.push(area);
  }
  const P = [], R = [], N = [], J = [], W = [], count = Math.min(26000, Math.round(area * 3.6e6 * (1 + .6 * c.dens)));
  for (let k = 0, made = 0; k < count * 3 && made < count && area; k++) {
    const want = rnd() * area; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (cum[m] < want) lo = m + 1; else hi = m; }
    const t = [ix[T3[lo]], ix[T3[lo] + 1], ix[T3[lo] + 2]]; let u = rnd(), q = rnd(); if (u + q > 1) { u = 1 - u; q = 1 - q; } const bc = [1 - u - q, u, q];
    p.set(0, 0, 0); n.set(0, 0, 0); for (let j = 0; j < 3; j++) { p.addScaledVector(a.fromBufferAttribute(A.position, t[j]), bc[j]); n.addScaledVector(b.fromBufferAttribute(A.normal, t[j]), bc[j]); }
    if (B(p.x, p.y, p.z) < .35 + .5 * rnd()) continue; made++; n.normalize();
    const mu = p.y > line(MLO, Math.abs(p.x)) - .001 && Math.abs(p.x) < .034 + .007 * c.mW && p.z > .14;
    d.set(mu ? Math.sign(p.x) * .9 : 0, mu ? -.55 : -1, 0).addScaledVector(n, -d.dot(n)).normalize().addScaledVector(n, .32); d.x += (rnd() - .5) * .5; d.y += (rnd() - .5) * .35; d.normalize();
    // التطويل: يطول شعر الذقن أكثر من الخدين، ويتدلى
    const low = 1 - ss(1.625, 1.668, p.y), chin = low * Math.exp(-((p.x / .05) ** 2)), grow = mu ? .007 * c.mLong * ss(.008, .03, Math.abs(p.x)) : c.long * (.030 * chin + .005);
    const len = (mu ? .0030 : .0024) * (.7 + .6 * rnd()) + grow * (.6 + .5 * rnd());
    if (!mu && c.long > 0) d.lerp(hang, Math.min(.92, c.long * 2.2) * (.55 + .45 * low)).normalize();
    tip.copy(p).addScaledVector(d, len); s.crossVectors(d, n).normalize().multiplyScalar(.00024);
    const near = t[bc.indexOf(Math.max(...bc))];
    for (const o of [e.copy(p).sub(s), f.copy(p).add(s), tip]) { P.push(o.x, o.y, o.z); R.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); for (let j = 0; j < 4; j++) { J.push(A.skinIndex ? A.skinIndex.getComponent(near, j) : 0); W.push(A.skinWeight ? A.skinWeight.getComponent(near, j) : 0); } }
  }
  const g = new T.BufferGeometry(), set = (x, name, size = 3) => g.setAttribute(name, new T.Float32BufferAttribute(x, size)); set(P, 'position'); set(R, 'aRoot'); set(N, 'normal'); set(W, 'skinWeight', 4);
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(J, 4));
  return g;
}

// ————————————————— غطاء الراس والثياب —————————————————
const ROBES = { robe: 1, thobe: 1, qamis: 1, bisht: 2, cape: 2, rida: 2, izar: 1, izarh: 1 };
// الأزياء الفخمة التي غطاؤها نازل على الجبهة أصلًا لا تُشدّ (أو تُشدّ قليلًا)، وإلا غطّى القماش العينين
const FITLOW = { fit_12: 0, fit_23: 0, fit_06: .7, fit_33: .25, fit_34: .25, fit_36: .25 };
/** [نوع التشكيل، قوة النزول، طي الطرف] لقطعة اسمها tag، وhard للمعدن: الخوذة عند الحاجب أصلًا فلا تنزل */
export const pieceOf = (T, tag, hard) => { const fit = /^fit/.test(tag); return new T.Vector3(ROBES[tag] || 0, hard ? 0 : fit ? FITLOW[tag] ?? 1.45 : 1, fit ? 0 : 1); };
const HW = `uniform vec4 uHw;uniform vec3 uRobe;uniform vec3 uPiece;
vec3 hwear(vec3 p){
if(p.y>1.66){vec3 o=p;float front=smoothstep(mix(.095,.035,uPiece.z),mix(.140,.11,uPiece.z),o.z)*(1.-smoothstep(.095,.155,abs(o.x)));
 p.x*=1.+.17*uHw.z*smoothstep(1.66,1.75,o.y)*(uPiece.z<.5&&uPiece.y<.5?.5:1.);
 float low=front*smoothstep(1.738,1.778,o.y)*(1.-smoothstep(1.855,1.925,o.y))*uPiece.y;p.y-=.042*uHw.x*low;
 float rim=front*smoothstep(1.792,1.862,o.y)*smoothstep(.128,.185,o.z)*uPiece.y*uPiece.z;p.y-=.082*uHw.y*rim;p.z+=.024*uHw.y*rim;
 float moved=o.y-p.y+abs(o.x)-abs(p.x);if(moved>.002){vec3 c0=vec3(0.,1.755,.066),q=(p-c0)/vec3(.082,.100,.104);float d=length(q),t=min(length((o-c0)/vec3(.082,.100,.104)),1.14-(1.14-d)*.35);if(d<t)p=mix(p,c0+(p-c0)*(t/max(d,.3)),smoothstep(.002,.012,moved));}
 if(uPiece.z<.5){float e=(1.-smoothstep(.022,.045,abs(o.y-1.733)))*(1.-smoothstep(.022,.045,abs(o.z-.040)));p.x=sign(o.x)*mix(abs(p.x),max(abs(p.x),min(abs(o.x),.097)),e);}}
if(uPiece.x>.5&&p.y<1.02){float t=smoothstep(1.02,.62,p.y);
 if(uPiece.x<1.5){p.y=max(.05,p.y-(1.02-p.y)*.24*uRobe.x);p.x*=1.+.22*uRobe.y*t;p.z=.02+(p.z-.02)*(1.+.22*uRobe.y*t);}}
if(uPiece.x>1.5&&p.y<1.30){p.y=max(.05,p.y-(1.30-p.y)*.28*uRobe.z);float t=smoothstep(1.02,.62,p.y);p.x*=1.+.18*uRobe.y*t;}
return p;}`;
/** يضيف تشكيل غطاء الراس والثياب لمظلل رؤوس قطعة قماش */
export const clothVertex = s => s.replace('#include <common>', '#include <common>\n' + HW).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=hwear(transformed);');

// ————————————————— شعر الراس —————————————————
// كتلة متماسكة فوق الفروة، خطوط الخصل فيها مرسومة في المظلل، وشعيرات قليلة تكسر حافتها
export const HAIRSTYLES = { none: 'أصلع', buzz: 'حليق خفيف', crop: 'قصير', side: 'فرقة على جنب', back: 'مسرّح لورا', quiff: 'مرفوع من قدّام', curly: 'مجعّد', long: 'طويل' };
// خط منابت الشعر: أدنى ارتفاع للشعر من ورا الرقبة إلى الجبهة (بدلالة العمق)، ويلتف فوق الأذن
const HL = [[-.060, 1.668], [0, 1.676], [.030, 1.700], [.048, 1.752], [.078, 1.752], [.090, 1.734], [.104, 1.742], [.114, 1.776], [.125, 1.795], [.140, 1.806]];
const hairDist = (x, y, z, hl) => { const l = line(HL, z), ear = ss(0, .018, z) * (1 - ss(.066, .082, z)); return y - lerp(l, Math.max(l, 1.768), ear) - .016 * hl * ss(.10, .14, z) - .007 * ss(.022, .055, Math.abs(x)) * ss(.11, .14, z); };
const scalp = (x, y, z, hl) => ss(-.004, .004, hairDist(x, y, z, hl));
const SCALP_GL = `float scLine(float x){float r=${HL[0][1].toFixed(4)};${HL.slice(1).map((p, i) => `r=mix(r,${p[1].toFixed(4)},clamp((x-(${HL[i][0].toFixed(4)}))/${(p[0] - HL[i][0]).toFixed(4)},0.,1.));`).join('')}return r;}
float scalpAt(vec3 P){if(P.y<1.64)return 0.;float l=scLine(P.z),e=smoothstep(0.,.018,P.z)*(1.-smoothstep(.066,.082,P.z));return smoothstep(-.004,.004,P.y-mix(l,max(l,1.768),e)-.016*uScalp.y*smoothstep(.10,.14,P.z)-.007*smoothstep(.022,.055,abs(P.x))*smoothstep(.11,.14,P.z));}`;

const hairFrag = s => s.replace('#include <common>', `#include <common>\nvarying vec3 vFp,vFlow;varying vec2 vHd;\n${NOISE}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
float hS,hC;{vec3 q=vFp-vec3(0.,1.75,.05),F=vFlow;float l=length(F),far=smoothstep(.0007,.0022,length(fwidth(vFp)));if(l>.2){F/=l;q-=F*dot(q,F)*.91;}
hS=fn(q*900.)*.6+fn(q*2100.+7.)*.4;hC=fn(q*270.+3.);
if(vHd.x+(hS-.5)*.014+(hC-.5)*.007<0.)discard;
if(vHd.y<.97&&hS*.75+fn(vFp*1500.)*.25>.28+vHd.y*.55)discard;
hS=mix(hS,.5,far);diffuseColor.rgb*=.30+2.3*hS*hS+.9*(hC-.5);}`)
  .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float h=(hS*.55+hC*.8)*.0011;vec3 px_=dFdx(-vViewPosition),py_=dFdy(-vViewPosition),r1=cross(py_,normal),r2=cross(normal,px_);float det=dot(px_,r1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));}`);

/** شعر الرأس فوق فروة هذا الرأس، كله على عظمة الراس */
export function hairGeo(T, src, head, c) {
  const g = new T.BufferGeometry(), S = c.hairStyle;
  const P = [], N = [], R = [], F = [], H = [], C = [];
  const finish = () => {
    const set = (x, name, size = 3) => g.setAttribute(name, new T.Float32BufferAttribute(x, size)), m = P.length / 3; set(P, 'position'); set(N, 'normal'); set(R, 'aRoot'); set(F, 'aFlow'); set(H, 'aHd', 2); set(C, 'color');
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array.from({ length: m * 4 }, (_, i) => i % 4 ? 0 : head), 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(Array.from({ length: m * 4 }, (_, i) => i % 4 ? 0 : 1), 4));
    return g;
  };
  if (S === 'none') return finish();
  const A = src.attributes, ix = src.index.array, V = () => new T.Vector3(), hl = c.hairLine;
  let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // نقاط الفروة ملحومة (خياطات الخامة تكررها)، ثم تُقسَّم المثلثات مرة ليَنعُم السطح
  const verts = [], weld = new Map(), mids = new Map();
  const vert = i => { const p = V().fromBufferAttribute(A.position, i), k = p.toArray().map(x => Math.round(x * 2e4)).join(); let j = weld.get(k); if (j === undefined) { j = verts.length; weld.set(k, j); verts.push({ p, n: V().fromBufferAttribute(A.normal, i) }); } return j; };
  const mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; let j = mids.get(k); if (j === undefined) { j = verts.length; mids.set(k, j); verts.push({ p: verts[a].p.clone().add(verts[b].p).multiplyScalar(.5), n: verts[a].n.clone().add(verts[b].n).normalize() }); } return j; };
  const tris = [];
  for (let i = 0; i < ix.length; i += 3) {
    const t = [ix[i], ix[i + 1], ix[i + 2]], ys = t.map(k => A.position.getY(k)); if (Math.max(...ys) < 1.655 || !t.some(k => hairDist(A.position.getX(k), A.position.getY(k), A.position.getZ(k), hl) > -.009)) continue;
    const [a, b, d] = t.map(vert), ab = mid(a, b), bd = mid(b, d), da = mid(d, a);
    tris.push([a, ab, da], [ab, b, bd], [da, bd, d], [ab, bd, da]);
  }
  // سماكة كل نقطة واتجاه خصلها حسب القصّة: [أساس، زيادة القمة، زيادة المقدمة]
  const [t0, t1, t2] = { buzz: [.0009, 0, 0], crop: [.0038, .0035, .002], side: [.0055, .0090, .004], back: [.0055, .0085, .005], quiff: [.0050, .0090, .024], curly: [.0100, .0070, .002], long: [.0090, .0050, .002] }[S];
  const vol = Math.max(.2, 1 + .8 * c.hairVol), len = c.hairLen;
  for (const v of verts) {
    const { p, n } = v, d = hairDist(p.x, p.y, p.z, hl), top = ss(1.780, 1.830, p.y), front = ss(.070, .130, p.z) * ss(1.772, 1.800, p.y), sides = 1 - top, sx = Math.sign(p.x - .028) || 1;
    const fade = S === 'long' || S === 'buzz' ? 0 : c.hairFade * (1 - ss(1.705, 1.800, p.y)) * (1 - front);
    let th = t0 + (t1 * top + t2 * front) * (1 + .45 * len);
    if (S === 'side') th *= (1 - .75 * Math.exp(-(((p.x - .028) / .0045) ** 2)) * ss(1.79, 1.82, p.y)) * (1 + .3 * ss(.028, -.02, p.x) * top);
    if (S === 'curly') th += .0045 * Math.sin(p.x * 310 + Math.sin(p.y * 190) * 2) * Math.sin(p.y * 280 + p.z * 90) * Math.sin(p.z * 300 + p.x * 70);
    if (S === 'long' || S === 'crop') th *= 1 + .2 * len;
    th = Math.max(.0006, th * vol * (1 - .85 * fade) * ss(-.002, S === 'quiff' && front > .5 ? .012 : .020, d));
    v.q = p.clone().addScaledVector(n, th);
    if (S === 'quiff') { v.q.y += .010 * front * vol * ss(0, .012, d); v.q.z -= .004 * front; }
    const f = V();
    if (S === 'buzz') f.set(0, -.5, .5);
    else if (S === 'crop') f.set(0, -sides - .15, .2 + top);
    else if (S === 'side') f.set(sx * top, -.3 - .6 * sides, .15 * top - .55 * sides);
    else if (S === 'back') f.set(p.x * 1.5, -.15 - .25 * sides, -1);
    else if (S === 'quiff') f.set(p.x * 1.5, front * 1.2 - .3 * sides, -1 + .45 * front);
    else if (S === 'long') f.set((Math.sign(p.x) || 1) * top, -.35 - sides, -.3);
    if (f.lengthSq()) f.addScaledVector(n, -f.dot(n)).normalize();
    v.f = f; v.d = d; v.dens = S === 'buzz' ? .55 : 1 - .95 * fade;
  }
  // اتجاه ضوء السطح من شكله الجديد
  const nn = verts.map(() => V()), e = V(), h = V();
  for (const [a, b, d] of tris) { e.subVectors(verts[b].q, verts[a].q); h.subVectors(verts[d].q, verts[a].q); e.cross(h); nn[a].add(e); nn[b].add(e); nn[d].add(e); }
  nn.forEach((x, i) => x.normalize().lerp(verts[i].n, .25).normalize());
  const push = (p, n, root, f, d, dens, tint) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); R.push(root.x, root.y, root.z); F.push(f.x, f.y, f.z); H.push(d, dens); C.push(tint, tint, tint); };
  const cum = []; let area = 0;
  for (const t of tris) {
    for (const i of t) { const v = verts[i]; push(v.q, nn[i], v.p, v.f, v.d, v.dens, 1); }
    const [a, b, d] = t.map(i => verts[i]); e.subVectors(b.q, a.q); h.subVectors(d.q, a.q); area += e.cross(h).length() / 2 * ss(-.002, .012, (a.d + b.d + d.d) / 3); cum.push(area);
  }
  // شعيرات فوق الكتلة: [العدد، القطع، الطول، العرض]
  const fuzz = { buzz: null, crop: [3500, 1, .0075, .0006], side: [3200, 2, .016, .0007], back: [3200, 2, .018, .0007], quiff: [3600, 2, .018, .0007], curly: [4500, 4, .022, .0009], long: [3600, 7, .175, .0050] }[S];
  if (!fuzz || !area) return finish();
  // شبكة لنقاط الرأس: بها يبقى الشعر المتدلي فوق الجلد ولا يدخل فيه
  const cell = .014, grid = new Map(), key = (i, j, k) => (i + 64) * 16384 + (j * 128) + k + 64;
  for (let i = 0; i < A.position.count; i++) { const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i); if (y < 1.42 || Math.abs(x) > .16) continue; const k = key(Math.floor(x / cell), Math.floor(y / cell), Math.floor(z / cell)); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const gv = V(), gn = V(), q = V(), keepOut = (pt, off) => {
    const I = Math.floor(pt.x / cell), J = Math.floor(pt.y / cell), K = Math.floor(pt.z / cell); let best = -1, bd = 1e9;
    for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (let k = K - 1; k <= K + 1; k++) for (const v of grid.get(key(i, j, k)) || []) { const dx = A.position.getX(v) - pt.x, dy = A.position.getY(v) - pt.y, dz = A.position.getZ(v) - pt.z, r = dx * dx + dy * dy + dz * dz; if (r < bd) { bd = r; best = v; } }
    if (best < 0) return; gv.fromBufferAttribute(A.position, best); gn.fromBufferAttribute(A.normal, best); const depth = q.subVectors(pt, gv).dot(gn); if (depth < off) pt.addScaledVector(gn, off - depth);
  };
  const [count, seg, len0, wid] = fuzz, zero = V(), side = V(), d = V(), at = V(), n = V(), root = V(), q0 = V(), q1 = V();
  for (let s = 0; s < count; s++) {
    const want = rnd() * area; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (cum[m] < want) lo = m + 1; else hi = m; }
    const [va, vb, vc] = tris[lo].map(i => verts[i]); let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; } const bc = [1 - u - w, u, w];
    at.set(0, 0, 0); n.set(0, 0, 0); root.set(0, 0, 0); d.set(0, 0, 0); let dist = 0, dens = 0; [va, vb, vc].forEach((v, j) => { at.addScaledVector(v.q, bc[j]); n.addScaledVector(v.n, bc[j]); root.addScaledVector(v.p, bc[j]); d.addScaledVector(v.f, bc[j]); dist += v.d * bc[j]; dens += v.dens * bc[j]; });
    if (dist < .001 || dens < .5 && rnd() > dens) continue; if (S === 'long' && root.z > .072) continue; n.normalize(); // خصل المقدمة لا تنزل على الوجه
    const lock = S === 'long', L = len0 * (.7 + .6 * rnd()) * (1 + .6 * len) * (lock ? 1 : .4 + .6 * ss(0, .025, dist) * dens), tint = .7 + .7 * rnd();
    d.x += (rnd() - .5) * .35; d.y += (rnd() - .5) * .25; d.z += (rnd() - .5) * .35;
    if (S === 'curly') d.set(rnd() - .5, rnd() - .5, rnd() - .5).addScaledVector(n, -n.dot(d));
    d.normalize(); if (!lock) d.addScaledVector(n, S === 'curly' ? .5 : .22).normalize();
    const pts = [at.clone().addScaledVector(n, -.001)], phase = rnd() * 6.28;
    for (let k = 1; k <= seg; k++) {
      at.addScaledVector(d, L / seg);
      if (S === 'curly') { side.crossVectors(d, n).normalize(); const w2 = phase + k * 2.3; at.addScaledVector(side, Math.cos(w2) * .0032).addScaledVector(n, Math.sin(w2) * .0022); }
      if (lock) { keepOut(at, .006 + .004 * rnd()); d.y -= 2.2 / seg; d.x *= .8; d.z = d.z * .8 - (at.z > .07 ? .25 : 0); d.normalize(); }
      pts.push(at.clone());
    }
    for (let k = 0; k < seg; k++) {
      side.subVectors(pts[k + 1], pts[k]).cross(n).normalize();
      const w0 = wid / 2 * (1 - k / seg * .6), w1 = k === seg - 1 ? 0 : wid / 2 * (1 - (k + 1) / seg * .6);
      const a = q0.copy(pts[k]).addScaledVector(side, -w0).clone(), b = q0.copy(pts[k]).addScaledVector(side, w0).clone(), cc = q1.copy(pts[k + 1]).addScaledVector(side, w1).clone();
      const quad = [a, b, cc]; if (w1) quad.push(a, cc, q1.copy(pts[k + 1]).addScaledVector(side, -w1).clone());
      for (const o of quad) push(o, nn[tris[lo][0]], root, lock ? zero.set(0, -1, 0) : zero.set(0, 0, 0), 1, 1, tint);
    }
  }
  return finish();
}
