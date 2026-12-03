// 1) Ve Firebase konzoli: Nastavení projektu → Obecné → Tvoje aplikace → Webová aplikace → Konfigurace.
// 2) Zkopíruj hodnoty sem místo null. Tyto údaje nejsou tajné, data chrání pravidla ve firestore.rules.
// Když necháš null, aplikace funguje bez účtu a data ukládá jen v zařízení.
window.FIREBASE_CONFIG = null;
/* Příklad:
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAEs_Rs0-pnoKAw23ol54JWgadE5kj_rtw",
  authDomain: "cvicebniplan.firebaseapp.com",
  projectId: "cvicebniplan",
  storageBucket: "cvicebniplan.firebasestorage.app",
  messagingSenderId: "959831861333",
  appId: "1:959831861333:web:f90e8cbf95fc4d5b8c4cdc"
  measurementId: "G-MNQD76R5NL"
};
*/
