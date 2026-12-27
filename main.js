const $ = id => document.getElementById(id);
const site = 'https://github.com/Manikantakoushik-1/';
const many = (n,render) => Array.from({length:n},(_,i)=>render(i)).join('');
function illustration(key) {
  let body='';
  switch(key){
    case 'stock':return '<img src="stocksense.png" alt="StockSense sales analytics dashboard using synthetic data">';
    case 'terra':return '<img src="terrain.png" alt="Concept illustration of a river crossing a city">';
    case 'think':
      body = many(49,i=>`<rect x="-119" y="-119" width="238" height="238" rx="78" transform="translate(${138+7.5*i} ${178+Math.cos(i*.085)*20}) rotate(${-38+i*2.4})" stroke="hsl(${12+i*.35} 100% ${48+i*.6}%)" stroke-width="1.6"/>`);break;
    case 'retail':return '<img src="retailiq-cover.webp?v=inr-1" alt="RetailIQ executive overview with synthetic revenue in Indian rupees, customer and product analytics">';
    case 'digits':
      body=many(3,j=>many(7,i=>`<text x="${26+i*93}" y="${93+j*107}" font-size="85" font-weight="700" fill="#15210e" opacity="${(i*3+j*7)%4*.2+.3}" transform="rotate(${i*4-12} ${26+i*93} ${93+j*107})">${(i*7+j*3)%10}</text>`));break;
    case 'voice':
      body=many(82,i=>{const a=15+Math.abs(Math.sin(i*.76)*Math.cos(i*.11))*139*Math.sin(i/82*Math.PI);return `<path d="M${i*8} ${180-a}v${2*a}" stroke="#62e1ff" stroke-width="4" opacity="${.45+.55*Math.sin(i/82*Math.PI)}"/>`});break;
  }
  return '<svg viewBox="0 0 640 360" aria-hidden="true" preserveAspectRatio="xMidYMid slice">'+body+'</svg>';
}
const work = [
  {name:'RetailIQ',art:'retail',status:'Released · v1.0.0 · Public demo',repo:'RetailIQ',demo:'https://manikantakoushik-1.github.io/Portfolio/retailiq/',release:'https://github.com/Manikantakoushik-1/RetailIQ/releases/tag/v1.0.0',stack:['FastAPI','PostgreSQL','React','TypeScript','Machine learning','Docker'],
   summary:'Full-stack retail intelligence: sales analytics, customer segmentation, churn prediction, customer value and product recommendations.',
   question:'How can retailers turn historical transactions into actionable customer insights?',
   intro:'I built a decision-support platform that validates and imports transaction data, reconciles sales and returns, and explores customer behavior through RFM segmentation and Customer 360 profiles. It includes product analytics, explainable churn risk, fixed-horizon spending forecasts, recommendations, campaign planning and model evaluation.',
   heading:'Engineering for correctness and reproducibility',
   detail:'The modular FastAPI backend uses PostgreSQL, SQLAlchemy and Alembic, with dataset-scoped queries, bounded pagination and versioned model artifacts. Native Python logistic regression, ridge regression and item co-occurrence ranking are evaluated against baselines using chronological splits. The React and TypeScript workspace includes accessible components, interactive charts and responsive layouts.',
   end:'The Docker-based private stack includes health and readiness probes, structured logs, read-only database access and GitHub Actions quality and deployment checks. Phase 10 local acceptance recorded 676 automated application tests. The public demo offers nine interactive screens using a deterministic synthetic snapshot; it requires no login, does not expose the private API or real customer records, and does not send campaigns. Full source, setup instructions, architecture and evidence are in the repository.'},
  {name:'StockSense',art:'stock',status:'Released · v1.0.0 · Public demo',repo:'StockSense',demo:'https://manikantakoushik-1.github.io/Portfolio/stocksense/',release:'https://github.com/Manikantakoushik-1/StockSense/releases/tag/v1.0.0',stack:['FastAPI','PostgreSQL','React','Redis','scikit-learn','Docker'],
   summary:'Sales analytics, evaluated demand forecasts and inventory replenishment scenarios using retail transaction data.',
   question:'What should a retailer reorder?',
   intro:'I built a retail intelligence workspace that transforms transaction CSVs into product rankings, daily forecasts and stock recommendations. The deterministic synthetic dataset includes 16,730 sales lines, 8,702 distinct orders, 12 products and 180 days, with native INR prices.',
   heading:'Keeping the forecasts accountable',
   detail:'Random Forest forecasting uses calendar, lag and rolling features with an 80/20 chronological holdout and seven-day seasonal-naive baseline. When the baseline performs better, the application warns users. Forecast jobs run through a persistent PostgreSQL queue and owner-scoped Redis cache. Inventory uses auditable stock movements and a periodic-review replenishment policy.',
   end:'The full-stack Docker release passed 65 backend tests and a Chromium integration check in GitHub Actions. The public demo exposes interactive sales analytics, 7/14/30-day precomputed forecasts, model evaluation and inventory scenarios using synthetic data. It does not host the private backend, accept uploads or modify stock.'},
  {name:'TerraShield AI',art:'terra',status:'Design stage · Major project',stack:['Sentinel-1','U-Net','OpenStreetMap'],
   summary:'A proposed flood mapping and route planning system using satellite radar imagery.',
   question:'How should a route planner handle uncertain flood maps?',
   intro:'Our three-person team designed a pipeline to identify likely flooded areas in Sentinel-1 radar images and overlay those predictions on an OpenStreetMap road network.',
   heading:'When the evidence is incomplete',
   detail:'The design pairs U-Net segmentation with uncertainty estimates. We proposed assigning higher costs to risky road segments and using Dijkstra or A* to compare possible routes. When the data cannot support a route, the system would flag the case for human review.',
   end:'This is a design-stage proposal. The cover is an illustration, and the routing method has yet to be validated for emergency use.'},
  {name:'ThinkTwice',art:'think',status:'Prototype',repo:'ThinkTwice',stack:['Python','LLM evaluation','Streamlit'],
   summary:'An evaluation tool that compares first answers with responses revised after feedback.',
   question:'Does a second attempt actually help?',
   intro:'I built a batch evaluator that runs each task once, then compares that result with a limited loop of critique and revision. Each run records the answers and scores in JSON.',
   heading:'Matching the test to the task',
   detail:'The evaluator uses Python assertions for code, numeric comparisons for calculation tasks and a model-based judge for open-ended responses. I used Streamlit to review where retries helped, where they failed and how many attempts they took.'},
  {name:'MNIST Generalization Study',art:'digits',status:'Experiment',repo:'MNIST-Generalization-Study',stack:['PyTorch','MNIST'],
   summary:'A study of when a handwritten digit classifier starts to overfit.',
   question:'What changes when the architecture stays fixed?',
   intro:'I adjusted the architecture of a digit classifier until it overfit the training data, then kept that architecture fixed to isolate the effects of regularization.',
   heading:'Comparing learning curves',
   detail:'I tracked training and validation performance while testing dropout, weight decay and data augmentation. The gap between the curves helped me see when gains on the training set failed to carry over to unseen digits.'},
  {name:'VaidyaAI',art:'voice',status:'Prototype',repo:'Vaidya_AI',stack:['Voice interface','Multilingual AI'],
   summary:'A voice-first health information prototype in Telugu, Hindi and English.',
   question:'Can people ask for information in a familiar language?',
   intro:'I built a multilingual prototype for spoken health information queries. It supports conversations in Telugu, Hindi and English.',
   heading:'Finding local services',
   detail:'The prototype combines the voice interface with a hospital finder. Its scope is general information and service discovery.'}
];
const cover = p => `<span class="cover ${p.art}">${illustration(p.art)}</span>`;
const tags = p => '<span class="tags">'+p.stack.map(s=>'<span>'+s+'</span>').join('')+'</span>';
const demoLink = p => '<a class="btn primary" href="'+p.demo+'" aria-label="Open '+p.name+' live demo">Live demo <span aria-hidden="true">↗</span></a>';
const repoLink = p => '<a class="btn" href="'+site+p.repo+'" aria-label="View '+p.name+' on GitHub"><svg aria-hidden="true"><use href="#github"/></svg> GitHub</a>';
const modal = $('detail');
let projectIndex=0;
work.forEach((p,i)=>{
  const card=document.createElement('button');
  card.className='card';
  card.setAttribute('aria-haspopup','dialog');
  card.setAttribute('aria-label','Read about '+p.name);
  card.innerHTML=cover(p)+`<span class="cardline"><span class="title">${p.name}</span><svg><use href="#plus"/></svg></span><span class="summary">${p.summary}</span>`+tags(p);
  card.onclick=()=>{
    projectIndex = i;
    $('story').innerHTML=`<div class="meta">${p.status}</div><h2 id="detail-title">${p.name}</h2>${cover(p)}${p.demo?'<div class="project-actions">'+demoLink(p)+repoLink(p)+'</div>':''}${tags(p)}<h3>${p.question}</h3><p>${p.intro}</p><h3>${p.heading}</h3><p>${p.detail}</p>${p.end?'<p>'+p.end+'</p>':''}${p.release?'<a class="release-link" href="'+p.release+'">Release notes · v1.0.0 <span aria-hidden="true">↗</span></a>':p.repo?'<a class="btn primary" href="'+site+p.repo+'"><svg><use href="#github"/></svg>View on GitHub</a>':''}`;
    if(!modal.open)modal.showModal();
    else {
      if(!document.body.classList.contains('still')) $('story').animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});
      $('close').focus({preventScroll:true});
    }
    modal.scrollTop=0;
  };
  const grid=$(i<3?'featured':'more');
  if(p.demo){
    const entry=document.createElement('article');
    entry.className='project-entry';
    entry.append(card);
    const actions=document.createElement('div');
    actions.className='project-actions';
    actions.innerHTML=demoLink(p)+repoLink(p);
    entry.append(actions);
    grid.append(entry);
  } else grid.append(card);
});
function browse(offset) {
  const cards = [...document.querySelectorAll('.card')];
  cards[(projectIndex + offset + cards.length) % cards.length].click();
}
$('prevProject').onclick=()=>browse(-1);
$('nextProject').onclick=()=>browse(1);
function dismiss() {
  if(modal.classList.contains('leaving')) return;
  if(document.body.classList.contains('still')) { modal.close(); return }
  modal.classList.add('leaving');
  setTimeout(()=>{modal.close(); modal.classList.remove('leaving')},180);
}
$('close').onclick=dismiss;
modal.addEventListener('cancel',event=>{event.preventDefault();dismiss()});
modal.onclick=e=>{if(e.target===modal)dismiss()};
$('all').onclick=()=>{
  const expand=$('more').hidden;
  $('more').hidden=!expand;
  $('all').setAttribute('aria-expanded',String(expand));
  $('all').innerHTML=expand?'Show fewer projects <svg viewBox="0 0 24 24"><path d="M4 12h16"/></svg>':'View all projects <svg><use href="#plus"/></svg>';
  if(expand) $('more').firstElementChild.focus({preventScroll:true});
  $(expand?'more':'projects').scrollIntoView({block:expand?'center':'start'});
};
const menu=$('menu'), nav=$('nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick=()=>{toggleMenu(!nav.classList.contains('open'));if(nav.classList.contains('open')) nav.firstElementChild.focus()};
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
const sections=[...document.querySelectorAll('main section')];
function activeLink(){
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  const current=atEnd?'contact':sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.32+32).pop()?.id||'home';
  for(const a of nav.children){
    if(a.hash==='#'+current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll',activeLink,{passive:true});
addEventListener('resize',activeLink);
activeLink();
let timer;
$('copy').onclick=async()=>{
  const email=document.querySelector('.mail a');
  try{await navigator.clipboard.writeText(email.textContent);$('feedback').textContent='Email copied'}
  catch{const range=document.createRange();range.selectNodeContents(email);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('feedback').textContent='Email selected. Use your device’s copy command.'}
  clearTimeout(timer);timer=setTimeout(()=>$('feedback').textContent='',3500);
};
