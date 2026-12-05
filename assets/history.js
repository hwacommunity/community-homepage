/* 걸어온 길
 * 새 기록은 아래 HISTORY에 하나씩 추가하면 돼요. 순서는 날짜 기준으로 자동 정렬돼요(최근이 위).
 *   date:  'YYYY-MM' 또는 'YYYY-MM-DD'
 *   title: 한 줄 제목 (예: '첫 오프라인 소모임')
 *   text:  한두 문장 설명 (선택)
 *   photo: 사진 주소 (선택, 4:3 권장)
 *   url:   관련 글 주소 (선택, 공지나 매거진 글)
 */
window.HWA_HISTORY = [
  // { date: '2026-04', title: '…', text: '…', photo: '', url: '' },
];

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^(https?:\/\/|assets\/|[\w-]+\.html)/.test(u || '') ? u : '';
  document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('hs-line');
    if (!box) return;
    const items = (window.HWA_HISTORY || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (!items.length) {
      box.innerHTML = [0, 1, 2].map(i => `<li class="hs-item hs-slot${i ? ' hs-ghost' : ''}" aria-hidden="${i ? 'true' : 'false'}">
        <span class="hs-year"></span><span class="hs-dot"></span>
        <div class="hs-body">${i ? '<i></i><i></i>' : '<h3>첫 기록을 준비하고 있어요</h3><p>화커뮤니티가 함께 지나온 순간들을 이곳에 하나씩 남길게요.</p>'}</div></li>`).join('');
      return;
    }
    let lastY = '';
    box.innerHTML = items.map(x => {
      const [y, m] = String(x.date).split('-');
      const showY = y !== lastY; lastY = y;
      const u = safe(x.url), p = safe(x.photo);
      return `<li class="hs-item">
        <span class="hs-year">${showY ? esc(y) : ''}</span><span class="hs-dot"></span>
        <div class="hs-body"><span class="hs-date">${esc(y)}.${esc(m || '')}</span>
          <h3>${u ? `<a href="${esc(u)}">${esc(x.title)}</a>` : esc(x.title)}</h3>
          ${x.text ? `<p>${esc(x.text)}</p>` : ''}
          ${p ? `<img src="${esc(p)}" alt="" loading="lazy">` : ''}
        </div></li>`;
    }).join('');
  });
})();
