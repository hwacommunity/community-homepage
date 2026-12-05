/* 화커뮤니티 소개: 주요 활동 카드 — 사진(assets/photos/act-*.jpg)이 없으면 페이지 삽화로 대신해요.
 * 카드가 올라오면 뒤의 큰 문구가 옅어져요. */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.ac-card img[data-fb]').forEach(img => {
      const list = img.dataset.fb.split('|');
      img.addEventListener('error', function next() {
        const u = list.shift();
        if (u) img.src = u; else { img.removeEventListener('error', next); img.remove(); }
      });
      if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
    });
    const sec = document.querySelector('.ab-acts'), head = sec && sec.querySelector('.ac-head h2');
    const grid = sec && sec.querySelector('.ac-grid');
    if (!head || !grid) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = innerHeight, top = grid.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.7)));
      head.style.opacity = String(1 - p * 0.7);
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    tick();
  });
})();
