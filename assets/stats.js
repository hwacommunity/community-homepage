/* 숫자로 보는 화커뮤니티 — 구성원 페이지 아래에 나오는 통계예요.
 * 실제 집계한 숫자만 넣어 주세요. 값이 하나도 없으면 이 영역은 화면에 나오지 않아요.
 *   asOf:    기준 날짜 (예: '2026.11.30')
 *   source:  집계 방법 한 줄 (예: '모임 출석부와 참여자 설문 기준')
 *   tiles:   큰 숫자 카드. value는 숫자, unit은 '명' '회' '%' 같은 단위, note는 짧은 설명(선택)
 *   charts:  비율 막대. items의 value는 사람 수나 횟수 같은 실제 숫자 (퍼센트는 자동으로 계산돼요)
 */
window.HWA_STATS = {
  // ※ 지금 숫자는 화면 확인용 예시예요. 실제 집계 숫자로 바꾸면 아래 source 문구도 함께 바꿔 주세요.
  asOf: '',
  source: '지금 보이는 숫자는 예시예요. 실제 집계한 숫자로 곧 바꿀게요.',
  tiles: [
    { label: '함께한 사람', value: 128, unit: '명', note: '한 번이라도 모임에 참여한 사람' },
    { label: '열린 모임', value: 46, unit: '회' },
    { label: '다시 찾아온 비율', value: 62, unit: '%', note: '두 번 이상 참여한 사람' },
    { label: '함께한 시간', value: 3, unit: '년' },
  ],
  charts: [
    { title: '나이대', unit: '명', items: [ { label: '19~24세', value: 38 }, { label: '25~29세', value: 52 }, { label: '30~34세', value: 27 }, { label: '35~39세', value: 11 } ] },
    { title: '처음 알게 된 경로', unit: '명', items: [ { label: '인스타그램', value: 47 }, { label: '청년센터 안내', value: 35 }, { label: '지인 소개', value: 29 }, { label: '검색', value: 17 } ] },
  ],
};

(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n).toLocaleString('ko-KR', { maximumFractionDigits: 1 });
  document.addEventListener('DOMContentLoaded', () => {
    const sec = document.getElementById('mb-stats'); if (!sec) return;
    const d = window.HWA_STATS || {};
    const tiles = (d.tiles || []).filter(t => t && t.label && isFinite(t.value));
    const charts = (d.charts || []).map(c => ({ ...c, items: (c.items || []).filter(i => i && i.label && isFinite(i.value) && i.value >= 0) }))
      .filter(c => c.title && c.items.length && c.items.some(i => i.value > 0));
    if (!tiles.length && !charts.length) return;

    sec.querySelector('.ms-tiles').innerHTML = tiles.map(t => `<li class="ms-tile">
        <span class="ms-lbl">${esc(t.label)}</span>
        <strong class="ms-num"><span data-to="${Number(t.value)}">${num(t.value)}</span><em>${esc(t.unit || '')}</em></strong>
        ${t.note ? `<span class="ms-note">${esc(t.note)}</span>` : ''}</li>`).join('');
    sec.querySelector('.ms-charts').innerHTML = charts.map(c => {
      const total = c.items.reduce((a, i) => a + Number(i.value), 0), max = Math.max(...c.items.map(i => Number(i.value)));
      const rows = c.items.slice().sort((a, b) => b.value - a.value).map(i => {
        const pct = total ? i.value / total * 100 : 0;
        return `<li class="ms-row" title="${esc(i.label)}: ${num(i.value)}${esc(c.unit || '')} (${num(pct)}%)">
          <span class="ms-rl">${esc(i.label)}</span>
          <span class="ms-bar"><i style="--w:${max ? i.value / max * 100 : 0}%"></i></span>
          <span class="ms-rv"><b>${num(Math.round(pct))}%</b> ${num(i.value)}${esc(c.unit || '')}</span></li>`;
      }).join('');
      return `<figure class="ms-chart"><figcaption>${esc(c.title)}<span>총 ${num(total)}${esc(c.unit || '')}</span></figcaption><ul>${rows}</ul></figure>`;
    }).join('');
    const meta = [d.asOf && `${esc(d.asOf)} 기준`, d.source && esc(d.source)].filter(Boolean).join(' · ');
    sec.querySelector('.ms-meta').textContent = '';
    if (meta) sec.querySelector('.ms-meta').innerHTML = meta;
    sec.hidden = false;

    // 화면에 들어오면 숫자가 0부터 올라가고 막대가 자라요 (움직임 줄이기 설정이면 바로 보여요)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = () => {
      sec.classList.add('ms-on'); if (reduce) return;
      sec.querySelectorAll('[data-to]').forEach(el => {
        const to = Number(el.dataset.to), dec = String(to).includes('.') ? 1 : 0, t0 = performance.now(), dur = 1400;
        const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          el.textContent = (to * e).toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
          if (p < 1) requestAnimationFrame(step); else el.textContent = num(to); };
        requestAnimationFrame(step);
      });
    };
    if (reduce || !('IntersectionObserver' in window)) return run();
    sec.classList.add('ms-anim');
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.25 });
    io.observe(sec);
  });
})();
