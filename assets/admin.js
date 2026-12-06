/* 화커뮤니티 관리자 페이지
 * 관리자: Firebase 콘솔의 Firestore에 admins/{내 UID} 문서가 있는 회원이에요.
 * 데이터 읽기·쓰기는 assets/hwa-auth.js 의 HWA.admin 을 써요.
 */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const fmt = ms => { if (!ms) return ''; const d = new Date(ms); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };

  /* 콘텐츠 종류별 입력 칸 */
  const AREAS = () => window.HWA_AREAS || ['마음건강', '관계·소통', '일상 회복', '동료 지원'];
  const SCHEMA = {
    notices: { label: '공지사항', page: 'notice.html', sort: 'date', fields: [
      ['badge', '분류', 'select', ['안내', 'NEW', '이벤트']], ['title', '제목', 'text', 1], ['date', '날짜', 'date', 1], ['body', '내용', 'textarea', 1]],
      defaults: () => (window.HWA_NOTICES_DEFAULT || []).map(n => ({ badge: n.badge, title: n.title, date: String(n.date).replace(/\./g, '-'), body: n.body })) },
    events: { label: '일정', page: 'schedule.html', sort: 'date', fields: [
      ['date', '날짜', 'date', 1], ['time', '시작 시각 (예: 14:00)', 'text'], ['kind', '종류', 'select', ['웨비나', '소모임', '스터디', '기타']], ['title', '일정 이름', 'text', 1],
      ['place', '장소·방식 (예: Zoom, 안산시)', 'text'], ['url', '신청·안내 주소 (예: webinar.html)', 'text']],
      defaults: () => window.HWA_EVENTS || [] },
    webinars: { label: '웨비나', page: 'webinar.html', sort: 'date', fields: [
      ['title', '강의 이름', 'text', 1], ['sub', '한 줄 소개', 'text'], ['date', '날짜', 'date', 1], ['time', '시작 시각 (예: 14:00)', 'text'],
      ['duration', '진행 시간(분)', 'number'], ['place', '진행 방식', 'text', 0, 'Zoom · 무료'], ['speaker', '발표자 (예: 이한빈 대표)', 'text'], ['closed', '신청 마감', 'check']],
      defaults: () => window.HWA_WEBINARS || [] },
    courses: { label: '스터디', page: 'webinar.html#study', sort: 'title', fields: [
      ['area', '영역', 'select', AREAS], ['title', '과정 이름', 'text', 1], ['summary', '소개', 'textarea'], ['who', '대상', 'text'], ['when', '일정', 'text'], ['where', '방식·장소', 'text'],
      ['status', '상태', 'select', [['open', '모집 중'], ['soon', '예정'], ['closed', '마감']]], ['url', '신청 주소 (https://…)', 'text'], ['video', '유튜브 주소 (선택)', 'text'], ['thumb', '썸네일 이미지 주소 (선택)', 'text']],
      defaults: () => window.HWA_COURSES || [] },
    magazine: { label: '매거진', page: 'magazine.html', sort: 'date', fields: [
      ['type', '종류', 'select', [['magazine', '화매거진'], ['news', '정신건강 소식']]], ['title', '제목', 'text', 1], ['summary', '소개', 'textarea'], ['date', '날짜', 'date', 1],
      ['source', '호수 또는 출처 (예: Vol.1, 보건복지부)', 'text'], ['url', '원문·PDF 주소', 'text'], ['cover', '표지 이미지 주소 (선택)', 'text']],
      defaults: () => window.HWA_MAGAZINE || [] },
    press: { label: '보도·영상', page: 'press.html', sort: 'date', fields: [
      ['type', '종류', 'select', [['article', '뉴스 기사'], ['video', '뉴스 영상'], ['docu', '다큐멘터리']]], ['title', '제목 (원문 그대로)', 'text', 1], ['source', '언론사·방송사', 'text', 1],
      ['date', '보도 날짜', 'date', 1], ['url', '원문 주소', 'text', 1], ['summary', '함께 보면 좋은 이유 (선택)', 'textarea'], ['image', '대표 이미지 주소 (사용 권한이 있는 것만)', 'text']],
      defaults: () => window.HWA_PRESS || [] },
  };
  const TABS = [['notices'], ['events'], ['webinars'], ['courses'], ['magazine'], ['press'], ['inbox', '접수함'], ['posts', '커뮤니티 글']];

  let H, tab = 'notices', meta = {}, cache = {};
  const app = () => document.getElementById('ad-app');
  const toast = msg => { const t = document.getElementById('ad-toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200); };
  const fail = e => { console.error(e); toast(e && e.code === 'permission-denied' ? '권한이 없어요. 보안 규칙이 게시됐는지 확인해 주세요.' : '저장하지 못했어요. 잠시 후 다시 해 주세요.'); };

  /* ── 문 앞: 로그인·권한 확인 ── */
  async function gate() {
    const box = app();
    if (!H.user) {
      box.innerHTML = `<div class="ad-gate"><h1 class="section-title">관리자 페이지</h1><p>관리자 계정으로 로그인해 주세요.</p><button class="ad-btn" type="button" id="ad-login">로그인</button></div>`;
      document.getElementById('ad-login').onclick = () => window.hwaOpenAuth && window.hwaOpenAuth('login');
      return;
    }
    box.innerHTML = '<p class="ad-loading">권한을 확인하고 있어요…</p>';
    if (!(await H.isAdmin())) {
      box.innerHTML = `<div class="ad-gate"><h1 class="section-title">관리자 권한이 없어요</h1>
        <p><b>${esc(H.user.nickname)}</b> 계정에는 아직 관리자 권한이 없어요. 대표 관리자가 아래 순서로 권한을 줄 수 있어요.</p>
        <ol class="ad-steps"><li>Firebase 콘솔 → Firestore Database → 데이터</li><li><b>admins</b> 컬렉션에 문서를 하나 만들고, 문서 ID에 아래 UID를 넣어요 (필드는 아무거나, 예: name)</li><li>이 페이지를 새로 고쳐요</li></ol>
        <div class="ad-uid"><code id="ad-uid">${esc(H.user.uid)}</code><button class="ad-btn ghost" type="button" id="ad-uid-copy">UID 복사</button></div></div>`;
      document.getElementById('ad-uid-copy').onclick = () => navigator.clipboard && navigator.clipboard.writeText(H.user.uid).then(() => toast('복사했어요'));
      return;
    }
    try { meta = await H.admin.meta(); } catch (e) { meta = {}; }
    shell();
  }

  /* ── 뼈대: 왼쪽 메뉴 + 오른쪽 내용 ── */
  function shell() {
    const nav = TABS.map(([k, l]) => `<li><a href="#${k}" data-tab="${k}">${esc(l || SCHEMA[k].label)}${k === 'inbox' ? ' <span class="ad-count" id="ad-new"></span>' : ''}</a></li>`);
    app().innerHTML = `<div class="tb-wrap ad-wrap">
      <aside class="tb-side" aria-label="관리 메뉴">
        <p class="tb-side-h">콘텐츠</p><ul>${nav.slice(0, 6).join('')}</ul>
        <p class="tb-side-h">접수 · 커뮤니티</p><ul>${nav.slice(6).join('')}</ul>
      </aside>
      <div class="tb-body"><div id="ad-panel"></div></div></div>
      ${H.mode !== 'firebase' ? '<p class="ad-demo">체험 모드예요. Firebase에 연결되지 않아 이 브라우저에만 저장돼요.</p>' : ''}`;
    app().querySelectorAll('[data-tab]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.tab); });
    const h = location.hash.slice(1); go(TABS.some(t => t[0] === h) ? h : tab);
    H.admin.inquiries().then(list => { const n = list.filter(x => x.status !== 'done').length; const el = document.getElementById('ad-new'); if (el) el.textContent = n || ''; }).catch(() => {});
  }
  function go(k) {
    tab = k; history.replaceState(null, '', '#' + k);
    app().querySelectorAll('[data-tab]').forEach(a => a.classList.toggle('on', a.dataset.tab === k));
    if (SCHEMA[k]) content(k); else if (k === 'inbox') inbox(); else posts();
  }
  const panel = () => document.getElementById('ad-panel');

  /* ── 콘텐츠 목록 ── */
  async function content(k) {
    const S = SCHEMA[k];
    panel().innerHTML = `<div class="ad-head"><h1 class="section-title">${esc(S.label)}</h1><a class="ad-link" href="${S.page}" target="_blank" rel="noopener">사이트에서 보기 ↗</a></div><p class="ad-loading">불러오는 중…</p>`;
    if (!meta[k]) {
      const def = S.defaults();
      panel().querySelector('.ad-loading').outerHTML = `<div class="ad-start"><b>아직 관리를 시작하지 않았어요</b>
        <p>지금 사이트에는 파일에 적힌 기본 내용 ${def.length}개가 보여요. 관리를 시작하면 이 내용을 그대로 가져와서, 여기서 쓰고 고치고 지울 수 있어요.</p>
        <button class="ad-btn" type="button" id="ad-start">관리 시작하기</button></div>`;
      document.getElementById('ad-start').onclick = async function () {
        this.disabled = true;
        try { await H.admin.importMany(k, def); meta[k] = true; toast('관리를 시작했어요'); content(k); } catch (e) { fail(e); this.disabled = false; }
      };
      return;
    }
    let items;
    try { items = await H.admin.list(k); } catch (e) { fail(e); return; }
    cache[k] = items;
    const by = S.sort;
    items.sort((a, b) => by === 'date' ? String(b.date || '').localeCompare(String(a.date || '')) : String(a[by] || '').localeCompare(String(b[by] || '')));
    const sub = x => [x.date, x.badge || x.kind || x.type || x.area || '', x.speaker || x.source || x.place || ''].filter(Boolean).map(esc).join(' · ');
    panel().querySelector('.ad-loading').outerHTML = `<div class="ad-bar"><span>${items.length}개</span><button class="ad-btn" type="button" id="ad-new-item">새로 만들기</button></div>
      ${items.length ? `<ul class="ad-list">${items.map(x => `<li><div><b>${esc(x.title)}</b><small>${sub(x)}</small></div>
        <span class="ad-acts"><button type="button" class="ad-btn ghost sm" data-edit="${esc(x.id)}">고치기</button><button type="button" class="ad-btn ghost sm danger" data-del="${esc(x.id)}">지우기</button></span></li>`).join('')}</ul>`
        : '<p class="ad-empty">아직 없어요. 새로 만들어 보세요.</p>'}`;
    document.getElementById('ad-new-item').onclick = () => form(k, null);
    panel().querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(k, items.find(x => x.id === b.dataset.edit)));
    panel().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const x = items.find(x => x.id === b.dataset.del);
      if (!confirm(`'${x.title}'을(를) 지울까요? 사이트에서도 바로 사라져요.`)) return;
      try { await H.admin.remove(k, x.id); toast('지웠어요'); content(k); } catch (e) { fail(e); }
    });
  }

  /* ── 쓰기·고치기 창 ── */
  function form(k, item) {
    const S = SCHEMA[k], dlg = document.getElementById('ad-dlg');
    const opts = o => (typeof o === 'function' ? o() : o).map(v => Array.isArray(v) ? v : [v, v]);
    const field = f => {
      const [name, label, type] = f, sel = type === 'select', req = sel ? 0 : f[3], def = f[4];
      const v = item ? item[name] : (sel ? undefined : def), id = 'ad-f-' + name, r = req ? ' required' : '';
      if (type === 'textarea') return `<label class="ad-f" for="${id}"><span>${esc(label)}</span><textarea id="${id}" name="${name}" rows="${name === 'body' ? 10 : 4}"${r}>${esc(v)}</textarea></label>`;
      if (sel) return `<label class="ad-f" for="${id}"><span>${esc(label)}</span><select id="${id}" name="${name}">${opts(f[3]).map(([val, t]) => `<option value="${esc(val)}"${String(v) === String(val) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
      if (type === 'check') return `<label class="ad-f ad-check"><input type="checkbox" name="${name}"${v ? ' checked' : ''}><span>${esc(label)}</span></label>`;
      return `<label class="ad-f" for="${id}"><span>${esc(label)}</span><input id="${id}" name="${name}" type="${type === 'number' ? 'number' : type === 'date' ? 'date' : 'text'}" value="${esc(v)}"${r}></label>`;
    };
    dlg.innerHTML = `<form method="dialog" class="ad-form"><h2>${esc(S.label)} ${item ? '고치기' : '새로 만들기'}</h2>${S.fields.map(field).join('')}
      <div class="ad-form-btns"><button type="button" class="ad-btn ghost" value="cancel" id="ad-cancel">취소</button><button class="ad-btn" type="submit">저장</button></div></form>`;
    dlg.querySelector('#ad-cancel').onclick = () => dlg.close();
    dlg.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target, data = {};
      S.fields.forEach(([name, , type]) => {
        const el = f.elements[name];
        if (type === 'check') data[name] = el.checked;
        else if (type === 'number') { if (el.value !== '') data[name] = Number(el.value); }
        else { const v = el.value.trim(); if (v) data[name] = v; }
      });
      const btn = f.querySelector('[type=submit]'); btn.disabled = true;
      try { await H.admin.save(k, item && item.id, data); dlg.close(); toast('저장했어요. 사이트에 바로 반영돼요'); content(k); }
      catch (err) { fail(err); btn.disabled = false; }
    };
    dlg.showModal();
  }

  /* ── 접수함 ── */
  async function inbox() {
    panel().innerHTML = '<div class="ad-head"><h1 class="section-title">접수함</h1></div><p class="ad-loading">불러오는 중…</p>';
    let list;
    try { list = await H.admin.inquiries(); } catch (e) { fail(e); return; }
    let f = 'all', st = 'new';
    const draw = () => {
      const show = list.filter(x => (f === 'all' || x.type === f) && (st === 'all' || (st === 'new' ? x.status !== 'done' : x.status === 'done')));
      const chip = (v, t, cur, key) => `<button type="button" class="ad-chip${cur === v ? ' on' : ''}" data-${key}="${v}">${t}</button>`;
      panel().innerHTML = `<div class="ad-head"><h1 class="section-title">접수함</h1></div>
        <p class="ad-note">문의 페이지, 소모임 참가 신청, 웨비나 신청으로 들어온 내용이에요. 개인정보처리방침에 따라 처리가 끝나면 1년 안에 지워 주세요.</p>
        <div class="ad-chips">${chip('all', '전체', f, 'f')}${chip('문의', '문의', f, 'f')}${chip('소모임', '소모임', f, 'f')}${chip('웨비나', '웨비나', f, 'f')}<span class="ad-sep"></span>${chip('new', '새 접수', st, 's')}${chip('done', '처리 완료', st, 's')}${chip('all', '모두', st, 's')}</div>
        ${show.length ? `<ul class="ad-inq">${show.map(x => `<li class="${x.status === 'done' ? 'done' : ''}">
          <div class="ad-inq-top"><span class="ad-tag">${esc(x.type)}</span>${x.target ? `<b>${esc(x.target)}</b>` : ''}<small>${fmt(x.createdAt)}</small></div>
          <dl><dt>이름</dt><dd>${esc(x.name)}</dd>${x.contact ? `<dt>연락처</dt><dd>${esc(x.contact)}</dd>` : ''}${x.email ? `<dt>이메일</dt><dd>${esc(x.email)}</dd>` : ''}</dl>
          ${x.message ? `<p>${esc(x.message).replace(/\n/g, '<br>')}</p>` : ''}
          <div class="ad-acts"><button type="button" class="ad-btn ghost sm" data-done="${esc(x.id)}">${x.status === 'done' ? '새 접수로 되돌리기' : '처리 완료'}</button><button type="button" class="ad-btn ghost sm danger" data-del="${esc(x.id)}">지우기</button></div></li>`).join('')}</ul>`
          : '<p class="ad-empty">해당하는 접수가 없어요.</p>'}`;
      panel().querySelectorAll('[data-f]').forEach(b => b.onclick = () => { f = b.dataset.f; draw(); });
      panel().querySelectorAll('[data-s]').forEach(b => b.onclick = () => { st = b.dataset.s; draw(); });
      panel().querySelectorAll('[data-done]').forEach(b => b.onclick = async () => {
        const x = list.find(x => x.id === b.dataset.done), next = x.status === 'done' ? 'new' : 'done';
        try { await H.admin.setInquiryStatus(x.id, next); x.status = next; draw(); const n = list.filter(x => x.status !== 'done').length; document.getElementById('ad-new').textContent = n || ''; } catch (e) { fail(e); }
      });
      panel().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        if (!confirm('이 접수를 지울까요? 되돌릴 수 없어요.')) return;
        try { await H.admin.deleteInquiry(b.dataset.del); list = list.filter(x => x.id !== b.dataset.del); draw(); toast('지웠어요'); } catch (e) { fail(e); }
      });
    };
    draw();
  }

  /* ── 커뮤니티 글 관리 ── */
  async function posts() {
    panel().innerHTML = '<div class="ad-head"><h1 class="section-title">커뮤니티 글</h1><a class="ad-link" href="community.html" target="_blank" rel="noopener">커뮤니티 보기 ↗</a></div><p class="ad-loading">불러오는 중…</p>';
    let list;
    try { list = await H.listPosts(); } catch (e) { fail(e); return; }
    panel().querySelector('.ad-loading').outerHTML = `<p class="ad-note">최근 글 100개예요. 지운 글과 댓글은 되돌릴 수 없어요.</p>
      ${list.length ? `<ul class="ad-posts">${list.map(p => `<li data-id="${esc(p.id)}"><div class="ad-inq-top"><span class="ad-tag">${esc(p.category)}</span><b>${esc(p.title || '(제목 없음)')}</b><small>${esc(p.nickname)} · ${fmt(p.createdAt)}</small></div>
        <p>${esc(p.body).slice(0, 400).replace(/\n/g, '<br>')}</p>
        <div class="ad-acts"><button type="button" class="ad-btn ghost sm" data-cm="${esc(p.id)}">댓글 ${p.commentCount || 0}개 보기</button><button type="button" class="ad-btn ghost sm danger" data-delp="${esc(p.id)}">글 지우기</button></div><ul class="ad-cms"></ul></li>`).join('')}</ul>` : '<p class="ad-empty">아직 글이 없어요.</p>'}`;
    panel().querySelectorAll('[data-delp]').forEach(b => b.onclick = async () => {
      if (!confirm('이 글과 달린 댓글을 모두 지울까요?')) return;
      try { await H.admin.deletePost(b.dataset.delp); b.closest('li').remove(); toast('지웠어요'); } catch (e) { fail(e); }
    });
    panel().querySelectorAll('[data-cm]').forEach(b => b.onclick = async () => {
      const id = b.dataset.cm, ul = b.closest('li').querySelector('.ad-cms');
      let cs; try { cs = await H.listComments(id); } catch (e) { fail(e); return; }
      ul.innerHTML = cs.length ? cs.map(c => `<li><span><b>${esc(c.nickname)}</b> ${esc(c.body)}</span><button type="button" class="ad-btn ghost sm danger" data-delc="${esc(c.id)}">지우기</button></li>`).join('') : '<li class="ad-empty">댓글이 없어요.</li>';
      ul.querySelectorAll('[data-delc]').forEach(x => x.onclick = async () => {
        if (!confirm('이 댓글을 지울까요?')) return;
        try { await H.admin.deleteComment(id, x.dataset.delc); x.closest('li').remove(); toast('지웠어요'); } catch (e) { fail(e); }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!app()) return;
    if (!window.HWA) { app().innerHTML = '<p class="ad-loading">연결하지 못했어요. 새로 고쳐 주세요.</p>'; return; }
    H = await window.HWA.ready;
    let last;
    document.addEventListener('hwa:auth', ev => { const u = ev.detail && ev.detail.uid; if (u !== last) { last = u; gate(); } });
    last = H.user && H.user.uid; gate();
  });
})();
