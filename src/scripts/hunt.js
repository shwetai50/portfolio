import { $, PI, all, clamp, fit, mix, smooth, still, view } from './util.js';
import { beetle } from './beetle.js';
import { CHECK, LABEL, harm, mend, targets } from './checks.js';
import { skills } from '../data/skills.ts';

// the hunt
const fx = $('fx');
let k;
export const bugs = [],
  sparks = [];
let caught = 0,
  mine = 0,
  auto = true;
// Each step of a repair, and how many seconds it takes.
const STEPS = ['Find', 'Report', 'Fix', 'Retest'],
  TIME = { scan: 1.3, report: 1.1, test: 1.1, done: 0.8 },
  RESULT = 1.5; // seconds the final result stays up
export const drones = [
  ['tilt', '#7cc8ff'],
  ['typo', '#c3a4ff'],
  ['fade', '#ffc66e'],
].map(([kind, c], i) => {
  const e = document.createElement('div');
  e.className = 'tk';
  e.innerHTML = `<b></b><span></span><span></span><div class="st">${STEPS.map((s) => `<em>${s}</em>`).join('')}</div>`;
  e.style.setProperty('--c', c);
  document.body.append(e);
  return { kind, c, i, x: 0, y: 0, vx: 0, vy: 0, st: 'idle', t: 0, job: null, e };
});
export function resizeHunt() {
  [k, view.w, view.h] = fit(fx);
  park();
  drones.forEach((d) => {
    if (!d.x) {
      d.x = view.w - 60;
      d.y = 120 + d.i * 60;
    }
  });
}
// Idle drones wait at the right edge. On phones and tablets, where that edge
// holds text, they wait in the empty part of the top bar instead.
let bar = null;
function park() {
  const [name, next] = [...$('nav').children]
    .filter((el) => el.offsetWidth)
    .map((el) => el.getBoundingClientRect());
  const gap = next.left - name.right;
  bar = { x: name.right + gap / 2, y: name.top + name.height / 2, step: Math.min(38, gap / 3.4) };
}
const home = (d) =>
  view.w > 1100 ? [view.w - 35, view.h * 0.36 + d.i * 68] : [bar.x + (d.i - 1) * bar.step, bar.y];

const vis = (t) => {
  const r = t.el.getBoundingClientRect();
  if (document.documentElement.classList.contains('locked')) return false; // menu open
  return r.width && r.top > 4 && r.bottom < view.h - 90 && r.right > 0 && r.left < view.w;
};
function release(n = 1) {
  const free = targets.filter((t) => !t.busy && vis(t));
  for (let i = 0; i < n && free.length; i++) {
    const t = free.splice((Math.random() * free.length) | 0, 1)[0],
      kd = t.kinds[(Math.random() * t.kinds.length) | 0],
      b = skills[(Math.random() * skills.length) | 0].beetle,
      r = t.el.getBoundingClientRect(),
      side = r.left + r.width / 2 > view.w / 2 ? 1 : -1;
    const g = {
      t,
      kd,
      b,
      s: (view.w > 860 ? 46 : 36) * (0.8 + b.s * 0.35),
      x: side > 0 ? view.w + 40 + i * 30 : -40 - i * 30,
      y: clamp(r.top + (Math.random() - 0.5) * 380, 90, view.h - 120) + scrollY,
      a: side > 0 ? -PI / 2 : PI / 2,
      w: Math.random() * 9,
      st: 'walk',
      tm: 0,
      op: 0,
      seed: Math.random() * 9,
    };
    t.busy = g;
    bugs.push(g);
    if (still) {
      harm(t, kd);
      g.st = 'sit';
      const q = seat(g);
      g.x = q[0];
      g.y = q[1];
    }
  }
  say();
}
function seat(g) {
  const r = g.t.el.getBoundingClientRect();
  return [Math.min(r.right + g.s * 0.42, view.w - g.s * 0.6), r.top + r.height / 2 + scrollY];
}
function take(g, by) {
  if (g.st === 'got') return;
  g.st = 'got';
  g.tm = 0;
  g.ox = g.x;
  g.oy = g.y - scrollY;
  if (g.t.on) {
    mend(g.t);
    g.t.on = null;
  }
  g.t.busy = null;
  caught++;
  if (by === 'you') mine++;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * 2 * PI,
      v = 60 + Math.random() * 150;
    sparks.push({
      x: g.x,
      y: g.y - scrollY,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      l: 1,
      c: i % 3 ? g.b.b : '#fff',
    });
  }
  say();
}
function say() {
  $('n').innerHTML = `${caught} fixed` + (mine ? `<span class="w">, ${mine} by you</span>` : '');
}
/** Change a line of the report with a short crossfade. */
function write(el, text) {
  if (el.next === text) return;
  el.next = text;
  if (still || !el.closest('.on')) {
    el.textContent = text;
    return;
  }
  el.animate({ opacity: [1, 0] }, 130).onfinish = () => {
    el.textContent = el.next;
    el.animate({ opacity: [0, 1] }, 220);
  };
}
function ticket(d, title, last) {
  const [name, expected, actual] = d.e.children;
  write(name, title);
  write(expected, 'Expected ' + d.res[1]);
  write(actual, last || 'Actual ' + d.res[2]);
}
/** Fill the bars: finished steps are full and the current one follows the clock. */
function progress(d) {
  const now = Object.keys(TIME).indexOf(d.st);
  if (now < 0) return;
  [...d.e.lastElementChild.children].forEach((el, i) => {
    const p = i < now || (still && i === now) ? 1 : i > now ? 0 : clamp(d.t / TIME[d.st]);
    el.style.setProperty('--p', p);
    el.classList.toggle('y', i <= now);
  });
}
function free(d) {
  d.off = d.box = null;
  d.st = 'idle';
  d.job = null;
  d.e.classList.remove('on');
}
function brain(d, dt) {
  d.t += dt;
  const g = d.job;
  if (d.st === 'idle') {
    if (!auto) return;
    const b = bugs.find(
      (b) => b.st === 'sit' && b.tm > 0.5 && !b.by && b.kd === d.kind && !CHECK[d.kind](b.t)[0],
    );
    if (b) {
      b.by = d;
      d.job = b;
      d.res = CHECK[d.kind](b.t);
      d.st = 'fly';
      d.t = 0;
    }
    return;
  }
  if (g.st === 'got' && d.st !== 'test' && d.st !== 'done') {
    free(d);
    return;
  }
  if (!vis(g.t) && d.st !== 'test' && d.st !== 'done' && d.t > 1.6) {
    take(g);
    free(d);
    return;
  }
  if (d.st === 'fly' && (d.near || d.t > 2.4 || still)) {
    d.st = 'scan';
    d.t = 0;
    d.told = false;
    d.e.classList.remove('ok');
    ticket(d, LABEL[d.kind] + ' check failed');
    d.e.classList.add('on');
  } else if (d.st === 'scan' && d.t > TIME.scan) {
    d.st = 'report';
    d.t = 0;
  } else if (d.st === 'report' && d.t > TIME.report) {
    d.st = 'test';
    d.t = 0;
    ticket(d, 'Repairing');
    take(g);
  } else if (d.st === 'test' && d.t > TIME.test) {
    d.st = 'done';
    d.t = 0;
    ticket(d, 'Retesting');
  } else if (d.st === 'done' && !d.told && d.t > TIME.done) {
    const r = CHECK[d.kind](g.t);
    d.told = true;
    d.e.classList.toggle('ok', r[0]);
    ticket(d, r[0] ? 'Retest passed' : 'Retest failed', 'Now ' + r[2]);
  } else if (d.st === 'done' && d.t > TIME.done + RESULT) free(d);
  progress(d);
}
function spot(d, r) {
  const H = d.e.offsetHeight + 22,
    avoid = [
      ...drones.filter((o) => o !== d && o.box).map((o) => o.box),
      ...bugs.filter((b) => b.t).map((b) => b.t.el.getBoundingClientRect()),
    ].map((b) => ({ x: b.x, y: b.y, w: b.w || b.width, h: b.h || b.height, k: 1 })),
    n = $('h1').getBoundingClientRect(),
    p = $('ph').getBoundingClientRect(),
    f = $('facts').getBoundingClientRect();
  avoid.push(
    { x: n.x, y: n.y, w: n.width, h: n.height, k: 40 },
    { x: p.x + p.width * 0.3, y: p.y, w: p.width * 0.42, h: p.height * 0.56, k: 40 },
    { x: f.x, y: f.y, w: f.width, h: f.height, k: 4 },
    ...all('.bench, #scene').map((el) => {
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y, w: b.width, h: b.height, k: 4 };
    }),
  );
  const c = [];
  for (const x of [r.right + 60, r.left, r.left - 310, r.right + 366, view.w - 380, view.w * 0.36])
    for (const y of [
      r.top - 24,
      r.bottom + 24,
      r.bottom + 160,
      r.top - 240,
      r.top + 120,
      view.h - H - 82,
      view.h - H - 150,
      view.h - H - 240,
    ])
      c.push([clamp(x, 10, view.w - 300), y]);
  let best = null,
    bs = 1e9;
  c.forEach(([x, y], i) => {
    if (y < 66 || y + H > view.h - 78) return;
    let q = i * 8;
    for (const a of avoid)
      q +=
        a.k *
        Math.max(0, Math.min(x + 290, a.x + a.w) - Math.max(x, a.x)) *
        Math.max(0, Math.min(y + H, a.y + a.h) - Math.max(y, a.y));
    if (q < bs) {
      bs = q;
      best = [x, y];
    }
  });
  best = best || [clamp(r.left, 10, view.w - 300), view.h - H - 82];
  return [best[0], best[1] + scrollY, H];
}
function drone(d, now, dt) {
  let [tx, ty] = home(d);
  const g = d.job;
  let r;
  if (g) {
    r = g.t.el.getBoundingClientRect();
    tx = clamp(r.left + r.width * 0.5 + Math.sin(now / 700 + d.i) * r.width * 0.18, 40, view.w - 40);
    ty = Math.max(64, r.top - 74);
  } else {
    const sway = view.w > 1100 ? 1 : 0.3;
    tx += Math.sin(now / 1300 + d.i * 2) * 7 * sway;
    ty += Math.cos(now / 1000 + d.i) * 9 * sway;
  }
  const f = g ? 34 : 16;
  d.vx += ((tx - d.x) * f - d.vx * 9) * dt;
  d.vy += ((ty - d.y) * f - d.vy * 9) * dt;
  d.x += d.vx * dt;
  d.y += d.vy * dt;
  d.near = Math.hypot(tx - d.x, ty - d.y) < 26;
  if (g && d.st !== 'fly') {
    const p = d.st === 'scan' ? d.t / TIME.scan : 1,
      ok = d.st === 'test' || d.st === 'done',
      c = ok ? '#3ddc97' : d.c,
      x = r.left - 12,
      y = r.top - 10,
      w = r.width + 24,
      h = r.height + 20,
      q = 1 - smooth(0, 0.35, p),
      o = q * 26,
      e = d.st === 'done' ? 1 - smooth(-0.45, 0, d.t - TIME.done - RESULT) : 1;
    k.globalAlpha = e;
    if (d.st === 'scan' || d.st === 'report') {
      const sx = x + w * (0.5 - 0.5 * Math.cos(p * PI * 2)),
        gr = k.createLinearGradient(d.x, d.y, sx, y + h);
      gr.addColorStop(0, c + 'b0');
      gr.addColorStop(1, c + '10');
      k.fillStyle = gr;
      k.beginPath();
      k.moveTo(d.x - 3, d.y + 12);
      k.lineTo(d.x + 3, d.y + 12);
      k.lineTo(sx + w * 0.13 + 8, y + h);
      k.lineTo(sx - w * 0.13 - 8, y + h);
      k.fill();
    }
    k.strokeStyle = c;
    k.lineWidth = 2.5;
    const L = Math.min(18, h / 2.4);
    for (const [a, b2, sx, sy] of [
      [x - o, y - o, 1, 1],
      [x + w + o, y - o, -1, 1],
      [x - o, y + h + o, 1, -1],
      [x + w + o, y + h + o, -1, -1],
    ]) {
      k.beginPath();
      k.moveTo(a + L * sx, b2);
      k.lineTo(a, b2);
      k.lineTo(a, b2 + L * sy);
      k.stroke();
    }
    k.globalAlpha = 1;
    if (!d.off) d.off = spot(d, r);
    d.box = { x: d.off[0], y: d.off[1] - scrollY, w: 290, h: d.off[2] };
    d.e.style.transform = `translate(${d.box.x}px,${d.box.y}px)`;
  }
  const fb = $('ph').getBoundingClientRect(),
    inF =
      d.x > fb.x + fb.width * 0.28 &&
      d.x < fb.x + fb.width * 0.74 &&
      d.y > fb.y &&
      d.y < fb.y + fb.height * 0.6;
  d.al = (d.al ?? 1) + ((inF ? 0.08 : 1) - (d.al ?? 1)) * Math.min(1, dt * 14);
  k.save();
  k.globalAlpha = d.al;
  k.translate(d.x, d.y);
  k.rotate(clamp(d.vx / 1500, -0.4, 0.4));
  // Larger on wide screens. In the phone's top bar there is only room for small ones.
  const rest = view.w > 1100 ? 0.86 : 0.7,
    size = g ? (view.w > 1100 ? 1.15 : 1) : rest;
  d.z = (d.z || rest) + (size - (d.z || rest)) * Math.min(1, dt * 6);
  const s = (view.w > 860 ? 1 : 0.86) * d.z;
  k.scale(s, s);
  let gl = k.createRadialGradient(0, 0, 4, 0, 0, 36);
  gl.addColorStop(0, d.c + '5c');
  gl.addColorStop(1, d.c + '00');
  k.fillStyle = gl;
  k.fillRect(-36, -36, 72, 72);
  for (const q of [-1, 1]) {
    k.strokeStyle = '#8f98a5';
    k.lineWidth = 2.5;
    k.beginPath();
    k.moveTo(q * 10, -4);
    k.lineTo(q * 22, -11);
    k.stroke();
    k.fillStyle = '#ffffff' + (now % 60 < 30 ? '55' : '33');
    k.beginPath();
    k.ellipse(q * 22, -13, 12 * Math.abs(Math.cos(now / 28 + q)) + 3, 2.6, 0, 0, 7);
    k.fill();
  }
  gl = k.createRadialGradient(-5, -7, 1, 0, 0, 17);
  gl.addColorStop(0, '#fff');
  gl.addColorStop(0.22, '#c8ced8');
  gl.addColorStop(0.75, '#4a515d');
  gl.addColorStop(1, '#1a1d23');
  k.fillStyle = gl;
  k.beginPath();
  k.arc(0, 0, 15, 0, 7);
  k.fill();
  k.fillStyle = '#05070a';
  k.beginPath();
  k.arc(0, 2, 9, 0, 7);
  k.fill();
  const lx = g ? 0 : Math.sin(now / 1100 + d.i) * 3;
  k.fillStyle = d.c;
  k.beginPath();
  k.arc(lx, g ? 5 : 3, 4.6, 0, 7);
  k.fill();
  k.fillStyle = '#fff';
  k.beginPath();
  k.arc(lx - 1.4, g ? 3.5 : 1.5, 1.4, 0, 7);
  k.fill();
  k.restore();
}
function crawl(g, now, dt) {
  g.tm += dt;
  if (g.st === 'got') {
    const p = clamp(g.tm / 1.15),
      b = $('n').getBoundingClientRect(),
      q = smooth(0.28, 1, p),
      x = mix(g.ox, b.left + b.width / 2, q),
      y = mix(g.oy, b.top + b.height / 2, q) - Math.sin(q * PI) * 110,
      s = g.s * mix(1, 0.3, q);
    k.save();
    k.translate(x, y);
    k.rotate(g.a + q * 5);
    beetle(k, s, g.b, now / 30, 0.5 * (1 - q));
    k.restore();
    const r = g.s * 0.85 * smooth(0, 0.25, p) * mix(1, 0.34, q),
      h = k.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r + 0.1);
    h.addColorStop(0, '#ffffff8c');
    h.addColorStop(0.35, '#ffffff14');
    h.addColorStop(0.85, '#ffffff1a');
    h.addColorStop(1, '#ffffff9c');
    k.fillStyle = h;
    k.beginPath();
    k.arc(x, y, r, 0, 7);
    k.fill();
    return p < 1;
  }
  let mv = 0;
  if (g.st === 'walk') {
    const [tx, ty] = seat(g),
      dx = tx - g.x,
      dy = ty - g.y,
      ds = Math.hypot(dx, dy),
      want = Math.atan2(dy, dx) + PI / 2 + Math.sin(now / 420 + g.seed) * 0.5 * clamp(ds / 160);
    let da = want - g.a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    g.a += da * Math.min(1, dt * 6);
    const v = clamp(ds * 1.5, 70, view.w > 860 ? 290 : 190);
    g.x += Math.cos(g.a - PI / 2) * v * dt;
    g.y += Math.sin(g.a - PI / 2) * v * dt;
    mv = v;
    if (ds < 15) {
      g.st = 'sit';
      g.tm = 0;
      harm(g.t, g.kd);
    } else if (g.tm > 9) {
      g.x = tx;
      g.y = ty;
    }
  } else {
    let da = -PI / 2 - g.a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    g.a += da * Math.min(1, dt * 4) + Math.sin(now / 90 + g.seed) * 0.006;
  }
  g.w += mv * dt * 0.17 + dt * 2;
  k.save();
  k.translate(g.x + 5, g.y - scrollY + 7);
  k.rotate(g.a);
  k.scale(0.94, 0.94);
  k.globalAlpha = 0.55;
  k.fillStyle = '#000';
  k.beginPath();
  k.ellipse(0, 0, g.s * 0.4, g.s * 0.56, 0, 0, 7);
  k.fill();
  k.restore();
  k.save();
  k.translate(g.x, g.y - scrollY);
  k.rotate(g.a);
  beetle(k, g.s, g.b, g.w, 0, 1);
  k.restore();
  return true;
}
/** Advance and draw everything on the overlay: beetles, drones and sparks. */
let nextAuto = 2.2;
export function stepHunt(now, dt) {
  k.clearRect(0, 0, view.w, view.h);
  if (auto && !still && caught < 14) {
    nextAuto -= dt;
    if (nextAuto < 0) {
      nextAuto = 9;
      if (!bugs.length) release();
    }
  }
  for (let i = bugs.length; i--;) if (!crawl(bugs[i], now, dt)) bugs.splice(i, 1);
  drones.forEach((d) => {
    brain(d, dt);
    drone(d, now, dt);
  });
  for (let i = sparks.length; i--;) {
    const s = sparks[i];
    s.l -= dt * 1.5;
    if (s.l <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.96;
    s.vy *= 0.96;
    k.globalAlpha = s.l;
    k.fillStyle = s.c;
    k.beginPath();
    k.arc(s.x, s.y, 2.6 * s.l + 0.5, 0, 7);
    k.fill();
  }
  k.globalAlpha = 1;
}
$('rel').onclick = () => release(1);
$('swarm').onclick = () => release(6);
$('auto').onclick = () => {
  auto = !auto;
  $('auto').setAttribute('aria-pressed', auto);
  $('state').textContent = auto ? 'on' : 'off';
};
export const bugAt = (e) =>
  bugs.find(
    (b) => b.st !== 'got' && Math.hypot(b.x - e.clientX, b.y - scrollY - e.clientY) < Math.max(30, b.s * 0.7),
  );
addEventListener(
  'click',
  (e) => {
    if (e.target.closest('#dock, dialog')) return;
    const b = e.detail ? bugAt(e) : null;
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      take(b, 'you');
    }
  },
  true,
);

export const fixedCount = () => caught;
