// Lehčí na kole — vizuální efekty: pozadí, částice, odhalování, vlnky, přechody
(function(){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(pointer:fine)').matches;
  // živé pozadí
  const bg=document.createElement('div');bg.className='bgfx';bg.setAttribute('aria-hidden','true');bg.innerHTML='<i></i><i></i><i></i><i></i>';document.body.prepend(bg);
  // horní lišta při posunu
  let sc=false;addEventListener('scroll',()=>{const s=scrollY>8;if(s!==sc){sc=s;document.body.classList.toggle('scrolled',s)}},{passive:true});
  // trasa na palubní desce se nakreslí jen poprvé
  setTimeout(()=>{const r=document.getElementById('route');r&&r.classList.add('drawn')},3200);
  // částice v palubní desce (vítr a jiskry)
  const hc=document.querySelector('.hcard');
  if(hc&&!RM){const w=document.createElement('div');w.className='hfx';const c=document.createElement('canvas');w.appendChild(c);hc.prepend(w);const x=c.getContext('2d');let W=0,H=0,dpr=1,P=[];
    const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=hc.clientWidth;H=hc.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};
    const mk=i=>({x:Math.random()*W,y:Math.random()*H,v:.4+Math.random()*1.6,l:8+Math.random()*40,a:.05+Math.random()*.18,dot:i%4===0,c:i%5===0?'198,244,50':i%3===0?'60,200,255':'255,138,61'});
    new ResizeObserver(()=>{size();P=Array.from({length:Math.round(Math.min(60,W/7))},(_,i)=>mk(i))}).observe(hc);
    let last=0;const tick=t=>{requestAnimationFrame(tick);if(document.hidden||!hc.offsetParent||t-last<30)return;last=t;x.clearRect(0,0,W,H);
      for(const p of P){p.x-=p.v;if(p.x<-p.l){p.x=W+p.l;p.y=Math.random()*H}
        if(p.dot){x.fillStyle=`rgba(${p.c},${p.a*2})`;x.beginPath();x.arc(p.x,p.y,1.2,0,7);x.fill()}
        else{const g=x.createLinearGradient(p.x,0,p.x+p.l,0);g.addColorStop(0,`rgba(${p.c},${p.a})`);g.addColorStop(1,`rgba(${p.c},0)`);x.strokeStyle=g;x.lineWidth=1;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x+p.l,p.y);x.stroke()}}};
    requestAnimationFrame(tick);
    if(FINE){hc.addEventListener('pointermove',e=>{const r=hc.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;hc.style.transform=`perspective(900px) rotateY(${px*5}deg) rotateX(${-py*5}deg)`});
      hc.addEventListener('pointerleave',()=>{hc.style.transform=''})}}
  // odhalování karet při posunu
  if(!RM&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
    const tag=el=>{if(el.classList&&el.classList.contains('card')&&!el.classList.contains('rv')&&!el.closest('.wk,.overlay,.sheet,.onb,.login')){el.classList.add('rv');io.observe(el)}};
    document.querySelectorAll('.card').forEach(tag);
    new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1){tag(n);n.querySelectorAll&&n.querySelectorAll('.card').forEach(tag)}}))).observe(document.querySelector('main'),{childList:true,subtree:true})}
  // světlo pod prstem/kurzorem na kartách
  document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
  document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');c.classList.add('lit');setTimeout(()=>c.classList.remove('lit'),700)}
    // vlnka na tlačítkách
    const b=e.target.closest&&e.target.closest('.btn,.seg button,nav button,.gchip,.x');if(b&&!RM){const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),700)}
    // jemná vibrace na Androidu
    if(b&&(b.matches('nav button')||b.matches('.btn:not(.ghost)'))){try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}},{passive:true});
  // směr přechodu mezi záložkami
  const nav=document.querySelector('nav');if(nav)nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const all=[...nav.querySelectorAll('button')],cur=all.findIndex(x=>x.getAttribute('aria-selected')==='true'),nx=all.indexOf(b);document.documentElement.dataset.dir=nx>=cur?'r':'l'},true);
})();
