// Three.js in CSS pixel coordinates, shared projection for paper, hit area and leader.
function pose(T,w,mobile,i,arrival){
 const scale=w/100, pw=(mobile?59:41.5)*scale, ph=pw*46/35;
 const pos=new T.Vector3((mobile?-3:-20.3)*scale,((mobile?[57,74]:[18,26.5])[i]+(1-arrival)*10)*scale,0);
 const tilt=new T.Quaternion().setFromEuler(new T.Euler((68+(1-arrival)*9)*Math.PI/180,0,-28*Math.PI/180,'XYZ'));
 const projection=new T.Matrix4();projection.elements[11]=-1/(scale*(mobile?235:150));
 const mx=new T.Matrix4().makeTranslation(pos.x,pos.y,0).multiply(projection).multiply(new T.Matrix4().makeTranslation(0,0,pos.z)).multiply(new T.Matrix4().makeRotationFromQuaternion(tilt));
 const point=new T.Vector3(pw*(i?.12:.04),ph*(i?.39:.07),0).applyMatrix4(mx);
 return {mx,point,pw,ph};
}
if(typeof document!='undefined') (()=>{
let T=window.THREE;
const root=document.querySelector('#press'),deck=root.querySelector('.folios'),dialog=root.querySelector('dialog');
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:800px)');
const all=[...deck.querySelectorAll('.folio-item')].map((el,i)=>{
 const paper=el.querySelector('.paper'),label=el.querySelector('.legend'),front=el.querySelector('.paper-front'),path=el.querySelector('path.lead'),dot=el.querySelector('circle.pin');
 const src=el.dataset.image||'assets/images/press-0'+(i+1)+'.jpg',url=/^https?:\/\//i.test(el.dataset.url)?el.dataset.url:'',body=el.querySelector('template').content.textContent.trim();
 const story=el.querySelector('template').content.querySelector('.news-story');
 let full;
 if(!story && (el.dataset.image||document.querySelector('link[href^="press.css"]'))){
  const img=new Image();img.className='scan-cover';img.alt=label.querySelector('strong').textContent;
  img.onload=()=>{full=img;front.replaceChildren(img)};img.src=src;
 }
 function open(){
  if(url&&!full&&!body){window.open(url,'_blank','noopener,noreferrer');return}
  const slot=dialog.querySelector('.slot'),a=dialog.querySelector('a');
  slot.replaceChildren();a.hidden=!!story||!url;if(!a.hidden)a.href=url;else a.removeAttribute('href');
  dialog.querySelector('.bar span').textContent=label.querySelector('b').textContent;
  if(story){
   slot.append(story.cloneNode(true));
  }else if(full){let img=full.cloneNode(true);img.className='full';slot.append(img)}
  else{
   const div=document.createElement('div');div.className='reading';
   const title=document.createElement('h3');title.textContent=label.querySelector('strong').textContent;
   const by=document.createElement('div');by.className='note';by.textContent='撰稿　石一鑫';
   div.append(title,by);if(!body)div.append(front.querySelector('svg').cloneNode(true));
   const p=document.createElement('p');p.textContent=body||'示意稿 · 暂无正文';if(!body)p.className='note';div.append(p);slot.append(div);
  }
  const a1=paper.getBoundingClientRect();dialog.showModal();dialog.scrollTop=0;
  const b=dialog.getBoundingClientRect();
  if(!reduced.matches&&dialog.animate)dialog.animate([{transform:'translate('+(a1.left+a1.width/2-b.left-b.width/2)+'px,'+(a1.top+a1.height/2-b.top-b.height/2)+'px) perspective(1100px) rotateX(68deg) rotateZ(-28deg) scale('+Math.min(.88,a1.width/b.width)+')',opacity:.35},{transform:'none',opacity:1}],{duration:510,easing:'cubic-bezier(.18,.74,.18,1)'});
 }
 for(const node of [paper,label]){
  node.onclick=open;
  node.onpointerenter=e=>{if(e.pointerType!=='touch')activate(i)};
  node.onpointerleave=()=>{if(selected===i)activate(-1)};
  node.onfocus=()=>{if(node.matches(':focus-visible'))activate(i)};
  node.onblur=()=>activate(-1);
 }
 return {el,paper,label,path,dot};
});
let selected=-1,frame=0,start=null,visible=false;
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>activate(-1);
function activate(i){selected=i;all.forEach((o,n)=>o.el.classList.toggle('active',n===i))}
function wake(){if(T&&visible&&!frame)frame=requestAnimationFrame(draw)}
function draw(time){
 frame=0;const w=deck.clientWidth,h=deck.clientHeight,unit=w/100,m=mobile.matches;
 if(start===null)start=time;
 let moving=false;
 all.forEach((o,i)=>{
  const t=reduced.matches?1:T.MathUtils.clamp((time-start-i*115)/910,0,1),arrival=1-(1-t)**4;
  if(t<1)moving=true;
  const {mx,point,pw,ph}=pose(T,w,m,i,arrival);
  Object.assign(o.paper.style,{top:-ph/2+'px',left:(w-pw)/2+'px',width:pw+'px',height:ph+'px',transform:'matrix3d('+mx.elements.join(',')+')',opacity:Math.min(1,arrival*2),zIndex:i?1:2});

  const x=point.x+w/2,y=point.y,ax=m?(i?94:6)*unit:65*unit,ay=m?(i?h-30*unit:30*unit):(i?33:14)*unit;
  if(!m) o.label.style.top=(ay-o.label.offsetHeight*.5)+'px';
  else o.label.style.removeProperty('top');
  o.dot.setAttribute('cx',x);o.dot.setAttribute('cy',y);
  o.path.setAttribute('d',m?'M'+x+' '+y+' L'+ax+' '+(i?106:35)*unit+' V'+ay:'M'+x+' '+y+' H'+(i?54:50)*unit+' L'+58*unit+' '+ay+' H'+ax);
  const under=o.el.querySelector('.trace');under.setAttribute('d',o.path.getAttribute('d'));
  under.style.strokeDashoffset=o.path.style.strokeDashoffset=1-T.MathUtils.smoothstep(t,.32,.93);
  o.label.style.opacity=T.MathUtils.smoothstep(t,.45,1);o.dot.style.opacity=T.MathUtils.smoothstep(t,.23,.42);
 });
 if(moving)wake()
}
// Load the 3D library only when the reader approaches the press section.
function begin(){
 visible=true;
 if(T){wake();return}
 const lib=document.createElement('script');
 lib.src='assets/three.min.js';
 lib.onload=()=>{T=window.THREE;wake()};
 document.head.appendChild(lib);
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){observer.disconnect();begin()}
 },{rootMargin:'1000px 0px'});
 observer.observe(root);
}else begin();
if('ResizeObserver' in window)new ResizeObserver(wake).observe(deck);
if(document.fonts)document.fonts.ready.then(wake);window.addEventListener('resize',wake);
})();
