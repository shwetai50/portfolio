// The experience section: one street image goes through the four parts of the job.
import { $, PI, all, clamp, fit, mix, smooth, still, view } from './util.js';

const SECONDS = [5.5, 4.5, 5, 5.5];
const OK = '#3ddc97',
  BAD = '#ff6b78';
const FONT = '"Host Grotesk Variable", "Segoe UI", sans-serif';
const HORIZON = 235;
const items = all('#kit li');

let stage = 0,
  time = 0,
  touring = !still, // play all four parts once, until the visitor picks one
  started = false,
  scene = null;

// ---------- the street, drawn once in units where the image is 600 high ----------
function street(k, W, narrow) {
  const cx = W / 2,
    road = narrow ? 330 : 620,
    kerb = road * 1.42;
  // s is nearness: 0 at the horizon, 1 at the bottom edge. up is height above ground.
  const at = (x, s, up = 0) => [cx + x * s, HORIZON + 365 * s - up * s];
  const quad = (points, fill) => {
    k.fillStyle = fill;
    k.beginPath();
    points.forEach((p) => k.lineTo(...p));
    k.fill();
  };
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = k.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, '#080a1c');
  sky.addColorStop(0.5, '#2a1c55');
  sky.addColorStop(0.85, '#a2497a');
  sky.addColorStop(1, '#ff9d6b');
  k.fillStyle = sky;
  k.fillRect(0, 0, W, HORIZON + 2);
  for (let x = cx - 260; x < cx + 260; x += 22) {
    const h = 14 + random() * 52;
    k.fillStyle = '#4b2a5c';
    k.fillRect(x, HORIZON - h, 21, h + 2);
  }

  quad([at(0, 0), at(-9999, 1), at(9999, 1)], '#1b1d2b');
  const tar = k.createLinearGradient(0, HORIZON, 0, 600);
  tar.addColorStop(0, '#54344f');
  tar.addColorStop(0.3, '#23222f');
  tar.addColorStop(1, '#12131b');
  quad([at(0, 0), at(-road, 1), at(road, 1)], tar);
  for (const d of [-1, 1]) {
    quad([at(0, 0), at(d * road, 1), at(d * road * 1.035, 1)], '#8b90a8');
    // Buildings, far to near, each a wall running towards the horizon.
    const edges = [9, 6.4, 4.7, 3.4, 2.4, 1.6, 1, 0.55];
    for (let i = 0; i < edges.length - 1; i++) {
      const far = edges[i],
        near = edges[i + 1],
        tall = 560 + random() * 520,
        haze = i / (edges.length - 2);
      const wall = k.createLinearGradient(...at(d * kerb, 1 / far), ...at(d * kerb, 1 / near));
      wall.addColorStop(0, `rgb(${mix(78, 26, haze)},${mix(44, 25, haze)},${mix(92, 48, haze)})`);
      wall.addColorStop(1, `rgb(${mix(52, 15, haze)},${mix(32, 16, haze)},${mix(74, 31, haze)})`);
      const wallAt = (z, up) => at(d * kerb, 1 / z, up);
      quad([wallAt(far, 0), wallAt(far, tall), wallAt(near, tall), wallAt(near, 0)], wall);
      const columns = Math.max(2, Math.round((far - near) * 3.2));
      for (let c = 0; c < columns; c++)
        for (let up = 120; up < tall - 70; up += 92) {
          const z0 = mix(far, near, (c + 0.24) / columns),
            z1 = mix(far, near, (c + 0.76) / columns),
            lit = random();
          quad(
            [wallAt(z0, up), wallAt(z0, up + 52), wallAt(z1, up + 52), wallAt(z1, up)],
            lit > 0.62 ? '#ffc879' : lit > 0.5 ? '#8fb4ff' : '#0b0c18',
          );
        }
    }
  }
  for (let z = 1; z < 9; z += 0.62) {
    const a = 1 / z,
      b = 1 / (z + 0.3);
    quad([at(-7, a), at(7, a), at(7, b), at(-7, b)], '#e9e4d6');
  }
}

function shadow(k, w) {
  const g = k.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, '#000d');
  g.addColorStop(1, '#0000');
  k.save();
  k.scale(1, 0.13);
  k.fillStyle = g;
  k.fillRect(-w, -w, 2 * w, 2 * w);
  k.restore();
}
function shape(k, path, fill) {
  k.fillStyle = fill;
  k.fill(new Path2D(path));
}
function box(k, x, y, w, h, r, fill) {
  k.fillStyle = fill;
  k.beginPath();
  k.roundRect(x, y, w, h, r);
  k.fill();
}
function disc(k, x, y, r, fill) {
  k.fillStyle = fill;
  k.beginPath();
  k.arc(x, y, r, 0, 7);
  k.fill();
}
function limb(k, colour, width, ...points) {
  k.strokeStyle = colour;
  k.lineWidth = width;
  k.lineCap = k.lineJoin = 'round';
  k.beginPath();
  points.forEach((p) => k.lineTo(...p));
  k.stroke();
}

// Each object is drawn 100 units high or wide, standing on 0,0.
const draw = {
  car(k) {
    shadow(k, 68);
    box(k, -45, -15, 17, 15, 4, '#07080d');
    box(k, 28, -15, 17, 15, 4, '#07080d');
    shape(k, 'M-41-46C-37-68-33-79-25-80H25C33-79 37-68 41-46Z', '#1b4f94');
    const glass = k.createLinearGradient(0, -76, 0, -50);
    glass.addColorStop(0, '#0d1530');
    glass.addColorStop(1, '#7a5a8c');
    shape(k, 'M-34-49C-31-65-28-74-22-75H22C28-74 31-65 34-49Z', glass);
    const paint = k.createLinearGradient(0, -50, 0, -8);
    paint.addColorStop(0, '#7dbdff');
    paint.addColorStop(0.22, '#3585e0');
    paint.addColorStop(1, '#123a75');
    box(k, -50, -51, 100, 42, 11, paint);
    box(k, -47, -20, 94, 12, 5, '#0c1526');
    for (const d of [-1, 1]) {
      const g = k.createRadialGradient(d * 39, -38, 0, d * 39, -38, 22);
      g.addColorStop(0, '#ff3b4ecc');
      g.addColorStop(1, '#ff3b4e00');
      k.fillStyle = g;
      k.fillRect(d * 39 - 22, -60, 44, 44);
      box(k, d * 39 - 8, -43, 16, 9, 3, '#ff5a68');
      box(k, d * 39 - 6, -41, 7, 3, 1.5, '#ffd9dc');
    }
    box(k, -13, -37, 26, 9, 2, '#e8ecf2');
    box(k, -10, -34, 20, 3, 1, '#56607a');
  },
  cyclist(k) {
    shadow(k, 48);
    for (const x of [-27, 27]) {
      k.strokeStyle = '#d6dae6';
      k.lineWidth = 2.6;
      k.beginPath();
      k.arc(x, -20, 18.5, 0, 7);
      k.stroke();
      k.lineWidth = 0.5;
      for (let a = 0; a < PI; a += PI / 5) {
        k.beginPath();
        k.moveTo(x - Math.cos(a) * 18, -20 - Math.sin(a) * 18);
        k.lineTo(x + Math.cos(a) * 18, -20 + Math.sin(a) * 18);
        k.stroke();
      }
    }
    limb(k, '#161a30', 7, [-9, -51], [8, -38], [1, -16]);
    limb(k, '#ff7a3d', 3, [-27, -20], [-11, -44], [17, -44], [-1, -19], [-27, -20]);
    limb(k, '#ff7a3d', 3, [-1, -19], [-12, -48]);
    limb(k, '#ff7a3d', 3, [27, -20], [16, -51], [23, -53]);
    limb(k, '#0a0b12', 4, [-17, -49], [-7, -49]);
    limb(k, '#2b3150', 8, [-9, -51], [12, -41], [3, -17]);
    limb(k, '#fff', 4, [2, -15], [9, -14]);
    limb(k, '#a98bff', 14, [-7, -54], [5, -74]);
    limb(k, '#c5b0ff', 6, [6, -74], [13, -61], [22, -55]);
    disc(k, 12, -88, 6.6, '#b9795a');
    shape(k, 'M3-89C3-102 20-103 21-90Z', '#ffd35e');
  },
  person(k) {
    shadow(k, 24);
    limb(k, '#1a1e33', 7, [-2, -44], [-8, -22], [-11, -3]);
    limb(k, '#2b3150', 7, [2, -44], [6, -23], [9, -3]);
    limb(k, '#f4f5f8', 4, [-11, -2], [-6, -2]);
    limb(k, '#f4f5f8', 4, [9, -2], [14, -2]);
    shape(k, 'M-11-76C-10-84 9-84 11-76L13-39H-13Z', '#ff9a5c');
    limb(k, '#e27b3d', 5.5, [9, -74], [14, -58], [11, -45]);
    box(k, 5, -47, 13, 14, 2.5, '#35d3c3');
    disc(k, 1, -91, 6.6, '#a86b4d');
    shape(k, 'M-7-88C-9-101 8-102 8-93C3-95-1-94-3-84Z', '#1a1016');
  },
  light(k) {
    shadow(k, 14);
    box(k, -1.6, -68, 3.2, 68, 1, '#3c4157');
    box(k, -9, -100, 18, 38, 4, '#171a28');
    ['#4a1c25', '#4a3a18', '#3dffa8'].forEach((c, i) => {
      if (i === 2) {
        const g = k.createRadialGradient(0, -69, 0, 0, -69, 15);
        g.addColorStop(0, '#3dffa899');
        g.addColorStop(1, '#3dffa800');
        k.fillStyle = g;
        k.fillRect(-15, -84, 30, 30);
      }
      disc(k, 0, -93 + i * 12, 4.4, c);
    });
  },
};

function build() {
  const canvas = $('scene'),
    [k, w, h] = fit(canvas),
    u = h / 600,
    W = w / u,
    narrow = w < 700,
    cx = W / 2;
  const back = document.createElement('canvas');
  back.width = canvas.width;
  back.height = canvas.height;
  const b = back.getContext('2d');
  b.scale(canvas.width / W, canvas.height / 600);
  street(b, W, narrow);
  // kind, name, colour, place across, ground line, size, then its edges in its own units
  const objects = (
    narrow
      ? [
          ['car', 'Car', '#6db3ff', 72, 515, 2, [-50, -80, 50, 0]],
          ['cyclist', 'Cyclist', '#c3a4ff', -118, 490, 1.75, [-46, -99, 46, 0]],
          ['person', 'Person', '#ffb27d', 236, 492, 1.95, [-14, -99, 18, 0]],
          ['light', 'Traffic light', '#4fe3d3', -258, 445, 2.5, [-9, -100, 9, -62]],
        ]
      : [
          ['car', 'Car', '#6db3ff', 150, 520, 2.6, [-50, -80, 50, 0]],
          ['cyclist', 'Cyclist', '#c3a4ff', -205, 490, 2.3, [-46, -99, 46, 0]],
          ['person', 'Person', '#ffb27d', 482, 485, 2.5, [-14, -99, 18, 0]],
          ['light', 'Traffic light', '#4fe3d3', -455, 450, 3.5, [-9, -100, 9, -62]],
        ]
  ).map(([kind, name, colour, x, y, s, e]) => {
    b.save();
    b.translate(cx + x, y);
    b.scale(s, s);
    draw[kind](b);
    b.restore();
    const edge = [(cx + x + e[0] * s) * u, (y + e[1] * s) * u, (cx + x + e[2] * s) * u, (y + e[3] * s) * u];
    const tight = [edge[0] - 5, edge[1] - 5, edge[2] + 5, edge[3] + 5];
    return { kind, name, colour, tight };
  });
  const c = objects[1],
    m = narrow ? 0.55 : 1;
  c.loose = [c.tight[0] - 46 * m, c.tight[1] - 34 * m, c.tight[2] + 30 * m, c.tight[3] + 22 * m];
  const road = narrow ? 330 : 620,
    on = (x, s) => [(cx + x * s) * u, (HORIZON + 365 * s) * u];
  scene = {
    k,
    w,
    h,
    narrow,
    back,
    objects,
    on,
    road,
    horizon: [cx * u, HORIZON * u],
    region: [on(-road, 0.07), on(road, 0.07), on(road, 0.985), on(-road, 0.985)],
    size: narrow ? 13 : 16,
  };
}

// ---------- labels, checks and comments on top of the image ----------
function chip(text, x, y, colour, mark, alpha = 1) {
  const { k, w, size } = scene;
  k.save();
  k.globalAlpha = alpha;
  k.font = `650 ${size}px ${FONT}`;
  const pad = size * 0.55,
    tick = mark ? size * 1.15 : 0,
    width = k.measureText(text).width + pad * 2 + tick,
    height = size * 1.65,
    left = clamp(x, 6, w - width - 6),
    top = Math.max(6, y);
  box(k, left, top, width, height, 6, colour);
  k.fillStyle = '#05060a';
  k.textBaseline = 'middle';
  k.fillText(text, left + pad, top + height / 2 + 1);
  if (mark) {
    const a = left + width - pad - size * 0.75,
      b = top + height / 2;
    limb(k, '#05060a', 2.4, [a, b], [a + size * 0.27, b + size * 0.27], [a + size * 0.75, b - size * 0.3]);
  }
  k.restore();
}
function frameBox([x0, y0, x1, y1], colour, alpha = 1, handles = false) {
  const { k } = scene;
  k.save();
  k.globalAlpha = alpha;
  k.fillStyle = colour + '24';
  k.fillRect(x0, y0, x1 - x0, y1 - y0);
  k.strokeStyle = '#000a';
  k.lineWidth = 5;
  k.strokeRect(x0, y0, x1 - x0, y1 - y0);
  k.strokeStyle = colour;
  k.lineWidth = 2.5;
  k.strokeRect(x0, y0, x1 - x0, y1 - y0);
  if (handles)
    for (const x of [x0, x1])
      for (const y of [y0, y1]) {
        k.fillStyle = '#fff';
        k.fillRect(x - 4.5, y - 4.5, 9, 9);
        k.strokeRect(x - 4.5, y - 4.5, 9, 9);
      }
  k.restore();
}
function cursor(x, y) {
  const { k, w, h } = scene;
  k.save();
  k.strokeStyle = '#ffffff80';
  k.lineWidth = 1;
  k.setLineDash([5, 5]);
  k.beginPath();
  k.moveTo(x, 0);
  k.lineTo(x, h);
  k.moveTo(0, y);
  k.lineTo(w, y);
  k.stroke();
  k.restore();
  disc(k, x, y, 5, '#fff');
}
function region(shown, colour) {
  const { k, region: points, narrow } = scene;
  if (shown <= 0) return;
  const count = Math.min(4, Math.floor(shown * 4) + 1);
  k.save();
  k.beginPath();
  points.slice(0, count).forEach((p) => k.lineTo(...p));
  if (shown >= 1) k.closePath();
  k.fillStyle = colour + '30';
  if (count > 2) k.fill();
  k.strokeStyle = colour;
  k.lineWidth = 2.5;
  k.stroke();
  points.slice(0, count).forEach((p) => disc(k, ...p, 4.5, '#fff'));
  k.restore();
  if (shown >= 1) {
    const y = points[2][1] - (narrow ? 32 : 44);
    chip('Road', scene.horizon[0] + (narrow ? 34 : -24), y, colour, stage === 3 && time > 3.2);
  }
}
function bubble(who, text, x, y, colour, alpha) {
  const { k, w, size } = scene;
  if (alpha <= 0) return;
  k.save();
  k.globalAlpha = alpha;
  k.translate(0, (1 - alpha) * 14);
  k.font = `500 ${size}px ${FONT}`;
  const body = k.measureText(text).width;
  k.font = `650 ${size - 1}px ${FONT}`;
  const width = Math.max(body, k.measureText(who).width) + size * 2,
    height = size * 3.7,
    left = Math.min(x, w - width - 10);
  k.shadowColor = '#000c';
  k.shadowBlur = 24;
  box(k, left, y, width, height, 14, '#14171df5');
  k.shadowBlur = 0;
  box(k, left, y + 12, 3.5, height - 24, 2, colour);
  k.textBaseline = 'middle';
  k.fillStyle = colour;
  k.fillText(who, left + size, y + height * 0.32);
  k.font = `500 ${size}px ${FONT}`;
  k.fillStyle = '#fff';
  k.fillText(text, left + size, y + height * 0.68);
  k.restore();
}
function perspective(settle, alpha) {
  const { k, horizon, on, road, w } = scene;
  if (alpha <= 0) return;
  const vx = horizon[0] + (1 - settle) * w * 0.07,
    vy = horizon[1] - (1 - settle) * 46,
    line = (a, b, colour, width) => {
      k.strokeStyle = colour;
      k.lineWidth = width;
      k.beginPath();
      k.moveTo(...a);
      k.lineTo(...b);
      k.stroke();
    };
  k.save();
  k.globalAlpha = alpha;
  for (let i = -4; i <= 4; i++)
    line([vx, vy], on((road * i) / 4, 1), Math.abs(i) === 4 ? BAD : '#ffffff59', Math.abs(i) === 4 ? 3 : 1);
  for (let z = 1.08; z < 9; z *= 1.32) {
    const [x0, y0] = on(-road, 1 / z),
      [x1] = on(road, 1 / z),
      slant = (1 - settle) * 26;
    line([x0, y0 - slant], [x1, y0 + slant], '#ffffff59', 1);
  }
  line([0, vy - (1 - settle) * 30], [w, vy + (1 - settle) * 30], '#6db3ff', 2);
  disc(k, vx, vy, 7, '#fff');
  disc(k, vx, vy, 4, settle > 0.98 ? OK : BAD);
  k.restore();
}
function cuboid([x0, y0, x1, y1], colour, alpha) {
  const { k, horizon } = scene;
  if (alpha <= 0) return;
  const front = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    rear = front.map(([x, y]) => [mix(x, horizon[0], 0.3 * alpha), mix(y, horizon[1], 0.3 * alpha)]);
  k.save();
  k.globalAlpha = alpha;
  k.strokeStyle = colour;
  k.lineWidth = 2;
  k.beginPath();
  rear.forEach((p, i) => (i ? k.lineTo(...p) : k.moveTo(...p)));
  k.closePath();
  front.forEach((p, i) => {
    k.moveTo(...p);
    k.lineTo(...rear[i]);
  });
  k.stroke();
  k.restore();
}

function paint() {
  const { k, w, h, back, objects, narrow, size } = scene,
    t = time,
    chipAt = (b) => [b[0] - 1.5, b[1] - size * 1.65 - 4];
  k.clearRect(0, 0, w, h);
  k.drawImage(back, 0, 0, w, h);
  const settle = stage === 2 ? smooth(0.5, 2, t) : 1;
  if (stage === 2) perspective(settle, smooth(0, 0.4, t) * (1 - 0.55 * smooth(2.4, 3.2, t)));
  region(stage === 0 ? clamp((t - 4) / 0.9) : 1, stage === 3 && t > 3.2 ? OK : '#ffd35e');

  let point = null;
  objects.forEach((o, i) => {
    const wide = o.loose || o.tight;
    if (stage === 0) {
      const p = smooth(0.15, 0.85, t - 0.2 - i * 0.92);
      if (p <= 0) return;
      const b = [wide[0], wide[1], mix(wide[0], wide[2], p), mix(wide[1], wide[3], p)];
      frameBox(b, o.colour, 1, p < 1);
      if (p < 1) point = [b[2], b[3]];
      else chip(o.name, ...chipAt(b), o.colour);
    } else if (stage === 1) {
      const seen = t > 0.5 + i * 0.7,
        bad = seen && o.loose;
      frameBox(wide, bad ? BAD : o.colour, 1, bad);
      if (!seen && t > i * 0.7) {
        const q = (t - i * 0.7) / 0.5;
        k.fillStyle = '#ffffff40';
        k.fillRect(wide[0], wide[1], wide[2] - wide[0], (wide[3] - wide[1]) * q);
      }
      chip(bad ? 'Cyclist: box too loose' : o.name, ...chipAt(wide), bad ? BAD : o.colour, seen && !bad);
    } else {
      const p = stage === 2 ? smooth(2.5, 3.5, t) : 1,
        b = o.loose ? o.loose.map((v, j) => mix(v, o.tight[j], p)) : o.tight,
        done = stage === 3 && t > 3.2 + i * 0.12,
        fixing = o.loose && stage === 2;
      const colour = done ? OK : fixing ? (p < 1 ? BAD : OK) : o.colour;
      if (stage === 2 && o.kind === 'car') cuboid(b, o.colour, smooth(3.1, 4, t));
      frameBox(b, colour, 1, fixing && p < 1);
      chip(o.name, ...chipAt(b), colour, done || (fixing && p >= 1));
    }
  });
  if (point) cursor(...point);
  if (stage === 3) {
    const gap = size * 4.3,
      left = narrow ? 10 : objects[1].tight[2] - 60,
      top = narrow ? 10 : 24;
    bubble('Annotator', 'Should the box include the helmet?', left, top, '#c3a4ff', smooth(0.2, 0.7, t));
    bubble('Developer', 'Yes, label the whole cyclist.', narrow ? w : left + 34, top + gap, '#6db3ff', smooth(1.5, 2, t));
    const a = smooth(3.7, 4.1, t);
    if (a) chip('5 of 5 labels approved', narrow ? 10 : 24, h - size * 1.65 - (narrow ? 10 : 24), OK, true, a);
  }
}

function choose(i) {
  stage = i;
  time = still ? SECONDS[i] : 0;
  items.forEach((item, j) => {
    item.classList.toggle('on', i === j);
    item.querySelector('button').setAttribute('aria-pressed', i === j);
    item.style.setProperty('--p', 0);
  });
  if (still && scene) paint();
}
items.forEach((item, i) =>
  item.querySelector('button').addEventListener('click', () => {
    touring = false;
    started = true;
    choose(i);
  }),
);
choose(0);

export function resetAnnotate() {
  build();
  paint();
}
/** Move the scene on. It waits until the visitor can see it. */
export function annotate(dt) {
  if (still) return;
  const r = $('scene').getBoundingClientRect();
  if (r.bottom < 0 || r.top > view.h) return;
  if (!started && r.top + r.height * 0.6 < view.h) started = true;
  if (!started) return;
  time = Math.min(SECONDS[stage], time + dt);
  if (time === SECONDS[stage] && touring) {
    if (stage < 3) choose(stage + 1);
    else touring = false;
  }
  items[stage].style.setProperty('--p', time / SECONDS[stage]);
  paint();
}
