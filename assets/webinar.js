/* 웨비나
 * 관리자 페이지에서 '관리 시작'을 하면 그곳에 등록한 웨비나가 대신 나와요.
 *   title:    강의 이름        sub: 한 줄 소개
 *   date:     'YYYY-MM-DD'     time: '14:00'
 *   duration: 진행 시간(분)    place: 진행 방식 (예: 'Zoom · 무료')
 *   speaker:  발표자 (예: '이한빈 대표')
 *   closed:   true면 신청을 받지 않아요 (지난 날짜도 자동으로 마감돼요)
 */
window.HWA_WEBINARS = [
  { title: '혼자여도 괜찮아', sub: '고립을 있는 그대로 받아들이기', date: '2026-04-05', time: '14:00', duration: 90, place: 'Zoom · 무료', speaker: '홍창교 부대표' },
  { title: '작은 연결', sub: '관계 맺기가 두려운 청년들을 위해', date: '2026-04-19', time: '14:00', duration: 60, place: 'Zoom · 무료', speaker: '이한빈 대표' },
  { title: '나의 속도로', sub: '회복은 빠르지 않아도 됩니다', date: '2026-05-03', time: '15:00', duration: 90, place: 'Zoom · 무료', speaker: '이한빈 대표' },
];

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const pad = n => String(n).padStart(2, '0');
  const today = (d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`)(new Date());
  const md = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return esc(s); const d = new Date(s + 'T00:00'); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };
  const MIC = '<span class="ico-circle"><svg class="ico"><use href="#i-mic"/></svg></span>';

  function draw(grid, items) {
    const list = items.filter(x => x && x.title).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    if (!list.length) { grid.innerHTML = '<p class="wb-empty">다음 웨비나를 준비하고 있어요. 일정이 정해지면 공지사항으로 알려 드릴게요.</p>'; return; }
    grid.innerHTML = list.map((w, i) => {
      const closed = w.closed === true || (w.date && w.date < today);
      return `<div class="webinar-card${closed ? ' is-closed' : ''}">
        <div class="webinar-no">WEBINAR ${pad(i + 1)}</div>
        <div class="webinar-title">${esc(w.title)}${w.sub ? `<span>${esc(w.sub)}</span>` : ''}</div>
        <div class="date-box"><div><div class="lbl">일시</div><div class="val">${md(w.date)}<br><small>${esc(w.time)}</small></div></div><div><div class="lbl">진행</div><div class="val">${w.duration ? esc(w.duration) + '분' : '&nbsp;'}<br><small>${esc(w.place || 'Zoom')}</small></div></div></div>
        ${w.speaker ? `<div class="webinar-speaker">${MIC}<span>발표 <strong>${esc(w.speaker)}</strong></span></div>` : ''}
        ${closed ? '<button class="webinar-apply" disabled>신청이 마감됐어요</button>' : `<button class="webinar-apply" data-webinar="${esc(w.title)}">신청하기</button>`}
      </div>`;
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.querySelector('#webinar .webinar-grid'); if (!grid) return;
    draw(grid, window.HWA_WEBINARS);
    const remote = window.hwaContent ? await window.hwaContent('webinars') : null;
    if (remote) { window.HWA_WEBINARS = remote; draw(grid, remote); }
  });
})();
