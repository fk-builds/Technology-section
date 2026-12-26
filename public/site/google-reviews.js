/* Fetch reviews from the workshop's own Google Place through the same-origin API. */
(function(){
  var endpoint='/api/google-reviews';
  var refreshEvery=15*60*1000;
  var busy=false;
  async function refresh(){
    if(busy||document.hidden||typeof window.SA_SET_REVIEWS!=='function')return;
    busy=true;
    try{
      var response=await fetch(endpoint,{headers:{Accept:'application/json'},cache:'no-store'});
      if(!response.ok)return;
      var payload=await response.json();
      if(Array.isArray(payload.reviews))window.SA_SET_REVIEWS(payload.reviews);
    }catch(_error){/* Keep the last published reviews if the network/API is temporarily unavailable. */}
    finally{busy=false;}
  }
  function init(){
    Promise.resolve(window.SA_READY).then(function(){refresh();setInterval(refresh,refreshEvery);});
    document.addEventListener('visibilitychange',function(){if(!document.hidden)refresh();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
