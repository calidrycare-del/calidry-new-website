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
function speedOptions(selected,quote,item=null){
 const services=selected.map(serviceBySlug);
 // A joint return needs enough time for the slowest service. Apply upgrades only to eligible groups.
 const range=[0,1].map(i=>Math.max(...services.map(s=>s.days[i])));
 const standard=range[0]===range[1]?range[1]*24+' hours':range.join('–')+' days';
 const base=quote?quote.paise:item?item.rate*100:services.length===1&&services[0].rate?services[0].rate*100:null;
 const starting=!quote&&!item&&services.length===1&&services[0].from;
 const price=paise=>'₹'+(paise/100).toLocaleString('en-IN',{maximumFractionDigits:2});
 return speeds.map(({name,hours,factor,charge})=>{
  const allowed=!hours||services.every(s=>s.times.includes(hours));
  const total=base===null?null:Math.round(base*factor);
  const cost=total===null?null:price(total);
  const fee=hours&&quote?name+' (+'+Math.round((factor-1)*100)+'%) — '+price(total-base):'';
  const days=hours?[hours/24,hours/24]:range;
  return {name,hours,charge,allowed,cost,starting,fee,days,time:hours?hours+' hours':standard};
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
 if(options[0].days[0]===2)return mode===1?'50% extra for a 48-hour return agreed by phone.':'Standard takes about 2–3 days. Call to confirm a 48-hour Express return.';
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
 <label class="item-field" hidden>Item <small>(optional)</small><span class="select"><select id="pickupItem" autocomplete="off"></select>${icon('chev')}</span></label>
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
// Use only catalogue keys for explicitly chosen items. A service change clears the old item.
function itemFor(form){
 const service=serviceBySlug($('#pickupService',form).value);
 return service?.rates.find(r=>r.key===$('#pickupItem',form)?.value)||null;
}
function quoteFor(form){
 if(form.dataset.single==='1')return null;
 const q=window.calidryQuote;
 return q&&q.services===$('#pickupService',form).value?q:null;
}
function itemChoices(form,key,guide=false){
 const service=serviceBySlug($('#pickupService',form).value),field=$('#pickupItem',form);
 const group=$('.item-field',form);
 field.replaceChildren();
 group.hidden=!service?.from||!!quoteFor(form);
 field.disabled=group.hidden;
 if(group.hidden)return;
 const related=guide&&service.slug===serviceContext?({
  'care/saree-dry-cleaning-kochi':['Saree','Pattu saree'],
  'care/wedding-dress-dry-cleaning-kochi':['Gown','Lehenga','Sherwani'],
  'care/suit-blazer-cleaning-kochi':['Suit · 2 pieces','Coat','Waistcoat'],
  'care/curtain-cleaning-kochi':['Curtain · Wash & Press','Curtain · Dry cleaning'],
  'care/blanket-duvet-cleaning-kochi':['Blanket · Dry cleaning','Duvet · Dry cleaning'],
  'care/sneaker-cleaning-kochi':['Sneakers'],
  'care/handbag-luggage-cleaning-kochi':['Small bag','Small leather bag','Small trolley']
 })[page]:null;
 const priority=related?.map(name=>service.rates.find(r=>r.name===name)).filter(Boolean)||[];
 const sorted=[...priority,...service.rates.filter(r=>!priority.includes(r))];
 field.add(new Option('I’m not sure yet',''));
 for(const r of sorted){
  const text=r.name+' · ₹'+r.rate.toLocaleString('en-IN')+(r.unit?'/'+r.unit:'');
  field.add(new Option(text,r.key));
 }
 field.value=key??priority[0]?.key??'';
 if(field.selectedIndex<0)field.selectedIndex=0;
}
function refreshPickup(form){
 const field=id=>$('#'+id,form);
 const selected=pickedServices(field('pickupService').value);
 const quote=quoteFor(form);
 const item=quote?null:itemFor(form);
 const options=selected.length?speedOptions(selected,quote,item):[];
 const mode=Number(form.dataset.speed||0),choice=options[mode];
 const date=field('pickupDate'),confirm=field('confirmed'),panel=field('callPanel');
 const paid=!!choice?.hours;
 field('example').textContent=quote?'Your estimate':item?'Price per '+(item.unit||'item'):selected.length===1?serviceBySlug(selected[0]).example:'';
 field('policy').textContent=choice?policyText(selected,options,mode):'Choose a service to see prices and return times.';
 $$('.tier',form).forEach((card,i)=>{
  const o=options[i],active=!!o&&mode===i;
  card.disabled=!o?.allowed;
  card.setAttribute('aria-pressed',String(active));
  card.classList.toggle('confirmed',active&&(!paid||confirm.checked));
  $('.time',card).textContent=o?.allowed?o.time:'';
  const cost=$('strong',card);
  cost.textContent=!o?['Regular','48 hours','24 hours'][i]:!o.allowed?'Unavailable':o.cost?(o.starting?'From ':'')+o.cost:(selected.length>1?'Varies':'By quote');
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
 if(field.id==='pickupItem')confirmed.checked=false;
 if(field.id==='pickupService'){
  itemChoices(form);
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
function showForm(slug='',rateKey){
 if(inline){closePanel();inline.innerHTML=formHtml(slug)}
 else openPanel('Book a pickup',formHtml(slug));
 const form=$('form.pickup');
 if(rateKey!==undefined)form.dataset.single='1';
 itemChoices(form,rateKey,true);
 reflectDate(form);
 $('#locality',form).dataset.previous=$('#locality',form).value;
 refreshPickup(form);
}
function startBook(key,rateKey){
 // Row buttons are explicit. Generic Book buttons also carry the active estimate.
 const estimate=$('.cjcta [data-book]')?.dataset.book;
 const chosen=key||(estimate!=='unsure'&&estimate)||currentRate()||serviceBySlug(serviceContext)?.slug||'';
 if(inline){
  closePanel();inline.scrollIntoView({block:'start'});
 }else{
  if(rateKey===undefined&&(key||!estimate)&&chosen&&$('#rateSearch')?.value){
   const section=document.getElementById(chosen);
   const visible=section&&!section.hidden?$$('.rate-row:not([hidden])',section):[];
   if(visible.length===1)rateKey=visible[0].dataset.rate;
  }
  showForm(chosen,rateKey);
 }
 started($('form.pickup'));
}
function showChoices(){
 const options=[['washandfold','Everyday clothes'],['washandpress','Wash and iron'],['steampress','Iron clean clothes'],['drycleaning','Sarees, suits or gowns'],['shoecare','Shoes and sneakers'],['homecare','Bedding and curtains'],['bagcare','Bags and luggage'],['stainremoval','Stains'],['darning','Small tears and holes']];
 openPanel('What do you need?', '<div class="chooseService">'+options.map(([slug,title])=>{
  const service=serviceBySlug(slug);
  return '<button type="button" data-book="'+slug+'"><strong>'+esc(title)+'</strong><small>'+esc(service.name+' · '+service.label)+'</small></button>';
 }).join('')+chat(question('services'),'Ask the team on WhatsApp')+'</div>');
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
 const item=quote?null:itemFor(form);
 const choice=speedOptions(selected,quote,item)[mode];
 if(!choice?.allowed)return invalid('Choose an available return option.','pickupService');
 if(choice.hours&&!field('confirmed').checked)return invalid('Call to confirm the price and return time, then tick the box.','confirmed');
 if(!field('pickupTerms').checked)return invalid('Please agree to the Terms and Conditions to continue.','pickupTerms');
 error.hidden=true;
 const place=locality;
 started(form);
 let message=buildMessage(selected,place,date.value);
 message+='\nReturn: '+choice.name+' · '+choice.time+' after pickup';
 message+='\nEstimated return: '+returnDate(date.value,choice.days);
 if(item)message+='\nItem: '+item.name;
 if(selected.length===1&&!quote){
  const service=serviceBySlug(selected[0]);
  const unit=(item||service).unit||'item';
  if(!choice.cost)message+='\nPrice: After inspection';
  else if(choice.starting)message+='\nStarting rate: '+choice.cost+'/'+unit+(service.slug==='homecare'?' for curtains':'')+' (item to confirm)';
  else message+='\nRate: '+choice.cost+'/'+unit;
 }else if(!quote)message+='\nPrice: '+(selected.some(k=>serviceBySlug(k).rate===null)?'After inspection':choice.charge);
 if(selected[0]==='washandfold'&&selected.length===1&&quote)message+='\nRate: ₹'+serviceBySlug(selected[0]).rate*speeds[mode].factor+'/kg';
 if(choice.hours)message+='\nPrice and return time confirmed by phone.';
 if(quote){
  const suffix=(choice.fee?'\n'+choice.fee:'')+'\nEstimate: '+choice.cost+' (subject to weight and inspection)';
  let detail=quote.lines.map(line=>'• '+line).join('\n');
  if(encodeURIComponent(message+detail+suffix).length>1600){
   const shown=[];for(const line of quote.lines){if(encodeURIComponent([...shown,line].join('\n')).length>900)break;shown.push(line)}
   const more=quote.lines.length-shown.length;
   detail=shown.join('\n')+'\nPlus '+more+' additional item type'+(more===1?'':'s')+'. Please check the full list with me.';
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
 const text=String(t||'').toLowerCase().normalize('NFC').replace(/[\u200c\u200d]/g,'')
  .replace(/&amp;/g,' ').replace(priceHeadings,'$1 ')
  .replace(/\bk[.\s]+g(?:s)?\b/g,' kg ')
  .replace(/\b\d+(?:\.\d+)?\s*(?=kgs?\b|kilos?\b|sq|sft|ft²|കിലോ)/g,' ')
  .replace(/\b(?:sq(?:uare)?\.?[\s-]*(?:ft|feet|foot)|sft|ft²)(?!\w)/g,' sqft ')
  .replace(/\bt[\s.-]+shirts?\b/g,' tshirt ')
  .replace(/\b(?:wash|washing)(?:and|n)?(fold|press|iron)(ing)?\b/g,' wash $1 ')
  .replace(/\b(shoes?|sneakers?|bag|steam|roll|dry|stain|home)(laundry|washing|wash|clean(?:ing|ers?)?|press|iron(?:ing)?|care|removal)\b/g,' $1 $2 ')
  .replace(/\b(?:waist|over)\s+coats?\b/g,m=>m.replace(/\s/g,''))
  .replace(/\b(?:2|two)[\s-]*(?:pieces?|pcs?)\b/g,' ')
  .replace(/\b(?:men|women|ladies|gentlemen)(?:['’]?s)?\b/g,' ')
  .replace(/\b(?:per|by|for|in|of|on|the|a|an|and|n|with|only|my|i|need|to|is|it|what|how|much|does|do|you|near|me|at|please|show|list|prices?|pricing|rates?|costs?|charges?|fees?|services?|calidry|kochi|cochin|ernakulam|kerala|pairs?|pieces?|pcs?|clothes|clothing|garments?|items?)\b/g,' ')
  .replace(/പട്ടു?\s*സാരി/gu,' pattu saree ').replace(/ടി[\s-]*ഷ(?:ർ|ര്)ട്ട്/gu,' tshirt ')
  .replace(/ആൻഡ്|ആൻറ്|ആന്റ്|വില|നിരക്ക്|എത്ര|കൊച്ചി|എറണാകുളം|വീതം|വേണം|ചെയ്യാൻ|ചെയ്യാന്|ചെയ്യുന്ന|കൂലി|ചാർജ്|റേറ്റ്|ഒരു|എനിക്ക്/gu,' ');
 const words=(text.match(/[a-z0-9\u0d00-\u0d7f]+/g)||[]).flatMap(word=>priceWord(normalize(word)).split(' '));
 const has=(...names)=>names.some(name=>words.includes(name));
 const pair=has('shoe','sneaker','boot','sandal');
 const luggage=has('bag','trolley');
 const terms=new Set(words);
 if(pair||luggage){
  for(const term of ['laundry','wash','cleaning','dry','care'])terms.delete(term);
  if(pair&&terms.delete('dress'))terms.add('formal');
 }else{
  if(has('blouse'))terms.delete('saree');
  if(has('shirt','tshirt','blouse','pant','skirt')){
   for(const term of ['white','black','formal','cotton','normal'])terms.delete(term);
  }
  if(has('laundry')&&terms.size>1){
   terms.delete('laundry');
   if(has('kg','press','iron')&&!has('dry'))terms.add('wash');
  }
  if(has('dry'))terms.delete('wash');
  if(has('cleaning')&&terms.size>1)terms.delete('cleaning');
  if(has('iron','press','steam')){
   terms.delete('iron');
   terms.delete('steam');
   terms.delete('press');
   terms.add(terms.has('wash')?'press':'steam');
  }
 }
 if(terms.delete('sqft'))terms.add('curtain');
 if(has('kg')&&terms.has('wash')&&!has('press','steam','iron'))terms.add('fold');
 if(!pair&&!luggage&&has('stain'))return ['stain'];
 if(!pair&&!luggage&&has('darning','repair'))return ['darning'];
 return [...terms];
}

// Keep each alias next to the catalogue word it represents.
const priceHeadings=/\b(press|cleaning)\s+(?:tops|bottoms)\s+(?!(?:iron|ironing)\b)(?=\w)/g;
const priceVocabulary={
 wash:'washing washed washes അലക്ക് അലക്കൽ അലക്കുക അലക്കാൻ വാഷ് വാഷിംഗ് വാഷിങ് alakku alakkal',
 fold:'folding folded ഫോൾഡ് ഫോള്‍ഡ്',dry:'dri drai dryclean drycleaning drycleaners ഡ്രൈ ഡ്രൈക്ലീനിംഗ് ഡ്രൈക്ലീനിങ് ഡ്രൈക്ലീൻ',
 cleaning:'clean cleaner cleaners cleanning cleening clening cleaningg ക്ലീനിംഗ് ക്ലീനിങ് ക്ലീൻ വൃത്തിയാക്കൽ',
 laundry:'laundary laundery laundy lontry ലോൺഡ്രി ലോണ്ട്രി ലോൻഡ്രി ലോണ്‌ഡ്രി',
 steam:'സ്റ്റീം സ്റ്റീമ്',press:'pressing pressed പ്രസ്സ് പ്രസ് പ്രസ്സിംഗ് പ്രസ്സിങ്',
 iron:'ironing ironed irnoning ironingg istri istiri isthri isthiri isthiry isthiriiduka theppu thepp thepu തേപ്പ് തേച്ച് ഇസ്തിരി ഇസ്തിരിയിടാൻ ഇസ്ത്രി ഇസ്തിരിയിടൽ ഇസ്തിരിയിടുക തേക്കാൻ',
 kg:'kgs kilo kilos kilogram kilograms കിലോ കിലോഗ്രാം കെജി',sqft:'ചതുരശ്രയടി ചതുരശ്രയടിക്ക്',
 shirt:'shirts shrit shrt ഷർട്ട് ഷര്‍ട്ട് ഷർട്ടുകൾ ഷർട്ടിന്റെ',tshirt:'tshirts tee tees ടീ',
 top:'tops ടോപ്പ്',blouse:'blouses blous ബ്ലൗസ് ബ്ലൗസ്സ് ബ്ലൗസുകൾ',short:'shorts ഷോർട്സ് ഷോർട്ട്സ്',
 pant:'pants trousers trouser പാന്റ് പാന്റ്സ്',skirt:'skirts സ്കർട്ട്',jean:'jeans ജീൻസ്',
 pyjama:'pyjamas pajama pajamas പൈജാമ',pullover:'pullovers പുൾഓവർ',sweater:'sweaters സ്വെറ്റർ',
 jacket:'jackets ജാക്കറ്റ്',winter:'വിന്റർ',overcoat:'overcoats ഓവർകോട്ട്',coat:'coats കോട്ട്',
 suit:'suits സ്യൂട്ട്',waistcoat:'waistcoats വെയ്സ്റ്റ്കോട്ട്',tie:'ties ടൈ',vest:'vests ബനിയൻ',
 kurta:'kurtas kurtha kurthas കുർത്ത കുർത്താ',dhoti:'dhotis mundu mund mundus veshti മുണ്ട് മുണ്ടു ധോതി',
 saree:'sarees sari saris sare saari sarrie saaree saarees സാരി സാരീ സാരികൾ സാരിയുടെ സാരിക്ക് സാരിയും',
 pattu:'patu silk പട്ടു പട്ട് സിൽക്ക്', 'pattu saree':'pattusaree pattusari silksaree silksari',
 sherwani:'sherwanis ഷെർവാണി',loha:'lohas ളോഹ',gown:'gowns ഗൗൺ',lehenga:'lehengas lehanga lengha lehengha ലെഹങ്ക ലഹങ്ക',
 shawl:'shawls ഷാൾ',blazer:'blazers ബ്ലേസർ',bottom:'bottoms',dress:'dresses ഡ്രസ്സ് ഡ്രസ്',bridal:'bride',wedding:'കല്യാണ വിവാഹ',
 roll:'rolling rolled റോൾ റോളിംഗ് റോളിങ്',polish:'polishing polished പോളിഷ് പോളിഷിംഗ് പോളിഷിങ്',
 shoe:'shoes footwear shoo ഷൂ ഷൂസ് ഷൂസുകൾ ചെരിപ്പ് ചെരുപ്പ്',boot:'boots ബൂട്ട് ബൂട്ട്സ്',
 sneaker:'sneakers trainer trainers സ്നീക്കർ സ്നീക്കര് സ്നീക്കേഴ്സ് സ്നീക്കറുകൾ',sport:'sports സ്പോർട്സ്',
 sandal:'sandals സാൻഡൽ സാൻഡൽസ്',formal:'formals ഫോർമൽ',running:'റണ്ണിംഗ്',white:'വെള്ള വൈറ്റ്',
 home:'homecare household ഹോം',care:'കെയർ',bed:'ബെഡ്','bed sheet':'bedsheet bedsheets ബെഡ്ഷീറ്റ്',sheet:'sheets ഷീറ്റ്',
 pillow:'pillows പില്ലോ തലയണ','pillow cover':'pillowcase pillowcases pillowcover pillowcovers തലയണകവർ',
 cover:'covers case cases കവർ',double:'ഡബിൾ',towel:'towels ടവൽ തോർത്ത്',duvet:'duvets comforter comforters quilt quilts ഡ്യൂവെറ്റ്',
 blanket:'blankets ബ്ലാങ്കറ്റ് പുതപ്പ് പുതപ്പുകൾ',table:'ടേബിൾ',cloth:'cloths ക്ലോത്ത്','table cloth':'tablecloth tablecloths ടേബിൾക്ലോത്ത്',
 stuffed:'soft plush',toy:'toys teddy teddies കളിപ്പാട്ടം ടോയ്','stuffed toy':'softtoy softtoys stuffedtoy stuffedtoys',
 curtain:'curtains curtan curtian drape drapes കർട്ടൻ കർട്ടൺ കർട്ടനുകൾ കർട്ടനിന്റെ തിരശ്ശീല',
 bag:'bags handbag handbags backpack backpacks bagcare ബാഗ് ബാഗുകൾ',trolley:'trolleys trolly suitcase suitcases luggage ട്രോളി',
 leather:'ലെതർ തുകൽ',suede:'സ്വീഡ്',small:'ചെറിയ സ്മാൾ',medium:'മീഡിയം',large:'big വലിയ ലാർജ്',
 stain:'stains stainremoval stainremoving spot spots marks കറ സ്റ്റെയിൻ',removal:'removing remove',darning:'darn darnning mending mend rafu raffu hole holes snags tears repairing repairs repair റഫൂ ഡാർണിംഗ് ഡാർണിങ് തുന്നൽ'
};
const priceLookup=new Map();
for(const [key,aliases] of Object.entries(priceVocabulary)){
 for(const spelling of [key,...aliases.split(' ')])priceLookup.set(normalize(spelling.replace(/[\u200c\u200d]/g,'')),key);
}
const priceSpellings=[...priceLookup.keys()].filter(word=>/^[a-z]{4,}$/.test(word));
function priceWord(word){
 if(priceLookup.has(word))return priceLookup.get(word);
 // Preserve partial input. Correct a single edit only when the result is unambiguous.
 if(!/^[a-z]{4,16}$/.test(word))return word;
 const prefixes=new Set(priceSpellings.filter(x=>x.startsWith(word)).map(x=>priceLookup.get(x)));
 if(prefixes.size)return prefixes.size===1?[...prefixes][0]:word;
 let guess;
 for(const option of priceSpellings){
  if(Math.abs(word.length-option.length)>1)continue;
  let i=0;
  while(i<word.length&&word[i]===option[i])i++;
  const single=word.length===option.length?word.slice(i+1)===option.slice(i+1)||
   (word[i]===option[i+1]&&word[i+1]===option[i]&&word.slice(i+2)===option.slice(i+2)):
   word.slice(i+(word.length>option.length?1:0))===option.slice(i+(option.length>word.length?1:0));
  if(!single)continue;
  const key=priceLookup.get(option);
  if(guess&&guess!==key)return word;
  guess=key;
 }
 return guess||word;
}
function priceMatches(raw,keywords){
 const q=Array.isArray(raw)?raw:priceQuery(raw);
 if(!q.length)return true;
 // Ignore category headings when matching an item, e.g. a blouse under Tops.
 const text=String(keywords||'').toLowerCase().replace(/&amp;/g,' ')
  .replace(/\bt[\s.-]+shirt\b/g,'tshirt').replace(priceHeadings,'$1 ');
 const terms=(text.match(/[a-z0-9\u0d00-\u0d7f]+/g)||[]).map(normalize);
 if(terms.some(t=>['duvet','blanket','stuffed'].includes(t)))terms.push('kg');
 if(terms.includes('steam'))terms.push('iron');
 return q.every(word=>terms.some(t=>t.startsWith(word)));
}


function searchRequest(text){
 const speedWords=/\b(?:express|priority|urgent|same[- ]?day|tomorrow|(?:24|48)\s*[- ]?\s*(?:hours?|hrs?|h))\b|എക്സ്പ്രസ്|പ്രയോറിറ്റി/gi;
 const words=text.match(speedWords)||[];
 const speed=words.some(w=>/priority|24|പ്രയോറിറ്റി/i.test(w))?2:words.some(w=>/express|48|എക്സ്പ്രസ്/i.test(w))?1:0;
 return {q:priceQuery(text.replace(speedWords,' ')),rush:!!words.length,speed};
}
function currentRate(){
 const opened=$$('.price-set[open]:not([hidden])');
 return opened.length===1?opened[0].dataset.group:'';
}
const rateIndex=new Map(S.flatMap(s=>s.rates.map(r=>[r.key,r])));
let noMatchTimer;
function priceIdeas(choices,popular=false){
 const bar=$('#priceIdeas');
 bar.setAttribute('aria-label',popular?'Popular searches':'Matching items');
 bar.replaceChildren(...choices.map(({label,key})=>{
  const btn=document.createElement('button');
  btn.type='button';
  btn.textContent=label;
  if(key!==undefined)btn.dataset.jumpRate=key;
  else btn.dataset.searchPrice=label;
  return btn;
 }));
}
function filterRates(){
 const raw=$('#rateSearch').value.trim();
 const {q,rush,speed}=searchRequest(raw);
 const panel=$('#rushInfo');
 let eligible=0,standardOnly=0;
 const suggestions=new Map();
 const materialCheck=q.some(word=>['suede','leather'].includes(word))&&q.some(word=>['shoe','boot','sneaker','sandal'].includes(word));
 const matches=terms=>priceMatches(q,terms);
 let count=0;
 const books=$$('.price-set');
 if(q.length)books.forEach(d=>d.removeAttribute('name'));
 books.forEach(d=>{
  const rows=$$('.rate-row',d);
  const service=serviceBySlug(d.dataset.group);
  d.dataset.timing??=$('.keytext small',d).textContent;
  const choice=speed?speedOptions([service.slug],null)[speed]:null;
  rows.forEach(row=>{
   row.hidden=!matches(row.dataset.keywords);
   const item=rateIndex.get(row.dataset.rate);
   const term=$('dt',row);
   $('.speed-price',term)?.remove();
   if(row.hidden||!item)return;
   const label=item.name.split(' · ')[0];
   if(q.length&&!suggestions.has(label))suggestions.set(label,row.dataset.rate);
   if(choice){
    const extra=document.createElement('small');
    extra.className='speed-price';
    extra.textContent=choice.allowed?choice.name+' '+speedOptions([service.slug],null,item)[speed].cost+(item.unit?'/'+item.unit:''):'48 hours as standard';
    term.append(extra);
   }
  });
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
  if(!d.hidden&&rush&&!q.length&&!(speed?choice.allowed:service.times.length))d.hidden=true;
  if(rush&&!q.length&&choice?.allowed) $('.keytext small',d).textContent=choice.name+' · '+choice.time;
  else if(d.dataset.timing)$('.keytext small',d).textContent=d.dataset.timing;
  const sample=$('.price-sample',d);
  sample.textContent=choice?.allowed&&choice.cost?(service.slug==='homecare'?'Curtains from ':choice.starting?'From ':'')+choice.cost+(service.unit?'/'+service.unit:''):service.label;
  if(!d.hidden){
   count++;
   if(choice?choice.allowed:service.times.length)eligible++;
   else if(!service.times.length)standardOnly++;
  }
  sample.hidden=q.length>0;
  d.open=!!q.length&&!d.hidden;
  if(!q.length)d.setAttribute('name','price');
 });
 panel.hidden=!rush||!count;
 if(rush&&count){
  const charges=speed===1?'Express · 48 hours · 50% extra':speed===2?'Priority · 24 hours · 2× standard rate':'Express or Priority';
  $('b',panel).textContent=eligible?charges:standardOnly===count?'Standard return only':'48 hours is the standard return time';
  $('p',panel).textContent=eligible?'Call to confirm the price and return time.':standardOnly===count?'We’ll assess your item and confirm the price.':'Call for 24-hour Priority at twice the standard price.';
 }
 const nothing=$('.nothing');
 nothing.hidden=!!count;
 clearTimeout(noMatchTimer);
 if(count)$('a',nothing).href=C.whatsapp+'?text='+encodeURIComponent(question('pricesandservices'));
 if(!count){
  $('a',nothing).href=C.whatsapp+'?text='+encodeURIComponent('Hi Calidry! Could you check the price for “'+raw.slice(0,100)+'”?');
  // Count unanswered searches without collecting what the visitor typed.
  noMatchTimer=setTimeout(()=>track('price_search_no_match',{page}),1000);
 }
 $('#matchCount').textContent=(q.length||rush)&&count?count+' matching service'+(count===1?'':'s')+(rush&&speed&&eligible&&q.length?' · Standard rates on the right':''):'';
 if(q.length&&suggestions.size>1){
  priceIdeas([...suggestions].slice(0,4).map(([label,key])=>({label,key})));
 }else if(raw){
  priceIdeas([]);
 }else priceIdeas(['Shirts','Sarees','Sneakers','Curtains'].map(label=>({label})),true);
 updateChat();
}
if($('#rateSearch')){
 $('#rateSearch').maxLength=100;
 filterRates();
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
 if('searchPrice' in d){
  $('#rateSearch').value=d.searchPrice;
  filterRates();
  if(!e.detail)$('#rateSearch').focus({preventScroll:true});
  return;
 }
 if('jumpRate' in d){
  const row=$('.price-set .rate-row[data-rate="'+d.jumpRate+'"]');
  row.closest('details').open=true;
  $('button',row).focus({preventScroll:true});
  row.scrollIntoView({block:'center'});
  return;
 }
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
  else startBook(d.book,d.rateKey);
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
