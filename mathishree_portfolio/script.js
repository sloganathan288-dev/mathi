(() => {
  // Entrance animation: keep the cover for a short beat and until page assets finish loading.
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const startedAt = performance.now();
    const dismiss = () => {
      const wait = Math.max(0, 1700 - (performance.now() - startedAt));
      setTimeout(() => {
        preloader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        setTimeout(() => preloader.remove(), 850);
      }, wait);
    };
    if (document.readyState === 'complete') dismiss();
    else window.addEventListener('load', dismiss, { once: true });
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glow = document.querySelector('.cursor-glow');
  const portrait = document.querySelector('.portrait-frame');
  const visual = document.querySelector('.hero-visual');
  const progress = document.querySelector('.progress');
  let px=innerWidth/2,py=innerHeight/2,gx=px,gy=py,trailStamp=0;
  let cursorRing=null;
  const finePointer=matchMedia('(pointer:fine)').matches;

  // Stronger visible mouse-follow effect: a soft purple aura, a crisp ring,
  // and small fading purple particles that follow the pointer across the page.
  if(finePointer&&!reduced){
    cursorRing=document.createElement('div');
    cursorRing.className='cursor-ring';
    Object.assign(cursorRing.style,{position:'fixed',left:'0',top:'0',width:'26px',height:'26px',border:'1px solid rgba(221,190,255,.9)',borderRadius:'50%',pointerEvents:'none',zIndex:'70',transform:'translate(-50%,-50%)',boxShadow:'0 0 22px rgba(189,145,255,.28)',transition:'width .2s,height .2s,background .2s',mixBlendMode:'screen'});
    document.body.appendChild(cursorRing);
    const move=e=>{
      px=e.clientX;py=e.clientY;
      if(glow){glow.style.left=px+'px';glow.style.top=py+'px';}
      if(cursorRing){cursorRing.style.left=px+'px';cursorRing.style.top=py+'px';}
      const now=performance.now();
      if(now-trailStamp>38){
        trailStamp=now;
        const dot=document.createElement('i');
        const size=3+Math.random()*5;
        Object.assign(dot.style,{position:'fixed',left:px+'px',top:py+'px',width:size+'px',height:size+'px',borderRadius:'50%',background:'rgba(194,145,255,.95)',boxShadow:'0 0 12px rgba(189,145,255,.9)',pointerEvents:'none',zIndex:'69',transform:'translate(-50%,-50%)',opacity:'.9',transition:'transform .65s ease,opacity .65s ease'});
        document.body.appendChild(dot);
        requestAnimationFrame(()=>{dot.style.transform='translate(-50%,-50%) scale(.1) translateY(15px)';dot.style.opacity='0';});
        setTimeout(()=>dot.remove(),700);
      }
    };
    addEventListener('pointermove',move,{passive:true});
    document.querySelectorAll('a,button,.skill-card').forEach(el=>{
      el.addEventListener('pointerenter',()=>{if(cursorRing){cursorRing.style.width='48px';cursorRing.style.height='48px';cursorRing.style.background='rgba(189,145,255,.12)';}});
      el.addEventListener('pointerleave',()=>{if(cursorRing){cursorRing.style.width='26px';cursorRing.style.height='26px';cursorRing.style.background='transparent';}});
    });
  } else if(glow) glow.hidden=true;

  const updateScroll=()=>{const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.width=(max>0?scrollY/max*100:0)+'%';};
  addEventListener('scroll',updateScroll,{passive:true});updateScroll();

  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}}),{threshold:.13,rootMargin:'0px 0px -35px 0px'});
  document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%4)*65+'ms';revealObserver.observe(el);});

  const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');
  if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});}

  const navLinks=document.querySelectorAll('.nav-link');
  const activeObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));}),{rootMargin:'-38% 0px -52% 0px'});
  document.querySelectorAll('main section[id]').forEach(s=>activeObserver.observe(s));

  // Portrait tracks mouse position continuously and springs back smoothly.
  if(visual&&portrait&&!reduced){
    let targetX=0,targetY=0,currentX=0,currentY=0,dragging=false,startX=0,startY=0,frame=0;
    const render=()=>{currentX+=(targetX-currentX)*.12;currentY+=(targetY-currentY)*.12;portrait.style.transform='rotate(-4deg) perspective(900px) rotateX('+currentX+'deg) rotateY('+currentY+'deg)';if(Math.abs(targetX-currentX)>.08||Math.abs(targetY-currentY)>.08)frame=requestAnimationFrame(render);};
    const setTilt=(x,y)=>{targetX=Math.max(-12,Math.min(12,y));targetY=Math.max(-17,Math.min(17,x));cancelAnimationFrame(frame);frame=requestAnimationFrame(render);};
    if(finePointer){
      visual.addEventListener('pointermove',e=>{if(dragging)return;const r=visual.getBoundingClientRect();setTilt((e.clientX-r.left-r.width/2)/r.width*32,(e.clientY-r.top-r.height/2)/r.height*24);});
      visual.addEventListener('pointerleave',()=>setTilt(0,0));
      visual.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;startX=e.clientX;startY=e.clientY;visual.setPointerCapture(e.pointerId);});
      visual.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;setTilt((e.clientX-startX)*.16,(e.clientY-startY)*-.13);setTimeout(()=>setTilt(0,0),700);});
      visual.addEventListener('pointercancel',()=>{dragging=false;setTilt(0,0);});
    }else{
      visual.addEventListener('touchstart',e=>{const t=e.touches[0];startX=t.clientX;startY=t.clientY;},{passive:true});
      visual.addEventListener('touchend',e=>{const t=e.changedTouches[0];setTilt((t.clientX-startX)*.1,(t.clientY-startY)*-.09);setTimeout(()=>setTilt(0,0),600);},{passive:true});
    }
  }
  if(!reduced&&finePointer)document.querySelectorAll('.skill-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform='translateY(-8px) perspective(650px) rotateX('+(-y*7)+'deg) rotateY('+(x*8)+'deg)';});
    card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'));
  });
})();