/* Accessible, responsive arc carousel for the homepage service cards. */
(function(){
  function mount(root){
    var stage=root.querySelector('.arc-services-stage'), grid=root.querySelector('[data-grid="services"]');
    var dots=root.querySelector('[data-arc-dots]'), prev=root.querySelector('[data-arc-prev]'), next=root.querySelector('[data-arc-next]');
    if(!stage||!grid||!dots||root.dataset.arcMounted==='true')return;
    root.dataset.arcMounted='true'; var index=0, cards=[];
    function layout(){
      cards=Array.from(grid.querySelectorAll('.svc'));
      if(!cards.length){dots.replaceChildren();return;}
      index=Math.min(index,cards.length-1); var narrow=innerWidth<650, cardW=narrow?Math.min(210,stage.clientWidth*.58):225, cardH=narrow?230:250;
      grid.style.setProperty('--arc-card-w',cardW+'px'); grid.style.setProperty('--arc-card-h',cardH+'px');
      grid.style.height=(narrow?370:430)+'px';
      cards.forEach(function(card,i){
        var delta=i-index, theta=(-90+delta*(narrow?31:25))*Math.PI/180;
        var radius=stage.clientWidth*(narrow?.62:.43), x=stage.clientWidth/2+radius*Math.cos(theta)-cardW/2;
        var y=(narrow?30:35)+radius*.57*(1+Math.sin(theta));
        var depth=Math.abs(delta), scale=depth===0?1:Math.max(.68,1-depth*.11);
        card.style.width=cardW+'px'; card.style.height=cardH+'px'; card.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
        card.style.zIndex=String(100-depth); card.style.opacity=depth>3?'0':String(Math.max(.24,1-depth*.18)); card.classList.toggle('is-arc-active',i===index);
        card.setAttribute('aria-hidden',depth>3?'true':'false'); card.querySelectorAll('a').forEach(function(a){a.tabIndex=(i===index||depth<=1)?0:-1;});
      });
      dots.replaceChildren(); cards.forEach(function(card,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show service '+(i+1)+': '+(card.querySelector('h3')?.textContent.trim()||'Workshop service'));b.setAttribute('aria-current',i===index?'true':'false');b.addEventListener('click',function(){index=i;layout();});dots.appendChild(b);});
      prev.disabled=cards.length<2;next.disabled=cards.length<2;
    }
    function move(step){if(!cards.length)return;index=(index+step+cards.length)%cards.length;layout();}
    prev.addEventListener('click',function(){move(-1);});next.addEventListener('click',function(){move(1);});
    grid.addEventListener('click',function(e){var card=e.target.closest('.svc');if(!card)return;var i=cards.indexOf(card);if(i!==index){e.preventDefault();index=i;layout();}});
    var observer=new MutationObserver(function(){cards=Array.from(grid.querySelectorAll('.svc'));index=Math.min(index,Math.max(0,cards.length-1));layout();});observer.observe(grid,{childList:true});
    root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){move(-1);}else if(e.key==='ArrowRight'){move(1);}});
    window.addEventListener('resize',layout,{passive:true}); layout();
  }
  function init(){document.querySelectorAll('[data-arc-services]').forEach(mount);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
