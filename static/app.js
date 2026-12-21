'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const {services:S,contact:C,locations:areas}=catalog;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const chat=(q='',label='Ask on WhatsApp')=>`<a target="_blank" rel="noopener" class="textlink" href="${C.whatsapp}?text=${encodeURIComponent(q)}">${icon('wa')}${label}</a>`;
function get(storage,key){try{return JSON.parse(window[storage].getItem(key))}catch{return null}}
function set(storage,key,data){try{if(data==null)window[storage].removeItem(key);else window[storage].setItem(key,JSON.stringify(data));return true}catch{return false}}
function track(event,props={}){(window.dataLayer=window.dataLayer||[]).push({event,...props})}
const sheet=$('#sheet'),body=$('#sheetBody'),inline=$('#inlineBook'),page=document.body.dataset.page;
const serviceContext=document.body.dataset.serviceContext||page;
const urgentPage=!!document.querySelector('.expressCall');
const specialistNames={
 'care/saree-dry-cleaning-kochi':'saree care',
 'care/wedding-dress-dry-cleaning-kochi':'wedding wear',
 'care/suit-blazer-cleaning-kochi':'suit or blazer care',
 'care/curtain-cleaning-kochi':'curtain cleaning',
 'care/blanket-duvet-cleaning-kochi':'blanket or duvet cleaning',
 'care/sneaker-cleaning-kochi':'sneaker cleaning',
 'care/handbag-luggage-cleaning-kochi':'bag or luggage care'
};
const specialty=specialistNames[page];
function openPanel(title,contents){
 $('#sheetTitle').textContent=title;
 body.innerHTML=contents;
 if(!sheet.open)sheet.showModal();
 body.scrollTop=0;
 $('[data-close]').focus({preventScroll:true});
}
function closePanel(){if(sheet.open)sheet.close()}
sheet.addEventListener('close',()=>{if(!sheet.open)body.replaceChildren()});
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return;
 const r=sheet.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();
});
const home=$('#home');
function header(){
 const stuck=home&&scrollY>Math.min(home.clientHeight*.42,275);
 $('#bar').classList.toggle('stuck',!!stuck);
 const current=document.body.dataset.tab;
 const isServices=home&&$('#services').getBoundingClientRect().top<innerHeight*.4&&$('#services').getBoundingClientRect().bottom>120;
 $$('nav.dock [data-tab]').forEach(a=>{if(a.dataset.tab===(isServices?'services':current))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
}
header();if(home)addEventListener('scroll',header,{passive:true});
const reviewSlides=$$('[data-slide]');
let reviewIndex=0;
function showReview(dir){
 if(!reviewSlides.length)return;
 reviewSlides[reviewIndex].hidden=true;
 reviewIndex=(reviewIndex+dir+reviewSlides.length)%reviewSlides.length;
 reviewSlides[reviewIndex].hidden=false;
}
const swipe=$('.review-slides');
if(swipe){
 let start;
 swipe.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 swipe.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))showReview(dx<0?1:-1);
  start=null;
 },{passive:true});
}
for(const img of $$('.review-avatar img')){
 const fallback=()=>{img.hidden=true};
 img.addEventListener('error',fallback,{once:true});
 if(img.complete&&!img.naturalWidth)fallback();
}
function expandPhoto(button){
 const card=button.closest('article'),pic=$('img',button),customer=$('.review-credit',card);
 const credit=$('strong',customer).textContent;
 openPanel('Photo by '+credit,`<div class="photo-view"><img src="${esc(pic.src)}" alt="${esc(pic.alt)}"><a class="textlink" href="${esc(customer.href)}" rel="noopener" target="_blank">View the review on Google Maps</a></div>`);
}
$$('details[data-stage]').forEach(d=>d.addEventListener('toggle',()=>{
 if(!d.open)return;
 const image=$('.journey img');image.src='/media/process-'+d.dataset.stage+'.webp';image.alt=catalog.photoAlt['process-'+d.dataset.stage];
}));
function normalize(t){return t.trim().toLowerCase().replace(/[^a-z0-9\u0d00-\u0d7f]+/g,'').replace(/കാക്കനാട്/g,'kakkanad').replace(/എടപ്പള്ളി/g,'edappally').replace(/കലൂർ/g,'kaloor').replace(/വൈറ്റില/g,'vyttila').replace(/പാടിവട്ടം/g,'padivattom').replace(/പാലാരിവട്ടം/g,'palarivattom').replace(/edapally/g,'edappally').replace(/vytilla/g,'vyttila').replace(/kakkanadu/g,'kakkanad').replace(/cochin/g,'kochi')}
const serviceBySlug=slug=>S.find(s=>s.slug===slug);
const areaKey='cd-locality';
const isKnown=name=>typeof name==='string'&&areas.find(a=>normalize(a)===normalize(name));
const linkedArea=inline?new URLSearchParams(location.search).get('area'):null;
let area=isKnown(linkedArea??get('sessionStorage',areaKey))||'';
if(linkedArea!==null)set('sessionStorage',areaKey,area||null);
function question(slug){
 if(urgentPage)return 'Hi Calidry! I need a faster return. Can we check the return deadline by phone?';
 if(specialty)return 'Hi Calidry! Could you help me with '+specialty+'?'+(area?' Pickup area: '+area+'.':'');
 const prompt={
  shoecare:'I’d like to have my shoes cleaned. Can I share a photo?',
  bagcare:'Can I send a photo of my bag for a cleaning quote?',
  drycleaning:'Could you advise me about dry cleaning a garment?',
  stainremoval:'Can you assess a stain from a photo before pickup?',
  darning:'Can you assess a garment repair from a photo?',
  pricesandservices:'Could you help me check a price?',
  services:'Could you help me choose the right service?',
  serviceareas:area?`Can you check pickup availability in ${area}?`:'Do you offer pickup in my area?'
 };
 return `Hi Calidry! ${prompt[slug]||(serviceBySlug(slug)?`I have a question about ${serviceBySlug(slug).name}.`:'I’d like to ask about a laundry pickup.')}`;
}
function updateChat(){
 const scoped=$('#inlineBook #pickupService')?.value||currentRate()||serviceContext;
 $$('a.chat,a[href="'+C.whatsapp+'"]').forEach(link=>{
  link.dataset.enquiry='true';
 });
 $$('a[data-enquiry]').forEach(link=>{
  link.href=C.whatsapp+'?text='+encodeURIComponent(question(link.classList.contains('chat')?scoped:serviceContext));
 });
}
function setArea(name){
 area=isKnown(name)||'';
 $$('[data-loc]').forEach(el=>el.textContent=area||'Kochi');
 $$('[data-area-label]').forEach(el=>el.textContent=area||'Choose your pickup area');
 $$('[data-book-area]').forEach(link=>{
  link.classList.toggle('on',area===link.dataset.bookArea);
  if(area===link.dataset.bookArea)link.setAttribute('aria-current','true');
  else link.removeAttribute('aria-current');
 });
 updateChat();
}
const popular=['Padivattom','Kakkanad','Edappally','Kaloor','Vyttila','Palarivattom'];
function areaSelector(){
 const first=popular.filter(a=>areas.includes(a));
 const all=[...first,...areas.filter(a=>!first.includes(a))];
 return `<div class="selector"><p class="fine">Free pickup and delivery within 10 km of Padivattom. We’ll check your exact address.</p>
 <label class="search">${icon('search')}<input type="search" data-asearch aria-label="Search your locality" placeholder="Search pickup areas" maxlength="60" autocomplete="off"></label>
 <div class="area-list">${all.map(a=>`<button type="button" data-place="${esc(a)}" aria-pressed="${a===area}"${a===area?' class="on"':''}${first.includes(a)||a===area?'':' hidden'}>${esc(a)}</button>`).join('')}</div>
 <button class="textlink" type="button" data-allareas>All pickup areas</button>
 <div class="new-place" hidden><p>This area isn’t listed. Ask us to check your address.</p>${chat(question('serviceareas'),'Check on WhatsApp')}</div>
 ${area?`<button class="textlink reset-locality" data-place="">Clear selection</button>`:''}</div>`;
}
function rememberArea(name){
 setArea(name);
 set('sessionStorage',areaKey,area||null);
 if(area)track('pickup_area_selected',{listed:true});
}
let fromHero=false;
function chooseArea(v){
 const field=$('#inlineBook #locality');
 if(field){
  field.value=isKnown(v)||'';
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }else rememberArea(v);
 if(fromHero&&area&&!field){fromHero=false;startBook('');return}
 closePanel();
}
function areaSearch(field){
 const root=field.closest('.selector'),q=normalize(field.value),all=$('[data-allareas]',root);
 let count=0;
 $$('.area-list [data-place],.area-list [data-book-area]',root).forEach(btn=>{
  const name=btn.dataset.place||btn.dataset.bookArea;
  btn.hidden=q?!normalize(name).includes(q):!!(all&&!all.dataset.expanded&&!popular.includes(name)&&name!==area);
  if(!btn.hidden)count++;
 });
 const missing=$('.new-place',root);
 const park=/infopark|ഇൻഫോപാർക്ക്/.test(q);
 if(park){$('p',missing).textContent='Infopark, Kakkanad · Share your phase and exact address with us so we can check coverage.'}
 else $('p',missing).textContent='This area isn’t listed. Ask us to check your address.';
 missing.hidden=!!count||!q;
 if(!missing.hidden){
  const request='Hi Calidry! Could you check pickup availability in '+field.value.trim()+'?';
  $('a',missing).href=C.whatsapp+'?text='+encodeURIComponent(request);
 }
 if(all)all.hidden=!!q||!!all.dataset.expanded;
}
function pickedServices(value){
 return [...new Set(value.split(',').filter(slug=>serviceBySlug(slug)))];
}
function kochiToday(){
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
 return date.format(new Date());
}
// Keep an explicit opt-out when the pickup dialog is reopened on this page.
let pickupTermsChecked=true;
// The three options share one set of rules for the cards, estimate and WhatsApp draft.
const speeds=[
 {name:'Standard',hours:0,factor:1,charge:'Standard rate'},
 {name:'Express',hours:48,factor:1.5,charge:'50% extra'},
 {name:'Priority',hours:24,factor:2,charge:'2× standard rate'}
];
function speedMarkup(){
 const wave='<svg viewBox="0 0 200 130" preserveAspectRatio="none"><path d="M0 8Q25 -3 50 8T100 8T150 8T200 8V150H0Z"/></svg>';
 const art=['<use href="#clock"/>','<path d="M1 12H8 M4 7H8M4 17H8M11 6L16 12 11 18M17 6L22 12 17 18"/>','<path stroke="none" fill="currentColor" d="M11 1H21L15 10H22L7 24L10 14H3Z"/>'];
 return `<div id="speedgroup" role="group" aria-labelledby="titleSpeed" aria-describedby="policy">
 <div class="speedtop"><b id="titleSpeed">Return after pickup</b><small id="example"></small></div>
 <div class="tiers">${speeds.map(({name},i)=>`<button type="button" class="tier" data-speed="${i}" aria-pressed="false" aria-describedby="example">
 <span class="liquid" aria-hidden="true">${wave+wave}<i></i><i></i><i></i></span><span class="dot">${icon('tick')}</span>
 <span class="glyph"><svg aria-hidden="true" viewBox="0 0 24 24">${art[i]}</svg></span>
 <b>${name}</b><span class="time"></span><strong></strong></button>`).join('')}</div>
 <p id="policy" aria-live="polite"></p></div>`;
}
function speedOptions(selected,quote){
 const services=selected.map(serviceBySlug);
 // A joint return needs enough time for the slowest service. Apply upgrades only to eligible groups.
 const range=[0,1].map(i=>Math.max(...services.map(s=>s.days[i])));
 const standard=range[0]===range[1]?range[1]*24+' hours':range.join('–')+' days';
 const base=quote?quote.paise:services.length===1&&services[0].rate?services[0].rate*100:null;
 const price=paise=>'₹'+(paise/100).toLocaleString('en-IN',{maximumFractionDigits:2});
 return speeds.map(({name,hours,factor,charge})=>{
  const allowed=!hours||services.every(s=>s.times.includes(hours));
  const total=base===null?null:Math.round(base*factor);
  const cost=total===null?null:price(total);
  const fee=hours&&quote?name+' (+'+Math.round((factor-1)*100)+'%) — '+price(total-base):'';
  const days=hours?[hours/24,hours/24]:range;
  return {name,hours,charge,allowed,cost,fee,days,time:hours?hours+' hours':standard};
 });
}
function returnDate(date,days){
 // Treat the chosen Kochi day as a calendar date, regardless of the visitor's device zone.
 const format=n=>{
  const d=new Date(Date.parse(date+'T00:00:00Z')+n*86400000);
  return d.toLocaleDateString('en-IN',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',
   ...(d.getUTCFullYear()!==Number(date.slice(0,4))?{year:'numeric'}:{})});
 };
 return [...new Set(days)].map(format).join(' – ');
}
function policyText(selected,options,mode){
 const mixed=selected.length>1;
 if(!options[2].allowed)return mixed?'This combination is available at Standard speed only.':'We’ll quote a price after checking your item.';
 if(mode===2)return 'Priority costs twice the standard price.';
 if(!options[1].allowed)return mixed?'For these items together, choose Standard or Priority.':'48 hours is the standard return time.';
 if(options[0].days[0]===2)return mode===1?'50% extra for a 48-hour return agreed by phone.':'Standard takes about 2–3 days. Call to agree a 48-hour Express return.';
 return mode===1?'Express costs 50% extra.':'Faster returns require a call.';
}
function formHtml(slug,locality=area){
 const picked=pickedServices(slug);
 // Keep a multi-service estimate together, while allowing a single replacement.
 const group=picked.length>1?`<option value="${picked.join(',')}" selected>${picked.map(k=>esc(serviceBySlug(k).name)).join(', ')}</option>`:'';
 return `<form class="pickup" action="${C.whatsapp}" method="get" target="_blank" rel="noopener noreferrer" novalidate>
 <input name="text" type="hidden">
 <label>Service<span class="select"><select id="pickupService" required>
 <option value="" disabled ${picked.length?'':'selected'}>Choose a service</option>${group}
 ${S.map(s=>`<option value="${s.slug}" ${picked.length===1&&picked[0]===s.slug?'selected':''}>${esc(s.name)}</option>`).join('')}
 </select>${icon('chev')}</span></label>
 ${speedMarkup()}
 <label>Pickup area<span class="select"><select id="locality" required autocomplete="off" aria-describedby="localHint">
 <option value="" disabled ${locality?'':'selected'}>Choose your locality</option>
 ${areas.map(a=>`<option value="${esc(a)}"${a===locality?' selected':''}>${esc(a)}</option>`).join('')}
 </select>${icon('chev')}</span></label>
 <p id="localHint" class="fine">Free within 10 km of Padivattom. <a href="${C.whatsapp}?text=${encodeURIComponent('Hi Calidry! My locality isn’t listed. Could you check if pickup is available at my address?')}" target="_blank" rel="noopener noreferrer" aria-label="Not listed? Check your area on WhatsApp">Not listed?</a></p>
 <div class="date-pick"><div class="date-shortcuts"><button type="button" data-day="0" aria-pressed="false">Today</button><button type="button" data-day="1" aria-pressed="false">Tomorrow</button></div><label>Pickup date<input type="date" id="pickupDate" min="${kochiToday()}" max="9999-12-31" autocomplete="off" required></label></div>
 <p id="returnEstimate" role="status"></p>
 <details class="quote-review" hidden><summary></summary><ul></ul><p>We’ll confirm weight and final charges at pickup.</p></details>
 <div id="callPanel" hidden>
 <div class="verifytop"><div>
 <b id="callTitle">Call before booking</b>
 <p id="callInstructions"></p>
 <a id="call" href="tel:${C.phone.replace(/\s/g,'')}" aria-label="Call Calidry at ${C.phone}">${icon('phone')}Call Calidry<span class="call-number">${esc(C.phone)}</span></a>
 </div></div>
 <label class="phone-confirm"><input type="checkbox" id="confirmed" autocomplete="off">
 <span id="confirmCopy">I have called Calidry and confirmed the delivery time and price.</span>
 <span class="call-success"><b>Delivery confirmed by phone</b><span id="confirmedSpeed"></span></span></label>
 </div>
 <label class="pickup-consent"><input type="checkbox" id="pickupTerms" required${pickupTermsChecked?' checked':''} autocomplete="off"><span>I agree to the <a href="/termsandconditions" target="_blank" rel="noopener noreferrer">Terms and Conditions</a>.</span></label>
 <p class="error" id="pickup-error" role="alert" hidden></p>
 <button type="submit" class="btn gold"${pickupTermsChecked?'':' disabled'}>${icon('wa')} Continue to WhatsApp</button>
 <p class="footnote">Tap <b>Send</b> in WhatsApp. We’ll confirm the time.</p>
 <div data-handoff hidden><a target="_blank" rel="noopener noreferrer" class="textlink">Reopen WhatsApp</a></div></form>`;
}
function quoteFor(form){
 const q=window.calidryQuote;
 return q&&q.services===$('#pickupService',form).value?q:null;
}
function refreshPickup(form){
 const field=id=>$('#'+id,form);
 const selected=pickedServices(field('pickupService').value);
 const quote=quoteFor(form);
 const options=selected.length?speedOptions(selected,quote):[];
 const mode=Number(form.dataset.speed||0),choice=options[mode];
 const date=field('pickupDate'),confirm=field('confirmed'),panel=field('callPanel');
 const paid=!!choice?.hours;
 field('example').textContent=quote?'Your estimate':selected.length===1?serviceBySlug(selected[0]).example:'';
 field('policy').textContent=choice?policyText(selected,options,mode):'Choose a service to see prices and return times.';
 $$('.tier',form).forEach((card,i)=>{
  const o=options[i],active=!!o&&mode===i;
  card.disabled=!o?.allowed;
  card.setAttribute('aria-pressed',String(active));
  card.classList.toggle('confirmed',active&&(!paid||confirm.checked));
  $('.time',card).textContent=o?.allowed?o.time:'';
  const cost=$('strong',card);
  cost.textContent=!o?['Regular','48 hours','24 hours'][i]:!o.allowed?'Unavailable':o.cost||(selected.length>1?'Varies':'By quote');
  cost.classList.toggle('quote',!o?.cost);
  cost.classList.toggle('long-rate',!!o?.allowed&&cost.textContent.length>7);
  cost.classList.toggle('very-long',!!o?.allowed&&cost.textContent.length>10);
 });
 field('returnEstimate').textContent=choice&&date.value&&date.validity.valid?'Est. return · '+returnDate(date.value,choice.days):'';
 panel.hidden=!paid;
 panel.dataset.tier=String(mode);
 confirm.required=paid;
 if(!paid)confirm.checked=false;
 panel.classList.toggle('done',confirm.checked);
 $('.verifytop',panel).inert=confirm.checked;
 if(paid){
  field('callInstructions').textContent='Please call us to confirm availability and pricing for '+choice.hours+'‑hour delivery.';
  field('confirmedSpeed').textContent=choice.name+' · '+choice.time;
 }
 const submit=$('button[type="submit"]',form);
 submit.disabled=!field('pickupTerms').checked||(paid&&!confirm.checked);
 submit.classList.toggle('call-ready',paid&&confirm.checked&&!submit.disabled);
 const review=$('.quote-review',form);
 review.hidden=!quote;
 if(!quote)return;
 $('summary',review).textContent='Review estimate · '+choice.cost;
 const rows=choice.fee?[...quote.lines,choice.fee]:quote.lines;
 $('ul',review).replaceChildren(...rows.map(text=>{const line=document.createElement('li');line.textContent=text;return line}));
}
function pickupChanged(form,field){
 const confirmed=$('#confirmed',form);
 if(field.id==='pickupService'){
  form.dataset.speed='0';
  confirmed.checked=false;
  updateChat();
 }
 if(field.id==='pickupTerms')pickupTermsChecked=field.checked;
 if(field.id==='pickupDate'||field.id==='locality'){
  if((field.dataset.previous??'')!==field.value)confirmed.checked=false;
  field.dataset.previous=field.value;
  if(field.id==='pickupDate')reflectDate(form);
 }
 started(form);
 clearDraft(form);
 $('.error',form).hidden=true;
 $$('[aria-invalid]',form).forEach(f=>{f.removeAttribute('aria-invalid');f.removeAttribute('aria-errormessage')});
 refreshPickup(form);
}
function quickDate(offset){
 const time=Date.parse(kochiToday()+'T00:00:00Z')+86400000*offset;
 return new Date(time).toISOString().slice(0,10);
}
function reflectDate(form){
 const input=$('#pickupDate',form);
 input.min=kochiToday();
 $$('[data-day]',form).forEach(button=>button.setAttribute('aria-pressed',String(quickDate(Number(button.dataset.day))===input.value)));
}
function started(form){
 if(form.dataset.started)return;
 form.dataset.started='1';
 const services=pickedServices($('#pickupService',form).value);
 track('pickup_started',{page,service:services.length>1?'multiple':services[0]||'unspecified',services:services.join(',')});
}
function showForm(slug=''){
 if(inline){closePanel();inline.innerHTML=formHtml(slug)}
 else openPanel('Book a pickup',formHtml(slug));
 const form=$('form.pickup');reflectDate(form);
 $('#locality',form).dataset.previous=$('#locality',form).value;
 refreshPickup(form);
}
function startBook(key){
 // Row buttons are explicit. Generic Book buttons also carry the active estimate.
 const estimate=$('.cjcta [data-book]')?.dataset.book;
 const chosen=key||(estimate!=='unsure'&&estimate)||currentRate()||serviceBySlug(serviceContext)?.slug||'';
 if(inline){
  closePanel();inline.scrollIntoView({block:'start'});
 }else showForm(chosen);
 started($('form.pickup'));
}
function showChoices(){
 const options=[['washandfold','Everyday clothes','Wash & fold · ₹105/kg'],['washandpress','Wash and iron','Wash & press · ₹60/shirt'],['steampress','Iron clean clothes','Steam press · ₹28/shirt'],['drycleaning','Sarees, suits or gowns','Dry cleaning · priced by garment'],['shoecare','Shoes and sneakers','Shoe care · ₹480 for sneakers']];
 openPanel('What do you need?', '<div class="chooseService">'+options.map(([slug,title,description])=>'<button type="button" data-book="'+slug+'"><strong>'+esc(title)+'</strong><small>'+esc(description)+'</small></button>').join('')+chat(question('services'),'Ask the team on WhatsApp')+'</div>');
}
function buildMessage(selected,place,date){
 const service=selected.map(k=>serviceBySlug(k).name).join(', ');
 const day=new Date(date+'T00:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
 return ['Hi Calidry! I’d like to request a pickup.',`${selected.length>1?'Services':'Service'}: ${service}`,`Locality: ${place}`,`Pickup date: ${day}`].join('\n');
}
function clearDraft(form){
 form.elements.namedItem('text').value='';
 const fallback=$('[data-handoff]',form);
 fallback.hidden=true;
 $('a',fallback).removeAttribute('href');
}
const openedDrafts=new Set();
function sendToWhatsApp(e){
 const form=e.target;
 const field=id=>$('#'+id,form);
 const selected=pickedServices(field('pickupService').value);
 const locality=field('locality').value.trim().replace(/\s+/g,' ');
 const date=field('pickupDate');
 const error=$('.error',form);
 const invalid=(msg,id)=>{
  e.preventDefault();
  clearDraft(form);
  const el=field(id);
  (id==='locality'?field('localHint'):el.closest('label')).after(error);
  error.textContent=msg;error.hidden=false;
  el.setAttribute('aria-invalid','true');el.setAttribute('aria-errormessage',error.id);
  el.focus({preventScroll:true});el.scrollIntoView({block:'center'});
 };
 if(!selected.length)return invalid('Choose a service.','pickupService');
 if(!areas.includes(locality))return invalid('Choose your pickup locality.','locality');
 date.min=kochiToday();
 if(!date.value)return invalid('Choose a pickup date.','pickupDate');
 if(!date.validity.valid)return invalid('Choose today or a later date in Kochi.','pickupDate');
 const mode=Number(form.dataset.speed||0);
 const quote=quoteFor(form);
 const choice=speedOptions(selected,quote)[mode];
 if(!choice?.allowed)return invalid('Choose an available return option.','pickupService');
 if(choice.hours&&!field('confirmed').checked)return invalid('Call to confirm the price and return time, then tick the box.','confirmed');
 if(!field('pickupTerms').checked)return invalid('Please agree to the Terms and Conditions to continue.','pickupTerms');
 error.hidden=true;
 const place=locality;
 started(form);
 let message=buildMessage(selected,place,date.value);
 message+='\nReturn: '+choice.name+' · '+choice.time+' after pickup';
 message+='\nEstimated return: '+returnDate(date.value,choice.days);
 if(selected.length===1&&selected[0]==='washandfold')message+='\nRate: ₹'+serviceBySlug(selected[0]).rate*speeds[mode].factor+'/kg';
 else if(!quote)message+='\nPrice: '+(selected.some(k=>serviceBySlug(k).rate===null)?'After inspection':choice.charge);
 if(choice.hours)message+='\nPrice and return time confirmed by phone.';
 if(specialty&&selected.includes(serviceContext)&&!quote)message+='\nItem: '+specialty;
 if(quote){
  const suffix=(choice.fee?'\n'+choice.fee:'')+'\nEstimate: '+choice.cost+' (subject to weight and inspection)';
  let detail=quote.lines.map(line=>'• '+line).join('\n');
  if(encodeURIComponent(message+detail+suffix).length>1600){
   const shown=[];for(const line of quote.lines){if(encodeURIComponent([...shown,line].join('\n')).length>900)break;shown.push(line)}
   detail=shown.join('\n')+'\nPlus '+(quote.lines.length-shown.length)+' additional item types. Please check the full list with me.';
  }
  message+='\n'+detail+suffix;
 }
 const text=window.CDReference?.draft(message,'pickup')||message;
 setArea(place);set('sessionStorage',areaKey,area);
 form.elements.namedItem('text').value=text;
 const fallback=$('[data-handoff]',form);
 $('a',fallback).href=C.whatsapp+'?text='+encodeURIComponent(text);
 fallback.hidden=false;
 const draftRef=text.match(/\nRef: (CD-[A-HJ-NP-Z2-9]{8})$/)?.[1];
 if(draftRef&&openedDrafts.has(draftRef))track('whatsapp_draft_reopened',{page});
 else{
  if(draftRef)openedDrafts.add(draftRef);
  track('whatsapp_pickup_draft_opened',{page,service_count:selected.length,services:selected.join(',')});
 }
}
function priceQuery(t){
 // Translate service search variants only when the user is searching for footwear.
 const query=t.toLowerCase().normalize('NFC')
  .replace(/പട്ടുസാരി|പട്ട് സാരി/gu,' pattu saree ').replace(/സാരി/gu,' saree ')
  .replace(/ഷർട്ട്/gu,' shirt ').replace(/വില|നിരക്ക്/gu,' ')
  .replace(/\b(near me|kochi|cochin|ernakulam|prices?|rates?|costs?|charges?|fees?)\b/g,' ')
  .replace(/സ്നീക്ക(?:ർ|ര്|േഴ്സ്|റുകൾ)/gu,' sneaker ')
  .replace(/ഷൂ(?:സ്|സുകൾ)?/gu,' shoe ')
  .replace(/ലോൺഡ്രി|ലോണ്ട്രി|ലോൻഡ്രി|ലോണ്‍ഡ്രി|ക്ലീനിംഗ്|ക്ലീനിങ്|വാഷ്|വൃത്തിയാക്കൽ/gu,' cleaning ')
  .replace(/\b(shoes?|sneakers?)(laundry|washing|wash|cleaning)\b/g,'$1 $2')
  .replace(/\bdress[\s-]+shoes?\b/g,'formal shoes');
 const footwear=/\b(shoes?|sneakers?|footwear|trainers?|sandals?|boots?)\b/.test(query);
 const cleaned=footwear?query.replace(/\b(near me|kochi|cochin|ernakulam|in|prices?|costs?|charges?|service|per|pair|laundry|wash|washing|clean|cleaning)\b/g,' '):query;
 const words=cleaned.replace(/\bsoft\s+toys?\b/g,'stuffed toy').replace(/\bpillow\s+cases?\b/g,'pillow cover').split(/\s+/).map(normalize).filter(Boolean);
 const alias={
  sari:'saree',silk:'pattu',trouser:'pant',tee:'tshirt',mundu:'dhoti',pajama:'pyjama',dresses:'dress',
  iron:'press',ironing:'press',pressing:'press',washing:'wash',folding:'fold',washandfold:'washfold',washandpress:'washpress',
  footwear:'shoe',trainer:'sneaker',handbag:'bag',luggage:'trolley',suitcase:'trolley',
  pillowcase:'pillowcover',softtoy:'stuffedtoy',mending:'darning',repairs:'repair'
 };
 return words.filter(w=>w!=='and').map(word=>{
  const item=word.replace(/(shirt|tee|pant|trouser|sari|saree|curtain|sheet|bag|coat|suit|cover|case|towel|blouse|jean|sweater|boot|shoe|sandal|pillow|jacket|blanket|kurta|duvet|blazer|sneaker|trainer|toy|gown|skirt|dhoti|mundu|pajama|pyjama|shawl|lehenga|sherwani|pullover|vest|tie|cloth|trolley|stain)s$/,'$1');
  return Object.hasOwn(alias,item)?alias[item]:item;
 });
}

function currentRate(){
 const opened=$$('.price-set[open]:not([hidden])');
 return opened.length===1?opened[0].dataset.group:'';
}
function filterRates(){
 const raw=$('#rateSearch').value;
 const rush=/\b(express|priority|urgent|same[- ]?day|tomorrow|(24|48)\s*[- ]?\s*(hours?|hrs?|h))\b/i.test(raw);
 $('#rushInfo').hidden=!rush;
 const q=rush?[]:priceQuery(raw);
 const materialCheck=q.some(word=>['suede','leather'].includes(word))&&q.some(word=>['shoe','boot','sneaker','sandal'].includes(word));
 const matches=terms=>q.every(w=>normalize(terms).includes(w));
 let count=0;
 const books=$$('.price-set');
 if(q.length)books.forEach(d=>d.removeAttribute('name'));
 books.forEach(d=>{
  const rows=$$('.rate-row',d);
  const service=serviceBySlug(d.dataset.group);
  rows.forEach(row=>row.hidden=!matches(row.dataset.keywords));
  $$('.price-group',d).forEach(g=>g.hidden=!$('.rate-row:not([hidden])',g));
  const assess=service.slug==='shoecare'&&materialCheck;
  if(service.slug==='shoecare'){
   const box=$('.ratebody',d);
   const note=$('.fine',box);
   if(note)note.hidden=assess;
   let advice=$('[data-material-advice]',box);
   if(assess&&!advice){
    advice=document.createElement('div');
    advice.dataset.materialAdvice='';
    advice.innerHTML='<p>For leather or suede, send a photo of the pair and a close-up of any marks. We’ll check the finish and confirm the price before pickup.</p>'+chat('Hi Calidry! Can you assess my leather or suede shoes and confirm the price? I’ll attach photos.','Send photos on WhatsApp');
    box.prepend(advice);
   }
   if(advice)advice.hidden=!assess;
  }
  d.hidden=!assess&&(rows.length?!$('.rate-row:not([hidden])',d):!matches(service.name+' '+service.tip+(service.slug==='darning'?' repair':'')));
  if(rush)d.hidden=true;
  if(!d.hidden)count++;
  $('.price-sample',d).hidden=q.length>0;
  d.open=!!q.length&&!d.hidden;
  if(!q.length)d.setAttribute('name','price');
 });
 $('.nothing').hidden=!!count||rush;
 $('#matchCount').textContent=rush?'Call to check Express or Priority.':q.length?`${count} matching service${count===1?'':'s'}`:'';
 updateChat();
}
for(const d of $$('.foldout')){
 d.addEventListener('toggle',()=>{
  if(d.classList.contains('price-set'))updateChat();
  if(!d.open)return;
  if(d.dataset.image){
   const picture=$('.focus-photo');
   picture.src='/media/service-'+d.dataset.image+'.webp';
   picture.alt=catalog.photoAlt['service-'+d.dataset.image];
  }
  if(!$('#rateSearch')?.value&&d.getBoundingClientRect().top<72)d.scrollIntoView({block:'start'});
 });
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='rateSearch')filterRates();
 if(el.matches('[data-asearch]'))areaSearch(el);
 if(el.id==='locality')rememberArea(el.value);
 if(el.form?.classList.contains('pickup'))pickupChanged(el.form,el);
});
window.addEventListener('pageshow',()=>{
 const consent=$('form.pickup #pickupTerms');
 if(consent){
  pickupTermsChecked=consent.checked;
  reflectDate(consent.form);
  refreshPickup(consent.form);
  clearDraft(consent.form);
 }
});
document.addEventListener('submit',e=>{if(e.target.matches('.pickup'))sendToWhatsApp(e)});
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');if(!el)return;
 const d=el.dataset;
 if('speed' in d&&el.form){
  if(!el.disabled&&d.speed!==(el.form.dataset.speed||'0')){
   el.form.dataset.speed=d.speed;
   $('#confirmed',el.form).checked=false;
   pickupChanged(el.form,el);
  }
  return;
 }
 if('day' in d){
  const date=$('#pickupDate',el.form);
  date.value=quickDate(Number(d.day));date.dispatchEvent(new Event('input',{bubbles:true}));
 }
 // On the booking page, keep the dock action in sync with the active request.
 if(inline&&el.matches('nav.dock .chat')&&$('#pickupService',inline)?.value){
  e.preventDefault();
  const form=$('form.pickup',inline),submit=$('button[type="submit"]',form);
  if(submit.disabled){
   const target=$('#pickupTerms',form).checked?$('#confirmed',form):$('#pickupTerms',form);
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'center'});
  }else form.requestSubmit(submit);
  return;
 }
 if(el.href?.startsWith(C.whatsapp)){
  if(el.closest('[data-handoff]'))track('whatsapp_draft_reopened',{page});
  else {
   window.CDReference?.attach(el);
   track('whatsapp_enquiry',{page,service:serviceBySlug($('#inlineBook #pickupService')?.value||currentRate()||serviceContext)?.slug||'unspecified'});
  }
 }
 if(el.href?.startsWith('tel:'))track('call_clicked',{page});
 if('menu' in d)openPanel('Menu',$('#navTemplate').innerHTML);
 if('close' in d)closePanel();
 if('review' in d)showReview(+d.review);
 if('expandPhoto' in d)expandPhoto(el);
 if('area' in d){fromHero=!!el.closest('#home');openPanel('Choose pickup area',areaSelector())}
 if('place' in d)chooseArea(d.place);
 if('allareas' in d){el.dataset.expanded='true';areaSearch($('[data-asearch]',el.closest('.selector')))}
 if('bookArea' in d&&isKnown(d.bookArea)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();
  rememberArea(d.bookArea);
  startBook('');
  return;
 }
 if('book' in d){
  if(el.tagName==='A'&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
  e.preventDefault();
  if(d.book==='unsure')showChoices();
  else startBook(d.book);
 }
});
const areaInput=$('#inlineArea [data-asearch]');
if(areaInput)areaInput.closest('label').hidden=false;
const linkedService=new URLSearchParams(location.search).get('service')||location.hash.slice(1);
if(inline)showForm(linkedService);
if($('#rateSearch')&&serviceBySlug(linkedService)){
 const section=document.getElementById(linkedService);
 section.open=true;section.scrollIntoView({block:'start'});
}
setArea(area);
window.addEventListener('pageshow',e=>{
 if(e.persisted){
  closePanel();
  const saved=get('sessionStorage',areaKey);
  setArea(saved);
  if(inline){
   const local=$('#locality',inline);
   local.value=area;
   if(local.dataset.previous!==local.value)$('#confirmed',local.form).checked=false;
   local.dataset.previous=local.value;
   clearDraft(local.form);
   reflectDate(local.form);refreshPickup(local.form);updateChat();
  }
 }
});
