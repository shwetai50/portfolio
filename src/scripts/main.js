import { $, pointer, still, view } from './util.js';
import { big, pick, resetCabinet, rotate } from './cabinet.js';
import { CHECK, targets } from './checks.js';
import { bugAt, bugs, drones, fixedCount, resizeHunt, stepHunt } from './hunt.js';
import { annotate, resetAnnotate } from './annotate.js';
import { suite } from './suite.js';
import { projects } from './projects.js';

let last = 0,
  drift = 0,
  width = 0;

function resize() {
  resizeHunt();
  // Phones resize the page when the address bar hides. Only the width matters here.
  if (width === innerWidth) return;
  width = innerWidth;
  menu(false);
  resetCabinet();
  resetAnnotate();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  stepHunt(now, dt);
  suite(dt);
  annotate(dt);
  rotate(dt);
  projects(dt);
  if (!still) {
    const o = $('oc').getBoundingClientRect();
    if (o.bottom > 0 && o.top < view.h) big(now);
    if (scrollY < view.h) {
      const to = view.w > 640 && pointer.x >= 0 ? pointer.x / view.w - 0.5 : 0;
      drift += (to - drift) * 0.05;
      $('ph').style.transform = `translate(${-drift * 26}px,${scrollY * 0.12}px)`;
    }
  }
  requestAnimationFrame(frame);
}

addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  document.documentElement.style.cursor = bugAt(e) ? 'pointer' : '';
});

$('copy').onclick = async () => {
  const button = $('copy');
  try {
    await navigator.clipboard.writeText(button.dataset.email);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Select the address above';
  }
  setTimeout(() => (button.textContent = 'Copy email'), 1600);
};

// The menu on phones. Everything behind it is switched off while it is open.
function menu(open) {
  $('nav').classList.toggle('open', open);
  $('menu').setAttribute('aria-expanded', open);
  $('menu').textContent = open ? 'Close' : 'Menu';
  document.documentElement.classList.toggle('locked', open);
  for (const el of document.body.children) if (el !== $('nav')) el.inert = open;
}
$('menu').onclick = () => menu(!$('nav').classList.contains('open'));
$('nav').addEventListener('click', (e) => e.target.closest('a') && menu(false));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !$('nav').classList.contains('open')) return;
  menu(false);
  $('menu').focus();
});

// On small screens the bug controls step aside while the visitor reads on.
let seen = 0;
addEventListener(
  'scroll',
  () => {
    if (Math.abs(scrollY - seen) < 10) return;
    $('dock').classList.toggle('away', scrollY > seen && scrollY > 60);
    seen = scrollY;
  },
  { passive: true },
);

addEventListener('resize', resize);
// Canvas labels need the page font, so draw again once it has loaded.
document.fonts.ready.then(() => {
  resizeHunt();
  resetAnnotate();
});
resize();
pick(1);
requestAnimationFrame((t) => {
  last = t;
  frame(t);
});

// Open the page with ?test to let automated checks read the state of the hunt.
if (new URLSearchParams(location.search).has('test')) {
  window.__hunt = {
    T: targets,
    CHECK,
    bugs,
    drones,
    get caught() {
      return fixedCount();
    },
  };
}
