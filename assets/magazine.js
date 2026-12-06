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
  const SECTIONS = {
    magazine: ['화매거진', '화커뮤니티가 직접 펴내는 매거진이에요. 청년들의 목소리와 활동 이야기를 담아요.', '첫 호를 준비하고 있어요'],
    news: ['정신건강 소식', '믿을 수 있는 기관과 언론의 정신건강 소식을 골라 짧게 소개해요.', '첫 소식을 고르고 있어요'],
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^(https?:\/\/|assets\/)/.test(u || '') ? u : '';

  document.addEventListener('DOMContentLoaded', async () => {
    const tabs = document.getElementById('mz-tabs'), grid = document.getElementById('mz-grid');
    if (!tabs || !grid) return;
    const remote = window.hwaContent ? await window.hwaContent('magazine') : null; if (remote) window.HWA_MAGAZINE = remote;
    const items = (window.HWA_MAGAZINE || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    let cur = 'all';
    const draw = () => {
      tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => {
        const n = k === 'all' ? items.length : items.filter(x => x.type === k).length;
        return `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}<span>${n}</span></button>`;
      }).join('');
      const keys = cur === 'all' ? ['magazine', 'news'] : [cur];
      grid.innerHTML = keys.map(k => {
        const [name, desc, soon] = SECTIONS[k];
        const list = items.filter(x => x.type === k);
        const body = list.length ? list.map(card).join('') :
          [0, 1, 2, 3].map(i => `<li class="mz-slot${i ? ' mz-slot-ghost' : ''}" aria-hidden="${i ? 'true' : 'false'}">
            <span class="mz-cover mz-cover-slot">${i ? '' : `<span class="mz-mast">${name}</span><span class="mz-ctitle">${soon}</span><span class="mz-cfoot"><span>${k === 'magazine' ? 'Vol.1' : 'Coming soon'}</span><span>준비 중</span></span>`}</span>
            ${i ? '' : `<span class="mz-body"><span class="mz-kind">${name}</span><h3>${soon}</h3><span class="mz-meta">나오면 공지사항으로 알려 드릴게요</span></span>`}
          </li>`).join('');
        return `<li class="mz-sec"><div class="mz-sec-head"><h3 class="mz-sec-title">${name}<span>${list.length}</span></h3><p>${desc}</p></div><ul class="mz-grid">${body}</ul></li>`;
      }).join('');
    };
    function card(x, i) {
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
    }
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; draw(); } });
    draw();
  });
})();
