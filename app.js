'use strict';
const scenes=[...document.querySelectorAll('[data-stage]')], names=['About','Experience','Results','Selected work','Expertise','Contact'], label=document.getElementById('section-label'), progress=document.getElementById('progress-fill'), hint=document.getElementById('scroll-hint'), folio=document.getElementById('folio'), reduce=matchMedia('(prefers-reduced-motion: reduce)'), contents=document.getElementById('contents'), menu=document.getElementById('menu-toggle'), panel=document.getElementById('project-panel'), work=document.querySelector('.work'), skillInfo=document.getElementById('skill-info'), transit=document.getElementById('transit');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
let current=-1,position=0,target=0,frame=0,selected=0,activeSkill=0,measureDirty=true,rects=[],motion=null,queuedTarget=null;
const TRANSITION_MS=420;
const TRAVEL=22;
document.documentElement.classList.add("deck-mode");
const projects=[
 {title:'SEO & Organic Growth',client:'Britannica Overseas Group + Clients',metrics:[['6','brands managed'],['62+','first-page keywords']],challenge:'Improve organic visibility across brands in education, healthcare and IT.',actions:['Managed SEO across six brands using keyword research and competitor analysis.','Optimized metadata, headings, content and internal links.','Addressed crawl errors, indexing issues and site speed.','Monitored results using Google Search Console and Google Analytics.'],results:'Organic clicks increased from 1,500 to 2,000+ and impressions from 100K to 250K+. Ranked 62+ keywords on Google’s first page.'},
 {title:'E-commerce & Marketplace Operations',client:'Groom Canine | Shop Canine',metrics:[],challenge:'Establish a digital presence for grooming services and pet products across websites and marketplaces.',actions:['Developed WordPress websites for grooming services and e-commerce.','Optimized product descriptions, page metadata and keywords.','Managed listings across Amazon, Flipkart and Blinkit.','Handled catalog optimization, pricing updates and inventory management.'],results:'Built a multi-platform sales ecosystem supporting product discoverability and conversions.'},
 {title:'Website Development & Organic Acquisition',client:'My MBBS Admission',metrics:[['1.48K','organic clicks'],['163K','impressions · first 28 days']],challenge:'Build a responsive educational website with a foundation for organic acquisition.',actions:['Designed and developed a responsive, SEO-optimized website.','Researched keywords and competitors for content strategy.','Optimized metadata, headings, internal links and technical performance.','Submitted the sitemap and monitored Google Search Console.'],results:'Generated 1.48K organic clicks and 163K impressions within the first 28 days.'},
 {title:'Social Media & Brand Communication',client:'Britannica Overseas Group + Clients',metrics:[],challenge:'Strengthen brand visibility and communicate consistently across digital channels.',actions:['Supported content planning, creative development and social media management.','Collaborated across content, design and paid marketing activities.','Contributed to integrated digital marketing campaigns.'],results:'Supported coordinated brand communication and digital marketing activities across business units.'},
];
// Original evidence filenames and captions recovered from the prior portfolio.
const mediaBase='https://dev-panchal-portfolio.netlify.app/images/';
const evidence=[
 [['mob1.png','Keyword: Gangrene treatment'],['mob3.png','Keyword: Cyprus student visa'],['mob2.png','Keyword: AIIMS Delhi online registration']],
 [['groom1.png','Grooming service website — cat bath page'],['groom2.png','Shop Canine — storefront homepage'],['groom3.png','Pet fashion product catalog — editor view'],['groom4.png','Pet fashion product category — live storefront'],['groom5.png','Marketplace product listings']],
 [['mymbbs1.png','Google Search Console — organic performance trend'],['mymbbs3.png','Google Search Console — query report'],['mymbbs2.png','My MBBS Admission — homepage'],['mymbbs4.png','University listing and discovery page'],['mymbbs5.png','Website navigation and footer'],['mymbbs6.png','About page and website content']],
 [['social1.png','E-commerce web development campaign creative'],['social3.png','Children’s Day social media creative'],['social2.png','Diwali campaign and service promotion'],['social4.png','Diwali greeting creative'],['social5.jpg','Office deep-cleaning promotional creative'],['social6.jpg','Chair-cleaning service creative'],['social7.mp4','Social media video — original work 1'],['social8.mp4','Social media video — original work 2'],['social9.png','Maha Shivratri greeting creative']]
];
const isVideo=file=>file.endsWith('.mp4');
const mediaUrl=file=>mediaBase+file;
const thumbUrl=file=>'media/thumbs/'+file.replace(/\.[^.]+$/,'')+'.webp';
const displayUrl=file=>isVideo(file)?mediaUrl(file):'media/full/'+file.replace(/\.[^.]+$/,'')+'.webp';
const mediaDialog=document.createElement('dialog');
mediaDialog.className='media-dialog';
mediaDialog.setAttribute('aria-labelledby','media-title');
mediaDialog.innerHTML='<header class="media-head"><div><p id="media-client"></p><h2 id="media-title"></h2></div><button type="button" class="media-close" aria-label="Close viewer">Close ×</button></header><div class="media-display"><img id="media-image" alt="" hidden><video id="media-video" controls playsinline preload="none" hidden></video><button type="button" class="media-play" hidden>▶ Play video</button><p id="media-status" role="status" hidden>Original media is unavailable.</p></div><footer class="media-controls"><button type="button" id="media-prev">Previous</button><span id="media-count" aria-live="polite"></span><button type="button" id="media-next">Next</button><a id="media-original" target="_blank" rel="noopener noreferrer">Open original</a></footer><div class="media-picker" aria-label="Choose evidence"></div>';
document.body.append(mediaDialog);
const mediaImg=mediaDialog.querySelector('#media-image'),mediaVideo=mediaDialog.querySelector('#media-video'),mediaStatus=mediaDialog.querySelector('#media-status'),mediaPicker=mediaDialog.querySelector('.media-picker'),mediaTitle=mediaDialog.querySelector('#media-title'),mediaCount=mediaDialog.querySelector('#media-count'),mediaOriginal=mediaDialog.querySelector('#media-original'),mediaPrev=mediaDialog.querySelector('#media-prev'),mediaNext=mediaDialog.querySelector('#media-next');
const mediaPlay=mediaDialog.querySelector('.media-play');
let mediaProject=0,mediaIndex=0,mediaTrigger=null;
mediaPlay.addEventListener('click',()=>{mediaPlay.textContent='Loading…';mediaVideo.play().catch(()=>{mediaPlay.textContent='▶ Retry video';mediaStatus.hidden=false;mediaStatus.textContent='Playback did not start. Try again or use Open original.'})});
mediaVideo.addEventListener('playing',()=>{mediaPlay.hidden=true;mediaStatus.hidden=true});
mediaVideo.addEventListener('ended',()=>{mediaPlay.textContent='▶ Replay video';mediaPlay.hidden=false});
function clearMedia(){mediaVideo.pause();mediaVideo.removeAttribute('src');mediaVideo.load();mediaImg.removeAttribute('src');mediaImg.hidden=true;mediaVideo.hidden=true;mediaStatus.hidden=true;mediaPlay.hidden=true;mediaPlay.textContent='▶ Play video';mediaImg.classList.remove('zoomed')}
function mediaError(){mediaStatus.hidden=false;mediaStatus.textContent='The original media could not be loaded. Try opening the original file.'}
mediaImg.addEventListener('error',mediaError);mediaVideo.addEventListener('error',mediaError);
mediaImg.addEventListener('click',()=>mediaImg.classList.toggle('zoomed'));
function renderMedia(){
 clearMedia();
 const list=evidence[mediaProject], [file,caption]=list[mediaIndex],url=mediaUrl(file);
 mediaTitle.textContent=caption;
 mediaDialog.querySelector('#media-client').textContent=projects[mediaProject].client;
 mediaCount.textContent=(mediaIndex+1)+' of '+list.length;
 mediaOriginal.href=url;
 mediaPrev.disabled=mediaIndex===0;mediaNext.disabled=mediaIndex===list.length-1;
 if(isVideo(file)){mediaVideo.hidden=false;mediaVideo.preload='none';mediaVideo.src=url;mediaPlay.hidden=false;}else{mediaImg.hidden=false;mediaImg.alt=caption;mediaImg.src=displayUrl(file);}
 mediaPicker.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-current',i===mediaIndex?'true':'false')});
}
function mediaTile(file,caption,index,compact=false){
 const button=document.createElement('button');
 button.type='button';button.className='media-tile';button.setAttribute('aria-label',(isVideo(file)?'Play ':'View ')+caption);
 if(isVideo(file)){const preview=document.createElement('span');preview.className='video-tile';preview.textContent='▶';button.append(preview)}
 else{const img=document.createElement('img');img.alt=caption;img.loading='lazy';img.decoding='async';img.width=320;img.height=240;img.addEventListener('error',()=>{img.hidden=true;button.classList.add('media-missing')},{once:true});img.src=thumbUrl(file);button.append(img)}
 const label=document.createElement('span');label.className='media-caption';label.textContent=caption;button.append(label);return button;
}
function openMedia(n,index,trigger){
 mediaProject=n;mediaIndex=index;mediaTrigger=trigger;
 mediaPicker.replaceChildren();
 evidence[n].forEach(([file,caption],i)=>{const b=mediaTile(file,caption,i,true);b.addEventListener('click',()=>{mediaIndex=i;renderMedia()});mediaPicker.append(b)});
 mediaDialog.showModal();renderMedia();mediaDialog.querySelector('.media-close').focus();
}
function stepMedia(dir){const next=mediaIndex+dir;if(next>=0&&next<evidence[mediaProject].length){mediaIndex=next;renderMedia()}}
mediaDialog.querySelector('.media-close').addEventListener('click',()=>mediaDialog.close());
mediaPrev.addEventListener('click',()=>stepMedia(-1));mediaNext.addEventListener('click',()=>stepMedia(1));
mediaDialog.addEventListener('close',()=>{clearMedia();mediaPicker.replaceChildren();mediaTrigger?.focus({preventScroll:true});mediaTrigger=null});
mediaDialog.addEventListener('keydown',e=>{if(e.target===mediaVideo)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();stepMedia(e.key==='ArrowLeft'?-1:1)}});
function addEvidence(n){
 const list=evidence[n],section=document.createElement('section');section.className='case-media';
 const title=document.createElement('div');title.className='case-media-head';
 const heading=document.createElement('h4');heading.textContent='Visual evidence';title.append(heading);
 const all=document.createElement('button');all.className='text-button';all.textContent='View all '+list.length;all.addEventListener('click',()=>openMedia(n,0,all));title.append(all);
 const strip=document.createElement('div');strip.className='media-strip';
 list.forEach(([file,caption],i)=>{const b=mediaTile(file,caption,i);b.addEventListener('click',()=>openMedia(n,i,b));strip.append(b)});
 section.append(title,strip);panel.querySelector('.case-full').before(section);
}
const skills=[
 {intro:'Technical SEO and content strategy to improve organic discovery.',terms:['Technical SEO','On-page SEO','Off-page SEO','Keyword research','Local SEO','Competitor analysis'],projects:[0,2]},
 {intro:'Data-driven decisions rather than guesswork. I use performance data to identify opportunities and evaluate outcomes.',terms:['GA4','Google Search Console','Google Tag Manager','Looker Studio','Microsoft Clarity'],projects:[0,2]},
 {intro:'Campaign execution and audience targeting to support lead generation.',terms:['Google Ads','Meta Ads','Campaign setup','Audience targeting','Campaign optimization'],projects:[3]},
 {intro:'My development background lets me understand website issues and implement technical solutions.',terms:['WordPress','HTML5','CSS3','JavaScript','Bootstrap','React','Laravel'],projects:[1,2]},
 {intro:'Product discovery and marketplace operations across multiple channels.',terms:['Catalog optimization','Product SEO','Marketplace management','Amazon','Flipkart','Blinkit'],projects:[1]},
 {intro:'Content and creative execution aligned with broader marketing goals.',terms:['Content strategy','Copywriting','Social media','Canva','Video editing','Email marketing'],projects:[3]},
];
function splitWords(el){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){if(!n.nodeValue.trim()||n.parentElement.closest('[data-shared]'))continue;const frag=document.createDocumentFragment();
 n.nodeValue.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){frag.append(document.createTextNode(w));return;}const span=document.createElement('span');span.className='word';span.textContent=w;frag.append(span)});n.replaceWith(frag)}
}
document.querySelectorAll('[data-flow]').forEach(splitWords);
const cores=scenes.map(scene=>scene.querySelector('.core'));
const sceneStates=scenes.map(()=>({visible:false,active:null,opacity:-1,offset:0,moving:false}));
progress.style.width='100%';
progress.style.transform='scaleX(0)';
function animateContent(el){
 if(!reduce.matches&&el)el.animate([{opacity:.55,transform:'translate3d(0,6px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'});
}
const pairs=[['role-from','role-to',0,'Digital Marketing Executive'],['seo-from','seo-to',1,'SEO'],['metric-from','metric-to',2,'62+'],['work-seo','skills-seo',3,'SEO']].map(([from,to,stage,text])=>{const actor=document.createElement('span');actor.className='actor shared';actor.textContent=text;transit.append(actor);return{from,to,stage,actor,a:null,b:null}});
function metricHTML(p){return p.metrics.length?'<div class="pm">'+p.metrics.map(([v,l])=>'<div><strong'+(p===projects[0]&&v==='62+'?' data-shared="metric-to"':'')+'>'+v+'</strong><span>'+l+'</span></div>').join('')+'</div>':''}
function showProject(n){
 selected=n;const p=projects[n];work.classList.add('case-open');
 document.querySelectorAll('[data-select]').forEach(b=>{const a=Number(b.dataset.select)===n;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});
 panel.innerHTML='<div class="project-content"><div class="client">'+p.client+'</div><h3>'+p.title+'</h3>'+metricHTML(p)+'<div class="case-outcome"><h4>Outcome</h4><p>'+p.results+'</p></div><div class="case-full"><h4>The challenge</h4><p>'+p.challenge+'</p><h4>My contribution</h4><ul>'+p.actions.map(a=>'<li>'+a+'</li>').join('')+'</ul></div></div>';
 addEvidence(n);
 panel.scrollTop=0;if(current===3&&!motion)animateContent(panel.firstElementChild);measureDirty=true;schedule()
}
function showSkill(n){
 activeSkill=n;document.querySelectorAll('[data-skill]').forEach(b=>{let a=Number(b.dataset.skill)===n;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});const skill=skills[n];
 skillInfo.innerHTML='<div class="skill-content"><p class="skill-intro">'+skill.intro+'</p><div class="terms">'+skill.terms.map(x=>'<span>'+x+'</span>').join('')+'</div><div class="applied">Applied in</div>'+skill.projects.map(i=>'<button class="text-button" data-case="'+i+'">'+projects[i].title+'</button>').join('')+'</div>';
 skillInfo.scrollTop=0;if(current===4&&!motion)animateContent(skillInfo.firstElementChild);
}
function setMenu(open){menu.setAttribute('aria-expanded',String(open));contents.hidden=!open;contents.classList.toggle('show',open)}
menu.addEventListener('click',()=>setMenu(contents.hidden));
document.addEventListener('click',e=>{
 const jump=e.target.closest('[data-go]');if(jump){setMenu(false);go(Number(jump.dataset.go));return;}
 const project=e.target.closest('[data-case]');if(project){showProject(Number(project.dataset.case));go(3);return}
 const selection=e.target.closest('[data-select]');if(selection){if(Number(selection.dataset.select)!==selected)showProject(Number(selection.dataset.select));return}
 const skill=e.target.closest('[data-skill]');if(skill){showSkill(Number(skill.dataset.skill));return;}
 if(!contents.hidden&&!e.target.closest('#contents,#menu-toggle'))setMenu(false)
});
function measure(){
 const base=folio.getBoundingClientRect();
 rects=pairs.map(p=>{
  p.a=document.querySelector('[data-shared="'+p.from+'"]');
  p.b=document.querySelector('[data-shared="'+p.to+'"]');
  return [p.a,p.b].map(el=>{
   if(!el)return null;
   const r=el.getBoundingClientRect(),style=getComputedStyle(el);
   const scene=el.closest('[data-stage]'),idx=Number(scene.dataset.stage),offset=sceneStates[idx].offset;
   const clip=el.closest('.project-panel,.skill-info')||scene, bounds=clip.getBoundingClientRect();
   if(r.bottom<bounds.top||r.top>bounds.bottom||!r.width||!r.height)return null;
   return {x:r.left-base.left,y:r.top-base.top-offset,w:r.width,h:r.height,size:parseFloat(style.fontSize),weight:style.fontWeight,space:style.letterSpacing,line:style.lineHeight};
  });
 });
 measureDirty=false;
}
function actors(){
 const adjacent=motion&&Math.abs(motion.to-motion.from)===1;
 pairs.forEach((p,i)=>{
  const pair=rects[i],matching=adjacent&&Math.min(motion.from,motion.to)===p.stage;
  const local=matching?(motion.from===p.stage?motion.blend:1-motion.blend):0;
  const alpha=matching&&!reduce.matches&&pair?.[0]&&pair?.[1]?ease(Math.min(local,1-local)/.13):0;
  if(alpha>0.001){
   const [a,b]=pair,t=local;
   if(p.actor.style.display!=='block'||p.styleRect!==a){
    p.actor.style.display='block';p.actor.style.left='0';p.actor.style.top='0';
    p.actor.style.fontSize=a.size+'px';p.actor.style.fontWeight=a.weight;
    p.actor.style.letterSpacing=a.space;p.actor.style.lineHeight=a.line;
    p.actor.style.background='transparent';p.styleRect=a;
   }
   p.actor.style.opacity=String(alpha);
   p.actor.style.transform='translate3d('+mix(a.x,b.x,t)+'px,'+mix(a.y,b.y,t)+'px,0) scale('+mix(1,b.w/a.w,t)+','+mix(1,b.h/a.h,t)+')';
   if(p.a)p.a.style.opacity=String(1-alpha);
   if(p.b)p.b.style.opacity=String(1-alpha);
  }else if(p.actor.style.display!=='none'){
   p.actor.style.display='none';
   if(p.a)p.a.style.opacity='';
   if(p.b)p.b.style.opacity='';
  }
 });
}
function update(n){
 if(n===current)return;current=n;label.textContent=names[n];contents.querySelectorAll('[data-go]').forEach((b,i)=>i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 hint.innerHTML=n===5?'End of portfolio':'Scroll to explore <span class="down" aria-hidden="true">↓</span>';
 const jump=document.getElementById('jump-work');jump.textContent=n===3?'Contact':'Selected work';jump.dataset.go=n===3?'5':'3';
}
function render(now){
 if(measureDirty)measure();
 const m=motion;
 let finished=false;
 if(m){
  const t=clamp((now-m.start)/m.duration);
  m.blend=mix(m.startBlend,1,ease(t));
  position=mix(m.from,m.to,m.blend);
  finished=t>=1||reduce.matches;
  if(finished){m.blend=1;position=target}
 }else position=target;
 const nearest=m?(m.blend<.5?m.from:m.to):target;
 update(nearest);
 scenes.forEach((scene,i)=>{
  const state=sceneStates[i],core=cores[i];
  let opacity=i===target?1:0,offset=0;
  if(m&&!finished){
   const b=m.blend,dir=Math.sign(m.to-m.from);
   opacity=0;
   if(i===m.from){opacity=1-ease(b/.73);offset=-dir*TRAVEL*b}
   if(i===m.to){opacity=ease((b-.27)/.73);offset=dir*TRAVEL*(1-b)}
  }
  const visible=opacity>.001,active=i===nearest,moving=!!m&&!finished&&visible;
  if(state.opacity!==opacity){scene.style.opacity=String(opacity);state.opacity=opacity}
  if(state.offset!==offset){core.style.transform=offset?'translate3d(0,'+offset+'px,0)':'';state.offset=offset}
  if(state.moving!==moving){
   scene.style.willChange=moving?'opacity':'';
   core.style.willChange=moving?'transform':'';
   state.moving=moving;
  }
  if(state.visible!==visible){scene.style.visibility=visible?'visible':'hidden';state.visible=visible}
  if(state.active!==active){scene.classList.toggle('visible',active);scene.inert=!active;scene.setAttribute('aria-hidden',String(!active));state.active=active}
 });
 actors();
 progress.style.transform='scaleX('+position/(scenes.length-1)+')';
 if(m&&!finished){frame=requestAnimationFrame(render);return}
 motion=null;frame=0;
 if(queuedTarget!==null){const next=queuedTarget;queuedTarget=null;go(next)}
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function go(n){
 n=clamp(n,0,scenes.length-1);
 if(reduce.matches){target=n;position=n;motion=null;queuedTarget=null;schedule();return}
 if(n===target){queuedTarget=null;return}
 if(motion){
  if(n===motion.from){
   const reverse=1-motion.blend,from=motion.to;
   target=n;queuedTarget=null;
   motion={from,to:n,startBlend:reverse,blend:reverse,start:performance.now(),duration:Math.max(160,TRANSITION_MS*(1-reverse))};
   schedule();
  }else queuedTarget=n;
  return;
 }
 const from=target;target=n;queuedTarget=null;measureDirty=true;
 motion={from,to:n,startBlend:0,blend:0,start:performance.now(),duration:TRANSITION_MS};
 schedule();
}
function step(dir){
 if(!dir)return;
 if(!motion){go(target+dir);return}
 if(dir!==Math.sign(motion.to-motion.from)){go(motion.from);return}
 const next=clamp(target+dir,0,scenes.length-1);
 if(next!==target)queuedTarget=next;
}
function scrollPane(node,dir){
 for(let el=node instanceof Element?node:node?.parentElement;el&&el!==folio;el=el.parentElement){
  if(el.scrollHeight>el.clientHeight+6&&/auto|scroll/.test(getComputedStyle(el).overflowY)){
   if(dir>0?el.scrollTop+el.clientHeight<el.scrollHeight-3:el.scrollTop>3)return el;
  }
 }
 return null;
}
function canScroll(node,dir){return !!scrollPane(node,dir)}
// Pixel-mode wheel events (precision touchpads) include inertial tails. A swipe
// is consumed once; a long tail never advances simply because time elapsed.
// A new finger swipe can begin before momentum ends: look for two clear samples
// of renewed movement after a genuine low-energy trough.
function makeWheelDetector(){
 let last=-Infinity,accepted=-Infinity,direction=0,peak=0,low=0,valley=Infinity,candidate=null,motion=0,samples=0,quietArmed=false;
 function commit(now,dir,mag){
  quietArmed=false;accepted=now;direction=dir;peak=mag;low=0;valley=Infinity;candidate=null;motion=0;samples=0;return true;
 }
 return (now,delta,discrete=false)=>{
  const mag=Math.abs(delta),dir=Math.sign(delta),gap=now-last;
  if(!dir)return false;
  last=now;
  if(gap>=160)quietArmed=true;
  if(mag<.25){
   if(direction&&now-accepted>180){low++;valley=Math.min(valley,mag);}
   return false;
  }
  // A physically separate gesture, or a clear change of direction, starts immediately.
  if(!direction||quietArmed||(dir!==direction&&mag>=1.5))return commit(now,dir,mag);
  if(dir!==direction)return false;
  motion+=mag;samples++;
  // True line/page-mode wheels may repeat while deliberately spun. Pixel-mode
  // touchpad input never uses an elapsed-time repeat (including long momentum).
  if(discrete&&now-accepted>=440&&samples>=2&&motion>=32)return commit(now,dir,mag);
  if(candidate){
   const confirmed=now-candidate.at<=85&&mag>=candidate.mag*.75&&mag>=candidate.floor;
   candidate=null;
   if(confirmed)return commit(now,dir,mag);
  }
  const threshold=Math.max(1.6,Math.min(7,peak*.28),valley*2.7);
  if(now-accepted>=260&&low>=2&&mag>=threshold){
   candidate={at:now,mag,floor:threshold*.8};
   return false;
  }
  peak=Math.max(peak,mag);
  if(now-accepted>=180&&mag<=Math.max(.65,peak*.22)){
   low++;valley=Math.min(valley,mag);
  }else{low=0;valley=Infinity;}
  return false;
 };
}
const newWheelGesture=makeWheelDetector();
let wheelMode=null,wheelPane=null;
window.addEventListener('wheel',e=>{
 if(mediaDialog.open)return;
 if(e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)*2)return;
 const scale=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1,delta=e.deltaY*scale,dir=Math.sign(delta);
 const fresh=newWheelGesture(e.timeStamp,delta,e.deltaMode!==0);
 if(fresh){
  // Wheel events may stay attached to the old section while the pointer is still.
  // Evaluate the actual content under the fixed cursor, not that stale event target.
  const actual=document.elementFromPoint(e.clientX,e.clientY)||e.target;
  const pane=scrollPane(actual,dir);
  if(pane){
   wheelMode='inner';wheelPane=pane;
   // Use the browser's native scrolling and momentum wherever the event targets the pane.
   if(!pane.contains(e.target)){e.preventDefault();pane.scrollTop+=delta}
   return;
  }
  wheelMode='deck';wheelPane=null;e.preventDefault();step(dir);return;
 }
 if(wheelMode==='inner'){
  const pane=wheelPane;
  const room=pane&&(dir>0?pane.scrollTop+pane.clientHeight<pane.scrollHeight-3:pane.scrollTop>3);
  if(room){if(!pane.contains(e.target)){e.preventDefault();pane.scrollTop+=delta}}
  else{wheelMode='deck';wheelPane=null;e.preventDefault()} // a fresh gesture can leave the exhausted panel
 }else if(wheelMode==='deck')e.preventDefault();
},{passive:false,capture:true});
let touch=null;
window.addEventListener('touchstart',e=>{
 if(mediaDialog.open||e.touches.length!==1){touch=null;return;}
 const p=e.touches[0];touch={x:p.clientX,y:p.clientY,node:e.target,mode:null};
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(!touch||e.touches.length!==1)return;
 if(touch.mode==='deck'){if(e.cancelable)e.preventDefault();return;}
 if(touch.mode==='inner'||touch.mode==='horizontal')return;
 const p=e.touches[0],dy=touch.y-p.clientY,dx=touch.x-p.clientX;
 if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>12){touch.mode='horizontal';return;}
 if(Math.abs(dy)<12)return;
 const dir=Math.sign(dy);
 if(canScroll(touch.node,dir)){touch.mode='inner';return;}
 touch.mode='deck';if(e.cancelable)e.preventDefault();step(dir);
},{passive:false});
window.addEventListener('touchend',()=>{touch=null},{passive:true});
window.addEventListener('touchcancel',()=>{touch=null},{passive:true});
window.addEventListener('resize',()=>{measureDirty=true;schedule()});
reduce.addEventListener('change',()=>{if(reduce.matches){position=target;motion=null;queuedTarget=null;}schedule()});
window.addEventListener('keydown',e=>{
 if(mediaDialog.open)return;
 if(e.key==='Escape'){if(!contents.hidden){setMenu(false);menu.focus()}return;}
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest('input,textarea,select,[contenteditable]'))return;
 const forward=['ArrowRight','ArrowDown','PageDown'].includes(e.key),back=['ArrowLeft','ArrowUp','PageUp'].includes(e.key);
 if(forward||back){
  const dir=forward?1:-1;if(canScroll(e.target,dir)&&!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();step(dir);
 }else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:scenes.length-1)}
 else if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();step(e.shiftKey?-1:1)}
});
const queryCase=new URLSearchParams(location.search).get('case');
const initialCase=queryCase!==null && /^[0-3]$/.test(queryCase)?Number(queryCase):null;
showProject(initialCase??0);showSkill(0);
if(initialCase!==null){position=target=3;}schedule();
// Gallery thumbnails load only as they become visible. Full-size media is requested on demand.
