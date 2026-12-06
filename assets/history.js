/* 걸어온 길 — 소개 페이지(about.html#history)의 History 섹션 데이터예요.
 *
 * 1) 기록 하나씩: HWA_HISTORY
 *   date:  'YYYY-MM' 또는 'YYYY-MM-DD'
 *   title: 한 줄 제목 (예: '첫 오프라인 소모임')
 *   text:  한 문장 설명 (선택)
 *   url:   관련 글 주소 (선택, 공지나 매거진 글)
 *
 * 2) 시기 묶음(선택): HWA_HISTORY_ERAS
 *   기록은 연도별로 자동으로 묶여요. 여러 해를 한 탭으로 묶거나
 *   탭마다 한마디와 사진을 붙이고 싶을 때만 적어요.
 *   label: 탭 이름 (예: '2026' 또는 '2025 - 2024')
 *   from, to: 묶을 연도 범위 (예: from: 2024, to: 2025)
 *   quote: 왼쪽에 크게 보일 한마디 (선택, 줄바꿈은 \n)
 *   photo: 오른쪽 사진 주소 (선택, 세로 4:5 권장)
 */
window.HWA_HISTORY = [
  // { date: '2026-04', title: '…', text: '…', url: '' },
];
window.HWA_HISTORY_ERAS = [
  // 기록이 아직 없어도 여기 적은 탭은 보여요. quote, photo는 정해지면 채워 주세요.
  { label: '2026', from: 2026, to: 2026, quote: '', photo: '' },
  { label: '2025', from: 2025, to: 2025, quote: '', photo: '' },
  { label: '2024', from: 2024, to: 2024, quote: '', photo: '' },
];

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^(https?:\/\/|assets\/|[\w-]+\.html)/.test(u || '') ? u : '';
  const CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.6"/><path d="M8.5 6l1.5-2.5h4L15.5 6"/></svg>';
  const ARROW = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d ? '<path d="M5 12h14M13 6l6 6-6 6"/>' : '<path d="M19 12H5M11 6l-6 6 6 6"/>'}</svg>`;

  function buildEras() {
    const items = (window.HWA_HISTORY || []).filter(x => x && x.date && x.title)
      .slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const conf = window.HWA_HISTORY_ERAS || [];
    const eras = conf.filter(c => c && c.label != null).map(c => ({ key: String(c.label), label: String(c.label), quote: c.quote || '', photo: safe(c.photo), items: [] }));
    items.forEach(x => {
      const y = parseInt(String(x.date).slice(0, 4), 10);
      const c = conf.find(e => (e.from != null || e.to != null) && y >= Math.min(e.from ?? e.to, e.to ?? e.from) && y <= Math.max(e.from ?? e.to, e.to ?? e.from))
             || conf.find(e => String(e.label) === String(y));
      const key = c ? String(c.label) : String(y);
      let era = eras.find(e => e.key === key);
      if (!era) { era = { key, label: key, quote: c?.quote || '', photo: safe(c?.photo), items: [] }; eras.push(era); }
      era.items.push(x);
    });
    return eras;
  }

  function render(root) {
    const eras = buildEras();
    if (!eras.length) {
      root.innerHTML = `
        <div class="hx-bar"><span class="hx-fill" style="width:100%"></span></div>
        <div class="hx-head"><div class="hx-tabs"><span class="hx-tab is-on">지금</span></div></div>
        <div class="hx-body is-empty">
          <p class="hx-quote">"우리의 첫 기록은<br>어떤 모습일까?"</p>
          <ol class="hx-list">
            <li><span class="hx-date">준비 중</span><h3>첫 기록을 준비하고 있어요</h3><p>화커뮤니티가 함께 지나온 순간들을 이곳에 하나씩 남길게요.</p></li>
            <li class="hx-ghost" aria-hidden="true"><i></i><i></i><i></i></li>
            <li class="hx-ghost" aria-hidden="true"><i></i><i></i><i></i></li>
          </ol>
          <div class="hx-photo"><span class="ab-photo-ph">${CAM}</span></div>
        </div>`;
      return;
    }
    let cur = 0;
    const n = eras.length;
    root.innerHTML = `
      <div class="hx-bar"><span class="hx-fill"></span></div>
      <div class="hx-head">
        <div class="hx-tabs" role="tablist">${eras.map((e, i) => `<button type="button" class="hx-tab" role="tab" data-i="${i}">${esc(e.label)}</button>`).join('')}</div>
        <div class="hx-arrows">
          <button type="button" class="hx-prev" aria-label="이전 시기">${ARROW(0)}</button>
          <button type="button" class="hx-next" aria-label="다음 시기">${ARROW(1)}</button>
        </div>
      </div>
      <div class="hx-body" aria-live="polite"></div>`;
    const body = root.querySelector('.hx-body'), fill = root.querySelector('.hx-fill');
    const tabs = [...root.querySelectorAll('.hx-tab')];
    const prev = root.querySelector('.hx-prev'), next = root.querySelector('.hx-next');
    function show(i) {
      cur = Math.max(0, Math.min(n - 1, i));
      const e = eras[cur];
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === cur); t.setAttribute('aria-selected', k === cur); });
      fill.style.width = `${((cur + 1) / n) * 100}%`;
      prev.disabled = cur === 0; next.disabled = cur === n - 1;
      body.innerHTML = `
        ${e.quote ? `<p class="hx-quote">${esc(e.quote).replace(/\n/g, '<br>')}</p>` : '<span class="hx-quote" aria-hidden="true"></span>'}
        <ol class="hx-list">${e.items.length ? '' : `<li><span class="hx-date">${esc(e.label)}</span><h3>기록을 준비하고 있어요</h3><p>${window.hwaLang === 'en' ? `We'll soon fill in the moments Hwa Community shared in ${esc(e.label)}.` : `${esc(e.label)}년에 화커뮤니티가 함께 지나온 순간들을 곧 채워 넣을게요.`}</p></li><li class="hx-ghost" aria-hidden="true"><i></i><i></i><i></i></li><li class="hx-ghost" aria-hidden="true"><i></i><i></i><i></i></li>`}${e.items.map(x => {
          const [y, m] = String(x.date).split('-'); const u = safe(x.url);
          return `<li><span class="hx-date">${esc(y)}${m ? '.' + esc(m) : ''}</span>
            <h3>${u ? `<a href="${esc(u)}">${esc(x.title)}</a>` : esc(x.title)}</h3>
            ${x.text ? `<p>${esc(x.text)}</p>` : ''}</li>`;
        }).join('')}</ol>
        <div class="hx-photo">${e.photo ? `<img src="${esc(e.photo)}" alt="" loading="lazy">` : `<span class="ab-photo-ph">${CAM}</span>`}</div>`;
    }
    tabs.forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
    prev.addEventListener('click', () => show(cur - 1));
    next.addEventListener('click', () => show(cur + 1));
    show(0);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-hx]').forEach(render);
  });
})();
