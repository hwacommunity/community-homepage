/* 브랜드 페이지: 왼쪽 목차에서 지금 보고 있는 항목을 표시해요 */
(function () {
  const links = [...document.querySelectorAll('.tb-side a[href^="#"]')]; if (!links.length) return;
  const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const set = id => links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  const onScroll = () => {
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s;
    set(cur.id);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
