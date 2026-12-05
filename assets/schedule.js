/* 일정
 * 새 일정은 아래 EVENTS에 하나씩 추가하면 돼요. 달력과 목록에 날짜 순서로 자동 배치돼요.
 *   date:  'YYYY-MM-DD'
 *   time:  시작 시각 (선택, 예: '14:00')
 *   kind:  '웨비나' | '소모임' | '스터디' | '기타'
 *   title: 일정 이름
 *   place: 장소·방식 (선택, 예: 'Zoom', '안산시')
 *   url:   신청·안내 주소 (선택. 예: 'webinar.html', 'offline.html')
 */
window.HWA_EVENTS = [
  // { date: '2027-01-10', time: '14:00', kind: '웨비나', title: '…', place: 'Zoom', url: 'webinar.html' },
];

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^(https?:\/\/|[\w-]+\.html)/.test(u || '') ? u : '';
  const KIND = { '웨비나': 'k-web', '소모임': 'k-off', '스터디': 'k-study' };
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('cal');
    if (!box) return;
    const ev = (window.HWA_EVENTS || []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.date)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    const today = key(new Date());
    const next = ev.find(x => x.date >= today);
    let view = next ? new Date(next.date + 'T00:00') : new Date(); view.setDate(1);
    let pick = '';

    const draw = () => {
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
      const mk = `${y}-${pad(m + 1)}`;
      const inMonth = ev.filter(x => x.date.startsWith(mk));
      let cells = '';
      for (let i = 0; i < first.getDay(); i++) cells += '<span class="cal-cell cal-empty"></span>';
      for (let d = 1; d <= days; d++) {
        const k = `${mk}-${pad(d)}`, es = inMonth.filter(x => x.date === k);
        const cls = ['cal-cell', k === today ? 'is-today' : '', es.length ? 'has-ev' : '', k === pick ? 'is-pick' : '', k < today ? 'is-past' : ''].join(' ');
        cells += es.length
          ? `<button type="button" class="${cls}" data-d="${k}" aria-label="${m + 1}월 ${d}일 일정 ${es.length}개"><b>${d}</b><span class="cal-dots">${es.map(x => `<i class="${KIND[x.kind] || ''}"></i>`).join('')}</span></button>`
          : `<span class="${cls}"><b>${d}</b></span>`;
      }
      const list = (pick ? inMonth.filter(x => x.date === pick) : inMonth);
      const rows = list.map(x => {
        const d = new Date(x.date + 'T00:00'), u = safe(x.url);
        const inner = `<span class="cal-when"><b>${d.getDate()}</b><small>${DOW[d.getDay()]}</small></span>
          <span class="cal-what"><span class="cal-kind ${KIND[x.kind] || ''}">${esc(x.kind || '기타')}</span><strong>${esc(x.title)}</strong><small>${[x.time, x.place].filter(Boolean).map(esc).join(' · ')}</small></span>`;
        return `<li class="${x.date < today ? 'is-past' : ''}">${u ? `<a href="${esc(u)}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
      }).join('');
      box.innerHTML = `
        <div class="cal-head"><button type="button" class="cal-nav" data-go="-1" aria-label="이전 달">‹</button><h3>${y}년 ${m + 1}월</h3><button type="button" class="cal-nav" data-go="1" aria-label="다음 달">›</button>
          <span class="cal-legend"><span><i class="k-web"></i>웨비나</span><span><i class="k-off"></i>소모임</span><span><i class="k-study"></i>스터디</span></span></div>
        <div class="cal-wrap">
          <div class="cal-grid">${DOW.map(w => `<span class="cal-dow">${w}</span>`).join('')}${cells}</div>
          <div class="cal-side">
            <p class="cal-side-t">${pick ? `${+pick.slice(8)}일 일정 <button type="button" class="cal-all">이달 전체</button>` : `${m + 1}월 일정`}</p>
            ${rows ? `<ul class="cal-list">${rows}</ul>` : `<div class="cal-none"><strong>${ev.length ? '이달에는 일정이 없어요' : '다가오는 일정을 준비하고 있어요'}</strong><p>새 일정이 생기면 이곳과 공지사항으로 알려 드릴게요.</p></div>`}
          </div>
        </div>`;
    };
    box.addEventListener('click', e => {
      const g = e.target.closest('[data-go]'), c = e.target.closest('[data-d]'), a = e.target.closest('.cal-all');
      if (g) { view.setMonth(view.getMonth() + +g.dataset.go); pick = ''; draw(); }
      else if (c) { pick = pick === c.dataset.d ? '' : c.dataset.d; draw(); }
      else if (a) { pick = ''; draw(); }
    });
    draw();
  });
})();
