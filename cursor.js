(() => {
  const fine=matchMedia('(any-pointer:fine) and (any-hover:hover) and (forced-colors:none)');
  const root=document.documentElement, modal=document.getElementById('detail');
  const halo=document.createElement('span');
  halo.className='pointer-halo';
  halo.setAttribute('aria-hidden','true');
  document.body.append(halo);
  let x=0,y=0,px=0,py=0,frame=0,last=0,tracking=false;
  function reset(){
    tracking=false;
    cancelAnimationFrame(frame);
    frame=0;
    root.classList.remove('precise');
    halo.classList.remove('present','down');
  }
  function draw(time){
    const dt=Math.max(1,Math.min(60,time-last));
    last=time;
    const k=document.body.classList.contains('still')||halo.classList.contains('down')?1:1-Math.exp(-dt/38);
    px+=(x-px)*k;py+=(y-py)*k;
    const distance=Math.hypot(x-px,y-py);
    if(distance>12){px=x+(px-x)*12/distance;py=y+(py-y)*12/distance}
    if(distance<.25){px=x;py=y}
    halo.style.transform='translate3d('+px+'px,'+py+'px,0)';
    frame=distance>.25?requestAnimationFrame(draw):0;
  }
  function update(event){
    if(!fine.matches||event.pointerType!=='mouse'||event.clientX>=root.clientWidth||event.clientY>=root.clientHeight){
      reset();return;
    }
    x=event.clientX;y=event.clientY;
    const parent=modal.open?modal:document.body;
    if(halo.parentNode!==parent)parent.append(halo);
    const el=event.target;
    const mode=el.closest('#scene')?'orbit':el.closest('.card .cover')?'cover':
      el.closest('.btn.primary')?'primary':el.closest('a,button')?'action':'normal';
    if(halo.dataset.mode!==mode)halo.dataset.mode=mode;
    if(!tracking){
      tracking=true;px=x;py=y;
      halo.style.transform='translate3d('+x+'px,'+y+'px,0)';
      root.classList.add('precise');
      halo.classList.add('present');
    }
    if(!frame)frame=requestAnimationFrame(draw);
  }
  document.addEventListener('pointermove',update,{passive:true});
  document.addEventListener('pointerover',update,{passive:true});
  document.addEventListener('pointerdown',e=>{
    update(e);
    if(tracking)halo.classList.add('down');
  },true);
  document.addEventListener('pointerup',()=>halo.classList.remove('down'),true);
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)reset()});
  document.addEventListener('pointercancel',reset);
  document.addEventListener('keydown',e=>{if(e.key==='Tab')reset()});
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('blur',reset);
  fine.addEventListener('change',reset);
  new MutationObserver(()=>{
    if(!tracking)return;
    (modal.open?modal:document.body).append(halo);
    halo.classList.remove('down');
  }).observe(modal,{attributes:true,attributeFilter:['open']});
})();
