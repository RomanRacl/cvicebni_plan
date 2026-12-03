// 1) Ve Firebase konzoli: Nastavení projektu → Obecné → Tvoje aplikace → Webová aplikace → Konfigurace.
// 2) Zkopíruj hodnoty sem místo null. Tyto údaje nejsou tajné, data chrání pravidla ve firestore.rules.
// Když necháš null, aplikace funguje bez účtu a data ukládá jen v zařízení.
window.FIREBASE_CONFIG = null;
/* Příklad:
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "lehci-na-kole.firebaseapp.com",
  projectId: "lehci-na-kole",
  storageBucket: "lehci-na-kole.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123"
};
*/
