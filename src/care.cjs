
const fs=require('node:fs');
const articles=require('./journal.json'),decisions=require('./decisions.json'),places=require('./places.json');
const collection=require('./collection.cjs'), feature=require('./features.cjs'), archive=require('./photography.json');
const domain='https://www.calidry.care';
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const toLocal=s=>s.startsWith(domain)?s.slice(domain.length).replace(/\/?$/,'/'):s;
const anchor=(url,label)=>`<a href="${escape(toLocal(url))}">${escape(label)}</a>`;
const sections=rows=>rows.map(row=>`<section><h2>${escape(row.heading)}</h2>${row.paragraphs.map(p=>`<p>${escape(p)}</p>`).join('')}</section>`).join('');
const ld=data=>`<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;
const topics=[['costs','Prices & services',0,6],['city','Life in Kochi',6,11],['rainy-days','Monsoon care',11,16],['special','Silk & occasion wear',16,19],['shoes','Shoes & bags',19,21],['house','Home & family',-1,-1]];
const matches=[[4,9,5],[2,4,6],[6,7,10],[16,17,18],[3,5,10],[0,8,9],[2,8,10],[11,12,13],[0,6,7],[0,5,7],[3,4,6],[7,12,13],[11,13,14],[11,12,17],[12,15,16],[11,14,19],[17,18,14],[16,18,13],[3,16,17],[15,20,11],[19,15,13]];
const routes={drycleaning:[3,17,18],washandfold:[0,11,12],washandpress:[4,6,14],steampress:[4,9,10],homecare:[7,9,13],shoecare:[19,20,22],bagcare:[13,15,10],stainremoval:[15,14,16],darning:[16,17,1],pricesandservices:[0,3,9],howwework:[2,6,10],serviceareas:[6,7,8],help:[1,4,10],services:[4,0,1],'':[21,22,23]};
const specialLinks=[[0,6],[6],[6],[0,1,2],[2,6],[],[6],[3,4],[],[4],[6],[4],[],[0,2],[0],[5],[0],[0],[1],[5],[5]];
module.exports=({page,paths,book,S,C,blogSlug,blogTitle,entries})=>{
const production=process.env.CALIDRY_PRODUCTION==='1';
const posts=articles;
const postPath=i=>(i===20?'post/':'blog/')+posts[i].slug;
const guidePath=i=>'care/'+decisions[i].slug;
const toGuide=i=>anchor('/'+guidePath(i)+'/',decisions[i].title);
matches.push([23,11,7],[19,20,15],[2,6,0]);
matches.push(...collection.map(a=>a.links));
specialLinks.length=24;
specialLinks.push(...collection.map(a=>a.guides));
Object.assign(routes,{shoecare:[24,25,22],bagcare:[29,13,24],stainremoval:[30,32,15],homecare:[26,31,7],drycleaning:[27,32,17],washandpress:[28,6,4],'':[24,26,33]});
for(const [older,newer] of [[19,25],[22,24],[7,26],[18,27],[6,28],[13,29],[15,30],[9,31],[16,32],[21,33]])matches[older][2]=newer;
const group=i=>posts[i].topic?topics.find(t=>t[0]===posts[i].topic):i===22?topics[4]:i>=21?topics[1]:topics.find(([,,lo,hi])=>lo<=i&&i<hi);
const rows=ids=>`<ul class="cjlist">${ids.map(i=>`<li>${anchor('/'+postPath(i)+'/',posts[i].title)}</li>`).join('')}</ul>`;
const tableLinks=ids=>`<ul class="cjlist">${ids.map(i=>`<li>${toGuide(i)}</li>`).join('')}</ul>`;
const related=(ids,more=[])=>`<section class="wrap cjrelated"><div><p class="cjcap">Calidry blog</p><h2>From the Calidry Blog</h2><a class="textlink" href="/blog/">All articles</a></div><div>${rows(ids)}${more.length?tableLinks(more):''}</div></section>`;
const photoAlt=require('./image-alt.json');
const pic=(name,load='lazy',alt='')=>`<img loading="${load}" width="760" height="600" src="/media/${name}.webp" alt="${escape(alt)}">`;
const label=service=>service==='/shoecare'?'Shoe laundry prices':S.find(x=>'/'+x.slug===service)?.name||({'/pricesandservices':'Prices and services','/help':'Help centre','/howwework':'How pickup works'}[service]||'Services');
const photoUrl=C.whatsapp+'?text='+encodeURIComponent('Hi Calidry, could you check my sneakers before pickup? I’ll send a photo of the pair and the area that needs cleaning.');
const booking=(service,urgent=false)=>`<aside class="cjbook"><h2>${urgent?'Need it sooner?':'Arrange a pickup'}</h2><p>${urgent?'Call before booking to confirm availability, price and return time.':'Pickup and delivery are free within 10 km of Padivattom. We’ll check your exact address.'}</p>${urgent?'<a class="btn gold" href="tel:+917301818183">Call Calidry</a>':book(S.find(x=>'/'+x.slug===service)?.slug||'')}<div>${service==='/shoecare'?anchor(photoUrl,'Send a photo on WhatsApp')+'<br>':''}${anchor(service+'/',service==='/serviceareas'?'Check coverage':label(service))}${service==='/serviceareas'?'':' · <a href="/serviceareas/">Pickup areas</a>'}</div></aside>`;
const inr=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const rateFor=(slug,item,group,size)=>{
 const matches=entries.filter(e=>S[e.service].slug===slug&&e.item===item&&(!group||e.group===group));
 const index=size?S.find(s=>s.slug===slug).groups.find(g=>g.title===group).columns.indexOf(size):0;
 const value=matches[index]?.rate;
 if(!Number.isFinite(value))throw Error('Missing rate for '+slug+' / '+item);
 return value;
};
const sneakers=rateFor('shoecare','Sneakers'),washFold=rateFor('washandfold','Wash & Fold');
const dryPrice=item=>inr(rateFor('drycleaning',item));
const blanket=rateFor('homecare','Blanket'),duvet=rateFor('homecare','Duvet');
const prices=[
 `Saree ${dryPrice('Saree')} · Pattu saree ${dryPrice('Saree Pattu')}`,
 `Gown ${dryPrice('Gown')} · Lehenga ${dryPrice('Lehenga')}`,
 `Two-piece suit ${dryPrice('Suit · 2 pieces')}`,
 `Wash &amp; Press ${inr(rateFor('homecare','Curtain','Wash & Press'))}/sq ft · Dry cleaning ${inr(rateFor('homecare','Curtain','Dry cleaning'))}/sq ft`,
 blanket===duvet?`Blankets and duvets ${inr(blanket)}/kg`:`Blankets ${inr(blanket)}/kg · Duvets ${inr(duvet)}/kg`,
 `Sneakers ${inr(sneakers)} per pair`,
 `Priority Wash &amp; Fold · 24 hours · ${inr(2*washFold)}/kg`,
 `Small bag ${inr(rateFor('bagcare','Bag','Bags','Small'))} · Small leather bag ${inr(rateFor('bagcare','Leather Bag','Bags','Small'))}`
];
const hero=(tag,a,photo,i)=>{
 const item=S.find(s=>'/'+s.slug===a.service);
 const labels=['saree','wedding wear','suit','curtain','bedding','sneaker','express','bag'];
 const main=i===6?'<a class="btn gold" href="tel:+917301818183">Call to check availability</a>':book(item.slug,'Request '+labels[i]+' pickup');
 const extra=i===5?'<a class="textlink" href="'+photoUrl+'" target="_blank" rel="noopener">Send a photo</a>':'';
 const info=i===6?'Call to confirm the price and return time before booking.':item.turnaround+' · Free pickup within 10 km of Padivattom';
 return `<header class="wrap cjhero careTop"><div><p class="cjcap">${tag}</p><h1>${escape(a.title)}</h1>
 <div class="carePrice">${prices[i]}</div><div class="careTime">${info}</div><div class="careActions">${main}${extra}</div>
 </div>${pic(photo,'eager',photoAlt[photo])}</header>`;
};
const calc=`<section class="cjestimate" id="estimate"><div><p class="cjcap">Standard rates</p><h2>Estimate your laundry bill</h2><p>Choose a service and item, enter the quantity and select Add item. We’ll confirm the weight, care method and final price at pickup. You can check Express and Priority prices when you book. Items that need a quote are excluded.</p></div><div><form id="cjcalc"><label>Service and item<select id="cjitem">${S.map((s,i)=>s.groups.length?`<optgroup label="${escape(s.name)}">${entries.filter(e=>e.service===i&&e.rate).map(e=>`<option value="${e.key}" data-rate="${e.rate}" data-unit="${e.unit}" data-service="${s.slug}" data-name="${escape(s.name===e.descr?s.name:s.name+' · '+e.descr)}">${escape(s.name===e.descr?s.name:s.name+' · '+e.descr)} · ${inr(e.rate)}${e.unit?' / '+e.unit:''}</option>`).join('')}</optgroup>`:'').join('')}</select></label><div class="cjqty"><label><span id="cjunit">Weight in kg</span><input id="cjnum" type="number" value="1" min="0.01" step="0.01" max="99999" required></label><button class="btn gold" type="submit">Add item</button></div></form><ul id="cjlines"></ul><p class="cjtotal" aria-live="polite">Estimate <output id="cjsum">₹0</output></p><div class="cjcta">${book('')}</div><noscript>Use the price list above to add up your items.</noscript></div></section>`;
const {locations}=require('./data.json');
const esc=escape;
const photograph=(n,priority=false,card=false)=>{
 const f=archive[n],sizes=card?'(max-width: 740px) 92vw, (max-width: 1050px) 44vw, 390px':priority?'(max-width: 740px) 92vw, 600px':'(max-width: 740px) 92vw, 760px';
 const responsive=f.thumb?` srcset="/media/${f.thumb} 560w, /media/${f.file} ${f.width}w" sizes="${sizes}"`:'';
 return `<img src="/media/${f.file}"${responsive} width="${f.width}" height="${f.height}" alt="${esc(f.alt)}" loading="${priority?'eager':'lazy'}"${priority?' fetchpriority="high"':''} decoding="async">`;
};
const lensCredit=f=>anchor(f.source,f.credit)+' · '+anchor(f.terms,f.license)+' · Resized';
const cover=(i,n,full=false)=>full?`<figure>${photograph(n,true)}<figcaption><small>Photo by ${lensCredit(archive[n])}</small></figcaption></figure>`:photograph(n,false,true);
const figure=n=>{
 const f=archive[n];
 return `<figure class="storyPic" style="--ratio:${f.width}/${f.height};--frame:${Math.min(f.width,Math.round(560*f.width/f.height))}px;--mobile:${Math.min(f.width,Math.round(440*f.width/f.height))}px">${photograph(n)}<figcaption>${esc(f.caption||f.alt)}<small>Photo by ${lensCredit(f)}</small></figcaption></figure>`;
};
const mins=i=>{
 const a=posts[i],words=(a.blog?.replace(/<[^>]+>/g,' ')||a.sections.flatMap(x=>x.paragraphs).join(' '))+' '+a.qa.flat().join(' ');
 return Math.max(2,Math.ceil(words.trim().split(/\s+/).length/205));
};
const groupLabel=i=>group(i)[1];
const btn=(val,name)=>`<button type="button" data-filter="${val}" aria-pressed="${val==='all'}">${esc(name)}</button>`;
const local=()=>`<section class="towns" id="neighbourhoods"><h2>Find your pickup area</h2><p>Free pickup and return depend on the exact address being within 10 km of Padivattom. Select your locality for handover tips and a prefilled request.</p><div>${locations.map(n=>`<details><summary>${n}</summary><p>${esc(places.find(a=>a.name===n)?.tip||tips[n])}</p>${areaRequest(n)}</details>`).join('')}</div><p>Near Infopark or outside this list? ${anchor('/serviceareas/','Check your address with Calidry')}</p></section>`;
const tips={
Arakkakadavu:'If the house has no visible number, send the house name and a pin at the approach lane. Mention where a vehicle can stop.',
Bolgatty:'Share the property entrance and check the route with the team before arranging a return. For a short stay, mention your departure date.',
Elamakkara:'For a house off the main road, name the turning and gate. Keep separate households’ bags identified if sharing a compound.',
Kacherypady:'If your address is also written Kacheripady, select Kacherypady here. Send the building name and the side facing the pickup road.',
Mamangalam:'If two entrances serve your compound, tell the team which one admits visitors. Leave a contact for the return handover.',
'Marine Drive':'For a waterfront apartment, share the vehicle entrance and tower rather than a pin on the walkway. Confirm whether reception accepts deliveries.',
'MG Road':'Include the nearest cross street and whether the entrance is on MG Road or a side road. For offices, check reception closing times.',
Pachalam:'For a shared compound, add the block and house name. Agree on a sheltered handover point if rain is forecast.',
Padamugal:'If the address also mentions Kakkanad, use the locality at the collection entrance. Add the lane, building and visitor gate.',
Ravipuram:'For an office pickup, name the building and reception desk and agree a return day when someone can receive the clothes.',
Thammanam:'Include the lane name and a gate pin. For a hosted stay, arrange collection and return with the host first.',
Thevara:'For a hostel or college residence, confirm the approved meeting point and visiting hours. Label bags separately for different residents.',
Vaduthala:'Share the approach road and house name, especially for a collection inside a lane. Agree where to meet if access is limited.',
Vazhakkala:'The spelling Vazakkala may appear on your address. Choose Vazhakkala here and add the apartment block and gate pin in WhatsApp.'};
const card=i=>`<a class="storyCard" data-new="${!!posts[i].mode}" data-terms="${esc([posts[i].terms,posts[i].query,posts[i].seoTitle,i===23?locations.join(' '):i===22?'shoe cleaning shoe laundry trainers':i===21?'dhobi khana fort kochi veli ground':''].join(' '))}" data-kind="${group(i)[0]}" href="/${postPath(i)}/"><div>${cover(i,posts[i].gallery[0])}</div><div><small>${posts[i].mode?'New · ':''}${esc(groupLabel(i))} · ${mins(i)} min read</small><h3>${esc(posts[i].title)}</h3><p>${esc(posts[i].description)}</p></div></a>`;
const journal=`<div class="wrap stories"><header><p class="cjcap">Calidry · Kochi</p><h1>Laundry &amp; Fabric Care Blog</h1><p>From the city’s washing yards to the clothes on your balcony.</p></header>
<a class="storyLead" href="/${postPath(24)}/">${photograph(posts[24].gallery[0],true)}<div><small>Featured · Shoe care · ${mins(24)} min read</small><h2>${esc(posts[24].title)}</h2><p>${esc(posts[24].description)}</p><b>Read the story ↗</b></div></a>
<section class="explore"><h2>Explore the blog</h2><label>Search by topic or pickup area<input type="search" id="storySearch" placeholder="Try sneakers, kasavu or Kaloor"></label><div class="chips">${btn('all','All')+btn('latest','Latest 10')+topics.map(([id,name])=>btn(id,name)).join('')}</div><p id="totalPosts" role="status">${posts.length} articles</p><button type="button" id="clearPosts" hidden>Clear search and filters</button></section>
<div class="storiesGrid">${topics.map(([id,name])=>`<section id="${id}"><h2>${esc(name)}</h2><div>${[...posts.keys()].reverse().map(i=>group(i)[0]===id?card(i):'').join('')}</div></section>`).join('')}</div>
<details class="storyCredit"><summary>Cover photography</summary><p>These photographs illustrate the articles. They include locations and workshops outside Kochi. Each article credits the photographers whose work appears inside.</p><ul>${posts.map((p,i)=>{const f=archive[p.gallery[0]];return `<li data-cover="/${postPath(i)}">${esc(f.alt)} · ${lensCredit(f)}</li>`}).join("")}</ul></details>
<a class="textlink" href="/blog/kochi-laundry-pickup-areas/#neighbourhoods">Explore all 23 pickup areas</a></div>`;
page('blog','Laundry & Fabric Care Blog in Kochi | Calidry','Find laundry rates, pickup areas, local history and practical advice for Kochi’s monsoon, white sneakers, Kerala silk and everyday clothes.',journal,'service-steampress');
const estimate=i=>{
 const pair=[19,20,22].includes(i);
 if(!pair&&![0,5,8,9].includes(i))return '';
 const qty=pair?1:3,rate=pair?sneakers:washFold;
 return `<section class="quickQuote"><h2>${pair?'Estimate sneaker cleaning':'Estimate a Wash &amp; Fold load'}</h2><label>${pair?'Pairs of sneakers':'Dry weight in kg'}<input type="range" min="${pair?1:0.5}" max="${pair?6:12}" step="${pair?1:0.5}" value="${qty}" data-rate="${rate}" data-unit="${pair?'pair':'kg'}"></label><output aria-live="polite">${qty} ${pair?'pair':'kg'} × ${inr(rate)} = ${inr(rate*qty)}</output><small>Standard estimate before extras. Calidry confirms the final price at pickup.</small><a class="textlink" href="/pricesandservices/#estimate">Estimate a mixed order</a></section>`;
};

const metadata={};
posts.forEach((a,i)=>{
 const slug=postPath(i),[topic,name]=group(i),[h,...inline]=a.gallery;
 const [[q1,a1],[q2,a2]]=a.qa;
 const blocks=i===20?a.blog.split(/(?=<h2>)/).map((s,j)=>({name:s.match(/<h2>(.*?)<\/h2>/)?.[1]||'Start here',body:s.replace(/<h2>.*?<\/h2>/,'')})):a.sections.map(x=>({name:x.heading,body:x.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}));
 const refs=a.sources;
 const tools=`<section class="storySteps"><h2>${i===21||i===33?'Reading trail':'Your checklist'}</h2>${i===33?anchor(a.sources[0].url,'Open Vibha Satish’s photo essay ↗'):''}${a.check.map(s=>`<label><input type="checkbox">${esc(s)}</label>`).join('')}<output aria-live="polite">0 of 3 complete</output></section>`;
 const faq=`<section class="askStory" id="questions"><h2>Reader questions</h2>${[[q1,a1],[q2,a2]].map(([q,r])=>`<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</section>`;
 const toc=`<nav class="jump" aria-label="In this article"><b>In this article</b>${blocks.map((b,k)=>anchor('#part-'+k,b.name)+(a.mode&&k===0?anchor('#try',({pairs:'Estimate your footwear order',panels:'Measure your curtains',office:'Compare your monthly costs',bedding:'Calculate a bedding estimate',workers:'Explore four reports'})[a.mode]||'Try the quick guide'):'')).join('')}${anchor('#questions','Reader questions')}</nav>`;
 const content=blocks.map((b,k)=>`<section id="part-${k}"><h2>${esc(b.name)}</h2>${b.body}</section>${k===0?feature(a,esc):''}${a.positions.includes(k)?figure(inline[a.positions.indexOf(k)]):''}${k===0&&i===23?local():''}${k===1?tools:''}${k===0?estimate(i):''}`).join('');
 const body=`<header class="wrap cjhero readerHero"><div><p class="cjcap">${anchor('/blog/','Blog')} / ${anchor('/blog/#'+topic,name)}</p><h1>${esc(a.title)}</h1><p>${esc(a.description)}</p><small>Calidry · ${mins(i)} min read</small></div>${cover(i,h,true)}</header>
 <div class="wrap cjbody storyBody"><article>${toc}${content}${faq}<div class="cjrefs"><h2>Further reading</h2>${refs.map(s=>anchor(s.url,s.label)).join('')}</div></article>
 <div>${i===33?`<aside class="cjbook"><h2>Inside the washing yard</h2><p>The workers in this story run their businesses independently of Calidry. See their work in Vibha Satish’s photographs for the People’s Archive of Rural India.</p><div>${anchor(a.sources[0].url,'Read the photo essay ↗')}</div></aside>`:booking(a.service,i===10)}<nav class="readerLinks">${anchor('/pricesandservices/#estimate','Calculate your laundry bill')}${anchor('/blog/kochi-laundry-pickup-areas/#neighbourhoods','Find your pickup area')}${anchor('/blog/','Browse all articles')}</nav></div></div>`+related(matches[i],specialLinks[i]);
 page(slug,a.seoTitle,a.description,body,'process-collect');
 metadata[slug]={title:a.title,article:true,photo:'process-collect',context:a.service,lead:archive[h].file,section:name};
});
decisions.forEach((a,i)=>{
 const slug=guidePath(i),photo='guide-'+['saree','bridal','suit','curtains','duvet','sneakers','express','bags'][i];
 const body=hero('<a href="/services/">Services</a> / Kochi',a,photo,i)+`<div class="wrap cjbody"><article><p class="careSummary">${escape(a.description)}</p><h2>${i===6?'Express and Priority charges':'Standard prices'}</h2><dl class="cjprices">${a.rates.map(([name,cost])=>`<div><dt>${escape(name)}</dt><dd>${escape(cost)}</dd></div>`).join('')}</dl>${sections(a.sections)}<a class="textlink" href="/pricesandservices/${i===6?'':'#'+a.service.slice(1)}">View all prices</a></article><div>${booking(a.service,i===6)}</div></div>`+related([[32,16,3],[27,18,3],[3,4,10],[26,7,13],[31,9,7],[24,25,19],[10,2,6],[29,13,1]][i]);
 page(slug,a.title+' | Calidry',a.description,body,photo);
 metadata[slug]={title:a.title,service:true,photo,context:a.service};
});
function areaRequest(name){
 if(locations.includes(name)){
  return `<a class="textlink" data-book-area="${escape(name)}" href="/scheduleourservices?area=${encodeURIComponent(name)}">Book a pickup in ${escape(name)}</a>`;
 }
 return anchor(C.whatsapp+'?text='+encodeURIComponent('Hi Calidry! Can you check pickup availability near '+name+'?'),'Check coverage on WhatsApp');
}
const coverage=`<section class="wrap cjarea"><p class="cjcap">Kochi and Ernakulam</p><h2>Finding your pickup point</h2><p>Once you send your request, share your building or a nearby landmark in the WhatsApp chat. These local directions can help our team find you.</p>${places.map(a=>`<details id="${a.name.toLowerCase()}"><summary>${escape(a.name)}</summary><p>${escape(a.tip)}</p>${areaRequest(a.name)}</details>`).join('')}</section>`;



const store={'@type':'DryCleaningOrLaundry','@id':domain+'/#shop',name:'Calidry',url:domain+'/',telephone:C.phone,email:C.email,image:domain+'/media/calidry-padivattom-storefront.jpg',hasMap:C.maps,sameAs:[C.instagram],address:{'@type':'PostalAddress',streetAddress:'41/1487A1, Civil Line Road, Padivattom',addressLocality:'Kochi',addressRegion:'Kerala',postalCode:'682024',addressCountry:'IN'},areaServed:{'@type':'City',name:'Kochi'}};

// Keep the booking code and its catalogue in sync for returning visitors.
const versioned=['catalog.js','app.js','journal.js','pickup.css'];
const buildId=require('node:crypto').createHash('sha256');
for(const file of versioned)buildId.update(fs.readFileSync('dist/'+file));
const revision=buildId.digest('hex').slice(0,12);
const sitemap=[];
for(const slug of new Set(paths)){
 const file='dist/'+(slug?slug+'/':'')+'index.html',m=metadata[slug]||{},url=domain+'/'+slug;
 let html=fs.readFileSync(file,'utf8');
 const orig=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 const stem=m.photo||(S.find(x=>x.slug===slug)?'service-'+slug:'');
 const image=slug==='blog'?domain+'/media/'+archive[posts[24].gallery[0]].file:m.lead?domain+'/media/'+m.lead:stem?domain+'/media/'+stem+'.webp':store.image;
 const graph=[store];
 const type=m.article?'BlogPosting':m.service?'Service':slug==='blog'?'CollectionPage':orig['@type'];
 const node={'@type':type,'@id':url+'#page',name:m.title||orig.name,url,description:orig.description,image};
 if(type==='Service')Object.assign(node,{provider:{'@id':store['@id']},areaServed:'Kochi',serviceType:m.title||orig.serviceType});
 if(slug==='shoecare'){
  const idx=S.findIndex(s=>s.slug===slug);
  node.name='Shoe laundry in Kochi';
  node.serviceType='Shoe laundry and hand cleaning';
  node.offers=entries.filter(e=>e.service===idx&&e.rate).map(e=>({
   '@type':'Offer',name:e.item+' cleaning per pair',price:e.rate,priceCurrency:'INR',
   url:url+'#options',seller:{'@id':store['@id']}
  }));
 }
 if(m.article)Object.assign(node,{headline:m.title,articleSection:m.section,mainEntityOfPage:url,author:{'@id':store['@id']},publisher:{'@id':store['@id']},inLanguage:'en-IN'});
 if(slug==='blog')node.mainEntity={'@type':'ItemList',itemListElement:posts.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:domain+'/'+postPath(i)}))};
 if(slug){
  const crumbs=[['Home',domain+'/']];
  if(m.article)crumbs.push(['Blog',domain+'/blog']);
  if(type==='Service')crumbs.push(['Services',domain+'/services']);
  crumbs.push([node.name.split(' | ')[0],url]);
  graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
 }
 graph.push(node);
 html=html.replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>ld({'@context':'https://schema.org','@graph':graph}))
 .replace(/<meta property="og:image" content="[^"]+">/,`<meta property="og:image" content="${image}"><meta property="og:url" content="${url}"><meta property="og:description" content="${escape(node.description)}"><meta name="twitter:card" content="summary_large_image">`)
 .replace('property="og:type" content="website"',`property="og:type" content="${m.article?'article':'website'}"`)
 .replace('</head>',`<link rel="stylesheet" href="/journal.css"><link rel="stylesheet" href="/pickup.css">${slug==='blog'||m.article?'<script src="/reader.js" defer></script>':''}${slug==='pricesandservices'||slug==='serviceareas'?'<script src="/journal.js" defer></script>':''}</head>`);
 const context=S.find(s=>'/'+s.slug===m.context);
 if(context)html=html.replace(' data-tab=', ` data-service-context="${context.slug}" data-tab=`);
 if(process.env.CALIDRY_MEASUREMENT==='1'&&/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(process.env.CALIDRY_LOG_URL||'')&&process.env.CALIDRY_LOG_SECRET?.length>=32){
  html=html.replace('<script src="/refs.js"','<script data-match="on" src="/refs.js"');
  if(slug==='privacypolicy')html=html
    .replace('unless required to satisfy your request, such as providing the desired service.', 'unless needed to provide your requested service or with your permission for the measurement described below.')
    .replace('<h2>Security</h2>','<h2>Optional Google Ads measurement</h2><p>When you arrive from a Google ad, you can allow us to link the ad click with your request. You can book either way. If you allow it, the site uses a click identifier in this tab for up to 30 minutes. When you open a WhatsApp draft we may store that identifier, the time and a random request reference in a private Google Sheet via our website host. We remove old matches from the active table after 30 days. For confirmed pickups we may report the click identifier, reference, conversion name and confirmation time to Google Ads. We do not include your WhatsApp conversation, phone number or address in that report.</p><p>Use Ad measurement in the footer to change your choice for future requests in this tab. Contact us with your reference to ask about a previous request.</p><h2>Security</h2>');
 }
 if(['care/express-laundry-service-kochi','blog/express-laundry-kochi'].includes(slug)){
  const call='<a href="tel:+917301818183" class="btn gold">Call Calidry</a>';
  html=html.replace(book(),call)
   .replace(/<button class="central"[^>]*>.*?<\/button>/,'<a class="central expressCall" aria-label="Call Calidry about express service" href="tel:+917301818183"><span><svg aria-hidden="true"><use href="#phone"/></svg></span>Call</a>')
   .replace(/<a class="btn gold" data-book=""[^>]*>Book a pickup<\/a>/,call);
 }
 const additions=[];if(slug==='serviceareas')additions.push('<div class="wrap cjarea"><a class="textlink" href="/blog/kochi-laundry-pickup-areas/#neighbourhoods">Handover tips for all 23 pickup areas</a></div>');
 if(slug==='pricesandservices'){
  const skip='<a class="textlink" href="#estimate">Estimate your bill</a>';
  html=html.replace('<p class="sr-only" id="matchCount"', skip+'<p class="sr-only" id="matchCount"');
  html=html.replace('<section class="mint">','<div class="wrap">'+calc+'</div><section class="mint">');
  if(!html.includes('id="cjcalc"'))additions.push('<div class="wrap">'+calc+'</div>');
 }
 if(slug==='serviceareas')additions.push(coverage);
 if(slug===postPath(2))additions.push('<section class="wrap cjarea"><h2>Sending shoes with your clothes?</h2><p>List each pair separately from the laundry weight. Check <a href="/shoecare/">shoe laundry prices and return times</a> before arranging a shared pickup.</p></section>');
 if(slug==='services')additions.push('<section class="wrap cjarea"><h2>Specialist services</h2>'+tableLinks(decisions.map((_,i)=>i))+'</section>');
 if(slug===postPath(6))additions.push('<section class="wrap cjarea"><h2>Check a pickup location</h2><p><a href="/serviceareas/#kakkanad">Kakkanad handover</a> · <a href="/serviceareas/#infopark">Infopark handover</a></p></section>');
 if(routes[slug]){
  const selected=decisions.flatMap((d,i)=>d.service==='/'+slug||slug==='help'&&i===6?[i]:[]);
  additions.push(related(routes[slug],selected));
 }

 html=html.replace('</main>',()=>additions.join('')+'</main>');
 if(production)html=html.replace('noindex,nofollow','index,follow,max-image-preview:large');
 html=html.replace(/href="(\/[^"?#]*)\/([?#][^"]*)?"/g,'href="$1$2"');
 for(const asset of versioned)html=html.replaceAll('"/'+asset+'"','"/'+asset+'?v='+revision+'"');
 fs.writeFileSync(file,html);
 sitemap.push(`<url><loc>${url}</loc></url>`);
}
fs.writeFileSync('dist/robots.txt',production?'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n':'User-agent: *\nAllow: /\n');
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.join('\n')+'\n</urlset>\n');
};

