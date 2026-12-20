'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {calendar,render,iso}=require('../src/edition.cjs');
const plan=require('../src/publication.json');
const routes=require('../vercel.json').rewrites;
const content=source=>'dist'+(source==='/'?'':source)+(source==='/sitemap.xml'?'':'/index.html');
const read=source=>fs.readFileSync(content(source),'utf8');
function compile(production){
 const dates=calendar(plan);
 const posts=require('../src/collection.cjs').map(p=>'/blog/'+p.slug);
 assert.deepEqual(Object.keys(dates).sort(),posts.sort(),'Update the release list to match the ten new post slugs');
 const pages=Object.fromEntries(routes.filter(r=>r.destination.startsWith('/api/editorial?')).map(r=>[r.source,read(r.source)]));
 const book={calendar:dates,pages,production,notFound:fs.readFileSync('dist/404.html','utf8')};
 if(production){
  for(const file of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('index.html'))){
   const pathname='/'+file.replace(/(?:^|\/)index\.html$/,'');
   if(Object.hasOwn(pages,pathname))continue;
   const html=read(pathname);
   for(const path of posts)assert(!html.includes(path),'Page needs an editorial rewrite for '+pathname+' linking to '+path);
  }
  // Check the complete publication cycle before removing any prebuilt HTML.
  const sequence=Object.keys(dates);
  for(const when of [0,...Object.values(dates)]){
   const live=sequence.filter(k=>dates[k]<=when);
   for(const path of Object.keys(pages)){
    const html=render(book,path,when);
    if(sequence.includes(path)&&!live.includes(path)){assert.equal(html,null);continue}
    assert(html,path);
    for(const hidden of sequence.filter(k=>!live.includes(k)))assert(!html.includes(hidden),path+' exposes '+hidden);
    if(live.includes(path)){
     assert(html.includes('Published <time datetime="'+new Date(dates[path]).toISOString()+'"'),path+' byline');
     assert(html.includes('"datePublished":"'+new Date(dates[path]).toISOString()+'"'),path+' date');
    }
    if(path==='/blog'){
     const expected=24+live.length;
     assert.equal(html.split('class="storyCard"').length-1,expected);
     assert(html.includes('>'+expected+' articles</p>'));
     for(const slug of live)assert(html.includes('href="'+slug+'"'));
     assert.equal(html.includes('data-filter="latest"'),live.length>0);
    }
    if(path==='/sitemap.xml')assert.equal(html.split('<loc>').length-1,54+live.length);
   }
  }
 }
 return book;
}
function prepare(){
 const production=process.env.VERCEL_ENV==='production';
 const book=compile(production);
 fs.mkdirSync('api/_publication',{recursive:true});
 fs.writeFileSync('api/_publication/edition.json',JSON.stringify(book));
 if(production){
  for(const source of Object.keys(book.pages))fs.unlinkSync(content(source));
  console.log('Calidry Blog. First publication in India '+iso(Object.values(book.calendar)[0])+'. Keep this date in CALIDRY_FIRST_PUBLISH for subsequent builds.');
 }
}
module.exports={compile,prepare};
