import { PI, all, still } from './util.js';

// checks and damage: both act on the real page
const hexl = (c) => {
    const m = c.startsWith('#')
        ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
        : c
            .match(/[\d.]+/g)
            .slice(0, 3)
            .map(Number),
      f = m.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
  },
  ratio = (a, b) => {
    a = hexl(a);
    b = hexl(b);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
export const targets = all('[data-t]').map((el) => ({
  el,
  kinds: el.dataset.t.split(' '),
  text: el.textContent,
  bg: el.dataset.bg || '#000000',
  own: el.style.color,
  busy: null,
  on: null,
}));
export const CHECK = {
  tilt: (t) => {
    const m = getComputedStyle(t.el).transform,
      a =
        m === 'none'
          ? 0
          : Math.round(((Math.atan2(+m.slice(7).split(',')[1], +m.slice(7).split(',')[0]) * 180) / PI) * 10) /
            10;
    return [Math.abs(a) < 0.3, '0° rotation', a + '° rotation'];
  },
  typo: (t) => [t.el.textContent === t.text, '"' + t.text + '"', '"' + t.el.textContent + '"'],
  fade: (t) => {
    const r = ratio(getComputedStyle(t.el).color, t.bg);
    return [r >= 4.5, '4.5 to 1 or more', r.toFixed(1) + ' to 1'];
  },
};
export const LABEL = { tilt: 'Layout', typo: 'Text', fade: 'Contrast' };
export function harm(t, k) {
  t.on = k;
  if (k === 'tilt') t.el.style.transform = `rotate(${t.el.offsetWidth > 420 ? 3 : -7}deg)`;
  if (k === 'fade') t.el.style.color = '#34383e';
  if (k === 'typo') {
    const s = [...t.text],
      o = [];
    for (let i = 1; i < s.length - 1; i++)
      if (/\w/.test(s[i]) && /\w/.test(s[i + 1]) && s[i] !== s[i + 1]) o.push(i);
    const i = o[(Math.random() * o.length) | 0];
    if (i != null) {
      [s[i], s[i + 1]] = [s[i + 1], s[i]];
      t.el.textContent = s.join('');
    }
  }
}
export function mend(t) {
  const k = t.on;
  if (k === 'tilt') t.el.style.transform = '';
  if (k === 'fade') t.el.style.color = t.own;
  if (k === 'typo') {
    if (still) t.el.textContent = t.text;
    else {
      const s = t.text,
        a = 'abcdefghijkmnoprstuvxyz';
      let n = 0;
      const f = () => {
        n += 1.1;
        t.el.textContent =
          n >= s.length
            ? s
            : s.slice(0, n) +
              [...s.slice(n)]
                .map((c) => (/\w/.test(c) && Math.random() < 0.25 ? a[(Math.random() * a.length) | 0] : c))
                .join('');
        if (n < s.length) setTimeout(f, 18);
      };
      f();
    }
  }
}
