/* 보도·영상 — 우울과 고립·은둔에 관한 뉴스 기사, 뉴스 영상, 다큐멘터리를 모아요.
 * 새 자료는 아래 ITEMS에 한 줄씩 추가하면 돼요. 순서는 날짜가 최근인 것부터 자동으로 정렬돼요.
 *   type:    'article' (뉴스 기사) | 'video' (뉴스 영상) | 'docu' (다큐멘터리)
 *   title:   제목 (원문 제목 그대로)
 *   source:  언론사·방송사 이름 (예: 'KBS', '한겨레')
 *   date:    보도 날짜 'YYYY-MM-DD'
 *   url:     원문 주소. 유튜브 주소면 썸네일이 자동으로 나오고, 누르면 이 페이지에서 바로 재생돼요.
 *   summary: 왜 함께 보면 좋은지 한두 문장 (선택)
 *   image:   기사 대표 이미지 주소 (선택. 사용 권한이 있는 이미지만 넣어 주세요. 없으면 글자 카드로 보여요)
 */
window.HWA_PRESS = [
  // { type: 'article', title: '…', source: '언론사', date: '2026-01-10', url: 'https://…', summary: '…' },
  // { type: 'video', title: '…', source: '방송사', date: '2026-01-05', url: 'https://www.youtube.com/watch?v=…' },
  // { type: 'docu', title: '…', source: '방송사', date: '2025-11-20', url: 'https://www.youtube.com/watch?v=…', summary: '…' },
];

(function () {
  const TYPES = { all: '전체', article: '뉴스 기사', video: '뉴스 영상', docu: '다큐멘터리' };
  const SECTIONS = {
    article: ['뉴스 기사', '우울과 고립·은둔 청년 문제를 깊이 있게 다룬 기사를 골라요.', '첫 기사를 고르고 있어요'],
    video: ['뉴스 영상', '짧게 보기 좋은 뉴스 리포트와 인터뷰 영상이에요.', '첫 영상을 고르고 있어요'],
    docu: ['다큐멘터리', '조금 길지만 오래 남는 이야기들이에요.', '첫 다큐멘터리를 고르고 있어요'],
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^(https?:\/\/|assets\/)/.test(u || '') ? u : '';
  const ytId = u => { const m = String(u || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/); return m ? m[1] : ''; };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  document.addEventListener('DOMContentLoaded', async () => {
    const tabs = document.getElementById('pr-tabs'), list = document.getElementById('pr-secs'), dlg = document.getElementById('pr-player');
    if (!tabs || !list) return;
    const remote = window.hwaContent ? await window.hwaContent('press') : null; if (remote) window.HWA_PRESS = remote;
    const items = (window.HWA_PRESS || []).filter(x => x && x.title && TYPES[x.type] && safeUrl(x.url))
      .slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    let cur = 'all';

    function card(x) {
      const yt = ytId(x.url), vid = x.type !== 'article', img = safeUrl(x.image) || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');
      const date = esc(String(x.date || '').replace(/-/g, '.'));
      const thumb = img ? `<img src="${esc(img)}" alt="" loading="lazy">` : `<span class="pr-type">${esc(x.source || TYPES[x.type])}</span><span class="pr-ttl">${esc(x.title)}</span>`;
      const badge = vid ? `<span class="pr-play">${PLAY}</span>` : '';
      const attrs = yt ? `href="${esc(x.url)}" data-yt="${yt}"` : `href="${esc(x.url)}" target="_blank" rel="noopener"`;
      return `<li><a class="pr-card pr-${x.type}" ${attrs}>
        <span class="pr-thumb${img ? ' has-img' : ''}">${thumb}${badge}</span>
        <span class="pr-body">
          <span class="pr-meta">${esc(TYPES[x.type])}${x.source ? ' · ' + esc(x.source) : ''}${date ? ' · ' + date : ''}</span>
          <h3>${esc(x.title)}</h3>
          ${x.summary ? `<p>${esc(x.summary)}</p>` : ''}
          <span class="pr-go">${yt ? '여기서 바로 보기' : '원문 보기'}${yt ? '' : OUT}</span>
        </span></a></li>`;
    }

    function draw() {
      tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => {
        const n = k === 'all' ? items.length : items.filter(x => x.type === k).length;
        return `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}<span>${n}</span></button>`;
      }).join('');
      const keys = cur === 'all' ? ['article', 'video', 'docu'] : [cur];
      list.innerHTML = keys.map(k => {
        const [name, desc, soon] = SECTIONS[k];
        const mine = items.filter(x => x.type === k);
        const body = mine.length ? mine.map(card).join('') : [0, 1, 2].map(i => `<li class="pr-slot${i ? ' pr-ghost' : ''}" aria-hidden="${i ? 'true' : 'false'}">
            <span class="pr-thumb pr-thumb-slot">${i ? '' : `<span class="pr-type">${name}</span><span class="pr-ttl">${soon}</span>`}</span>
            ${i ? '' : `<span class="pr-body"><span class="pr-meta">${name}</span><h3>${soon}</h3><p>좋은 자료를 알고 계시면 문의하기로 알려 주세요.</p></span>`}
          </li>`).join('');
        return `<li class="mz-sec"><div class="mz-sec-head"><h3 class="mz-sec-title">${name}<span>${mine.length}</span></h3><p>${desc}</p></div><ul class="pr-grid">${body}</ul></li>`;
      }).join('');
    }
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; cur = b.dataset.k; draw(); });

    // 유튜브는 이 페이지 안에서 재생해요 (쿠키를 덜 쓰는 youtube-nocookie 주소)
    list.addEventListener('click', e => {
      const a = e.target.closest('a[data-yt]'); if (!a || !dlg || !dlg.showModal) return;
      e.preventDefault();
      dlg.querySelector('.pr-frame').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0" title="${esc(a.querySelector('h3').textContent)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      dlg.querySelector('.pr-orig').href = a.href;
      dlg.showModal();
    });
    if (dlg) {
      const stop = () => { dlg.querySelector('.pr-frame').innerHTML = ''; };
      dlg.querySelector('.pr-x').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', stop);
    }
    draw();
  });
})();
