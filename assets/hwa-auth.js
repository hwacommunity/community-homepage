/* 화커뮤니티 회원·커뮤니티 데이터 계층
 * - assets/firebase-config.js 에 설정이 있으면 Firebase(Auth + Firestore)를 씁니다.
 * - 설정이 없으면 체험 모드: 이 브라우저(localStorage)에만 저장됩니다.
 * 화면 코드는 window.HWA 만 사용합니다.
 */
const FB_VER = '11.10.0';
const CATEGORIES = ['일상', '고민', '응원', '정보'];

const listeners = new Set();
const HWA = {
  mode: 'demo',
  user: null,            // { uid, nickname }
  categories: CATEGORIES,
  onChange(fn) { listeners.add(fn); fn(HWA.user); return () => listeners.delete(fn); },
};
function emit() {
  window.hwaUser = HWA.user;
  listeners.forEach(fn => { try { fn(HWA.user); } catch (e) { console.error(e); } });
  document.dispatchEvent(new CustomEvent('hwa:auth', { detail: HWA.user }));
}
const toMs = t => (t && typeof t.toMillis === 'function') ? t.toMillis() : (typeof t === 'number' ? t : Date.now());

/* ── 체험 모드 (localStorage) ── */
function demoBackend() {
  const K = { users: 'hwa-demo-users', session: 'hwa-demo-session', posts: 'hwa-demo-posts' };
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const uidGen = () => Math.random().toString(36).slice(2, 12);
  const err = code => Object.assign(new Error(code), { code });
  const need = () => { if (!HWA.user) throw err('auth/not-signed-in'); return HWA.user; };

  const users = read(K.users, {});
  const sess = read(K.session, null);
  const found = sess && Object.values(users).find(u => u.uid === sess);
  HWA.user = found ? { uid: found.uid, nickname: found.nickname } : null;

  const posts = () => read(K.posts, []);
  const savePosts = p => write(K.posts, p);
  return {
    async signup({ nickname, email, password }) {
      const all = read(K.users, {});
      if (all[email]) throw err('auth/email-already-in-use');
      const u = { uid: uidGen(), nickname, password };
      all[email] = u; write(K.users, all); write(K.session, u.uid);
      HWA.user = { uid: u.uid, nickname }; emit();
    },
    async login(email, password) {
      const u = read(K.users, {})[email];
      if (!u || u.password !== password) throw err('auth/invalid-credential');
      write(K.session, u.uid); HWA.user = { uid: u.uid, nickname: u.nickname }; emit();
    },
    async logout() { localStorage.removeItem(K.session); HWA.user = null; emit(); },
    async listPosts() { need(); return posts().sort((a, b) => b.createdAt - a.createdAt); },
    async addPost({ category, title, body }) {
      const me = need(); const p = posts();
      p.push({ id: uidGen(), uid: me.uid, nickname: me.nickname, category, title, body, createdAt: Date.now(), likes: [], commentCount: 0, comments: [] });
      savePosts(p);
    },
    async deletePost(id) { const me = need(); savePosts(posts().filter(x => !(x.id === id && x.uid === me.uid))); },
    async toggleLike(id) {
      const me = need(); const p = posts(); const x = p.find(x => x.id === id); if (!x) return;
      const i = x.likes.indexOf(me.uid); i >= 0 ? x.likes.splice(i, 1) : x.likes.push(me.uid); savePosts(p);
    },
    async listComments(id) { need(); const x = posts().find(x => x.id === id); return x ? x.comments.slice() : []; },
    async addComment(id, body) {
      const me = need(); const p = posts(); const x = p.find(x => x.id === id); if (!x) return;
      x.comments.push({ id: uidGen(), uid: me.uid, nickname: me.nickname, body, createdAt: Date.now() }); x.commentCount = x.comments.length; savePosts(p);
    },
    async deleteComment(id, cid) {
      const me = need(); const p = posts(); const x = p.find(x => x.id === id); if (!x) return;
      x.comments = x.comments.filter(c => !(c.id === cid && (c.uid === me.uid || x.uid === me.uid))); x.commentCount = x.comments.length; savePosts(p);
    },

    /* 사이트 콘텐츠 · 관리자 (체험 모드: 이 브라우저에만 저장) */
    async loadContent(name) { const m = read('hwa-demo-meta', {}); return m[name] ? read('hwa-demo-c-' + name, []) : null; },
    async submitInquiry(data) { const a = read('hwa-demo-inq', []); a.unshift({ id: uidGen(), ...data, status: 'new', createdAt: Date.now() }); write('hwa-demo-inq', a); },
    async isAdmin() { return !!HWA.user; },
    admin: {
      async meta() { return read('hwa-demo-meta', {}); },
      async setManaged(name, v) { const m = read('hwa-demo-meta', {}); m[name] = !!v; write('hwa-demo-meta', m); },
      async list(name) { return read('hwa-demo-c-' + name, []); },
      async save(name, id, data) {
        const a = read('hwa-demo-c-' + name, []); const i = a.findIndex(x => x.id === id);
        if (i >= 0) a[i] = { ...data, id }; else a.push({ ...data, id: uidGen() });
        write('hwa-demo-c-' + name, a); await this.setManaged(name, true);
      },
      async remove(name, id) { write('hwa-demo-c-' + name, read('hwa-demo-c-' + name, []).filter(x => x.id !== id)); },
      async importMany(name, items) { const a = read('hwa-demo-c-' + name, []); items.forEach(x => a.push({ ...x, id: uidGen() })); write('hwa-demo-c-' + name, a); await this.setManaged(name, true); },
      async inquiries() { return read('hwa-demo-inq', []); },
      async setInquiryStatus(id, status) { const a = read('hwa-demo-inq', []); const x = a.find(x => x.id === id); if (x) x.status = status; write('hwa-demo-inq', a); },
      async deleteInquiry(id) { write('hwa-demo-inq', read('hwa-demo-inq', []).filter(x => x.id !== id)); },
      async deletePost(id) { savePosts(posts().filter(x => x.id !== id)); },
      async deleteComment(id, cid) { const p = posts(); const x = p.find(x => x.id === id); if (!x) return; x.comments = x.comments.filter(c => c.id !== cid); x.commentCount = x.comments.length; savePosts(p); },
    },
  };
}

/* ── Firebase ── */
async function firebaseBackend(config) {
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js'),
  ]);
  const app = initializeApp(config);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);
  const need = () => { if (!HWA.user) throw Object.assign(new Error('auth/not-signed-in'), { code: 'auth/not-signed-in' }); return HWA.user; };
  let pendingNick = null;

  await new Promise(resolve => {
    let first = true;
    A.onAuthStateChanged(auth, async fbUser => {
      if (!fbUser) HWA.user = null;
      else {
        let nickname = pendingNick;
        if (!nickname) {
          try {
            const ref = F.doc(db, 'profiles', fbUser.uid);
            const s = await F.getDoc(ref);
            if (s.exists()) nickname = s.data().nickname;
            else { // 프로필이 없는 계정: 닉네임을 하나 정해 저장
              const a = ['포근한','느긋한','다정한','조용한','차분한'], b = ['고래','별','구름','나무','수달'];
              nickname = `${a[Math.random()*a.length|0]} ${b[Math.random()*b.length|0]}`;
              await F.setDoc(ref, { nickname, createdAt: F.serverTimestamp() });
            }
          } catch (e) { console.error(e); }
        }
        HWA.user = { uid: fbUser.uid, nickname: nickname || '익명' };
      }
      if (first) { first = false; resolve(); }
      emit();
    });
  });

  const postRef = id => F.doc(db, 'posts', id);
  let metaP = null;
  return {
    async signup({ nickname, email, password }) {
      pendingNick = nickname;
      try {
        const cred = await A.createUserWithEmailAndPassword(auth, email, password);
        try { await F.setDoc(F.doc(db, 'profiles', cred.user.uid), { nickname, createdAt: F.serverTimestamp() }); }
        catch (e) { try { await A.deleteUser(cred.user); } catch (_) {} HWA.user = null; emit(); throw e; }
        HWA.user = { uid: cred.user.uid, nickname }; emit();
      } finally { pendingNick = null; }
    },
    async login(email, password) { await A.signInWithEmailAndPassword(auth, email, password); },
    async logout() { await A.signOut(auth); },
    async listPosts() {
      need();
      const snap = await F.getDocs(F.query(F.collection(db, 'posts'), F.orderBy('createdAt', 'desc'), F.limit(100)));
      return snap.docs.map(d => ({ id: d.id, ...d.data(), createdAt: toMs(d.data().createdAt) }));
    },
    async addPost({ category, title, body }) {
      const me = need();
      await F.addDoc(F.collection(db, 'posts'), { uid: me.uid, nickname: me.nickname, category, title, body, createdAt: F.serverTimestamp(), likes: [], commentCount: 0 });
    },
    async deletePost(id) {
      need();
      const cs = await F.getDocs(F.collection(db, 'posts', id, 'comments'));
      const b = F.writeBatch(db);
      cs.docs.forEach(d => b.delete(d.ref));
      b.delete(postRef(id));
      await b.commit();
    },
    async toggleLike(id, liked) {
      const me = need();
      await F.updateDoc(postRef(id), { likes: liked ? F.arrayRemove(me.uid) : F.arrayUnion(me.uid) });
    },
    async listComments(id) {
      need();
      const snap = await F.getDocs(F.query(F.collection(db, 'posts', id, 'comments'), F.orderBy('createdAt', 'asc')));
      return snap.docs.map(d => ({ id: d.id, ...d.data(), createdAt: toMs(d.data().createdAt) }));
    },
    async addComment(id, body) {
      const me = need();
      const b = F.writeBatch(db);
      b.set(F.doc(F.collection(db, 'posts', id, 'comments')), { uid: me.uid, nickname: me.nickname, body, createdAt: F.serverTimestamp() });
      b.update(postRef(id), { commentCount: F.increment(1) });
      await b.commit();
    },
    async deleteComment(id, cid) {
      need();
      const b = F.writeBatch(db);
      b.delete(F.doc(db, 'posts', id, 'comments', cid));
      b.update(postRef(id), { commentCount: F.increment(-1) });
      await b.commit();
    },

    /* 사이트 콘텐츠: meta/content 에 관리 시작 표시가 있는 것만 Firestore에서 읽어요 */
    async loadContent(name) {
      if (!metaP) metaP = F.getDoc(F.doc(db, 'meta', 'content')).then(m => m.exists() ? m.data() : {}).catch(() => ({}));
      const m = await metaP; if (!m[name]) return null;
      const snap = await F.getDocs(F.collection(db, name));
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    async submitInquiry(data) {
      await F.addDoc(F.collection(db, 'inquiries'), { ...data, status: 'new', createdAt: F.serverTimestamp() });
    },
    async isAdmin() {
      if (!HWA.user) return false;
      try { return (await F.getDoc(F.doc(db, 'admins', HWA.user.uid))).exists(); } catch (e) { return false; }
    },
    admin: {
      async meta() { const m = await F.getDoc(F.doc(db, 'meta', 'content')); return m.exists() ? m.data() : {}; },
      async setManaged(name, v) { await F.setDoc(F.doc(db, 'meta', 'content'), { [name]: !!v }, { merge: true }); },
      async list(name) { const s = await F.getDocs(F.collection(db, name)); return s.docs.map(d => ({ id: d.id, ...d.data() })); },
      async save(name, id, data) {
        const clean = { ...data }; delete clean.id;
        if (id) await F.setDoc(F.doc(db, name, id), clean); else await F.addDoc(F.collection(db, name), clean);
        await this.setManaged(name, true);
      },
      async remove(name, id) { await F.deleteDoc(F.doc(db, name, id)); },
      async importMany(name, items) {
        const b = F.writeBatch(db);
        items.forEach(x => { const c = { ...x }; delete c.id; b.set(F.doc(F.collection(db, name)), c); });
        b.set(F.doc(db, 'meta', 'content'), { [name]: true }, { merge: true });
        await b.commit();
      },
      async inquiries() {
        const s = await F.getDocs(F.query(F.collection(db, 'inquiries'), F.orderBy('createdAt', 'desc'), F.limit(300)));
        return s.docs.map(d => ({ id: d.id, ...d.data(), createdAt: toMs(d.data().createdAt) }));
      },
      async setInquiryStatus(id, status) { await F.updateDoc(F.doc(db, 'inquiries', id), { status }); },
      async deleteInquiry(id) { await F.deleteDoc(F.doc(db, 'inquiries', id)); },
      async deletePost(id) {
        const cs = await F.getDocs(F.collection(db, 'posts', id, 'comments'));
        const b = F.writeBatch(db); cs.docs.forEach(d => b.delete(d.ref)); b.delete(postRef(id)); await b.commit();
      },
      async deleteComment(id, cid) {
        const b = F.writeBatch(db);
        b.delete(F.doc(db, 'posts', id, 'comments', cid)); b.update(postRef(id), { commentCount: F.increment(-1) });
        await b.commit();
      },
    },
  };
}

/* ── 초기화 ── */
HWA.ready = (async () => {
  const cfg = window.HWA_FIREBASE_CONFIG;
  let be = null;
  if (cfg && cfg.apiKey && cfg.projectId) {
    try { be = await firebaseBackend(cfg); HWA.mode = 'firebase'; }
    catch (e) { console.error('Firebase 연결 실패', e); HWA.mode = 'error'; }
  }
  if (!be) be = demoBackend();
  Object.assign(HWA, be);
  emit();
  return HWA;
})();

/* 오류 코드를 한국어 문장으로 */
HWA.message = function (e) {
  const c = (e && e.code) || '';
  return ({
    'auth/email-already-in-use': ['email', '이미 가입된 이메일이에요.'],
    'auth/invalid-email': ['email', '올바른 이메일 형식이 아니에요.'],
    'auth/weak-password': ['pw', '비밀번호는 6자 이상이어야 해요.'],
    'auth/invalid-credential': ['pw', '이메일 또는 비밀번호가 맞지 않아요.'],
    'auth/wrong-password': ['pw', '이메일 또는 비밀번호가 맞지 않아요.'],
    'auth/user-not-found': ['email', '가입되지 않은 이메일이에요.'],
    'auth/too-many-requests': ['pw', '시도가 너무 많아요. 잠시 후 다시 해 주세요.'],
    'auth/network-request-failed': ['pw', '네트워크 연결을 확인해 주세요.'],
    'permission-denied': ['', '권한이 없어요. 다시 로그인해 주세요.'],
  })[c] || ['', '문제가 생겼어요. 잠시 후 다시 시도해 주세요.'];
};

window.HWA = HWA;
