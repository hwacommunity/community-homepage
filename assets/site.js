/* 관리자 페이지에서 관리하는 콘텐츠 불러오기
   관리자가 '관리 시작'한 항목만 Firebase에서 읽고, 아니면 null (각 파일에 적힌 기본 내용을 써요) */
window.hwaContent = function (name) {
  return new Promise(function (res) {
    var H = window.HWA; if (!H || !H.ready) return res(null);
    var t = setTimeout(function () { res(null); }, 3000);
    H.ready.then(function (h) { return h.loadContent ? h.loadContent(name) : null; })
      .then(function (r) { clearTimeout(t); res(Array.isArray(r) ? r : null); })
      .catch(function () { clearTimeout(t); res(null); });
  });
};
/* 문의·신청 보내기 (관리자 페이지 접수함으로 가요) */
window.hwaSubmit = function (data) {
  var H = window.HWA; if (!H || !H.ready) return Promise.reject(new Error('not-ready'));
  return H.ready.then(function (h) { return h.submitInquiry(data); });
};

/* 소셜 채널 주소: 주소를 넣으면 푸터에 그 버튼이 나타나요 (비워 두면 숨겨요) */
var HWA_SNS = {
  youtube: 'https://www.youtube.com/@화커뮤니티',
  discord: 'https://discord.gg/PDA45PzjB4'
};
/* 단체 정보: 비영리단체 등록을 마치면 채워 주세요. 비워 둔 칸은 푸터에서 숨겨요 */
var HWA_ORG = {
  name: '화커뮤니티',   // 등록증의 정식 명칭 (예: 비영리민간단체 화커뮤니티)
  ceo: '이한빈',        // 대표자
  regNo: '',            // 고유번호 (법인이면 법인등록번호)
  address: '',          // 소재지
  phone: ''             // 전화번호 (넣지 않으려면 비워 두세요)
};
document.addEventListener('DOMContentLoaded', function () {
  var label = { name: '', ceo: '대표 ', regNo: '고유번호 ', address: '주소 ', phone: '전화 ' };
  document.querySelectorAll('.ft-org [data-org]').forEach(function (el) {
    var k = el.getAttribute('data-org'), v = HWA_ORG[k];
    if (v) { el.textContent = label[k] + v; el.hidden = false; } else { el.hidden = true; }
  });
});
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.ft-social [data-sns]').forEach(function (li) {
    var url = HWA_SNS[li.getAttribute('data-sns')];
    if (url) { li.querySelector('a').href = url; li.hidden = false; }
  });
});

/* 화커뮤니티 — shared page script */
document.addEventListener('DOMContentLoaded', function () {

  /* ── 공지 데이터 ── */
  let noticeData = [
    { badge:'NEW', bc:'badge-new', title:"4월 웨비나 '혼자여도 괜찮아' 신청 시작 안내", date:'2026.03.28', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n4월 웨비나 '혼자여도 괜찮아 — 고립을 있는 그대로 받아들이기' 신청이 시작되었습니다.\n\n📅 일시: 2026년 4월 5일 (일) 오후 2시\n💻 방식: Zoom 온라인\n🎤 발표: 홍창교 부대표 (임상심리사 2급)\n👥 대상: 누구나 (무료)\n\n고립감과 외로움을 느끼는 청년이라면 누구든 환영합니다.` },
    { badge:'이벤트', bc:'badge-event', title:'봄맞이 오프라인 소모임 참가자 모집 (~4/10)', date:'2026.03.20', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n따뜻한 봄을 맞아 소규모 오프라인 모임을 진행합니다!\n\n📅 일시: 2026년 4월 12일 (일) 오후 2시\n📍 장소: 안산시 (신청 후 상세 안내)\n👥 인원: 최대 10명 (선착순)\n💰 비용: 무료 (음료 및 다과 제공)\n\n신청 마감은 4월 10일까지입니다.` },
    { badge:'안내', bc:'badge-info', title:"3월 웨비나 '나를 이해하는 시간' 다시보기 공개", date:'2026.03.15', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n지난 3월 8일 진행된 웨비나 다시보기 영상이 공개되었습니다.\n\n인스타그램(@withyou_hwa)을 통해 링크를 공유드릴 예정입니다.` },
    { badge:'안내', bc:'badge-info', title:'화커뮤니티 2026 상반기 활동 계획 안내', date:'2026.03.01', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n2026년 상반기 활동 계획을 안내드립니다.\n\n📌 웨비나: 매월 1~2회 온라인 진행\n📌 오프라인 모임: 격월 1회 안산시 내 진행\n📌 신규 멤버 모집: 상시 진행\n📌 심리지원 콘텐츠: 인스타그램 정기 업로드` },
    { badge:'이벤트', bc:'badge-event', title:'신규 멤버 환영회 후기 및 사진 공유', date:'2026.02.20', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n지난 2월 15일 신규 멤버 환영회가 성황리에 마무리되었습니다!\n\n총 8명의 새로운 멤버분들이 함께해 주셨습니다. 사진은 인스타그램(@withyou_hwa)에서 확인하세요.` },
    { badge:'안내', bc:'badge-info', title:'2월 오프라인 모임 장소 변경 안내', date:'2026.02.10', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n2월 오프라인 모임 장소가 변경되었음을 안내드립니다.\n\n신청하신 분들께는 개별적으로 새로운 장소를 안내드릴 예정입니다.\n\n문의: hwacommunity@gmail.com` },
    { badge:'이벤트', bc:'badge-event', title:'설 연휴 특별 온라인 채팅방 운영 안내', date:'2026.01.25', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n설 연휴 기간 특별 온라인 채팅방을 운영합니다.\n\n📅 운영 기간: 2026년 1월 28일 ~ 1월 30일\n💬 방식: 오픈 카카오톡 채팅방\n\n링크는 인스타그램을 통해 공유드립니다.` },
    { badge:'안내', bc:'badge-info', title:'화커뮤니티 2025 연간 활동 결과 보고', date:'2025.12.31', body:`안녕하세요, 화커뮤니티입니다. 🌿\n\n📊 2025년 주요 활동 결과\n- 웨비나 총 12회 / 참여자 누적 340명\n- 오프라인 모임 6회 / 참여자 누적 89명\n- 신규 멤버 가입 총 52명\n\n2026년에도 함께해 주세요!` }
  ];
  window.HWA_NOTICES_DEFAULT = noticeData; // 관리자 페이지의 '관리 시작'에서 가져가요
  let noticeState = noticeData.map(() => ({ views:0, likes:0, liked:false, comments:[] }));

  const $ = id => document.getElementById(id);
  const hasNotice = !!$('notice-list');

  /* ── 공지 목록 렌더링 ── */
  function renderNoticeList() {
    const list = document.getElementById('notice-list');
    list.innerHTML = '';
    noticeData.forEach((n, i) => {
      const el = document.createElement('div');
      el.className = 'notice-item' + (i >= 5 ? ' notice-extra' : '');
      if (i >= 5) el.style.display = 'none';
      el.innerHTML = `
        <span class="notice-badge ${n.bc}">${n.badge}</span>
        <span class="notice-title">${n.title}</span>
        <div class="notice-meta">
          <span>👁 ${noticeState[i].views}</span>
          <span>❤️ ${noticeState[i].likes}</span>
          <span>${n.date}</span>
        </div>`;
      el.addEventListener('click', () => openNoticeModal(i));
      list.appendChild(el);
    });
  }
  if (hasNotice) renderNoticeList();
  if (hasNotice) window.hwaContent('notices').then(r => {
    if (!r) return;
    const BC = { 'NEW': 'badge-new', '이벤트': 'badge-event' };
    noticeData = r.filter(n => n.title).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      .map(n => ({ badge: n.badge || '안내', bc: BC[n.badge] || 'badge-info', title: n.title, date: String(n.date || '').replace(/-/g, '.'), body: n.body || '' }));
    noticeState = noticeData.map(() => ({ views:0, likes:0, liked:false, comments:[] }));
    renderNoticeList();
    const more = document.getElementById('notice-more-btn'); if (more) more.style.display = noticeData.length > 5 ? '' : 'none';
  });

  /* ── 공지 더보기 ── */
  let noticeExpanded = false;
  if (hasNotice) document.getElementById('notice-more-btn').addEventListener('click', function () {
    noticeExpanded = !noticeExpanded;
    document.querySelectorAll('.notice-extra').forEach(el => el.style.display = noticeExpanded ? 'flex' : 'none');
    this.textContent = noticeExpanded ? '접기 ↑' : '더보기 ↓';
  });

  /* ── 공지 모달 ── */
  let curIdx = null;

  function openNoticeModal(idx) {
    curIdx = idx;
    noticeState[idx].views++;
    renderNoticeList();
    renderNoticeModal();
    document.getElementById('notice-modal').classList.add('active');
    document.getElementById('nm-body').style.display = 'block';
  }

  function renderNoticeModal() {
    const n = noticeData[curIdx], s = noticeState[curIdx];
    const badge = document.getElementById('nm-badge');
    badge.textContent = n.badge; badge.className = 'notice-modal-badge ' + n.bc;
    document.getElementById('nm-title').textContent = n.title;
    document.getElementById('nm-date').textContent = n.date;
    document.getElementById('nm-views').textContent = s.views;
    document.getElementById('nm-likes').textContent = s.likes;
    document.getElementById('nm-body').textContent = n.body;
    document.getElementById('like-count').textContent = s.likes;
    document.getElementById('like-btn').className = 'like-btn' + (s.liked ? ' liked' : '');
    renderComments();
  }

  function renderComments() {
    const s = noticeState[curIdx];
    document.getElementById('comments-title').textContent = `댓글 ${s.comments.length}개`;
    const list = document.getElementById('comment-list');
    list.innerHTML = s.comments.length === 0
      ? '<div class="no-comment">아직 댓글이 없어요. 첫 댓글을 남겨보세요!</div>'
      : s.comments.map(c => `
          <div class="comment-item">
            <div class="comment-top"><span class="comment-author">${c.author}</span><span class="comment-date">${c.date}</span></div>
            <div class="comment-text">${c.text}</div>
          </div>`).join('');
    const area = document.getElementById('comment-input-area');
    const currentUser = window.hwaUser;
    if (currentUser) {
      area.innerHTML = `<div class="comment-form"><textarea id="comment-text" placeholder="${currentUser.nickname}님, 댓글을 남겨보세요..."></textarea><button class="comment-submit" id="comment-submit">등록</button></div>`;
      document.getElementById('comment-submit').addEventListener('click', () => {
        const txt = document.getElementById('comment-text').value.trim();
        if (!txt) return;
        const d = new Date();
        noticeState[curIdx].comments.push({ author: currentUser.nickname, date: `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`, text: txt });
        renderComments();
      });
    } else {
      area.innerHTML = `<div class="comment-login-notice">댓글은 <a id="comment-login-link">로그인</a> 후 작성할 수 있어요.</div>`;
      document.getElementById('comment-login-link').addEventListener('click', () => {
        document.getElementById('notice-modal').classList.remove('active');
        openAuthModal();
      });
    }
  }

  if (hasNotice) {
  document.getElementById('like-btn').addEventListener('click', () => {
    const s = noticeState[curIdx];
    s.liked = !s.liked; s.likes += s.liked ? 1 : -1;
    renderNoticeModal(); renderNoticeList();
  });
  document.getElementById('notice-modal-close').addEventListener('click', () => document.getElementById('notice-modal').classList.remove('active'));
  document.getElementById('notice-modal').addEventListener('click', e => { if (e.target === e.currentTarget) document.getElementById('notice-modal').classList.remove('active'); });
  }

  /* ── 회원 / 인증 (데이터는 assets/hwa-auth.js 의 window.HWA) ── */
  const NICK_A = ['포근한','느긋한','다정한','조용한','반짝이는','수줍은','단단한','말랑한','산책하는','꿈꾸는','햇살 같은','차분한'];
  const NICK_B = ['고래','해바라기','고양이','수달','민들레','별','펭귄','다람쥐','나무','구름','도토리','바람'];
  const randomNick = () => `${NICK_A[Math.random()*NICK_A.length|0]} ${NICK_B[Math.random()*NICK_B.length|0]}`;

  function openAuthModal() {
    const u = window.HWA && window.HWA.user;
    if (u) { document.getElementById('account-nick').textContent = u.nickname; switchTab('account'); }
    else if (document.getElementById('panel-account').classList.contains('active')) switchTab('login');
    document.getElementById('auth-modal').classList.add('active');
  }
  function closeAuthModal() { document.getElementById('auth-modal').classList.remove('active'); }
  window.hwaOpenAuth = tab => { if (!(window.HWA && window.HWA.user)) switchTab(tab === 'login' ? 'login' : 'signup'); openAuthModal(); };
  function switchTab(tab) {
    ['login','signup','account'].forEach(t => document.getElementById('panel-'+t).classList.toggle('active', t===tab));
    ['login','signup'].forEach(t => document.getElementById('tab-'+t).classList.toggle('active', t===tab));
    document.querySelector('#auth-modal .auth-tabs').style.display = tab === 'account' ? 'none' : '';
    if (tab === 'signup') { const n = document.getElementById('signup-nick'); if (!n.value) n.value = randomNick(); }
  }
  document.getElementById('auth-open-btn').addEventListener('click', openAuthModal);
  document.querySelectorAll('[data-auth]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault(); window.hwaOpenAuth(el.dataset.auth);
  }));
  document.getElementById('auth-close').addEventListener('click', closeAuthModal);
  document.getElementById('auth-modal').addEventListener('click', e => { if (e.target === e.currentTarget) closeAuthModal(); });
  document.getElementById('tab-login').addEventListener('click', () => switchTab('login'));
  document.getElementById('tab-signup').addEventListener('click', () => switchTab('signup'));
  document.getElementById('go-signup').addEventListener('click', e => { e.preventDefault(); switchTab('signup'); });
  document.getElementById('go-login').addEventListener('click', e => { e.preventDefault(); switchTab('login'); });
  document.getElementById('nick-reroll').addEventListener('click', () => { document.getElementById('signup-nick').value = randomNick(); clearErr('signup-nick'); });

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function showErr(id, msg) { const i=document.getElementById(id); if(i) i.classList.add('input-error'); const e=document.getElementById(id+'-err'); e.textContent=msg; e.style.display='block'; }
  function clearErr(id) { const i=document.getElementById(id), e=document.getElementById(id+'-err'); if(i) i.classList.remove('input-error'); if(e){e.textContent='';e.style.display='none';} }
  ['login-email','login-pw','signup-nick','signup-email','signup-pw','signup-pw2'].forEach(id => { const el=document.getElementById(id); if(el) el.addEventListener('input',()=>clearErr(id)); });

  async function withBusy(btn, fn) {
    const t = btn.textContent; btn.disabled = true; btn.textContent = '잠시만요…';
    try { await fn(); } finally { btn.disabled = false; btn.textContent = t; }
  }
  function showAuthError(e, prefix) {
    const [field, msg] = window.HWA.message(e);
    showErr(prefix + '-' + (field || 'pw'), msg);
  }

  document.getElementById('login-submit').addEventListener('click', e => {
    const email=document.getElementById('login-email').value.trim(), pw=document.getElementById('login-pw').value;
    let ok=true;
    if (!email) { showErr('login-email','이메일을 입력해 주세요.'); ok=false; }
    else if (!emailRe.test(email)) { showErr('login-email','올바른 이메일 형식이 아니에요.'); ok=false; }
    if (!pw) { showErr('login-pw','비밀번호를 입력해 주세요.'); ok=false; }
    if (!ok || !window.HWA) return;
    withBusy(e.currentTarget, async () => {
      try { await window.HWA.ready; await window.HWA.login(email, pw); document.getElementById('login-pw').value=''; closeAuthModal(); }
      catch (err) { showAuthError(err, 'login'); }
    });
  });
  document.getElementById('signup-submit').addEventListener('click', e => {
    const nickname=document.getElementById('signup-nick').value.trim().replace(/\s+/g,' '), email=document.getElementById('signup-email').value.trim(), pw=document.getElementById('signup-pw').value, pw2=document.getElementById('signup-pw2').value;
    let ok=true;
    if (nickname.length < 2 || nickname.length > 16) { showErr('signup-nick','닉네임은 2~16자로 정해 주세요.'); ok=false; }
    if (!email) { showErr('signup-email','이메일을 입력해 주세요.'); ok=false; }
    else if (!emailRe.test(email)) { showErr('signup-email','올바른 이메일 형식이 아니에요.'); ok=false; }
    if (!pw) { showErr('signup-pw','비밀번호를 입력해 주세요.'); ok=false; }
    else if (pw.length<6) { showErr('signup-pw','비밀번호는 6자 이상이어야 해요.'); ok=false; }
    if (!pw2) { showErr('signup-pw2','비밀번호 확인을 입력해 주세요.'); ok=false; }
    else if (pw!==pw2) { showErr('signup-pw2','비밀번호가 일치하지 않아요.'); ok=false; }
    if (!ok || !window.HWA) return;
    withBusy(e.currentTarget, async () => {
      try {
        await window.HWA.ready; await window.HWA.signup({ nickname, email, password: pw });
        ['signup-pw','signup-pw2'].forEach(id => document.getElementById(id).value='');
        closeAuthModal();
      } catch (err) { showAuthError(err, 'signup'); }
    });
  });
  document.getElementById('logout-btn').addEventListener('click', async () => { await window.HWA.logout(); closeAuthModal(); });
  function applyAuthNav(u) {
    const btn = document.getElementById('auth-open-btn');
    btn.textContent = u ? u.nickname : '회원가입 / 로그인';
    btn.classList.toggle('signed-in', !!u);
    if (hasNotice && curIdx !== null) { try { renderComments(); } catch (e) {} }
    applyAdminLinks(u);
  }
  /* 관리자 계정일 때만 메뉴·계정 창에 관리자 페이지 바로가기를 보여줘요 */
  const adminCache = {};
  function setAdminLinks(on) {
    const btn = document.getElementById('auth-open-btn');
    let navA = document.getElementById('nav-admin-link');
    if (on && !navA && btn) {
      navA = document.createElement('a');
      navA.id = 'nav-admin-link'; navA.className = 'nav-admin'; navA.href = 'admin.html';
      navA.textContent = '관리자';
      btn.parentNode.insertBefore(navA, btn);
    } else if (!on && navA) navA.remove();
    const panel = document.getElementById('panel-account');
    let panA = document.getElementById('account-admin-link');
    if (on && !panA && panel) {
      panA = document.createElement('a');
      panA.id = 'account-admin-link'; panA.className = 'form-submit account-go account-admin'; panA.href = 'admin.html';
      panA.textContent = '관리자 페이지';
      panel.insertBefore(panA, document.getElementById('logout-btn'));
    } else if (!on && panA) panA.remove();
  }
  function applyAdminLinks(u) {
    const h = window.HWA;
    if (!u || !h || h.mode !== 'firebase' || !h.isAdmin) { setAdminLinks(false); return; }
    const uid = u.uid || u.id || '';
    if (!(uid in adminCache)) adminCache[uid] = Promise.resolve().then(() => h.isAdmin()).catch(() => false);
    adminCache[uid].then(ok => {
      const cur = window.HWA && window.HWA.user;
      if (cur && (cur.uid || cur.id || '') === uid) setAdminLinks(!!ok);
    });
  }
  document.addEventListener('hwa:auth', ev => applyAuthNav(ev.detail));
  // hwa-auth.js(모듈)가 이 스크립트보다 먼저 끝났을 수 있어요
  if (window.HWA) applyAuthNav(window.HWA.user);

  /* ── 웨비나 모달 ── */
  if ($('webinar-modal')) {
  let curWebinar = '';
  document.addEventListener('click', e => {
    const btn = e.target.closest('.webinar-apply'); if (!btn) return;
    curWebinar = btn.dataset.webinar || '';
    document.getElementById('modal-title').textContent = curWebinar + ' 웨비나 신청';
    document.getElementById('webinar-modal-content').style.display='block';
    document.getElementById('modal-success').style.display='none';
    document.getElementById('webinar-modal').classList.add('active');
  });
  document.getElementById('webinar-close').addEventListener('click', () => document.getElementById('webinar-modal').classList.remove('active'));
  document.getElementById('webinar-modal').addEventListener('click', e => { if(e.target===e.currentTarget) document.getElementById('webinar-modal').classList.remove('active'); });
  document.getElementById('webinar-submit').addEventListener('click', async function () {
    const v = id => document.getElementById(id).value.trim();
    if (!v('m-name') || (!v('m-email') && !v('m-phone'))) { alert('이름과 이메일 또는 연락처를 입력해 주세요.'); return; }
    this.disabled = true;
    try {
      await window.hwaSubmit({ type: '웨비나', target: curWebinar, name: v('m-name'), contact: v('m-phone'), email: v('m-email'), message: '' });
      ['m-name','m-email','m-phone'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('webinar-modal-content').style.display='none';
      document.getElementById('modal-success').style.display='block';
    } catch (err) { console.error(err); alert('신청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.'); }
    finally { this.disabled = false; }
  });
  }

  /* ── 오프라인 / 문의 ── */
  const sendForm = async (btn, data, ids, ok) => {
    btn.disabled = true;
    try { await window.hwaSubmit(data); ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); alert(ok); }
    catch (err) { console.error(err); alert('보내지 못했어요. 잠시 후 다시 시도해 주세요.'); }
    finally { btn.disabled = false; }
  };
  const val = id => (document.getElementById(id) || {}).value?.trim() || '';
  if ($('offline-submit')) document.getElementById('offline-submit').addEventListener('click', function () {
    if (!val('off-name') || !val('off-phone')) { alert('이름과 연락처를 입력해 주세요.'); return; }
    const title = (document.querySelector('.offline-info h3') || {}).textContent || '오프라인 소모임';
    sendForm(this, { type: '소모임', target: title.trim(), name: val('off-name'), contact: val('off-phone'), email: '', message: [val('off-age') && '나이대: ' + val('off-age'), val('off-intro')].filter(Boolean).join('\n') },
      ['off-name','off-phone','off-age','off-intro'], '참가 신청이 완료되었어요!\n확인 후 연락드릴게요 :)');
  });
  if ($('contact-submit')) document.getElementById('contact-submit').addEventListener('click', function () {
    if (!val('c-name') || !val('c-contact') || !val('c-msg')) { alert('모든 항목을 입력해 주세요.'); return; }
    sendForm(this, { type: '문의', target: '', name: val('c-name'), contact: val('c-contact'), email: '', message: val('c-msg') },
      ['c-name','c-contact','c-msg'], '문의가 접수되었어요!\n빠르게 답변드릴게요 :)');
  });

  /* ── 모바일 메뉴 ── */
  const menuBtn = $('nav-menu-btn'), links = document.querySelector('#hwa-nav .nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); } });
  }

  /* ── 페이드인 ── */
  const obs = new IntersectionObserver(els => els.forEach(el => { if(el.isIntersecting){el.target.classList.add('visible');obs.unobserve(el.target);} }), {threshold:0.1});
  document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
});

/* theme toggle */
  (function () {
    var root = document.documentElement, btn = document.getElementById('theme-toggle');
    var meta = document.querySelector('meta[name="theme-color"]');
    function label() {
      var dark = root.getAttribute('data-theme') === 'dark';
      if (meta) meta.setAttribute('content', dark ? '#13160F' : '#ffffff');
      var t = dark ? '아침 풍경으로 보기' : '밤 풍경으로 보기';
      btn.setAttribute('aria-label', t); btn.title = t;
    }
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('hwa-theme', next); } catch (e) {}
      label();
    });
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var follow = function (e) {
      var saved = null; try { saved = localStorage.getItem('hwa-theme'); } catch (err) {}
      if (!saved) { root.setAttribute('data-theme', e.matches ? 'dark' : 'light'); label(); }
    };
    if (mq.addEventListener) mq.addEventListener('change', follow);
    label();
  })();

/* hero word roll (home only) */
  // Hero phrase roll: "우리는 ___ 화커뮤니티" turns through the ways we are here.
  (function () {
    var slot = document.getElementById('hero-roll');
    if (!slot) return;
    var WORDS = ['곁에 있는', '천천히 걷는', '마음을 나누는', '다시 웃는', '서로 기대는', '잠시 쉬어가는', '같이 피어나는'];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // keep the static word

    function S(x, k, c) { return { x: x, v: 0, t: x, k: k, c: c }; }
    function step(s, dt) { var a = -s.k * (s.x - s.t) - s.c * s.v; s.v += a * dt; s.x += s.v * dt; }
    var width = S(0, 320, 30), live = [], timers = [], i = 0, running = false, last = 0;
    function after(sec, fn) { timers.push({ t: sec, fn: fn }); }

    function make(word) {
      var el = document.createElement('span'); el.className = 'roll-word';
      var letters = Array.from(word).map(function (ch) {
        var l = document.createElement('span'); l.className = 'roll-ch'; l.textContent = ch; el.appendChild(l);
        return { el: l, s: S(1, 420, 26) };   // 1 = below, 0 = in place, -1 = above
      });
      slot.appendChild(el);
      return { el: el, letters: letters, out: false };
    }
    function show(word, first) {
      live.forEach(function (w) {
        if (w.out) return; w.out = true;
        w.letters.forEach(function (l, k) { after(k * 0.03, function () { l.s.t = -1; }); });
        after(1, function () { w.el.remove(); live = live.filter(function (x) { return x !== w; }); });
      });
      var w = make(word);
      w.letters.forEach(function (l, k) {
        if (first) { l.s.x = l.s.t = 0; } else after(0.08 + k * 0.04, function () { l.s.t = 0; });
      });
      live.push(w);
      width.t = w.el.offsetWidth; if (first) width.x = width.t;
      wake();
    }
    function settled() {
      if (timers.length || Math.abs(width.x - width.t) > 0.3 || Math.abs(width.v) > 0.3) return false;
      return live.every(function (w) { return w.letters.every(function (l) { return Math.abs(l.s.x - l.s.t) < 0.002 && Math.abs(l.s.v) < 0.01; }); });
    }
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 1 / 30); last = now;
      for (var j = timers.length - 1; j >= 0; j--) if ((timers[j].t -= dt) <= 0) timers.splice(j, 1)[0].fn();
      for (var n = 0; n < 4; n++) {
        step(width, dt / 4);
        live.forEach(function (w) { w.letters.forEach(function (l) { step(l.s, dt / 4); }); });
      }
      slot.style.width = width.x + 'px';
      live.forEach(function (w) { w.letters.forEach(function (l) {
        l.el.style.transform = 'translateY(' + (l.s.x * 105) + '%)';
        l.el.style.opacity = Math.max(0, Math.min(1, 1 - Math.abs(l.s.x) * 0.9));
      }); });
      if (settled()) { running = false; return; }
      requestAnimationFrame(frame);
    }
    function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

    slot.innerHTML = '';
    show(WORDS[0], true);
    if (document.fonts) document.fonts.ready.then(function () { width.t = live[live.length - 1].el.offsetWidth; wake(); });
    setInterval(function () {
      if (document.hidden) return;
      i = (i + 1) % WORDS.length; show(WORDS[i]);
    }, 2600);
  })();

/* infographic count-up */
(function () {
  const els = document.querySelectorAll('.ig [data-count], .sc [data-count]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fmt = (v, dec, comma) => {
    const s = v.toFixed(dec);
    return comma ? Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s;
  };
  const items = [...els].map(el => {
    const raw = el.dataset.count;
    const it = { el, to: parseFloat(raw.replace(/,/g, '')), dec: (raw.split('.')[1] || '').length, comma: raw.includes(','), raw };
    el.textContent = fmt(0, it.dec, it.comma);
    return it;
  });
  const run = it => {
    const t0 = performance.now(), dur = it.to >= 100 ? 1600 : 1200;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      it.el.textContent = p < 1 ? fmt(it.to * e, it.dec, it.comma) : it.raw;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      items.filter(it => en.target.contains(it.el)).forEach(run);
    });
  }, { threshold: 0.35 });
  document.querySelectorAll('.sc, .ig-hero, .ig-panel, .ig-ansan').forEach(b => io.observe(b));
})();

/* home scenes: reveal each screen, and a side table of contents like toss.im */
(function () {
  const scenes = [...document.querySelectorAll('.sc, .sc-first, .morph')];
  if (!scenes.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) { scenes.forEach(s => s.classList.add('in')); }
  else {
    const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: 0.28 });
    scenes.forEach(s => rv.observe(s));
  }
  const nav = document.getElementById('sc-nav');
  if (!nav) return;

  // 목차 항목: 일반 화면은 1개, 모핑 구간은 단계마다 1개
  const items = [];
  scenes.forEach(s => {
    if (s.classList.contains('morph')) {
      const steps = [...s.querySelectorAll('.mt')];
      const names = ['전국', '이유', '마음', '경기도', '안산'];
      steps.forEach((_, k) => items.push({ label: names[k] || `단계 ${k + 1}`, el: s, step: k, steps: steps.length, dark: k === 2 }));
    } else items.push({ label: s.dataset.label || '', el: s, dark: s.classList.contains('sc-dark') });
  });
  const targetY = it => {
    const top = it.el.getBoundingClientRect().top + window.scrollY;
    if (it.step == null) return top;
    const total = it.el.offsetHeight - window.innerHeight;
    return top + total * (it.step / (it.steps - 1));
  };
  nav.innerHTML = '<ol>' + items.map((it, i) => `<li><button type="button" data-i="${i}"><i aria-hidden="true"></i><span>${it.label}</span></button></li>`).join('') + '</ol>';
  const btns = [...nav.querySelectorAll('button')];
  btns.forEach((b, i) => b.addEventListener('click', () => window.scrollTo({ top: targetY(items[i]) + 1, behavior: reduce ? 'auto' : 'smooth' })));
  // 초점(가리킨 항목, 없으면 현재 화면)에서 멀어질수록 줄이 짧아져요
  let hover = -1;
  const focusOn = () => {
    nav.classList.toggle('open', hover >= 0);
    btns.forEach((b, i) => {
      if (hover < 0) { b.style.removeProperty('--w'); b.classList.remove('focus'); return; }
      const d = Math.abs(i - hover);
      b.style.setProperty('--w', Math.max(8, 36 - d * 7) + 'px');
      b.classList.toggle('focus', i === hover);
    });
  };
  btns.forEach((b, i) => {
    b.addEventListener('mouseenter', () => { hover = i; focusOn(); });
    b.addEventListener('focus', () => { hover = i; focusOn(); });
    b.addEventListener('blur', () => { hover = -1; focusOn(); });
  });
  nav.addEventListener('mouseleave', () => { hover = -1; focusOn(); });

  let current = -1;
  const setActive = () => {
    const y = window.scrollY + window.innerHeight * 0.45;
    let idx = 0;
    items.forEach((it, i) => { if (targetY(it) - (it.step ? (it.el.offsetHeight - window.innerHeight) / (2 * (it.steps - 1)) : 0) <= y) idx = i; });
    if (idx === current) return;
    current = idx;
    btns.forEach((b, i) => { b.classList.toggle('on', i === idx); if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    nav.classList.toggle('on-dark', !!items[idx].dark);
    focusOn();
  };
  // 첫 화면을 지나면 나타나요
  const showHide = () => nav.classList.toggle('shown', window.scrollY > window.innerHeight * 0.35);
  let ticking = false;
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { setActive(); showHide(); ticking = false; }); } }, { passive: true });
  window.addEventListener('resize', () => { current = -1; setActive(); });
  setActive(); showHide();
})();

/* 상단 메뉴: 스크롤 선 + 펼침 메뉴 */
(function () {
  const nav = document.getElementById('hwa-nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const links = nav.querySelector('.nav-links');
  if (!links) return;
  // 상단 메뉴별 하위 메뉴 (href로 찾아요). 하위 메뉴가 없는 항목은 펼치지 않아요.
  const SUBS = {
    'about.html': [
      ['화커뮤니티를 알아가고', [['화커뮤니티 소개', 'about.html'], ['화커뮤니티 활동', 'activity.html'], ['화커뮤니티 로고', 'brand.html'], ['화커뮤니티 공간', 'space.html']]],
    ],
    'notice.html': [
      ['소식을 놓치지 않게', [['공지사항', 'notice.html'], ['일정 안내', 'schedule.html'], ['매거진', 'magazine.html'], ['보도·영상', 'press.html']]],
    ],
    'community.html': [
      ['온라인에서, 함께 배우며', [['커뮤니티', 'community.html'], ['웨비나 & 스터디', 'webinar.html'], ['상담지원', 'counsel.html']]],
    ],
    'partner.html': [
      ['기관과 함께 일해요', [['협업 안내', 'partner.html']]],
    ],
    'contact.html': [
      ['궁금한 점을 물어보고', [['자주 묻는 질문', 'faq.html'], ['도움이 필요할 때', 'help.html'], ['커뮤니티 가입하기', 'start.html']]],
    ],
  };
  const mega = document.createElement('div');
  mega.className = 'mega'; mega.id = 'mega';
  mega.innerHTML = '<div class="mega-grid"></div>';
  nav.after(mega);
  const grid = mega.querySelector('.mega-grid');
  const tops = [...links.querySelectorAll(':scope > li > a')];

  const wide = window.matchMedia('(min-width: 901px)');
  let timer = null, shown = null;
  const place = a => {
    const cols = grid.querySelectorAll('.mega-col');
    const w = cols.length ? cols[cols.length - 1].getBoundingClientRect().right - cols[0].getBoundingClientRect().left : 0;
    const x = Math.min(a.getBoundingClientRect().left, window.innerWidth - w - 48);
    mega.style.setProperty('--mega-x', Math.max(24, Math.round(x)) + 'px');
  };
  const render = key => {
    grid.innerHTML = SUBS[key].map(([cap, items], i) =>
      `<div class="mega-col" style="--i:${i}"><ul>` +
      items.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('') + '</ul></div>').join('');
  };
  const hide = () => {
    clearTimeout(timer); shown = null;
    mega.classList.remove('open'); nav.classList.remove('mega-on');
    tops.forEach(x => x.classList.remove('mega-hot'));
  };
  const open = a => {
    if (!wide.matches) return;
    const key = a.getAttribute('href');
    if (!SUBS[key]) { hide(); return; }
    clearTimeout(timer);
    if (shown !== key) {
      shown = key; render(key); place(a);
      mega.classList.remove('open'); void mega.offsetWidth;   // 다시 펼치는 움직임
    }
    mega.classList.add('open'); nav.classList.add('mega-on');
    tops.forEach(x => x.classList.toggle('mega-hot', x === a));
  };
  const close = () => {
    if (!mega.classList.contains('open')) return;
    clearTimeout(timer);
    timer = setTimeout(hide, 140);
  };
  tops.forEach(a => { a.addEventListener('mouseenter', () => open(a)); a.addEventListener('focus', () => open(a)); });
  links.addEventListener('mouseleave', close);
  mega.addEventListener('mouseenter', () => clearTimeout(timer));
  // 메뉴 글자 영역 아래로 내려가면 접어요
  mega.addEventListener('mousemove', e => {
    const g = grid.getBoundingClientRect();
    if (e.clientY > g.bottom + 56) close(); else clearTimeout(timer);
  });
  mega.addEventListener('mouseleave', close);
  mega.addEventListener('click', e => { if (e.target.closest('a')) hide(); });
  mega.addEventListener('focusout', e => { if (!mega.contains(e.relatedTarget) && !links.contains(e.relatedTarget)) close(); });
  links.addEventListener('focusout', e => { if (!mega.contains(e.relatedTarget) && !links.contains(e.relatedTarget)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  window.addEventListener('resize', () => { const h = tops.find(x => x.classList.contains('mega-hot')); if (h) place(h); });
})();

/* 브랜드 색 복사 */
document.addEventListener('click', e => {
  const b = e.target.closest('.br-sw'); if (!b) return;
  const hex = b.dataset.hex;
  const done = () => { b.classList.add('copied'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('copied'), 1400); };
  if (navigator.clipboard) navigator.clipboard.writeText(hex).then(done, done); else done();
});

/* 구성원: 사진(화살표)을 누르면 자세히 보기 창이 열려요 */
(function () {
  const dlg = document.querySelector('.mb-dlg'); if (!dlg) return;
  const $ = s => dlg.querySelector(s);
  document.addEventListener('click', e => {
    const btn = e.target.closest('.mb-photo'); if (!btn) return;
    const li = btn.closest('.mb-card');
    const h = $('#mb-dlg-name'); h.textContent = li.dataset.name;
    if (li.dataset.role) { const sep = document.createElement('span'); sep.className = 'mb-sep'; sep.textContent = ' | '; h.append(sep, li.dataset.role); }
    $('.mb-dlg-text').textContent = li.querySelector(':scope > p').textContent;
    const more = li.querySelector('.mb-more'), intro = more && more.querySelector('.mb-intro');
    // 소개·경력이 아직 없으면 자리만 회색 막대(스켈레톤)로 보여 줘요
    const sk = w => `<span class="mb-sk" style="width:${w}%"></span>`;
    const introText = intro ? intro.textContent.trim() : '';
    const iEl = $('.mb-dlg-intro');
    if (introText) { iEl.textContent = introText; iEl.classList.remove('is-sk'); }
    else { iEl.innerHTML = [96, 100, 88, 62].map(sk).join(''); iEl.classList.add('is-sk'); }
    const items = more ? [...more.querySelectorAll('.mb-career li')].map(x => x.cloneNode(true)) : [];
    const hasYear = items.length > 0;
    if (li.dataset.cred) li.dataset.cred.split(/\s*;\s*/).filter(Boolean).forEach(c => { const x = document.createElement('li'); x.textContent = c; items.push(x); });
    items.forEach(x => { if (!x.querySelector('b')) x.classList.add('no-year'); });
    if (!hasYear) [58, 72, 46, 64].forEach(w => { const x = document.createElement('li'); x.className = 'is-sk'; x.setAttribute('aria-hidden', 'true'); x.innerHTML = sk(70) + sk(w); items.push(x); });
    $('.mb-dlg-career').replaceChildren(...items);
    $('.mb-dlg-in').scrollTop = 0;
    const ph = btn.querySelector('img, .mb-ph').cloneNode(true);
    $('.mb-dlg-photo').replaceChildren(ph);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  });
  // 닫을 때 시트가 오른쪽으로 빠지는 움직임을 보여 주고 닫아요
  const shut = () => {
    if (!dlg.open || dlg.classList.contains('is-closing')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dlg.close();
    dlg.classList.add('is-closing');
    setTimeout(() => { dlg.classList.remove('is-closing'); dlg.close(); }, 290);
  };
  $('.mb-dlg-x').addEventListener('click', shut);
  dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); });
})();

/* 왼쪽 바로가기 목차
   - 브랜드 페이지: .tb-side가 이미 있어요.
   - 다른 페이지: data-toc="제목 선택자"를 붙인 상자에서 제목을 모아 목차를 만들어요. */
(function () {
  document.querySelectorAll('[data-toc]').forEach(box => {
    const hs = [...box.querySelectorAll(box.dataset.toc)]; if (hs.length < 2) return;
    const aside = document.createElement('aside');
    aside.className = 'tb-side' + (box.dataset.tocMobile === 'hide' ? ' tb-side-mhide' : '');
    aside.setAttribute('aria-label', '바로가기');
    const ul = document.createElement('ul');
    hs.forEach((h, i) => {
      if (!h.id) h.id = 'sec-' + (i + 1);
      h.classList.add('toc-target');
      const a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent.trim();
      const li = document.createElement('li'); li.appendChild(a); ul.appendChild(li);
    });
    if (box.dataset.tocTitle) { const t = document.createElement('p'); t.className = 'tb-side-h'; t.textContent = box.dataset.tocTitle; aside.appendChild(t); }
    aside.appendChild(ul);
    const body = document.createElement('div'); body.className = 'toc-body';
    while (box.firstChild) body.appendChild(box.firstChild);
    box.classList.add('has-toc'); box.append(aside, body);
  });
  const links = [...document.querySelectorAll('.tb-side a[href^="#"]')]; if (!links.length) return;
  const secs = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  const onScroll = () => {
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = s;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
