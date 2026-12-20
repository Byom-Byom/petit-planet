const petal = {
  round: (w, r) => `M32 32C${32 - w * 1.3} ${32 - r * .45} ${32 - w} ${32 - r} 32 ${32 - r}S${32 + w * 1.3} ${32 - r * .45} 32 32z`,
  point: (w, r) => `M32 32C${32 - w} ${32 - r * .35} ${32 - w} ${32 - r * .72} 32 ${32 - r}C${32 + w} ${32 - r * .72} ${32 + w} ${32 - r * .35} 32 32z`,
  notch: (w, r) => `M32 32C${32 - w * 1.5} ${32 - r * .5} ${32 - w} ${32 - r * 1.12} 32 ${32 - r * .88}C${32 + w} ${32 - r * 1.12} ${32 + w * 1.5} ${32 - r * .5} 32 32z`,
};
const ring = (n, kind, w, r, fill, turn = 0) => `<g fill="var(--${fill})">${Array.from({ length: n }, (_, k) => `<path d="${petal[kind](w, r)}" transform="rotate(${turn + k * 360 / n} 32 32)"/>`).join('')}</g>`;
const dot = (r, fill, x = 32, y = 32) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${fill})"/>`;
const around = (n, far, r, fill, turn = 0) => Array.from({ length: n }, (_, k) => { const a = (turn + k * 360 / n) * Math.PI / 180; return dot(r, fill, (32 + far * Math.sin(a)).toFixed(1), (32 - far * Math.cos(a)).toFixed(1)); }).join('');
const stems = (n, far, turn = 0) => `<g stroke="var(--c)" stroke-width="1.5" stroke-linecap="round">${Array.from({ length: n }, (_, k) => `<path d="M32 32V${32 - far}" transform="rotate(${turn + k * 360 / n} 32 32)"/>`).join('')}</g>`;
const small = (x, y, size, turn, body) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size}) translate(-32 -32)">${body}</g>`;
const floret = flip => ring(4, 'round', 13, 29, flip ? 'b' : 'a', 45) + ring(4, 'point', 4, 17, flip ? 'a' : 'b', 45) + dot(5, 'c');
const star = ring(6, 'point', 9, 31, 'b') + ring(6, 'point', 5, 27, 'a') + dot(5, 'c');
const cup = '<path d="M20 20C20 9 26 5 32 5s12 4 12 15c0 12 3 19 9 25-5 1-7 5-10 8-3-3-6-3-11 3-5-6-8-6-11-3-3-3-5-7-10-8 6-6 9-13 9-25z" fill="var(--a)"/><path d="M32 8c3 10 4 26 0 46-4-20-3-36 0-46zM22 17c1 12-1 23-6 29 6-3 10-14 6-29zM42 17c-1 12 1 23 6 29-6-3-10-14-6-29z" fill="var(--b)"/>';
const SHAPES = {
  lily: ring(3, 'point', 13, 30, 'b', 60) + ring(3, 'point', 13, 30, 'a') + ring(3, 'point', 2.500, 23, 'b') + ring(3, 'point', 2.500, 23, 'a', 60) + stems(6, 11, 30) + around(6, 12, 1.900, 'c', 30),
  daisy: ring(9, 'round', 7.500, 30, 'a') + ring(9, 'point', 1.800, 20, 'b') + dot(9.500, 'c'),
  rose: ring(5, 'round', 17, 30, 'b') + ring(5, 'round', 14, 24.500, 'a', 36) + ring(4, 'round', 11, 17, 'b') + ring(3, 'round', 9, 12.500, 'a', 30) + '<path d="M32 27.500a4.500 4.500 0 1 1-4.300 5.800" fill="none" stroke="var(--c)" stroke-width="2" stroke-linecap="round"/>',
  sun: ring(14, 'point', 6, 31, 'b') + ring(14, 'point', 6, 27, 'a', 12.860) + dot(11.500, 'c') + around(8, 7.500, 1.200, 'b') + around(4, 3.200, 1.100, 'b', 45),
  protea: ring(14, 'point', 6, 31, 'b') + ring(12, 'point', 6, 25, 'a') + dot(12, 'c') + `<g stroke="var(--b)" stroke-width="1.300" stroke-linecap="round" fill="none"><path d="M32 21v10M25.500 23.500c1 4 3 7 6.500 8.500M38.500 23.500c-1 4-3 7-6.500 8.500M22.500 30.500c3 2 6 2.500 9.500 2M41.500 30.500c-3 2-6 2.500-9.500 2"/></g>`,
  amaryllis: ring(3, 'round', 15, 30, 'b', 60) + ring(3, 'round', 15, 30, 'a') + ring(6, 'point', 3.600, 19, 'c') + stems(3, 12, 180) + around(6, 8, 1.500, 'b', 30),
  dahlia: ring(12, 'round', 6, 31, 'b') + ring(12, 'round', 6, 25, 'a', 15) + ring(9, 'round', 4.500, 16, 'b') + dot(6, 'c'),
  stock: [[32, 14], [16, 24], [48, 24], [20, 44], [44, 44], [32, 31]].map(([x, y], k) => small(x, y, .43, k * 17, floret(k % 2))).join(''),
  bell: '<path d="M33 9c2-5 7-7 13-5-2 5-7 7-13 5z" fill="#6fae4c"/><path d="M32 12V6" stroke="#4d8a38" stroke-width="2.500" stroke-linecap="round"/>' + `<g transform="translate(0 4)">${cup}</g>` + dot(3, 'c', 32, 58),
  canna: ring(3, 'notch', 15, 31, 'b', 60) + ring(3, 'notch', 14, 28, 'a') + ring(3, 'point', 2.600, 21, 'c') + ring(3, 'point', 2.600, 17, 'c', 60) + dot(3.500, 'b'),
  moss: ring(5, 'notch', 15, 31, 'b', 36) + ring(5, 'notch', 14.500, 29.500, 'a') + ring(5, 'point', 4, 17, 'c') + dot(6, 'c') + around(6, 4.500, 1.200, 'a'),
  aga: Array.from({ length: 8 }, (_, k) => `<path d="M32 34L${(32 + 19 * Math.sin(k * Math.PI / 4)).toFixed(1)} ${(32 - 19 * Math.cos(k * Math.PI / 4)).toFixed(1)}" stroke="#5c9a45" stroke-width="2"/>`).join('') + Array.from({ length: 8 }, (_, k) => small((32 + 20.500 * Math.sin(k * Math.PI / 4)).toFixed(1), (32 - 20.500 * Math.cos(k * Math.PI / 4)).toFixed(1), .35, k * 45, star)).join('') + small(32, 32, .4, 0, star),
  ice: ring(8, 'round', 9, 30.500, 'b') + ring(8, 'round', 9, 25, 'a', 22.500) + ring(6, 'round', 6, 15, 'b') + stems(8, 8) + around(8, 8.500, 1.400, 'c') + dot(4, 'c'),
  petunia: ring(5, 'round', 18, 30, 'a') + ring(5, 'round', 13, 22, 'b', 36) + ring(5, 'round', 14, 19, 'a') + ring(5, 'point', 2.800, 25, 'b') + dot(5, 'c'),
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" class="defs" aria-hidden="true">${Object.entries(SHAPES).map(([id, body]) => `<symbol id="f-${id}" viewBox="0 0 64 64">${body}</symbol>`).join('')}</svg>`);
