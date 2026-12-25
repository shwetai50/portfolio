import { PI } from './util.js';

// a beetle, drawn from a few traits. s is body length, faces up
export function beetle(k, s, b, walk = 0, open = 0, glow = 0) {
  const W = b.w || 1;
  k.save();
  k.scale(s, s);
  k.lineCap = k.lineJoin = 'round';
  if (glow) {
    const g = k.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    g.addColorStop(0, b.b + '66');
    g.addColorStop(1, b.b + '00');
    k.fillStyle = g;
    k.fillRect(-1, -1, 2, 2);
  }
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const y = -0.2 + i * 0.17,
        q = Math.sin(walk + (i % 2 ? PI : 0) + (d > 0 ? PI : 0)),
        kx = d * (0.36 + 0.03 * i) * W,
        ky = y + (i - 1) * 0.13 - 0.05 + q * 0.05,
        fx = d * (0.5 + 0.02 * i) * W,
        fy = y + (i - 1) * 0.27 + 0.03 + q * 0.11;
      k.strokeStyle = '#0a0c10';
      k.lineWidth = 0.075;
      k.beginPath();
      k.moveTo(d * 0.16, y);
      k.lineTo(kx, ky);
      k.lineTo(fx, fy);
      k.stroke();
      k.strokeStyle = b.a;
      k.lineWidth = 0.036;
      k.beginPath();
      k.moveTo(d * 0.16, y);
      k.lineTo(kx, ky);
      k.lineTo(fx, fy);
      k.stroke();
    }
  k.strokeStyle = b.a;
  k.lineWidth = 0.022;
  for (const d of [-1, 1]) {
    k.beginPath();
    k.moveTo(d * 0.05, -0.5);
    k.quadraticCurveTo(d * 0.12, -0.72, d * (0.3 + 0.03 * Math.sin(walk * 0.7)), -0.74 - (b.t || 0));
    k.stroke();
    k.beginPath();
    k.arc(d * (0.3 + 0.03 * Math.sin(walk * 0.7)), -0.74 - (b.t || 0), 0.025, 0, 7);
    k.fillStyle = b.b;
    k.fill();
  }
  if (open > 0.02) {
    for (const d of [-1, 1]) {
      k.save();
      k.translate(d * 0.05, -0.18);
      k.rotate(-d * open * 1.15);
      const g = k.createLinearGradient(0, 0, 0, 0.72);
      g.addColorStop(0, '#ffffff70');
      g.addColorStop(1, b.b + '2e');
      k.fillStyle = g;
      k.strokeStyle = '#ffffff75';
      k.lineWidth = 0.008;
      k.beginPath();
      k.ellipse(d * 0.1, 0.34, 0.15, 0.42, 0, 0, 7);
      k.fill();
      k.stroke();
      for (let i = 0; i < 4; i++) {
        k.beginPath();
        k.moveTo(d * 0.06, 0);
        k.quadraticCurveTo(d * (0.02 + i * 0.05), 0.3, d * (0.03 + i * 0.06), 0.66 - i * 0.05);
        k.stroke();
      }
      k.restore();
    }
    k.fillStyle = '#17131f';
    k.beginPath();
    k.ellipse(0, 0.13, 0.19 * W, 0.36, 0, 0, 7);
    k.fill();
    k.strokeStyle = '#ffffff22';
    k.lineWidth = 0.012;
    for (let i = 0; i < 4; i++) {
      k.beginPath();
      k.moveTo(-0.15 * W, 0.02 + i * 0.1);
      k.quadraticCurveTo(0, 0.06 + i * 0.1, 0.15 * W, 0.02 + i * 0.1);
      k.stroke();
    }
  }
  for (const d of [-1, 1]) {
    k.save();
    k.translate(0, -0.2);
    k.rotate(-d * open * 0.82);
    const p = new Path2D(
        `M0 0C${d * 0.2 * W} -.05 ${d * 0.33 * W} .08 ${d * 0.32 * W} .3C${d * 0.3 * W} .54 ${d * 0.13 * W} .7 0 .74Z`,
      ),
      g = k.createRadialGradient(d * 0.1 * W, 0.16, 0.02, d * 0.12 * W, 0.3, 0.5);
    g.addColorStop(0, b.c);
    g.addColorStop(0.3, b.b);
    g.addColorStop(0.72, b.a);
    g.addColorStop(1, '#08070d');
    k.fillStyle = g;
    k.fill(p);
    k.save();
    k.clip(p);
    if (b.p === 1) {
      k.fillStyle = '#07060cd0';
      for (const [x, y, r] of [
        [0.17, 0.14, 0.05],
        [0.12, 0.34, 0.06],
        [0.22, 0.47, 0.045],
      ]) {
        k.beginPath();
        k.arc(d * x * W, y, r, 0, 7);
        k.fill();
      }
    } else if (b.p === 2) {
      k.fillStyle = '#07060cb8';
      for (let i = 0; i < 3; i++) {
        k.beginPath();
        k.ellipse(0, 0.13 + i * 0.2, 0.4, 0.042, 0, 0, 7);
        k.fill();
      }
    } else {
      k.strokeStyle = '#ffffff2b';
      k.lineWidth = 0.009;
      for (let i = 1; i < 5; i++) {
        k.beginPath();
        k.moveTo(d * 0.05 * i * W, 0);
        k.quadraticCurveTo(d * 0.082 * i * W, 0.34, d * 0.026 * i * W, 0.74);
        k.stroke();
      }
    }
    const h = k.createLinearGradient(d * 0.03, 0.04, d * 0.17 * W, 0.42);
    h.addColorStop(0, '#ffffffb0');
    h.addColorStop(0.5, '#ffffff26');
    h.addColorStop(1, '#fff0');
    k.fillStyle = h;
    k.beginPath();
    k.ellipse(d * 0.13 * W, 0.22, 0.045, 0.18, -d * 0.22, 0, 7);
    k.fill();
    k.restore();
    k.strokeStyle = '#05040a';
    k.lineWidth = 0.014;
    k.stroke(p);
    k.restore();
  }
  let g = k.createRadialGradient(-0.06, -0.36, 0.01, 0, -0.3, 0.26);
  g.addColorStop(0, b.c);
  g.addColorStop(0.45, b.b);
  g.addColorStop(1, b.a);
  k.fillStyle = g;
  k.beginPath();
  k.moveTo(-0.25 * W, -0.2);
  k.quadraticCurveTo(-0.27 * W, -0.37, -0.13 * W, -0.43);
  k.quadraticCurveTo(0, -0.46, 0.13 * W, -0.43);
  k.quadraticCurveTo(0.27 * W, -0.37, 0.25 * W, -0.2);
  k.quadraticCurveTo(0, -0.15, -0.25 * W, -0.2);
  k.fill();
  k.strokeStyle = '#05040a';
  k.lineWidth = 0.014;
  k.stroke();
  k.fillStyle = b.a;
  k.beginPath();
  k.ellipse(0, -0.47, 0.115, 0.085, 0, 0, 7);
  k.fill();
  k.stroke();
  if (b.h) {
    k.strokeStyle = b.b;
    k.lineWidth = 0.055;
    k.beginPath();
    if (b.h === 1) {
      k.moveTo(0, -0.5);
      k.quadraticCurveTo(0.02, -0.68, 0, -0.8);
    } else
      for (const d of [-1, 1]) {
        k.moveTo(d * 0.06, -0.52);
        k.quadraticCurveTo(d * 0.2, -0.62, d * 0.05, -0.76);
      }
    k.stroke();
  }
  k.fillStyle = '#fff';
  for (const d of [-1, 1]) {
    k.beginPath();
    k.arc(d * 0.085, -0.5, 0.02, 0, 7);
    k.fill();
  }
  k.restore();
}
export function pinned(k, w, h, s, b, walk, open) {
  k.save();
  k.translate(w / 2 + s * 0.09, h / 2 + s * 0.13);
  // a soft shadow, drawn as a gradient because Safari has no canvas blur
  k.scale(s * 0.39, s * 0.56);
  const soft = k.createRadialGradient(0, 0.14, 0.62, 0, 0.14, 1);
  soft.addColorStop(0, '#000b');
  soft.addColorStop(1, '#0000');
  k.fillStyle = soft;
  k.fillRect(-1, -0.86, 2, 2);
  k.restore();
  k.save();
  k.translate(w / 2, h / 2 + s * 0.06);
  beetle(k, s, b, walk, open);
  const g = k.createRadialGradient(-s * 0.015, -s * 0.12, 0, 0, -s * 0.105, s * 0.04);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.5, '#d9dee6');
  g.addColorStop(1, '#727b88');
  k.fillStyle = g;
  k.beginPath();
  k.arc(0, -s * 0.105, s * 0.036, 0, 7);
  k.fill();
  k.restore();
}
