/* 매거진
 * 새 글은 아래 ITEMS 맨 위에 하나씩 추가하면 돼요.
 *   type:    'magazine' (화커뮤니티가 펴낸 매거진) | 'news' (함께 읽고 싶은 정신건강 소식)
 *   title:   제목
 *   summary: 한두 문장 소개
 *   date:    'YYYY-MM-DD'
 *   source:  출처 (매거진이면 'Vol.1' 같은 호수, 뉴스면 언론사·기관 이름)
 *   url:     원문 또는 PDF 주소 (없으면 비워 두세요)
 *   cover:   표지 이미지 주소 (선택, 세로 210:297 비율 권장. 없으면 글자로 표지를 만들어 줘요)
 */
window.HWA_MAGAZINE = [
  // { type: 'magazine', title: '화매거진 Vol.1 — 혼자가 아니에요', summary: '…', date: '2026-01-15', source: 'Vol.1', url: 'assets/magazine/vol1.pdf' },
  // { type: 'news', title: '…', summary: '…', date: '2026-01-10', source: '보건복지부', url: 'https://…' },
];

(function () {
  const TYPES = { all: '전체', magazine: '화매거진', news: '정신건강 소식' };
  const EMPTY = {
    all: ['첫 이야기를 준비하고 있어요', '매거진이 나오거나 함께 읽고 싶은 소식이 생기면 이곳에 모아 둘게요.'],
    magazine: ['화매거진 첫 호를 준비하고 있어요', '청년들의 목소리와 활동 이야기를 담아 펴낼게요. 나오면 공지사항으로 알려 드려요.'],
    news: ['정신건강 소식을 모으고 있어요', '믿을 수 있는 기관과 언론의 소식을 골라 짧게 소개해 드릴게요.'],
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^(https?:\/\/|assets\/)/.test(u || '') ? u : '';

  document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.getElementById('mz-tabs'), grid = document.getElementById('mz-grid');
    if (!tabs || !grid) return;
    const items = (window.HWA_MAGAZINE || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    let cur = 'all';
    const draw = () => {
      tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => {
        const n = k === 'all' ? items.length : items.filter(x => x.type === k).length;
        return `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}<span>${n}</span></button>`;
      }).join('');
      const list = cur === 'all' ? items : items.filter(x => x.type === cur);
      if (!list.length) {
        const [h, p] = EMPTY[cur];
        grid.innerHTML = `<li class="mz-empty"><span class="mz-empty-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z"/></svg></span><strong>${h}</strong><span>${p}</span></li>`;
        return;
      }
      grid.innerHTML = list.map((x, i) => {
        const u = safeUrl(x.url), tag = u ? 'a' : 'div';
        const attrs = u ? ` href="${esc(u)}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}` : '';
        const mag = x.type === 'magazine', img = safeUrl(x.cover);
        const date = esc(String(x.date || '').replace(/-/g, '.'));
        const cover = img
          ? `<img src="${esc(img)}" alt="" loading="lazy">`
          : `<span class="mz-mast">${mag ? '화매거진' : '정신건강 소식'}</span>
             <span class="mz-ctitle">${esc(x.title)}</span>
             <span class="mz-cfoot"><span>${esc(x.source || '')}</span><span>${date}</span></span>`;
        return `<li><${tag} class="mz-card ${mag ? 'mz-mag' : 'mz-news'}"${attrs}>
          <span class="mz-cover${img ? ' has-img' : ''}" style="--t:${i % 4}">${cover}</span>
          <span class="mz-body">
            <span class="mz-kind">${esc(TYPES[x.type] || '')}${x.source ? ' · ' + esc(x.source) : ''}</span>
            <h3>${esc(x.title)}</h3>
            ${x.summary ? `<p>${esc(x.summary)}</p>` : ''}
            <span class="mz-meta">${date}</span>
          </span>
        </${tag}></li>`;
      }).join('');
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; draw(); } });
    draw();
  });
})();
