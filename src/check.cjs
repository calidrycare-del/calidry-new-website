const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join('dist',file),'utf8');
const catalog=JSON.parse(read('catalog.js').replace(/^const catalog=/,'').replace(/;\s*$/,''));
const {services:S}=catalog, data=require('./data.json');
const files=fs.readdirSync('dist',{recursive:true});
const pages=files.filter(p=>p.endsWith('.html'));
let checked=0,complete=0;
const checkPath=(uri,file)=>{
 if(/^(?:https?:|mailto:|tel:|data:)/i.test(uri))return;
 const target=new URL(uri,'https://preview.example/'+file);
 let to=target.pathname.slice(1);
 if(!to||to.endsWith('/'))to+='index.html';
 else if(!path.extname(to))to+='/index.html';
 assert(files.includes(to),file+': missing '+uri);
 if(target.hash&&target.hash!=='#')assert(read(to).includes(`id="${target.hash.slice(1)}"`),file+': missing anchor '+uri);
 checked++;
};
for(const file of pages){
 const page=read(file);
 assert(!/undefined|NaN|laptop-check|mobile-check/.test(page),file);
 if(page.includes('<body data-page=')){
  complete++;
  assert.equal((page.match(/<h1\b/g)||[]).length,1,file);
  assert.equal(page.includes('src="/visits.js"'),file==='index.html');
  for(const mark of ['class="dock"',(['care/express-laundry-service-kochi/index.html','blog/express-laundry-kochi/index.html'].includes(file)?'class="central expressCall"':'class="central" data-book'),'data-tab="pricesandservices"','id="sheet"','/media/calidry-logo.svg'])assert(page.includes(mark),file+' lacks '+mark);
  JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 }
 for(const match of page.matchAll(/(?:href|src)="([^"]+)"/g))checkPath(match[1],file);

assert(!/data-pick=|data-bag|add to bag|view bag|subtotal|checkout|cart icon|quantity selector|data-count|pickTotal|data-invoice|phone-qa|test-receiver|draft-qa/i.test(page),file);
 if(page.includes('<body data-page=')){
  const menu=page.split('<template id="navTemplate">')[1].split('</template>')[0];
  assert.equal((menu.match(/<a href/g)||[]).length,4);
 }
}
for(const [,uri] of read('home.css').matchAll(/url\(["']?([^)'"]+)["']?\)/g))checkPath(uri,'home.css');
for(const id of ['collect','check','clean','return'])checkPath('/media/process-'+id+'.webp','index.html');
const table=read('pricesandservices/index.html');

let priced=0,assessment=0;
for(const s of S){
 const file=`${s.slug}/index.html`,source=read(file);
 assert(source.includes(`class="central" data-book="${s.slug}"`),file);
 assert(read('services/index.html').includes(`href="/${s.slug}"`));
 assert(table.includes(`data-group="${s.slug}"`));
 const service=data.services.find(x=>x.slug===s.slug);
 const expected=service.groups.flatMap(g=>g.rows.flatMap(row=>row.slice(1).map(cell=>parseFloat(cell))));
 if(!expected.length)assessment++;
 priced+=expected.length;
 const getRows=html=>Array.from(html.matchAll(/data-rate="(\d+)".*?<dd>₹([\d.,]+)/g),m=>[m[1],Number(m[2].replace(/,/g,''))]);
 const actual=getRows(source);
 assert.deepEqual(actual.map(a=>a[1]),expected,s.slug);
 const whole=new Map(getRows(table));
 for(const [k,v] of actual)assert.equal(whole.get(k),v,`${file} rate ${k}`);
}
assert.equal(complete,64);assert.equal(priced,81);assert.equal(assessment,2);
const app=read('app.js');
const block=(a,b)=>{const begin=app.indexOf(a),end=app.indexOf(b,begin);assert(begin>=0&&end>begin);return app.slice(begin,end)};
assert(!/cart|data-pick=|subtotal|quantity|data-bag|draft-qa|test-receiver/i.test(app));
assert.equal(catalog.contact.whatsapp,'https://wa.me/917301818183');
const serviceFns=block('const serviceBySlug=','const areaKey=')+block('function pickedServices(','function kochiToday(');
const msg=new Function('S',serviceFns+block('function buildMessage','function clearDraft')+'return buildMessage')(S);
const sample=msg(['washandfold','shoecare'],'Kakkanad','2027-02-10');
assert.deepEqual(sample.split('\n').slice(1),['Services: Wash & Fold, Shoe Laundry','Locality: Kakkanad','Pickup date: 10 Feb 2027']);
const renderPickup=new Function('S','C','areas','area','esc','icon',serviceFns+block('function kochiToday(','function showForm(')+'return formHtml')(S,catalog.contact,catalog.locations,'Kaloor',s=>s,()=>'' );
const form=renderPickup('shoecare');
assert.equal((form.match(/<label>/g)||[]).length,3);
assert.equal((form.match(/ required>/g)||[]).length+(form.match(/ required /g)||[]).length,4);
assert(form.includes('id="pickupTerms" required checked')&&form.includes('href="/termsandconditions" target="_blank"'));
assert(form.includes('type="submit" class="btn gold">'));
assert(read('scheduleourservices/index.html').includes('id="pickupTerms" required checked'));
assert(form.indexOf('id="pickupTerms"')<form.indexOf('Continue to WhatsApp'));
assert(form.includes('id="pickupService"')&&form.includes('value="shoecare" selected')&&form.includes('value="Kaloor"'));
assert(form.includes('type="date" id="pickupDate" min="')&&form.includes('action="'+catalog.contact.whatsapp+'"'));
assert(renderPickup('washandfold,shoecare').includes('value="washandfold,shoecare" selected'));
assert(!/id="(?:customer|mobile|pickupTime|pickupAddress|remember)"|type="tel"|autocomplete="name"|<textarea/i.test(form));
assert(renderPickup('unsure').includes('value="" disabled selected'));
const search=new Function('q','item',block('function normalize(','const serviceBySlug=')+block('function priceQuery(','function currentRate')+';return priceMatches(searchRequest(q).q,item)');
const rows=Array.from(table.matchAll(/data-keywords="([^"]+)"/g),m=>m[1]);
for(const query of ['shirts','sarees','sneakers','wash and fold','sari','ironing','dry cleaning shirt','double bedsheet','curtains'])assert(rows.some(row=>search(query,row)),query);
for(const [query,count] of Object.entries({'dry cleaning for saree':2,'laundry by kg':1,'curtains per sq ft':2,'ഇസ്തിരി':16,'Priority dry cleaning for shirt':1,'Express wedding gown':2,'shrit':3,'pattu sari':1,'t-shirt':3,'ഷർട്ട്':3,'saree':5})){
 assert.equal(rows.filter(row=>search(query,row)).length,count,query);
}
assert(!search('sarees','Dry Cleaning Blouse Tops'));
const visits=read('visits.js').split('let look=getVisit();')[0];
const preview=new Function('localStorage','sessionStorage','performance','document','location','Date',visits+'return looks[getVisit()].name');
const store=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
const local=store();let now=50000;
for(const id of ['bordeaux','navy','olive','truffle','bordeaux']){
 const session=store();
 for(const [type,referrer] of [['navigate',''],['reload',''],['navigate','https://preview.example/services/']]){
  assert.equal(preview(local,session,{getEntriesByType:()=>[{type}]},{referrer},{origin:'https://preview.example'},{now:()=>now}),id);
  now+=10000;
 }
 for(const size of ['wide','tall'])for(const ext of ['webp','mp4'])checkPath('/media/'+id+'-'+size+'.'+ext,'index.html');
}

const campaignSession=store(), campaignLocal=store();
const campaign=(search,type,referrer='')=>preview(campaignLocal,campaignSession,{getEntriesByType:()=>[{type}]},{referrer},{origin:'https://preview.example',search},{now:()=>now+=20000});
assert.equal(campaign('?welcome=sunday-breeze','navigate'),'truffle');
assert.equal(campaign('?utm_source=google&welcome=sunday-breeze&gclid=sample','navigate'),'truffle');
assert.equal(campaign('','navigate','https://preview.example/pricesandservices/'),'truffle');
assert.equal(campaign('','navigate'),'bordeaux');
for(const file of ['opening.css','request.css'])for(const [,uri] of read(file).matchAll(/url\(["']?([^)'"]+)["']?\)/g))checkPath(uri,file);
const draft=msg(['shoecare'],'Edappally','2027-01-11');
assert.deepEqual(draft.split('\n').slice(1),['Service: Shoe Laundry','Locality: Edappally','Pickup date: 11 Jan 2027']);
for(const item of ['sari','silk saree','pillow case','sneaker'])assert(rows.some(row=>search(item,row)),item);
assert.equal(pages.filter(path=>read(path).includes('<video')).length,1);
const home=read('index.html'),movie=home.match(/<video[^>]+>/)[0];
assert(movie.includes('muted loop playsinline')&&!movie.includes('controls'));
assert(!/data-motion|Pause video|Start video|motion-toggle|data-look-switch/i.test(home));
assert(read('visits.js').includes('prefers-reduced-motion')&&read('visits.js').includes('saveData'));
assert(read('opening.css').includes('100svh'));
for (const query of ['dress', 'bag cleaning', 'laundry per kg', 'saree polishing'])assert(rows.some(row=>search(query,row)),query);
console.log({pages:complete,linksAndAssets:checked,services:S.length,priced,assessment,visits:'pass',sundayBreeze:'pass',requests:'pass',search:'pass'});

// Match the item-level price list, not just the service label.
const shoeSet=data.services.find(s=>s.slug==='shoecare');
const shoeRates=shoeSet.groups[0].rows;
const allPairs=shoeRates.map(r=>r[0]);
const findPairs=q=>rows.filter(row=>search(q,row)).map(row=>{
  const item=allPairs.find(pair=>row.includes(pair));
  assert(item,'Unexpected unrelated result for '+q+': '+row);
  return item;
});
const generic=['shoe laundry','shoes laundry','shoe laundry near me','shoe washing','shoe cleaning Kochi','shoe wash price','footwear cleaning','ഷൂ ലോൺഡ്രി','ഷൂ ലോണ്ട്രി','ഷൂ ക്ലീനിംഗ്','ഷൂ ക്ലീനിങ്','ഷൂ വാഷ്'];
for(const q of generic)assert.deepEqual(findPairs(q),allPairs,q);
const specific={
 Sneakers:['sneaker cleaning','sneakers washing','white sneakers','trainers','sports shoes','running shoe cleaning','സ്നീക്കർ','സ്നീക്കേഴ്സ്'],
 'Formal Shoes':['formal shoe laundry','formal shoes cleaning','dress shoes'],
 'High Boots':['boot washing','high boots'],
 Sandals:['sandals cleaning','sandal wash']
};
for(const [pair,phrases] of Object.entries(specific))for(const q of phrases)assert.deepEqual(findPairs(q),[pair],q);
const shoes=read('shoecare/index.html');
assert(shoes.includes('<h1>Shoe laundry in Kochi</h1>'));
assert(shoes.includes('lang="ml"')&&shoes.includes('Send a photo on WhatsApp'));
const graph=JSON.parse(shoes.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
const shoeNode=graph.find(n=>n['@type']==='Service');
assert.deepEqual(shoeNode.offers.map(o=>[o.name,o.price,o.priceCurrency]),shoeRates.map(([item,v])=>[item+' cleaning per pair',Number(v),'INR']));
for(const slug of ['care/sneaker-cleaning-kochi','blog/can-you-machine-wash-sneakers','post/'+data.blogSlug]){
 const html=read(slug+'/index.html');
 assert(html.includes('data-service-context="shoecare"')&&html.includes('href="/shoecare"'),slug);
}
for(const slug of ['','services/','pricesandservices/','serviceareas/','help/','blog/online-laundry-pickup-kochi/']){
 assert(read(slug+'index.html').includes('href="/shoecare'),slug);
}
const guide=require('./decisions.json').find(g=>g.slug==='sneaker-cleaning-kochi');
const price=Number(shoeRates.find(r=>r[0]==='Sneakers')[1]);
assert.deepEqual(guide.rates.map(row=>row[1]),['₹'+price,'₹'+2*price]);
console.log('Shoe laundry verified across '+(generic.length+Object.values(specific).flat().length)+' searches, four offers and three guides.');

const reviewPage=read('reviews/index.html');
assert.equal(data.reviews.length,10);
assert.equal(new Set(data.reviews.map(r=>r.url)).size,10);
assert.equal((home.match(/data-slide aria-label/g)||[]).length,10);
for(const r of data.reviews){
 assert.equal(r.stars,5);
 assert(r.url.startsWith('https://maps.app.goo.gl/'));
 for(const html of [home,reviewPage]){
  for(const field of [r.name,r.text,r.url,r.avatar,r.when,data.storefront.url,data.storefront.file])assert(html.replaceAll('&amp;','&').includes(field),field);
  for(const p of r.photos)assert(html.includes(p.file),p.file);
 }
}
// Verify the visible shop caption and the service and care photography.
const alt=require('./image-alt.json');
for(const [stem,label] of Object.entries(alt)){
 checkPath('/media/'+stem+'.webp','image-alt.json');
 assert(label&&label.trim(),stem);
}
for(const file of pages){
 const page=read(file);
 if(page.includes('class="shop shop-photo"')){
  assert(!page.includes(data.storefront.credit)&&!page.includes('Retouched'),file);
  assert(page.includes('Padivattom, Kochi</a></figcaption>'),file);
 }
 for(const [,stem,desc] of page.matchAll(/<img[^>]+src="\/media\/([^"]+)\.webp"[^>]* alt="([^"]*)"/g)){
  if(alt[stem])assert.equal(desc,alt[stem],file);
 }
}
for(const {slug} of S){
 const key='service-'+slug;
 assert.equal(catalog.photoAlt[key],alt[key]);
 assert(read(slug+'/index.html').includes('alt="'+alt[key]+'"'));
}
for(const {slug} of require('./decisions.json')){
 const page=read('care/'+slug+'/index.html');
 const cover=page.match(/<img[^>]+src="\/media\/(guide-[a-z-]+)\.webp"/)?.[1];
 assert(cover&&alt[cover]&&page.includes('alt="'+alt[cover]+'"'),slug);
 assert(page.includes('property="og:image" content="https://www.calidry.care/media/'+cover+'.webp"'),slug);
}
const slides=data.reviews.map((r,i)=>({hidden:i>0}));
const cycle=new Function('$$',block('const reviewSlides=','const swipe=')+'return showReview')(()=>slides);
for(let i=0;i<=10;i++){
 assert.equal(slides.filter(r=>!r.hidden).length,1);
 assert.equal(slides.findIndex(r=>!r.hidden),i%10);cycle(1);
}
cycle(-1);cycle(-1);assert.equal(slides.findIndex(r=>!r.hidden),9);
assert(!/Give your name|pickup form asks for your name|remember option|Choose services if you like/i.test(read('help/index.html')+read('privacypolicy/index.html')));
console.log('Ten review excerpts, original links, photos, carousel and three-field booking verified.');

// A locality is selected from the shop directory, never submitted as free text.
const eligible=[...data.locations].sort((a,b)=>a.localeCompare(b,'en-IN'));
assert.equal(eligible.length,new Set(eligible).size);
assert.deepEqual(catalog.locations,eligible);
const directory=read('serviceareas/index.html');
const areaLinks=Array.from(directory.matchAll(/data-book-area="([^"]+)" href="([^"]+)"/g),m=>[m[1],m[2]]);
assert.deepEqual(areaLinks.slice(0,eligible.length).map(a=>a[0]),eligible);
for(const [name,url] of areaLinks){
 assert(eligible.includes(name));
 assert.equal(url,'/scheduleourservices?area='+encodeURIComponent(name));
}
assert(!directory.includes('Edit this request in WhatsApp'));
assert(read('scheduleourservices/index.html').includes('Request a pickup on WhatsApp'));
assert(!app.includes('<datalist'));
const picker=new Function('areas','esc','area','chat','question','icon',block('const popular=','function rememberArea(')+'return areaSelector()')(eligible,v=>v,'',()=>'',()=>'',()=>'' );
assert.deepEqual(Array.from(picker.matchAll(/data-place="([^"]+)"/g),m=>m[1]).sort(),[...eligible].sort());
const lookup=new Function('areas',block('function normalize(','const serviceBySlug=')+block('const isKnown=','const linkedArea=')+'return isKnown')(eligible);
for(const invalid of ['Somewhere Else','',false,'<select>'])assert(!lookup(invalid));
for(const value of ['Edapally','Kakkanadu','Vytilla','M.G. Road'])assert(lookup(value));
const renderFor=new Function('S','C','areas','esc','icon',serviceFns+block('function kochiToday(','function showForm(')+'return formHtml')(S,catalog.contact,eligible,s=>s,()=>'' );
assert(renderFor('','').includes('disabled selected>Choose your locality'));
let nRequests=0;
for(const place of eligible)for(const service of S){
 const markup=renderFor(service.slug,place);
 const select=markup.match(/<select id="locality" required [^>]*>([\s\S]*?)<\/select>/)[1];
 assert.deepEqual(Array.from(select.matchAll(/<option value="([^"]+)"/g),m=>m[1]),eligible);
 assert.equal(select.match(/ selected/g).length,1);
 assert(select.includes('value="'+place+'" selected>'));
 assert.equal((markup.match(/ required\b/g)||[]).length,4);
 assert.deepEqual(msg([service.slug],place,'2027-02-10').split('\n').slice(1),['Service: '+service.name,'Locality: '+place,'Pickup date: 10 Feb 2027']);
 nRequests++;
}
console.log('Checked '+nRequests+' service/locality combinations, '+eligible.length+' areas and the directory links.');

// Exercise both consent states without a network or messaging handoff.
{
 const fields={'#pickupService':{value:'washandfold'},'#locality':{value:eligible[0]},
  '#pickupDate':{value:'2099-01-01',validity:{valid:true}},
  '#pickupTerms':{checked:false,closest:()=>({after(){}}),focus(){},scrollIntoView(){},setAttribute(){}},
  '.error':{hidden:true},'[data-handoff]':{hidden:true},a:{removeAttribute(){delete this.href}}};
 const draft={value:''},pickup={dataset:{},elements:{namedItem:()=>draft}};
 let testQuote=null;
 const mockWindow={};
 require('node:vm').runInNewContext(read('refs.js'),{
  window:mockWindow,document:{},location:{search:''},URLSearchParams,URL,
  crypto:require('node:crypto').webcrypto
 });
 const send=new Function('S','C','areas','$','window','started','quoteFor','specialty','setArea','set','areaKey','area','track','page',
  serviceFns+block('function kochiToday(','function formHtml(')+block('function itemFor(','function quoteFor(')+block('function buildMessage(','function priceQuery(')+'return sendToWhatsApp')
 (S,catalog.contact,eligible,key=>fields[key],mockWindow,()=>{},()=>testQuote,'',()=>{},()=>{},'area','',()=>{}, 'booking');
 let blocked=false;
 const event={target:pickup,preventDefault(){blocked=true}};
 send(event);
 assert(blocked&&!draft.value&&fields['.error'].textContent.includes('Terms and Conditions'));
 fields['#pickupTerms'].checked=true;
 blocked=false;
 send(event);
 assert(!blocked&&draft.value.includes('request a pickup')&&fields.a.href.startsWith(catalog.contact.whatsapp));
 const accepted=draft.value;
 assert.match(accepted,/\nRef: CD-[A-HJ-NP-Z2-9]{8}$/);
 assert.equal(new URL(fields.a.href).searchParams.get('text'),accepted);
 send(event);
 assert.equal(draft.value,accepted);
 fields['#pickupTerms'].checked=false;
 send(event);
 assert(blocked&&!draft.value&&fields['[data-handoff]'].hidden&&!fields.a.href);
 // Verify all speed combinations, phone confirmation, overrides and mixed estimates.
 const helpers=new Function('S',serviceFns+block('function kochiToday(','function formHtml(')+'return {speedOptions,returnDate}')(S);
 const expected={
  washandfold:[105,null,210],steampress:[22,null,44],shoecare:[350,525,700],
  drycleaning:[40,60,80],washandpress:[48,72,96],homecare:[4,6,8],
  bagcare:[350,525,700],stainremoval:[null,null,null],darning:[null,null,null]
 };
 for(const s of S){
  const choices=helpers.speedOptions([s.slug],null);
  assert.equal(s.rate,s.rates.length?Math.min(...s.rates.map(r=>r.rate)):null);
  assert.equal(choices[0].starting,s.rates.length>1);
  assert.equal(s.rates.length,data.services.find(x=>x.slug===s.slug).groups.flatMap(g=>g.rows).reduce((n,row)=>n+row.length-1,0));
  for(const item of s.rates){
   assert(table.includes('data-book="'+s.slug+'" data-rate-key="'+item.key+'"'));
   const options=helpers.speedOptions([s.slug],null,item);
   for(const [i,o] of options.entries()){
    assert(!o.starting);
    if(o.allowed)assert.equal(o.cost,'₹'+(item.rate*[1,1.5,2][i]).toLocaleString('en-IN'));
   }
  }
  assert.deepEqual(choices.map(o=>o.allowed?o.cost:null),expected[s.slug].map(n=>n?'₹'+n:null));
  assert.deepEqual(choices.map(o=>o.allowed),[true,!!expected[s.slug][1],!!expected[s.slug][2]]);
 }
 assert.match(helpers.returnDate('2026-12-31',[1,1]),/1 Jan,? 2027/);
 assert.match(helpers.returnDate('2028-02-28',[1,1]),/29 Feb/);
 assert.deepEqual(helpers.speedOptions(['washandfold','drycleaning'],{paise:30000}).map(o=>o.allowed?o.cost:null),['₹300',null,'₹600']);
 assert.deepEqual(helpers.speedOptions(['shoecare','drycleaning'],{paise:57000})[1].cost,'₹855');
 assert.deepEqual(helpers.speedOptions(['shoecare','darning'],null).map(o=>o.allowed),[true,false,false]);
 assert.equal(helpers.speedOptions(['washandfold','darning'],null)[0].time,'7–8 days');
 assert.equal((form.match(/class="tier"/g)||[]).length,3);
 assert(form.includes('href="tel:+917301818183"')&&form.includes('id="confirmed" autocomplete="off"'));
 fields['#pickupTerms'].checked=true;
 fields['#confirmed']={...fields['#pickupTerms'],checked:false};
 Object.assign(fields['#pickupService'],fields['#confirmed']);
 pickup.dataset.speed='1';
 blocked=false;send(event);
 assert(blocked&&!draft.value&&fields['.error'].textContent.includes('available'));
 pickup.dataset.speed='2';
 blocked=false;send(event);
 assert(blocked&&!draft.value&&fields['.error'].textContent.includes('Call'));
 fields['#confirmed'].checked=true;
 blocked=false;send(event);
 assert(!blocked&&draft.value.includes('Priority · 24 hours')&&draft.value.includes('₹210/kg')&&/Estimated return: .*2 Jan/.test(draft.value));
 assert.match(draft.value,/\nRef: CD-[A-HJ-NP-Z2-9]{8}$/);
 fields['#confirmed'].checked=false;
 blocked=false;send(event);
 assert(blocked&&!draft.value&&!fields.a.href);
 fields['#pickupService'].value='drycleaning';
 pickup.dataset.speed='1';
 fields['#confirmed'].checked=true;
 fields['#pickupItem']={value:''};
 blocked=false;send(event);
 assert(!blocked&&draft.value.includes('Starting rate: ₹60/item')&&!draft.value.includes('Shirt'));
 for(const [name,standard] of [['Shirt',90],['Saree',330],['Pattu saree',396],['Gown',900],['Lehenga',1020]]){
  const item=S.find(x=>x.slug==='drycleaning').rates.find(r=>r.name===name);
  assert.equal(item.rate,standard);
  fields['#pickupItem'].value=item.key;
  for(const [i,factor] of [1,1.5,2].entries()){
   pickup.dataset.speed=String(i);
   blocked=false;send(event);
   assert(!blocked&&draft.value.includes('Item: '+name)&&draft.value.includes('Rate: ₹'+(standard*factor).toLocaleString('en-IN')+'/item'));
   assert.equal(new URL(fields.a.href).searchParams.get('text'),draft.value);
  }
 }
 pickup.dataset.speed='1';
 testQuote={paise:9000,lines:['Shirt — ₹90']};
 blocked=false;send(event);
 assert(!blocked&&draft.value.includes('Express (+50%) — ₹45')&&draft.value.includes('Estimate: ₹135'));
 console.log('Return options, date boundaries, confirmations, fees and mixed estimates verified.');
 console.log('Pickup terms, draft references, repeat requests and withdrawal verified.');
}
