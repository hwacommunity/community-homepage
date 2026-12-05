/* 화커뮤니티 픽셀 마을 — 페이지 삽화를 코드로 그리고 움직여요.
 *
 * 쓰는 법: <div class="page-art"><canvas class="px-canvas" data-scene="members"></canvas>…</div>
 *   그림 키: home(홈·소개, 320×180) / members brand notice schedule start community webinar
 *            offline education faq help contact partner magazine (360×120 띠)
 *   - 밤/낮은 <html data-theme>을 따라가요.
 *   - 구름·새·낙엽·반딧불·별이 움직이고, 마우스를 대면 낙엽이 비켜 가고 전깃줄의 새가 날아가요.
 *     밤에는 반딧불이 마우스를 따라오고, 창문을 누르면 불이 켜지고 꺼져요.
 *   - 움직임 줄이기 설정이면 멈춘 그림만 그려요. 자바스크립트가 없으면 같은 그림의 PNG가 보여요.
 *
 * 떨어지는 잎(진자처럼 흔들리며 뒤집히는 움직임)과 반딧불(빠르게 밝아졌다 천천히 꺼지는 리듬)은
 * pixelfx(https://github.com/patch-gg/pixelfx, MIT)와 Sprite Fusion의 오픈소스 픽셀 이펙트
 * (Hugo Duprez, MIT)에서 아이디어를 빌려 왔어요. */
(function () {
  'use strict';

  /* ---------- 색과 난수 ---------- */
  const NAVY = [27, 33, 80];
  const cache = {};
  const rgb = c => Array.isArray(c) ? c : (cache[c] || (cache[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]));
  const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const LIT = '#F7C65A', LIT2 = '#FFE6A3';

  /* ---------- 붓 ---------- */
  class Painter {
    constructor(W, H, night, seed) {
      this.W = W; this.H = H; this.night = night;
      this.d = new Uint8ClampedArray(W * H * 4);
      this.rnd = rng(seed);
      this.windows = []; this.trees = []; this.lamps = []; this.wires = []; this.stars = []; this.spots = {};
    }
    col(c, keep) { c = rgb(c); return (!this.night || keep) ? c : mix(c, NAVY, 0.62); }
    set(x, y, c) {
      x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
      const i = (y * this.W + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255;
    }
    get(x, y) { const i = (y * this.W + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
    P(x, y, c, keep) { this.set(x, y, this.col(c, keep)); }
    R(x0, y0, x1, y1, c, keep) {
      const k = this.col(c, keep);
      for (let y = Math.max(0, y0); y < Math.min(this.H, y1); y++)
        for (let x = Math.max(0, x0); x < Math.min(this.W, x1); x++) this.set(x, y, k);
    }
    shade(x0, y0, x1, y1, k = 0.18) {
      for (let y = Math.max(0, y0); y < Math.min(this.H, y1); y++)
        for (let x = Math.max(0, x0); x < Math.min(this.W, x1); x++) this.set(x, y, mix(this.get(x, y), [60, 40, 70], k));
    }
    tint(x0, y0, x1, y1, c, k) {
      c = rgb(c);
      for (let y = Math.max(0, y0); y < Math.min(this.H, y1); y++)
        for (let x = Math.max(0, x0); x < Math.min(this.W, x1); x++) this.set(x, y, mix(this.get(x, y), c, k));
    }
    disc(cx, cy, r, c, keep) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.P(cx + x, cy + y, c, keep); }
    sprite(x, y, rows, pal, keep) {
      rows.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) { const ch = row[xx]; if (ch !== '.' && pal[ch]) this.P(x + xx, y + yy, pal[ch], keep); } });
    }
  }

  /* ---------- 마을 부품 ---------- */
  function glass(p, x0, y0, x1, y1, o = {}) {
    const frame = o.frame || '#3B4A6B', g = o.g || '#5C78A8', gl = o.gl || '#8FB0D8';
    p.R(x0, y0, x1, y1, frame);
    const on = p.night && (o.lit != null ? o.lit : p.rnd() < 0.55);
    if (on) { p.R(x0 + 1, y0 + 1, x1 - 1, y1 - 1, LIT, true); p.R(x0 + 1, y0 + 1, x1 - 1, y0 + 3, LIT2, true); }
    else {
      p.R(x0 + 1, y0 + 1, x1 - 1, y1 - 1, g);
      const n = Math.min(x1 - x0 - 2, y1 - y0 - 2) >> 1;
      for (let i = 0; i < n; i++) { p.P(x0 + 2 + i, y0 + 1 + i, gl); p.P(x0 + 3 + i, y0 + 1 + i, gl); }
    }
    if (x1 - x0 > 8 && !o.single) p.R((x0 + x1) >> 1, y0 + 1, ((x0 + x1) >> 1) + 1, y1 - 1, frame);
    if (!o.fixed) p.windows.push({ x0: x0 + 1, y0: y0 + 1, x1: x1 - 1, y1: y1 - 1, on, off: p.col(g), mid: x1 - x0 > 8 && !o.single ? (x0 + x1) >> 1 : -1, frame: p.col(frame) });
  }

  function sky(p, gy) {
    const bands = p.night ? ['#0F1533', '#151C42', '#1C2452', '#252D62', '#2E3670'] : ['#8FCDF3', '#A4D8F6', '#BBE2F8', '#D0EBFA', '#E4F4FB'];
    const edges = [0, gy * 0.15, gy * 0.31, gy * 0.47, gy * 0.64, gy].map(Math.round);
    bands.forEach((c, i) => {
      p.R(0, edges[i], p.W, edges[i + 1], c, true);
      if (i) for (let x = 0; x < p.W; x++) { if (x % 2 === 0) p.P(x, edges[i], bands[i - 1], true); if (x % 4 === 1) p.P(x, edges[i] + 1, bands[i - 1], true); }
    });
    if (p.night) {
      const n = Math.round(p.W * gy / 820);
      for (let i = 0; i < n; i++) {
        const x = Math.floor(p.rnd() * p.W), y = Math.floor(p.rnd() * gy * 0.6), big = p.rnd() < 0.4;
        p.P(x, y, big ? '#FFFFFF' : '#AEB8E8', true); p.stars.push([x, y]);
      }
    }
  }
  function sunMoon(p, x, y) {
    if (p.night) {
      for (let yy = -8; yy <= 8; yy++) for (let xx = -8; xx <= 8; xx++)
        if (xx * xx + yy * yy <= 64 && (xx + 4) ** 2 + (yy - 2) ** 2 > 40) p.P(x + xx, y + yy, '#FFF1B8', true);
    } else {
      for (let yy = -11; yy <= 11; yy++) for (let xx = -11; xx <= 11; xx++) {
        const d = xx * xx + yy * yy;
        if (d <= 60) p.P(x + xx, y + yy, '#FFF6CF', true);
        else if (d <= 121 && (xx + yy) % 2 === 0) p.P(x + xx, y + yy, '#F4F0D8', true);
      }
    }
  }
  function farApts(p, list, gy) {
    const far = p.night ? '#3A3A72' : '#F0C3A2', farw = p.night ? '#4A4A85' : '#E2A887';
    list.forEach(([x0, top, w]) => {
      p.R(x0, top, x0 + w, gy, far, true); p.R(x0, top, x0 + w, top + 2, farw, true);
      for (let yy = top + 5; yy < gy - 2; yy += 5)
        for (let xx = x0 + 3; xx < x0 + w - 2; xx += 4)
          p.R(xx, yy, xx + 2, yy + 2, p.night && p.rnd() < 0.45 ? LIT : farw, true);
    });
  }
  function treeLine(p, x0, x1, y) {
    for (let x = x0; x < x1; x += 6) {
      const r = 6 + Math.floor(p.rnd() * 3);
      for (let yy = -r; yy < r; yy++) for (let xx = -r; xx < r; xx++)
        if (xx * xx + yy * yy < r * r) p.P(x + xx, y + yy, yy < -2 ? '#5E9C62' : '#4C8752');
    }
  }
  function ground(p, gy, sw) {
    const cy = gy + sw;
    p.R(0, gy, p.W, cy, '#E8D0B0');
    for (let x = 0; x < p.W; x += 10) p.R(x, gy, x + 1, cy, '#D6B994');
    p.R(0, gy + (sw >> 1), p.W, gy + (sw >> 1) + 1, '#D6B994');
    p.R(0, cy, p.W, cy + 2, '#BCAE9F');
    p.R(0, cy + 2, p.W, p.H, p.night ? '#3E3C55' : '#6E6A72', true);
    const dy = cy + 2 + Math.max(2, ((p.H - cy - 2) >> 1) - 1);
    for (let x = 4; x < p.W; x += 22) p.R(x, dy, x + 12, dy + 2, '#F2EEE6');
    p.shade(0, gy, p.W, gy + 2, 0.22);
    p.gy = gy; p.cy = cy;
  }
  function stripes(p, x0, x1, y0, y1, c, c2 = '#FFFFFF') { for (let x = x0; x < x1; x++) p.R(x, y0, x + 1, y1, (x >> 2) % 2 ? c : c2); }
  function signText(p, x0, x1, y, c) {
    // 작은 픽셀 글자 흉내 (실제 글자는 쓰지 않아요)
    let x = x0;
    while (x < x1 - 3) { const w = 2 + Math.floor(p.rnd() * 3); p.R(x, y, Math.min(x + w, x1), y + 2, c); x += w + 2; }
  }
  function shop(p, x0, x1, top, gy, o) {
    p.R(x0, top, x1, gy, o.wall); p.R(x0, top - 2, x1, top, '#D9B58C'); p.R(x0, top - 3, x1, top - 2, '#C9A27A');
    if (o.tank) { const tx = x0 + ((x1 - x0) * 0.6 | 0); p.R(tx, top - 9, tx + 8, top - 3, '#4E8B5A'); p.R(tx - 1, top - 10, tx + 9, top - 9, '#3B6B44'); }
    const n = Math.max(1, Math.floor((x1 - x0 - 4) / 16));
    const pad = Math.floor((x1 - x0 - n * 16 + 4) / 2);
    for (let y = top + 5; y + 11 < gy - 31; y += 17)
      for (let i = 0; i < n; i++) glass(p, x0 + pad + i * 16, y, x0 + pad + i * 16 + 12, y + 11);
    p.R(x0 + 2, gy - 30, x1 - 2, gy - 22, o.sign);
    signText(p, x0 + 6, x1 - 6, gy - 27, o.text || '#FFF4EC');
    stripes(p, x0 + 2, x1 - 2, gy - 22, gy - 18, o.sign);
    p.R(x0 + 2, gy - 18, x1 - 2, gy - 17, p.col(o.sign).map(v => v * 0.8));
    glass(p, x0 + 3, gy - 16, x1 - 3, gy, { frame: '#7A5A3C', g: '#F3E2B8', gl: '#FFF4D6', lit: true, fixed: true });
    if (o.goods) o.goods(p, x0 + 4, gy - 15, x1 - 4, gy);
    p.shade(x1 - 3, top, x1, gy); p.shade(x0, top, x1, top + 2, 0.25);
  }
  function tree(p, cx, top, gy, cols, trunk = '#7A4E2E') {
    p.R(cx - 1, top + 22, cx + 2, gy, trunk);
    [[0, 8, 9], [-7, 14, 7], [7, 14, 7], [0, 16, 8], [-4, 3, 5], [5, 4, 5]].forEach(([dx, dy, r]) => {
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) {
        let c = y < -r / 3 ? cols[0] : y < r / 2 ? cols[1] : cols[2];
        if ((x * 7 + y * 3) % 11 === 0) c = cols[0];
        p.P(cx + dx + x, top + dy + y, c);
      }
    });
    p.trees.push({ cx, cy: top + 11, r: 13, cols });
  }
  const GINKGO = ['#F7D458', '#F2C230', '#D9A21E'], MAPLE = ['#F29A3E', '#E8742E', '#C85A22'], LEAFY = ['#7DBB6E', '#5E9C62', '#467D4E'];
  function pole(p, x, top, gy) { p.R(x, top, x + 2, gy, '#6A6A6A'); p.R(x - 6, top + 4, x + 8, top + 6, '#6A6A6A'); p.R(x + 2, top + 16, x + 5, top + 22, '#8A8A8A'); }
  function wires(p, xs, y, sag) {
    const pts = [0, ...xs, p.W];
    [0, 4].forEach(off => {
      for (let i = 0; i < pts.length - 1; i++) {
        const x0 = pts[i], x1 = pts[i + 1], s = (x1 - x0) > 100 ? sag + 2 : sag;
        for (let x = x0; x < x1; x++) { const t = (x - x0) / (x1 - x0); p.P(x, y + off + Math.round(s * 4 * t * (1 - t)), p.night ? '#0E1230' : '#3E3E48', true); }
        if (!off) p.wires.push({ x0, x1, y, s });
      }
    });
  }
  function lamp(p, x, top, gy) {
    p.R(x, top + 2, x + 2, gy, '#3E5A48'); p.R(x - 3, top, x + 5, top + 2, '#3E5A48'); p.R(x - 2, top + 2, x + 4, top + 5, p.night ? '#FFF1B8' : '#FFE9A0', true);
    p.lamps.push({ x: x + 1, y: top + 4, r: 12 });
  }
  function bollards(p, xs, gy) { xs.forEach(x => { p.R(x, gy - 6, x + 2, gy, '#55505A'); p.P(x, gy - 7, '#3E3A44'); p.P(x + 1, gy - 7, '#3E3A44'); }); }
  function planter(p, x0, gy) {
    p.R(x0, gy - 7, x0 + 10, gy, '#B9654A'); p.R(x0, gy - 8, x0 + 10, gy - 7, '#9E5440');
    ['#F2C230', '#E8742E', '#D8483A', '#F6F0E8', '#E87AA0'].forEach((c, i) => { p.P(x0 + 1 + i * 2, gy - 9, c); p.P(x0 + 2 + i * 2, gy - 10, '#4E8B5A'); });
  }
  function litter(p, gy, cy) { for (let i = 0; i < 14; i++) p.P(Math.floor(p.rnd() * p.W), gy + 1 + Math.floor(p.rnd() * (cy - gy - 2)), p.rnd() < 0.5 ? '#F2C230' : '#E8742E'); }
  function bricks(p, x0, y0, x1, y1) {
    p.R(x0, y0, x1, y1, '#C8503A');
    for (let y = y0 + 2; y < y1; y += 3) {
      const off = (y / 3 | 0) % 2 ? 0 : 3;
      p.R(x0, y, x1, y + 1, '#B4432F');
      for (let x = x0 + off; x < x1; x += 6) { p.P(x, y + 1, '#B4432F'); p.P(x, y + 2, '#B4432F'); }
    }
  }
  function openDoor(p, x0, gy, h = 24) {
    const y0 = gy - h;
    p.R(x0 - 2, y0 - 2, x0 + 28, gy, '#F1E2C2');
    p.R(x0, y0, x0 + 16, gy, LIT2, true);
    p.R(x0 + 2, y0 + 4, x0 + 6, gy, '#C99A5A', true);
    for (let y = y0 + 5; y < gy - 1; y += 4) { p.R(x0 + 2, y, x0 + 6, y + 1, '#8A5A3A', true); p.R(x0 + 3, y + 1, x0 + 5, y + 3, ['#D8483A', '#3B6FC4', '#3E8A55', '#F2C230'][(y >> 2) % 4], true); }
    p.R(x0 + 10, gy - 10, x0 + 15, gy - 9, '#C99A5A', true);
    for (let y = y0 + 1; y < gy; y++) p.R(x0 + 16, y, x0 + 21 - ((y - y0 - 1) / 10 | 0), y + 1, '#F5C842', true);
    p.R(x0 + 16, y0 + 1, x0 + 18, gy, '#E0A820', true); p.P(x0 + 19, y0 + 12, '#7A4E2E', true);
    p.R(x0 + 22, y0 + 2, x0 + 26, y0 + 8, p.night ? '#F7C65A' : '#F4E6C8', true); p.R(x0 + 23, y0, x0 + 25, y0 + 2, '#3B2E2A');
    p.spots.door = { x: x0 + 8, y: gy };
  }
  function spill(p, x0, x1, gy, cy) {
    for (let y = gy; y < cy; y++) { const w = y - gy; for (let x = x0 - w; x < x1 + w; x++) if ((x + y) % 2 === 0 || y < gy + 6) p.P(x, y, p.night ? '#FFE6A3' : '#F6E2B6', true); }
  }
  const GLYPH_HWA = ['..#....', '###.###', '.#..#.#', '###.#.#', '.#..#.#', '##..###', '#.#....'];

  /* ---------- 띠 장면 공통 (360×120) ---------- */
  const SW = 360, SH = 120, SGY = 96;
  const WALLS = ['#F2D6B2', '#F6E2C6', '#EBD8C6', '#EADDC4', '#F4DDC8'];
  const SIGNS = ['#D8483A', '#3B6FC4', '#3E8A55', '#F08A2E', '#7A5BB5'];
  const GOODS = [
    (p, x0, y0, x1, y1) => { for (let x = x0 + 2; x < x1 - 3; x += 5) { p.R(x, y1 - 8, x + 3, y1 - 2, ['#E8742E', '#F2C230', '#D8483A'][x % 3], true); } },
    (p, x0, y0, x1, y1) => { for (let y = y0 + 3; y < y1 - 2; y += 5) p.R(x0 + 2, y, x1 - 2, y + 1, '#C99A5A', true); },
    (p, x0, y0, x1, y1) => { for (let x = x0 + 3; x < x1 - 3; x += 7) { p.R(x, y1 - 5, x + 4, y1 - 1, '#B9654A', true); p.R(x + 1, y1 - 8, x + 3, y1 - 5, '#4E8B5A', true); } },
    (p, x0, y0, x1, y1) => { p.R(x0 + 2, y1 - 6, x1 - 2, y1 - 5, '#8A5A3A', true); for (let x = x0 + 4; x < x1 - 4; x += 6) p.R(x, y1 - 9, x + 3, y1 - 6, '#FFFFFF', true); },
  ];
  function strip(key, night, center, opts = {}) {
    const seed = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    const p = new Painter(SW, SH, night, seed), r = p.rnd, gy = SGY;
    const pick = (arr, k) => arr[(seed >>> k) % arr.length];
    sky(p, gy);
    sunMoon(p, 296, 18);
    farApts(p, [[8, 44, 18], [30, 50, 16], [120, 40, 22], [146, 48, 18], [196, 42, 20], [222, 50, 16], [270, 46, 18], [330, 48, 18]], gy);
    treeLine(p, 100, 260, 62);
    ground(p, gy, 11);
    shop(p, 0, 58, 36 + ((seed >>> 3) % 3) * 6, gy, { wall: pick(WALLS, 1), sign: pick(SIGNS, 2), goods: pick(GOODS, 3), tank: true });
    shop(p, 58, 112, 46 + ((seed >>> 5) % 3) * 5, gy, { wall: pick(WALLS, 4), sign: pick(SIGNS, 5), goods: pick(GOODS, 6) });
    shop(p, 248, 302, 42 + ((seed >>> 7) % 3) * 6, gy, { wall: pick(WALLS, 7), sign: pick(SIGNS, 8), goods: pick(GOODS, 9) });
    shop(p, 302, 360, 36 + ((seed >>> 9) % 3) * 6, gy, { wall: pick(WALLS, 10), sign: pick(SIGNS, 11), goods: pick(GOODS, 12), tank: true });
    center(p, gy);
    tree(p, 116, 40, gy, opts.leftTree || GINKGO);
    tree(p, 246, 42, gy, opts.rightTree || MAPLE);
    if (!opts.noLamp) lamp(p, opts.lampX || 108, 58, gy);
    pole(p, 36, 20, gy); pole(p, 326, 20, gy);
    wires(p, [36, 326], 24, 3);
    bollards(p, opts.bollards || [60, 300], gy);
    litter(p, gy, p.cy);
    return p;
  }
  function block(p, x0, x1, top, gy, wall, o = {}) {
    p.R(x0, top, x1, gy, wall); p.R(x0 - 1, top - 2, x1 + 1, top, o.cornice || '#D9B58C'); p.R(x0 - 1, top - 3, x1 + 1, top - 2, '#C9A27A');
    p.shade(x1 - 3, top, x1, gy); p.shade(x0, top, x1, top + 2, 0.25);
  }
  function upperWindows(p, x0, x1, y, h = 11, step = 18) {
    const n = Math.floor((x1 - x0) / step), pad = Math.floor((x1 - x0 - n * step) / 2) + 3;
    for (let i = 0; i < n; i++) glass(p, x0 + pad + i * step, y, x0 + pad + i * step + 12, y + h);
  }
  function signBoard(p, x0, x1, y0, y1, c, icon) {
    p.R(x0, y0, x1, y1, c); p.R(x0, y1, x1, y1 + 1, p.col(c).map(v => v * 0.75));
    if (icon) icon(p, x0, y0, x1, y1); else signText(p, x0 + 5, x1 - 5, ((y0 + y1) >> 1) - 1, '#FFF4EC');
  }
  function bigWindow(p, x0, y0, x1, y1, inside) {
    p.R(x0, y0, x1, y1, '#6B5544');
    p.R(x0 + 1, y0 + 1, x1 - 1, y1, p.night ? '#F3D38A' : '#F6E9CC', true);
    p.R(x0 + 1, y0 + 1, x1 - 1, y0 + 3, p.night ? '#FFE6A3' : '#FFF6E2', true);
    if (inside) inside(p, x0 + 1, y0 + 1, x1 - 1, y1);
    // 유리 반사
    if (!p.night) for (let i = 0; i < 6; i++) { p.tint(x0 + 6 + i, y0 + 2 + i, x0 + 8 + i, y0 + 3 + i, '#FFFFFF', 0.5); }
  }

  /* ---------- 장면들 ---------- */
  const SCENES = {};

  // 홈·소개: 안산 중앙역 앞, 벽돌집 창가의 청년과 열린 노란 문
  SCENES.home = {
    W: 320, H: 180,
    paint(night) {
      const p = new Painter(320, 180, night, 7), gy = 150;
      sky(p, gy); sunMoon(p, 266, 40);
      farApts(p, [[150, 74, 22], [176, 82, 18], [198, 70, 20], [222, 80, 18], [244, 76, 16], [10, 84, 18], [30, 78, 16]], gy);
      treeLine(p, 160, 270, 104);
      ground(p, gy, 13);
      shop(p, 0, 60, 68, gy, { wall: '#F2D6B2', sign: '#D8483A', goods: GOODS[0], tank: false });
      p.R(2, 86, 58, 95, '#3E8A55'); signText(p, 6, 54, 89, '#DDF0E2');
      shop(p, 60, 94, 86, gy, { wall: '#F6E2C6', sign: '#3B6FC4', goods: (q, a, b, c, d) => { q.disc(84, 136, 4, '#8A96A8'); q.disc(84, 136, 2, '#C8DDF0'); } });
      p.R(80, 78, 88, 84, '#4E8B5A'); p.R(79, 77, 89, 78, '#3B6B44');
      // 벽돌집
      bricks(p, 96, 62, 154, gy);
      p.R(94, 59, 156, 62, '#A63E2E'); p.R(94, 62, 156, 63, '#8E3324');
      p.R(104, 53, 112, 59, '#A63E2E'); p.R(103, 52, 113, 53, '#8E3324'); p.R(138, 54, 146, 59, '#A63E2E'); p.R(137, 53, 147, 54, '#8E3324');
      [94, 121].forEach(y => p.R(96, y, 154, y + 2, '#F1E2C2'));
      glass(p, 100, 68, 114, 88); glass(p, 136, 68, 150, 88); glass(p, 100, 98, 107, 116); glass(p, 143, 98, 150, 116);
      // 2층 큰 창 (청년은 움직이는 층에서 그려요)
      p.R(108, 94, 142, 119, '#F1E2C2'); p.R(109, 95, 141, 117, '#3B4A6B');
      p.R(110, 96, 140, 116, night ? '#F3D38A' : '#7F9BC6', night);
      if (!night) for (let i = 0; i < 10; i++) { p.P(126 + i, 97 + i, '#A9C1E0'); p.P(127 + i, 97 + i, '#A9C1E0'); }
      p.R(110, 96, 115, 116, '#D8483A'); p.R(114, 96, 115, 116, '#B8392D'); p.R(110, 96, 140, 97, '#B8392D');
      if (night) { p.R(136, 108, 137, 116, '#3B2E2A', true); p.R(134, 105, 139, 108, '#FFF1B8', true); }
      p.R(108, 116, 142, 119, '#F1E2C2'); p.R(108, 119, 142, 120, '#8E3324');
      p.spots.window = { x0: 108, y0: 94, x1: 142, y1: 120 };
      openDoor(p, 112, gy, 24);
      spill(p, 112, 128, gy, 163);
      planter(p, 100, gy); planter(p, 142, gy);
      p.R(146, 128, 150, 133, '#4E8B5A');
      p.shade(150, 62, 154, gy); p.shade(96, 62, 154, 64, 0.3);
      lamp(p, 158, 96, gy);
      // 역
      p.R(170, 90, 264, gy, '#F3EFE4');
      for (let x = 166; x < 268; x++) { const h = Math.round(10 * Math.sin(Math.PI * (x - 166) / 102)); p.R(x, 86 - h, x + 1, 90, '#5E9A6A'); p.P(x, 86 - h, '#4E7F5C'); }
      for (let x = 172; x < 264; x += 8) p.R(x, 78, x + 1, 86, '#4E7F5C');
      p.R(166, 96, 268, 99, '#4E7F5C');
      p.R(170, 99, 264, 101, '#F5C842');
      [172, 206, 240, 262].forEach(x => p.R(x, 99, x + 3, gy, '#4E7F5C'));
      p.R(175, 103, 205, gy, night ? '#F3D38A' : '#DCEBF3', night); p.R(209, 103, 239, gy, night ? '#F3D38A' : '#DCEBF3', night);
      for (let x = 176; x < 205; x += 7) p.R(x, 103, x + 1, gy, '#A9C4D4');
      for (let x = 210; x < 239; x += 7) p.R(x, 103, x + 1, gy, '#A9C4D4');
      for (let i = 0; i < 20; i++) p.R(212 + i, 148 - i * 2, 224 + i, gy - i * 2, i % 2 ? '#E9C87A' : '#F2D898');
      p.R(184, 140, 187, gy, '#8A96A8'); p.R(196, 140, 199, gy, '#8A96A8');
      p.R(243, 100, 256, 146, '#E4E8EC'); p.R(245, 102, 254, 142, '#2F5FAF', night);
      for (let y = 106; y < 138; y += 6) p.R(247, y, 252, y + 3, '#FFFFFF', true);
      p.spots.train = { x0: 166, x1: 268, y: 88 };
      // 오른쪽 상가
      shop(p, 266, 294, 70, gy, { wall: '#F2D6B2', sign: '#3B6FC4', goods: GOODS[1] });
      shop(p, 294, 320, 70, gy, { wall: '#F2D6B2', sign: '#3E8A55', goods: GOODS[2], tank: true });
      tree(p, 76, 92, gy, GINKGO); tree(p, 166, 94, gy, LEAFY); tree(p, 286, 90, gy, MAPLE);
      pole(p, 70, 74, gy); pole(p, 262, 74, gy);
      wires(p, [70, 262], 80, 4);
      bollards(p, [92, 108, 146, 168, 206, 264], gy);
      litter(p, gy, 163);
      p.person = { x: 118, y: 101 };
      return p;
    },
  };

  const S = (key, center, opts) => { SCENES[key] = { W: SW, H: SH, paint: night => strip(key, night, center, opts) }; };

  // 구성원: 긴 테이블과 머그 여섯 개가 보이는 작은 사무실
  S('members', (p, gy) => {
    block(p, 124, 238, 40, gy, '#F4E6C8'); upperWindows(p, 124, 238, 45);
    signBoard(p, 128, 234, 61, 69, '#7A6BC8', (q, a, b, c) => { q.sprite(176, 62, ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], { '#': '#FFFFFF' }); });
    bigWindow(p, 128, 71, 212, gy, (q, a, b, c, d) => {
      q.R(a + 6, d - 9, c - 6, d - 7, '#8A5A3A', true); q.R(a + 8, d - 7, a + 10, d, '#6B4A30', true); q.R(c - 10, d - 7, c - 8, d, '#6B4A30', true);
      ['#D8483A', '#F2C230', '#3B6FC4', '#3E8A55', '#E87AA0', '#7A5BB5'].forEach((col, i) => { q.R(a + 12 + i * 11, d - 12, a + 15 + i * 11, d - 9, col, true); q.P(a + 15 + i * 11, d - 11, col, true); });
      q.R(a + 2, d - 8, a + 5, d, '#B9654A', true); q.R(a + 1, d - 14, a + 6, d - 8, '#4E8B5A', true);
    });
    glass(p, 216, 74, 232, gy, { frame: '#6B5544', g: '#C9A27A', gl: '#E3C49A', lit: false, fixed: true, single: true });
  });

  // 브랜드: 和 간판 견본이 걸린 간판 가게
  S('brand', (p, gy) => {
    block(p, 124, 238, 36, gy, '#EFE3D3'); upperWindows(p, 124, 238, 41);
    signBoard(p, 128, 234, 58, 66, '#2B2330');
    bigWindow(p, 128, 69, 234, gy, (q, a, b, c, d) => {
      ['#D8483A', '#3B6FC4', '#F2C230', '#3E8A55', '#7A6BC8'].forEach((col, i) => {
        const x = a + 4 + i * 20, y = b + 4 + (i % 2) * 5;
        q.R(x, y, x + 15, y + 13, col, true); q.R(x, y + 13, x + 15, y + 14, '#5A4636', true);
        q.sprite(x + 4, y + 3, GLYPH_HWA, { '#': '#FFFFFF' }, true);
      });
      q.R(a, d - 3, c, d, '#C99A5A', true);
    });
  });

  // 공지사항: 유리 커튼월 행정복지센터와 동네 게시판
  S('notice', (p, gy) => {
    p.R(146, 30, 238, gy, p.night ? '#7E93A8' : '#BFD8E6');
    for (let y = 32; y < gy - 8; y += 8) for (let x = 148; x < 236; x += 11) glass(p, x, y, x + 10, y + 7, { frame: '#7F97A8', g: '#9EC3D8', gl: '#D6EAF4', single: true });
    p.R(144, 28, 240, 30, '#9AA6AE'); p.shade(234, 30, 238, gy);
    p.R(126, 26, 140, gy, '#C9C6BE'); p.R(140, 26, 146, 30, '#C9C6BE'); p.shade(136, 26, 140, gy, 0.2);
    p.R(129, 32, 137, 78, '#8E8A82'); for (let y = 35; y < 75; y += 6) p.R(131, y, 135, y + 3, '#F4F1EA');
    for (let i = 0; i < 4; i++) p.R(166 - i * 2, gy - 2 - i * 2, 222 + i * 2, gy - i * 2, i % 2 ? '#D9D4CA' : '#CFC9BE');
    p.R(166, gy - 10, 222, gy - 9, '#9EC3D8');
    p.R(196, 72, 228, 88, '#8A5A3A'); p.R(198, 74, 226, 86, '#C99A5A');
    [['#FFFFFF', 200, 76], ['#F2C230', 207, 75], ['#E87AA0', 214, 77], ['#9EC3D8', 220, 75], ['#FFFFFF', 203, 81], ['#B8E0A0', 211, 81], ['#F2C230', 218, 81]].forEach(([c, x, y]) => { p.R(x, y, x + 5, y + 4, c); p.P(x + 2, y, '#D8483A'); });
    p.R(199, 88, 201, gy, '#6B4A30'); p.R(223, 88, 225, gy, '#6B4A30');
    p.R(150, gy - 6, 162, gy, '#4E8B5A'); p.R(226, gy - 6, 236, gy, '#4E8B5A');
  }, { noLamp: false });

  // 일정: 빨간 아치와 큰 시계가 있는 광장 건물 (시계 바늘은 실제 시각)
  S('schedule', (p, gy) => {
    block(p, 124, 238, 30, gy, '#F1E7D6');
    for (let a = 0; a <= 180; a += 1) {
      const t = a * Math.PI / 180;
      for (let r = 25; r <= 30; r++) p.P(Math.round(181 + Math.cos(t) * r), Math.round(64 - Math.sin(t) * r), r < 27 ? '#B8392D' : '#D8483A');
    }
    p.R(151, 64, 157, gy - 26, '#D8483A'); p.R(205, 64, 211, gy - 26, '#D8483A');
    p.disc(181, 56, 15, '#F4F1EA', true); p.disc(181, 56, 13, p.night ? '#3E8F6B' : '#2E7D5B', true);
    for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; p.P(Math.round(181 + Math.cos(t) * 11), Math.round(56 + Math.sin(t) * 11), '#FFFFFF'); }
    p.spots.clock = { x: 181, y: 56 };
    glass(p, 130, 36, 144, 50); glass(p, 218, 36, 232, 50);
    signBoard(p, 130, 232, gy - 26, gy - 19, '#2E7D5B');
    bigWindow(p, 130, gy - 17, 200, gy, (q, a, b, c, d) => {
      for (let i = 0; i < 5; i++) { const x = a + 6 + i * 13; q.disc(x, b + 6, 3, '#FFFFFF', true); q.P(x, b + 5, '#2B2330', true); q.P(x + 1, b + 6, '#2B2330', true); q.R(x - 1, b + 10, x + 2, b + 11, '#8A5A3A', true); }
    });
    glass(p, 206, gy - 17, 230, gy, { frame: '#6B5544', g: '#DCEBF3', gl: '#FFFFFF', lit: true, fixed: true });
  });

  // 시작하기: 문이 활짝 열린 2층 벽돌집
  S('start', (p, gy) => {
    bricks(p, 146, 38, 216, gy);
    p.R(144, 35, 218, 38, '#A63E2E'); p.R(144, 38, 218, 39, '#8E3324'); p.R(154, 29, 162, 35, '#A63E2E'); p.R(153, 28, 163, 29, '#8E3324');
    p.R(146, 64, 216, 66, '#F1E2C2');
    glass(p, 152, 44, 166, 60); glass(p, 174, 44, 188, 60); glass(p, 196, 44, 210, 60);
    glass(p, 150, 72, 162, 88); glass(p, 202, 72, 214, 88);
    openDoor(p, 170, gy, 26);
    p.R(165, gy - 30, 167, gy - 22, '#3B2E2A'); p.R(164, gy - 22, 168, gy - 17, p.night ? '#FFD978' : '#F4E6C8', true);
    spill(p, 170, 186, gy, p.cy);
    planter(p, 150, gy); planter(p, 202, gy);
    p.shade(212, 38, 216, gy); p.shade(146, 38, 216, 40, 0.3);
  });

  // 커뮤니티: 방석과 낮은 상이 보이는 사랑방, 밖에는 컵 두 개 놓인 벤치
  S('community', (p, gy) => {
    block(p, 124, 238, 38, gy, '#F6E7D0'); upperWindows(p, 124, 238, 43);
    signBoard(p, 128, 234, 59, 67, '#E8742E', (q) => { q.sprite(176, 60, ['...#...', '..###..', '.#####.', '#######', '.#...#.', '.#.#.#.'], { '#': '#FFFFFF' }); });
    bigWindow(p, 128, 70, 210, gy, (q, a, b, c, d) => {
      q.R(a + 22, d - 8, c - 22, d - 6, '#8A5A3A', true); q.R(a + 24, d - 6, a + 26, d - 1, '#6B4A30', true); q.R(c - 26, d - 6, c - 24, d - 1, '#6B4A30', true);
      [['#D8483A', a + 8], ['#3B6FC4', a + 50], ['#F2C230', a + 64], ['#3E8A55', a + 16]].forEach(([col, x]) => { q.R(x, d - 4, x + 9, d - 1, col, true); });
      q.R(a + 34, d - 11, a + 37, d - 8, '#FFFFFF', true); q.R(a + 42, d - 11, a + 45, d - 8, '#FFFFFF', true);
      q.R(c - 8, b + 3, c - 3, b + 12, '#4E8B5A', true);
    });
    glass(p, 214, 72, 232, gy, { frame: '#6B5544', g: '#C9A27A', gl: '#E3C49A', lit: false, fixed: true, single: true });
    p.R(150, gy + 3, 186, gy + 5, '#8A5A3A'); p.R(152, gy + 5, 154, gy + 9, '#6B4A30'); p.R(182, gy + 5, 184, gy + 9, '#6B4A30');
    p.R(158, gy + 1, 161, gy + 3, '#FFFFFF'); p.R(170, gy + 1, 173, gy + 3, '#F2C230');
  });

  // 웨비나: 화상회의 화면이 켜진 작업실
  S('webinar', (p, gy) => {
    block(p, 124, 238, 36, gy, '#E9E4F2'); upperWindows(p, 124, 222, 41);
    p.R(224, 38, 234, 86, '#3B6FC4'); for (let y = 42; y < 82; y += 6) p.R(227, y, 231, y + 3, '#FFFFFF');
    signBoard(p, 128, 220, 58, 66, '#4B4E6D');
    bigWindow(p, 128, 69, 220, gy, (q, a, b, c, d) => {
      q.R(a + 22, b + 3, a + 62, b + 21, '#2B2F45', true);
      const cols = ['#F2C230', '#7FB0E8', '#E87AA0', '#8BD0A0', '#F29A3E', '#B6A6E8'];
      for (let i = 0; i < 6; i++) { const x = a + 24 + (i % 3) * 13, y = b + 5 + (i / 3 | 0) * 8; q.R(x, y, x + 11, y + 6, cols[i], true); q.R(x + 4, y + 2, x + 7, y + 6, q.col(cols[i]).map(v => v * 0.75), true); }
      q.spots.screen = { x: a + 24, y: b + 5 };
      q.R(a + 40, b + 21, a + 44, d - 6, '#5A5A6A', true); q.R(a + 6, d - 6, c - 6, d - 4, '#8A5A3A', true);
      q.R(a + 8, d - 9, a + 18, d - 6, '#A9B4C4', true); q.R(c - 20, d - 9, c - 10, d - 6, '#A9B4C4', true);
      for (let t = 0; t < 360; t += 8) { const r = t * Math.PI / 180; q.P(Math.round(c - 10 + Math.cos(r) * 5), Math.round(b + 9 + Math.sin(r) * 5), '#FFFFFF', true); }
      q.R(c - 11, b + 14, c - 9, d - 6, '#5A5A6A', true);
    });
  });

  // 오프라인 소모임: 줄전구가 걸린 동네 카페와 바깥 테이블
  S('offline', (p, gy) => {
    block(p, 124, 238, 40, gy, '#F3E0C8'); upperWindows(p, 124, 238, 45);
    signBoard(p, 128, 234, 61, 69, '#6B4A30', (q) => { q.sprite(175, 62, ['.#.#...', '#####..', '#####.#', '######.', '.###...', '#####..'], { '#': '#F6E2B6' }); });
    bigWindow(p, 128, 75, 234, gy, (q, a, b, c, d) => { q.R(a, d - 6, c, d - 5, '#8A5A3A', true); for (let x = a + 6; x < c - 4; x += 10) q.R(x, d - 9, x + 3, d - 6, '#FFFFFF', true); q.R(a + 4, b + 2, a + 40, b + 4, '#3B2E2A', true); });
    p.bulbs = []; for (let x = 124; x <= 238; x += 6) { const y = 72 + Math.round(3 * Math.sin(Math.PI * ((x - 124) % 38) / 38)); p.P(x, y - 1, '#3E3E48', true); p.bulbs.push([x, y]); }
    [[146, '#F4F1EA'], [196, '#F4F1EA']].forEach(([x, c]) => { p.R(x - 6, gy + 3, x + 7, gy + 5, c); p.R(x, gy + 5, x + 2, gy + 10, '#55505A'); p.R(x - 10, gy + 4, x - 8, gy + 10, '#8A5A3A'); p.R(x + 9, gy + 4, x + 11, gy + 10, '#8A5A3A'); p.R(x - 2, gy + 1, x + 1, gy + 3, '#FFFFFF'); });
  });

  // 스터디: 초록 스탠드가 줄지은 독서실
  S('education', (p, gy) => {
    block(p, 124, 238, 30, gy, '#EDE6D6');
    p.R(224, 34, 234, 80, '#3E8A55'); for (let y = 38; y < 76; y += 6) p.R(227, y, 231, y + 3, '#FFFFFF');
    signBoard(p, 128, 220, 34, 42, '#2E5D8A');
    [[128, 46, 220, 68], [128, 72, 220, gy]].forEach(([a0, b0, c0, d0]) => bigWindow(p, a0, b0, c0, d0, (q, a, b, c, d) => {
      q.R(a, d - 6, c, d - 4, '#8A5A3A', true);
      for (let x = a + 6; x < c - 6; x += 14) { q.R(x, d - 10, x + 1, d - 6, '#2B4F3A', true); q.R(x - 2, d - 12, x + 3, d - 10, '#3E8A55', true); q.P(x, d - 9, p.night ? '#FFF1B8' : '#F6E9CC', true); q.R(x + 4, d - 8, x + 8, d - 6, '#FFFFFF', true); }
      for (let x = a + 2; x < c - 2; x += 3) q.R(x, b + 2, x + 2, b + 7, ['#D8483A', '#3B6FC4', '#3E8A55', '#F2C230', '#7A5BB5'][x % 5], true);
    }));
  });

  // 자주 묻는 질문: i 표시가 있는 안내소와 방향 표지판
  S('faq', (p, gy) => {
    block(p, 140, 222, 50, gy, '#F2E6D6');
    p.disc(181, 64, 8, '#3B6FC4'); p.R(180, 59, 182, 61, '#FFFFFF'); p.R(180, 62, 182, 69, '#FFFFFF');
    p.R(146, 76, 216, 78, '#8A5A3A');
    bigWindow(p, 146, 78, 216, gy, (q, a, b, c, d) => {
      q.R(a, d - 8, c, d, '#C99A5A', true); q.R(a, d - 9, c, d - 8, '#8A5A3A', true);
      for (let x = a + 4; x < c - 4; x += 6) q.R(x, b + 4, x + 4, b + 10, ['#FFFFFF', '#F2C230', '#9EC3D8', '#B8E0A0'][x % 4], true);
    });
    p.R(126, 50, 128, gy, '#6B4A30');
    [['#D8483A', 52, 1], ['#3B6FC4', 60, -1], ['#3E8A55', 68, 1], ['#F2C230', 76, -1]].forEach(([c, y, d]) => {
      const x0 = d > 0 ? 128 : 112; p.R(x0, y, x0 + 14, y + 5, c);
      if (d > 0) { p.P(x0 + 14, y + 1, c); p.P(x0 + 14, y + 2, c); p.P(x0 + 14, y + 3, c); p.P(x0 + 15, y + 2, c); } else { p.P(x0 - 1, y + 1, c); p.P(x0 - 1, y + 2, c); p.P(x0 - 1, y + 3, c); p.P(x0 - 2, y + 2, c); }
    });
    p.R(226, 70, 236, gy, '#4E8B5A');
  }, { lampX: 236 });

  // 도움받기: 초록 십자가가 빛나는 약국
  S('help', (p, gy) => {
    block(p, 124, 238, 36, gy, '#F4F1EA'); upperWindows(p, 124, 200, 41);
    p.R(206, 40, 226, 60, '#2E7D5B'); p.R(213, 43, 219, 57, '#FFFFFF'); p.R(209, 47, 223, 53, '#FFFFFF');
    p.spots.cross = { x0: 206, y0: 40, x1: 226, y1: 60 };
    signBoard(p, 128, 234, 63, 71, '#2E7D5B');
    bigWindow(p, 128, 74, 206, gy, (q, a, b, c, d) => {
      for (let y = b + 4; y < d - 2; y += 6) { q.R(a + 2, y + 4, c - 2, y + 5, '#C9C6BE', true); for (let x = a + 4; x < c - 4; x += 4) q.R(x, y + 1, x + 3, y + 4, ['#FFFFFF', '#9EC3D8', '#F2C230', '#E87AA0', '#B8E0A0'][(x + y) % 5], true); }
    });
    glass(p, 210, 76, 232, gy, { frame: '#5B6B7E', g: '#DCEBF3', gl: '#FFFFFF', lit: true, fixed: true });
  });

  // 문의: 빨간 우체통이 있는 우체국 (편지가 떠올라요)
  S('contact', (p, gy) => {
    block(p, 124, 238, 38, gy, '#F2E6D6'); upperWindows(p, 124, 238, 43);
    signBoard(p, 128, 234, 59, 67, '#D8483A', (q) => { q.R(175, 60, 187, 67, '#FFFFFF'); for (let i = 0; i < 6; i++) { q.P(175 + i, 60 + (i >> 1), '#D8483A'); q.P(186 - i, 60 + (i >> 1), '#D8483A'); } });
    bigWindow(p, 128, 70, 212, gy, (q, a, b, c, d) => {
      q.R(a, d - 8, c, d, '#C99A5A', true); q.R(a, d - 9, c, d - 8, '#8A5A3A', true);
      [[a + 10, 8, 6], [a + 20, 6, 4], [a + 46, 10, 7], [a + 58, 6, 5]].forEach(([x, w, h]) => { q.R(x, d - 9 - h, x + w, d - 9, '#C9965A', true); q.R(x + (w >> 1), d - 9 - h, x + (w >> 1) + 1, d - 9, '#E8C88A', true); });
    });
    glass(p, 216, 72, 232, gy, { frame: '#6B5544', g: '#C9A27A', gl: '#E3C49A', lit: false, fixed: true, single: true });
    p.R(238, gy - 16, 248, gy - 2, '#D8483A'); p.R(237, gy - 18, 249, gy - 16, '#B8392D'); p.R(240, gy - 12, 246, gy - 11, '#3B2E2A'); p.R(241, gy - 2, 245, gy, '#55505A'); p.R(240, gy - 8, 246, gy - 6, '#FFFFFF');
    p.spots.letters = { x: 200, y: gy - 30 };
  }, { rightTree: LEAFY });

  // 협업 · 자료: 줄전구로 이어진 나란한 두 가게
  S('partner', (p, gy) => {
    block(p, 124, 180, 40, gy, '#F2E1C8'); block(p, 182, 238, 46, gy, '#E6EEF2', { cornice: '#B8C8D4' });
    glass(p, 130, 45, 144, 58); glass(p, 160, 45, 174, 58); glass(p, 188, 51, 202, 62); glass(p, 218, 51, 232, 62);
    signBoard(p, 127, 177, 64, 71, '#3E8A55'); signBoard(p, 185, 235, 66, 73, '#3B6FC4');
    bigWindow(p, 128, 74, 176, gy, (q, a, b, c, d) => { for (let x = a + 3; x < c - 3; x += 8) { q.R(x, d - 6, x + 6, d, '#B9654A', true); q.R(x + 1, d - 12, x + 5, d - 6, ['#E87AA0', '#F2C230', '#D8483A'][x % 3], true); } });
    bigWindow(p, 186, 76, 234, gy, (q, a, b, c, d) => { for (let y = b + 3; y < d - 2; y += 6) { q.R(a + 2, y + 4, c - 2, y + 5, '#8A5A3A', true); for (let x = a + 4; x < c - 4; x += 3) q.R(x, y, x + 2, y + 4, ['#D8483A', '#3B6FC4', '#F2C230', '#3E8A55'][x % 4], true); } });
    p.bulbs = []; for (let x = 140; x <= 222; x += 5) { const t = (x - 140) / 82, y = 42 + Math.round(10 * 4 * t * (1 - t)); p.P(x, y - 1, '#3E3E48', true); p.bulbs.push([x, y]); }
    planter(p, 160, gy); planter(p, 192, gy);
  });

  // 매거진: 잡지 표지가 진열된 동네 책방
  S('magazine', (p, gy) => {
    block(p, 124, 238, 38, gy, '#EDE2D0'); upperWindows(p, 124, 238, 43);
    signBoard(p, 128, 234, 59, 67, '#7A5BB5', (q) => { q.R(174, 60, 181, 66, '#FFFFFF'); q.R(181, 60, 188, 66, '#F4F1EA'); q.R(181, 60, 182, 66, '#C9C6BE'); });
    bigWindow(p, 128, 70, 206, gy, (q, a, b, c, d) => {
      const cols = ['#D8483A', '#F2C230', '#3B6FC4', '#E87AA0', '#3E8A55', '#F29A3E', '#7A5BB5', '#9EC3D8'];
      for (let i = 0; i < 8; i++) { const x = a + 3 + (i % 4) * 19, y = b + 3 + (i >> 2) * 13; q.R(x, y, x + 12, y + 11, cols[i], true); q.R(x + 2, y + 2, x + 10, y + 3, '#FFFFFF', true); q.R(x + 3, y + 5, x + 9, y + 9, q.col(cols[i]).map(v => v * 0.8), true); }
    });
    glass(p, 210, 72, 232, gy, { frame: '#6B5544', g: '#C9A27A', gl: '#E3C49A', lit: false, fixed: true, single: true });
    p.R(212, gy + 1, 236, gy + 9, '#8A5A3A');
    for (let i = 0; i < 4; i++) p.R(214 + i * 5, gy - 3, 218 + i * 5, gy + 3, ['#E87AA0', '#3B6FC4', '#F2C230', '#3E8A55'][i]);
  }, { lampX: 240 });

  /* ---------- 움직이는 층 ---------- */
  const PERSON = [
    '...HHHH.....', '..HHHHHH....', '.HHHHHHSS...', '.HHHHHSSS...', '.HHHHHSSE...', '..HHHHSS....', '...HHCC.....',
    '..WWWWWW....', '.WWWWWWWAA..', '.WWWWWWAASK.', '.WWWWWAJJJJ.', '.WWWWWJJJJJJ', '.DWWWWJJ..JJ', '.DDWWJJJ..JJ', '..JJJJJ...TT'];
  const PERSON_WAVE = PERSON.slice(); // 팔을 들어 손 흔들기
  PERSON_WAVE[5] = '..HHHHSS..K.'; PERSON_WAVE[6] = '...HHCC..AK.'; PERSON_WAVE[7] = '..WWWWWWAA..'; PERSON_WAVE[8] = '.WWWWWWWA...'; PERSON_WAVE[9] = '.WWWWWWW....';
  const PPAL = { H: '#2B2330', S: '#F2C7A5', E: '#3A2A2A', C: '#E6B894', W: '#EFE6D2', D: '#CFC2A6', A: '#E2D7BF', K: '#F2C7A5', J: '#5A78A8', T: '#FFFFFF' };

  function Town(canvas, key) {
    const sc = SCENES[key]; if (!sc) return null;
    const W = sc.W, H = sc.H;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const root = document.documentElement;
    const host = canvas.parentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let night, p, bg, R = rng(11);
    const ptr = { x: -99, y: -99, on: false };
    let leaves = [], flies = [], birds = [], perch = [], sparks = [], letters = [], toggled = new Set(), shoot = null, nextShoot = 6;
    let wave = 0, lastT = 0, visible = false, raf = 0, time = 0;
    const clouds = Array.from({ length: W > 330 ? 5 : 5 }, (_, i) => ({ x: R() * W, y: 8 + R() * H * 0.28, w: 18 + R() * 18, v: 1.2 + R() * 2.2 }));

    function build() {
      night = root.getAttribute('data-theme') === 'dark';
      p = sc.paint(night);
      bg = new ImageData(p.d, W, H);
      toggled.clear();
      flies = night ? Array.from({ length: 9 }, (_, i) => {
        const t = p.trees[i % Math.max(1, p.trees.length)] || { cx: W / 2, cy: H / 2 };
        return { x: t.cx + (R() - 0.5) * 30, y: t.cy + (R() - 0.2) * 24, vx: 0, vy: 0, ph: R() * 6, per: 2.2 + R() * 2.5, hx: t.cx, hy: t.cy + 8 };
      }) : [];
      perch = [];
      if (!night && p.wires.length) {
        for (let i = 0; i < 3; i++) {
          const w = p.wires[Math.floor(R() * p.wires.length)], x = Math.round(w.x0 + 8 + R() * (w.x1 - w.x0 - 16));
          const t = (x - w.x0) / (w.x1 - w.x0), y = w.y + Math.round(w.s * 4 * t * (1 - t));
          perch.push({ hx: x, hy: y, x, y, state: 'sit', t: 0, vx: 0, vy: 0, look: R() < 0.5 ? 1 : -1 });
        }
      }
    }

    const dot = (x, y, c, a = 1) => { if (a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); };
    const rect = (x, y, w, h, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w, h); };
    function sprite(x, y, rows, pal) { rows.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) { const c = pal[row[xx]]; if (c) rect(x + xx, y + yy, 1, 1, c); } }); }
    const dim = c => night ? css(mix(rgb(c), NAVY, 0.62)) : c;

    function drawCloud(c) {
      const col = night ? '#3A437E' : '#FFFFFF', sh = night ? '#2F3870' : '#E3EFF7', a = night ? 0.7 : 0.95;
      const x = Math.round(c.x), y = Math.round(c.y), w = Math.round(c.w);
      rect(x, y, w, 4, col, a); rect(x + 3, y - 3, w - 9, 3, col, a); rect(x + 6, y - 5, Math.max(3, (w >> 1) - 6), 2, col, a); rect(x, y + 3, w, 1, sh, a);
    }
    function bird(x, y, f, c) {
      // 날갯짓 2프레임
      if (f) { dot(x - 2, y - 1, c); dot(x - 1, y, c); dot(x, y, c); dot(x + 1, y, c); dot(x + 2, y - 1, c); }
      else { dot(x - 2, y + 1, c); dot(x - 1, y, c); dot(x, y, c); dot(x + 1, y, c); dot(x + 2, y + 1, c); }
    }
    function sitBird(b) { const c = '#3A3A48'; rect(b.x - 1, b.y - 3, 3, 2, c); dot(b.x + b.look, b.y - 4, c); dot(b.x + b.look * 2, b.y - 3, '#E8A040'); dot(b.x - b.look, b.y - 1, c); }

    function spawnLeaf(x, y, burst) {
      const t = p.trees[Math.floor(R() * p.trees.length)];
      const cols = t ? t.cols : GINKGO;
      leaves.push({
        x: x != null ? x : t.cx + (R() - 0.5) * t.r * 1.6, y: y != null ? y : t.cy + (R() - 0.5) * t.r,
        vx: burst ? (R() - 0.5) * 40 : 0, vy: burst ? -10 - R() * 25 : 0, w: 1.8 + R() * 1.4, ph: R() * 6.28, amp: 5 + R() * 6,
        c: cols[Math.floor(R() * 3)], back: '#FFF0C4', floor: p.gy + 1 + R() * (p.cy - p.gy - 3), rest: 0, age: 0, px: 0,
      });
    }

    function update(dt) {
      time += dt;
      clouds.forEach(c => { c.x += c.v * dt; if (c.x > W + 4) { c.x = -c.w - R() * 40; c.y = 8 + R() * H * 0.28; } });
      // 잎: 진자처럼 흔들리며 떨어지고, 바닥에 눕고, 흐려져요
      if (p.trees.length && !night && leaves.length < 26 && R() < dt * 1.6) spawnLeaf();
      if (p.trees.length && night && leaves.length < 8 && R() < dt * 0.4) spawnLeaf();
      leaves.forEach(l => {
        l.age += dt;
        if (l.rest) { l.rest += dt; return; }
        const sw = Math.sin(l.w * l.age + l.ph);
        l.vy = Math.min(l.vy + 30 * dt, 9 + 4 * Math.abs(Math.cos(l.w * l.age + l.ph)));
        l.vx *= Math.pow(0.3, dt);
        if (ptr.on) {
          const dx = l.x - ptr.x, dy = l.y - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < 400) { const d = Math.sqrt(d2) || 1; l.vx += dx / d * 90 * dt * (1 - d / 20) * 4; l.vy += dy / d * 40 * dt * (1 - d / 20) * 3; }
        }
        l.x += (l.vx + 3) * dt + (sw - l.px) * l.amp * 0.5; l.px = sw;
        l.y += l.vy * dt;
        if (l.y >= l.floor) { l.y = l.floor; l.rest = 0.001; }
      });
      leaves = leaves.filter(l => l.rest < 4 && l.x > -10 && l.x < W + 10);
      // 반딧불: 제자리를 맴돌다가 마우스가 가까우면 따라와요
      flies.forEach(f => {
        let tx = f.hx + Math.sin(time * 0.6 + f.ph) * 18, ty = f.hy + Math.sin(time * 0.9 + f.ph * 2) * 8;
        if (ptr.on) { const dx = ptr.x - f.x, dy = ptr.y - f.y; if (dx * dx + dy * dy < 70 * 70) { tx = ptr.x + Math.sin(time * 2 + f.ph) * 7; ty = ptr.y + Math.cos(time * 2.3 + f.ph) * 5; } }
        f.vx += ((tx - f.x) * 0.9 - f.vx * 0.9) * dt * 2; f.vy += ((ty - f.y) * 0.9 - f.vy * 0.9) * dt * 2;
        f.x += f.vx * dt; f.y += f.vy * dt;
      });
      // 전깃줄의 새
      perch.forEach(b => {
        if (b.state === 'sit') {
          b.t += dt; if (R() < dt * 0.5) b.look = -b.look;
          if (ptr.on && Math.abs(ptr.x - b.x) < 16 && Math.abs(ptr.y - b.y) < 14) { b.state = 'fly'; b.vx = (b.x < ptr.x ? -1 : 1) * (40 + R() * 20); b.vy = -30 - R() * 15; b.t = 0; }
        } else if (b.state === 'fly') {
          b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 4 * dt;
          if (b.x < -10 || b.x > W + 10 || b.y < -10) { b.state = 'away'; b.t = 0; }
        } else if (b.state === 'away') {
          b.t += dt; if (b.t > 5 + R() * 3) { b.state = 'back'; b.x = b.hx + (R() < 0.5 ? -1 : 1) * 80; b.y = b.hy - 50; }
        } else if (b.state === 'back') {
          const dx = b.hx - b.x, dy = b.hy - b.y, d = Math.hypot(dx, dy);
          if (d < 1.5) { b.state = 'sit'; b.x = b.hx; b.y = b.hy; } else { b.x += dx / d * Math.min(d, 45 * dt); b.y += dy / d * Math.min(d, 45 * dt); b.look = dx > 0 ? 1 : -1; }
        }
      });
      // 하늘을 지나가는 새 떼 (낮)
      if (!night && birds.length === 0 && R() < dt * 0.08) {
        const dir = R() < 0.5 ? 1 : -1, y = 10 + R() * H * 0.3;
        for (let i = 0; i < 3; i++) birds.push({ x: dir > 0 ? -8 - i * 7 : W + 8 + i * 7, y: y + (i % 2) * 4 + i, v: dir * (16 + R() * 4), ph: R() * 6 });
      }
      birds.forEach(b => { b.x += b.v * dt; b.y += Math.sin(time * 1.5 + b.ph) * 0.05; });
      birds = birds.filter(b => b.x > -30 && b.x < W + 30);
      // 별똥별 (밤)
      if (night) {
        nextShoot -= dt;
        if (!shoot && nextShoot < 0) { shoot = { x: 30 + R() * (W - 80), y: 4 + R() * 20, t: 0 }; nextShoot = 8 + R() * 10; }
        if (shoot) { shoot.t += dt; if (shoot.t > 0.8) shoot = null; }
      }
      sparks.forEach(s => { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 20 * dt; });
      sparks = sparks.filter(s => s.t < s.life);
      if (wave > 0) wave -= dt;
      if (p.spots.letters) {
        if (letters.length < 3 && R() < dt * 0.5) letters.push({ x: p.spots.letters.x + (R() - 0.5) * 20, y: p.spots.letters.y + 10, t: 0, ph: R() * 6 });
        letters.forEach(l => { l.t += dt; l.y -= 5 * dt; l.x += Math.sin(l.t * 1.6 + l.ph) * 0.25; });
        letters = letters.filter(l => l.t < 7);
      }
    }

    function draw() {
      ctx.globalAlpha = 1;
      ctx.putImageData(bg, 0, 0);
      // 별 반짝임
      if (night) p.stars.forEach(([x, y], i) => { const k = Math.sin(time * (1.3 + (i % 5) * 0.4) + i); if (k > 0.75) { dot(x, y, '#FFFFFF'); dot(x - 1, y, '#AEB8E8', 0.6); dot(x + 1, y, '#AEB8E8', 0.6); dot(x, y - 1, '#AEB8E8', 0.6); dot(x, y + 1, '#AEB8E8', 0.6); } else if (k < -0.6) dot(x, y, '#1C2452', 0.8); });
      if (shoot) { const k = shoot.t / 0.8; for (let i = 0; i < 12; i++) { const a = (1 - i / 12) * (1 - k); dot(shoot.x + k * 70 - i * 2, shoot.y + k * 30 - i, '#FFFFFF', a); } }
      clouds.forEach(drawCloud);
      birds.forEach(b => bird(b.x, b.y, Math.floor(time * 6 + b.ph) % 2, night ? '#8A90C0' : '#4A5878'));
      // 홈: 창가의 청년 (창문에 마우스를 대면 손을 흔들어요)
      if (p.person) {
        const blink = (time % 4.2) < 0.14;
        const rows = wave > 0 && Math.floor(time * 5) % 2 ? PERSON_WAVE : (wave > 0 ? PERSON_WAVE.map((r, i) => i === 5 ? '..HHHHSS.K..' : i === 6 ? '...HHCC.AK..' : r) : PERSON);
        const pal = Object.assign({}, PPAL); if (blink) pal.E = PPAL.S;
        if (night) Object.keys(pal).forEach(k => { pal[k] = css(mix(rgb(pal[k]), [255, 214, 120], 0.12)); });
        sprite(p.person.x, p.person.y, rows, pal);
      }
      // 광장 시계: 지금 시각
      if (p.spots.clock) {
        const d = new Date(), c = p.spots.clock, hr = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, mn = (d.getMinutes() + d.getSeconds() / 60) / 60 * Math.PI * 2;
        for (let i = 0; i <= 9; i++) dot(c.x + Math.round(Math.sin(mn) * i), c.y - Math.round(Math.cos(mn) * i), '#FFFFFF');
        for (let i = 0; i <= 6; i++) dot(c.x + Math.round(Math.sin(hr) * i), c.y - Math.round(Math.cos(hr) * i), '#FFF1B8');
        dot(c.x, c.y, '#F2C230');
      }
      // 웨비나: 말하는 사람 칸에 테두리
      if (p.spots.screen) { const i = Math.floor(time / 1.6) % 6, s = p.spots.screen, x = s.x + (i % 3) * 13, y = s.y + (i / 3 | 0) * 8; ctx.globalAlpha = 1; ctx.strokeStyle = '#7CFFB0'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, 12, 7); }
      // 약국 십자가: 밤에 천천히 숨 쉬듯
      if (p.spots.cross && night) { const c = p.spots.cross, a = 0.18 + 0.12 * Math.sin(time * 2); rect(c.x0 - 3, c.y0 - 3, c.x1 - c.x0 + 6, c.y1 - c.y0 + 6, '#7CFFB0', a * 0.5); rect(c.x0 + 7, c.y0 + 3, 6, 14, '#FFFFFF', 0.6 + a); rect(c.x0 + 3, c.y0 + 7, 14, 6, '#FFFFFF', 0.6 + a); }
      // 줄전구
      if (p.bulbs) p.bulbs.forEach(([x, y], i) => { const on = night || Math.sin(time * 2 + i * 1.7) > -0.2; const c = ['#FFD978', '#FF9A72', '#9EE6B0', '#9EC3FF', '#F4A6D8'][i % 5]; dot(x, y, on ? c : '#C9C6BE'); if (on && night) { dot(x - 1, y, c, 0.35); dot(x + 1, y, c, 0.35); dot(x, y + 1, c, 0.35); } });
      // 떠오르는 편지
      letters.forEach(l => { const a = Math.min(1, l.t, (7 - l.t)); const x = Math.round(l.x), y = Math.round(l.y); rect(x, y, 7, 5, '#FFFFFF', a); dot(x + 1, y + 1, '#D8483A', a); dot(x + 2, y + 2, '#D8483A', a); dot(x + 3, y + 2, '#D8483A', a); dot(x + 4, y + 2, '#D8483A', a); dot(x + 5, y + 1, '#D8483A', a); });
      // 켜고 끈 창문
      toggled.forEach(i => {
        const w = p.windows[i], on = !w.on;
        if (on) { rect(w.x0, w.y0, w.x1 - w.x0, w.y1 - w.y0, LIT); rect(w.x0, w.y0, w.x1 - w.x0, 2, LIT2); }
        else rect(w.x0, w.y0, w.x1 - w.x0, w.y1 - w.y0, css(w.off));
        if (w.mid >= 0) rect(w.mid, w.y0, 1, w.y1 - w.y0, css(w.frame));
      });
      // 가로등 불빛
      if (night) p.lamps.forEach(l => { const a = 0.16 + 0.03 * Math.sin(time * 9 + l.x); for (let r = l.r; r > 2; r -= 3) { ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#FFD978'; ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, 6.29); ctx.fill(); } });
      perch.forEach(b => { if (b.state === 'sit') sitBird(b); else if (b.state !== 'away') bird(b.x, b.y, Math.floor(time * 10) % 2, '#3A3A48'); });
      // 잎
      leaves.forEach(l => {
        const a = l.rest ? Math.max(0, 1 - l.rest / 4) : 1, flip = Math.cos(l.w * l.age * 1.3 + l.ph);
        const c = flip < -0.3 && !l.rest ? l.back : l.c;
        const col = night ? css(mix(rgb(c), NAVY, 0.5)) : c;
        if (Math.abs(flip) > 0.5 || l.rest) { dot(l.x, l.y, col, a); dot(l.x + 1, l.y, col, a); } else { dot(l.x, l.y, col, a); dot(l.x, l.y - 1, col, a * 0.8); }
      });
      // 반딧불: 빠르게 밝아지고, 잠시 머물고, 천천히 꺼져요
      flies.forEach(f => {
        const u = ((time / f.per + f.ph) % 1), g = u < 0.08 ? u / 0.08 : u < 0.2 ? 1 : u < 0.5 ? 1 - (u - 0.2) / 0.3 : 0.08;
        ctx.globalAlpha = g * 0.35; ctx.fillStyle = '#D6FF5A'; ctx.fillRect((f.x | 0) - 1, (f.y | 0) - 1, 3, 3);
        dot(f.x, f.y, g > 0.5 ? '#F4FFB8' : '#9AD02A', 0.3 + g);
      });
      sparks.forEach(s => dot(s.x, s.y, s.c, 1 - s.t / s.life));
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
      update(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !reduce) { lastT = 0; raf = requestAnimationFrame(frame); } }

    // 화면 좌표 → 그림 좌표 (object-fit: cover 고려)
    function toPx(e) {
      const r = canvas.getBoundingClientRect();
      const s = Math.max(r.width / W, r.height / H), dw = W * s, dh = H * s;
      const pos = getComputedStyle(canvas).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const ox = (r.width - dw) * (isNaN(pos[0]) ? 0.5 : pos[0]), oy = (r.height - dh) * (isNaN(pos[1]) ? 0.5 : pos[1]);
      return { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s };
    }
    if (!reduce) {
      host.addEventListener('pointermove', e => {
        const q = toPx(e); ptr.x = q.x; ptr.y = q.y; ptr.on = true;
        const w = p.spots.window; if (w && q.x >= w.x0 && q.x <= w.x1 && q.y >= w.y0 && q.y <= w.y1) wave = 1.6;
      });
      host.addEventListener('pointerleave', () => { ptr.on = false; });
      host.addEventListener('click', e => {
        const q = toPx(e);
        const i = p.windows.findIndex(w => q.x >= w.x0 - 1 && q.x <= w.x1 + 1 && q.y >= w.y0 - 1 && q.y <= w.y1 + 1);
        if (i >= 0 && night) { toggled.has(i) ? toggled.delete(i) : toggled.add(i); return; }
        if (p.spots.window && q.x >= p.spots.window.x0 && q.x <= p.spots.window.x1 && q.y >= p.spots.window.y0 && q.y <= p.spots.window.y1) { wave = 2.4; return; }
        if (night) for (let k = 0; k < 14; k++) sparks.push({ x: q.x, y: q.y, vx: (R() - 0.5) * 50, vy: (R() - 0.8) * 40, t: 0, life: 0.6 + R() * 0.6, c: ['#FFF1B8', '#D6FF5A', '#FFFFFF'][k % 3] });
        else for (let k = 0; k < 8; k++) spawnLeaf(q.x, q.y, true);
        perch.forEach(b => { if (b.state === 'sit' && Math.abs(q.x - b.x) < 60) { b.state = 'fly'; b.vx = (b.x < q.x ? -1 : 1) * (40 + R() * 20); b.vy = -30 - R() * 15; } });
      });
      new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '60px' }).observe(canvas);
      document.addEventListener('visibilitychange', () => { visible = !document.hidden && canvas.getBoundingClientRect().bottom > 0; if (visible) start(); });
    }
    new MutationObserver(() => { build(); draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    build(); draw();
    host.classList.add('px-live');
    return { build, draw };
  }

  // 정지 그림(PNG 만들기용)
  function still(key, night) {
    const sc = SCENES[key], p = sc.paint(night);
    const c = document.createElement('canvas'); c.width = sc.W; c.height = sc.H;
    const ctx = c.getContext('2d'); ctx.putImageData(new ImageData(p.d, sc.W, sc.H), 0, 0);
    if (p.person) PERSON.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) { const col = PPAL[row[xx]]; if (col) { ctx.fillStyle = night ? css(mix(rgb(col), [255, 214, 120], 0.12)) : col; ctx.fillRect(p.person.x + xx, p.person.y + yy, 1, 1); } } });
    return c.toDataURL('image/png');
  }
  window.PixelTown = { scenes: Object.keys(SCENES), still };

  function init() { document.querySelectorAll('canvas.px-canvas[data-scene]').forEach(c => { try { Town(c, c.dataset.scene); } catch (e) { console.error(e); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
