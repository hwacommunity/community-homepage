/* 브랜드 페이지: 로고 카드의 '꾹 눌러 받기' 버튼
 * 누르고 있으면 왼쪽부터 채워지고, 끝까지 채우면 동그란 체크로 바뀌며 로고가 받아져요.
 * 중간에 손을 떼면 채움이 되돌아가며 버튼이 살짝 고개를 저어요.
 * 키보드는 스페이스나 엔터를 누르고 있으면 돼요. */
(function () {
  const btns = [...document.querySelectorAll('.bd-hold')]; if (!btns.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = document.querySelector('.bd-hold-live');
  const HOLD = 0.9, DONE = 1.6;                                   // 초
  const S = (x, k, c) => ({ x, v: 0, t: x, k, c: reduce ? 2 * Math.sqrt(k) : c });
  const tune = (s, k, c) => { s.k = k; s.c = reduce ? 2 * Math.sqrt(k) : c; };
  const step = (s, dt) => { const a = -s.k * (s.x - s.t) - s.c * s.v; s.v += a * dt; s.x += s.v * dt; };
  const still = s => Math.abs(s.x - s.t) < 0.002 && Math.abs(s.v) < 0.01;

  btns.forEach(btn => {
    const fill = btn.querySelector('.bd-hold-fill'), top = btn.querySelector('.bd-hold-top');
    let FULL = 0, DOT = 0, mode = 'idle', holding = false, raf = 0, last = 0, doneAt = 0;
    const p = S(0, 260, 14), W = S(0, 320, 20), sc = S(1, 520, 20), sh = S(0, 700, 9);

    const measure = () => { btn.style.width = ''; FULL = btn.offsetWidth; DOT = btn.offsetHeight; W.x = W.t = FULL; W.v = 0; };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    function frame(now) {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
      for (let k = 0; k < 4; k++) {
        const d = dt / 4;
        if (holding) { p.x = Math.min(1, p.x + d / HOLD); p.v = 0; p.t = p.x; if (p.x >= 1) complete(); }
        else step(p, d);
        step(W, d); step(sc, d); step(sh, d);
      }
      const w = W.x, fw = Math.max(0, p.x) * w;
      btn.style.width = w + 'px';
      btn.style.transform = `translateX(${sh.x.toFixed(2)}px) scale(${sc.x.toFixed(4)})`;
      fill.style.width = fw + 'px';
      top.style.clipPath = `inset(0 ${Math.max(0, w - fw)}px 0 0)`;
      if (mode === 'done' && now >= doneAt) reset();
      const settled = !holding && mode === 'idle' && still(p) && still(W) && still(sc) && still(sh);
      if (settled) { btn.style.width = ''; btn.style.transform = ''; fill.style.width = '0'; top.style.clipPath = ''; return; }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (mode !== 'idle') return;
      if (!FULL || !btn.style.width) measure();
      holding = true; mode = 'holding'; sc.t = 0.96; run();
    }
    function stop() {
      if (mode !== 'holding') return;
      holding = false; mode = 'idle'; sc.t = 1;
      if (p.x < 1) { tune(p, 260, 14); p.t = 0; sh.v += 260 * Math.min(1, p.x * 2 + 0.3) * (reduce ? 0 : 1); }
      run();
    }
    function complete() {
      holding = false; mode = 'done';
      btn.classList.add('done');
      tune(W, 320, 20); W.t = DOT; sc.t = 1; sc.v += reduce ? 0 : 2.5;
      doneAt = performance.now() + DONE * 1000;
      const a = document.createElement('a'); a.href = btn.dataset.href; a.download = btn.dataset.file;
      document.body.appendChild(a); a.click(); a.remove();
      if (live) live.textContent = btn.dataset.file + ' 파일을 내려받았어요.';
    }
    function reset() {
      btn.classList.remove('done');
      tune(W, 256, 20); W.t = FULL;
      p.x = 0; p.v = 0; p.t = 0;
      mode = 'idle';
    }

    btn.addEventListener('pointerdown', e => { if (e.button !== 0) return; start(); try { btn.setPointerCapture(e.pointerId); } catch (_) {} });
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('lostpointercapture', stop);
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
    btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    btn.addEventListener('contextmenu', e => e.preventDefault());
    btn.addEventListener('click', e => e.preventDefault());
  });
})();
