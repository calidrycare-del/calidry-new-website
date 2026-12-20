
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('dist/'+f,'utf8');
const live=process.env.CALIDRY_PRODUCTION==='1',host='https://www.calidry.care';
const urls=Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
assert.equal(urls.length,64);
assert.equal(new Set(urls).size,urls.length);
const titles=new Set(),descriptions=new Set(),links={};
for(const url of urls){
 const path=new URL(url).pathname.slice(1);
 const html=read((path?path+'/':'')+'index.html');
 const title=html.match(/<title>(.+?)<\/title>/)[1];
 const desc=html.match(/<meta name="description" content="([^"]+)"/)[1];
 assert(!titles.has(title),title);titles.add(title);
 assert(!descriptions.has(desc),desc);descriptions.add(desc);
 assert(html.includes('rel="canonical" href="'+url+'"'),path);
 assert.equal(html.includes('noindex'),!live,path);
 assert(html.includes('property="og:url" content="'+url+'"'));
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
 assert(graph.some(g=>g['@type']==='DryCleaningOrLaundry'));
 const page=graph.at(-1);
 assert.equal(page.url,url);
 assert(fs.existsSync('dist/'+new URL(page.image).pathname));
 if(path.startsWith('blog/'))assert.equal(page['@type'],'BlogPosting');
 if(path.startsWith('care/'))assert.equal(page['@type'],'Service');
 links[url]=Array.from(html.matchAll(/<a [^>]*?href="(\/[^"#?]*)/g),m=>host+(m[1]==='/'?'/':m[1].replace(/\/$/,'')));
 for(const link of links[url])assert(urls.includes(link),path+' to '+link);
}
const seen=new Set([host+'/']);
for(const url of seen) for(const next of links[url])seen.add(next);
assert.equal(seen.size,urls.length);
assert(!read('robots.txt').includes('Disallow: /'));
assert.equal(read('robots.txt').includes('Sitemap: '+host+'/sitemap.xml'),live);
assert.equal((read('pricesandservices/index.html').match(/<option value="[^"]+" data-rate/g)||[]).length,81);
console.log('SEO passed for '+urls.length+' connected URLs, '+(live?'production':'preview'));


for(const {source,destination} of require('../vercel.json').redirects){
 assert(urls.includes(host+destination)&&!urls.includes(host+source),source);
 const alias=read(source.slice(1)+'/index.html');
 assert(alias.includes('location.search+location.hash')&&alias.includes('href="'+destination+'"')&&alias.includes('noindex'),source);
}

const posts=urls.filter(u=>/\/(blog|post)\//.test(u));
assert.equal(posts.length,34);
const index=read('blog/index.html');
assert.equal(index.split('class="storyCard"').length-1,34);
for(const u of posts){
 const path=new URL(u).pathname;
 assert(index.includes('href="'+path+'"'));
 const post=read(path.slice(1)+'/index.html');
 assert.equal(post.match(/class="storyPic"/g).length,2);
 assert(post.includes('class="jump"')&&post.includes('class="askStory"')&&post.includes('class="storySteps"'));
}
const directory=read('blog/kochi-laundry-pickup-areas/index.html');
for(const area of require('./data.json').locations)assert(directory.includes('href="/scheduleourservices?area='+encodeURIComponent(area)+'"'));
console.log('Verified 34 articles and 23 local pickup routes.');

const added=require('./collection.cjs');
assert.equal(added.length,10);
assert.equal(index.split('data-new="true"').length-1,added.length);
assert(index.includes('data-filter="latest"'));
const indexLd=JSON.parse(index.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'].at(-1);
assert.equal(indexLd.mainEntity.itemListElement.length,posts.length);
let calculators=0;
for(const a of added){
 const url=host+'/blog/'+a.slug;
 const post=read('blog/'+a.slug+'/index.html');
 assert(indexLd.mainEntity.itemListElement.some(item=>item.url===url&&item.name===a.title));
 assert.equal((post.match(/<h1[ >]/g)||[]).length,1);
 assert.equal((post.match(/type="checkbox"/g)||[]).length,3);
 assert(post.includes('id="try"')&&post.includes('href="#try"'));
 assert(a.sources.length>=3&&a.qa.length===2);
 for(const source of a.sources){
  const dest=source.url.replace(host,'').replace(/\/$/,'').replaceAll('&','&amp;');
  assert(post.includes('href="'+dest),source.url);
 }
 if(post.includes('data-estimator="')){
   calculators++;
   assert(post.includes('data-restore')&&post.includes('data-unit-price='));
 }else assert(post.includes('data-guide')&&post.includes('<details name="guide"'));
 for(const match of post.matchAll(/href="#([^"]+)"/g))assert(post.includes('id="'+match[1]+'"'),a.slug+' #'+match[1]);
}
assert.equal(calculators,4);
console.log('Verified the latest ten entries, four calculators, six guides and linked references.');


for(const f of Object.values(require('./photography.json'))){
 assert(index.includes('/media/'+f.file)&&index.includes(f.terms)&&index.includes(f.source));
 assert(fs.statSync('dist/media/'+f.file).size>0);
}
