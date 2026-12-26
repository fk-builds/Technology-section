/* ===== Shehzad Auto — Admin Panel (full store control) ===== */
var SA_ADMIN_USER = null;
var FIELD_GROUPS = [
  {name:'Brand & Homepage',fields:[['brand_top','Brand name','text'],['brand_sub','Brand subtitle','text'],['nav_btn','Navigation button','text'],['hero_l1','Hero title line 1','text'],['hero_l2','Hero title line 2','text'],['hero_l3','Hero title line 3','text'],['hero_eyebrow','Hero eyebrow','text'],['homepage_hero_copy','Homepage hero description','ta'],['hero_cta_services','Hero booking button','text'],['hero_cta_contact','Hero contact button','text'],['h_services_sub','Services introduction','ta'],['sub_about','About introduction','ta'],['h_machinery_sub','Technology introduction','ta']]},
  {name:'Homepage — Section Copy',fields:[['marquee_text','Marquee content','text'],['intro_title','Intro heading','text'],['intro_emphasis','Intro emphasized line','text'],['intro_link','Intro link label','text'],['services_title','Services heading','text'],['services_emphasis','Services emphasized line','text'],['services_link','Services link label','text'],['technology_title','Technology heading','text'],['technology_emphasis','Technology emphasized line','text'],['technology_feature_title','Technology feature title','text'],['technology_feature_emphasis','Technology feature emphasis','text'],['technology_feature_copy','Technology feature copy','ta'],['technology_link','Technology link label','text'],['story_label','Process story section label','text'],['story_hint','Process story scroll hint','text'],['story1_title','Story panel 1 title','text'],['story1_emphasis','Story panel 1 emphasis','text'],['story1_copy','Story panel 1 copy','ta'],['story2_title','Story panel 2 title','text'],['story2_emphasis','Story panel 2 emphasis','text'],['story2_copy','Story panel 2 copy','ta'],['story3_title','Story panel 3 title','text'],['story3_emphasis','Story panel 3 emphasis','text'],['story3_copy','Story panel 3 copy','ta'],['story4_title','Story panel 4 title','text'],['story4_emphasis','Story panel 4 emphasis','text'],['story4_copy','Story panel 4 copy','ta'],['story5_title','Story panel 5 title','text'],['story5_emphasis','Story panel 5 emphasis','text'],['story5_copy','Story panel 5 copy','ta'],['gallery_title','Gallery heading','text'],['gallery_emphasis','Gallery emphasized line','text'],['gallery_link','Gallery link label','text'],['gallery_disclaimer','Gallery authenticity note','ta'],['proof_title','Why-us heading','text'],['proof_emphasis','Why-us emphasized line','text'],['proof_copy','Why-us explanation','ta'],['proof_link','Why-us link label','text'],['proof1_title','Proof pillar 1 title','text'],['proof1_copy','Proof pillar 1 copy','ta'],['proof2_title','Proof pillar 2 title','text'],['proof2_copy','Proof pillar 2 copy','ta'],['proof3_title','Proof pillar 3 title','text'],['proof3_copy','Proof pillar 3 copy','ta'],['reviews_title','Reviews heading','text'],['reviews_emphasis','Reviews emphasized line','text'],['reviews_link','Reviews page link label','text'],['cta_title','Final CTA heading','text'],['cta_emphasis','Final CTA emphasized line','text'],['cta_copy','Final CTA copy','ta'],['cta_button','Final CTA booking button','text'],['cta_contact','Final CTA contact link','text']]},

  {name:'Contact & Location',fields:[['m1_phone','Primary phone','text'],['m2_phone','Secondary phone','text'],['m1_wa','Primary WhatsApp number (international digits)','text'],['m2_wa','Secondary WhatsApp number (international digits)','text'],['c_email','Email','text'],['c_addr','Workshop address','ta'],['c_hours','Opening hours','ta'],['c_amen','Workshop amenities/visit notes','ta'],['map_link','Google Maps pin URL','text'],['loc_sub','Location helper text','ta'],['loc_btn','Map button label','text'],['visit_title','Location section title','text'],['foot_tagline','Footer tagline','text'],['fb_link','Facebook URL','text'],['ig_link','Instagram URL','text'],['yt_link','YouTube URL','text'],['tt_link','TikTok URL','text']]},
  {name:'Packages & Pricing',fields:[['h_packages','Package heading','text'],['h_packages_red','Package subtitle','text'],['sub_packages','Package introduction','ta'],['pkg1_t','Package 1 title','text'],['pkg1_price','Package 1 price','text'],['pkg1_per','Package 1 unit label','text'],['pkg1_f','Package 1 inclusions (one per line)','ta'],['pkg2_t','Package 2 title','text'],['pkg2_price','Package 2 price','text'],['pkg2_per','Package 2 unit label','text'],['pkg2_f','Package 2 inclusions (one per line)','ta'],['pkg3_t','Package 3 title','text'],['pkg3_price','Package 3 price','text'],['pkg3_per','Package 3 unit label','text'],['pkg3_f','Package 3 inclusions (one per line)','ta']]},
  {name:'About & Legal Notices',fields:[['m1_name','Lead technician name','text'],['m1_role','Lead technician role','text'],['m1_bio','Lead technician bio','ta'],['m2_name','Second technician name','text'],['m2_role','Second technician role','text'],['m2_bio','Second technician bio','ta'],['sub_contact','Contact introduction','ta'],['privacy_notice','Privacy notice draft (plain text)','ta'],['terms_notice','Terms notice draft (plain text)','ta']]}
];
var IMAGE_FIELDS = [['hero_image','Homepage / hero image'],['m1_image','Shehzad profile photo'],['m2_image','Asif profile photo']];
var SVC_ICONS = {cpu:'Computer',scan:'Scanner',wrench:'Wrench',fuel:'Fuel',drop:'Cleaning',piston:'Engine'};
function esc(value){return String(value==null?'':value).replace(/[&<>\"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c];});}
function val(key){return C && Object.prototype.hasOwnProperty.call(C,key) ? C[key] : '';}
function safeMediaRef(value){var text=String(value||'').trim();if(text.charAt(0)==='/'&&text.charAt(1)!=='/')return text;try{var url=new URL(text);return (url.protocol==='https:'||url.protocol==='http:')?url.href:'';}catch(e){return '';}}
function who(){ return SA_ADMIN_USER ? (SA_ADMIN_USER.email || 'Admin') : ''; }
function saveArr(key){ if (saveContent({ [key]: C[key] })) toast('Saved'); }

/* ---------- SECURE SUPABASE AUTH ---------- */
function showLogin(message){
  document.getElementById('app-view').style.display = 'none';
  document.getElementById('login-view').style.display = 'grid';
  if (message) { var e=document.getElementById('lg-err'); e.textContent=message; e.style.display='block'; }
  var pass=document.getElementById('lg-pass');
  if (pass) pass.onkeydown=function(e){ if(e.key==='Enter') tryLogin(); };
  var go=document.getElementById('lg-go'); if(go) go.onclick=tryLogin;
}
async function verifyAdmin(user){
  var db=initSupabaseClient(); if(!db||!user) return false;
  var r=await db.from('site_admin_roles').select('role').eq('user_id',user.id).maybeSingle();
  if(r.error||!r.data||['admin','editor'].indexOf(r.data.role)<0) return false;
  SA_ADMIN_USER=user; return true;
}
async function tryLogin(){
  var db=initSupabaseClient();
  if(!db){ showLogin('Secure sign-in could not load. Check your connection and retry.'); return; }
  var email=document.getElementById('lg-user').value.trim();
  var password=document.getElementById('lg-pass').value;
  var err=document.getElementById('lg-err'); err.style.display='none';
  var res=await db.auth.signInWithPassword({email:email,password:password});
  if(res.error){ err.textContent='Sign-in failed. Check your email and password.'; err.style.display='block'; return; }
  if(!await verifyAdmin(res.data.user)){
    await db.auth.signOut(); err.textContent='This account has not been granted admin access.'; err.style.display='block'; return;
  }
  location.reload();
}
async function logout(){ var db=initSupabaseClient(); if(db) await db.auth.signOut(); location.reload(); }

/* ---------- APP ---------- */
function renderApp(){
  document.getElementById('login-view').style.display = 'none';
  document.getElementById('app-view').style.display = 'flex';
  document.getElementById('a-who').textContent = who();
  document.querySelectorAll('.a-tab').forEach(function(t){ t.addEventListener('click', function(){ setTab(t.getAttribute('data-tab')); }); });
  bindAdminTools();
  renderSvcMgr(); renderStepMgr(); renderGalMgr(); renderReviewMgr(); renderBannerMgr();
  setTab('dash');
}
function setTab(name){
  document.querySelectorAll('.a-tab').forEach(function(t){ t.classList.toggle('on', t.getAttribute('data-tab') === name); });
  document.querySelectorAll('.a-pane').forEach(function(p){ p.style.display = (p.id === 'pane-' + name) ? 'block' : 'none'; });
  if (name === 'dash') renderDash();
  if (name === 'book') renderBookings();
  if (name === 'msg') renderMessages();
  if (name === 'users') renderUsers();
}

/* dashboard */
async function renderDash(){
  var db=initSupabaseClient();
  var b=[],m=[];
  if(db){
    var results=await Promise.all([db.from('site_bookings').select('*').order('created_at',{ascending:false}),db.from('site_messages').select('id,status').order('created_at',{ascending:false})]);
    if(!results[0].error) b=results[0].data||[];
    if(!results[1].error) m=results[1].data||[];
  }
  var week=b.filter(function(x){return Date.now()-new Date(x.created_at).getTime()<7*864e5;}).length;
  document.getElementById('kpi-book').textContent=b.length;
  var needs=b.filter(function(x){return x.status==='new';}).length+m.filter(function(x){return x.status==='new';}).length;
  document.getElementById('kpi-msg').textContent=needs;
  document.getElementById('kpi-week').textContent=week;
  document.getElementById('kpi-users').textContent=m.filter(function(x){return x.status==='new';}).length;
  var t=document.getElementById('recent-table');
  if(!b.length){t.innerHTML='<tr><td class="empty" colspan="6">No bookings yet — new requests will appear here.</td></tr>';return;}
  t.innerHTML=b.slice(0,6).map(function(x){return '<tr><td><b>'+esc(x.customer_name)+'</b></td><td>'+esc(x.phone)+'</td><td>'+esc(x.package_name||'—')+'</td><td>'+(x.preferred_date?esc(x.preferred_date):'—')+'</td><td>'+statusSelect('booking',x)+'</td><td style="color:var(--faint)">'+new Date(x.created_at).toLocaleDateString()+'</td></tr>';}).join('');
  wireStatusUpdates(t,'site_bookings','data-status-book');
}

/* static content editor */
function buildContentEditor(){
  var host = document.getElementById('content-editor');
  var html = '';
  var configured={};
  FIELD_GROUPS.forEach(function(g){
    html += '<div class="a-card"><h3>'+esc(g.name)+'</h3><div class="cd">Edit text that appears around the website. Changes sync to the live content store.</div><div class="form-grid">';
    g.fields.forEach(function(f){
      var k = f[0], lab = f[1], type = f[2]; configured[k]=true;
      html += '<div class="field '+(type==='ta'?'full':'')+'"><label>'+lab+'</label>';
      if (type === 'ta') html += '<textarea data-key="'+k+'" rows="3">'+esc(val(k))+'</textarea>';
      else html += '<input type="'+(k==='map_link'?'url':k==='c_email'?'email':'text')+'" data-key="'+k+'" value="'+esc(val(k))+'">';
      html += '</div>';
    });
    html += '</div></div>';
  });
  var advanced=Object.keys(C||{}).filter(function(key){return !configured[key]&&typeof C[key]==='string';});
  if(advanced.length){
    html += '<details class="a-card advanced-fields"><summary><b>Advanced content fields</b><span>All remaining published text, labels, and links ('+advanced.length+')</span></summary><div class="form-grid">';
    advanced.forEach(function(key){var label=key.replace(/_/g,' ').replace(/\b[a-z]/g,function(letter){return letter.toUpperCase();}),value=String(C[key]||''),long=value.length>100||value.indexOf('\n')!==-1;
      html+='<div class="field '+(long?'full':'')+'"><label>'+esc(label)+' <code>'+esc(key)+'</code></label>'+(long?'<textarea data-key="'+esc(key)+'" rows="3">'+esc(value)+'</textarea>':'<input type="text" data-key="'+esc(key)+'" value="'+esc(value)+'">')+'</div>';
    });
    html+='</div></details>';
  }
  host.innerHTML = html;
  host.querySelectorAll('[data-key]').forEach(function(el){
    el.addEventListener('change', function(){
      var key=el.getAttribute('data-key'), value=el.value.trim();
      if(key==='map_link'){
        try { var parsed=new URL(value); if(parsed.protocol!=='https:'&&parsed.protocol!=='http:') throw new Error('scheme'); }
        catch(e){ toast('Enter a valid http or https map URL'); el.value=val(key); return; }
      }
      saveContent({ [key]: value });
      toast('Saved: ' + key);
    });
  });
}

/* HOMEPAGE BANNERS — dynamic image/video, copy, audio, timing */
function renderBannerMgr(){
  var host=document.getElementById('banner-mgr');if(!host)return;
  var slides=Array.isArray(C.bannerSlides)?C.bannerSlides:[];
  var html='<div class="a-card"><h3>Homepage Banners — Add / Edit / Remove</h3><div class="cd">Add any number of image or video banners. Use a direct media URL or an uploaded media link. Videos autoplay muted by default; sound can be enabled, though browsers may require a tap before audio plays.</div>';
  slides.forEach(function(x,i){html+='<div class="m-item"><h4>Banner '+(i+1)+'</h4><div class="form-grid">'
    +'<div class="field"><label>Media type</label><select data-ban-type="'+i+'"><option value="image"'+(x.type!=='video'?' selected':'')+'>Image</option><option value="video"'+(x.type==='video'?' selected':'')+'>Video</option></select></div>'
    +'<div class="field"><label>Image / video URL</label><input type="url" placeholder="/imgs/banner.mp4 or https://…" data-ban-media="'+i+'" value="'+esc(x.media||'')+'"></div>'
    +'<div class="field"><label>Video poster image (optional)</label><input type="url" data-ban-poster="'+i+'" value="'+esc(x.poster||'')+'"></div>'
    +'<div class="field"><label>Small line</label><input data-ban-kicker="'+i+'" value="'+esc(x.kicker||'')+'"></div>'
    +'<div class="field"><label>Banner text</label><input data-ban-title="'+i+'" value="'+esc(x.title||'')+'"></div>'
    +'<div class="field"><label>Button label (optional)</label><input data-ban-button="'+i+'" value="'+esc(x.button||'')+'"></div>'
    +'<div class="field"><label>Button link (optional)</label><input data-ban-href="'+i+'" value="'+esc(x.href||'')+'"></div>'
    +'<div class="field"><label><input type="checkbox" data-ban-showtext="'+i+'" '+(x.showText===false?'':'checked')+'> Show banner text</label><label><input type="checkbox" data-ban-audio="'+i+'" '+(x.audio?'checked':'')+'> Enable video audio</label></div>'
    +'</div><button type="button" class="a-del" data-rmbanner="'+i+'">Remove banner '+(i+1)+'</button></div>';});
  html+='<button type="button" class="btn btn-ghost" id="add-banner">+ Add banner</button></div>';host.innerHTML=html;
  function bind(attr,key,transform){host.querySelectorAll('['+attr+']').forEach(function(el){el.addEventListener('change',function(){var i=+el.getAttribute(attr),v=transform?transform(el):el.value;C.bannerSlides[i][key]=v;saveContent({bannerSlides:C.bannerSlides});toast('Banner saved');});});}
  bind('data-ban-type','type');bind('data-ban-media','media');bind('data-ban-poster','poster');bind('data-ban-kicker','kicker');bind('data-ban-title','title');bind('data-ban-button','button');bind('data-ban-href','href');bind('data-ban-showtext','showText',function(e){return e.checked;});bind('data-ban-audio','audio',function(e){return e.checked;});
  host.querySelectorAll('[data-rmbanner]').forEach(function(b){b.onclick=function(){var i=+b.dataset.rmbanner;if(confirm('Remove this homepage banner?')){C.bannerSlides.splice(i,1);saveContent({bannerSlides:C.bannerSlides});renderBannerMgr();}};});
  host.querySelector('#add-banner').onclick=function(){C.bannerSlides.push({type:'image',media:'',poster:'',kicker:'',title:'',button:'',href:'',showText:false,audio:false});saveContent({bannerSlides:C.bannerSlides});renderBannerMgr();};
}

/* SERVICES — add / edit / remove */
function iconOptions(sel){
  var o = '';
  for (var k in SVC_ICONS) o += '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+SVC_ICONS[k]+'</option>';
  return o;
}
function renderSvcMgr(){
  var host = document.getElementById('svc-mgr'); if (!host) return;
  var arr = C.services || [];
  var html = '<div class="a-card"><h3>Core Services — Add / Edit / Remove</h3><div class="cd">These cards appear on the Home page and Machinery page. Changes apply instantly.</div>';
  arr.forEach(function(it, i){
    html += '<div class="m-item">'
      + '<div class="form-grid"><div class="field"><label>Service '+(i+1)+' — Title</label><input data-svct="'+i+'" value="'+esc(it.t)+'"></div>'
      + '<div class="field"><label>Icon</label><select data-svci="'+i+'">'+iconOptions(it.ic||'cpu')+'</select></div>'
      + '<div class="field"><label>Stable route key</label><input value="'+esc(serviceSlug(it,i))+'" readonly aria-readonly="true"><small>Existing detail-page IDs stay fixed. New services link to the booking form.</small></div></div>'
      + '<div class="field" style="margin-top:10px"><label>Service '+(i+1)+' — Points (one per line, max 3)</label><textarea data-svcp="'+i+'" rows="3">'+esc(it.p)+'</textarea></div>'
      + '<div class="field" style="margin-top:10px"><label></label><button class="a-del" data-rmsvc="'+i+'">Delete Service '+(i+1)+'</button></div>'
      + '</div>';
  });
  html += '<button class="btn btn-ghost" id="add-svc" style="margin-top:8px">+ Add New Service</button></div>';
  host.innerHTML = html;
  host.querySelectorAll('[data-svct]').forEach(function(inp){
    inp.addEventListener('change', function(){ var i=+inp.getAttribute('data-svct'),item=C.services[i];if(!item.slug)item.slug=serviceSlug(item,i);item.t=inp.value.trim();saveArr('services');renderSvcMgr(); });
  });
  host.querySelectorAll('[data-svcp]').forEach(function(inp){
    inp.addEventListener('change', function(){ var i=+inp.getAttribute('data-svcp'),item=C.services[i];if(!item.slug)item.slug=serviceSlug(item,i);item.p=inp.value;saveArr('services'); });
  });
  host.querySelectorAll('[data-svci]').forEach(function(sel){
    sel.addEventListener('change', function(){ var i=+sel.getAttribute('data-svci'),item=C.services[i];if(!item.slug)item.slug=serviceSlug(item,i);item.ic=sel.value;saveArr('services'); });
  });
  host.querySelectorAll('[data-rmsvc]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var i = +btn.getAttribute('data-rmsvc');
      if (!confirm('Delete "' + C.services[i].t + '" from the website?')) return;
      C.services.splice(i, 1); saveArr('services'); renderSvcMgr();
    });
  });
  document.getElementById('add-svc').addEventListener('click', function(){
    C.services.push({ t: 'New Service', p: 'Point one\nPoint two\nPoint three', ic: 'cpu' });
    saveArr('services'); renderSvcMgr();
  });
}

/* PROCESS STEPS — add / edit / remove */
function renderStepMgr(){
  var host = document.getElementById('step-mgr'); if (!host) return;
  var arr = C.steps || [];
  var html = '<div class="a-card"><h3>Protocol Steps — Add / Edit / Remove</h3><div class="cd">The process cards shown on the Machinery page.</div>';
  arr.forEach(function(it, i){
    html += '<div class="m-item">'
      + '<div class="form-grid"><div class="field"><label>Step '+(i+1)+' — Title</label><input data-stpt="'+i+'" value="'+esc(it.t)+'"></div>'
      + '<div class="field"><label>Bottom Note</label><input data-stpn="'+i+'" value="'+esc(it.n)+'"></div></div>'
      + '<div class="field" style="margin-top:10px"><label>Step '+(i+1)+' — Description</label><textarea data-stpd="'+i+'" rows="2">'+esc(it.d)+'</textarea></div>'
      + '<div class="field" style="margin-top:10px"><label></label><button class="a-del" data-rmstep="'+i+'">Delete Step '+(i+1)+'</button></div>'
      + '</div>';
  });
  html += '<button class="btn btn-ghost" id="add-step" style="margin-top:8px">+ Add New Step</button></div>';
  host.innerHTML = html;
  var bind = function(attr, f){
    host.querySelectorAll('[' + attr + ']').forEach(function(inp){
      inp.addEventListener('change', function(){ C.steps[+inp.getAttribute(attr)][f] = inp.value; saveArr('steps'); });
    });
  };
  bind('data-stpt','t'); bind('data-stpd','d'); bind('data-stpn','n');
  host.querySelectorAll('[data-rmstep]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var i = +btn.getAttribute('data-rmstep');
      if (!confirm('Delete step "' + C.steps[i].t + '"?')) return;
      C.steps.splice(i, 1); saveArr('steps'); renderStepMgr();
    });
  });
  document.getElementById('add-step').addEventListener('click', function(){
    C.steps.push({ t: 'New Step', d: 'Describe this step…', n: 'Note' });
    saveArr('steps'); renderStepMgr();
  });
}

function renderReviewMgr(){
  var host=document.getElementById('review-mgr'); if(!host)return;
  var arr=Array.isArray(C.reviews)?C.reviews:[];
  var html='<div class="a-card"><h3>Customer Reviews — Add / Edit / Remove</h3><p class="cd">Publish only customer-provided wording. Add a public source URL when available; workshop-shared reviews are labeled as such and are not presented as Google reviews without a Google source link.</p>';
  arr.forEach(function(item,i){
    item=item||{};
    html+='<div class="m-item"><div class="form-grid"><div class="field"><label>Reviewer name as shown by source</label><input data-rname="'+i+'" value="'+esc(item.name||'')+'"></div><div class="field"><label>Public source URL (optional)</label><input type="url" data-rurl="'+i+'" value="'+esc(item.source_url||'')+'"></div><div class="field full"><label>Exact review wording</label><textarea data-rquote="'+i+'" rows="3">'+esc(item.quote||'')+'</textarea></div><div class="full"><button type="button" class="a-del" data-rmreview="'+i+'">Remove review</button></div></div></div>';
  });
  html+='<button type="button" class="btn btn-ghost" id="add-review">+ Add Customer Review</button></div>';
  host.innerHTML=html;
  function bind(attr,key){host.querySelectorAll('['+attr+']').forEach(function(el){el.addEventListener('change',function(){var i=+el.getAttribute(attr),value=el.value.trim();if(key==='source_url'&&value){try{var u=new URL(value);if(u.protocol!=='https:'&&u.protocol!=='http:')throw new Error('url');}catch(e){toast('Review source must be a valid http or https URL');el.value=arr[i][key]||'';return;}}arr[i][key]=value;C.reviews=arr;saveArr('reviews');});});}
  bind('data-rname','name');bind('data-rquote','quote');bind('data-rurl','source_url');
  host.querySelectorAll('[data-rmreview]').forEach(function(btn){btn.addEventListener('click',function(){var i=+btn.getAttribute('data-rmreview');if(!confirm('Remove this review from the website?'))return;arr.splice(i,1);C.reviews=arr;saveArr('reviews');renderReviewMgr();});});
  document.getElementById('add-review').addEventListener('click',function(){arr.push({name:'',quote:'',source_url:'',source_type:'workshop-provided',source_label:'Customer feedback shared by workshop'});C.reviews=arr;saveArr('reviews');renderReviewMgr();});
}

async function uploadMedia(file){
  var db=initSupabaseClient();
  if(!db){toast('Image storage is unavailable');return null;}
  var safe=(file.name||'image').replace(/[^a-zA-Z0-9._-]/g,'-');
  var path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'-'+safe;
  var result=await db.storage.from('workshop-media').upload(path,file,{contentType:file.type||'image/jpeg',upsert:false});
  if(result.error){console.error(result.error);toast('Upload failed — check admin access or use an image URL');return null;}
  return db.storage.from('workshop-media').getPublicUrl(path).data.publicUrl;
}

/* IMAGES */
function buildImages(){
  var host = document.getElementById('image-editor');
  var html = '';
  IMAGE_FIELDS.forEach(function(f){
    html += '<div class="img-row" data-k="'+f[0]+'">'
      + '<img class="thumb" src="'+esc(safeMediaRef(val(f[0])))+'" alt="'+esc(f[1])+'">'
      + '<div class="meta"><b>'+esc(f[1])+'</b><input placeholder="Paste image link (https://…) or upload below" data-url="'+f[0]+'"></div>'
      + '<label class="up">Upload<input type="file" accept="image/*" data-file="'+f[0]+'" hidden></label>'
      + '</div>';
  });
  host.innerHTML = html;
  host.querySelectorAll('input[data-url]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var k = inp.getAttribute('data-url');
      var url=safeMediaRef(inp.value);
      if (!url) { toast('Use a same-site image path or http/https image URL'); inp.value=val(k); return; }
      if (saveContent({ [k]: url })) { var row=inp.closest('.img-row'); if(row)row.querySelector('.thumb').src=url; toast('Image updated'); }
    });
  });
  host.querySelectorAll('input[data-file]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var file = inp.files[0]; if (!file) return;
      uploadMedia(file).then(function(url){
        if (url && saveContent({ [inp.getAttribute('data-file')]: url })) { var row=inp.closest('.img-row'); if(row)row.querySelector('.thumb').src=url; toast('Image uploaded'); }
      });
    });
  });
}

/* GALLERY — add / remove photos */
function renderGalMgr(){
  var host = document.getElementById('gal-mgr'); if (!host) return;
  var arr = C.gallery || [];
  var html = '<div class="a-card"><h3>Gallery Photos — Add / Remove</h3><div class="cd">Photos shown on the Gallery page (and About).</div>'
    + '<div class="gal-grid">';
  arr.forEach(function(src, i){
    html += '<div class="gal-item"><img src="'+esc(src)+'" alt="Workshop gallery image"><input aria-label="Edit image URL '+(i+1)+'" data-edgal="'+i+'" value="'+esc(src)+'"><div><button type="button" class="a-del" data-upgal="'+i+'">Move up</button> <button type="button" class="a-del" data-dngal="'+i+'">Move down</button> <button type="button" class="a-del" data-rmgal="'+i+'">Remove</button></div></div>';
  });
  html += '</div>'
    + '<div class="form-grid" style="margin-top:18px">'
    + '<div class="field"><label>Add by link</label><input id="gal-url" placeholder="https://…/photo.jpg"></div>'
    + '<div class="field"><label>…or upload a photo</label><label class="up">Choose Photo<input type="file" accept="image/*" id="gal-file" hidden></label></div>'
    + '<div class="full"><button class="btn btn-ghost" id="gal-add">Add Photo by Link</button></div>'
    + '</div></div>';
  host.innerHTML = html;
  host.querySelectorAll('[data-edgal]').forEach(function(inp){inp.addEventListener('change',function(){var i=+inp.getAttribute('data-edgal'),value=safeMediaRef(inp.value);if(!value){toast('Use a same-site image path or http/https image URL');inp.value=arr[i];return;}arr[i]=value;C.gallery=arr;saveArr('gallery');renderGalMgr();});});
  host.querySelectorAll('[data-upgal],[data-dngal]').forEach(function(btn){btn.addEventListener('click',function(){var i=+(btn.getAttribute('data-upgal')||btn.getAttribute('data-dngal')),delta=btn.hasAttribute('data-upgal')?-1:1,j=i+delta;if(j<0||j>=arr.length)return;var tmp=arr[i];arr[i]=arr[j];arr[j]=tmp;C.gallery=arr;saveArr('gallery');renderGalMgr();});});
  host.querySelectorAll('[data-rmgal]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var i = +btn.getAttribute('data-rmgal');
      C.gallery.splice(i, 1); saveArr('gallery'); renderGalMgr();
    });
  });
  document.getElementById('gal-add').addEventListener('click', function(){
    var v = safeMediaRef(document.getElementById('gal-url').value);
    if (!v) { toast('Enter a same-site image path or http/https photo URL'); return; }
    C.gallery.push(v); saveArr('gallery'); renderGalMgr();
  });
  document.getElementById('gal-file').addEventListener('change', function(){
    var file = this.files[0]; if (!file) return;
    uploadMedia(file).then(function(url){ if(url){ C.gallery.push(url); saveArr('gallery'); renderGalMgr(); } });
  });
}

/* bookings / messages */
var adminBookings=[], adminMessages=[];
function statusSelect(kind,item){
  var key=kind==='booking'?'data-status-book':'data-status-msg';
  var statuses=kind==='booking'?['new','confirmed','completed','cancelled']:['new','read','replied','archived'];
  return '<select class="status-select" '+key+'="'+esc(item.id)+'" aria-label="Update status">'+statuses.map(function(status){return '<option value="'+status+'"'+(item.status===status?' selected':'')+'>'+status.charAt(0).toUpperCase()+status.slice(1)+'</option>';}).join('')+'</select>';
}
function wireStatusUpdates(host,table,key){
  host.querySelectorAll('['+key+']').forEach(function(sel){sel.addEventListener('change',async function(){
    var db=initSupabaseClient(),id=sel.getAttribute(key),status=sel.value;
    var result=await db.from(table).update({status:status}).eq('id',id);
    if(result.error){toast('Could not update status — check access');console.error(result.error);return;}
    toast('Status updated');renderDash();
  });});
}
function filterRows(rows,query,fields){
  query=String(query||'').trim().toLowerCase();
  if(!query)return rows;
  return rows.filter(function(row){return fields.some(function(key){return String(row[key]||'').toLowerCase().includes(query);});});
}
async function renderBookings(){
  var db=initSupabaseClient(),t=document.getElementById('book-table');
  t.innerHTML='<tr><td class="empty" colspan="8">Loading appointment requests…</td></tr>';
  if(!db){t.innerHTML='<tr><td class="empty" colspan="8">Database unavailable.</td></tr>';return;}
  var r=await db.from('site_bookings').select('*').order('created_at',{ascending:false});
  if(r.error){t.innerHTML='<tr><td class="empty" colspan="8">Could not load bookings. Check database permissions.</td></tr>';console.error(r.error);return;}
  adminBookings=r.data||[];drawBookings();
}
function drawBookings(){
  var t=document.getElementById('book-table'),q=document.getElementById('book-search');
  var rows=filterRows(adminBookings,q&&q.value,['customer_name','phone','package_name','preferred_date','preferred_time','notes','status']);
  if(!rows.length){t.innerHTML='<tr><td class="empty" colspan="8">'+(adminBookings.length?'No bookings match this search.':'No booking requests yet.')+'</td></tr>';return;}
  t.innerHTML=rows.map(function(x){return '<tr><td><b>'+esc(x.customer_name)+'</b></td><td>'+esc(x.phone)+'</td><td>'+esc(x.package_name||'—')+'</td><td>'+esc(x.preferred_date||'—')+'<small class="table-sub">'+esc(x.preferred_time||'Time not specified')+'</small></td><td class="message-cell">'+esc(x.notes||'—')+'</td><td>'+statusSelect('booking',x)+'</td><td>'+esc(new Date(x.created_at).toLocaleString())+'</td><td><button class="rm" data-rm-book="'+esc(x.id)+'">Delete</button></td></tr>';}).join('');
  wireStatusUpdates(t,'site_bookings','data-status-book');
  t.querySelectorAll('[data-rm-book]').forEach(function(btn){btn.addEventListener('click',async function(){if(!confirm('Permanently delete this booking?'))return;var result=await initSupabaseClient().from('site_bookings').delete().eq('id',btn.getAttribute('data-rm-book'));if(result.error){toast('Delete failed');return;}await renderBookings();renderDash();toast('Booking deleted');});});
}
async function renderMessages(){
  var db=initSupabaseClient(),t=document.getElementById('msg-table');
  t.innerHTML='<tr><td class="empty" colspan="7">Loading enquiries…</td></tr>';
  if(!db){t.innerHTML='<tr><td class="empty" colspan="7">Database unavailable.</td></tr>';return;}
  var r=await db.from('site_messages').select('*').order('created_at',{ascending:false});
  if(r.error){t.innerHTML='<tr><td class="empty" colspan="7">Could not load messages. Check database permissions.</td></tr>';console.error(r.error);return;}
  adminMessages=r.data||[];drawMessages();
}
function drawMessages(){
  var t=document.getElementById('msg-table'),q=document.getElementById('msg-search');
  var rows=filterRows(adminMessages,q&&q.value,['customer_name','phone','email','subject','message','status']);
  if(!rows.length){t.innerHTML='<tr><td class="empty" colspan="7">'+(adminMessages.length?'No messages match this search.':'No customer enquiries yet.')+'</td></tr>';return;}
  t.innerHTML=rows.map(function(x){return '<tr><td><b>'+esc(x.customer_name)+'</b></td><td>'+esc(x.phone||'—')+'</td><td>'+esc(x.email||'—')+'</td><td class="message-cell"><b>'+esc(x.subject||'Enquiry')+'</b><small class="table-sub">'+esc(x.message||'')+'</small></td><td>'+statusSelect('message',x)+'</td><td>'+esc(new Date(x.created_at).toLocaleString())+'</td><td><button class="rm" data-rm-msg="'+esc(x.id)+'">Delete</button></td></tr>';}).join('');
  wireStatusUpdates(t,'site_messages','data-status-msg');
  t.querySelectorAll('[data-rm-msg]').forEach(function(btn){btn.addEventListener('click',async function(){if(!confirm('Permanently delete this message?'))return;var result=await initSupabaseClient().from('site_messages').delete().eq('id',btn.getAttribute('data-rm-msg'));if(result.error){toast('Delete failed');return;}await renderMessages();renderDash();toast('Message deleted');});});
}
function exportCsv(kind){
  var rows=kind==='bookings'?adminBookings:adminMessages;
  if(!rows.length){toast('No records to export');return;}
  var fields=kind==='bookings'?['customer_name','phone','package_name','preferred_date','preferred_time','notes','status','created_at']:['customer_name','phone','email','subject','message','status','created_at'];
  function cell(v){var text=String(v==null?'':v);if(/^[=+@-]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
  var csv=[fields.map(cell).join(',')].concat(rows.map(function(row){return fields.map(function(key){return cell(row[key]);}).join(',');})).join('\r\n');
  var link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));link.download='workshop-'+kind+'-'+new Date().toISOString().slice(0,10)+'.csv';link.click();setTimeout(function(){URL.revokeObjectURL(link.href);},1000);
}
function bindAdminTools(){
  var bs=document.getElementById('book-search'),ms=document.getElementById('msg-search');
  if(bs)bs.addEventListener('input',drawBookings);if(ms)ms.addEventListener('input',drawMessages);
  document.querySelectorAll('[data-refresh]').forEach(function(btn){btn.addEventListener('click',function(){btn.dataset.refresh==='bookings'?renderBookings():renderMessages();});});
  document.querySelectorAll('[data-export]').forEach(function(btn){btn.addEventListener('click',function(){exportCsv(btn.dataset.export);});});
  document.querySelectorAll('[data-go-tab]').forEach(function(btn){btn.addEventListener('click',function(){setTab(btn.dataset.goTab);});});
  var dash=document.querySelector('[data-refresh-dashboard]');if(dash)dash.addEventListener('click',renderDash);
}

/* access & settings — identity/passwords are managed by Supabase Auth */
function renderUsers(){
  var host=document.getElementById('user-list'); if(!host)return;
  host.innerHTML='<div class="cd">Signed in as <b>'+esc(who())+'</b>. Staff accounts and roles are managed securely in Supabase Authentication and the site_admin_roles table. Passwords are never stored in this website.</div>';
}
async function changeMyPassword(){
  var a=document.getElementById('ch-new').value, b=document.getElementById('ch-confirm').value;
  if(a.length<10){toast('Use a password of at least 10 characters');return;}
  if(a!==b){toast('Passwords do not match');return;}
  var db=initSupabaseClient();
  var r=await db.auth.updateUser({password:a});
  if(r.error){console.error(r.error);toast('Password update failed');return;}
  document.getElementById('ch-new').value='';document.getElementById('ch-confirm').value='';toast('Password updated securely');
}
async function resetSite(){
  if (!confirm('Reset site content and permanently delete all bookings/messages? This cannot be undone.')) return;
  var db=initSupabaseClient();
  if(!db)return;
  var content=await db.from('site_content').update({content:{},updated_by:SA_ADMIN_USER.id,updated_at:new Date().toISOString()}).eq('id',1);
  var books=await db.from('site_bookings').delete().gte('created_at','1970-01-01T00:00:00Z');
  var msgs=await db.from('site_messages').delete().gte('created_at','1970-01-01T00:00:00Z');
  if(content.error||books.error||msgs.error){toast('Reset did not complete — check permissions');return;}
  localStorage.removeItem('sa_content'); loadContent(); location.reload();
}

document.addEventListener('DOMContentLoaded', function(){
  Promise.resolve(window.SA_READY).then(async function(){
    var db=initSupabaseClient();
    if(!db){showLogin('Secure sign-in service is unavailable.');return;}
    var session=await db.auth.getSession();
    var user=session.data&&session.data.session&&session.data.session.user;
    if(user&&await verifyAdmin(user)){
      renderApp(); buildContentEditor(); buildImages();
    }else{
      if(user)await db.auth.signOut();
      showLogin();
    }
    var b3=document.getElementById('reset-btn'); if(b3)b3.addEventListener('click',resetSite);
    var b6=document.getElementById('ch-pass-btn'); if(b6)b6.addEventListener('click',changeMyPassword);
    var b4=document.getElementById('logout-btn'); if(b4)b4.addEventListener('click',logout);
    var b5=document.getElementById('open-site'); if(b5)b5.addEventListener('click',function(){window.open('index.html','_blank');});
  }).catch(function(e){console.error(e);showLogin('Could not initialize secure admin.');});
});
