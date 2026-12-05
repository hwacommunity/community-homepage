/* 교육과정
 * 새 과정은 아래 COURSES 맨 위에 하나씩 추가하면 돼요.
 *   title:   과정 이름
 *   summary: 한두 문장 소개
 *   who:     대상 (예: '19~34세 청년', '청년 지원 기관 실무자')
 *   when:    일정 (예: '2026년 3월 · 매주 목요일 4회')
 *   where:   방식·장소 (예: 'Zoom', '안산 상상대로')
 *   status:  'open' 모집 중 | 'soon' 예정 | 'closed' 마감
 *   url:     신청 주소 (없으면 비워 두세요. 문의 페이지로 연결돼요)
 *   video:   유튜브 주소 (선택. 넣으면 16:9 썸네일이 자동으로 붙고, 누르면 이 페이지에서 재생돼요)
 *   thumb:   썸네일 이미지 주소 (선택, 16:9. video의 기본 썸네일 대신 쓰고 싶을 때)
 */
window.HWA_COURSES = [
  // { title: '…', summary: '…', who: '…', when: '…', where: '…', status: 'open', url: '' },
];

(function () {
  const ST = { all: '전체', open: '모집 중', soon: '예정', closed: '마감' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//.test(u || '') ? u : '';
  const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : ''; };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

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
          <span class="ed-thumb ed-thumb-slot">${i ? '' : `<span class="ed-play">${PLAY}</span>`}</span>
          ${i ? '' : `<span class="ed-body"><span class="ed-status">준비 중</span><h3>첫 교육과정을 준비하고 있어요</h3><p>과정이 열리면 이곳과 공지사항으로 알려 드릴게요.</p></span>`}
        </li>`).join('');
        return;
      }
      list.innerHTML = shown.map((x, i) => {
        const u = safeUrl(x.url) || 'contact.html';
        const ext = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
        const id = ytId(x.video);
        const img = safeUrl(x.thumb) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
        const thumbInner = (img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="ed-thumb-title">${esc(x.title)}</span>`) +
          (id ? `<span class="ed-play">${PLAY}</span>` : '');
        const thumb = id
          ? `<button type="button" class="ed-thumb${img ? ' has-img' : ''}" data-yt="${id}" style="--t:${i % 3}" aria-label="${esc(x.title)} 영상 보기">${thumbInner}</button>`
          : `<span class="ed-thumb${img ? ' has-img' : ''}" style="--t:${i % 3}">${thumbInner}</span>`;
        return `<li class="ed-card ed-${esc(x.status)}">
          ${thumb}
          <span class="ed-body">
            <span class="ed-status">${esc(ST[x.status] || '')}</span>
            <h3>${esc(x.title)}</h3>
            ${x.summary ? `<p>${esc(x.summary)}</p>` : ''}
            <dl class="ed-meta">
              ${x.who ? `<div><dt>대상</dt><dd>${esc(x.who)}</dd></div>` : ''}
              ${x.when ? `<div><dt>일정</dt><dd>${esc(x.when)}</dd></div>` : ''}
              ${x.where ? `<div><dt>방식</dt><dd>${esc(x.where)}</dd></div>` : ''}
            </dl>
            ${x.status === 'open' ? `<a class="ed-go" href="${esc(u)}"${ext}>신청하기</a>` : ''}
          </span>
        </li>`;
      }).join('');
    };
    // 영상 재생 (이 페이지 안에서)
    const modal = document.createElement('div');
    modal.className = 'ed-modal'; modal.hidden = true;
    modal.innerHTML = '<div class="ed-modal-box" role="dialog" aria-modal="true" aria-label="영상"><button type="button" class="ed-modal-x" aria-label="닫기">✕</button><div class="ed-frame"></div></div>';
    document.body.appendChild(modal);
    const frame = modal.querySelector('.ed-frame');
    let back = null;
    const closeV = () => { modal.hidden = true; frame.innerHTML = ''; document.body.style.overflow = ''; if (back) back.focus(); };
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-yt]'); if (!b) return;
      back = b;
      frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="교육과정 영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      modal.hidden = false; document.body.style.overflow = 'hidden';
      modal.querySelector('.ed-modal-x').focus();
    });
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.ed-modal-x')) closeV(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeV(); });
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; draw(); } });
    draw();
  });
})();
