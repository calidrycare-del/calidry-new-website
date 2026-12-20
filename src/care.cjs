
const fs=require('node:fs');
const articles=require('./journal.json'),decisions=require('./decisions.json'),places=require('./places.json');
const domain='https://www.calidry.care';
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const toLocal=s=>s.startsWith(domain)?s.slice(domain.length).replace(/\/?$/,'/'):s;
const anchor=(url,label)=>`<a href="${escape(toLocal(url))}">${escape(label)}</a>`;
const sections=rows=>rows.map(row=>`<section><h2>${escape(row.heading)}</h2>${row.paragraphs.map(p=>`<p>${escape(p)}</p>`).join('')}</section>`).join('');
const ld=data=>`<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;
const imageNames=['pickup-folded-shirt','process-check','process-collect','service-drycleaning','service-washandpress','service-washandfold','service-steampress','service-homecare','process-return','process-clean','service-washandpress','service-washandfold','care-closeup','service-drycleaning','process-clean','service-stainremoval','care-closeup','process-check','service-drycleaning','service-shoecare'];
const topics=[['costs','Prices & services',0,6],['city','Life in Kochi',6,11],['rainy-days','Monsoon care',11,16],['special','Silk, occasion wear & shoes',16,21]];
const matches=[[4,9,5],[2,4,6],[6,7,10],[16,17,18],[3,5,10],[0,8,9],[2,8,10],[11,12,13],[0,6,7],[0,5,7],[3,4,6],[7,12,13],[11,13,14],[11,12,17],[12,15,16],[11,14,19],[17,18,14],[16,18,13],[3,16,17],[15,20,11],[19,15,13]];
const routes={drycleaning:[3,17,18],washandfold:[0,11,12],washandpress:[4,6,14],steampress:[4,9,10],homecare:[7,9,13],shoecare:[19,20,15],bagcare:[13,15,10],stainremoval:[15,14,16],darning:[16,17,1],pricesandservices:[0,3,9],howwework:[2,6,10],serviceareas:[6,7,8],help:[1,4,10],services:[4,0,1],'':[0,11,16]};
const specialLinks=[[0,6],[6],[6],[0,1,2],[2,6],[],[6],[3,4],[],[4],[6],[4],[],[0,2],[0],[5],[0],[0],[1],[5],[5]];
module.exports=({page,paths,book,S,C,blogSlug,blogTitle,entries})=>{
const production=process.env.CALIDRY_PRODUCTION==='1';
const posts=[...articles,{slug:blogSlug,title:blogTitle,description:'Cleaning, drying and storing your favourite pairs in Kerala’s climate.',service:'/shoecare',category:'Shoe care'}];
const postPath=i=>(i===20?'post/':'blog/')+posts[i].slug;
const guidePath=i=>'care/'+decisions[i].slug;
const toGuide=i=>anchor('/'+guidePath(i)+'/',decisions[i].title);
const group=i=>topics.find(([,,lo,hi])=>lo<=i&&i<hi);
const rows=ids=>`<ul class="cjlist">${ids.map(i=>`<li>${anchor('/'+postPath(i)+'/',posts[i].title)}</li>`).join('')}</ul>`;
const tableLinks=ids=>`<ul class="cjlist">${ids.map(i=>`<li>${toGuide(i)}</li>`).join('')}</ul>`;
const related=(ids,more=[])=>`<section class="wrap cjrelated"><div><p class="cjcap">Calidry care journal</p><h2>More from Kochi</h2><a class="textlink" href="/blog/">All care guides</a></div><div>${rows(ids)}${more.length?tableLinks(more):''}</div></section>`;
const pic=(name,load='lazy',alt='')=>`<img loading="${load}" width="760" height="600" src="/media/${name}.webp" alt="${escape(alt)}">`;
const label=service=>service==='/shoecare'?'Shoe laundry prices':S.find(x=>'/'+x.slug===service)?.name||({'/pricesandservices':'Prices and services','/help':'Help centre','/howwework':'How pickup works'}[service]||'Services');
const photoUrl=C.whatsapp+'?text='+encodeURIComponent('Hi Calidry, could you check my sneakers before pickup? I’ll send a photo of the pair and the area that needs cleaning.');
const booking=(service,urgent=false)=>`<aside class="cjbook"><h2>${urgent?'Need it sooner?':'Arrange a pickup'}</h2><p>${urgent?'Call before pickup to confirm which items qualify and when they can be returned.':'Pickup and delivery are free within 10 km of Padivattom. We’ll check your exact address.'}</p>${urgent?'<a class="btn gold" href="tel:+917301818183">Call Calidry</a>':book(S.find(x=>'/'+x.slug===service)?.slug||'')}<div>${service==='/shoecare'?anchor(photoUrl,'Send a photo on WhatsApp')+'<br>':''}${anchor(service+'/',label(service))} · <a href="/serviceareas/">Pickup areas</a></div></aside>`;
const hero=(tag,a,photo)=>`<header class="wrap cjhero"><div><p class="cjcap">${tag}</p><h1>${escape(a.title)}</h1><p>${escape(a.description)}</p></div>${pic(photo,'eager',photo==='service-shoecare'?'White trainer and a soft shoe brush':'')}</header>`;
const calc=`<section class="cjestimate" id="estimate"><div><p class="cjcap">Standard rates</p><h2>Estimate your laundry bill</h2><p>Add items by service. We’ll confirm the weight, care method and final price at pickup. Express fees and individually quoted work are excluded.</p><div class="cjcta">${book('unsure')}</div></div><div><form id="cjcalc"><label>Service and item<select id="cjitem">${S.map((s,i)=>s.groups.length?`<optgroup label="${escape(s.name)}">${entries.filter(e=>e.service===i&&e.rate).map(e=>`<option value="${e.key}" data-rate="${e.rate}" data-unit="${e.unit}" data-service="${s.slug}" data-name="${escape(s.name===e.descr?s.name:s.name+' · '+e.descr)}">${escape(s.name===e.descr?s.name:s.name+' · '+e.descr)} · ₹${e.rate}${e.unit?' / '+e.unit:''}</option>`).join('')}</optgroup>`:'').join('')}</select></label><div class="cjqty"><label><span id="cjunit">Weight in kg</span><input id="cjnum" type="number" value="1" min="0.01" step="0.01" max="99999" required></label><button class="btn gold" type="submit">Add item</button></div></form><ul id="cjlines"></ul><p class="cjtotal" aria-live="polite">Estimate <output id="cjsum">₹0</output></p><noscript>Use the price list below to add up your items.</noscript></div></section>`;
const topicsN=topics.map(([id,title])=>anchor('#'+id,title)).join('');
const journal=`<div class="wrap cjhub"><header><p class="cjcap">Calidry · Kochi</p><h1>Care journal</h1><nav aria-label="Journal topics">${topicsN}</nav></header>
<a class="cjfeature" href="/blog/${posts[0].slug}/">${pic(imageNames[0],'eager')}<div><p class="cjcap">Featured guide</p><h2>${posts[0].title}</h2><p>${posts[0].description}</p><span class="textlink">Read the guide</span></div></a>
${topics.map(([id,name,lo,hi])=>`<section id="${id}" class="cjgroup"><div><h2>${escape(name)}</h2>${pic(imageNames[lo===0?2:lo])}</div><div>${posts.slice(lo===0?1:lo,hi).map((post,j)=>`<a href="/${postPath((lo===0?1:lo)+j)}/"><h3>${escape(post.title)}</h3><p>${escape(post.description)}</p></a>`).join('')}</div></section>`).join('')}</div>`;
page('blog','Laundry & dry cleaning guides for Kochi | Calidry','Explore Kochi laundry prices, pickup advice, monsoon drying, Kerala handlooms, wedding outfits and shoe care from Calidry in Padivattom.',journal,imageNames[0]);
const metadata={};
articles.forEach((a,i)=>{
 const slug=postPath(i),[topic,name]=group(i),photo=imageNames[i];
 const links=[...a.sources].map(s=>anchor(s.url,s.label)).join('');
 const body=hero(`<a href="/blog/">Care journal</a> / <a href="/blog/#${topic}">${escape(name)}</a>`,a,photo)+`<div class="wrap cjbody"><article>${sections(a.sections.slice(0,1))}${[0,3,4,5,8,9].includes(i)?'<a class="textlink cjinline" href="/pricesandservices/#estimate">Calculate your laundry bill</a>':''}${sections(a.sections.slice(1))}<p class="cjcredit">Calidry · Padivattom, Kochi</p><div class="cjrefs"><h2>Further reading</h2>${links}</div></article><div>${booking(a.service,i===10)}</div></div>`+related(matches[i],specialLinks[i]);
 page(slug,a.title+' | Calidry',a.description,body,photo);
 metadata[slug]={title:a.title,article:true,photo,context:a.service};
});
decisions.forEach((a,i)=>{
 const slug=guidePath(i),photo=i===6?'process-return':'service-'+a.service.slice(1);
 const body=hero('<a href="/services/">Services</a> / Kochi',a,photo)+`<div class="wrap cjbody"><article><h2>${i===6?'Express charges':'Standard prices'}</h2><dl class="cjprices">${a.rates.map(([name,cost])=>`<div><dt>${escape(name)}</dt><dd>${escape(cost)}</dd></div>`).join('')}</dl>${sections(a.sections)}<a class="textlink" href="/pricesandservices/${i===6?'':'#estimate'}">View all prices</a></article><div>${booking(a.service,i===6)}</div></div>`+related([[16,17,3],[18,3,17],[3,4,10],[7,13,9],[9,7,11],[19,20,15],[10,2,6],[13,1,2]][i]);
 page(slug,a.title+' | Calidry',a.description,body,photo);
 metadata[slug]={title:a.title,service:true,photo,context:a.service};
});
const {locations}=require('./data.json');
function areaRequest(name){
 if(locations.includes(name)){
  return `<a class="textlink" data-book-area="${escape(name)}" href="/scheduleourservices?area=${encodeURIComponent(name)}">Book a pickup in ${escape(name)}</a>`;
 }
 return anchor(C.whatsapp+'?text='+encodeURIComponent('Hi Calidry! Can you check pickup availability near '+name+'?'),'Check coverage on WhatsApp');
}
const coverage=`<section class="wrap cjarea"><p class="cjcap">Kochi and Ernakulam</p><h2>Finding your pickup point</h2><p>Once you send your request, share your building or a nearby landmark in the WhatsApp chat. These local directions can help our team find you.</p>${places.map(a=>`<details id="${a.name.toLowerCase()}"><summary>${escape(a.name)}</summary><p>${escape(a.tip)}</p>${areaRequest(a.name)}</details>`).join('')}</section>`;



const store={'@type':'DryCleaningOrLaundry','@id':domain+'/#shop',name:'Calidry',url:domain+'/',telephone:C.phone,email:C.email,image:domain+'/media/calidry-padivattom-storefront.jpg',hasMap:C.maps,sameAs:[C.instagram],address:{'@type':'PostalAddress',streetAddress:'41/1487A1, Civil Line Road, Padivattom',addressLocality:'Kochi',addressRegion:'Kerala',postalCode:'682024',addressCountry:'IN'},areaServed:{'@type':'City',name:'Kochi'}};
metadata[postPath(20)]={title:blogTitle,article:true,photo:'blog-shoe-story',context:'/shoecare'};
const sitemap=[];
for(const slug of new Set(paths)){
 const file='dist/'+(slug?slug+'/':'')+'index.html',m=metadata[slug]||{},url=domain+'/'+slug;
 let html=fs.readFileSync(file,'utf8');
 const orig=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 const stem=m.photo||(slug==='blog'?imageNames[0]:S.find(x=>x.slug===slug)?'service-'+slug:'');
 const image=stem?domain+'/media/'+stem+'.webp':store.image;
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
 if(m.article)Object.assign(node,{headline:m.title,mainEntityOfPage:url,author:{'@id':store['@id']},publisher:{'@id':store['@id']},inLanguage:'en-IN'});
 if(slug==='blog')node.mainEntity={'@type':'ItemList',itemListElement:posts.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:domain+'/'+postPath(i)}))};
 if(slug){
  const crumbs=[['Home',domain+'/']];
  if(m.article)crumbs.push(['Care journal',domain+'/blog']);
  if(type==='Service')crumbs.push(['Services',domain+'/services']);
  crumbs.push([node.name.split(' | ')[0],url]);
  graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
 }
 graph.push(node);
 html=html.replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>ld({'@context':'https://schema.org','@graph':graph}))
 .replace(/<meta property="og:image" content="[^"]+">/,`<meta property="og:image" content="${image}"><meta property="og:url" content="${url}"><meta property="og:description" content="${escape(node.description)}"><meta name="twitter:card" content="summary_large_image">`)
 .replace('property="og:type" content="website"',`property="og:type" content="${m.article?'article':'website'}"`)
 .replace('</head>',`<link rel="stylesheet" href="/journal.css">${slug==='pricesandservices'||slug==='serviceareas'?'<script src="/journal.js" defer></script>':''}</head>`);
 const context=S.find(s=>'/'+s.slug===m.context);
 if(context)html=html.replace(' data-tab=', ` data-service-context="${context.slug}" data-tab=`);
 const additions=[];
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
 if(slug===postPath(20))additions.push(related(matches[20],[5]));
 html=html.replace('</main>',()=>additions.join('')+'</main>');
 if(production)html=html.replace('noindex,nofollow','index,follow,max-image-preview:large');
 html=html.replace(/href="(\/[^"?#]*)\/([?#][^"]*)?"/g,'href="$1$2"');
 fs.writeFileSync(file,html);
 sitemap.push(`<url><loc>${url}</loc></url>`);
}
fs.writeFileSync('dist/robots.txt',production?'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n':'User-agent: *\nAllow: /\n');
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.join('\n')+'\n</urlset>\n');
};

