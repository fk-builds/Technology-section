/* Workshop-specific adaptation of the requested Trailmark hero carousel. */
(function(){
  var root=document.querySelector('[data-trailmark-carousel]');
  if(!root)return;
  var slides=[
    {eyebrow:'WORKSHOP SERVICE · 01',title:'Computerized vehicle diagnostics.',description:'Discuss the reported concern and available scan checks with the workshop team.',marquee:'COMPUTERIZED DIAGNOSTICS',image:'/imgs/car.jpg',alt:'Vehicle at the workshop',background:'#242729'},
    {eyebrow:'WORKSHOP SERVICE · 02',title:'Engine tuning for your vehicle.',description:'Talk with the workshop about engine tuning and the service options for your car.',marquee:'ENGINE TUNING',image:'/imgs/hero.jpg',alt:'Car in a workshop setting',background:'#303033'},
    {eyebrow:'WORKSHOP SERVICE · 03',title:'EFI and injector service.',description:'Ask about injector cleaning, vehicle fitment and the available service scope.',marquee:'EFI SERVICE',image:'/imgs/tech1.jpg',alt:'Workshop technician',background:'#272a2b'},
    {eyebrow:'WORKSHOP SERVICE · 04',title:'Throttle body cleaning.',description:'Confirm suitability for your vehicle and discuss the service before booking.',marquee:'THROTTLE BODY CLEANING',image:'/imgs/tech2.jpg',alt:'Automotive technician at work',background:'#29292a'}
  ];
  var index=0, timer=null, startX=null, startY=null, expanded=false;
  var image=root.querySelector('[data-trailmark-image]'), title=root.querySelector('[data-trailmark-title]'), desc=root.querySelector('[data-trailmark-description]'), eyebrow=root.querySelector('[data-trailmark-eyebrow]'), marquee=root.querySelectorAll('[data-trailmark-marquee]');
  var current=root.querySelector('[data-trailmark-current]'), note=root.querySelector('[data-trailmark-note]'), thumbs=Array.from(root.querySelectorAll('[data-trailmark-thumb]'));
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  function show(next){
    index=(next+slides.length)%slides.length;
    var slide=slides[index];
    root.style.setProperty('--trailmark-bg',slide.background);
    image.classList.remove('trailmark-image-in');
    void image.offsetWidth;
    image.src=slide.image; image.alt=slide.alt; image.classList.add('trailmark-image-in');
    title.textContent=slide.title; desc.textContent=slide.description; eyebrow.textContent=slide.eyebrow;
    marquee.forEach(function(item){item.textContent=slide.marquee;});
    current.textContent=String(index+1).padStart(2,'0'); note.textContent=String(index+1).padStart(2,'0');
    thumbs.forEach(function(button,i){var active=i===index;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
    restart();
  }
  function restart(){clearInterval(timer);if(!reduce.matches&&!expanded&&slides.length>1&&!root.matches(':hover'))timer=setInterval(function(){show(index+1);},6500);}
  root.querySelector('[data-trailmark-prev]').addEventListener('click',function(){show(index-1);});
  root.querySelector('[data-trailmark-next]').addEventListener('click',function(){show(index+1);});
  thumbs.forEach(function(button){button.addEventListener('click',function(){show(Number(button.dataset.trailmarkThumb));});});
  root.querySelector('[data-trailmark-expand]').addEventListener('click',function(){expanded=!expanded;root.classList.toggle('is-expanded',expanded);this.setAttribute('aria-pressed',String(expanded));this.setAttribute('aria-label',expanded?'Close expanded workshop image':'Expand workshop image');if(expanded){clearInterval(timer);}else restart();});
  root.addEventListener('keydown',function(event){if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}else if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}else if(event.key==='Escape'&&expanded){expanded=false;root.classList.remove('is-expanded');root.querySelector('[data-trailmark-expand]').setAttribute('aria-pressed','false');root.querySelector('[data-trailmark-expand]').setAttribute('aria-label','Expand workshop image');restart();}});
  root.addEventListener('pointerdown',function(event){if(event.target.closest('button,a'))return;startX=event.clientX;startY=event.clientY;});
  root.addEventListener('pointerup',function(event){if(startX===null)return;var dx=event.clientX-startX,dy=event.clientY-startY;startX=startY=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.2)show(index+(dx<0?1:-1));});
  root.addEventListener('pointercancel',function(){startX=startY=null;});
  root.addEventListener('pointerenter',function(event){if(event.pointerType==='mouse')clearInterval(timer);});
  root.addEventListener('pointerleave',restart);
  document.addEventListener('visibilitychange',function(){if(document.hidden)clearInterval(timer);else restart();});
  reduce.addEventListener&&reduce.addEventListener('change',restart);
  restart();
})();
