/* CMS-backed, automotive adaptation of the Momentum 3D carousel. */
(function(){
  var root=document.querySelector('[data-momentum-slider]');
  if(!root)return;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var imageSet=['/imgs/car.jpg','/imgs/hero.jpg','/imgs/tech1.jpg','/imgs/tech2.jpg','/imgs/hero-sports-coupe.jpg','/imgs/hero-sports-coupe-transparent.png'];
  var typeLabels={scan:'Diagnostics',cpu:'Tuning',piston:'Performance',fuel:'EFI service',drop:'Cleaning',wrench:'Workshop service'};
  var cards=[],slides=[],frame=0,modal=null,modalIndex=0,modalBusy=false,suppressClick=false;
  var s={x:0,v:0,target:null,drag:false,idle:0,lastX:0,lastAt:0,downX:0,downY:0,moved:0,axis:null};
  var started=performance.now(),track=root.querySelector('[data-momentum-track]'),inner=root.querySelector('[data-momentum-cards]'),count=root.querySelector('[data-momentum-count]');
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function safeServices(){
    var source=Array.isArray(window.C&&window.C.services)?window.C.services:[];
    var approved=window.APPROVED_SERVICE_TITLES||[];
    return source.filter(function(item){return item&&approved.indexOf(String(item.t||'').trim())!==-1;}).slice(0,5);
  }
  function serviceSummary(item){return String(item.p||'').split(/\n+/).map(function(line){return line.trim();}).filter(Boolean).join(' · ');}
  function bookUrl(item){return '/book-appointment?service='+encodeURIComponent(String(item.t||''));}
  function makeCard(item,i){
    var image=imageSet[i%imageSet.length],label=typeLabels[item.ic]||'Workshop service';
    return '<button type="button" class="momentum-card" data-slide="'+i+'" aria-label="View '+esc(item.t)+' details">'+
      '<img src="'+image+'" alt="Workshop vehicle and service environment" loading="'+(i<4?'eager':'lazy')+'" draggable="false">'+
      '<span class="card-blur" style="background-image:url(\''+image+'\')"></span><span class="card-tint"></span>'+
      '<span class="card-tag">'+esc(label)+'</span><span class="card-shine"></span>'+
      '<span class="momentum-card-info"><span><h2>'+esc(item.t)+'</h2><p>'+esc(serviceSummary(item))+'</p></span><span class="momentum-card-action">Details ↗</span></span></button>';
  }
  function init(){
    var base=safeServices();
    if(!base.length){root.hidden=true;return;}
    // One card per published workshop service; modulo positioning supplies the infinite loop.
    slides=base.slice();
    inner.innerHTML=slides.map(makeCard).join('');
    cards=Array.prototype.slice.call(inner.querySelectorAll('.momentum-card'));
    cards.forEach(function(card){card.addEventListener('click',function(e){if(suppressClick)return;openModal(Number(card.dataset.slide),card);});});
    if(count)count.textContent='01 — '+String(base.length).padStart(2,'0');
    document.querySelectorAll('.momentum-hero [data-reveal]').forEach(function(el,i){if(reduced)return;el.animate([{opacity:0,transform:'translateY(24px) scale(.97)',filter:'blur(5px)'},{opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0)'}],{duration:900,delay:360+i*115,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});});
    setupInteraction();frame=requestAnimationFrame(tick);document.addEventListener('visibilitychange',function(){if(document.hidden){cancelAnimationFrame(frame);frame=0;}else if(!frame)frame=requestAnimationFrame(tick);});
  }
  function dimensions(){var w=innerWidth;return {width:w<640?Math.min(w*.82,320):w<1024?290:340,gap:22,small:w<640};}
  function tick(now){
    var dt=Math.min(40,now-(s.lastFrame||now));s.lastFrame=now;
    var d=dimensions(),stride=d.width+d.gap,total=stride*slides.length;
    if(s.target!==null){s.x+=(s.target-s.x)*.1;if(Math.abs(s.target-s.x)<.5)s.target=null;}
    if(!s.drag&&!modal){s.x+=s.v;s.v*=.88;s.idle+=dt;if(Math.abs(s.v)<.8&&s.idle<3200){var near=Math.round(s.x/stride)*stride;s.v+=(near-s.x)*.065;}if(!reduced&&s.idle>3200&&Math.abs(s.v)<.3)s.x+=.45;}
    cards.forEach(function(card,i){var pos=i*stride-s.x;pos=((pos+total/2)%total+total)%total-total/2;var norm=pos/(innerWidth*.55),abs=Math.min(Math.abs(norm),1.5),rot=-norm*(d.small?8:14),z=abs*(d.small?-60:-120),scale=1-abs*(d.small ? .25 : .35);var center=Math.abs(i-(slides.length-1)/2),progress=Math.max(0,Math.min(1,(now-started-.8*1000-center*70)/900)),ease=1-Math.pow(1-progress,4);card.style.transform='translate3d(calc(-50% + '+pos+'px),'+((1-ease)*60)+'px,'+z+'px) rotateY('+rot+'deg) scale('+(scale*(.94+ease*.06))+')';card.style.opacity=String(ease);card.style.zIndex=String(Math.round((1-abs)*100));card.style.boxShadow=abs<.3?'0 28px 70px rgba(0,0,0,.24),inset 0 0 0 1px rgba(255,255,255,.17)':'0 12px 34px rgba(0,0,0,.16),inset 0 0 0 1px rgba(255,255,255,.14)';var shine=card.querySelector('.card-shine');if(shine)shine.style.transform='translateX('+(pos/innerWidth*200)+'px)';});
    frame=requestAnimationFrame(tick);
  }
  function setupInteraction(){
    track.addEventListener('keydown',function(e){if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();s.target=s.x+(e.key==='ArrowRight'?1:-1)*(dimensions().width+22);s.v=0;s.idle=0;});
    track.addEventListener('pointerdown',function(e){if(e.button!==undefined&&e.button!==0)return;s.drag=true;s.axis=null;s.downX=s.lastX=e.clientX;s.downY=e.clientY;s.lastAt=performance.now();s.moved=0;s.v=0;s.idle=0;});
    track.addEventListener('pointermove',function(e){if(!s.drag)return;var dx=e.clientX-s.downX,dy=e.clientY-s.downY;if(!s.axis&&Math.hypot(dx,dy)>8){s.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';if(s.axis==='x'&&track.setPointerCapture)try{track.setPointerCapture(e.pointerId);}catch(_){}}
      if(s.axis!=='x')return;if(e.cancelable)e.preventDefault();var now=performance.now(),delta=e.clientX-s.lastX,ms=Math.max(8,now-s.lastAt);s.x-=delta;s.moved+=Math.abs(delta);s.v=-delta/ms*16;s.lastX=e.clientX;s.lastAt=now;
    },{passive:false});
    function finish(){if(!s.drag)return;if(s.axis==='x'&&s.moved>5){suppressClick=true;setTimeout(function(){suppressClick=false;},140);}s.drag=false;s.axis=null;}
    track.addEventListener('pointerup',finish);track.addEventListener('pointercancel',finish);track.addEventListener('lostpointercapture',finish);
    track.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)*.5){e.preventDefault();s.x+=e.deltaX;s.v=e.deltaX*.12;s.idle=0;}},{passive:false});
    window.addEventListener('resize',function(){if(modal)positionModal(modal.box);});
  }
  function positionModal(box){var mobile=innerWidth<768,w=Math.min(innerWidth-48,896),h=Math.min(innerHeight-(mobile?32:64),mobile?innerHeight*.88:560);box.style.left=Math.max(24,(innerWidth-w)/2)+'px';box.style.top=Math.max(16,(innerHeight-h)/2)+'px';box.style.width=w+'px';box.style.height=h+'px';}
  function openModal(index,card){if(modal)return;s.v=0;s.target=null;var rect=card.getBoundingClientRect(),slide=slides[index];modalIndex=index;var backdrop=document.createElement('div');backdrop.className='momentum-backdrop';var box=document.createElement('div');box.className='momentum-modal';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',slide.t+' service details');box.style.left=rect.left+'px';box.style.top=rect.top+'px';box.style.width=rect.width+'px';box.style.height=rect.height+'px';
    box.innerHTML=modalMarkup(slide);var nav=document.createElement('div');nav.className='momentum-modal-nav';nav.innerHTML='<button type="button" data-modal-prev aria-label="Previous service">←</button><button type="button" data-modal-next aria-label="Next service">→</button>';document.body.append(backdrop,box,nav);modal={backdrop:backdrop,box:box,nav:nav};document.body.style.overflow='hidden';
    backdrop.addEventListener('click',closeModal);box.addEventListener('click',function(e){if(e.target.closest('.momentum-close')||e.target.closest('[data-modal-services]'))closeModal();});nav.querySelector('[data-modal-prev]').addEventListener('click',function(){navigate(-1);});nav.querySelector('[data-modal-next]').addEventListener('click',function(){navigate(1);});
    requestAnimationFrame(function(){backdrop.style.opacity='1';positionModal(box);box.querySelector('.momentum-modal-img').style.width=innerWidth<768?'100%':'48%';box.querySelector('.momentum-modal-img').style.height=innerWidth<768?'45%':'100%';box.querySelector('.momentum-modal-content').style.left=innerWidth<768?'0':'48%';box.querySelector('.momentum-modal-content').style.top=innerWidth<768?'45%':'0';box.querySelector('.momentum-modal-content').style.width=innerWidth<768?'100%':'52%';box.querySelector('.momentum-modal-content').style.height=innerWidth<768?'55%':'100%';box.querySelectorAll('.momentum-modal-content>*').forEach(function(el,i){el.animate([{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:220+i*55,easing:'ease-out',fill:'both'});});});
    document.addEventListener('keydown',onKey);}
  function modalMarkup(item){var image=imageSet[modalIndex%imageSet.length],label=typeLabels[item.ic]||'Workshop service';return '<div class="momentum-modal-img"><img src="'+image+'" alt="Workshop service image"><span class="card-tag">'+esc(label)+'</span></div><button class="momentum-close" type="button" aria-label="Close details">×</button><div class="momentum-modal-content"><span class="momentum-modal-kicker">SHEHZAD AUTO · WORKSHOP SERVICE</span><h2>'+esc(item.t)+'</h2><p>'+esc(serviceSummary(item))+'</p><div class="momentum-modal-rule"></div><div class="momentum-modal-buttons"><a href="'+bookUrl(item)+'">Book this service <span aria-hidden="true">↗</span></a><button type="button" data-modal-services>View all services</button></div><div class="momentum-specs"><span>Vehicle-specific scope</span><span>Discuss findings first</span><span>Karachi workshop</span></div></div>';}
  function navigate(dir){if(!modal||modalBusy)return;modalBusy=true;var old=modal.box.querySelector('.momentum-modal-content'),img=modal.box.querySelector('.momentum-modal-img img');old.style.opacity='0';img.style.opacity='0';img.style.transform='scale(1.025)';setTimeout(function(){modalIndex=(modalIndex+dir+slides.length)%slides.length;s.target=s.x+dir*(dimensions().width+22);var item=slides[modalIndex];modal.box.setAttribute('aria-label',item.t+' service details');modal.box.querySelector('.momentum-modal-img').innerHTML='<img src="'+imageSet[modalIndex%imageSet.length]+'" alt="Workshop service image"><span class="card-tag">'+esc(typeLabels[item.ic]||'Workshop service')+'</span>';modal.box.querySelector('.momentum-modal-content').outerHTML=modalContentMarkup(item);var content=modal.box.querySelector('.momentum-modal-content'),newImg=modal.box.querySelector('.momentum-modal-img img');content.style.opacity='0';newImg.style.opacity='0';requestAnimationFrame(function(){content.style.opacity='1';newImg.style.opacity='1';newImg.style.transform='scale(1)';content.querySelectorAll('>*').forEach(function(el,i){el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:i*35,easing:'ease-out',fill:'both'});});setTimeout(function(){modalBusy=false;},300);});},200);}
  function modalContentMarkup(item){return '<div class="momentum-modal-content"><span class="momentum-modal-kicker">SHEHZAD AUTO · WORKSHOP SERVICE</span><h2>'+esc(item.t)+'</h2><p>'+esc(serviceSummary(item))+'</p><div class="momentum-modal-rule"></div><div class="momentum-modal-buttons"><a href="'+bookUrl(item)+'">Book this service <span aria-hidden="true">↗</span></a><button type="button" data-modal-services>View all services</button></div><div class="momentum-specs"><span>Vehicle-specific scope</span><span>Discuss findings first</span><span>Karachi workshop</span></div></div>';}
  function closeModal(){if(!modal)return;document.removeEventListener('keydown',onKey);var old=modal;old.backdrop.style.opacity='0';old.box.style.opacity='0';old.box.style.transform='scale(.96)';old.box.style.transition='opacity .24s,transform .24s';old.nav.style.opacity='0';setTimeout(function(){old.backdrop.remove();old.box.remove();old.nav.remove();modal=null;document.body.style.overflow='';},260);}
  function onKey(e){if(!modal)return;if(e.key==='Escape')closeModal();else if(e.key==='ArrowLeft')navigate(-1);else if(e.key==='ArrowRight')navigate(1);}
  document.addEventListener('DOMContentLoaded',function(){Promise.resolve(window.SA_READY).then(init).catch(init);});
  window.addEventListener('pagehide',function(){cancelAnimationFrame(frame);if(modal)closeModal();});
})();
