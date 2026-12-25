// Each project's screen acts out its resume points in turn. The scenes are CSS
// animations; this file decides which one is showing and moves on by itself.
import { all, dpr, fit, still, view } from './util.js';
import { pinned } from './beetle.js';
import { skills } from '../data/skills.ts';

const SECONDS = 5.6,
  HOLD = 8; // extra seconds after a visitor picks a point

const list = all('.pj').map((el) => {
  const p = {
    bench: el.querySelector('.bench'),
    scenes: [...el.querySelectorAll('.sc')],
    steps: [...el.querySelectorAll('.steps li')],
    now: 0,
    time: 0,
    hold: 0,
    started: false,
  };
  p.steps.forEach((step, i) =>
    step.querySelector('button').addEventListener('click', () => {
      p.started = true;
      show(p, i, HOLD);
    }),
  );
  return p;
});

function show(p, i, hold = 0) {
  p.now = i;
  p.time = 0;
  p.hold = hold;
  p.scenes.forEach((scene) => scene.classList.remove('on'));
  void p.bench.offsetWidth; // lets the same scene play again from the start
  p.scenes[i].classList.add('on');
  p.steps.forEach((step, j) => {
    step.classList.toggle('on', i === j);
    step.style.setProperty('--p', still && i === j ? 1 : 0);
    step.querySelector('button').setAttribute('aria-pressed', i === j);
  });
  p.scenes[i].querySelectorAll('canvas').forEach(specimen);
}
function specimen(canvas) {
  if (!canvas.clientWidth || canvas.width === Math.floor(canvas.clientWidth * dpr())) return;
  const [k, w, h] = fit(canvas),
    { beetle } = skills[canvas.dataset.skill];
  pinned(k, w, h, Math.min(w, h) * 0.62, beetle, 1, 0);
}
if (still) list.forEach((p) => show(p, 0));

export function projects(dt) {
  if (still) return;
  for (const p of list) {
    const r = p.bench.getBoundingClientRect(),
      middle = r.top + r.height / 2;
    if (middle < 0 || middle > view.h) continue;
    if (!p.started) {
      p.started = true;
      show(p, 0);
    }
    p.time += dt;
    p.steps[p.now].style.setProperty('--p', Math.min(1, p.time / SECONDS));
    if (p.time > SECONDS + p.hold) show(p, (p.now + 1) % p.scenes.length);
  }
}
