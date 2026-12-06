/* 보도·영상 — 관리자 페이지에서 등록한 자료(Firestore press)만 날짜가 최근인 것부터 보여요.
 *   type('article' | 'video' | 'docu'), title, source, date, url(유튜브면 이 페이지에서 재생), summary, image
 */

(function () {
  const TYPES = { article: '뉴스 기사', video: '뉴스 영상', docu: '다큐멘터리' };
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
    let cur = ['article', 'video', 'docu'].find(k => location.hash === '#' + k) || 'article';
    /* 불러오는 동안에도 탭은 먼저 보여요 (개수는 불러온 뒤에 채워요) */
    const preTabs = () => { tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}</button>`).join(''); };
    preTabs();
    tabs.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; cur = b.dataset.k; history.replaceState(null, '', '#' + cur); preTabs(); };
    window.hwaSkel(list, 3, 'sk-card');
    window.HWA_PRESS = (window.hwaContent ? await window.hwaContent('press') : null) || [];
    /* 테스트용: 주소에 ?sample=1 을 붙이면 가상의 기사를 보여 줘요 (실제 목록에는 저장되지 않아요) */
    if (/[?&]sample=1\b/.test(location.search)) window.HWA_PRESS = [
      { type: 'article', title: '[테스트] 가판대 미리보기용 가상의 기사 제목이에요', source: '예시신문', date: new Date().toISOString().slice(0, 10), url: 'https://example.com/' },
    ].concat(window.HWA_PRESS || []);
    const all = (window.HWA_PRESS || []).filter(x => x && x.title && TYPES[x.type] && safeUrl(x.url))
      .slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    /* 검색: 제목·언론사·요약에서 찾아요 (띄어쓰기로 여러 낱말을 모두 포함) */
    const qEl = document.getElementById('pr-q');
    let q = '', items = all;
    const norm = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
    function filter() {
      const words = norm(q).split(' ').filter(Boolean);
      items = words.length ? all.filter(x => { const h = norm([x.title, x.source, x.summary].join(' ')); return words.every(w => h.includes(w)); }) : all;
    }
    if (qEl && window.hwaL) qEl.placeholder = window.hwaL('제목·언론사 검색', 'Search titles, outlets');
    if (qEl) { let t; qEl.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { q = qEl.value; filter(); start = null; pickY = null; draw(); }, 160); }); }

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

    /* 뉴스 기사: 가판대 선반에 신문이 꽂혀 있어요. 마우스를 올리면 한 부가 쑥 올라와요 */
    function paper(x, i) {
      const date = esc(String(x.date || '').replace(/-/g, '.')), img = safeUrl(x.image);
      return `<a class="ns-paper" data-y="${esc(String(x.date || '').slice(0, 4))}" href="${esc(x.url)}" target="_blank" rel="noopener" style="--i:${i};--r:${((i * 37) % 5 - 2) * .6}deg">
        <span class="ns-sheet">
          <span class="ns-mast">${esc(x.source || '뉴스')}</span>
          <span class="ns-date">${date}</span>
          <span class="ns-head">${esc(x.title)}</span>
          ${img ? `<span class="ns-img"><img src="${esc(img)}" alt="" loading="lazy"></span>` : ''}
          <span class="ns-lines" aria-hidden="true">${'<i></i>'.repeat(14)}</span>
        </span>
      </a>`;
    }
    function blank(i, soon) {
      return `<div class="ns-paper is-blank" style="--i:${i};--r:${((i * 37) % 5 - 2) * .6}deg"${i ? ' aria-hidden="true"' : ''}>
        <span class="ns-sheet">
          <span class="ns-mast">${i ? '' : '화커뮤니티'}</span>
          <span class="ns-date"></span>
          <span class="ns-head">${i ? '' : soon}</span>
          <span class="ns-lines" aria-hidden="true">${'<i></i>'.repeat(14)}</span>
        </span>
      </div>`;
    }
    /* 가판대 한 줄: 새 기사가 오른쪽에 쌓이고, 칸이 넘치면 가장 왼쪽(오래된) 기사부터 흐려져 사라져요.
       양옆 화살표로 옮겨 가며 지난 기사를 볼 수 있어요. */
    const mobile = () => matchMedia('(max-width: 720px)').matches;
    let start = null;          // 보이는 첫 신문의 순서 (null = 가장 최근 쪽 끝)
    const CHEV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    function stand(mine, soon) {
      if (!mine.length && q) return `<p class="ns-none">‘${esc(q)}’에 맞는 기사가 없어요.</p>`;
      const per = mobile() ? 4 : 8;
      const old = mine.slice().reverse();           // 왼쪽이 오래된 기사, 오른쪽이 새 기사
      const papers = old.length ? old.map(paper) : [0, 1, 2, 3, 4, 5, 6, 7].slice(0, per).map(i => blank(i, soon));
      const max = Math.max(0, papers.length - per);
      const s0 = start == null ? max : Math.min(Math.max(0, start), max);
      // 탭 아래 넘기기 막대: 위에는 지금 보고 있는 구간, 아래 왼쪽은 연도, 오른쪽은 화살표
      const years = [...new Set(old.map(x => String(x.date || '').slice(0, 4)).filter(y => /^\d{4}$/.test(y)))];
      const nav = max ? `<div class="ns-ctl">
          <div class="ns-track" aria-hidden="true"><i class="ns-bar"></i></div>
          <div class="ns-ctl-row">
            <div class="ns-years">${years.map(y => `<button type="button" class="ns-year" data-y="${y}">${y}</button>`).join('')}</div>
            <div class="ns-arrows">
              <button type="button" class="ns-nav ns-prev" aria-label="이전 기사">${CHEV('M19 12H5M11 6l-6 6 6 6')}</button>
              <button type="button" class="ns-nav ns-next" aria-label="최근 기사">${CHEV('M5 12h14M13 6l6 6-6 6')}</button>
            </div>
          </div>
        </div>` : '';
      return `<div class="ns-stand${max ? ' has-nav' : ''}" data-max="${max}" data-per="${per}">${nav}
          <div class="ns-view"><div class="ns-row" style="--s:${s0}">${papers.join('')}</div></div>
        </div>
        ${old.length ? '' : '<p class="ns-note" data-en="If you know of a good article, let us know via &lt;a href=&quot;contact.html&quot;&gt;Contact&lt;/a&gt;.">좋은 기사를 알고 계시면 <a href="contact.html">문의하기</a>로 알려 주세요.</p>'}`;
    }
    // 창 밖으로 밀려난 신문은 흐려지고 누를 수 없어요
    function frame(st) {
      const row = st.querySelector('.ns-row'), max = +st.dataset.max, per = +st.dataset.per;
      const s0 = Math.min(Math.max(0, start == null ? max : start), max);
      row.style.setProperty('--s', s0);
      [...row.children].forEach((el, i) => {
        const off = i < s0 || i >= s0 + per;
        el.classList.toggle('is-off', off);
        if (el.tagName === 'A') { el.tabIndex = off ? -1 : 0; off ? el.setAttribute('aria-hidden', 'true') : el.removeAttribute('aria-hidden'); }
      });
      const pv = st.querySelector('.ns-prev'), nx = st.querySelector('.ns-next');
      if (pv) pv.disabled = s0 <= 0; if (nx) nx.disabled = s0 >= max;
      const n = row.children.length, bar = st.querySelector('.ns-bar');
      if (bar) { bar.style.left = (s0 / n * 100) + '%'; bar.style.width = (Math.min(per, n) / n * 100) + '%'; }
      // 연도를 눌렀으면 그 연도, 아니면 지금 보이는 신문 중 가장 많은 연도를 진하게 (같으면 최근 쪽)
      let y = pickY;
      if (!y) { const c = {}; [...row.children].slice(s0, s0 + per).forEach(el => { if (el.dataset.y) c[el.dataset.y] = (c[el.dataset.y] || 0) + 1; }); y = Object.keys(c).sort((a, b) => c[b] - c[a] || b.localeCompare(a))[0]; }
      st.querySelectorAll('.ns-year').forEach(b => { const on = b.dataset.y === y; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    function jump(st, y) {
      const row = st.querySelector('.ns-row'), max = +st.dataset.max, per = +st.dataset.per;
      const idx = [...row.children].map(el => el.dataset.y).indexOf(y); if (idx < 0) return;
      start = Math.min(idx, max); if (start === max) start = null;
      pickY = y;
      frame(st);
    }
    let pickY = null;            // 연도를 눌러 옮겼을 때 그 연도
    function move(st, d) {
      pickY = null;
      const max = +st.dataset.max, per = +st.dataset.per, step = Math.max(1, per - 2);
      const s0 = start == null ? max : start;
      start = Math.min(Math.max(0, s0 + d * step), max);
      if (start === max) start = null;
      frame(st);
    }
    function draw() {
      tabs.innerHTML = Object.entries(TYPES).map(([k, v]) => {
        const n = items.filter(x => x.type === k).length;
        return `<button type="button" role="tab" class="mz-tab${k === cur ? ' on' : ''}" aria-selected="${k === cur}" data-k="${k}">${v}<span>${n}</span></button>`;
      }).join('');
      const keys = [cur];
      list.innerHTML = keys.map(k => {
        const [name, desc, soon] = SECTIONS[k];
        const mine = items.filter(x => x.type === k);
        if (k === 'article') return `<li class="mz-sec">${stand(mine, soon)}</li>`;
        if (!mine.length && q) return `<li class="mz-sec"><p class="ns-none">‘${esc(q)}’에 맞는 자료가 없어요.</p></li>`;
        const body = mine.length ? mine.map(card).join('') : [0, 1, 2].map(i => `<li class="pr-slot${i ? ' pr-ghost' : ''}" aria-hidden="${i ? 'true' : 'false'}">
            <span class="pr-thumb pr-thumb-slot">${i ? '' : `<span class="pr-type">${name}</span><span class="pr-ttl">${soon}</span>`}</span>
            ${i ? '' : `<span class="pr-body"><span class="pr-meta">${name}</span><h3>${soon}</h3><p>좋은 자료를 알고 계시면 문의하기로 알려 주세요.</p></span>`}
          </li>`).join('');
        return `<li class="mz-sec"><ul class="pr-grid">${body}</ul></li>`;
      }).join('');
      list.querySelectorAll('.ns-stand').forEach(frame);
      watch();
    }
    tabs.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; cur = b.dataset.k; start = null; pickY = null; history.replaceState(null, '', '#' + cur); draw(); };
    // 화살표와 밀기(스와이프)로 앞뒤 기사를 넘겨요
    list.addEventListener('click', e => { const yb = e.target.closest('.ns-year'); if (yb) return jump(yb.closest('.ns-stand'), yb.dataset.y); const b = e.target.closest('.ns-nav'); if (!b) return; move(b.closest('.ns-stand'), b.classList.contains('ns-prev') ? -1 : 1); });
    list.addEventListener('keydown', e => { const st = e.target.closest('.ns-stand.has-nav'); if (!st || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); move(st, e.key === 'ArrowLeft' ? -1 : 1); });
    let tx = null;
    list.addEventListener('touchstart', e => { tx = e.target.closest('.ns-stand.has-nav') ? e.touches[0].clientX : null; }, { passive: true });
    list.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) move(e.target.closest('.ns-stand'), dx > 0 ? -1 : 1); });

    // 화면 폭이 바뀌면 선반 한 줄의 신문 수(4 ↔ 2)를 다시 맞춰요
    matchMedia('(max-width: 720px)').addEventListener('change', () => { start = null; if (cur === 'article') draw(); });
    // 뽑아 든 신문은 마우스 위치에 따라 입체적으로 기울고, 빛이 따라와요
    list.addEventListener('pointermove', e => {
      const a = e.target.closest('.ns-paper'); if (!a) return;
      const sh = a.querySelector('.ns-sheet'), b = sh.getBoundingClientRect();
      sh.style.setProperty('--px', (((e.clientX - b.left) / b.width) * 2 - 1).toFixed(3));
      sh.style.setProperty('--py', (((e.clientY - b.top) / b.height) * 2 - 1).toFixed(3));
    });
    list.addEventListener('pointerout', e => {
      const a = e.target.closest('.ns-paper'); if (!a || a.contains(e.relatedTarget)) return;
      const sh = a.querySelector('.ns-sheet'); sh.style.setProperty('--px', 0); sh.style.setProperty('--py', 0);
    });
    // 선반이 화면에 들어올 때 신문이 꽂혀요
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }), { threshold: .2 }) : null;
    function watch() { list.querySelectorAll('.ns-stand:not(.is-in)').forEach(st => io ? io.observe(st) : st.classList.add('is-in')); }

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
