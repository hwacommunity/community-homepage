/* 언어 설정 (KOR / ENG)
 * - 선택은 브라우저에 저장돼요(hwa-lang). 주소에 ?lang=en 을 붙여도 영어로 열려요.
 * - 영어일 때 화면의 한국어 문구를 assets/i18n-en.js 사전으로 바꿔요.
 *   문장 안에 링크·강조가 섞인 요소는 HTML의 data-en 속성(영어 HTML 전체)을 대신 써요.
 * - 관리자가 올린 공지·글 같은 내용은 번역하지 않고 쓴 그대로 보여요.
 */
(function () {
  var root = document.documentElement;
  var lang = window.hwaLang = root.lang === 'en' ? 'en' : 'ko';
  var D = window.HWA_EN || {};
  var HANGUL = /[가-힣]/;
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  function tr(s) { var k = norm(s); return k && Object.prototype.hasOwnProperty.call(D, k) ? D[k] : null; }
  /* 스크립트에서 쓰는 번역: 여러 줄이면 줄마다 바꿔요 */
  window.hwaT = function (s) {
    if (lang !== 'en' || s == null) return s;
    return String(s).split('\n').map(function (l) { var t = tr(l); return t == null ? l : t; }).join('\n');
  };
  window.hwaL = function (ko, en) { return lang === 'en' ? en : ko; };

  /* ── 언어 선택 메뉴 ── */
  function setupMenu() {
    var btn = document.getElementById('lang-btn'), menu = document.getElementById('lang-menu'), cur = document.getElementById('lang-cur');
    if (!btn || !menu) return;
    cur.textContent = lang === 'en' ? 'ENG' : 'KOR';
    menu.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.lang === lang ? 'true' : 'false'); });
    var open = function (v) { menu.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); };
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(menu.hidden); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('#lang-sel')) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]'); if (!b) return;
      open(false);
      if (b.dataset.lang === lang) return;
      try { localStorage.setItem('hwa-lang', b.dataset.lang); } catch (err) {}
      var u = new URL(location.href); u.searchParams.delete('lang');
      location.replace(u.pathname + u.search + u.hash);
    });
  }

  if (lang !== 'en') { setupMenu(); return; }

  /* ── 영어로 바꾸기 ── */
  var ATTRS = ['alt', 'placeholder', 'aria-label', 'title'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  function text(n) {
    var v = n.nodeValue; if (!HANGUL.test(v)) return;
    var t = tr(v); if (t == null) return;
    n.nodeValue = (t && /^\s/.test(v) ? v.match(/^\s*/)[0] : '') + t + (t && /\s$/.test(v) ? v.match(/\s*$/)[0] : '');
  }
  function elem(e) {
    if (e.hasAttribute('data-en')) { e.innerHTML = e.getAttribute('data-en'); e.removeAttribute('data-en'); }
    for (var i = 0; i < ATTRS.length; i++) {
      var a = e.getAttribute(ATTRS[i]);
      if (a && HANGUL.test(a)) { var t = tr(a); if (t != null) e.setAttribute(ATTRS[i], t); }
    }
  }
  function walk(node) {
    if (node.nodeType === 3) { if (!node.parentNode || !SKIP[node.parentNode.nodeName]) text(node); return; }
    if (node.nodeType !== 1 || node.hasAttribute('data-no-i18n')) return;
    if (SKIP[node.nodeName]) { if (node.nodeName === 'TEXTAREA') elem(node); return; }
    elem(node);
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  function head() {
    var t = tr(document.title); if (t != null) document.title = t;
    document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"]').forEach(function (m) {
      var x = tr(m.getAttribute('content') || ''); if (x != null) m.setAttribute('content', x);
    });
  }
  var _alert = window.alert, _confirm = window.confirm;
  window.alert = function (m) { return _alert.call(window, window.hwaT(m)); };
  window.confirm = function (m) { return _confirm.call(window, window.hwaT(m)); };

  function run() {
    head(); walk(document.body); setupMenu();
    root.classList.remove('i18n-wait');
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'characterData') text(m.target);
        else if (m.type === 'attributes') { if (m.target.nodeType === 1) elem(m.target); }
        else m.addedNodes.forEach(function (n) { if (!(n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-no-i18n]'))) walk(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
})();
