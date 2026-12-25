// The live test run beside the photo. A cursor checks each fact on the page:
// is the text intact, and is it readable? The results are real, so a fact
// broken by a beetle fails here and passes again once it has been repaired.
import { $, all, clamp, mix, smooth, still, view } from './util.js';
import { CHECK, targets } from './checks.js';

const MOVE = 0.55,
  PRESS = 0.2,
  SCAN = 0.65,
  REST = 14,
  REPEATS = 6;
const box = $('facts'),
  hand = $('hand');
const rows = all('#facts dl > div').map((el) => {
  const target = targets.find((t) => el.contains(t.el));
  return { el, target, ring: el.querySelector('.ring'), state: 'wait' };
});

let queue = [],
  current = null,
  time = -1.4, // let the page settle first
  from = null,
  spot = [0, 0],
  poll = 0,
  rest = 0,
  repeats = 0;

const passes = ({ target }) => target.kinds.every((kind) => CHECK[kind](target)[0]);

function set(row, state) {
  if (row.state === state) return;
  row.state = state;
  row.el.dataset.state = state;
  report();
}
function report() {
  const count = (state) => rows.filter((r) => r.state === state).length,
    bad = count('bad'),
    ok = count('ok');
  $('result').textContent = bad
    ? `${bad} ${bad > 1 ? 'checks' : 'check'} failed`
    : ok === rows.length
      ? `${ok} of ${ok} checks passed`
      : `Checking ${Math.min(ok + 1, rows.length)} of ${rows.length}`;
  box.classList.toggle('failed', bad > 0);
  box.style.setProperty('--done', ok / rows.length);
}
function start() {
  rows.forEach((row) => set(row, 'wait'));
  queue = [...rows];
  current = null;
  time = Math.min(time, 0);
  rest = 0;
}
/** Middle of a row's ring, measured inside the panel. */
function centre(row) {
  const a = row.ring.getBoundingClientRect(),
    b = box.getBoundingClientRect();
  return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2];
}

/** Keep finished results true to the page. */
function watch() {
  for (const row of rows) {
    if (row.state === 'ok' && !passes(row)) set(row, 'bad');
    else if (row.state === 'bad' && row !== current && !queue.includes(row) && !row.target.busy && passes(row))
      queue.push(row);
  }
}

export function suite(dt) {
  const area = box.getBoundingClientRect();
  if (area.bottom < 0 || area.top > view.h - 200) return; // wait until it can be seen
  poll -= dt;
  if (poll < 0) {
    poll = 0.2;
    if (still) rows.forEach((row) => set(row, passes(row) ? 'ok' : 'bad'));
    else watch();
  }
  if (still) return;

  if (!current) {
    if (!queue.length) {
      hand.style.opacity = 0;
      rest += dt;
      if (rest > REST && repeats < REPEATS && rows.every((r) => r.state === 'ok')) {
        repeats++;
        start();
      }
      return;
    }
    time += dt;
    if (time < 0) return;
    // A cursor that was hidden comes in from below its next stop.
    const hidden = hand.style.opacity !== '1',
      next = queue.shift(),
      to = centre(next);
    from = hidden ? [to[0] + 150, to[1] + 90] : spot;
    current = next;
    time = 0;
    rest = 0;
    hand.style.opacity = 1;
  }

  time += dt;
  const to = centre(current),
    p = smooth(0, MOVE, time),
    press = clamp((time - MOVE) / PRESS),
    arc = Math.sin(p * Math.PI) * 16;
  spot = [mix(from[0], to[0], p) + arc, mix(from[1], to[1], p)];
  hand.style.transform = `translate(${spot[0]}px,${spot[1]}px) scale(${1 - 0.2 * Math.sin(press * Math.PI)})`;
  if (time > MOVE + PRESS / 2) set(current, time < MOVE + PRESS + SCAN ? 'run' : passes(current) ? 'ok' : 'bad');
  if (time > MOVE + PRESS + SCAN + 0.12) {
    current = null;
    time = 0;
  }
}

$('again').onclick = () => {
  repeats = 0;
  start();
};
start();
