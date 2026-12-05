/* 화커뮤니티 픽셀 마을 — 픽셀아트 장면 위에 움직임과 마우스 반응을 얹어요.
 *
 * 쓰는 법: <div class="page-art"><canvas class="px-canvas" data-scene="members"></canvas><img …></div>
 *   - 그림: assets/px/<장면>-day.png, <장면>-night.png (홈 480×270, 나머지 480×180 픽셀 격자)
 *   - 밤/낮은 <html data-theme>을 따라가요.
 *   - 장면마다 아래 SCENES에 효과 자리를 적어요. 좌표는 그림 크기에 대한 비율(0~1)이에요.
 *       sky: [위, 아래]      새 떼가 지나가고 밤에는 별이 반짝여요 (별은 그림에서 밝은 점을 찾아요)
 *       trees: [[x, y, 반지름, 색들]]   잎이 떨어지고, 마우스를 대면 비켜 가요
 *       glows: [[x, y, 반지름, 색]]     불빛이 숨 쉬듯 일렁여요 (밤엔 더 밝게, 마우스를 대면 환하게)
 *       dust: [x0, y0, x1, y1]         실내 빛 속 먼지가 떠다니고 마우스를 따라 소용돌이쳐요
 *       steam: [[x, y]]                컵에서 김이 올라요
 *       flies: [x0, y0, x1, y1]        밤에 반딧불이 날고, 마우스를 따라와요
 *       letters: [x, y]                편지가 떠올라요
 *       floor: 0~1                     떨어진 잎이 쌓이는 높이
 *   - 클릭하면 낮엔 잎이 흩날리고 밤엔 반짝임이 터져요.
 *   - 움직임 줄이기 설정이면 멈춘 그림만 보여요. 자바스크립트가 없으면 <img>가 보여요.
 *
 * 떨어지는 잎(흔들리며 뒤집히는 움직임)과 반딧불(빠르게 밝아졌다 천천히 꺼지는 리듬)은
 * pixelfx(https://github.com/patch-gg/pixelfx, MIT)와 Sprite Fusion의 오픈소스 픽셀 이펙트
 * (Hugo Duprez, MIT)에서 아이디어를 빌려 왔어요. */
(function () {
  'use strict';

  const GINKGO = ['#FFE27A', '#F2C230', '#C8901E'], MAPLE = ['#FF9A6A', '#E8542E', '#A8301E'], LEAFY = ['#9AD07E', '#5E9C62', '#3E6E46'];
  const V = 2; // 그림이 바뀌면 올려 주세요 (캐시)

  const Y = '#FFD27A', W = '#FFE6A0';
  const SCENES = {
    home: { W: 480, H: 270, sky: [0, 0.28], trees: [[0.24, 0.55, 0.07, GINKGO], [0.86, 0.58, 0.06, MAPLE]], glows: [[0.4, 0.38, 0.04, Y], [0.38, 0.76, 0.04, Y], [0.66, 0.55, 0.12, W]], flies: [0.1, 0.5, 0.95, 0.88], floor: 0.9 },
    members: { W: 480, H: 180, dust: [0.1, 0.2, 0.75, 0.95], glows: [[0.5, 0.14, 0.08, Y], [0.13, 0.45, 0.04, Y]], steam: [[0.56, 0.6]] },
    brand: { W: 480, H: 180, sky: [0, 0.15], trees: [[0.06, 0.18, 0.06, GINKGO], [0.87, 0.6, 0.04, MAPLE]], glows: [[0.45, 0.6, 0.1, Y]], flies: [0.3, 0.5, 1, 0.95], floor: 0.95 },
    notice: { W: 480, H: 180, sky: [0, 0.2], trees: [[0.05, 0.2, 0.08, GINKGO], [0.4, 0.3, 0.04, MAPLE]], glows: [[0.25, 0.45, 0.08, Y], [0.66, 0.38, 0.06, W]], flies: [0.2, 0.5, 1, 0.95], floor: 0.95 },
    schedule: { W: 480, H: 180, sky: [0, 0.22], trees: [[0.05, 0.3, 0.05, GINKGO], [0.92, 0.4, 0.07, MAPLE]], glows: [[0.52, 0.5, 0.1, Y], [0.08, 0.4, 0.03, W], [0.93, 0.45, 0.03, W]], flies: [0, 0.55, 1, 0.95], floor: 0.95 },
    start: { W: 480, H: 180, dust: [0.25, 0.3, 0.75, 0.95], glows: [[0.1, 0.38, 0.03, Y], [0.48, 0.5, 0.12, W]] },
    community: { W: 480, H: 180, dust: [0.15, 0.2, 0.85, 0.9], glows: [[0.88, 0.4, 0.06, Y], [0.06, 0.35, 0.03, Y]], steam: [[0.47, 0.5]] },
    webinar: { W: 480, H: 180, dust: [0.05, 0.1, 0.9, 0.9], glows: [[0.68, 0.48, 0.06, Y], [0.55, 0.6, 0.05, '#9FC8FF']], steam: [[0.63, 0.62]] },
    offline: { W: 480, H: 180, sky: [0, 0.12], trees: [[0.48, 0.12, 0.08, GINKGO], [0.92, 0.3, 0.05, MAPLE]], glows: [[0.25, 0.5, 0.12, Y], [0.55, 0.2, 0.12, W]], flies: [0, 0.5, 1, 0.95], floor: 0.95 },
    education: { W: 480, H: 180, dust: [0.1, 0.2, 0.9, 0.95], glows: [[0.12, 0.6, 0.04, Y], [0.88, 0.58, 0.04, Y], [0.33, 0.42, 0.03, Y], [0.67, 0.42, 0.03, Y], [0.5, 0.2, 0.05, W]] },
    faq: { W: 480, H: 180, sky: [0, 0.18], trees: [[0.08, 0.3, 0.08, GINKGO], [0.95, 0.4, 0.05, MAPLE]], glows: [[0.35, 0.5, 0.1, Y], [0.68, 0.1, 0.03, W]], flies: [0.2, 0.5, 1, 0.95], floor: 0.95 },
    help: { W: 480, H: 180, sky: [0, 0.18], trees: [[0.27, 0.3, 0.06, GINKGO], [0.87, 0.3, 0.05, MAPLE]], glows: [[0.55, 0.33, 0.04, '#7CFFB0'], [0.5, 0.55, 0.12, Y]], flies: [0, 0.5, 1, 0.95], floor: 0.95 },
    contact: { W: 480, H: 180, sky: [0, 0.2], trees: [[0.1, 0.15, 0.08, GINKGO]], glows: [[0.72, 0.45, 0.1, Y]], letters: [0.24, 0.45], flies: [0.3, 0.5, 1, 0.95], floor: 0.95 },
    partner: { W: 480, H: 180, sky: [0, 0.12], trees: [[0.05, 0.25, 0.05, MAPLE], [0.95, 0.2, 0.05, MAPLE]], glows: [[0.17, 0.5, 0.08, Y], [0.82, 0.5, 0.08, Y], [0.5, 0.3, 0.15, W]], flies: [0.3, 0.5, 0.7, 0.95], floor: 0.95 },
    magazine: { W: 480, H: 180, dust: [0.05, 0.05, 0.95, 0.95], glows: [[0.12, 0.25, 0.08, Y]], steam: [[0.87, 0.38]] },
  };

  /* ---------- 작은 도구 ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const shade = (c, k) => { const v = hex(c).map(x => Math.round(x * k)); return `rgb(${v[0]},${v[1]},${v[2]})`; };
  const imgCache = {};
  const load = src => imgCache[src] || (imgCache[src] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }));

  function Town(canvas, key) {
    const sc = SCENES[key]; if (!sc) return;
    const W = sc.W, H = sc.H, X = v => v * W, Y = v => v * H;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const root = document.documentElement, host = canvas.parentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const R = rng(key.length * 97 + 13);
    const ptr = { x: -99, y: -99, on: false };
    let night = false, img = null, stars = [], leaves = [], flies = [], dust = [], birds = [], sparks = [], letters = [], puffs = [];
    let time = 0, lastT = 0, raf = 0, visible = false, shoot = null, nextShoot = 6;

    const dot = (x, y, c, a = 1) => { if (a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); };
    const box = (x, y, w, h, c, a = 1) => { if (a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w, h); };

    async function build() {
      night = root.getAttribute('data-theme') === 'dark';
      try { img = await load(`assets/px/${key}-${night ? 'night' : 'day'}.png?v=${V}`); } catch (e) { return; }
      // 밤하늘의 별: 하늘 영역에서 주변보다 확 밝은 점
      stars = [];
      if (night && sc.sky) {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, W, H).data;
        const L = (x, y) => { const i = (y * W + x) * 4; return 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; };
        for (let y = Math.max(1, Y(sc.sky[0]) | 0); y < Math.min(H - 1, Y(sc.sky[1])); y++)
          for (let x = 1; x < W - 1; x++) { const l = L(x, y); if (l > 140 && l - (L(x - 1, y) + L(x + 1, y) + L(x, y - 1) + L(x, y + 1)) / 4 > 40) stars.push([x, y, R() * 6]); }
        stars = stars.slice(0, 80);
      }
      flies = night && sc.flies ? Array.from({ length: 10 }, () => {
        const f = sc.flies, hx = X(f[0] + R() * (f[2] - f[0])), hy = Y(f[1] + R() * (f[3] - f[1]));
        return { x: hx, y: hy, vx: 0, vy: 0, hx, hy, ph: R() * 6, per: 2.2 + R() * 2.5 };
      }) : [];
      dust = sc.dust ? Array.from({ length: 26 }, () => ({ x: X(sc.dust[0] + R() * (sc.dust[2] - sc.dust[0])), y: Y(sc.dust[1] + R() * (sc.dust[3] - sc.dust[1])), vx: 0, vy: 0, ph: R() * 6 })) : [];
      leaves = [];
      draw();
      host.classList.add('px-live');
    }

    function spawnLeaf(x, y, burst) {
      const t = sc.trees[Math.floor(R() * sc.trees.length)];
      leaves.push({
        x: x != null ? x : X(t[0]) + (R() - 0.5) * X(t[2]) * 2, y: y != null ? y : Y(t[1]) - R() * X(t[2]),
        vx: burst ? (R() - 0.5) * 50 : 0, vy: burst ? -12 - R() * 25 : 0, w: 1.8 + R() * 1.4, ph: R() * 6.28, amp: 5 + R() * 6, px: 0,
        c: t[3][Math.floor(R() * 3)], floor: Y(sc.floor || 0.92) + R() * 8, rest: 0, age: 0,
      });
    }

    function update(dt) {
      time += dt;
      if (sc.trees && leaves.length < (night ? 10 : 26) && R() < dt * (night ? 0.5 : 1.6)) spawnLeaf();
      leaves.forEach(l => {
        l.age += dt;
        if (l.rest) { l.rest += dt; return; }
        const sw = Math.sin(l.w * l.age + l.ph);
        l.vy = Math.min(l.vy + 30 * dt, 10 + 4 * Math.abs(Math.cos(l.w * l.age + l.ph)));
        l.vx *= Math.pow(0.3, dt);
        if (ptr.on) { const dx = l.x - ptr.x, dy = l.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 576) { const d = Math.sqrt(d2) || 1; l.vx += dx / d * 300 * dt * (1 - d / 24); l.vy += dy / d * 120 * dt * (1 - d / 24); } }
        l.x += (l.vx + 3) * dt + (sw - l.px) * l.amp * 0.5; l.px = sw; l.y += l.vy * dt;
        if (l.y >= l.floor) { l.y = l.floor; l.rest = 0.001; }
      });
      leaves = leaves.filter(l => l.rest < 4 && l.x > -10 && l.x < W + 10 && l.y < H + 4);
      flies.forEach(f => {
        let tx = f.hx + Math.sin(time * 0.6 + f.ph) * 18, ty = f.hy + Math.sin(time * 0.9 + f.ph * 2) * 8;
        if (ptr.on) { const dx = ptr.x - f.x, dy = ptr.y - f.y; if (dx * dx + dy * dy < 6400) { tx = ptr.x + Math.sin(time * 2 + f.ph) * 8; ty = ptr.y + Math.cos(time * 2.3 + f.ph) * 6; } }
        f.vx += ((tx - f.x) - f.vx) * dt * 1.8; f.vy += ((ty - f.y) - f.vy) * dt * 1.8; f.x += f.vx * dt; f.y += f.vy * dt;
      });
      dust.forEach(m => {
        m.vx += (Math.sin(time * 0.4 + m.ph) * 2 - m.vx) * dt; m.vy += (Math.cos(time * 0.3 + m.ph * 1.7) * 1.5 - 0.6 - m.vy) * dt;
        if (ptr.on) { const dx = m.x - ptr.x, dy = m.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 900) { const d = Math.sqrt(d2) || 1; m.vx += (-dy / d * 40 + dx / d * 15) * dt; m.vy += (dx / d * 40 + dy / d * 15) * dt; } }
        m.x += m.vx * dt; m.y += m.vy * dt;
        const b = sc.dust; if (m.x < X(b[0]) || m.x > X(b[2]) || m.y < Y(b[1]) || m.y > Y(b[3])) { m.x = X(b[0] + R() * (b[2] - b[0])); m.y = Y(b[3]) - R() * 10; m.vx = m.vy = 0; }
      });
      (sc.steam || []).forEach(([sx, sy]) => { if (R() < dt * 3) puffs.push({ x: X(sx) + (R() - 0.5) * 2, y: Y(sy), t: 0, ph: R() * 6 }); });
      puffs.forEach(s => { s.t += dt; s.y -= 6 * dt; s.x += Math.sin(s.t * 3 + s.ph) * 0.12; });
      puffs = puffs.filter(s => s.t < 2.2);
      if (sc.sky && !night && birds.length === 0 && R() < dt * 0.1) {
        const dir = R() < 0.5 ? 1 : -1, y = Y(sc.sky[0]) + 6 + R() * Math.max(4, Y(sc.sky[1] - sc.sky[0]) - 12);
        for (let i = 0; i < 3; i++) birds.push({ x: dir > 0 ? -8 - i * 8 : W + 8 + i * 8, y: y + (i % 2) * 4 + i, v: dir * (18 + R() * 4), ph: R() * 6 });
      }
      birds.forEach(b => { b.x += b.v * dt; if (ptr.on && Math.abs(b.x - ptr.x) < 18 && Math.abs(b.y - ptr.y) < 14) { b.y -= 30 * dt; b.v *= 1 + dt; } });
      birds = birds.filter(b => b.x > -40 && b.x < W + 40);
      if (night && sc.sky) {
        nextShoot -= dt;
        if (!shoot && nextShoot < 0) { shoot = { x: 30 + R() * (W - 100), y: Y(sc.sky[0]) + 3 + R() * Y((sc.sky[1] - sc.sky[0]) * 0.5), t: 0 }; nextShoot = 8 + R() * 10; }
        if (shoot) { shoot.t += dt; if (shoot.t > 0.8) shoot = null; }
      }
      sparks.forEach(s => { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 20 * dt; });
      sparks = sparks.filter(s => s.t < s.life);
      if (sc.letters) {
        if (letters.length < 3 && R() < dt * 0.5) letters.push({ x: X(sc.letters[0]) + (R() - 0.5) * 30, y: Y(sc.letters[1]), t: 0, ph: R() * 6 });
        letters.forEach(l => { l.t += dt; l.y -= 5 * dt; l.x += Math.sin(l.t * 1.6 + l.ph) * 0.25; });
        letters = letters.filter(l => l.t < 7);
      }
    }

    function draw() {
      if (!img) return;
      ctx.globalAlpha = 1; ctx.drawImage(img, 0, 0, W, H);
      (sc.glows || []).forEach(([gx, gy, gr, c], i) => {
        const x = X(gx), y = Y(gy), r = X(gr);
        let a = (night ? 0.14 : 0.04) + 0.04 * Math.sin(time * (2 + i * 0.37) + i);
        if (ptr.on && Math.hypot(ptr.x - x, ptr.y - y) < r * 1.2) a += night ? 0.12 : 0.08;
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 3; k >= 1; k--) { ctx.globalAlpha = Math.max(0, a / 2); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * k / 3, 0, 6.29); ctx.fill(); }
        ctx.globalCompositeOperation = 'source-over';
      });
      stars.forEach(([x, y, ph], i) => {
        const k = Math.sin(time * (1.2 + (i % 5) * 0.35) + ph);
        if (k > 0.8) { dot(x, y, '#FFFFFF'); dot(x - 1, y, '#C8D0FF', 0.5); dot(x + 1, y, '#C8D0FF', 0.5); dot(x, y - 1, '#C8D0FF', 0.5); dot(x, y + 1, '#C8D0FF', 0.5); }
        else if (k < -0.7) dot(x, y, '#141A40', 0.7);
      });
      if (shoot) { const k = shoot.t / 0.8; for (let i = 0; i < 14; i++) dot(shoot.x + k * 80 - i * 2, shoot.y + k * 34 - i, '#FFFFFF', (1 - i / 14) * (1 - k)); }
      birds.forEach(b => {
        const f = Math.floor(time * 6 + b.ph) % 2, c = '#3E4660';
        dot(b.x - 2, b.y + (f ? -1 : 1), c); dot(b.x - 1, b.y, c); dot(b.x, b.y, c); dot(b.x + 1, b.y, c); dot(b.x + 2, b.y + (f ? -1 : 1), c);
      });
      puffs.forEach(s => { const a = 0.35 * (1 - s.t / 2.2); dot(s.x, s.y, '#FFFFFF', a); dot(s.x + 1, s.y - 1, '#FFFFFF', a * 0.6); });
      dust.forEach(m => dot(m.x, m.y, night ? '#FFE6A3' : '#FFFFFF', 0.25 + 0.25 * Math.sin(time * 1.5 + m.ph)));
      letters.forEach(l => { const a = Math.min(1, l.t, 7 - l.t), x = Math.round(l.x), y = Math.round(l.y); box(x, y, 7, 5, '#FFFFFF', a); [[1, 1], [2, 2], [3, 2], [4, 2], [5, 1]].forEach(([dx, dy]) => dot(x + dx, y + dy, '#D8483A', a)); });
      leaves.forEach(l => {
        const a = l.rest ? Math.max(0, 1 - l.rest / 4) : 1, flip = Math.cos(l.w * l.age * 1.3 + l.ph);
        const c = flip < -0.3 && !l.rest ? '#FFF0C4' : l.c, col = night ? shade(c, 0.6) : c;
        if (Math.abs(flip) > 0.5 || l.rest) { dot(l.x, l.y, col, a); dot(l.x + 1, l.y, col, a); } else { dot(l.x, l.y, col, a); dot(l.x, l.y - 1, col, a * 0.8); }
      });
      flies.forEach(f => {
        const u = (time / f.per + f.ph) % 1, g = u < 0.08 ? u / 0.08 : u < 0.2 ? 1 : u < 0.5 ? 1 - (u - 0.2) / 0.3 : 0.08;
        box((f.x | 0) - 1, (f.y | 0) - 1, 3, 3, '#D6FF5A', g * 0.35); dot(f.x, f.y, g > 0.5 ? '#F4FFB8' : '#9AD02A', 0.3 + g);
      });
      sparks.forEach(s => dot(s.x, s.y, s.c, 1 - s.t / s.life));
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      raf = 0; if (!visible) return;
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
      update(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !reduce) { lastT = 0; raf = requestAnimationFrame(frame); } }

    function toPx(e) {
      const r = canvas.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H), dw = W * s, dh = H * s;
      const pos = getComputedStyle(canvas).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const ox = (r.width - dw) * (isNaN(pos[0]) ? 0.5 : pos[0]), oy = (r.height - dh) * (isNaN(pos[1]) ? 0.5 : pos[1]);
      return { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s };
    }
    if (!reduce) {
      host.addEventListener('pointermove', e => { const q = toPx(e); ptr.x = q.x; ptr.y = q.y; ptr.on = true; });
      host.addEventListener('pointerleave', () => { ptr.on = false; });
      host.addEventListener('click', e => {
        const q = toPx(e);
        if (night || !sc.trees) for (let k = 0; k < 14; k++) sparks.push({ x: q.x, y: q.y, vx: (R() - 0.5) * 50, vy: (R() - 0.8) * 40, t: 0, life: 0.6 + R() * 0.6, c: ['#FFF1B8', night ? '#D6FF5A' : '#FFD27A', '#FFFFFF'][k % 3] });
        else for (let k = 0; k < 8; k++) spawnLeaf(q.x, q.y, true);
      });
      new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '60px' }).observe(canvas);
      document.addEventListener('visibilitychange', () => { visible = !document.hidden && canvas.getBoundingClientRect().bottom > 0; if (visible) start(); });
    }
    new MutationObserver(build).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    build();
  }

  window.PixelTown = { scenes: Object.keys(SCENES) };
  function init() { document.querySelectorAll('canvas.px-canvas[data-scene]').forEach(c => { try { Town(c, c.dataset.scene); } catch (e) { console.error(e); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
