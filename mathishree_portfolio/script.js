(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glow = document.querySelector('.cursor-glow');
  const portrait = document.querySelector('.portrait-frame');
  const visual = document.querySelector('.hero-visual');
  const progress = document.querySelector('.progress');
  let px = innerWidth/2, py = innerHeight/2, gx = px, gy = py, raf = 0;
  if (glow && !reduced && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => { px=e.clientX; py=e.clientY; }, {passive:true});
    const follow = () => { gx += (px-gx)*.1; gy += (py-gy)*.1; glow.style.left=gx+'px'; glow.style.top=gy+'px'; raf=requestAnimationFrame(follow); };
    follow();
  } else if (glow) glow.hidden = true;

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (max > 0 ? scrollY/max*100 : 0) + '%';
  };
  addEventListener('scroll', updateScroll, {passive:true}); updateScroll();

  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), {threshold:.13, rootMargin:'0px 0px -35px 0px'});
  document.querySelectorAll('.reveal').forEach((el,i) => { el.style.transitionDelay = (i%4)*65+'ms'; revealObserver.observe(el); });

  const toggle = document.querySelector('.menu-toggle'), nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => { const open=nav.classList.toggle('open'); toggle.setAttribute('aria-expanded',String(open)); });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});
  }
  const navLinks = document.querySelectorAll('.nav-link');
  const activeObserver = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting) navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));
  }),{rootMargin:'-38% 0px -52% 0px'});
  document.querySelectorAll('main section[id]').forEach(s=>activeObserver.observe(s));

  // Responsive portrait tilt: pointer parallax on desktop, gentle device/touch tilt on mobile.
  if (visual && portrait && !reduced) {
    let targetX=0,targetY=0,currentX=0,currentY=0,dragging=false,startX=0,startY=0;
    const render = () => {
      currentX += (targetX-currentX)*.12; currentY += (targetY-currentY)*.12;
      portrait.style.transform = 'rotate(-4deg) perspective(900px) rotateX('+currentX+'deg) rotateY('+currentY+'deg)';
      if (Math.abs(targetX-currentX)>.08 || Math.abs(targetY-currentY)>.08) requestAnimationFrame(render);
    };
    const setTilt = (x,y) => {targetX=Math.max(-10,Math.min(10,y));targetY=Math.max(-14,Math.min(14,x));requestAnimationFrame(render);};
    if (matchMedia('(pointer:fine)').matches) {
      visual.addEventListener('pointermove',e=>{if(dragging)return;const r=visual.getBoundingClientRect();setTilt((e.clientX-r.left-r.width/2)/r.width*24,(e.clientY-r.top-r.height/2)/r.height*18);});
      visual.addEventListener('pointerleave',()=>{targetX=0;targetY=0;requestAnimationFrame(render);});
      visual.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;startX=e.clientX;startY=e.clientY;visual.setPointerCapture(e.pointerId);});
      visual.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;setTilt((e.clientX-startX)*.13,(e.clientY-startY)*-.1);setTimeout(()=>{targetX=0;targetY=0;requestAnimationFrame(render);},650);});
      visual.addEventListener('pointercancel',()=>{dragging=false;targetX=0;targetY=0;requestAnimationFrame(render);});
    } else {
      visual.addEventListener('touchstart',e=>{const t=e.touches[0];startX=t.clientX;startY=t.clientY;},{passive:true});
      visual.addEventListener('touchend',e=>{const t=e.changedTouches[0];setTilt((t.clientX-startX)*.08,(t.clientY-startY)*-.07);setTimeout(()=>{targetX=0;targetY=0;requestAnimationFrame(render);},550);},{passive:true});
    }
  }

  // Subtle pointer-responsive card depth, disabled for reduced-motion users.
  if (!reduced && matchMedia('(pointer:fine)').matches) document.querySelectorAll('.skill-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform='translateY(-7px) rotateX('+(-y*4)+'deg) rotateY('+(x*5)+'deg)';});
    card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'));
  });
})();