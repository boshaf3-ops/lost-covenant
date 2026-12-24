// البحر: أمواج جيرستنر برغوة وانعكاس، وأثر السفينة
import { T, G, C, v, clamp, lerp, smooth, Q, SKYF } from './core.js';
const WV = [[.92, .39, 34, .42], [.55, .83, 21, .30], [-.3, .95, 13.5, .2], [.99, -.12, 8.3, .125], [.2, -.98, 5.1, .072], [-.8, -.6, 3.2, .042]];
const GW = 9.81;
export class Sea {
  constructor(E, o = {}) {
    this.E = E; this.lv = o.level || 0; this.amp = { value: o.amp ?? 1 }; this.steep = .62; const N = Q.level === 2 ? 300 : Q.level ? 220 : 150, R = o.R || 1800, P = [], I = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const f = t => { const s = t * 2 - 1, a = Math.abs(s); return Math.sign(s) * (a * .10 + Math.pow(a, 4.2) * .90) * R; }; P.push(f(i / N), 0, f(j / N)); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; I.push(a, c, b, b, c, d); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
    const W = WV.map(([x, z, l, a]) => { const d = Math.hypot(x, z), k = 2 * Math.PI / l; return `w(vec2(${(x / d).toFixed(4)},${(z / d).toFixed(4)}),${k.toFixed(5)},${a.toFixed(4)},${Math.sqrt(GW * k).toFixed(4)});`; }).join('');
    this.u = { ...G, uAmp: this.amp, uShip: { value: new T.Vector4(0, 0, 0, 0) }, uDir: { value: new T.Vector2(0, 1) }, uDeep: { value: new C('#06283a') }, uShal: { value: new C('#1f7f86') }, uShore: { value: null }, uSB: { value: new T.Vector4(0, 0, 1, 0) }, uLv: { value: this.lv } };
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, fog: false, vertexShader: `uniform float uTime,uAmp,uLv;uniform vec4 uShip;uniform vec2 uDir;varying vec3 vP;varying vec3 vN;varying float vF;varying vec2 vB;void main(){vec3 o=(modelMatrix*vec4(position,1.)).xyz;vec2 p=o.xz;vB=p;vec3 q=vec3(0.),t=vec3(1.,0.,0.),b=vec3(0.,0.,1.);float D=distance(p,cameraPosition.xz),fd=1./(1.+D*D*.0000022);float j=0.;
#define w(d,k,a,sp) {float A=(a)*uAmp*fd;float f=(k)*dot(d,p)-(sp)*uTime;float S=sin(f),Cc=cos(f);float qk=.62;q.xz+=d*(qk*A*Cc);q.y+=A*S;t+=vec3(-d.x*d.x*qk*(k)*A*S,d.x*(k)*A*Cc,-d.x*d.y*qk*(k)*A*S);b+=vec3(-d.x*d.y*qk*(k)*A*S,d.y*(k)*A*Cc,-d.y*d.y*qk*(k)*A*S);j+=qk*(k)*A*S;}
${W}vec3 P=vec3(o.x+q.x,uLv+q.y,o.z+q.z);vP=P;vN=normalize(cross(b,t));vF=j;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`, fragmentShader: `${SKYF}varying vec3 vP,vN;varying float vF;varying vec2 vB;uniform sampler2D uNoise,uShore;uniform vec4 uShip,uSB;uniform vec2 uDir;uniform vec3 uDeep,uShal;uniform float uAmp,uLv;uniform vec4 uWind;
float nh(vec2 p){return texture2D(uNoise,p).r*.6+texture2D(uNoise,p*2.7+.3).g*.4;}
void main(){vec3 V=normalize(cameraPosition-vP);float D=distance(cameraPosition,vP);vec2 p=vB;float t=uTime;vec2 e=vec2(.004,0.);float k=clamp(1.-D/900.,.08,1.);vec2 a=p*.055+vec2(t*.021,t*.013),b=p*.021-vec2(t*.011,-t*.016),c=p*.19+vec2(-t*.05,t*.034);
vec2 g=vec2(nh(a+e.xy)-nh(a-e.xy),nh(a+e.yx)-nh(a-e.yx))*.62+vec2(nh(b+e.xy)-nh(b-e.xy),nh(b+e.yx)-nh(b-e.yx))*.8+vec2(nh(c+e.xy)-nh(c-e.xy),nh(c+e.yx)-nh(c-e.yx))*.40*smoothstep(120.,10.,D);
vec3 N=normalize(vN+vec3(-g.x,0.,-g.y)*(1.6+uAmp*.7)*k);if(dot(N,V)<.02)N=normalize(N+V*.12);
float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=mix(F,F*.72,smoothstep(300.,1200.,D));vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=skyBase(R);
float dp=9.;if(uSB.w>.5){dp=texture2D(uShore,(vP.xz-uSB.xy)/uSB.z+.5).r*12.;}
vec3 amb=skyBase(vec3(0.,1.,0.))*.65+uHor*.35;float sl=max(uSunDir.y,0.);vec3 base=mix(uShal*1.15,uDeep,smoothstep(0.,7.,dp));vec3 wc=base*(amb*1.05+uSunCol*sl*.55);
float cr=clamp(vF*1.6+.25,0.,1.);float ss=pow(max(dot(V,-normalize(uSunDir*vec3(1.,-.1,1.)+N*.35)),0.),3.);wc+=uShal*uSunCol*ss*cr*.85;wc+=uShal*amb*cr*.16;
vec3 col=mix(wc,sky,F);vec3 H=normalize(uSunDir+V);float s1=pow(max(dot(N,H),0.),420.)*9.+pow(max(dot(N,H),0.),70.)*.5;col+=uSunCol*s1*smoothstep(-.02,.05,uSunDir.y)*(.25+F*3.);
float fn=texture2D(uNoise,p*.085+vec2(t*.012,0.)).r*.55+texture2D(uNoise,p*.31-vec2(0.,t*.02)).g*.45;float fc=texture2D(uNoise,p*.6).b;float fo=smoothstep(.50,.92,vF*1.25+fn*.62-.12*(1.-min(uAmp,1.)))*smoothstep(.2,1.,uAmp);
if(uSB.w>.5){float sw=sin(dp*2.6-t*1.1+fn*4.);fo=max(fo,smoothstep(1.5,.0,dp)*smoothstep(-.1,.9,sw*.5+fn*.9)*.95);fo=max(fo,smoothstep(.28,.05,dp)*.9);}
if(uShip.w>.0){vec2 r=vP.xz-uShip.xy;float al=dot(r,uDir),ac=dot(r,vec2(-uDir.y,uDir.x));float bk=-al;float ln=abs(ac);float hull=smoothstep(3.4,2.2,length(vec2(ac,max(0.,abs(al)-8.))));float wk=step(-9.,bk)*exp(-max(bk,0.)*.016)*(smoothstep(1.7,.0,abs(ln-2.2-max(bk+8.,0.)*.21))*.95+smoothstep(2.6+max(bk,0.)*.03,.2,ln)*step(6.,bk)*.75);fo=max(fo,(wk*(.45+fn*.9)+hull*.75)*uShip.w);}
fo*=.55+.6*fn;fo=clamp(fo*(.75+.5*fc),0.,1.);vec3 fcOl=(amb*.95+uSunCol*(.35+.5*sl))*.92;col=mix(col,fcOl,fo);
float al=1.;if(uSB.w>.5)al=clamp(smoothstep(0.,2.2,dp)*.93+.2*F+fo,0.,1.)*smoothstep(-.02,.04,dp);
float fg=1.-exp(-D*(uFogDen*1.3+.00045));vec3 vd=-V;vec3 fcl=skyBase(vec3(vd.x,max(vd.y,.015),vd.z));col=mix(col,fcl,clamp(fg,0.,1.));
if(uScan.w>0.){float sd=abs(distance(vP,uScan.xyz)-uScan.w);col+=vec3(.1,.8,1.)*smoothstep(2.,.0,sd)*.7;}
gl_FragColor=vec4(col,al);}` })); this.m.frustumCulled = false; this.m.renderOrder = 6; E.scene.add(this.m);
  }
  /** خريطة عمق من الأرض للشاطئ */
  shore(g, cx, cz, size, n = 256) { const d = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = clamp((this.lv - g.y(cx + (i / (n - 1) - .5) * size, cz + (j / (n - 1) - .5) * size)) / 12, -.1, 1); const h = new Uint16Array(n * n); for (let i = 0; i < d.length; i++) h[i] = T.DataUtils.toHalfFloat(d[i]); const t = new T.DataTexture(h, n, n, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; this.u.uShore.value = t; this.u.uSB.value.set(cx, cz, size, 1); }
  /** ارتفاع الموج عند نقطة (للسفينة والسباحة) */
  y(x, z, t = G.uTime.value) { let h = 0, dx = 0, dz = 0; for (const [a, b, l, A] of WV) { const d = Math.hypot(a, b), X = a / d, Z = b / d, k = 2 * Math.PI / l, f = k * (X * x + Z * z) - Math.sqrt(GW * k) * t; h += A * this.amp.value * Math.sin(f); const c = k * A * this.amp.value * Math.cos(f); dx += X * c; dz += Z * c; } this.dx = dx; this.dz = dz; return this.lv + h; }
  update(cam) { this.m.position.set(Math.round(cam.position.x / 4) * 4, 0, Math.round(cam.position.z / 4) * 4); this.m.updateMatrixWorld(); }
  dispose() { this.E.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); if (this.u.uShore.value) this.u.uShore.value.dispose(); }
}
