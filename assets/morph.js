/* 홈 "숫자로 본 현실": 점 100개가 스크롤에 따라 모양을 바꿔요 (모핑) */
(function () {
  const ANSAN = [[0.8261,0.0491,1],[0.8621,0.0491,1],[0.7004,0.0802,0],[0.7364,0.0802,0],[0.7723,0.0802,1],[0.8082,0.0802,1],[0.8441,0.0802,1],[0.6466,0.1113,0],[0.6825,0.1113,0],[0.7184,0.1113,0],[0.7543,0.1113,1],[0.7902,0.1113,1],[0.8261,0.1113,1],[0.5568,0.1424,0],[0.5927,0.1424,0],[0.6286,0.1424,0],[0.6645,0.1424,0],[0.7004,0.1424,0],[0.7364,0.1424,0],[0.7723,0.1424,1],[0.8082,0.1424,1],[0.5388,0.1735,0],[0.5747,0.1735,0],[0.6106,0.1735,0],[0.6466,0.1735,0],[0.6825,0.1735,0],[0.7184,0.1735,0],[0.7543,0.1735,1],[0.7902,0.1735,1],[0.2335,0.2046,0],[0.4849,0.2046,0],[0.5208,0.2046,0],[0.5568,0.2046,0],[0.5927,0.2046,0],[0.6286,0.2046,0],[0.6645,0.2046,0],[0.7004,0.2046,0],[0.7364,0.2046,0],[0.7723,0.2046,1],[0.8082,0.2046,1],[0.8441,0.2046,1],[0.88,0.2046,1],[0.9159,0.2046,1],[0.5029,0.2357,0],[0.5388,0.2357,0],[0.5747,0.2357,0],[0.6106,0.2357,0],[0.6466,0.2357,0],[0.6825,0.2357,0],[0.7184,0.2357,0],[0.7543,0.2357,1],[0.7902,0.2357,1],[0.8261,0.2357,1],[0.8621,0.2357,1],[0.898,0.2357,1],[0.9339,0.2357,1],[0.5568,0.2668,0],[0.5927,0.2668,0],[0.6286,0.2668,0],[0.7004,0.2668,1],[0.7364,0.2668,1],[0.7723,0.2668,1],[0.8082,0.2668,1],[0.8441,0.2668,1],[0.88,0.2668,1],[0.9159,0.2668,1],[0.9519,0.2668,1],[0.0718,0.2979,0],[0.7184,0.2979,1],[0.7543,0.2979,1],[0.7902,0.2979,1],[0.8261,0.2979,1],[0.8621,0.2979,1],[0.9339,0.2979,1],[0.0898,0.329,0],[0.1257,0.329,0],[0.1616,0.329,0],[0.7723,0.329,1],[0.1078,0.3601,0],[0.1437,0.3601,0],[0.1796,0.3601,0],[0.2155,0.3601,0],[0.1257,0.3912,0],[0.1616,0.3912,0],[0.1976,0.3912,0],[0.1437,0.4223,0],[0.1796,0.4223,0],[0.2155,0.4223,0],[0.0898,0.4534,0],[0.1257,0.4534,0],[0.1616,0.4534,0],[0.1976,0.4534,0],[0.2694,0.4534,0],[0.1078,0.4846,0],[0.1796,0.4846,0],[0.2155,0.4846,0],[0.2874,0.4846,0],[0.0898,0.5157,0],[0.1257,0.5157,0],[0.3053,0.5157,0]], ANSAN_ASPECT = 0.6056;
  const N = 100;

  /* ── 다섯 가지 배치 (0~1 좌표, c: 0 회색 / 0.5 연한 강조 / 1 강조) ── */
  function grid() {
    const lit = new Set([44, 45, 54, 55, 64]), out = [];
    for (let i = 0; i < N; i++) {
      const col = i % 10, row = (i / 10) | 0;
      out.push({ x: 0.08 + col * 0.0933, y: 0.08 + row * 0.0933, r: 0.034, c: lit.has(i) ? 1 : 0 });
    }
    return out;
  }
  const BAR_GROUPS = [
    { n: 33, c: 1, label: '취업의 어려움', v: '32.8%' },
    { n: 11, c: 1, label: '인간관계의 어려움', v: '11.1%' },
    { n: 10, c: 1, label: '학업 중단', v: '9.7%' },
    { n: 46, c: 0, label: '그 밖의 이유', v: '' },
  ];
  let barLabels = [];
  function bars() {
    const out = []; barLabels = [];
    const per = 17, gap = 0.054; let y = 0.06;
    BAR_GROUPS.forEach(g => {
      barLabels.push({ y, text: g.label, v: g.v });
      y += 0.062;
      for (let k = 0; k < g.n; k++) {
        const line = (k / per) | 0, col = k % per;
        out.push({ x: 0.05 + col * gap, y: y + line * gap, r: 0.019, c: g.c });
      }
      y += Math.ceil(g.n / per) * gap + 0.035;
    });
    return out;
  }
  function people() {
    const out = [], sp = 0.05, tpl = [[0, -2.9]];
    for (let a = 0; a < 6; a++) tpl.push([Math.cos(a * Math.PI / 3), -2.9 + Math.sin(a * Math.PI / 3)]);
    [[5, -0.8], [6, 0.25], [7, 1.3]].forEach(([n, y]) => { for (let k = 0; k < n; k++) tpl.push([k - (n - 1) / 2, y]); });
    const centers = [[0.27, 0.3], [0.73, 0.3], [0.27, 0.78], [0.73, 0.78]];
    centers.forEach(([cx, cy], f) => tpl.forEach(([dx, dy]) => out.push({ x: cx + dx * sp, y: cy + dy * sp, r: 0.021, c: f < 3 ? 1 : 0 })));
    return out;
  }
  function nested() {
    const out = [], R = 0.42, golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const rr = Math.sqrt((i + 0.5) / N) * R, a = i * golden;
      out.push({ x: 0.5 + Math.cos(a) * rr, y: 0.5 + Math.sin(a) * rr, r: 0.022, c: i < 56 ? 1 : 0.5 });
    }
    return out;
  }
  function map() {
    const off = (1 - ANSAN_ASPECT) / 2;
    return ANSAN.map(([x, y, sr]) => ({ x: 0.02 + x * 0.96, y: off + y * 0.96, r: 0.017, c: sr ? 1 : 0.5 }));
  }
  const order = pts => pts.map((p, i) => ({ ...p, k: p.y * 3 + p.x })).sort((a, b) => a.k - b.k);
  const LAYOUTS = [grid(), bars(), people(), nested(), map()].map(order);
  if (LAYOUTS.some(l => l.length !== N)) console.warn('morph: layout size', LAYOUTS.map(l => l.length));

  document.addEventListener('DOMContentLoaded', () => {
    const sec = document.getElementById('s-data');
    if (!sec) return;
    const canvas = document.getElementById('morph-canvas');
    const ctx = canvas.getContext('2d');
    const texts = [...sec.querySelectorAll('.mt')];
    const stepDots = [...sec.querySelectorAll('.morph-steps li')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const STEPS = LAYOUTS.length;
    let W = 0, H = 0, S = 0, ox = 0, oy = 0, dpr = 1;
    let active = -1, darkMix = 0, running = false, lastT = 0;
    const counted = new Set();

    function resize() {
      const box = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = box.width; H = box.height; S = Math.min(W, H);
      ox = (W - S) / 2; oy = (H - S) / 2;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    }
    const hex = s => { s = s.trim(); if (s.startsWith('#')) { const n = s.length === 4 ? s.slice(1).split('').map(c => c + c).join('') : s.slice(1); return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16)); } const m = s.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128]; };
    let PAL;
    function palette() {
      const cs = getComputedStyle(document.documentElement);
      PAL = {
        light: { lit: hex(cs.getPropertyValue('--accent')), off: hex(cs.getPropertyValue('--hair')), ink: hex(cs.getPropertyValue('--ink')), mute: hex(cs.getPropertyValue('--mute')) },
        dark: { lit: [171, 198, 83], off: [56, 62, 48], ink: [255, 255, 255], mute: [158, 164, 148] },
      };
    }
    const mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
    const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

    function progress() {
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - window.innerHeight;
      return clamp(-r.top / total) * (STEPS - 1);
    }
    function countUp(el) {
      const raw = el.dataset.count, to = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length, comma = raw.includes(',');
      const fmt = v => comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec);
      if (reduce) { el.textContent = raw; return; }
      const t0 = performance.now(), dur = to >= 100 ? 1400 : 1000;
      const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = p < 1 ? fmt(to * e) : raw; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    if (!reduce) sec.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.count.includes(',') ? '0' : (0).toFixed((el.dataset.count.split('.')[1] || '').length); });

    function setActive(i) {
      if (i === active) return;
      active = i;
      texts.forEach((t, k) => t.classList.toggle('on', k === i));
      stepDots.forEach((d, k) => d.classList.toggle('on', k === i));
      sec.classList.toggle('is-dark', i === 2);
      if (!counted.has(i)) { counted.add(i); texts[i].querySelectorAll('[data-count]').forEach(countUp); }
    }

    function draw(now) {
      const dt = Math.min(64, now - (lastT || now)); lastT = now;
      const p = progress();
      setActive(Math.round(p));
      const target = sec.classList.contains('is-dark') ? 1 : 0;
      darkMix += (target - darkMix) * (reduce ? 1 : Math.min(1, dt / 160));
      const pal = { lit: mix(PAL.light.lit, PAL.dark.lit, darkMix), off: mix(PAL.light.off, PAL.dark.off, darkMix), ink: mix(PAL.light.ink, PAL.dark.ink, darkMix), mute: mix(PAL.light.mute, PAL.dark.mute, darkMix) };
      const seg = Math.min(STEPS - 2, Math.floor(p)), f = p - seg;
      const tRaw = clamp((f - 0.18) / 0.64);
      const A = LAYOUTS[seg], B = LAYOUTS[seg + 1];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        let t = reduce ? (tRaw < 0.5 ? 0 : 1) : ease(clamp(tRaw * 1.5 - (i / N) * 0.5));
        const a = A[i], b = B[i];
        const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, r = a.r + (b.r - a.r) * t, c = a.c + (b.c - a.c) * t;
        const mid = mix(pal.lit, pal.off, 0.55);
        const col = c <= 0.5 ? mix(pal.off, mid, c * 2) : mix(mid, pal.lit, (c - 0.5) * 2);
        ctx.beginPath(); ctx.arc(ox + x * S, oy + y * S, r * S, 0, Math.PI * 2);
        ctx.fillStyle = rgb(col); ctx.fill();
      }
      // 막대 단계 이름표
      const wBars = 1 - Math.min(Math.abs(p - 1), 1);
      if (wBars > 0.02) {
        ctx.globalAlpha = clamp((wBars - 0.5) * 2);
        ctx.textBaseline = 'alphabetic';
        const fs = Math.max(11, S * 0.03);
        barLabels.forEach(l => {
          ctx.font = `700 ${fs}px Pretendard, system-ui, sans-serif`; ctx.fillStyle = rgb(l.v ? pal.ink : pal.mute); ctx.textAlign = 'left';
          ctx.fillText(window.hwaT ? window.hwaT(l.text) : l.text, ox + 0.04 * S, oy + (l.y + 0.03) * S);
          if (l.v) { ctx.font = `800 ${fs * 1.1}px Pretendard, system-ui, sans-serif`; ctx.textAlign = 'right'; ctx.fillStyle = rgb(pal.ink); ctx.fillText(l.v, ox + 0.96 * S, oy + (l.y + 0.03) * S); }
        });
        ctx.globalAlpha = 1;
      }
      // 겹친 원 단계: 바깥 테두리
      const wNest = 1 - Math.min(Math.abs(p - 3), 1);
      if (wNest > 0.02) {
        ctx.globalAlpha = clamp((wNest - 0.5) * 2);
        ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5; ctx.strokeStyle = rgb(pal.lit, 0.6);
        ctx.beginPath(); ctx.arc(ox + 0.5 * S, oy + 0.5 * S, 0.455 * S, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        const fs = Math.max(11, S * 0.028);
        ctx.font = `700 ${fs}px Pretendard, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = rgb(pal.mute);
        ctx.fillText(window.hwaT ? window.hwaT('바깥 원 고립 21.6만 · 진한 점 은둔 12.1만') : '바깥 원 고립 21.6만 · 진한 점 은둔 12.1만', ox + 0.5 * S, oy + 0.99 * S);
        ctx.globalAlpha = 1;
      }
      if (running) requestAnimationFrame(draw);
    }

    palette(); resize();
    window.addEventListener('resize', () => { resize(); if (!running) requestAnimationFrame(draw); });
    new MutationObserver(() => { palette(); if (!running) requestAnimationFrame(draw); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !running) { running = true; lastT = 0; requestAnimationFrame(draw); }
      else if (!e.isIntersecting) running = false;
    }), { rootMargin: '100px' });
    io.observe(sec);
    requestAnimationFrame(draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(draw));
  });
})();
