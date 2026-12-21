const fs=require('node:fs');
const {services:S,faqs,locations,contact:C,reviews,googleSnapshot,blogSlug,blogTitle,undergarmentPolicy}=require('./data.json');
const content=require('./content.json');
const photoAlt=require('./image-alt.json');
const icons=fs.readFileSync('src/icons.svg','utf8').replace('</defs>',`<symbol id="plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></symbol>
<symbol id="search" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></symbol>
<symbol id="back" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
<symbol id="phone" viewBox="0 0 24 24"><path d="m3 4 4-2 3 6-2 2c1 3 3 5 6 6l2-2 6 3-2 4C11 22 2 13 3 4z"/></symbol>
<symbol id="tick" viewBox="0 0 24 24"><path d="m4 12 5 5 11-11"/></symbol>
<symbol id="minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/></symbol></defs>`);
const icon=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const logo=`<a href="/" class="logo" aria-label="Calidry home"><img src="/media/calidry-logo.svg" width="144" height="59" alt="Calidry"></a>`;
const badge=`<img class="symbol" src="/media/favicon.png" width="40" height="40" alt="">`;
const wa=`<a class="chat" href="${C.whatsapp}" target="_blank" rel="noopener"><svg class="waMotion" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M3.6 17.3A10 10 0 1 1 7 20.6L2 22Z" fill="#119553" stroke="#fff" stroke-width="1.85" paint-order="stroke"/><g clip-path="url(#calidryWaClip)" stroke="none"><path class="waFlow" fill="#25d366" d="M-2 13 Q4 8 10 13 T22 13 T34 13 T46 13 T58 13 V50 H-2 Z"/></g><path d="M7.35 6.6c-.76.9-1.2 1.87-.9 3.3.52 2.58 3.84 6.24 7.22 7.22 1.97.57 3.24.08 3.98-1.05.25-.55.35-1.2.27-1.48-.11-.29-2.34-1.37-2.73-1.43-.51-.13-.68.18-1.5 1.17-.2.24-.53.18-.94-.02-1.65-.81-2.55-1.64-3.41-3.03-.18-.31-.25-.57-.06-.8.42-.44.99-1.02.91-1.45-.16-.56-.93-2.34-1.14-2.6-.26-.34-1.39-.28-1.7.17Z" fill="white" stroke="none"/></svg>WhatsApp</a>`;
const phone=`<a class="textlink" href="tel:+917301818183">${icon('phone')}${C.phone}</a>`;
const priceLink='/pricesandservices/',howLink='/howwework/',bookingLink='/scheduleourservices/';
const book=(opt='',title='Book a pickup')=>`<button type="button" class="btn gold" data-book="${opt}">${title}</button>`;
const eyebrow=t=>`<p class="eyebrow">${t}</p>`;
const img=(name,alt,cls='',eager=false)=>`<img src="/media/${name}.webp" alt="${alt}" ${eager?'fetchpriority="high"':'loading="lazy"'} class="${cls}">`;
const external=(href,t)=>`<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
const ask=(t='Ask on WhatsApp',q='')=>external(C.whatsapp+(q?'?text='+encodeURIComponent(q):''),icon('wa')+t);
const address='41/1487A1, Civil Line Road<br>Padivattom, Kochi 682024';
const intro = (tag,title,copy='')=>`<div class="intro">${eyebrow(tag)}<h1>${title}</h1>${copy?`<p class="lead">${copy}</p>`:''}</div>`;
const search=(id,hint)=>`<label class="search">${icon('search')}<input type="search" id="${id}" placeholder="${hint}" aria-label="${hint}" autocomplete="off"></label>`;
const faq=(q,a)=>`<details><summary>${q}${icon('plus')}</summary><div class="answer">${a}</div></details>`;
const displayItem=item=>({'Saree Pattu':'Pattu saree','Pyjama Pant':'Pyjama pants','Table Cloth':'Tablecloth','Dhotis':'Dhoti','Vest':'Formal vest'}[item]||item);
const rupees=value=>'₹'+value.toLocaleString('en-IN');
const guides=['Everyday clothes, washed and folded','Sarees, suits and delicate garments','Already clean and ready to iron','Sneakers, sandals and formal shoes','Washed, pressed and ready to wear','Bed linen, curtains and soft toys','Marks that need specialist treatment','Everyday bags, leather and luggage','Holes, snags and frayed edges'];
const entries=[];
for(const [i,s] of S.entries()){
 s.tip=guides[i];
 s.times=['stainremoval','darning'].includes(s.slug)?[]:s.turnaround==='48 hours'?[24]:[48,24];
 s.picks=[];
 const add=(item,group,rate,unit='',descr=item)=>{
   let key=entries.length;entries.push({key,service:i,item,group,rate,unit,descr});
   s.picks.push(key);
 };
 s.groups.forEach(g=>g.rows.forEach(([item,...rates])=>rates.forEach((cell,j)=>{
  const [rate,unit]=cell.split(' / ');
  const label=g.columns?`${g.columns[j]} ${item.toLowerCase()}`:i===5?`${displayItem(item)} · ${g.title}`:displayItem(item);
  add(item,g.title,Number(rate),unit||(i===3?'pair':''),label);
 })));
 if(!s.picks.length)add(s.name,'Individual assessment',null);
 const priced=s.picks.map(k=>entries[k]).filter(e=>e.rate!==null);
 const minimum=priced.reduce((a,b)=>!a||b.rate<a.rate?b:a,null);
 s.main=minimum?.key??s.picks[0];
 s.from=priced.length>1;
 s.example=minimum?(i===5?'Curtains ':'')+(s.from?'from ':'')+rupees(minimum.rate)+(minimum.unit?'/'+minimum.unit:''):'By assessment';
 s.example=s.example[0].toUpperCase()+s.example.slice(1);
}
const needs=[
  ['Everyday laundry','T-shirts, towels and daily wear',[0,4]],
  ['Ironing','Clean clothes with creases',[2]],
  ['Delicate clothes','Sarees, silks and suits',[1]],
  ['Shoes & bags','Sneakers, leather and luggage',[3,7]],
  ['Bedding & curtains','Sheets, blankets and home textiles',[5]],
  ['Stains & repairs','Spills, snags and small tears',[6,8]]
];
const descriptions=[
'We wash, dry and neatly fold everyday clothes. No need to sort them first.',
'We check the care label, clean each piece and return it pressed and packed.',
'Send us your clean clothes. We’ll steam out the creases and bring them back ready to wear.',
'We clean each pair by hand, with care for the material, shape and finish.',
'Send shirts, trousers and kurtas for a wash and a steam press. We’ll fold or hang them for you.',
'Fresh sheets, curtains and blankets, cleaned to suit their fabric.',
'Show us the stain and tell us what caused it. We’ll check the fabric and quote for treatment.',
'From canvas totes to leather bags, we choose a cleaning method that suits the material.',
'We assess small holes and frayed fabric, then quote for a repair.'
];
const priceLabels=S.map(s=>s.example);
const descriptionsShort=['Wash, dry and fold by weight','Care for silks and tailored pieces','Press clean clothes','Clean a pair by hand','Wash and iron individual pieces','Clean bedding and curtains','Treat a mark or spill','Clean bags and luggage','Mend holes and snags'];
// One source for the directory, the home picker and every pickup request.
locations.sort((a,b)=>a.localeCompare(b,'en-IN'));
const directory=`<div class="selector">
 <label class="search" hidden>${icon('search')}<input type="search" data-asearch aria-label="Search your locality" placeholder="Search pickup areas" maxlength="60" autocomplete="off"></label>
 <div class="area-list">${locations.map(a=>`<a data-book-area="${a}" href="${bookingLink}?area=${encodeURIComponent(a)}">${a}</a>`).join('')}</div>
 <div class="new-place" hidden><p>This area isn’t listed. Ask us to check your address.</p><a class="textlink" href="${C.whatsapp}?text=Hi" target="_blank" rel="noopener">Check on WhatsApp</a></div>
 </div>`;
// Booking cards use the same rates and return times as the public price list.
const compact=S.map(({slug,name,tip,turnaround,times,picks,main,from,example:label})=>{
 const {rate,unit,descr}=entries[main];
 const rates=picks.map(k=>entries[k]).filter(e=>e.rate!==null)
  .map(e=>({key:String(e.key),name:e.descr,group:e.group,unit:e.unit,rate:e.rate}));
 const example=rate===null?'After inspection':slug==='washandfold'?'Price per kg':
  slug==='homecare'?'Curtains · per sq ft':slug==='shoecare'?descr+' · per pair':descr+' · per item';
 const range=turnaround==='48 hours'?[2]:turnaround.split(',')[0].match(/\d+/g).map(Number);
 return {slug,name,tip,turnaround,times,label,from,example,rate,unit,rates,days:[range[0],range.at(-1)]};
});
fs.writeFileSync('dist/catalog.js',`const catalog=${JSON.stringify({services:compact,locations,contact:C,photoAlt:Object.fromEntries(Object.entries(photoAlt).filter(([key])=>/^(service|process)-/.test(key)))})};\n`);
const footer=`<footer><div class="wrap footgrid"><div>${logo}<p>We do laundry, you do life!</p></div><div><strong>Visit Calidry</strong>${external(C.maps,address)}${phone}<a href="mailto:${C.email}">${C.email}</a></div>
<div><strong>Explore</strong><a href="/aboutus/">About us</a><a href="/serviceareas/">Pickup areas</a><a href="/contact/">Contact us</a><a href="/blog/">Blog</a></div>
<div><strong>Help</strong><a href="/help/">Questions</a><a href="/reviews/">Reviews</a><a href="${howLink}">How it works</a><a href="${priceLink}">Prices &amp; services</a></div><a class="btn gold" data-book="" href="${bookingLink}">Book a pickup</a></div>
<div class="wrap copyright"><span>© Calidry, Kochi</span><a href="/privacypolicy/">Privacy</a><a href="/termsandconditions/">Terms</a>${external(C.instagram,'Instagram')}</div></footer>`;
const menu=`<template id="navTemplate"><nav class="menulist" aria-label="Menu"><a href="${howLink}">How it works</a><a href="/serviceareas/">Pickup areas</a><a href="/blog/">Blog</a><a href="/contact/">Contact us</a></nav></template>`;
const dock=`<nav class="dock" aria-label="Quick links"><a href="/" data-tab="home">${icon('homeicon')}Home</a><a href="/services/" data-tab="services">${icon('grid')}Services</a><button class="central" data-book><span>${badge}</span>Book</button><a href="${priceLink}" data-tab="pricesandservices">${icon('tag')}Pricing</a>${wa}</nav>`;
let paths=[];
function page(slug,title,description,html,art='calidry-brand-sign'){
 const base=`https://www.calidry.care/${slug}`,dir=slug?'dist/'+slug:'dist';
 const service=S.find(s=>s.slug===slug);
 const tab=service?'services':slug||'home';
 const structured={'@context':'https://schema.org','@type':service?'Service':slug==='aboutus'?'AboutPage':slug.startsWith('post/')?'Article':'WebPage',name:title,url:base,description};
 if(service)Object.assign(structured,{provider:{'@type':'DryCleaningOrLaundry',name:'Calidry',telephone:C.phone},areaServed:'Kochi',serviceType:service.name});
 const a=(url,t)=>`<a href="${url}"${url==='/'+slug+'/'?' aria-current="page"':''}>${t}</a>`;
 const bar=`<header id="bar"><div class="navwrap">${logo}<button class="local" data-area>${icon('pin')}<span data-loc>Kochi</span></button>
 <nav class="desktop" aria-label="Main">${a('/services/','Services')}${a(priceLink,'Pricing')}${a('/blog/','Blog')}${a(howLink,'How it works')}${slug?'':a('#reviews','Reviews')}${wa}${book()}</nav>
 <div class="mininav"><button data-menu aria-label="Menu">${icon('lines')}</button></div></div></header>`;
 const htmlFile=`<!doctype html><html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${slug?'#ffffff':'#480f1b'}"><title>${title}</title>
<meta name="description" content="${description.replaceAll('"','&quot;')}"><meta name="robots" content="noindex,nofollow">
<link rel="canonical" href="${base}"><meta property="og:title" content="${title}"><meta property="og:type" content="website"><meta property="og:image" content="https://www.calidry.care/media/${art}.webp">
<link rel="icon" href="/media/favicon.png" sizes="512x512"><link rel="icon" href="/media/icon-48.png" sizes="48x48"><link rel="apple-touch-icon" href="/media/apple-touch-icon.png"><link rel="preload" as="font" href="/media/round4.woff" type="font/woff" crossorigin><link rel="preload" as="font" href="/media/round7.woff" type="font/woff" crossorigin>
${slug?'':'<link rel="preload" as="font" href="/media/round6.woff" type="font/woff" crossorigin><script src="/visits.js"></script>'}<link rel="stylesheet" href="/home.css"><link rel="stylesheet" href="/request.css">${slug?'':'<link rel="stylesheet" href="/opening.css">'}
<script type="application/ld+json">${JSON.stringify(structured)}</script>
<script src="/catalog.js" defer></script><script src="/refs.js" defer></script><script src="/app.js" defer></script><script src="/washer.js" defer></script></head>
<body data-page="${slug||'home'}" data-tab="${tab}" class="${slug?'inner':'front'}"><a class="skip" href="#main">Skip to content</a>${icons}${service?bar.replace('data-book=""','data-book="'+slug+'"'):bar}
<main id="main">${html}</main>${footer}${service?dock.replace('data-book>','data-book="'+slug+'">'):dock}${menu}
<dialog id="sheet" aria-labelledby="sheetTitle"><div class="sheet-head"><h2 id="sheetTitle"></h2><button data-close aria-label="Close">${icon('cross')}</button></div><div id="sheetBody"></div></dialog>
</body></html>`;
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/index.html',htmlFile);paths.push(slug);
}
const hero=`<section id="home" aria-label="Doorstep laundry in Kochi">
<div class="cinema" aria-hidden="true"><video id="cloth" muted loop playsinline disablepictureinpicture disableremoteplayback preload="none" tabindex="-1"></video><noscript><picture><source media="(max-aspect-ratio:1/1)" srcset="/media/bordeaux-tall.webp"><img src="/media/bordeaux-wide.webp" alt=""></picture></noscript></div>
<div class="wrap heroPage"><div class="heroIntro">
<h1>Laundry for <br>those who hate<br><strong id="phrase">ironing shirts.</strong></h1>
<svg class="flourish" aria-hidden="true" viewBox="0 0 180 12"><path d="M0 9C50 -9 124 16 180 0C133 23 56 0 0 9Z"/></svg>
<p>Doorstep laundry &amp; dry cleaning in Kochi.</p>
<div class="heroControls"><button class="choose" data-area>${icon('pin')}<span data-area-label>Choose your pickup area</span>${icon('chev')}</button>
<button class="btn gold" data-book>Book a pickup</button></div>
<p class="limits">Free pickup &amp; delivery within 10 km of Padivattom</p>
<a class="trust" href="${C.maps}" target="_blank" rel="noopener">${icon('google')}<span title="Google Maps, ${googleSnapshot.label}">${googleSnapshot.rating} <span aria-hidden="true" class="trust-star">★</span> · ${googleSnapshot.count} Google reviews</span></a>
</div></div><script>showOpening()</script></section>`;
const tile=s=>`<article class="tile"><a href="/${s.slug}/"><div class="tile-photo">${img('card-service-'+s.slug,photoAlt['service-'+s.slug])}</div><h3>${s.name}</h3><div class="tileprice"><b>${s.example}</b><span>${s.turnaround.split(',')[0]}</span></div></a></article>`;
const shortlist=`<section class="wrap pad" id="services"><div class="section-title"><div>${eyebrow('Services & pricing')}<h2>What’s in your bag?</h2></div><a href="/services/" class="textlink">All 9 services</a></div>
<div class="tileGrid">${S.slice(0,4).map(tile).join('')}</div>
<div class="quicklinks"><a class="mobile-all textlink" href="/services/">All 9 services</a><a class="textlink" href="${priceLink}#estimate">Estimate your bill</a><button class="textlink" data-book="unsure">Help me choose</button></div></section>`;
const flow=`<section class="explain" id="process"><div class="wrap pad dual"><div>${eyebrow('How it works')}<h2>We do laundry,<br>you do life!</h2>
<div class="steps">${faq('Schedule a pickup',`Choose a service, your locality and a date. Send the request on WhatsApp. We’ll confirm a time to collect from your door. <button class="textlink" data-book>Book a pickup</button>`)}${faq('We collect and clean','We check the care labels, sort by colour and fabric, and look for stains. Tell us about any delicate trims or marks before pickup.')}${faq('Fresh laundry comes home','We return your items packed, folded or on hangers. Pay by cash or UPI on delivery. <a class="textlink" href="/pricesandservices/">Check return times</a>')}</div>
<a class="textlink" href="/howwework/">See our process</a></div>
<div class="shirt"><svg viewBox="0 0 650 486" aria-hidden="true"><path d="M30 333C85 354 150 307 114 260C80 216 44 267 85 287C163 327 219 140 329 230C456 338 520 380 581 321C655 249 582 171 546 189C505 210 535 249 592 212C638 182 587 106 706 97"/></svg>${img('floating-shirt','Freshly pressed white cotton shirt')}<i>${icon('homeicon')}</i><i>${icon('hanger')}</i></div></div></section>`;
const {shop,proof,pageTop}=require('./reviews.cjs')({icon,external,C,eyebrow,intro,book});
const help=`<section class="pale"><div class="wrap pad dual faq"><div>${eyebrow('Pickup & delivery')}<h2>Before we come by.</h2>${ask('Ask us on WhatsApp')}</div><div>
${faq('Is pickup free in my area?',`Pickup and delivery are free within 10 km of our Padivattom store. We’ll confirm your exact address. <button class="textlink" data-area>Check your area</button>`)}
${faq('Can I get my clothes back tomorrow?',`Priority Wash &amp; Fold costs ${rupees(entries[S[0].main].rate*2)}/kg for a 24-hour return after pickup. Call to confirm availability and price before booking. ${phone}`)}
${faq('When do I pay?','Pay by cash or UPI when we deliver.')}
<a href="/help/" class="textlink">All questions</a></div></div></section>`;
page('','Laundry, Dry Cleaning & Shoe Care in Kochi | Calidry','Compare laundry, dry cleaning and shoe cleaning prices in Kochi. Book free pickup and delivery within 10 km of Calidry in Padivattom.',hero+shortlist+flow+proof+help);


const areaBar=`<section class="areaBar"><div class="wrap"><div>${eyebrow('Doorstep collection')}<h2>Do we collect in your area?</h2><p>Free pickup and delivery within 10 km of Padivattom.</p></div><button class="btn navy" data-area>${icon('pin')}Check my area</button></div></section>`;
const highlights=`<div class="actions">${book()}</div>`;
const artIntro=(tag,title,copy,buttons,src,alt)=>`<section class="wrap pad dual split-head"><div>${intro(tag,title,copy)}${buttons}</div>${img(src,alt,'feature',true)}</section>`;
const order=[0,4,2,1,3,5,7,6,8];
const timing=s=>s.turnaround.split(',')[0];
const days=s=>`<span class="timing">${icon('clock')} ${timing(s)}</span>`;
const thumb=s=>img('thumb-service-'+s.slug,'','thumbnail');
const noteBlock=(s,i)=>s.note?`<p class="fine care-note">${i===6?'Results depend on the fabric and the stain. Complete removal isn’t guaranteed. Treatment is at your risk and is chargeable regardless of the result.':s.note}</p>`:'';
const needsList=needs.map(([name,desc,which])=>`<details class="foldout need" name="need" data-image="${S[which[0]].slug}"><summary>${thumb(S[which[0]])}<span class="keytext">${name}<small>${desc}</small></span>${icon('chev')}</summary>
<div class="solutions">${which.map(i=>`<section><div class="solution"><a href="/${S[i].slug}/">${S[i].name}</a><span>${priceLabels[i]}</span></div><p>${descriptionsShort[i]} · ${timing(S[i])}</p><div class="inline-links">${book(S[i].slug)}<a class="textlink" href="/${S[i].slug}/">Details &amp; ${S[i].groups.length?'prices':'care'}</a></div></section>`).join('')}</div></details>`).join('');
page('services','Laundry and garment care services | Calidry Kochi','Choose what you need cleaned. See the right service, price and return time for your items.',
`<section class="wrap pad guide-layout"><div class="sticky-intro">${intro('Services','What needs a little care?','Choose an item to find the right service.')}${img('service-washandfold',photoAlt['service-washandfold'],'focus-photo',true)}</div><div class="choice-list">${needsList}<div class="unresolved"><p>Still unsure?</p><button class="textlink" data-book="unsure">Help me choose</button></div></div></section>`);
function prices(s,i){
 return s.groups.map(g=>`<div class="price-group">${s.groups.length>1?`<h4>${g.title}</h4>`:''}<dl>${s.picks.filter(k=>entries[k].group===g.title).map(k=>{
 const e=entries[k];
 const name=i===5?displayItem(e.item):e.descr;
 const extra=[
   name!==e.item?e.item:'',
   i===0?'laundry per kilo kg':i===2?'iron ironing':i===5?'home textiles':i===7?'cleaning':'',
   e.item==='Sneakers'?'white canvas mesh sports running gym':'',
   e.item==='Gown'?'bridal wedding dress':'',
   /Polish/.test(e.item)?'polishing':''
 ].filter(Boolean).join(' ');
 return `<div class="rate-row" data-rate="${k}" data-keywords="${s.name} ${g.title} ${name} ${extra}"><dt>${name}</dt><dd>${rupees(e.rate)}${e.unit?' / '+e.unit:''}<button type="button" class="bookRate" data-book="${s.slug}" data-rate-key="${k}" aria-label="Book ${s.name} · ${e.descr}">Book</button></dd></div>`;
 }).join('')}</dl></div>`).join('')+noteBlock(s,i);
}
const quote=(s)=>ask('Send a photo',`Hello Calidry! I’d like a quote for ${s.name}. I’ll attach a photo.`);
const none=`<div class="nothing" hidden><h3>We couldn’t find a match.</h3><p>Try another name or ask our team.</p>${ask('Ask on WhatsApp','Hi Calidry! Could you help me check a price?')}</div>`;
const rateSection=(i)=>{
 const s=S[i];
 return `<details class="foldout price-set" name="price" data-group="${s.slug}" id="${s.slug}"><summary>${thumb(s)}<span class="keytext">${s.name}<small>${timing(s)}</small></span><span class="price-sample">${priceLabels[i]}</span>${icon('chev')}</summary><div class="ratebody">
 ${prices(s,i)}${s.slug==='shoecare'?'<p class="fine">For sports shoes or delicate materials, send a photo to confirm the right care and price.</p>':''}<div class="inline-links">${book(s.slug)}${s.groups.length?`<a class="textlink" href="/${s.slug}/">${s.slug==='shoecare'?'Shoe cleaning & pickup':'Service details'}</a>`:quote(s)}</div></div></details>`
};
const rush=faqs.find(q=>q.q==='Do you offer express service?').a;
page('pricesandservices','Laundry Prices & Services in Kochi | Calidry','Compare Kochi laundry prices by kg, dry cleaning per garment and shoe laundry per pair. Estimate your total and check return times before pickup.',
`<section class="wrap pad guide-layout pricing-layout"><div class="sticky-intro">${intro('Pricing','What’s in your bag?','Search by item or choose a service.')}${search('rateSearch','Search shirts, sarees, sneakers…')}<div id="priceIdeas" role="group" aria-label="Popular searches"></div><p id="matchCount" role="status"></p></div>
<div class="choice-list"><div id="rushInfo" hidden><b>Need it sooner?</b><p>${rush}</p><div class="inline-links"><a class="btn gold" href="tel:+917301818183">Call Calidry</a><a class="textlink" href="/care/express-laundry-service-kochi/">View speed options</a></div></div>${order.map(rateSection).join('')}${none}<div class="unresolved"><p>Need it sooner?</p>${phone}</div></div></section>
<section class="mint"><div class="wrap dual pad faq"><div><h2>No need to weigh it.</h2><p class="lead">We’ll check the items at collection and confirm the price. Pay by cash or UPI on delivery.</p></div><div>
${faq('How much is pickup?','Pickup and delivery are free within 10 km of Padivattom. We’ll confirm the distance for your address.')}
${faq('How much do Express and Priority cost?',rush+' '+phone)}
${faq('Can I send different items together?','Yes. Clothes, shoes and bags can all go in one pickup request. We’ll check which care each item needs.')}</div></div></section>`);
const answers=[
 ['Do I need to know the weight?','No. We’ll weigh your laundry at pickup. For a 5–10 kg Wash & Fold load, your items are handled separately.'],
 ['Can I send a silk saree?', 'Yes. Point out delicate trims or embroidery at pickup so we can check the care label and choose a suitable treatment.'],
 ['Do you wash the clothes too?','Steam Press is for clean clothes. If they also need washing, choose <a href="/washandpress/">Wash & Press</a>.'],
 ['How do you dry the shoes?','We air-dry your shoes in the shade to protect their shape and finish.'],
 ['Can I choose how my clothes come back?','Yes. Ask for your clothes folded or on hangers when arranging pickup.'],
 ['Do I have to measure my curtains?', 'You can request a pickup first. We’ll check the dimensions and confirm the price per square foot for the cleaning method.'],
 ['What should I tell you about the stain?', 'Tell us what made the mark and which treatments you’ve tried. A photo on WhatsApp helps us assess it.'],
 ['How much will my bag cost?', 'The price depends on size and material. Send a photo on WhatsApp if you’re unsure which price applies.'],
 ['Will the repair be visible?', 'The result depends on the weave, fabric and extent of the damage. Some repairs remain visible.']
];
const serviceTitles={
 washandfold:`Wash & Fold Laundry in Kochi at ₹${entries[S[0].main].rate}/kg`,
 washandpress:'Wash and Iron Service in Kochi',
 steampress:'Steam Ironing & Pressing in Kochi',
 drycleaning:'Dry Cleaning in Kochi for Sarees, Suits & Gowns',
 homecare:'Curtain, Blanket & Bed Linen Cleaning in Kochi',
 bagcare:'Bag & Luggage Cleaning in Kochi',
 darning:'Darning & Clothing Repairs in Kochi',
 shoecare:'Shoe Laundry & Cleaning in Kochi, Ernakulam'
};
const shoe=S.find(s=>s.slug==='shoecare');
const shoePrice=name=>entries.find(e=>e.service===S.indexOf(shoe)&&e.item===name).rate;
const shoeQuestions=[
 ['Can you pick up just one pair?',`Send us your locality and a pickup pin. We’ll confirm collection for your address. You can also send shoes with your regular laundry. ${ask('Ask about one pair','Hi Calidry, can you collect just one pair of shoes? I’ll share my location. Please confirm any minimum and the return date.')}`],
 ['Where do you collect shoes in Ernakulam?',`Pickup and delivery are free within 10 km of our Padivattom store in Kochi. Check the handover notes for <a href="/serviceareas/#edappally">Edappally</a>, <a href="/serviceareas/#kakkanad">Kakkanad</a> and <a href="/serviceareas/">other areas</a>. We confirm the exact address before pickup.`],
 ['Do you clean sports shoes and suede?',`For running shoes, sports shoes or suede panels, send a photo of the pair and a close-up of the material. We’ll confirm which treatment and price apply. See our <a href="/care/sneaker-cleaning-kochi/">sneaker cleaning guide</a> for white and mixed-material pairs.`],
 ['Does shoe washing include repairs?', 'We clean shoes by hand. Sole repairs, recolouring and restoration are outside the cleaning price. Tell us about peeling or loose soles before collection.'],
 ['<span lang="ml">കൊച്ചിയിൽ ഷൂ ലോൺഡ്രിക്ക് എത്രയാണ് നിരക്ക്?</span>',`<span lang="ml">ഒരു ജോഡി സ്നീക്കർ വൃത്തിയാക്കാൻ ₹${shoePrice('Sneakers')}. സാധാരണയായി 4–5 ദിവസം വേണം. പാടിവട്ടത്തെ ഞങ്ങളുടെ കടയിൽ നിന്ന് 10 കി.മീ. പരിധിയിൽ പിക്കപ്പും ഡെലിവറിയും സൗജന്യമാണ്.</span>`]
].map(pair=>faq(...pair)).join('');
const shoeEnquiry=`<div class="shoe-enquiry"><p>Unsure about a stain or a delicate finish? Show us the pair and the mark in daylight.</p>${ask('Send a photo on WhatsApp','Hello Calidry, I’d like a shoe cleaning assessment. I’ll attach a photo of the pair and a close-up of the mark. Can you confirm the price and return time?')}</div>`;
for(const [i,s] of S.entries()){
 const isShoe=s===shoe;
 const express=s.times.map(h=>h===48?'Express (48 hours, 50% extra)':'Priority (24 hours, twice the standard price)').join(' or ');
 const deadline=['washandpress','homecare'].includes(s.slug)?' Standard takes about 2–3 days.':'';
 const hasRate=s.groups.length>0;
 const showPrice=hasRate?(s.picks.length===1?prices(s,i):s.groups.map(g=>{
 const table=prices({...s,groups:[g],note:''},i);
 return s.groups.length===1?table:`<details class="price-category"><summary>${g.title}${icon('chev')}</summary>${table}</details>`
 }).join('')+noteBlock(s,i)):noteBlock(s,i);
 const more=hasRate&&s.picks.length>1?'<a href="#options" class="textlink">See prices</a>':!hasRate?quote(s):'';
 const actions=hasRate?book(s.slug)+more:quote(s).replace('<a ','<a class="btn gold" ').replace('Send a photo','Ask for a photo quote')+'<button class="textlink" data-book="'+s.slug+'">Book a pickup</button>';
 const serviceFact=s.slug==='washandfold'?'A 3 kg bag costs '+rupees(entries[s.main].rate*3)+'. We confirm the weight at pickup.':s.slug==='drycleaning'?'A shirt costs '+rupees(entries.find(e=>e.service===i&&e.item==='Shirt').rate)+' and a Pattu saree costs '+rupees(entries.find(e=>e.service===i&&e.item==='Saree Pattu').rate)+'.':isShoe?'':'Free pickup and delivery within 10 km of Padivattom.';
 const buttons=`<div class="quickfacts"><b>${s.example}</b>${days(s)}</div><div class="inline-links main-actions">${actions}</div>${serviceFact?'<p class="serviceFact">'+serviceFact+'</p>':''}`;
 const careInfo=`<div class="care">${s.steps.map(t=>`<p>${icon('tick')}${t}</p>`).join('')}</div>`;
 const priced=`<div><h2>${isShoe?'Shoe cleaning prices':hasRate?'Prices':'How we quote'}</h2>${showPrice}${!hasRate?`<div class="inline-links">${quote(s)}</div>`:''}</div>`;
 const about=`<div><h2>What’s included</h2>${careInfo}</div>`;
 const questions=`<div>${isShoe?shoeQuestions:''}${faq(...answers[i])}${express?faq('Can I get it back sooner?',`For eligible items, request ${express}.${deadline} Call to confirm availability and price before booking. ${phone}`):faq('Can I get it back sooner?','We offer Standard only for this service. We’ll check your item before confirming a price and return date.')}${faq('When do I pay?','Pay by cash or UPI when we deliver. No advance payment is needed.')}</div>`;
 const relevant=reviews.find(r=>r.service===s.slug);
 const endorsement=relevant?`<blockquote>“${relevant.text}”<cite>${external(relevant.url,relevant.name+' · Google')}</cite></blockquote>`:'';
 const title=(serviceTitles[s.slug]||s.name+' in Kochi')+' | Calidry';
 const meta=isShoe?`Hand cleaning for sneakers (₹${shoePrice('Sneakers')} a pair), formal shoes, sandals and boots in Kochi. Allow ${s.turnaround}. Free pickup and delivery within 10 km of Padivattom.`:`${s.tip} in Padivattom, Kochi. ${s.example}. Standard return in ${s.turnaround}.`;
 page(s.slug,title,meta,
 artIntro('<a href="/services/">Services</a> / Kochi',isShoe?'Shoe laundry in Kochi':s.name,
 isShoe?'We hand-clean each pair to suit the material. Pickup and delivery are free within 10 km of our Padivattom store.':descriptions[i],
 buttons,'service-'+s.slug,photoAlt['service-'+s.slug])
 +`<section id="options" class="mint"><div class="wrap pad dual specifics">${priced}${about}</div></section>
 <section class="wrap pad dual faq care-faq"><div><h2>Before pickup</h2>${isShoe?shoeEnquiry:''}${endorsement}</div>${questions}</section>`, 'service-'+s.slug);
}
const journey=[['collect','Collection','We confirm a pickup time and meet you at your home or office. Check your pockets and keep special-care items separate.'],['check','Inspection','We check care labels, seams and stains. Tell us about delicate embroidery, tricky marks or special requests.'],['clean','Cleaning','Fabric, colour and condition guide the treatment. We sort lights and darks and choose a suitable wash or specialist treatment.'],['return','Delivery','We fold or hang your items, pack them and bring them back at the agreed time. Pay by cash or UPI.']];
const walk=`<section class="wrap pad dual journey"><div>${eyebrow('Inside Calidry')}<h2>From pickup<br>to delivery.</h2>${journey.map(([id,t,p],i)=>`<details name="stage"${i?'':' open'} data-stage="${id}"><summary>${t}${icon('plus')}</summary><div class="answer">${p}</div></details>`).join('')}</div>${img('process-collect',photoAlt['process-collect'],'feature',true)}</section>`;
page('howwework','How laundry pickup works in Kochi | Calidry','See how our Padivattom team handles collection, cleaning, packing and delivery.',
 artIntro('How it works','We do laundry,<br>you do life!','Choose a service, return speed, area and pickup date. Call first for Express or Priority, then request pickup on WhatsApp.',highlights,'pickup-folded-shirt',photoAlt['pickup-folded-shirt'])+`<div class="mint">${walk}</div>`+help);
page('aboutus','About our Padivattom laundry | Calidry','Two cousins started Calidry in Kochi in 2021. Meet the laundry service behind your doorstep pickup.',
 artIntro('About Calidry','Two cousins.<br>One local laundry.','In 2021, two cousins in Kochi started Calidry to take one weekly chore off their neighbours’ hands. Today our Padivattom team handles everything from everyday cottons to silk sarees, shoes and repairs.',`<div class="actions"><a class="btn navy" href="/contact/">Visit our store</a><a href="/services/" class="textlink">Our services</a></div>`,'care-closeup',photoAlt['care-closeup'])+`<div class="mint">${walk}</div>`+proof);
page('reviews','Customer reviews | Calidry Kochi','See ten selected five-star Google Maps reviews and customer photos from Calidry in Padivattom, Kochi.',pageTop+areaBar);
faqs.find(q=>q.q==='When will my items come back?').a+=' See <a href="/pricesandservices/">prices and times</a> for each service.';
faqs.push({q:'How much is shoe laundry in Kochi?',a:`Sneakers cost ₹${shoePrice('Sneakers')} per pair. See <a href="/shoecare/#options">shoe laundry prices</a> for sandals, formal shoes and high boots. Standard turnaround is ${shoe.turnaround}.`});
page('help','Laundry pickup & care help | Calidry Kochi','Get answers about our services, turnaround, prices, care instructions and payments.',`<section class="wrap pad dual helpdesk"><div>${intro('Help centre','How can we help?','Ask the team in Padivattom or open a question below.')}<div class="actions">${wa}${phone}</div></div><div>${faqs.concat([{q:'Can I send undergarments?',a:undergarmentPolicy},{q:'What if I don’t know the weight?',a:'You can request a pickup without weighing anything. We’ll confirm the weight with you.'}]).map(({q,a})=>faq(q,a)).join('')}</div></section>`);
page('serviceareas','Pickup areas in Kochi | Calidry','Check laundry and shoe pickup in Edappally, Kakkanad, Kaloor and nearby areas. Free pickup and delivery within 10 km of our Padivattom store in Kochi.',`<section class="wrap pad dual areas"><div>${intro('Pickup areas','Choose your pickup area','Select a locality to start your request. Pickup and delivery are free within 10 km of our Padivattom store. We’ll confirm your exact address on WhatsApp.')}${shop}</div><div id="inlineArea">${directory}<a class="textlink" href="/shoecare/">Shoe laundry prices and pickup</a></div></section>`);
page('contact','Contact Calidry | Padivattom, Kochi','Call, visit or message Calidry for laundry pickup in Kochi.',`<section class="wrap pad dual contact"><div>${intro('Contact us','Let’s talk laundry.')}<p class="lead">${address}</p><div class="contacts">${external(C.maps,icon('pin')+'Get directions')}${phone}${ask()}<a href="mailto:${C.email}">${C.email}</a>${external(C.instagram,'Instagram')}</div>${book()}</div>${shop}</section>`);
page('scheduleourservices','Request a laundry pickup in Kochi | Calidry','Request a pickup on WhatsApp with your service, locality and date. No upfront payment.',
 `<section class="wrap pad dual booking"><div>${intro('Doorstep collection','Book a pickup','Choose a service, return speed, pickup area and date. We’ll confirm your pickup time on WhatsApp.')}${img('pickup-laundry-bag',photoAlt['pickup-laundry-bag'],'feature')}</div><div id="inlineBook"><p class="lead">Send your service, locality and preferred date on WhatsApp.</p><form action="${C.whatsapp}" method="get" target="_blank" rel="noopener noreferrer"><input type="hidden" name="text" value="${new URL(C.pickupWhatsapp).searchParams.get('text').replaceAll('&','&amp;').replaceAll('"','&quot;')}"><label class="pickup-consent"><input type="checkbox" id="pickupTerms" required checked autocomplete="off"><span>I agree to the <a href="/termsandconditions" target="_blank" rel="noopener noreferrer">Terms and Conditions</a>.</span></label><button type="submit" class="btn gold">Request a pickup on WhatsApp</button></form></div></section>`);
for(const [slug,title,key] of [['termsandconditions','Terms & Conditions','terms'],['privacypolicy','Privacy Policy','privacy']]){
 page(slug,title+' | Calidry',title+' for Calidry, Padivattom, Kochi.',`<article class="wrap pad prose">${intro('Calidry',title)}${content[key]}</article>`);
}
// Mirror Vercel's permanent redirects on hosts that only serve static files.
for(const {source,destination} of require('../vercel.json').redirects){
 const dir='dist'+source;
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'/index.html',`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Opening Calidry</title><link rel="canonical" href="https://www.calidry.care${destination}">
<script>location.replace("${destination}"+location.search+location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${destination}"></noscript>
</head><body><a href="${destination}">Continue to Calidry</a></body></html>`);
}
fs.writeFileSync('dist/404.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Calidry</title><link rel="stylesheet" href="/home.css"><main class="wrap pad">${logo}${intro('404','Page not found')}<div class="actions"><a class="btn navy" href="/">Home</a><a class="textlink" href="/pricesandservices/">Prices and services</a></div></main></html>`);
require('./care.cjs')({page,paths,book,S,C,blogSlug,blogTitle,entries});
console.log(`${paths.length} pages generated`);
