(() => {
  const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');
  if(!ctx){
    studioFallback();
    return;
  }
  function studioFallback(){canvas.parentElement.querySelector('.art img').src='portrait.png'}
  const studio=canvas.parentElement, controls=document.getElementById('controls');
  const still=()=>document.body.classList.contains('still');
  const dialog=document.getElementById('detail');
  const {PI,sin,cos,hypot,min,max,pow}=Math, tau=2*PI;
  let seed=52;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const clamp=(v,a,b)=>min(b,max(a,v));
  const unit=a=>{const l=hypot(...a);return a.map(v=>v/l)};
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  const center=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.16*sin(3*t)];
  // Each sample carries world position, outward normal and a light coefficient.
  function trefoil(small){
    const points=[],cols=small?255:456,rows=small?60:100;
    for(let j=0;j<cols;j++){
      const t=tau*j/cols;
      const c=center(t), tangent=unit(center(t+.001).map((v,k)=>v-c[k]));
      const n=unit(cross(tangent,[0,0,1])),b=cross(tangent,n);
      for(let k=0;k<rows;k++){
        const v=k*tau/rows;
        const theta=v+t*2+.17*sin(5*t+2*v);
        const normal=n.map((a,i)=>cos(theta)*a+sin(theta)*b[i]);
        const radius=.718+.05*cos(6*v-3*t)+.044*sin(8*v+2*t)+.06*cos(3*t);
        const sparkle=k%10===0?1.58:.85;
        const intensity=(.58+.42*cos(5*v+4*t)**2)*sparkle*(.8+random()*.36);
        points.push(...c.map((a,i)=>(a+radius*normal[i])*.263),...normal,intensity);
      }
    }
    return new Float32Array(points);
  }
  function planet(small){
    const p=[],N=small?86:152;
    for(let k=1;k<N;k++){
      const a=(k/N-.5)*PI, n=Math.round(2*N*cos(a));
      for(let j=0;j<n;j++){
        const v=tau*j/n+.18*sin(a*7);
        const x=cos(a)*cos(v),y=sin(a),z=cos(a)*sin(v);
        const f=sin(8*x-3*z)*cos(7*y+z)+sin(6*z-5*y)+.54*sin(17*x+4*y)*cos(11*z-6*y);
        const r=.8+.027*f;
        p.push(r*x,r*y,r*z,x,y,z,(f>.22?1.02:.23)*(.7+random()*.65));
      }
    }
    return new Float32Array(p);
  }
  const stars=Array.from({length:610},()=>[random()*tau,.75+random()*.77,random()*2-1,random(),random()*tau]);
  const nodes=Array.from({length:68},(_,i)=>{
    const y=2*(i+.5)/68-1, r=Math.sqrt(1-y*y),a=2.4*i;
    return [r*cos(a)*.91,y*.91,r*sin(a)*.91];
  });
  const edges=[];
  for(let i=0;i<nodes.length;i++) for(let j=0;j<i;j++){
    if(hypot(...nodes[i].map((v,k)=>v-nodes[j][k]))<.52)edges.push([i,j]);
  }
  let active='knot',width,height,dpr,scale,cx,cy,points,raster,small;
  let clock=0,drag=null,yaw=0,pitch=0,roll=0,ox=0,oy=0,tx=0,ty=0,speedX=0,speedY=0;
  let frame=0,last=0,visible=true,slow=0;
  const cache={};
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    small=w<440;
    dpr=min(small?2:1.65,max(1.35,devicePixelRatio),1150/max(w,h));
    width=canvas.width=Math.round(w*dpr);height=canvas.height=Math.round(h*dpr);
    scale=min(width*.44,height*.427);cx=width*.5;cy=height*.46;
    if(innerWidth<=670){scale=min(width,height)*.417;cx=width*.50;cy=height*.5}
    raster=ctx.createImageData(width,height);
    draw();start();
  }
  function getShape(){
    const key=active+(small?'small':'large');
    return cache[key]||=active==='knot'?trefoil(small):planet(small);
  }
  // Camera basis for perspective projection. Normals rotate with the surface.
  function basis(ax,ay,az){
    const a=cos(ax),b=sin(ax),c=cos(ay),d=sin(ay),e=cos(az),f=sin(az);
    return [e*c,e*d*b-f*a,e*d*a+f*b,f*c,f*d*b+e*a,f*d*a-e*b,-d,c*b,c*a];
  }
  function project(m,x,y,z){
    const depth=m[6]*x+m[7]*y+m[8]*z, s=scale/(1-.158*depth);
    return [cx+s*(m[0]*x+m[1]*y+m[2]*z),cy+s*(m[3]*x+m[4]*y+m[5]*z),depth];
  }
  // A soft moving light around the pointer brings nearby strands into focus.
  let pointerX=0,pointerY=0,pointerLight=0,lightTarget=0;
  const plane=document.createElement('canvas'),surface=plane.getContext('2d');
  function renderSurface(m){
    const [a,b,c,d,e,f,g,h,i]=m;
    const data=raster.data;data.fill(0);
    const factor=clamp(scale/445,.38,1.2)*(small?1.13:1.03);
    const q=points,spotRadius=1/(scale*scale*.17);
    for(let k=0;k<q.length;k+=7){
      const x=q[k],y=q[k+1],z=q[k+2],nx=q[k+3],ny=q[k+4],nz=q[k+5];
      const depth=g*x+h*y+i*z;
      const s=scale/(1-.158*depth);
      const u=cx+s*(a*x+b*y+c*z),v=cy+s*(d*x+e*y+f*z);
      if(u<2||u>=width-3||v<2||v>=height-3)continue;
      const front=g*nx+h*ny+i*nz;
      const diffuse=max(0,-.36*(a*nx+b*ny+c*nz)-.63*(d*nx+e*ny+f*nz)+.68*front);
      const edge=1-Math.abs(front);
      const light=(.32+.64*diffuse+.55*edge*edge)*(front<-.06?.22:1);
      const distance=((u-pointerX)**2+(v-pointerY)**2)*spotRadius;
      const highlight=distance<1?pointerLight*(1-distance)**2:0;
      const gain=(.81+.46*depth)*q[k+6]*light*factor*(1+1.7*highlight);
      const px=u|0,py=v|0,fx=u-px,fy=v-py;
      const green=520*gain,red=green*(.58+diffuse*.2),blue=green*(.04+.14*diffuse+.27*highlight);
      let index=(py*width+px)*4;
      for(let row=-1;row<=2;row++){
        const dy=fy-row;
        let offset=index+4*(row*width-1);
        for(let col=-1;col<=2;col++,offset+=4){
          const dx=fx-col;
          const weight=1-(dx*dx+dy*dy)*.39;
          if(weight<=0)continue;
          const value=weight*weight;
          data[offset]+=red*value;
          data[offset+1]+=green*value;
          data[offset+2]+=blue*value;
          data[offset+3]=255;
        }
      }
    }
    if(plane.width!==width||plane.height!==height){plane.width=width;plane.height=height}
    surface.putImageData(raster,0,0);
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(plane,0,0);
    ctx.globalCompositeOperation='source-over';
  }
  function starfield(m){
    ctx.fillStyle='#ccff65';
    for(const [t,r,z,size,phase] of stars){
      const u=t+clock*(.024+.026*size);
      const [x,y,depth]=project(m,r*cos(u),r*sin(u),z);
      const s=(.4+1.25*size)*dpr;
      const dist=hypot(x-cx,y-cy)/scale;
      ctx.globalAlpha=clamp((.42+.17*depth+.2*sin(phase+clock))*min(1,(1.48-dist)*2.8),0,.85);
      ctx.fillRect(x,y,s,s);
    }
    ctx.globalAlpha=1;
  }
  function spark(x,y,r){
    const light=ctx.createRadialGradient(x,y,0,x,y,7*r);
    light.addColorStop(0,'#efffb7');light.addColorStop(.14,'#d5ff70');light.addColorStop(.25,'#bdff454d');light.addColorStop(1,'#b7ff3600');
    ctx.fillStyle=light;ctx.fillRect(x-7*r,y-7*r,14*r,14*r);
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle='#faffde';ctx.fill();
  }
  function orbit(index,front){
    const theta=(index?-.51:.32)+.07*sin(clock*.23+index)+roll;
    const m=basis((index?1.22:1.33)+oy+pitch*.65,ox+yaw*.25,theta);
    const radius=small?(index?1.10:.96):(index?1.18:1.05);
    const position=t=>project(m,radius*cos(t),radius*sin(t),0);
    const limit=active==='portrait'?.66:.82;
    const canSee=([x,y,z])=>(z>=0)===front&&(front||hypot(x-cx,y-cy)>limit*scale);
    let move=true;
    ctx.beginPath();
    for(let j=0;j<=240;j++){
      const p=position(tau*j/240);
      if(!canSee(p)){move=true;continue}
      if(move)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);
      move=false;
    }
    ctx.lineWidth=dpr*.74;
    ctx.strokeStyle=front?'#d2ff8060':'#b5f95c32';ctx.stroke();
    const t=clock*(index?-.33:.42)+(index?2.64:.32);
    for(let j=0;j<2;j++){
      const u=t+j*PI,p=position(u);
      if(!canSee(p))continue;
      for(let k=0;k<38;k++){
        const f=1-k/38,trail=position(u+(index?1:-1)*k*.009);
        if(!canSee(trail))continue;
        ctx.fillStyle='rgba(212,255,113,'+(.8*f)+')';
        ctx.beginPath();ctx.arc(trail[0],trail[1],(.24+f*.9)*dpr,0,tau);ctx.fill();
      }
      spark(p[0],p[1],(front?2.7:1.6)*dpr*(small?.62:1));
    }
  }
  function network(m){
    const graph=nodes.map(node=>project(m,...node));
    ctx.lineWidth=.8*dpr;
    for(const [i,j] of edges){
      const a=graph[i],b=graph[j];
      ctx.strokeStyle='rgba(205,255,122,'+(.21+.1*(a[2]+b[2]))+')';
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
    graph.forEach(([x,y,z],j)=>{if(z>0)spark(x,y,dpr*(1.15+z+.45*sin(clock*1.6+j)))});
  }
  function draw(){
    if(!raster)return;
    const knot=active==='knot';
    const m=basis(pitch+oy+(knot?.27+.28*sin(clock*.26):.21),yaw+ox+(knot?.25*sin(clock*.32):clock*.24),roll+(knot?-.49+clock*.105:-.3));
    ctx.clearRect(0,0,width,height);
    starfield(basis(pitch*.5+oy,ox+yaw*.5,clock*.015));
    orbit(0,false);orbit(1,false);
    if(active!=='portrait'){
      points=getShape();renderSurface(m);
      if(active==='globe')network(m);
    }
    orbit(0,true);orbit(1,true);
  }
  function animate(now){
    frame=0;
    if(still()||!visible||document.hidden||dialog.open)return;
    if(now-last>=(small?31:22)){
      const dt=min(.08,(now-last)/1000);last=now;
      // Step down the sampling density if rendering consistently falls behind.
      if(!small&&active!=='portrait'){
        slow=dt>.053?slow+1:max(slow-1,0);
        if(slow>=18){small=true;slow=0}
      }
      clock+=dt;
      if(!drag){
        yaw+=speedX*dt;pitch+=speedY*dt;
        speedX*=Math.exp(-4.6*dt);speedY*=Math.exp(-4.6*dt);
      }
      const ease=1-Math.exp(-5.5*dt);
      pointerLight+=(lightTarget-pointerLight)*ease;
      ox+=(tx-ox)*ease;oy+=(ty-oy)*ease;
      draw();
    }
    start();
  }
  function start(){if(!frame&&!still()&&visible)frame=requestAnimationFrame(animate)}
  function reset(){
    drag=null;speedX=speedY=yaw=pitch=roll=tx=ty=ox=oy=clock=0;
    draw();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,t:e.timeStamp};
    speedX=speedY=0;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(!still()){
      pointerX=e.offsetX*dpr;pointerY=e.offsetY*dpr;lightTarget=1;
    }
    if(drag){
      const dx=(e.clientX-drag.x)*4/canvas.clientWidth,dy=(e.clientY-drag.y)*4/canvas.clientWidth;
      const dt=max(12,e.timeStamp-drag.t)/1000;
      speedX=clamp(dx/dt,-2.8,2.8);speedY=clamp(-dy/dt,-2.8,2.8);
      yaw+=dx;pitch-=dy;
      drag={x:e.clientX,y:e.clientY,t:e.timeStamp};
      if(still())draw();
    }else if(e.pointerType!=='touch'&&!still()){
      tx=.68*(e.offsetX/canvas.clientWidth-.5);ty=-.56*(e.offsetY/canvas.clientHeight-.5);
    }
  });
  canvas.onpointerleave=()=>{tx=ty=lightTarget=0};
  canvas.onlostpointercapture=e=>{if(drag&&e.timeStamp-drag.t>90)speedX=speedY=0;drag=null;tx=ty=0};
  canvas.ondblclick=reset;
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home'){reset();e.preventDefault();return}
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();speedX=speedY=0;
    yaw+=.21*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    pitch+=.21*((e.key==='ArrowUp')-(e.key==='ArrowDown'));draw();
  });
  canvas.title='Drag to rotate · Double-click to reset';
  const choices=[...controls.querySelectorAll('[data-shape]')];
  choices.forEach(button=>button.onclick=()=>{
    if(button.dataset.shape===active){reset();return}
    active=button.dataset.shape;
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const portrait=studio.querySelector('.art img');
    if(active==='portrait'&&!portrait.hasAttribute('src'))portrait.src='portrait.png';
    studio.classList.toggle('portrait',active==='portrait');
    canvas.setAttribute('aria-label',button.getAttribute('aria-label')+'. Drag or use arrow keys to rotate. Press Home to reset.');
    reset();
    if(!still())canvas.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'none'}],{duration:460,easing:'ease-out'});
  });
  canvas.hidden=false;controls.hidden=false;
  resize();studio.classList.add('ready');
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(studio);
  document.addEventListener('visibilitychange',start);
  document.addEventListener('motionchange',()=>{lightTarget=pointerLight=speedX=speedY=0;start()});
  dialog.addEventListener('close',start);
})();
