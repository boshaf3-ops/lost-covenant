// الدم والطاقة: خطوط يأخذ كل ضربة منها خطًا، وخط واحد للجري والمناورات يعيده التمر والماء
import { clamp } from './core.js'; import { S } from './save.js'; import { lines, enMax } from './grow.js';
/** كم خطًا تأخذ الضربة: [خصم عادي، خصم ضخم] لكل درجة صعوبة */
const LN = [[.5, .75], [1, 1], [1, 2]], EC = [.7, 1, 1.15], MD = [4.5, 7, 9], fd = () => S.set.fd ?? 1;
export const cut = big => LN[fd()][big ? 1 : 0];
export class Vital {
  constructor(M) { this.M = M; this.hp = 1; this.en = clamp(S.en ?? 1); this.th = 99; this.te = 99; this.wn = -1e9; this.dh = 0; }
  get n() { return lines(); }
  /** ضربة تأخذ k خطوط. ترجع صحيحًا إذا انتهى الدم */
  lose(k) { if (k > 0) { this.hp = Math.max(0, this.hp - k / this.n); if (this.hp * this.n < .04) this.hp = 0; this.th = 0; this.dh = 1; } return this.hp <= 0; }
  heal(k = 1) { this.hp = Math.min(1, this.hp + k / this.n); }
  full() { this.hp = 1; this.th = 99; }
  has(u) { return this.en * enMax() >= u * EC[fd()]; }
  use(u) { this.en = Math.max(0, this.en - u * EC[fd()] / enMax()); this.te = 0; }
  /** ثمن مناورة: يُخصم إن كانت الطاقة تكفي، وإلا كلمة للاعب */
  pay(u) { if (this.has(u)) { this.use(u); return true; } this.weary(); return false; }
  weary() { const t = performance.now(); if (t - this.wn < 9000) return; this.wn = t; this.M.ui.toast('تعبت! كُل تمرًا أو اشرب ماءً', '⚡'); this.M.snd.ui('bad'); }
  /** التعب: 0 نشيط، 1 منهك. يبدأ تحت ربع الخط */
  get slack() { return clamp(1 - this.en / .25); }
  /** run: يركض الآن. ft: في قتال. hot: حر الجو */
  tick(dt, run, ft, hot = 0) {
    this.th += dt; this.te += dt; if (run) { this.use(2.5 * (1 + hot * .3) * dt); if (this.en <= 0) { this.wd = 1; this.weary(); } }
    else if (ft ? this.te > 2 : this.te > 1.2 && this.en < .3) this.en = Math.min(1, this.en + (ft ? 1.3 : 3.2) * dt / enMax());
    if (this.hp < 1 && this.hp > 0 && this.th > (ft ? 5 : 8)) this.hp = Math.min(1, this.hp + dt / ((ft ? MD[fd()] : 5) * this.n)); this.dh = Math.max(0, this.dh - dt * 1.6); if (this.wd && this.en > .12) this.wd = 0;
  }
}
