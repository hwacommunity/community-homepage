/* 일정 — 관리자 페이지에서 등록한 일정(Firestore events)만 달력과 목록에 날짜 순서로 보여요.
 *   date('YYYY-MM-DD'), time, kind('웨비나' | '소모임' | '스터디' | '기타'), title, place, url
 */

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^(https?:\/\/|[\w-]+\.html)/.test(u || '') ? u : '';
  const KIND = { '웨비나': 'k-web', '소모임': 'k-off', '스터디': 'k-study' };
  const EN = window.hwaLang === 'en', L = (ko, en) => EN ? en : ko;
  const DOW = L(['일', '월', '화', '수', '목', '금', '토'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const md = (m, d) => L(`${m + 1}월 ${d}일`, `${MON[m]} ${d}`);
  const MAX = 3;                                    // 칸 하나에 보여 줄 일정 수 (넘으면 +N 더보기)
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ampm = t => { if (!/^\d\d?:\d\d$/.test(t || '')) return t || ''; let [h, mi] = t.split(':').map(Number); const ap = h < 12 ? L('오전', 'AM') : L('오후', 'PM'); h = h % 12 || 12; return EN ? `${h}:${pad(mi)} ${ap}` : `${ap} ${h}:${pad(mi)}`; };
  const kcls = x => KIND[x.kind] || 'k-etc';

  document.addEventListener('DOMContentLoaded', async () => {
    const box = document.getElementById('cal');
    if (!box) return;
    /* 불러오는 동안에도 달력 틀(월 이동·요일·색상 안내)은 먼저 보여요. 일정 목록 자리에만 로딩 표시 */
    let ev = [], loading = true;
    const today = key(new Date());
    let view = new Date(); view.setDate(1);
    let pick = '';

    // 이번 달을 한 문장으로 (토스 월간 분석처럼)
    const sum = (y, m, list) => {
      const mk = `${y}-${pad(m + 1)}`, nowMk = today.slice(0, 7), up = list.filter(x => x.date >= today).length;
      const M = MONL[m], ev = n => n === 1 ? 'event' : 'events';
      if (mk < nowMk) return list.length ? [L(`${m + 1}월에는 일정이 <b>${list.length}개</b> 있었어요`, `There ${list.length === 1 ? 'was' : 'were'} <b>${list.length} ${ev(list.length)}</b> in ${M}`), L('함께해 주셔서 고마워요', 'Thank you for joining us')] : [L(`${m + 1}월에는 일정이 없었어요`, `There were no events in ${M}`), L('다른 달의 일정도 둘러보세요', 'Take a look at other months')];
      if (up) return [L(`${m + 1}월에는 다가오는 일정이 <b>${up}개</b> 있어요`, `<b>${up} upcoming ${ev(up)}</b> in ${M}`), L('마음이 가는 날, 편하게 함께해요', 'Join whenever you feel like it')];
      if (list.length) return [L(`${m + 1}월 일정은 모두 끝났어요`, `All events in ${M} are over`), L('다음 달 일정을 확인해 보세요', 'Check next month\'s events')];
      return [L(`${m + 1}월은 아직 일정이 없어요`, `No events in ${M} yet`), L('새 일정이 생기면 이곳과 공지사항으로 알려 드릴게요', 'New events will be posted here and in Notices')];
    };
    const row = x => {
      const d = new Date(x.date + 'T00:00'), u = safe(x.url);
      const inner = `<span class="cal-when"><b>${d.getDate()}</b><small>${DOW[d.getDay()]}</small></span>
        <span class="cal-what"><span class="cal-kind ${kcls(x)}">${esc(x.kind || '기타')}</span><strong>${esc(x.title)}</strong><small>${[ampm(x.time), x.place].filter(Boolean).map(esc).join(' · ')}</small></span>
        ${u ? '<span class="cal-go" aria-hidden="true">›</span>' : ''}`;
      return `<li class="${x.date < today ? 'is-past' : ''}">${u ? `<a href="${esc(u)}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
    };

    const draw = () => {
      const y = view.getFullYear(), m = view.getMonth(), mk = `${y}-${pad(m + 1)}`;
      const inMonth = ev.filter(x => x.date.startsWith(mk));
      const start = new Date(y, m, 1 - new Date(y, m, 1).getDay());
      const weeks = Math.ceil((new Date(y, m, 1).getDay() + new Date(y, m + 1, 0).getDate()) / 7);
      let cells = '';
      for (let i = 0; i < weeks * 7; i++) {
        const d = new Date(start); d.setDate(start.getDate() + i);
        const k = key(d), out = d.getMonth() !== m, es = ev.filter(x => x.date === k);
        const cls = ['cal-day', out && 'is-out', k === today && 'is-today', k < today && 'is-past', k === pick && 'is-pick', es.length && 'has-ev', es.length && kcls(es[0]), d.getDay() === 0 && 'sun', d.getDay() === 6 && 'sat'].filter(Boolean).join(' ');
        const label = md(d.getMonth(), d.getDate()) + (es.length ? L(`, 일정 ${es.length}개`, `, ${es.length} event${es.length > 1 ? 's' : ''}`) : '');
        const chips = es.slice(0, MAX).map(x => `<li class="${kcls(x)}"><i></i>${x.time ? `<time>${ampm(x.time)}</time>` : ''}<span>${esc(x.title)}</span></li>`).join('') + (es.length > MAX ? `<li class="cal-more">+${es.length - MAX} ${L('더보기', 'more')}</li>` : '');
        cells += `<button type="button" class="${cls}" data-d="${k}" aria-label="${label}"${k === pick ? ' aria-pressed="true"' : ''}><span class="cal-num">${d.getDate() === 1 && out ? md(d.getMonth(), 1) : d.getDate()}</span>${es.length ? `<span class="cal-dot"></span><ul class="cal-chips">${chips}</ul>` : ''}</button>`;
      }
      const [h, sub] = loading ? [L('일정을 불러오는 중이에요', 'Loading events'), L('잠시만 기다려 주세요', 'Just a moment')] : sum(y, m, inMonth);
      const list = pick ? ev.filter(x => x.date === pick) : inMonth;
      const pd = pick ? new Date(pick + 'T00:00') : null;
      const title = pd ? L(`${pd.getMonth() + 1}월 ${pd.getDate()}일 ${DOW[pd.getDay()]}요일`, `${DOW[pd.getDay()]}, ${MON[pd.getMonth()]} ${pd.getDate()}`) : L(`${m + 1}월 일정`, `${MONL[m]} events`);
      box.innerHTML = `
        <div class="cal-sum"><p class="cal-sum-k">월간 일정</p><h3>${h}</h3><p>${sub}</p></div>
        <div class="cal-bar">
          <button type="button" class="cal-nav" data-go="-1" aria-label="이전 달"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <strong class="cal-ym">${L(`${y}년 ${m + 1}월`, `${MONL[m]} ${y}`)}</strong><span class="cal-count">${L(`총 ${inMonth.length}건`, `${inMonth.length} total`)}</span>
          <button type="button" class="cal-nav" data-go="1" aria-label="다음 달"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
          ${mk !== today.slice(0, 7) ? '<button type="button" class="cal-today">오늘</button>' : ''}
        </div>
        <div class="cal-grid">${DOW.map((w, i) => `<span class="cal-dow${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}">${w}</span>`).join('')}${cells}</div>
        <div class="cal-key"><span class="cal-key-t">색상의 의미는?</span><ul><li class="k-web"><i></i>웨비나</li><li class="k-off"><i></i>소모임</li><li class="k-study"><i></i>스터디</li></ul></div>
        <div class="cal-detail">
          <p class="cal-detail-t">${title}${pick ? ' <button type="button" class="cal-all">이달 전체 보기</button>' : ''}</p>
          ${loading ? '<div class="cal-loading"></div>' : list.length ? `<ul class="cal-list">${list.map(row).join('')}</ul>` : `<p class="cal-none">${pick ? '이날은 일정이 없어요.' : '이달에는 아직 일정이 없어요.'}</p>`}
        </div>`;
      if (loading) window.hwaSkel(box.querySelector('.cal-loading'), 1, 'sk-row');
    };
    box.addEventListener('click', e => {
      const g = e.target.closest('[data-go]'), c = e.target.closest('[data-d]');
      if (g) { view.setMonth(view.getMonth() + +g.dataset.go); pick = ''; draw(); }
      else if (e.target.closest('.cal-today')) { view = new Date(); view.setDate(1); pick = ''; draw(); }
      else if (e.target.closest('.cal-all')) { pick = ''; draw(); }
      else if (c) {
        const d = c.dataset.d;
        if (!d.startsWith(`${view.getFullYear()}-${pad(view.getMonth() + 1)}`)) { view = new Date(d + 'T00:00'); view.setDate(1); }
        pick = pick === d ? '' : d; draw();
        const det = box.querySelector('.cal-detail'); if (pick && det && det.getBoundingClientRect().top > innerHeight - 120) det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
    draw();
    window.HWA_EVENTS = (window.hwaContent ? await window.hwaContent('events') : null) || [];
    ev = (window.HWA_EVENTS || []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.date)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    loading = false;
    const next = ev.find(x => x.date >= today);
    if (next && !pick && view.getFullYear() === new Date().getFullYear() && view.getMonth() === new Date().getMonth()) { view = new Date(next.date + 'T00:00'); view.setDate(1); }
    draw();
  });
})();
