// الحفظ
const K = 'seerah-gate-v1', D = () => ({ v: 1, ch: 0, st: 0, open: 0, facts: {}, rec: {}, q: {}, items: {}, day: 1, today: [], time: 0, coins: 0, life: {}, set: { vol: .8, amb: .8, q: -1, sens: 1, inv: false, size: 1, scheme: 0, vo: 1, sub: 1, hint: true, fd: 1 }, seen: {}, name: '' });
export const S = Object.assign(D(), (() => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (_) { return {}; } })()); S.set = Object.assign(D().set, S.set || {});
let t = 0; export const save = (now) => { clearTimeout(t); const f = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (_) { } }; now ? f() : t = setTimeout(f, 250); };
export const reset = () => { const set = S.set; for (const k in S) delete S[k]; Object.assign(S, D()); S.set = set; save(true); };
export const learned = id => !!S.facts[id];
export const learn = (id) => { const n = !S.facts[id]; if (n) { S.facts[id] = { d: S.day, t: Date.now() }; S.today.push(id); save(); } return n; };
addEventListener('pagehide', () => save(true));
