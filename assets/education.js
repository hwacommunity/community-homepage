/* 교육과정
 * 새 과정은 아래 COURSES 맨 위에 하나씩 추가하면 돼요.
 *   title:   과정 이름
 *   summary: 한두 문장 소개
 *   who:     대상 (예: '19~34세 청년', '청년 지원 기관 실무자')
 *   when:    일정 (예: '2026년 3월 · 매주 목요일 4회')
 *   where:   방식·장소 (예: 'Zoom', '안산 상상대로')
 *   status:  'open' 모집 중 | 'soon' 예정 | 'closed' 마감
 *   url:     신청 주소 (없으면 비워 두세요. 문의 페이지로 연결돼요)
 */
window.HWA_COURSES = [
  // { title: '…', summary: '…', who: '…', when: '…', where: '…', status: 'open', url: '' },
];

(function () {
  const ST = { all: '전체', open: '모집 중', soon: '예정', closed: '마감' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//.test(u || '') ? u : '';

  document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.getElementById('ed-tabs'), list = document.getElementById('ed-list');
    if (!tabs || !list) return;
    const items = window.HWA_COURSES || [];
    let cur = 'all';
    const draw = () => {
      tabs.innerHTML = Object.entries(ST).map(([k, v]) => {
        const n = k === 'all' ? items.length : items.filter(x => x.status === k).length;
        return `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}<span>${n}</span></button>`;
      }).join('');
      const shown = cur === 'all' ? items : items.filter(x => x.status === cur);
      if (!shown.length) {
        list.innerHTML = [0, 1, 2].map(i => `<li class="ed-card ed-slot${i ? ' ed-ghost' : ''}" aria-hidden="${i ? 'true' : 'false'}">
          ${i ? '' : `<span class="ed-status">준비 중</span><h3>첫 교육과정을 준비하고 있어요</h3><p>과정이 열리면 이곳과 공지사항으로 알려 드릴게요.</p>`}
        </li>`).join('');
        return;
      }
      list.innerHTML = shown.map(x => {
        const u = safeUrl(x.url) || 'contact.html';
        const ext = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
        return `<li class="ed-card ed-${esc(x.status)}">
          <span class="ed-status">${esc(ST[x.status] || '')}</span>
          <h3>${esc(x.title)}</h3>
          ${x.summary ? `<p>${esc(x.summary)}</p>` : ''}
          <dl class="ed-meta">
            ${x.who ? `<div><dt>대상</dt><dd>${esc(x.who)}</dd></div>` : ''}
            ${x.when ? `<div><dt>일정</dt><dd>${esc(x.when)}</dd></div>` : ''}
            ${x.where ? `<div><dt>방식</dt><dd>${esc(x.where)}</dd></div>` : ''}
          </dl>
          ${x.status === 'open' ? `<a class="ed-go" href="${esc(u)}"${ext}>신청하기</a>` : ''}
        </li>`;
      }).join('');
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; draw(); } });
    draw();
  });
})();
