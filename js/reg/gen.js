// أرض عامة: سهول وجبال وأودية وطرق
import { clamp, lerp, smooth, rng } from '../core.js';
import { noise, fbm, ridge, mount, path } from '../ground.js';
import { L } from '../build.js';
export const PAL = {
  sand: { lay: [L.sand, L.dirt, L.stones, L.gravel], sc: [5, 3.4, 4.4, 3.8], tint: ['#d2b083', '#b99a6d', '#94795a', '#b8946a'], rock: { lay: L.rock, tint: '#806953', sc: 11 } },
  hijaz: { lay: [L.gravel, L.dirt, L.stones, L.sand], sc: [3.8, 3.2, 4.2, 5], tint: ['#b0906a', '#bfa07a', '#8a735a', '#cdaa7e'], rock: { lay: L.rock, tint: '#77634f', sc: 10 } },
  farm: { lay: [L.dirt, L.grass, L.stones, L.gravel], sc: [3.4, 3.2, 4.2, 3.6], tint: ['#b3936a', '#8c9a5a', '#7d6d58', '#b0926c'], rock: { lay: L.rock, tint: '#5d5047', sc: 9 } },
  taif: { lay: [L.dirt, L.grass, L.stones, L.gravel], sc: [3.4, 3.2, 4, 3.4], tint: ['#a98a64', '#86935a', '#8f8273', '#a8916f'], rock: { lay: L.rock, tint: '#94867a', sc: 9 } }
};
export const land = o => { const s = o.seed || 3, RD = o.roads || [], FL = o.flat || [], MT = o.mt || []; return {
  half: 300, step: 1.8, far: 2400, bound: 230, town: 0, ...PAL[o.pal || 'sand'], ...o, ROAD: RD,
  h(x, z) { const r = Math.hypot(x, z); let y = fbm(x * .008 + s, z * .008 - s, 4) * (o.amp ?? 7); if (o.dune) y += Math.max(0, noise(x * .021 + s, z * .013)) * o.dune; if (r < 700) for (const m of MT) y += mount(x, z, ...m); for (const [a, b, R, h = 0, e = R * .7] of FL) { const d = Math.hypot(x - a, z - b); if (d < R + e) y = lerp(h, y, smooth(R, R + e, d)); } if (o.hx) y = o.hx(x, z, y); const f = smooth(280, 900, r); if (f > 0) y += f * ridge(x * .0015 + s, z * .0015, 5) * (o.ring ?? 200) * smooth(300, 1500, r); return y + noise(x * .15, z * .15) * .10; },
  w(x, z, y, ny) { if (o.wx) return o.wx(x, z, y, ny); let d = 99; if (Math.hypot(x, z) < 300) for (const p of RD) d = Math.min(d, path(x, z, p)); const rd = smooth(4.2, 1.4, d + noise(x * .3, z * .3) * 1.2), g = o.green ? clamp(o.green(x, z) * 1.25) : clamp(fbm(x * .02 + s, z * .02, 3) * 1.5), st = clamp(smooth(.96, .85, ny)); return o.green ? [clamp(1 - Math.max(st, g) + rd), g * (1 - st) * (1 - rd), st * (1 - rd), smooth(.15, .5, noise(x * .04, z * .04 + 8)) * (1 - st) * .7] : [1 - Math.max(st, g * .6, rd), Math.max(g * .6 * (1 - st), rd), st * (1 - rd), smooth(.2, .5, noise(x * .03, z * .03 + 8)) * (1 - st) * .7]; }
}; };
/** يملأ منطقة بخيام */
export const tents = (W, K, n, o) => { const r = rng(o.seed || 5), P = []; for (const [x, z] of o.fires || []) W.houses.push({ x, z, R: 2.4 }); for (let i = 0; i < n * 12 && P.length < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * o.R, x = o.x + Math.cos(a) * d * (o.sx || 1), z = o.z + Math.sin(a) * d * (o.sz || 1); if (P.some(p => Math.hypot(p[0] - x, p[1] - z) < (o.gap || 9)) || (o.ok && !o.ok(x, z)) || W.houses.some(h => Math.hypot(h.x - x, h.z - z) < h.R + 4)) continue; const ry = o.ry != null ? o.ry + r.r(-.4, .4) : Math.atan2(o.x - x, o.z - z) + r.r(-.5, .5); if (r() < (o.big ?? .4)) K.tent(x, z, ry, r.r(5, 7), r.r(3.8, 4.8), o.tint ? { tint: r.p(o.tint) } : {}); else K.camp(x, z, ry, r.r(1.1, 1.5), o.tint && r.p(o.tint)); W.houses.push({ x, z, R: 3.6 }); P.push([x, z, ry]); } return P; };

/** طريق صاعد: نقاط [x,z,ارتفاع] ويصير عرضه w سهل المشي */
export const ramp = (x, z, y, P, w = 4) => { let bd = 1e9, bh = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz)), d = Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t); if (d < bd) { bd = d; bh = lerp(a[2], b[2], t); } } return bd > w * 2.6 ? y : lerp(y, bh, smooth(w * 2.6, w, bd)); };
/** مصطبة مستوية */
export const ledge = (x, z, y, cx, cz, R, h) => { const d = Math.hypot(x - cx, z - cz); return d > R * 2 ? y : lerp(y, h, smooth(R * 2, R, d)); };
