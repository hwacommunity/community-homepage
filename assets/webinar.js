/* 웨비나 — 관리자 페이지에서 등록한 웨비나(Firestore webinars)만 보여요.
 *   title, sub, date('YYYY-MM-DD'), time, duration(분), place, speaker
 *   closed: true면 신청을 받지 않아요 (지난 날짜도 자동으로 마감돼요)
 */

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const pad = n => String(n).padStart(2, '0');
  const today = (d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`)(new Date());
  const md = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return esc(s); const d = new Date(s + 'T00:00'); return window.hwaLang === 'en' ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };
  const MIC = '<span class="ico-circle"><svg class="ico"><use href="#i-mic"/></svg></span>';

  function draw(grid, items) {
    const list = items.filter(x => x && x.title).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    if (!list.length) { grid.innerHTML = '<p class="wb-empty">다음 웨비나를 준비하고 있어요. 일정이 정해지면 공지사항으로 알려 드릴게요.</p>'; return; }
    grid.innerHTML = list.map((w, i) => {
      const closed = w.closed === true || (w.date && w.date < today);
      return `<div class="webinar-card${closed ? ' is-closed' : ''}">
        <div class="webinar-no">WEBINAR ${pad(i + 1)}</div>
        <div class="webinar-title">${esc(w.title)}${w.sub ? `<span>${esc(w.sub)}</span>` : ''}</div>
        <div class="date-box"><div><div class="lbl">일시</div><div class="val">${md(w.date)}<br><small>${esc(w.time)}</small></div></div><div><div class="lbl">진행</div><div class="val">${w.duration ? esc(w.duration) + (window.hwaLang === 'en' ? ' min' : '분') : '&nbsp;'}<br><small>${esc(w.place || 'Zoom')}</small></div></div></div>
        ${w.speaker ? `<div class="webinar-speaker">${MIC}<span>${window.hwaLang === 'en' ? 'Speaker' : '발표'} <strong>${esc(w.speaker)}</strong></span></div>` : ''}
        ${closed ? '<button class="webinar-apply" disabled>신청이 마감됐어요</button>' : `<button class="webinar-apply" data-webinar="${esc(w.title)}">신청하기</button>`}
      </div>`;
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.querySelector('#webinar .webinar-grid'); if (!grid) return;
    window.hwaSkel(grid, 3, 'sk-card');
    const remote = window.hwaContent ? await window.hwaContent('webinars') : null;
    draw(grid, remote || []);
  });
})();
