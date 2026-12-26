/* Arc-style customer selector for the homepage review carousel. */
(function(){
 function mount(host){
  var carousel=host.querySelector('.review-carousel'); if(!carousel||carousel.dataset.arcReady)return;
  carousel.dataset.arcReady='true'; var cards=Array.from(carousel.querySelectorAll('.review-card'));
  if(!cards.length)return;
  var arc=document.createElement('div');arc.className='review-arc-selectors';arc.setAttribute('role','group');arc.setAttribute('aria-label','Choose a customer review');
  var buttons=cards.map(function(card,i){
   var name=card.querySelector('.review-meta h3')?.textContent.trim()||'Customer';var button=document.createElement('button');button.type='button';button.className='review-arc-avatar';button.textContent=(name.match(/[A-Za-z0-9]/)||['?'])[0].toUpperCase();var avatar=card.querySelector('.review-avatar-image');if(avatar){var image=document.createElement('img');image.src=avatar.src;image.alt='';image.setAttribute('aria-hidden','true');button.classList.add('has-avatar');button.appendChild(image)}button.title='Read review from '+name;button.setAttribute('aria-label','Show review from '+name);button.setAttribute('aria-current',i===0?'true':'false');
   button.addEventListener('click',function(){var dot=carousel.querySelectorAll('.review-dot')[i];if(dot)dot.click();else{cards.forEach(function(c,j){c.hidden=j!==i;});setActive(i);}});arc.appendChild(button);return button;
  });
  function setActive(i){buttons.forEach(function(b,j){b.setAttribute('aria-current',i===j?'true':'false');});}
  function activeFromTransform(){var track=carousel.querySelector('.review-track');if(!track)return;var m=(track.style.transform||'').match(/-?([\d.]+)%/);if(m)setActive(Math.round(parseFloat(m[1])/100)%buttons.length);}
  var track=carousel.querySelector('.review-track');if(track)new MutationObserver(activeFromTransform).observe(track,{attributes:true,attributeFilter:['style']});
  carousel.appendChild(arc);
  if(cards.length===1){cards[0].hidden=false;}
 }
 function init(){document.querySelectorAll('[data-reviews]').forEach(function(host){mount(host);new MutationObserver(function(){mount(host);}).observe(host,{childList:true,subtree:true});});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
