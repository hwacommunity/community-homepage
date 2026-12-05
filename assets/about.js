/* 화커뮤니티 소개: 걸어온 길 미리보기 + 일하는 방식 스크롤 강조 */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  document.addEventListener('DOMContentLoaded', () => {
    // History preview: latest 4 from assets/history.js
    const tl = document.getElementById('ab-tl');
    if (tl) {
      const items = (window.HWA_HISTORY || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);
      tl.innerHTML = items.length
        ? items.map(x => { const [y, m] = String(x.date).split('-'); return `<li class="fade-in"><span>${esc(y)}${m ? '.' + esc(m) : ''}</span><strong>${esc(x.title)}</strong>${x.text ? `<p>${esc(x.text)}</p>` : ''}</li>`; }).join('')
        : `<li class="ab-tl-empty fade-in"><span>준비 중</span><strong>첫 기록을 준비하고 있어요</strong><p>화커뮤니티가 함께 지나온 순간들을 하나씩 남길게요.</p></li>`;
      tl.querySelectorAll('.fade-in').forEach(e => requestAnimationFrame(() => e.classList.add('visible')));
    }
    // Culture: the value nearest the middle of the screen lights up, the card shows its name
    const vals = [...document.querySelectorAll('.ab-val')], name = document.getElementById('ab-card-name');
    if (!vals.length) return;
    let cur = -1;
    const pick = () => {
      const mid = innerHeight * 0.5; let best = 0, bd = Infinity;
      vals.forEach((v, i) => { const r = v.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best === cur) return; cur = best;
      vals.forEach((v, i) => v.classList.toggle('on', i === best));
      if (name) { name.classList.remove('swap'); void name.offsetWidth; name.textContent = vals[best].dataset.name; name.classList.add('swap'); name.parentElement.dataset.i = best; }
    };
    let t = false;
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(() => { pick(); t = false; }); } }, { passive: true });
    pick();
  });
})();
