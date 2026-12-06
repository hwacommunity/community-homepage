/* 숫자로 보는 화커뮤니티 — 소개 페이지 아래에 나오는 통계예요.
 * 관리자 페이지의 '숫자로 보는 화커뮤니티'에서 넣은 값(Firestore meta/stats)만 보여요.
 * 값이 하나도 없으면 이 영역은 화면에 나오지 않아요.
 *   asOf, source, tiles: [{label, value, unit, note}], charts: [{title, unit, items: [{label, value}]}]
 */

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n).toLocaleString('ko-KR', { maximumFractionDigits: 1 });
  // 숫자 한 자리마다 0~9가 세로로 굴러가는 칸을 만들어요 (토스처럼 숫자가 돌아가며 멈춰요)
  const odo = str => [...str].map((ch, i, all) => /\d/.test(ch)
    ? `<span class="od" aria-hidden="true" style="--d:${ch};--i:${all.length - 1 - i}"><span class="od-col">${'01234567890123456789'.split('').map(x => `<span>${x}</span>`).join('')}</span><span class="od-sz">${ch}</span></span>`
    : `<span class="od-sep" aria-hidden="true">${ch}</span>`).join('');
  document.addEventListener('DOMContentLoaded', async () => {
    const sec = document.getElementById('mb-stats'); if (!sec) return;
    const tl = sec.querySelector('.ms-tiles');
    window.hwaSkel(tl, 4, 'sk-tile'); sec.hidden = false;
    const d = (window.hwaStats ? await window.hwaStats() : null) || {};
    tl.innerHTML = ''; sec.hidden = true;
    const tiles = (d.tiles || []).filter(t => t && t.label && isFinite(t.value));
    const charts = (d.charts || []).map(c => ({ ...c, items: (c.items || []).filter(i => i && i.label && isFinite(i.value) && i.value >= 0) }))
      .filter(c => c.title && c.items.length && c.items.some(i => i.value > 0));
    if (!tiles.length && !charts.length) return;

    sec.querySelector('.ms-tiles').innerHTML = tiles.map(t => `<li class="ms-tile">
        <span class="ms-lbl">${esc(t.label)}</span>
        <strong class="ms-num" aria-label="${esc(num(t.value) + (t.unit || ''))}">${odo(num(t.value))}<em aria-hidden="true">${esc(t.unit || '')}</em></strong>
        ${t.note ? `<span class="ms-note">${esc(t.note)}</span>` : ''}</li>`).join('');
    sec.querySelector('.ms-charts').innerHTML = charts.map(c => {
      const total = c.items.reduce((a, i) => a + Number(i.value), 0), max = Math.max(...c.items.map(i => Number(i.value)));
      const rows = c.items.slice().sort((a, b) => b.value - a.value).map(i => {
        const pct = total ? i.value / total * 100 : 0;
        return `<li class="ms-row" title="${esc(i.label)}: ${num(i.value)}${esc(c.unit || '')} (${num(pct)}%)">
          <span class="ms-rl">${esc(i.label)}</span>
          <span class="ms-bar"><i style="--w:${max ? i.value / max * 100 : 0}%"></i></span>
          <span class="ms-rv"><b data-to="${Math.round(pct)}">${num(Math.round(pct))}</b><b>%</b> ${num(i.value)}${esc(c.unit || '')}</span></li>`;
      }).join('');
      return `<figure class="ms-chart"><figcaption>${esc(c.title)}<span>${window.hwaLang === 'en' ? 'Total' : '총'} ${num(total)}${esc(c.unit || '')}</span></figcaption><ul>${rows}</ul></figure>`;
    }).join('');
    const meta = [d.asOf && (window.hwaLang === 'en' ? `As of ${esc(d.asOf)}` : `${esc(d.asOf)} 기준`), d.source && esc(d.source)].filter(Boolean).join(' · ');
    sec.querySelector('.ms-meta').textContent = '';
    if (meta) sec.querySelector('.ms-meta').innerHTML = meta;
    sec.hidden = false;

    // 숫자 카드와 그래프가 각각 화면에 들어올 때 움직여요 (움직임 줄이기 설정이면 바로 보여요)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = el => {
      const to = Number(el.dataset.to), t0 = performance.now(), dur = 1300, delay = Number(el.dataset.delay || 0);
      const step = now => { const p = Math.max(0, Math.min(1, (now - t0 - delay) / dur)), e = 1 - Math.pow(1 - p, 3);
        el.textContent = num(Math.round(to * e)); if (p < 1) requestAnimationFrame(step); };
      el.textContent = '0'; requestAnimationFrame(step);
    };
    const parts = [...sec.querySelectorAll('.ms-tile, .ms-chart')];
    if (reduce || !('IntersectionObserver' in window)) { parts.forEach(el => el.classList.add('ms-on')); return; }
    sec.classList.add('ms-anim');
    sec.querySelectorAll('.ms-tile').forEach((el, i) => el.style.setProperty('--k', i));
    sec.querySelectorAll('.ms-chart').forEach(ch => ch.querySelectorAll('.ms-row').forEach((r, j) => {
      r.style.setProperty('--r', j); const b = r.querySelector('[data-to]'); if (b) b.dataset.delay = 250 + j * 120;
    }));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      e.target.classList.add('ms-on'); e.target.querySelectorAll('[data-to]').forEach(count);
    }), { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
    parts.forEach(el => io.observe(el));
  });
})();
