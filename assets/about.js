/* 화커뮤니티 소개: 주요 활동 카드 — 사진(assets/photos/act-*.jpg)이 없으면 페이지 삽화로 대신해요.
 * 카드가 올라오면 뒤의 큰 문구가 옅어져요. */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.ac-card .ac-bg[data-fb]').forEach(img => {
      const list = img.dataset.fb.split('|');
      img.addEventListener('error', function next() {
        const u = list.shift();
        if (u) img.src = u; else { img.removeEventListener('error', next); img.remove(); }
      });
      if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
    });
  });
})();
