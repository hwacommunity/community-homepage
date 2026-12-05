/* Firebase 웹 앱 설정
 * Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹) → SDK 설정 및 구성 → "구성" 값을 붙여 넣으세요.
 * 이 값들은 공개되어도 괜찮은 값이에요. 데이터 보호는 firestore.rules 가 맡아요.
 * 비워 두면(null) 체험 모드로 동작합니다: 이 브라우저에만 저장돼요.
 */
window.HWA_FIREBASE_CONFIG = null;
/* 예시
window.HWA_FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "....firebaseapp.com",
  projectId: "...",
  storageBucket: "....appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
*/
