// The skill collection: twelve pinned beetles and one large specimen.
import { $, all, dpr, fit, still, view } from './util.js';
import { pinned } from './beetle.js';
import { skills } from '../data/skills.ts';

function shelf() {
  all('#case canvas').forEach((c, i) => {
    const [k, w, h] = fit(c);
    pinned(k, w, h, Math.min(w, h) * 0.6 * skills[i].beetle.s * 1.06, skills[i].beetle, 1, 0);
  });
}
const EACH = 4.5, // seconds per specimen while they change by themselves
  HOLD = 14; // seconds a visitor's own pick stays open
let sel = -1,
  opened = 0,
  grown = 1,
  left = EACH,
  hover = false;
export function pick(i) {
  sel = i;
  opened = 0;
  grown = 0.72;
  const d = skills[i];
  all('#case button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('ot').innerHTML = `<h3>${d.name}</h3><i class="sp">${d.kind}</i><p>${d.text}</p>`;
  big(0);
}
let oc;
export function big(t) {
  const c = $('oc');
  if (!oc || c.width !== Math.floor(c.clientWidth * dpr())) oc = fit(c);
  const [k, w, h] = oc;
  k.clearRect(0, 0, w, h);
  grown += (1 - grown) * (still ? 1 : 0.09);
  opened += ((still ? 1 : 0.5 + 0.5 * Math.sin(t / 900 - 1.5)) * 0.95 - opened) * (still ? 1 : 0.05);
  const b = skills[sel].beetle,
    s = grown * Math.min(w * 0.62, h * 0.6) * (0.86 + b.s * 0.14);
  k.save();
  const g = k.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.min(w, h) * 0.5);
  g.addColorStop(0, b.b + '42');
  g.addColorStop(1, b.b + '00');
  k.fillStyle = g;
  k.fillRect(0, 0, w, h);
  k.restore();
  pinned(k, w, h, s, b, t / 260, opened);
}
$('case').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $('one').setAttribute('aria-live', 'polite');
  left = HOLD;
  pick(+b.dataset.i);
};
$('case').onpointerenter = (e) => (hover = e.pointerType === 'mouse');
$('case').onpointerleave = () => (hover = false);

/** Open the next specimen every few seconds, unless a visitor is choosing. */
export function rotate(dt) {
  const r = $('cab').getBoundingClientRect();
  if (still || hover || r.bottom < 120 || r.top > view.h * 0.7) return;
  if ($('case').querySelector(':focus-visible')) return;
  left -= dt;
  if (left > 0) return;
  left = EACH;
  $('one').setAttribute('aria-live', 'off'); // do not read out every change
  pick((sel + 1) % skills.length);
}
$('case').onpointermove = (e) => {
  const r = $('case').getBoundingClientRect();
  $('case').style.setProperty('--x', e.clientX - r.left + 'px');
  $('case').style.setProperty('--y', e.clientY - r.top + 'px');
};

export function resetCabinet() {
  oc = null;
  shelf();
  if (sel >= 0) big(0);
}
