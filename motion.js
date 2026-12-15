(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=document.getElementById('pause');
  let preference=null;
  try{preference=sessionStorage.getItem('freezePortfolio')}catch{}
  function apply(paused) {
    if(paused){
      document.body.classList.add('entered');
      document.querySelectorAll('.revealed').forEach(node=>node.classList.remove('revealed'));
      document.getElementById('scene').getAnimations().forEach(a=>a.cancel());
    }
    document.body.classList.toggle('still',paused);
    pause.title=paused?'Play animations':'Pause animations';
    pause.setAttribute('aria-label',pause.title);
    pause.querySelector('svg').innerHTML=paused?'<path d="M7 4l12 8-12 8z" fill="currentColor"/>':'<path stroke-width="3.4" d="M8.5 6v12m7-12v12"/>';
    document.dispatchEvent(new Event('motionchange'));
  }
  apply(motion.matches||preference==='true');
  motion.addEventListener('change',()=>apply(motion.matches));
  const frozen=()=>document.body.classList.contains('still');
  pause.onclick=()=>{
    apply(!frozen());
    try{sessionStorage.setItem('freezePortfolio',String(frozen()))}catch{}
  };
  setTimeout(()=>document.body.classList.add('entered'),1200);
  const progress=document.getElementById('progress');
  const progressUpdate=()=>{progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')'};
  addEventListener('scroll',progressUpdate,{passive:true});
  new ResizeObserver(progressUpdate).observe(document.body);
  const io=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) if(isIntersecting) {
      if(!frozen()){
        target.classList.add('revealed');
        setTimeout(()=>target.classList.remove('revealed'),950);
      }
      io.unobserve(target);
    }
  },{rootMargin:'0px 0px 22px'});
  document.querySelectorAll('.head,.grid .card,.split h2,article,#about>div,#contact>*').forEach(el=>io.observe(el));
  document.querySelectorAll('.card').forEach(card=>{
    const leave=()=>{
      card.classList.remove('moving');
      ['--rx','--ry','--sx','--sy'].forEach(k=>card.style.removeProperty(k));
    };
    card.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||frozen()) return;
      const rc=card.getBoundingClientRect();
      const x=(e.clientX-rc.left)/rc.width;
      const y=Math.min(1,(e.clientY-rc.top)/(rc.width/1.77));
      card.classList.add('moving');
      card.style.setProperty('--rx',(0.5-y)*10+'deg');
      card.style.setProperty('--ry',(x-0.5)*14+'deg');
      card.style.setProperty('--sx',x*100+'%');
      card.style.setProperty('--sy',y*100+'%');
    });
    for(const ev of ['pointerleave','pointercancel','click'])card.addEventListener(ev,leave);
    document.addEventListener('motionchange',leave);
  });
  // A perspective view of a moving field of samples, inspired by speech waveforms.
  const canvas=document.getElementById('signal'), ctx=canvas.getContext('2d');
  if(!ctx)return;
  let frame=0,time=0,last=0,visible=false,width,height,focus=-1;
  function draw(){
    ctx.clearRect(0,0,width,height);
    for(let n=0;n<30;n++){
      const z=n/30,phase=z*2.5-time*.8;
      ctx.beginPath();
      for(let i=0;i<=158;i++){
        const u=i/158;
        const x=(u-.5)*(.83+z*.25)+.5;
        const amp=.08+.18*Math.exp(-80*(u-.3)**2)+.29*Math.exp(-110*(u-.6)**2)+.18*Math.exp(-88*(x-focus)**2);
        const v=Math.sin(u*20+phase)*.7+Math.sin(u*37+phase*2)*.32;
        const y=.4+z*.2+amp*v*Math.sin(u*Math.PI);
        ctx.lineTo(x*width,y*height);
      }
      ctx.strokeStyle='rgba(189,252,57,'+(.1+.54*z*z)+')';
      ctx.lineWidth=.7;
      ctx.stroke();
    }
  }
  function loop(now){
    frame=0;
    if(!visible||frozen()||document.hidden||document.querySelector('dialog[open]'))return;
    if(now-last>32){
      time+=Math.min(55,now-last)/1000;last=now;
      draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function start(){if(!frame)frame=requestAnimationFrame(loop)}
  new ResizeObserver(()=>{
    const scale=Math.min(2,devicePixelRatio);
    width=canvas.clientWidth;height=canvas.clientHeight;
    canvas.width=width*scale;canvas.height=height*scale;
    ctx.scale(scale,scale);draw();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas);
  canvas.onpointermove=e=>{if(!frozen())focus=e.offsetX/width};
  canvas.onpointerleave=()=>focus=-1;
  for(const ev of ['motionchange','visibilitychange'])document.addEventListener(ev,start);
  document.getElementById('detail').addEventListener('close',start);
})();
