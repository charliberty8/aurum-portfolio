(() => {
 const root=document.getElementById('design');
 const links=[...root.querySelectorAll('.print-piece')];
 const run=root.querySelector('.print-run');
 const gallery=run.querySelector('.print-installations');
 const panels=Array.from(gallery.firstElementChild.children);
 const motion=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 450px)');
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>x*x*(3-2*x);
 let pending=false, last=-1, top=0, ratio=2;
 function paint(){
   pending=false;
   if(!motion.matches)return;
   const bounds=run.getBoundingClientRect();
   const travel=bounds.height-gallery.offsetHeight;
   const progress=travel>0?clamp((top-bounds.top)/travel):1;
   const t=gallery.querySelector(':focus-visible')?1:progress;
   if(last===t)return;
   last=t;
   const remaining=1-ease(clamp(t/.90));
   const scale=1+(ratio-1)*remaining;
   // Scale the entire grid about the first photograph so all gutters stay aligned.
   gallery.style.setProperty('--spread',scale);
   panels.slice(1).forEach((panel,i)=>{
     const p=ease(clamp((t-[.02,.10,.24][i])/.69));
     const offset=(1-p)*[6,10,15][i];
     panel.style.transform=t===1?'':i===0?'translateX('+offset+'%)':'translateY('+offset+'%)';
     panel.style.opacity=p;
     panel.style.pointerEvents=p<.35?'none':'';
   });
 }
 function queue(){
   if(!pending&&motion.matches){pending=true;requestAnimationFrame(paint)}
 }
 function measure(){
   run.classList.toggle('scroll-gallery',motion.matches);
   last=-1;
   if(!motion.matches){
     gallery.style.removeProperty('--spread');
     for(const panel of panels)panel.removeAttribute('style');
     return;
   }
   top=parseFloat(getComputedStyle(gallery).top)||0;
   ratio=2/(1-parseFloat(getComputedStyle(panels[0].parentNode).columnGap)/gallery.clientWidth);
   paint();
 }
 motion.addEventListener('change',measure);
 window.addEventListener('resize',measure,{passive:true});
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('pageshow',measure);
 gallery.addEventListener('focusin',queue);
 gallery.addEventListener('focusout',queue);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(gallery);
 measure();
 const dialog=root.querySelector('dialog');
 if(!dialog.showModal)return;
 const stage=dialog.querySelector('.print-scroll'),art=stage.querySelector('img'),zoom=dialog.querySelector('[data-zoom]');
 let index=0;
 function resize(big,x=.5,y=.5){
   const fitted=art.clientWidth;
   stage.classList.toggle('enlarged',big);
   zoom.textContent=big?'−':'＋';
   zoom.setAttribute('aria-label',big?'适应窗口':'放大图片');
   art.style.width=big?Math.max(fitted*1.6,Math.min(art.naturalWidth,fitted*2.6))+'px':'';
   stage.scrollLeft=art.clientWidth*x-stage.clientWidth/2;
   stage.scrollTop=art.clientHeight*y-stage.clientHeight/2;
 }
 function show(n){
   index=(n+links.length)%links.length;
   resize(false);
   art.src=links[index].href;
   art.alt=links[index].querySelector('img').alt;
   dialog.querySelector('output').textContent=(index+1)+' / '+links.length;
 }
 links.forEach((link,i)=>{
   link.setAttribute('aria-haspopup','dialog');
   link.addEventListener('click',e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();show(i);dialog.showModal();dialog.querySelector('[data-close]').focus();
   });
 });
 dialog.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>show(index+Number(btn.dataset.step)));
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===stage||e.target===dialog)dialog.close()};
 dialog.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
 };
 zoom.onclick=()=>resize(!stage.classList.contains('enlarged'));
 art.onclick=e=>resize(!stage.classList.contains('enlarged'),e.offsetX/art.clientWidth,e.offsetY/art.clientHeight);
 let touch;
 stage.ontouchstart=e=>{touch=e.touches.length===1&&!stage.classList.contains('enlarged')?e.touches[0]:null};
 stage.ontouchend=e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));
   touch=null;
 };
})();