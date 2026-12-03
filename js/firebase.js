// Firebase: přihlášení (Google, e-mail) a Firestore. Načítá se jen když je vyplněný js/firebase-config.js.
const cfg=window.FIREBASE_CONFIG;
const $=id=>document.getElementById(id);
if(cfg){
  const V='10.12.2',base=`https://www.gstatic.com/firebasejs/${V}/`;
  try{
    const {initializeApp}=await import(base+'firebase-app.js');
    const A=await import(base+'firebase-auth.js');
    const F=await import(base+'firebase-firestore.js');
    const app=initializeApp(cfg),auth=A.getAuth(app);
    let fs;try{fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){fs=F.getFirestore(app)}
    // Firestore neumí pole v poli: vnořená pole uložíme jako {_a:[...]} a při čtení vrátíme zpět
    const enc=v=>Array.isArray(v)?v.map(x=>Array.isArray(x)?{_a:enc(x)}:enc(x)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>x!==undefined).map(([k,x])=>[k,enc(x)])):v;
    const dec=v=>Array.isArray(v)?v.map(dec):v&&typeof v==='object'?(Object.keys(v).length===1&&Array.isArray(v._a)?dec(v._a):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,dec(x)]))):v;
    const wrap=s=>({id:s.id,exists:s.exists(),data:()=>s.exists()?dec(s.data()):undefined,metadata:{fromCache:s.metadata.fromCache,hasPendingWrites:s.metadata.hasPendingWrites}});
    const mkDoc=path=>{const r=F.doc(fs,path);return{id:r.id,path,get:async()=>wrap(await F.getDoc(r)),set:v=>F.setDoc(r,enc(v)),update:v=>F.updateDoc(r,enc(v)),delete:()=>F.deleteDoc(r),
      onSnapshot:(n,e)=>F.onSnapshot(r,s=>n(wrap(s)),e),collection:p=>mkCol(path+'/'+p)}};
    const mkCol=path=>{const c=F.collection(fs,path);const q=x=>({docs:x.docs.map(wrap),size:x.size,empty:x.empty});return{path,doc:id=>mkDoc(path+'/'+(id||F.doc(c).id)),get:async()=>q(await F.getDocs(c)),
      add:async v=>{const r=await F.addDoc(c,enc(v));return mkDoc(path+'/'+r.id)},onSnapshot:(n,e)=>F.onSnapshot(c,x=>n(q(x)),e)}};
    const name=u=>u.displayName||(u.email||'').split('@')[0]||'Parťák';
    const fb=window.__fb={user:null,
      signOut:async()=>{await A.signOut(auth);try{localStorage.removeItem('lehci')}catch(e){}location.reload()},
      showLogin:()=>{$('login').hidden=false}};
    const msg=t=>{$('lgMsg').textContent=t};
    const err=e=>({'auth/invalid-credential':'Špatný e-mail nebo heslo.','auth/wrong-password':'Špatné heslo.','auth/user-not-found':'Účet neexistuje, zaregistruj se.','auth/email-already-in-use':'Účet s tímto e-mailem už existuje.','auth/weak-password':'Heslo musí mít aspoň 6 znaků.','auth/invalid-email':'Neplatný e-mail.','auth/popup-blocked':'Prohlížeč zablokoval okno, zkus to znovu.','auth/unauthorized-domain':'Tahle adresa není povolená ve Firebase (Authentication → Settings → Authorized domains).'}[e&&e.code]||('Chyba: '+(e&&e.code||e)));
    $('lgGoogle').onclick=async()=>{msg('');const p=new A.GoogleAuthProvider();try{await A.signInWithPopup(auth,p)}catch(e){if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')A.signInWithRedirect(auth,p);else msg(err(e))}};
    $('lgForm').onsubmit=async e=>{e.preventDefault();msg('');try{await A.signInWithEmailAndPassword(auth,$('lgMail').value.trim(),$('lgPass').value)}catch(x){msg(err(x))}};
    $('lgUp').onclick=async()=>{msg('');try{await A.createUserWithEmailAndPassword(auth,$('lgMail').value.trim(),$('lgPass').value)}catch(x){msg(err(x))}};
    $('lgReset').onclick=async()=>{const m=$('lgMail').value.trim();if(!m){msg('Napiš nejdřív e-mail.');return}try{await A.sendPasswordResetEmail(auth,m);msg('Odkaz na nové heslo je v e-mailu.')}catch(x){msg(err(x))}};
    $('lgLocal').onclick=()=>{try{localStorage.setItem('lehci-local','1')}catch(e){}$('login').hidden=true;window.__bridge.resolve()};
    let first=true;
    A.onAuthStateChanged(auth,u=>{
      if(u){fb.user={id:u.uid,name:name(u)};
        if(!first){location.reload();return}
        const P=window.__bridge.providers;
        P.db={doc:mkDoc,collection:mkCol};
        P.user={id:async()=>u.uid,me:async()=>({id:u.uid,name:name(u)}),profiles:async()=>({}),isOwner:async()=>true,canEdit:async()=>true,can:async()=>true};
        $('login').hidden=true;window.__bridge.resolve()}
      else{fb.user=null;let local=false;try{local=localStorage.getItem('lehci-local')==='1'}catch(e){}
        if(local)window.__bridge.resolve();else $('login').hidden=false}
      first=false});
  }catch(e){console.warn('Firebase se nepodařilo načíst, aplikace běží lokálně.',e);window.__bridge.resolve()}
}
