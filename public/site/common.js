/* ===== Shehzad Auto — shared site logic + CMS content layer ===== */
var SA_SUPABASE_URL = 'https://ofbqnflccqqaskryytct.supabase.co';
var SA_SUPABASE_KEY = 'sb_publishable_sYdTIMI4X7j9alI6PDxWOg_rSl_chMA';
function initSupabaseClient(){
  if (!window.SA_DB && window.supabase && window.supabase.createClient) {
    window.SA_DB = window.supabase.createClient(SA_SUPABASE_URL, SA_SUPABASE_KEY);
  }
  return window.SA_DB || null;
}

var DEFAULT_CONTENT = {
  brand_top: "Shehzad",
  brand_sub: "Auto Tuning Workshop",
  c_email: "shehzadautotuningworkshop@gmail.com",
  m1_phone: "0305-9386182",
  m2_phone: "0345-9387412",
  m1_wa: "923059386182",
  m2_wa: "923459387412",
  nav_btn: "Book an Appointment",
  hero_image: "/imgs/car.jpg",
  homepage_hero_copy: "Computerized diagnostics and tuning services for Japanese and local vehicles. Contact the workshop to discuss your vehicle and available services.",
  hero_badge: "Japanese & Local Cars Specialist",
  scene_subtitle: "Explore our workshop. Select a point to learn more.",
  hero_l1: "Your Car Deserves",
  hero_l2: "Precision Performance.",
  hero_l3: "",
  hero_c1: "Computerized Engine Tuning",
  hero_c2: "EFI Repair",
  hero_c3: "Engine Warning Light & Missing Specialist",
  hero_btn1: "Book Scan",
  hero_btn2: "Call Now",
  h_services: "Our Core",
  h_services_red: "Services",
  h_services_sub: "Computerized checks and EFI service for your vehicle. Explore services or request an appointment.",
  h_machinery: "Machinery &",
  h_machinery_red: "Equipment",
  h_machinery_sub: "Launch X431 master computer, ASNU ultrasonic injector bench, and full diagnostic setup — professional machinery for professional results.",
  loc_title: "Our",
  loc_title_red: "Location",
  loc_sub: "Open the workshop map pin and call ahead to confirm availability before visiting.",
  loc_btn: "Open Workshop Map Pin",
  map_link: "https://maps.app.goo.gl/RnmqTyRBX7smSXh58",
  privacy_notice: "When you submit an appointment or contact form, the information you enter is sent to the workshop’s existing Supabase service to process your request. Booking records use the existing booking table; contact requests use the existing message table. Do not submit sensitive financial, medical or account credentials through these forms. The workshop team uses submitted details to respond to your request. Existing administrator access and database row-level security remain in place. For a correction or deletion request, contact the workshop using the details on the Contact page. This plain-language notice is a draft for business review, not legal advice.",
  terms_notice: "Website information is provided to help visitors contact Shehzad Auto Tuning Workshop. Service availability, pricing, diagnosis and appointment timing must be confirmed directly with the workshop. Submitting a form sends a request only; it is not an appointment confirmation or a guarantee that a particular repair, part or outcome is available. Do not use this website for emergencies. This concise site notice is a draft for business review, not formal legal advice.",
  reviews: [
    {name:"Ahmad Khan",quote:"Excellent service! They diagnosed my car's issue accurately and provided the right solution. Highly recommended.",source_type:"workshop-provided",source_label:"Customer feedback shared by workshop · illustrative avatar (not customer photo)",avatar_url:"/site/assets/reviews/webp/avatar-ahmad.webp"},
    {name:"Usman Ali",quote:"Very professional and friendly staff. Great computerized car diagnostics service. Will definitely visit again.",source_type:"workshop-provided",source_label:"Customer feedback shared by workshop · illustrative avatar (not customer photo)",avatar_url:"/site/assets/reviews/webp/avatar-usman.webp"},
    {name:"Bilal Ahmad",quote:"Great experience! My car is running much better after injector cleaning. Good service and reasonable prices.",source_type:"workshop-provided",source_label:"Customer feedback shared by workshop · illustrative avatar (not customer photo)",avatar_url:"/site/assets/reviews/webp/avatar-bilal.webp"},
    {name:"Hamza Shah",quote:"Highly satisfied with their work. They explain problems clearly and provide professional service.",source_type:"workshop-provided",source_label:"Customer feedback shared by workshop · illustrative avatar (not customer photo)",avatar_url:"/site/assets/reviews/webp/avatar-hamza.webp"},
    {name:"Faisal Khan",quote:"One of the best places for computerized car diagnostics in Peshawar. Professional service and good customer care.",source_type:"workshop-provided",source_label:"Customer feedback shared by workshop · illustrative avatar (not customer photo)",avatar_url:"/site/assets/reviews/webp/avatar-faisal.webp"},
    {name:"Zeeshan Ahmad",quote:"Excellent workshop! Got my throttle body and spark plugs cleaned. Very happy with the service.",source_type:"workshop-provided",source_label:"Customer feedback shared by workshop · illustrative avatar (not customer photo)",avatar_url:"/site/assets/reviews/webp/avatar-zeeshan.webp"}
  ],
  visit_title: "Visit Our Workshop",
  visit_sub: "Professional service, trusted by car owners in the region.",
  visit_i1: "All Japanese & Local Cars",
  visit_i2: "Expert Technicians",
  foot_tagline: "Tuning Today — Better Tomorrow",
  fb_link: "https://wa.me/923059386182",
  ig_link: "https://wa.me/923059386182",
  yt_link: "https://wa.me/923059386182",
  tt_link: "https://wa.me/923059386182",
  h_about: "About the",
  h_about_red: "Workshop",
  sub_about: "Review the findings, ask questions and discuss the next step before authorizing work.",
  h_contact: "Contact",
  h_contact_red: "Us",
  sub_contact: "Speak directly with our technicians. We explain the readings and quote before any work begins.",
  h_gallery: "Workshop",
  h_gallery_red: "Gallery",
  h_packages: "7-Step",
  h_packages_red: "Package & Pricing",
  sub_packages: "Clear quotes upfront. Every package includes an inspection report and final computer check.",
  h_protocol: "The 4-Step",
  h_protocol_red: "Protocol",
  s1n: "15+", s1l: "Years of<br>Experience", s2n: "X431", s2l: "Launch &<br>ASNU Tech", s3n: "100%", s3l: "Genuine<br>Diagnosis", s4n: "24h", s4l: "Same-Day<br>Delivery",
  c_addr: "Tool Plaza, Peshawar Ring Rd., near Al Haj Sher Tower, Hayatabad, Peshawar",
  c_hours: "Daily · 9:30 AM–7:00 PM (holiday hours may differ; check the map pin before visiting).",
  c_amen: "Air-conditioned customer waiting lounge with Wi-Fi, 6-vehicle secure parking zone, and hydraulic lifts.",
  pkg1_t: "Basic Computer Scan", pkg1_price: "1,000", pkg1_per: "/ inspection",
  pkg1_f: "Full OBD-II ECU system scan\nFault code reading & reset\nCheck engine light diagnosis\nLive sensor health review",
  pkg2_t: "Complete EFI & Throttle Service", pkg2_price: "2,500", pkg2_per: "/ vehicle",
  pkg2_f: "Everything in Basic Computer Scan\nUltrasonic fuel injector cleaning\nElectronic throttle body cleaning\nMAF & MAP sensor cleaning\nTarget idle RPM computer relearn",
  pkg3_t: "7-Step Signature Master Package", pkg3_price: "4,000", pkg3_per: "/ comprehensive",
  pkg3_f: "Complete EFI & throttle service\nSpark plugs inspection, clean & re-gap\nCatalytic converter cleaning\nFuel pressure & pump check\nRoad test with Shehzad",
  m1_name: "Shehzad", m1_role: "Lead Diagnostician",
  m1_spec: "18+ years · Japanese JDM & Hybrid EFI systems",
  m1_bio: "Master diagnostician specializing in ECU communication protocols, fuel trim recovery, catalytic converter flow calibration, and complex intermittent wiring faults.",
  m1_image: "/imgs/tech1.jpg",
  m2_name: "Asif", m2_role: "Mechanical Tuner",
  m2_spec: "16+ years · Engine overhaul & valve calibration",
  m2_bio: "Expert mechanical specialist in throttle actuation assemblies, intake manifold decoking, spark gap indexing, and deep valvetrain knock prevention.",
  m2_image: "/imgs/tech2.jpg",
  hero_eyebrow: "PRECISION AUTOMOTIVE TECHNOLOGY",
  hero_cta_services: "BOOK AN APPOINTMENT",
  hero_cta_contact: "EXPLORE OUR SERVICES",
  marquee_text: "COMPUTERIZED DIAGNOSTICS　·　ENGINE TUNING　·　EFI SERVICE　·　INJECTOR CLEANING　·　",
  intro_title: "A CAREFUL LOOK AT", intro_emphasis: "WHAT YOUR CAR NEEDS.", intro_link: "OUR APPROACH",
  services_title: "WORKSHOP SERVICES", services_emphasis: "FOR YOUR VEHICLE.", services_link: "ALL SERVICES",
  technology_title: "REVIEW THE DATA.", technology_emphasis: "DISCUSS NEXT STEPS.", technology_feature_title: "Clear findings.", technology_feature_emphasis: "Confident decisions.", technology_feature_copy: "Computerized checks help review fault codes and available live data before repair options are discussed.", technology_link: "EXPLORE TECHNOLOGY",
  story_label: "04 — HOW WE WORK", story_hint: "SCROLL TO MOVE",
  story1_title: "Start with", story1_emphasis: "the evidence.", story1_copy: "Begin with the concern you bring in and a diagnostic check before parts decisions.",
  story2_title: "Read the", story2_emphasis: "vehicle data.", story2_copy: "Inspect fault codes and live readings with the available diagnostic setup.",
  story3_title: "Use the", story3_emphasis: "right tools.", story3_copy: "Computerized testing and workshop equipment support a measured process.",
  story4_title: "Repair with", story4_emphasis: "purpose.", story4_copy: "Discuss findings and service options before moving forward with the work.",
  story5_title: "Verify before", story5_emphasis: "handover.", story5_copy: "Recheck the reported concern and explain the work completed.",
  gallery_title: "INSIDE THE", gallery_emphasis: "WORKSHOP.", gallery_link: "VIEW GALLERY", gallery_disclaimer: "Photos from Shehzad Auto Tuning Workshop in Hayatabad, Peshawar.",
  proof_title: "CLEAR FINDINGS.", proof_emphasis: "INFORMED NEXT STEPS.", proof_copy: "Talk with the workshop team, review the findings, and discuss your options before work begins.", proof_link: "MEET THE WORKSHOP",
  proof1_title: "Service list", proof1_copy: "Review the services currently published by the workshop.", proof2_title: "Evidence-led request", proof2_copy: "Share vehicle details and symptoms before the workshop follows up.", proof3_title: "Direct contact", proof3_copy: "Use the published phone and WhatsApp links to speak with the team.",
  reviews_title: "CUSTOMER", reviews_emphasis: "REVIEWS.", reviews_link: "ASK ABOUT REVIEWS",
  cta_title: "READY TO BOOK?", cta_emphasis: "OR HAVE A QUESTION?", cta_copy: "Tell us what your vehicle needs. We’ll help you choose the next step.", cta_button: "BOOK AN APPOINTMENT", cta_contact: "CONTACT WORKSHOP",
  services: [
    { t: "Computerized Vehicle Diagnostics", p: "Computerized scan\nReview available fault information\nDiscuss findings", ic: "scan" },
    { t: "Engine Tune-Up", p: "Discuss reported concern\nConfirm service scope\nVehicle-specific approach", ic: "piston" },
    { t: "Fuel Injector Cleaning", p: "Confirm vehicle fitment\nDiscuss suitable cleaning method\nAgree scope first", ic: "fuel" },
    { t: "Spark Plug Cleaning/Inspection", p: "Inspect spark plug condition\nDiscuss findings\nAgree any further work", ic: "wrench" },
    { t: "Throttle Body Cleaning", p: "Confirm vehicle fitment\nCleaning method varies\nDiscuss relearn needs", ic: "drop" },
    { t: "Silencer Cleaning", p: "Confirm suitability with workshop\nVehicle-specific assessment\nAgree scope first", ic: "wrench" }
  ],
  steps: [
    { t: "Understand the concern", d: "Share the vehicle details and symptoms. The workshop confirms which computerized diagnostic checks are appropriate before recommending work.", n: "Scope confirmed with workshop" },
    { t: "Review findings", d: "Discuss available scan results and any proposed engine tune-up work. The recommended scope depends on the vehicle and reported concern.", n: "No assumed fault or repair" },
    { t: "Confirm cleaning fitment", d: "Ask whether throttle body or injector cleaning suits the specific vehicle. The exact method is confirmed directly by the workshop; this site does not claim a proprietary process.", n: "Method varies by vehicle" },
    { t: "Agree next steps", d: "Confirm price, availability and the work to be done with the workshop before authorizing service.", n: "Contact the workshop" }
  ],
  bannerSlides: [
    {type:"image",media:"/imgs/hero.jpg",kicker:"COMPUTERIZED DIAGNOSTICS",title:"A clearer picture of what your vehicle needs.",button:"Explore diagnostics",href:"/services/obd-diagnostics/",showText:true,audio:false},
    {type:"image",media:"/imgs/hero.jpg",kicker:"ENGINE TUNING",title:"Thoughtful tuning support for everyday driving.",button:"View tuning service",href:"/services/computer-engine-tuning/",showText:true,audio:false},
    {type:"image",media:"/imgs/tech1.jpg",kicker:"WORKSHOP PROCESS",title:"Talk through symptoms, findings and service options.",button:"Our approach",href:"/about/",showText:true,audio:false},
    {type:"image",media:"/imgs/tech2.jpg",kicker:"PLAN YOUR VISIT",title:"Contact the workshop to discuss next steps.",button:"Book an appointment",href:"/book-appointment",showText:true,audio:false}
  ],
  gallery: ["/imgs/car.jpg", "/imgs/hero.jpg", "/imgs/tech1.jpg", "/imgs/tech2.jpg"]
};
var C = {};
function loadContent(){
  C = JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  try { var s = localStorage.getItem('sa_content'); if (s) { var u = JSON.parse(s); for (var k in u) if (k in C) C[k] = u[k]; } } catch(e){}
}
async function loadRemoteContent(){
  var db = initSupabaseClient(); if (!db) return;
  try {
    var res = await db.from('site_content').select('content').eq('id', 1).maybeSingle();
    if (res.error) { console.warn('Supabase content read failed:', res.error.message); return; }
    var data = res.data && res.data.content;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      Object.keys(data).forEach(function(k){ if (k in C) C[k] = data[k]; });
      try { localStorage.setItem('sa_content', JSON.stringify(data)); } catch(e){}
    }
  } catch(e) { console.warn('Supabase content unavailable:', e); }
}
function padN(n){ return (n < 10 ? '0' : '') + n; }
var SERVICE_ICONS = {
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2"/></svg>',
  scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M6 10h2.5l1.5-2.5 2 5 1.5-2.5H17"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  fuel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L18 5"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/></svg>',
  piston: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6v4l3 4H6l3-4z"/><path d="M12 11v6M8 21h8M12 17v4"/></svg>'
};
var SERVICE_ROUTES = ['computer-engine-tuning','obd-diagnostics','throttle-injector-cleaning'];
var SERVICE_TITLE_SLUGS = {"Computerized Vehicle Diagnostics":"computerized-vehicle-diagnostics","Engine Tune-Up":"engine-tune-up","Fuel Injector Cleaning":"fuel-injector-cleaning","Spark Plug Cleaning/Inspection":"spark-plug-cleaning-inspection","Throttle Body Cleaning":"throttle-body-cleaning","Silencer Cleaning":"silencer-cleaning"};
var APPROVED_SERVICE_TITLES = Object.keys(SERVICE_TITLE_SLUGS);
function serviceSlug(item,index){var title=String(item&&item.t||'').trim();return item&&item.slug?String(item.slug).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,''):SERVICE_TITLE_SLUGS[title]||title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'workshop-service-'+(index+1);}
function escapeHTML(value){ return String(value == null ? '' : value).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
function gridHTML(kind, arr){
  var out = '';
  if (kind === 'services') {
    arr = arr.filter(function(item){return item && APPROVED_SERVICE_TITLES.indexOf(String(item.t||'').trim())!==-1;});
    for (var i = 0; i < arr.length; i++) {
      var name = escapeHTML(arr[i].t || 'Workshop service');
      var slug = serviceSlug(arr[i], i);
      var detailHref = '/book-appointment?service=' + encodeURIComponent(String(arr[i].t || ''));
      var pts = String(arr[i].p || '').split('\n').map(function(x){ return '<li>' + escapeHTML(x) + '</li>'; }).join('');
      out += '<article class="svc"><span class="svc-ic">' + (SERVICE_ICONS[arr[i].ic] || SERVICE_ICONS.cpu) + '</span><div class="svc-b"><h3><a class="svc-title-link" href="' + escapeHTML(detailHref) + '">' + name + '</a></h3><ul>' + pts + '</ul></div><a class="svc-go" aria-label="Details: ' + name + '" href="' + escapeHTML(detailHref) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a></article>';
    }
  } else if (kind === 'steps') {
    for (var j = 0; j < arr.length; j++) out += '<div class="hcell"><h3>' + escapeHTML(arr[j].t) + '</h3><p>' + escapeHTML(arr[j].d) + '</p><div class="note">' + escapeHTML(arr[j].n) + '</div></div>';
  } else if (kind === 'gallery') {
    for (var g = 0; g < arr.length; g++) {
      var src = escapeHTML(arr[g]);
      out += '<div class="g-item"><button type="button" data-gallery-open data-src="' + src + '" data-alt="Workshop media image ' + String(g+1).padStart(2,'0') + '" data-caption="Workshop media library · ' + String(g+1).padStart(2,'0') + '" aria-label="Enlarge workshop media image ' + (g+1) + '"><img loading="lazy" src="' + src + '" alt="Workshop media library image ' + (g+1) + '"><span class="gallery-index">MEDIA / ' + String(g+1).padStart(2,'0') + '</span></button></div>';
    }
  }
  return out;
}
function renderRouteContent(){
  var target = document.querySelector('[data-service-detail]');
  if (target) {
    var serviceKey = target.getAttribute('data-service-slug');
    var serviceIndex = parseInt(target.getAttribute('data-service-detail-index'), 10);
    var found = (C.services || []).find(function(item,index){ return serviceKey ? serviceSlug(item,index) === serviceKey : index === serviceIndex; });
    var h = target.querySelector('[data-service-title]');
    var p = target.querySelector('[data-service-copy]');
    if (h) h.textContent = found ? found.t : 'Service information';
    if (p) p.textContent = found ? String(found.p || '').replace(/\n/g, ' · ') : 'Contact the workshop to confirm currently listed services and availability.';
  }
  var project = document.querySelector('[data-project-asset]');
  if (project) {
    var image = project.querySelector('[data-project-image]');
    var idx = parseInt(project.getAttribute('data-project-asset'), 10);
    var url = (C.gallery || [])[idx];
    if (image && url) image.src = url;
    else if (image) image.alt = 'No image is currently available in this media-library position.';
  }
}
function renderReviews(){
  document.querySelectorAll('[data-reviews]').forEach(function(host){
    if(typeof host._reviewCleanup==='function')host._reviewCleanup();
    host.replaceChildren();
    var entries=Array.isArray(C.reviews)?C.reviews.filter(function(item){if(!item||!item.quote)return false;if(item.source_type==='workshop-provided')return true;if(!item.source_url)return false;try{var u=new URL(item.source_url);return u.protocol==='https:'||u.protocol==='http:';}catch(e){return false;}}):[];
    if(!entries.length){
      var empty=document.createElement('article'); empty.className='review-honesty';
      var mark=document.createElement('span'); mark.className='review-mark'; mark.setAttribute('aria-hidden','true'); mark.textContent='“';
      var body=document.createElement('div'), title=document.createElement('h3'), copy=document.createElement('p'), link=document.createElement('a');
      if (host.hasAttribute('data-arc-testimonials')) {
        empty.className='arc-review-empty';
        title.textContent='Customer reviews will appear here.';
        copy.textContent='These six cards are layout previews only, not customer reviews. Verified customer feedback will replace them when available.';
        body.append(title,copy); empty.append(mark,body);
        var previewGrid=document.createElement('div'); previewGrid.className='review-preview-grid'; previewGrid.setAttribute('aria-label','Review layout previews — not real reviews');
        for(var previewIndex=1;previewIndex<=6;previewIndex++){
          var previewCard=document.createElement('article'); previewCard.className='review-preview-card';
          var previewLabel=document.createElement('span'); previewLabel.textContent='PREVIEW '+String(previewIndex).padStart(2,'0');
          var previewTitle=document.createElement('h4'); previewTitle.textContent='Customer review slot';
          var previewCopy=document.createElement('p'); previewCopy.textContent='Placeholder only — no customer review yet.';
          previewCard.append(previewLabel,previewTitle,previewCopy); previewGrid.appendChild(previewCard);
        }
        host.append(empty,previewGrid); return;
      }
      title.textContent='Verified reviews are not yet connected to this website.';
      copy.textContent='Only review wording with an identifiable source is published here. Contact the workshop directly for service information.';
      link.href='/contact/'; link.className='text-link'; link.textContent='CONTACT US ↗'; body.append(title,copy,link); empty.append(mark,body); host.appendChild(empty); return;
    }
    var carousel=document.createElement('section'); carousel.className='review-carousel'; carousel.setAttribute('role','region'); carousel.setAttribute('aria-roledescription','carousel'); carousel.setAttribute('aria-label','Customer reviews'); carousel.tabIndex=0;
    var viewport=document.createElement('div'); viewport.className='review-viewport'; var track=document.createElement('div'); track.className='review-track';
    entries.forEach(function(item,index){
      var card=document.createElement('article'); card.className='review-card'; card.setAttribute('role','group'); card.setAttribute('aria-roledescription','slide'); card.setAttribute('aria-label',(index+1)+' of '+entries.length);
      var mark=document.createElement('span'); mark.className='review-mark'; mark.setAttribute('aria-hidden','true'); mark.textContent='“';
      var quote=document.createElement('blockquote'); quote.textContent=String(item.quote);
      var meta=document.createElement('div'); meta.className='review-meta';
      if(item.avatar_url){var avatar=document.createElement('img');avatar.className='review-avatar-image';avatar.src=String(item.avatar_url);avatar.alt='Illustrative avatar for '+String(item.name||'customer')+'; not a customer photograph';avatar.loading='lazy';meta.appendChild(avatar)}
      var name=document.createElement('h3'); name.textContent=String(item.name||'Customer'); meta.appendChild(name);
      if(Number.isFinite(Number(item.rating)) && Number(item.rating)>0){var rating=document.createElement('span');rating.className='review-rating';rating.setAttribute('aria-label',Number(item.rating)+' out of 5 stars');rating.textContent='★'.repeat(Math.min(5,Math.max(1,Math.round(Number(item.rating)))));meta.appendChild(rating)}
      try{if(item.source_url){var url=new URL(item.source_url);if(url.protocol==='https:'||url.protocol==='http:'){var source=document.createElement('a');source.href=url.href;source.target='_blank';source.rel='noopener noreferrer';source.textContent=String(item.source_label||'Verified source ↗');meta.appendChild(source)}}else if(item.source_type==='workshop-provided'&&item.source_label){var sourceNote=document.createElement('span');sourceNote.className='review-source-note';sourceNote.textContent=String(item.source_label);meta.appendChild(sourceNote)}}catch(e){}
      card.append(mark,quote,meta); track.appendChild(card);
    });
    viewport.appendChild(track); carousel.appendChild(viewport);
    if(entries.length>1){
      var controls=document.createElement('div'); controls.className='review-controls';
      var prev=document.createElement('button'); prev.type='button'; prev.className='review-arrow'; prev.setAttribute('aria-label','Previous review'); prev.textContent='←';
      var next=document.createElement('button'); next.type='button'; next.className='review-arrow'; next.setAttribute('aria-label','Next review'); next.textContent='→';
      var status=document.createElement('span'); status.className='review-count'; status.setAttribute('aria-live','off'); var dots=document.createElement('div'); dots.className='review-dots'; var current=0;
      var pause=document.createElement('button'); pause.type='button'; pause.className='review-autoplay-toggle'; var timer=null,hovering=false,focused=false,userPaused=false;
      var reduceMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      function go(index){current=(index+entries.length)%entries.length;track.style.transform='translateX('+(-100*current)+'%)';status.textContent=String(current+1).padStart(2,'0')+' / '+String(entries.length).padStart(2,'0');Array.prototype.forEach.call(dots.children,function(dot,i){dot.classList.toggle('is-active',i===current);if(i===current)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current')})}
      function syncAutoplay(){if(timer){clearInterval(timer);timer=null}pause.textContent=userPaused?'Play':'Pause';pause.setAttribute('aria-label',userPaused?'Play review autoplay':'Pause review autoplay');pause.setAttribute('aria-pressed',userPaused?'true':'false');if(!userPaused&&!hovering&&!focused&&!document.hidden&&!reduceMotion)timer=setInterval(function(){go(current+1)},6500)}
      entries.forEach(function(_,i){var dot=document.createElement('button');dot.type='button';dot.className='review-dot';dot.setAttribute('aria-label','Show review '+(i+1));dot.addEventListener('click',function(){go(i)});dots.appendChild(dot)});
      prev.addEventListener('click',function(){go(current-1)});next.addEventListener('click',function(){go(current+1)});
      pause.addEventListener('click',function(){userPaused=!userPaused;if(!userPaused){focused=false;hovering=false}syncAutoplay()});
      controls.append(prev,dots,status,next,pause);carousel.appendChild(controls);go(0);syncAutoplay();
      carousel.addEventListener('mouseenter',function(){hovering=true;syncAutoplay()});carousel.addEventListener('mouseleave',function(){hovering=false;syncAutoplay()});
      carousel.addEventListener('focusin',function(){focused=true;syncAutoplay()});carousel.addEventListener('focusout',function(event){if(!carousel.contains(event.relatedTarget)){focused=false;syncAutoplay()}});
      carousel.addEventListener('keydown',function(event){if(event.key==='ArrowLeft'){event.preventDefault();go(current-1)}if(event.key==='ArrowRight'){event.preventDefault();go(current+1)}});
      var pointerStart=null;viewport.addEventListener('pointerdown',function(event){pointerStart=event.clientX},{passive:true});viewport.addEventListener('pointerup',function(event){if(pointerStart===null)return;var delta=event.clientX-pointerStart;pointerStart=null;if(Math.abs(delta)>45)go(current+(delta<0?1:-1))},{passive:true});
      var onVisibilityChange=function(){syncAutoplay()};document.addEventListener('visibilitychange',onVisibilityChange);host._reviewCleanup=function(){if(timer)clearInterval(timer);document.removeEventListener('visibilitychange',onVisibilityChange)};
    }else{track.style.transform='translateX(0)'}
    host.appendChild(carousel);
  });
}
window.SA_SET_REVIEWS = function(items){
  if (!Array.isArray(items)) return;
  C.reviews = items;
  renderReviews();
};
function normalizeKnownWorkshopDetails(){
  if (C.map_link === 'https://maps.app.goo.gl/r11hXGpBVCf7GV2y8') C.map_link = DEFAULT_CONTENT.map_link;
  if (String(C.c_addr || '').includes('North Karachi') || String(C.c_addr || '').includes('Central Auto Hub')) C.c_addr = DEFAULT_CONTENT.c_addr;
  if (String(C.c_hours || '').includes('9:00 AM – 9:00 PM') || String(C.c_hours || '').includes('9:00–21:00') || String(C.c_hours || '').includes('Sunday closed for maintenance')) C.c_hours = DEFAULT_CONTENT.c_hours;
}
function applyContent(){
  normalizeKnownWorkshopDetails();
  document.querySelectorAll('[data-bind-text]').forEach(function(el){
    var key=el.getAttribute('data-bind-text');
    if (Object.prototype.hasOwnProperty.call(C,key)) el.textContent=String(C[key] == null ? '' : C[key]);
  });
  document.querySelectorAll('[data-bind]').forEach(function(el){
    var k = el.getAttribute('data-bind');
    if (!(k in C)) return;
    if (el.tagName === 'UL') { el.replaceChildren(); String(C[k]).split('\n').forEach(function(text){ var li=document.createElement('li'); li.textContent=text; el.appendChild(li); }); }
    else if (/^s[1-4]l$/.test(k)) el.innerHTML = escapeHTML(C[k]).replace(/&lt;br\s*\/?&gt;/gi,'<br>');
    else {
      var value = C[k] == null ? '' : C[k];
      if (k === 'm1_name' || k === 'm2_name') value = String(value).replace(/\s+Ustaad\b/ig, '');
      el.textContent = String(value);
    }
  });
  document.querySelectorAll('[data-bind-img]').forEach(function(el){
    var k = el.getAttribute('data-bind-img');
    if (k in C && C[k]) el.src = C[k];
  });
  document.querySelectorAll('[data-bind-href]').forEach(function(el){
    var k = el.getAttribute('data-bind-href');
    if (!(k in C)) return;
    var v = String(C[k]);
    if (k.indexOf('phone') !== -1) el.href = 'tel:' + v.replace(/[^0-9+]/g,'');
    else if (k.indexOf('wa') !== -1 && k.indexOf('link') === -1) el.href = 'https://wa.me/' + v.replace(/[^0-9]/g,'') + (el.getAttribute('data-wa-message') ? '?text=' + encodeURIComponent(el.getAttribute('data-wa-message')) : '');
    else if (k === 'c_email') el.href = 'mailto:' + v;
    else if (k.indexOf('link') !== -1) { try { var u = new URL(v, location.origin); if (u.protocol === 'https:' || u.protocol === 'http:') el.href = u.href; } catch (e) {} }
  });
  document.querySelectorAll('[data-grid]').forEach(function(el){
    var kind = el.getAttribute('data-grid');
    el.innerHTML = gridHTML(kind, C[kind] || []);
  });
  document.querySelectorAll('select[data-service-options]').forEach(function(select){
    var options = [{value:'', label:'Choose a workshop service'}].concat((C.services || []).map(function(service){ return {value:String(service.t || '').slice(0,120), label:String(service.t || 'Workshop service')}; })).concat([{value:'Other / not sure',label:'Other — discuss with workshop'}]);
    select.replaceChildren();
    options.forEach(function(item){ var option = document.createElement('option'); option.value = item.value; option.textContent = item.label; select.appendChild(option); });
    var requested = new URLSearchParams(location.search).get('service');
    if (requested && options.some(function(item){return item.value===requested;})) select.value=requested;
  });
  renderReviews();
  renderRouteContent();
}
function saveContent(patch){
  try {
    var cur = {};
    var s = localStorage.getItem('sa_content'); if (s) cur = JSON.parse(s);
    for (var k in patch) { cur[k] = patch[k]; if (k in C) C[k] = patch[k]; }
    localStorage.setItem('sa_content', JSON.stringify(cur));
    var db = initSupabaseClient();
    if (db) {
      db.auth.getSession().then(function(sess){
        var user = sess.data && sess.data.session && sess.data.session.user;
        if (!user) { toast('Sign in to sync changes to the website'); return; }
        return db.from('site_content').update({ content: C, updated_by: user.id, updated_at: new Date().toISOString() }).eq('id', 1)
          .then(function(r){ if (r.error) { console.error(r.error); toast('Cloud save failed — please retry'); } });
      }).catch(function(e){ console.error(e); toast('Cloud save failed — please retry'); });
    }
    return true;
  } catch(e){ alert('Storage full — use a smaller image or an image link.'); return false; }
}

/* storage helpers */
function store(key, arr){ try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){ return arr; } }
function pushStore(key, item){ var a = store(key); a.unshift(item); try { localStorage.setItem(key, JSON.stringify(a)); } catch(e){ alert('Browser storage full.'); } return a; }
function saveStore(key, arr){ try { localStorage.setItem(key, JSON.stringify(arr)); } catch(e){} }
function uid(){ return 'id' + Date.now() + Math.floor(Math.random()*999); }

/* toast */
var toastEl = null, toastTimer = null;
function toast(msg){
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2600);
}

/* drawer */
function initDrawer(){
  var ov = document.getElementById('overlay'), dr = document.getElementById('drawer');
  if (!ov || !dr) return;
  var trigger = null;
  var menuToggle = document.querySelector('[data-open-drawer]');
  var menuCheckbox = menuToggle && menuToggle.querySelector('input[type="checkbox"]');
  dr.inert = true;
  function open(event){
    trigger = menuToggle || (event && event.currentTarget);
    if (menuCheckbox) menuCheckbox.checked = true;
    dr.inert = false;
    ov.classList.add('show'); dr.classList.add('show'); dr.setAttribute('aria-hidden','false');
    if (trigger) { trigger.setAttribute('aria-expanded','true'); trigger.setAttribute('aria-label','Close site menu'); }
    document.body.style.overflow = 'hidden';
    var focusable = dr.querySelector('button, a[href]'); if (focusable) focusable.focus();
  }
  function close(){
    ov.classList.remove('show'); dr.classList.remove('show'); dr.setAttribute('aria-hidden','true'); dr.inert = true;
    if (menuCheckbox) menuCheckbox.checked = false;
    if (trigger) { trigger.setAttribute('aria-expanded','false'); trigger.setAttribute('aria-label','Open site menu'); trigger.focus(); }
    document.body.style.overflow = '';
  }
  if (menuToggle && menuCheckbox) {
    menuCheckbox.addEventListener('change', function(){ if (menuCheckbox.checked) open(); else close(); });
    menuToggle.addEventListener('keydown', function(event){
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); menuCheckbox.checked = !menuCheckbox.checked; menuCheckbox.dispatchEvent(new Event('change', {bubbles:true})); }
    });
  } else document.querySelectorAll('[data-open-drawer]').forEach(function(b){ b.addEventListener('click', open); });
  ov.addEventListener('click', close);
  document.querySelectorAll('.d-close').forEach(function(b){ b.addEventListener('click', close); });
  dr.querySelectorAll('a[href]').forEach(function(a){ a.addEventListener('click', close); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && dr.classList.contains('show')) { close(); return; }
    if (e.key !== 'Tab' || !dr.classList.contains('show')) return;
    var items = Array.prototype.slice.call(dr.querySelectorAll('button:not([disabled]),a[href]')).filter(function(el){ return el.offsetParent !== null; });
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

/* forms */
function bindForms(){
  document.querySelectorAll('form[data-form]').forEach(function(f){
    var dateField = f.querySelector('input[type="date"]');
    if (dateField) { var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); dateField.min = today.toISOString().slice(0,10); }
    f.addEventListener('submit', async function(ev){
      ev.preventDefault();
      var d = {};
      new FormData(f).forEach(function(v, k){ d[k] = String(v).trim(); });
      var status = f.querySelector('.form-status');
      var submit = f.querySelector('[type="submit"]');
      function report(message, isError){
        if (status) { status.textContent = message; status.classList.toggle('is-error', !!isError); }
        else toast(message);
      }
      if (!d.name || d.name.length < 2 || !d.phone || d.phone.length < 7) { report('Please enter your name and a valid phone number.', true); return; }
      if (f.dataset.submitting === 'true') return;
      if (f.getAttribute('data-form') === 'booking' && (!d.car || (d.year && !/^[0-9]{4}$/.test(d.year)))) { report('Please enter vehicle make/model and a valid four-digit year if provided.', true); return; }
      if (f.getAttribute('data-form') === 'contact' && !d.message) { report('Please enter a message.', true); return; }
      var kind = f.getAttribute('data-form') === 'booking' ? 'booking' : 'contact';
      var payload, table;
      if (kind === 'booking') {
        table = 'site_bookings';
        payload = { customer_name:d.name.slice(0,120), phone:d.phone.slice(0,32), package_name:(d.service || 'Workshop appointment').slice(0,120), preferred_date:d.date || null, preferred_time:d.time || null, notes:['Vehicle: '+(d.car||'').slice(0,120), d.year ? 'Year: '+d.year : '', d.notes || ''].filter(Boolean).join(' — ').slice(0,2000) || null, status:'new' };
      } else {
        table = 'site_messages';
        payload = { customer_name:d.name.slice(0,120), phone:d.phone ? d.phone.slice(0,32) : null, email:d.email ? d.email.slice(0,254) : null, subject:null, message:(d.message || '').slice(0,5000), status:'new' };
      }
      var savedLocally = false;
      if (window.SATW_CMS && window.SATW_CMS.recordLocalSubmission) {
        window.SATW_CMS.recordLocalSubmission(kind, payload);
        savedLocally = true;
      }
      var serverSaved = false;
      try {
        var srvResp = await fetch('/api/public/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.assign({ kind: kind, path: window.location.pathname || '/' }, payload))
        });
        serverSaved = srvResp.ok;
      } catch (e) {}
      var db = initSupabaseClient();
      if (!db) {
        if (serverSaved || savedLocally) {
          report(kind === 'booking' ? 'Request received. The workshop will contact you to confirm your time.' : 'Message received. Our team will review it in the workshop panel.', false);
          f.reset();
        } else {
          report('The request service is unavailable. Please call the workshop.', true);
        }
        return;
      }
      f.dataset.submitting = 'true';
      if (submit) { submit.disabled = true; submit.dataset.originalText = submit.textContent; if (submit.classList.contains('uiverse-send-button')) { submit.setAttribute('aria-busy', 'true'); submit.classList.add('is-sending'); } else submit.textContent = 'SENDING…'; }
      report('Sending your request…', false);
      try {
        var result = await db.from(table).insert(payload);
        if (result.error) {
          console.error('Form submission failed:', result.error.message);
          if (serverSaved || savedLocally) {
            report(kind === 'booking' ? 'Booking saved to the workshop panel. Call us anytime to confirm.' : 'Message saved to the workshop panel. Thank you for reaching out.', false);
            f.reset();
          } else {
            report('Could not send. Please call the workshop instead.', true);
          }
          return;
        }
        report(kind === 'booking' ? 'Request received. The workshop will contact you to confirm a time.' : 'Message sent. Thank you for contacting the workshop.', false);
        f.reset();
      } catch(error) {
        console.error('Form submission failed:', error);
        if (serverSaved || savedLocally) {
          report(kind === 'booking' ? 'Booking saved to the workshop panel. Call us anytime to confirm.' : 'Message saved to the workshop panel. Thank you for reaching out.', false);
          f.reset();
        } else {
          report('Connection issue. Please call the workshop instead.', true);
        }
      }
      finally { f.dataset.submitting = 'false'; if (submit) { submit.disabled = false; if (submit.classList.contains('uiverse-send-button')) { submit.removeAttribute('aria-busy'); submit.classList.remove('is-sending'); } else submit.textContent = submit.dataset.originalText || 'Submit'; } }
    });
  });
}

function initPremiumPointer(){
  if (window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
  var cursor = document.createElement('div');
  cursor.className = 'premium-cursor';
  cursor.setAttribute('aria-hidden','true');
  cursor.innerHTML = '<span></span>';
  document.body.appendChild(cursor);
  var x = -100, y = -100, tx = x, ty = y, raf = 0;
  function frame(){
    x += (tx - x) * .24; y += (ty - y) * .24;
    cursor.style.transform = 'translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('pointermove', function(event){ tx = event.clientX; ty = event.clientY; cursor.classList.add('is-visible'); }, {passive:true});
  document.addEventListener('pointerdown', function(){ cursor.classList.add('is-pressed'); });
  document.addEventListener('pointerup', function(){ cursor.classList.remove('is-pressed'); });
  document.addEventListener('pointerover', function(event){ cursor.classList.toggle('is-over-link', !!event.target.closest('a,button,[role="button"]')); });
  document.addEventListener('pointerleave', function(){ cursor.classList.remove('is-visible'); });
  frame();
  window.addEventListener('pagehide', function(){ cancelAnimationFrame(raf); cursor.remove(); }, {once:true});
}

function safeBannerUrl(value){var text=String(value||'').trim();if(text.charAt(0)==='/'&&text.charAt(1)!=='/')return text;try{var u=new URL(text);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch(e){return '';}}
function renderHomeBanners(){
  var carousel=document.querySelector('[data-banner-carousel]'); if(!carousel)return;
  var viewport=carousel.querySelector('[data-banner-viewport]'), controls=carousel.querySelector('[data-banner-controls]');
  var slides=Array.isArray(C.bannerSlides)?C.bannerSlides:[];
  viewport.querySelectorAll('[data-banner-slide]').forEach(function(x){x.remove();});
  slides.forEach(function(item,i){
    var media=safeBannerUrl(item.media), poster=safeBannerUrl(item.poster||item.media), type=item.type==='video'?'video':'image';
    var article=document.createElement('article');article.className='home-banner-slide'+(i===0?' is-active':'');article.dataset.bannerSlide='';article.setAttribute('role','group');article.setAttribute('aria-label',(i+1)+' of '+slides.length);article.hidden=i!==0;
    if(type==='video'&&media){var video=document.createElement('video');video.className='banner-media';video.src=media;video.poster=poster;video.autoplay=true;video.loop=true;video.playsInline=true;video.controls=true;video.muted=!item.audio;video.setAttribute('aria-label','Featured workshop video');article.appendChild(video);}
    else if(media){article.style.setProperty('--banner-image','url("'+media.replace(/["\\]/g,'\\$&')+'")');}
    var copy=document.createElement('div');copy.className='home-banner-copy';copy.hidden=item.showText===false;
    var kicker=document.createElement('span');kicker.className='home-banner-kicker';kicker.textContent=item.kicker||'';copy.appendChild(kicker);
    var h=document.createElement('h2');h.textContent=item.title||'';copy.appendChild(h);
    if(item.button&&item.href){var a=document.createElement('a');a.className='btn btn-blue';a.href=safeBannerUrl(item.href)||'#';a.textContent=item.button;copy.appendChild(a);}
    article.appendChild(copy);viewport.insertBefore(article,viewport.querySelector('[data-banner-prev]'));
  });
  controls.innerHTML='';
  slides.forEach(function(_,i){var b=document.createElement('button');b.type='button';b.className='home-banner-dot'+(i===0?' is-active':'');b.dataset.bannerTo=String(i);b.setAttribute('aria-label','Show banner '+(i+1));b.setAttribute('aria-current',i===0?'true':'false');controls.appendChild(b);});
  initHomeBanners();
}
function initUiverseReceipts(){
  document.querySelectorAll('[data-uiverse-receipt]').forEach(function(card){
    if(card.dataset.receiptReady==='true')return;
    card.dataset.receiptReady='true';
    var button=card.querySelector('.uiverse-receipt-button');
    var total=card.querySelector('[data-receipt-total]');
    function updateTotal(){
      var sum=0;
      ['pkg1_price','pkg2_price','pkg3_price'].forEach(function(key){
        var value=card.querySelector('[data-bind-text="'+key+'"]');
        var amount=value?Number(value.textContent.replace(/[^0-9.]/g,'')):0;
        if(Number.isFinite(amount))sum+=amount;
      });
      if(total)total.textContent=sum.toLocaleString('en-US');
    }
    updateTotal();
    if(window.MutationObserver){
      var observer=new MutationObserver(updateTotal);
      ['pkg1_price','pkg2_price','pkg3_price'].forEach(function(key){var value=card.querySelector('[data-bind-text="'+key+'"]');if(value)observer.observe(value,{childList:true,characterData:true,subtree:true});});
    }
    if(button)button.addEventListener('click',function(){
      card.classList.remove('is-printing');
      void card.offsetWidth;
      card.classList.add('is-printing');
    });
  });
}

function initHomeBanners(){
  var carousel=document.querySelector('[data-banner-carousel]');if(!carousel)return;
  var viewport=carousel.querySelector('[data-banner-viewport]');
  var slides=Array.from(carousel.querySelectorAll('[data-banner-slide]')),dots=Array.from(carousel.querySelectorAll('[data-banner-to]'));
  var prev=carousel.querySelector('[data-banner-prev]'),next=carousel.querySelector('[data-banner-next]');
  if(!slides.length){if(prev)prev.hidden=true;if(next)next.hidden=true;return;}
  if(prev)prev.hidden=slides.length<2;if(next)next.hidden=slides.length<2;
  var current=0,timer=0,reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(carousel._bannerController)carousel._bannerController.abort();
  var controller=new AbortController(),opts={signal:controller.signal};carousel._bannerController=controller;
  var pointer=null,axis=null,startX=0,startY=0,suppressClick=false;
  if(carousel._bannerTimer)clearInterval(carousel._bannerTimer);
  if(carousel._bannerVisibilityHandler)document.removeEventListener('visibilitychange',carousel._bannerVisibilityHandler);
  function show(n){current=(n+slides.length)%slides.length;slides.forEach(function(x,i){x.hidden=i!==current;x.classList.toggle('is-active',i===current);var v=x.querySelector('video');if(v){if(i===current){v.play().catch(function(){});}else v.pause();}});dots.forEach(function(x,i){x.classList.toggle('is-active',i===current);x.setAttribute('aria-current',i===current?'true':'false');});}
  function start(){clearInterval(timer);if(slides.length>1&&!document.hidden&&!reduceMotion&&!carousel.matches(':hover,:focus-within'))timer=setInterval(function(){show(current+1);},7500);carousel._bannerTimer=timer;}
  function step(direction){show(current+direction);start();}
  if(prev)prev.onclick=function(){step(-1);};if(next)next.onclick=function(){step(1);};
  dots.forEach(function(x){x.onclick=function(){show(Number(x.dataset.bannerTo));start();};});
  carousel.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}else if(e.key==='ArrowRight'){e.preventDefault();step(1);}else if(e.key==='Home'){e.preventDefault();show(0);start();}else if(e.key==='End'){e.preventDefault();show(slides.length-1);start();}},opts);
  viewport.addEventListener('pointerdown',function(e){if((e.button!==undefined&&e.button!==0)||e.target.closest('a,button,video'))return;clearInterval(timer);pointer=e.pointerId;axis=null;startX=e.clientX;startY=e.clientY;},opts);
  viewport.addEventListener('pointermove',function(e){if(pointer!==e.pointerId)return;var dx=e.clientX-startX,dy=e.clientY-startY;if(!axis&&Math.hypot(dx,dy)>8){axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';if(axis==='x'&&viewport.setPointerCapture)try{viewport.setPointerCapture(pointer);}catch(_){}}if(axis==='x'&&e.cancelable)e.preventDefault();},opts);
  function endGesture(e){if(pointer!==e.pointerId)return;var dx=e.clientX-startX;if(axis==='x'&&Math.abs(dx)>40){suppressClick=true;step(dx<0?1:-1);setTimeout(function(){suppressClick=false;},0);}pointer=null;axis=null;start();}
  viewport.addEventListener('pointerup',endGesture,opts);viewport.addEventListener('pointercancel',function(e){if(pointer===e.pointerId){pointer=null;axis=null;start();}},opts);
  carousel.addEventListener('click',function(e){if(!suppressClick)return;if(e.target.closest('a')){e.preventDefault();e.stopPropagation();}},{capture:true,signal:controller.signal});
  carousel.onmouseenter=function(){clearInterval(timer);};carousel.onmouseleave=start;
  carousel.addEventListener('focusin',function(){clearInterval(timer);},opts);carousel.addEventListener('focusout',function(e){if(!carousel.contains(e.relatedTarget))start();},opts);
  carousel._bannerVisibilityHandler=start;document.addEventListener('visibilitychange',start);
  var motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  if(motionQuery.addEventListener)motionQuery.addEventListener('change',function(e){reduceMotion=e.matches;start();},{signal:controller.signal});
  show(0);start();
}
document.addEventListener('DOMContentLoaded', function(){
  initHomeBanners();
  initPremiumPointer();
  loadContent();
  applyContent();
  initUiverseReceipts();
  renderHomeBanners();
  window.SA_READY = (async function(){
    initSupabaseClient();
    await loadRemoteContent();
    applyContent();
    renderHomeBanners();
    initDrawer();
    bindForms();
    document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
  })();
});
