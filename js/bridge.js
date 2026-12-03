// Most mezi aplikací a službami prohlížeče/Firebase.
// Aplikace volá claude.use('db' | 'user' | 'downloads' | 'dictation' | ...) a dostane objekt nebo null.
(function(){
  const providers={};let done;const ready=new Promise(r=>done=r);
  window.__bridge={providers,ready,resolve:()=>done()};
  // Stahování souborů (zálohy, CSV, report, kalendář)
  providers.downloads={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return{status:'saved'}}};
  // Diktování přes Web Speech API (Chrome, Edge, Android)
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){let rec=null,act=false;const fin=new Set(),par=new Set(),st=new Set();const emit=(s,x)=>s.forEach(f=>{try{f(x)}catch(e){}});
    providers.dictation={active:()=>act,
      start:()=>new Promise((res,rej)=>{try{rec=new SR();rec.lang='cs-CZ';rec.continuous=true;rec.interimResults=true;
        rec.onstart=()=>{act=true;emit(st,{state:'listening'});res()};
        rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal){emit(fin,{text:' '+r[0].transcript.trim()});emit(par,{text:''})}else emit(par,{text:r[0].transcript})}};
        rec.onerror=e=>{if(!act)rej({code:e.error==='not-allowed'?'not_granted':'upstream_error'})};
        rec.onend=()=>{act=false;emit(st,{state:'idle',reason:'stopped'})};rec.start();emit(st,{state:'starting'})}catch(e){rej({code:'unavailable'})}}),
      stop:async()=>{try{rec&&rec.stop()}catch(e){}},
      onFinal:f=>{fin.add(f);return()=>fin.delete(f)},onPartial:f=>{par.add(f);return()=>par.delete(f)},onState:f=>{st.add(f);return()=>st.delete(f)}}}
  window.claude={use:async name=>{await Promise.race([ready,new Promise(r=>setTimeout(r,9000))]);return providers[name]||null}};
  // Bez nastaveného Firebase hned pokračujeme lokálně
  if(!window.FIREBASE_CONFIG)done();
})();
