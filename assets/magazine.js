/* 매거진 — 관리자 페이지에서 등록한 글(Firestore magazine)만 보여요.
 *   type('magazine' | 'news'), title, summary, date, source, url, cover
 */

(function () {
  const TYPES = { magazine: '화매거진', news: '정신건강 소식' };
  const SECTIONS = {
    magazine: ['화매거진', '화커뮤니티가 직접 펴내는 매거진이에요. 청년들의 목소리와 활동 이야기를 담아요.', '첫 호를 준비하고 있어요'],
    news: ['정신건강 소식', '믿을 수 있는 기관과 언론의 정신건강 소식을 골라 짧게 소개해요.', '첫 소식을 고르고 있어요'],
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^(https?:\/\/|assets\/)/.test(u || '') ? u : '';

  document.addEventListener('DOMContentLoaded', async () => {
    const tabs = document.getElementById('mz-tabs'), grid = document.getElementById('mz-grid');
    if (!tabs || !grid) return;
    let cur = ['magazine', 'news'].find(k => location.hash === '#' + k) || 'magazine';
    /* 불러오는 동안에도 탭은 먼저 보여요 (개수는 불러온 뒤에 채워요) */
    const preTabs = () => { tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}</button>`).join(''); };
    preTabs();
    tabs.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; history.replaceState(null, '', '#' + cur); preTabs(); } };
    window.hwaSkel(grid, 4, 'sk-card');
    window.HWA_MAGAZINE = (window.hwaContent ? await window.hwaContent('magazine') : null) || [];
    const items = (window.HWA_MAGAZINE || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const draw = () => {
      tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => {
        const n = items.filter(x => x.type === k).length;
        return `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}<span>${n}</span></button>`;
      }).join('');
      const keys = [cur];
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
    tabs.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; history.replaceState(null, '', '#' + cur); draw(); } };
    draw();
  });
})();
