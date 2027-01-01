// A pile of certificates. The top one goes to the back when its time line is full.
// Each can also be picked by name, swiped, and opened full size.
import { $, all, still } from './util.js';

const reader = $('reader'),
  page = document.documentElement,
  certs = $('certs'),
  names = all('.names button'),
  papers = all('.cert'),
  AWAY = 'translate(112%, -5%) rotate(9deg)',
  TIME = 1150;
let order = papers.map((_, i) => i), // top of the pile first
  moves = [];

/** Lay the papers out by their place in the pile. */
function settle() {
  order.forEach((i, depth) => {
    papers[i].dataset.d = depth;
    papers[i].tabIndex = depth ? -1 : 0;
  });
}
const look = (el) => {
  const { transform, zIndex } = getComputedStyle(el);
  return { transform, zIndex };
};

/** Bring one certificate to the top. */
function show(next) {
  const top = order[0];
  if (next === top) return;
  moves.forEach((m) => m.cancel());
  const before = papers.map(look),
    rest = (i) => order.filter((x) => x !== i);
  // The next paper in line is uncovered. Any other is pulled out and laid on top.
  const mover = order[1] === next ? top : next;
  order = mover === top ? [...rest(top), top] : [next, ...rest(next)];
  settle();
  names.forEach((b, i) => (i === next ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  if (still) return;
  moves = papers.map((el, i) => {
    const from = before[i],
      to = look(el);
    if (i !== mover)
      return el.animate([{ transform: from.transform }, { transform: to.transform }], {
        duration: TIME,
        easing: 'ease-in-out',
      });
    // It changes place in the pile while it is clear of the other papers.
    return el.animate(
      [
        { ...from, easing: 'cubic-bezier(.5,0,.7,.4)' },
        { transform: AWAY, zIndex: from.zIndex, offset: 0.49 },
        { transform: AWAY, zIndex: to.zIndex, offset: 0.5, easing: 'cubic-bezier(.2,.7,.2,1)' },
        to,
      ],
      TIME,
    );
  });
}
const step = (by) => show((order[0] + by + papers.length) % papers.length);

certs.addEventListener('animationend', (e) => e.animationName === 'fill' && step(1));
names.forEach((b, i) => b.addEventListener('click', () => show(i)));
$('hold').onclick = () => {
  $('hold').textContent = certs.classList.toggle('hold') ? 'Play' : 'Pause';
};
// The clock only runs while the pile is on screen.
new IntersectionObserver(([entry]) => certs.classList.toggle('run', entry.isIntersecting), {
  threshold: 0.45,
}).observe($('pile'));

// Swipe left for the next certificate and right for the one before.
let start = null,
  swiped = false;
$('pile').addEventListener('pointerdown', (e) => {
  start = e.clientX;
  swiped = false;
});
addEventListener('pointercancel', () => (start = null));
addEventListener('pointerup', (e) => {
  if (start === null) return;
  const moved = e.clientX - start;
  start = null;
  if (Math.abs(moved) < 40) return;
  swiped = true;
  step(moved < 0 ? 1 : -1);
});

for (const cert of papers) {
  cert.addEventListener('click', (e) => {
    if (swiped && e.detail) return; // the end of a swipe, not a click
    const name = cert.dataset.name;
    $('rimg').src = cert.dataset.full;
    $('rimg').alt = `${name} certificate, awarded to Shweta Ingole`;
    $('rname').textContent = name;
    page.classList.add('locked'); // stops the page, the bugs and the clock behind it
    reader.showModal();
  });
}
// A click on the dark area around the certificate closes it too.
reader.addEventListener('click', (e) => e.target === reader && reader.close());
reader.addEventListener('close', () => {
  page.classList.remove('locked');
  $('rimg').removeAttribute('src');
});
