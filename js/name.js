// بطاقة التعريف بالبطل: تظهر مرة واحدة في أول اللعبة
import { S, save } from './save.js';
export const HERO = 'ساري';
export async function nameCard(M) {
  const { q, H, ui, snd } = M; if (q.auto) { S.seen.name = 1; return; } snd.warm('name'); const port = innerWidth < innerHeight, a = H.ry, y0 = H.p.y;
  // اللقطة: تبدأ منخفضة من جانبه وتدور ببطء إلى أمامه، والبطل في جهة والاسم في الجهة المقابلة
  const at = (d, r, y, ty, sx) => { const s = a + d, cx = Math.sin(s), cz = Math.cos(s); return { p: [H.p.x + cx * r, y0 + y, H.p.z + cz * r], t: [H.p.x + cz * sx, y0 + ty, H.p.z - cx * sx] }; }, k = port ? 0 : .56;
  const e = document.createElement('div'); e.className = 'nmc'; e.innerHTML = `<div><small>هذا أنت</small><b>${HERO}</b><i></i><p>اسمه من <em>السُّرى</em>: المشي ليلًا حتى يطلع النور</p></div>`; document.body.append(e); const off = q.late(() => { e.classList.add('out'); setTimeout(() => e.remove(), 600); });
  H.stop(.2); H.play('Idle_FoldArms_Loop', { fade: .5 }); ui.obj(''); let t = 0, s = 0; const un = q.each(dt => { t += dt; if (t > .35 && !e.classList.contains('in')) e.classList.add('in'); if (!s && t > .75) { s = 1; snd.play('name', { v: .95, jit: 0, pri: 1 }); } if (t > 6.5) off(); });
  await q.cine([{ ...at(-.85, port ? 3.75 : 2.75, .95, port ? 1.12 : 1.28, k), d: .1, f: 36 }, { ...at(-.18, port ? 3.3 : 2.15, 1.42, port ? 1.14 : 1.38, k), d: 7, f: 34 }]); un(); off(); H.stop(.4); S.seen.name = 1; save();
}
