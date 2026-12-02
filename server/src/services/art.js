function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}

const R = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const O = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, color, w) => P(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round"`);

function draw(p, view) {
  const c = p.color, d = shade(c, -45), l = shade(c, 35), edge = shade(c, -70);
  const hue = (p.id * 47) % 360;
  const wall = `<linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},75%,62%)"/><stop offset="1" stop-color="hsl(${(hue + 80) % 360},70%,22%)"/></linearGradient>`;
  let s = '';
  if (p.category === 'phone') {
    const front = x => R(x, 40, 150, 320, 28, edge) + R(x + 6, 46, 138, 308, 23, 'url(#w)') + R(x + 52, 56, 46, 13, 7, '#08080a');
    const back = x => {
      let b = R(x, 40, 150, 320, 28, c, `stroke="${edge}" stroke-width="2"`) + R(x + 12, 52, 72, 92, 22, d);
      [[34, 76], [62, 98], [34, 120]].forEach(([a, y]) => b += O(x + a, y, 15, '#16171a', `stroke="${l}" stroke-width="3"`) + O(x + a + 3, y - 3, 4, '#46618a'));
      return b + O(x + 66, 68, 5, '#fff3c4');
    };
    if (view === 0) s = back(70) + front(180);
    else if (view === 1) s = front(125);
    else s = back(125);
  } else if (p.category === 'laptop') {
    if (view === 0 || view === 1) {
      s = R(72, view ? 80 : 90, 256, 175, 12, edge) + R(79, view ? 87 : 97, 242, 158, 6, 'url(#w)');
      const y = view ? 255 : 265;
      s += P(`M72 ${y}H328L372 ${y + 48}H28Z`, c, `stroke="${edge}" stroke-width="2"`) + P(`M90 ${y + 7}H310L326 ${y + 28}H74Z`, d)
        + P(`M168 ${y + 33}H232L238 ${y + 43}H162Z`, l) + R(28, y + 48, 344, 9, 4, edge);
    } else {
      s = P('M75 130H325L365 270H35Z', c, `stroke="${edge}" stroke-width="2"`) + R(35, 270, 330, 14, 6, d) + O(200, 195, 15, l);
    }
  } else if (p.category === 'watch') {
    const round = !['Apple'].includes(p.brand) && p.name !== 'Redmi Watch 5' && !p.name.includes('Amazfit Active');
    const strap = R(157, 25, 86, 120, 22, d) + R(157, 255, 86, 120, 22, d);
    const body = (fill) => (round ? O(200, 200, 96, c, `stroke="${edge}" stroke-width="3"`) + O(200, 200, 80, fill)
      : R(116, 105, 168, 190, 48, c, `stroke="${edge}" stroke-width="3"`) + R(128, 118, 144, 164, 38, fill)) + R(round ? 292 : 282, 170, 14, 38, 6, d);
    if (view === 0) s = strap + body('#0b0c0f') + `<text x="200" y="212" font-family="Arial" font-size="40" font-weight="700" fill="#fff" text-anchor="middle">10:09</text>`
      + line('M168 238H232', `hsl(${hue},80%,60%)`, 8) + line('M180 163H220', '#8b909a', 6);
    else if (view === 1) s = strap + body('url(#w)');
    else s = strap + body(d) + O(200, 200, 46, '#17181b') + O(184, 200, 11, '#2f8f5b') + O(216, 200, 11, '#2f8f5b') + O(200, 178, 7, '#555') + O(200, 222, 7, '#555');
  } else {
    const over = /Chụp|Ốp/.test(p.specs['Kiểu đeo']);
    if (over) {
      const cup = (x, w) => R(x, 185, w, 150, w / 2.3, c, `stroke="${edge}" stroke-width="3"`) + R(x + 14, 210, w - 28, 100, (w - 28) / 2.3, d);
      if (view === 2) s = line('M200 190C200 20 245 20 245 80', edge, 20) + cup(135, 130);
      else s = line('M105 215C75 20 325 20 295 215', edge, 24) + line('M135 88C170 55 230 55 265 88', d, 12) + (view === 0 ? cup(62, 96) + cup(242, 96) : cup(80, 82) + cup(238, 82));
    } else {
      const bud = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip} 1)">` + R(-5, 10, 26, 110, 13, c, `stroke="${edge}" stroke-width="2"`)
        + O(0, 0, 42, c, `stroke="${edge}" stroke-width="2"`) + O(-24, 4, 17, '#222428') + O(12, -14, 9, l) + '</g>';
      const box = y => R(105, y, 190, 130, 55, c, `stroke="${edge}" stroke-width="3"`) + line(`M108 ${y + 48}H292`, edge, 3) + O(200, y + 76, 6, '#4fd18b');
      if (view === 0) s = bud(150, 105, 1) + bud(250, 105, -1) + box(225);
      else if (view === 1) s = `<g transform="translate(200 175) scale(1.35)">` + bud(-60, -10, 1) + bud(60, -10, -1) + '</g>';
      else s = box(135);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs>${wall}</defs><ellipse cx="200" cy="378" rx="130" ry="9" fill="#000" opacity=".08"/>${s}</svg>`;
}

const toDataUri = svg => 'data:image/svg+xml,' + encodeURIComponent(svg);
module.exports = { illustration: (product, view) => toDataUri(draw(product, view)) };
