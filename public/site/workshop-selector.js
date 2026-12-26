/* Workshop-services selector inspired by an editorial product picker; CMS service data is authoritative. */
(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.querySelector('[data-workshop-selector]');
  if (!root) return;

  function escapeHTML(value){return String(value == null ? '' : value).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
  function iconFor(key){
    var map={scan:'scan',cpu:'cpu',wrench:'wrench',fuel:'fuel',drop:'drop',piston:'piston'};
    return (window.SERVICE_ICONS && window.SERVICE_ICONS[map[key]||'cpu']) || '';
  }
  function setup(){
    var source=Array.isArray(window.C && C.services)?C.services:[];
    var approved=window.APPROVED_SERVICE_TITLES || [];
    var items=source.filter(function(item){return item&&approved.indexOf(String(item.t||'').trim())!==-1;});
    if(!items.length){root.hidden=true;return;}
    var track=root.querySelector('[data-workshop-cards]');
    var title=root.querySelector('[data-stage-title]'),copy=root.querySelector('[data-stage-copy]'),ghost=root.querySelector('[data-stage-ghost]');
    var icon=root.querySelector('[data-stage-icon]'),number=root.querySelector('[data-stage-number]'),total=root.querySelector('[data-stage-total]');
    var book=root.querySelector('[data-stage-book]'),hint=root.querySelector('[data-stage-hint]');
    var cards=[];var current=0;var animating=false;var queued=null;var autoplay=0;var stopped=false;
    total.textContent=String(items.length).padStart(2,'0');
    track.innerHTML=items.map(function(item,i){
      return '<button type="button" class="workshop-card" data-workshop-index="'+i+'" aria-pressed="false" aria-label="Show service '+(i+1)+': '+escapeHTML(item.t)+'"><span class="workshop-card-index">'+String(i+1).padStart(2,'0')+'</span><span class="workshop-card-icon" aria-hidden="true">'+iconFor(item.ic)+'</span><span class="workshop-card-title">'+escapeHTML(item.t)+'</span><span class="workshop-card-rule" aria-hidden="true"></span></button>';
    }).join('');
    cards=Array.from(track.querySelectorAll('.workshop-card'));
    function stopAutoplay(){stopped=true;clearInterval(autoplay);}
    function serviceCopy(item){return String(item.p||'').split(/\n+/).map(function(x){return x.trim();}).filter(Boolean).join(' · ');}
    function show(next,instant){
      next=Math.max(0,Math.min(items.length-1,next));
      if(next===current&&!instant)return;
      if(animating){queued={next:next,instant:!!instant};return;}
      var old=current;current=next;var item=items[current];
      cards.forEach(function(card,i){card.classList.toggle('is-selected',i===current);card.setAttribute('aria-pressed',i===current?'true':'false');});
      var href='/book-appointment?service='+encodeURIComponent(String(item.t||''));
      book.href=href;
      number.textContent=String(current+1).padStart(2,'0');
      if(instant||reduced||!root.animate){title.textContent=item.t;copy.textContent=serviceCopy(item);ghost.textContent=String(item.t||'').toUpperCase();icon.innerHTML=iconFor(item.ic);return;}
      animating=true;
      var fadeOut=[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-10px)'}];
      var fadeIn=[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}];
      var out=[title,copy,ghost,icon].map(function(el){return el.animate(fadeOut,{duration:190,easing:'ease-in',fill:'both'});});
      Promise.all(out.map(function(a){return a.finished.catch(function(){});})).then(function(){
        title.textContent=item.t;copy.textContent=serviceCopy(item);ghost.textContent=String(item.t||'').toUpperCase();icon.innerHTML=iconFor(item.ic);
        var ins=[title,copy,icon].map(function(el){return el.animate(fadeIn,{duration:430,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});});
        return Promise.all(ins.map(function(a){return a.finished.catch(function(){});}));
      }).then(function(){
        [title,copy,ghost,icon].forEach(function(el){el.getAnimations().forEach(function(a){a.cancel();});});
        animating=false;
        if(queued){var q=queued;queued=null;show(q.next,q.instant);}
      });
      if(cards[current])cards[current].scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
    }
    cards.forEach(function(card){card.addEventListener('click',function(){stopAutoplay();show(Number(card.dataset.workshopIndex));});});
    root.querySelector('[data-workshop-prev]').addEventListener('click',function(){stopAutoplay();show(current-1);});
    root.querySelector('[data-workshop-next]').addEventListener('click',function(){stopAutoplay();show(current+1);});
    root.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'){e.preventDefault();stopAutoplay();show(current+1);}else if(e.key==='ArrowLeft'){e.preventDefault();stopAutoplay();show(current-1);}});
    var wheel={history:[],previous:0,at:0,armed:true,dir:0,lastStep:0};
    root.addEventListener('wheel',function(e){
      if(innerWidth<=820||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
      var dir=Math.sign(e.deltaY);var now=performance.now();var value=Math.abs(e.deltaY)*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1);
      if(!dir)return;
      if((now-wheel.at)>180||dir!==wheel.dir){wheel.history=[];wheel.armed=true;}
      if(wheel.previous>0&&value<wheel.previous*.97)wheel.armed=true;
      var avg=wheel.history.length?wheel.history.reduce(function(sum,n){return sum+n;},0)/wheel.history.length:0;
      var impulse=wheel.armed&&(!wheel.history.length||value>avg*1.35+2);
      var sustained=wheel.history.length>=2&&value>=avg*.98&&value>=8&&(now-wheel.lastStep)>=1200;
      wheel.history.push(value);if(wheel.history.length>4)wheel.history.shift();
      var canMove=(dir>0&&current<items.length-1)||(dir<0&&current>0);
      if(!canMove){wheel.previous=value;wheel.at=now;wheel.dir=dir;return;}
      e.preventDefault();
      if(impulse||sustained){wheel.armed=false;wheel.lastStep=now;stopAutoplay();show(current+dir);}
      wheel.previous=value;wheel.at=now;wheel.dir=dir;
    },{passive:false});
    var startX=0,startY=0;
    root.querySelector('.workshop-stage-art').addEventListener('pointerdown',function(e){startX=e.clientX;startY=e.clientY;},{passive:true});
    root.querySelector('.workshop-stage-art').addEventListener('pointerup',function(e){var dx=e.clientX-startX,dy=e.clientY-startY;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){stopAutoplay();show(current+(dx<0?1:-1));}},{passive:true});
    root.addEventListener('pointerdown',stopAutoplay,{once:true});
    root.addEventListener('focusin',stopAutoplay,{once:true});
    document.addEventListener('visibilitychange',function(){if(document.hidden)clearInterval(autoplay);});
    show(0,true);
    if(!reduced&&items.length>1){autoplay=setInterval(function(){if(!stopped&&!document.hidden)show((current+1)%items.length);},4200);}
    if(hint&&reduced)hint.textContent='Choose a service to view details';
  }
  document.addEventListener('DOMContentLoaded',function(){Promise.resolve(window.SA_READY).then(setup).catch(setup);});
})();
