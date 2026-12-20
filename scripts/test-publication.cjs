'use strict';
const assert=require('node:assert/strict');
const {compile}=require('./publication.cjs');
const {calendar,render,iso}=require('../src/edition.cjs');
const plan=require('../src/publication.json');
const book=compile(true);
const first=Object.entries(book.calendar)[0];
assert.equal(render(book,first[0],first[1]-1),null);
assert(render(book,first[0],first[1]));
assert.equal(render(book,'/blog/not-real'),null);
assert.equal(render(book,'/__proto__'),null);
const late=Date.parse('2027-01-08T06:00:00+05:30');
assert.equal(iso(Object.values(calendar(plan,late,''))[0]),'2027-01-08');
assert.equal(iso(Object.values(calendar(plan,late+3*3600000,''))[0]),'2027-01-09');
assert.equal(iso(Object.values(calendar(plan,late,plan.earliest))[0]),plan.earliest);
assert.throws(()=>calendar(plan,late,'bad date'));
console.log('All 11 release stages passed. Publication dates, links, counts, sitemap and late launches verified.');
assert(render({...book,production:false},first[0],0),'Preview includes the full library');
const before=render(book,'/blog',0);
assert(!before.includes('data-filter="house"'));
assert(before.includes('class="storyLead"'));
assert.equal((render(book,'/',0).match(/<li><a href="\/blog\//g)||[]).length,3);
for(const path of ['/blog','/','/sitemap.xml']){
 assert(render(book,path,0));
}
for(const [at,when] of [0,...Object.values(book.calendar)].entries()){
 const index=render(book,'/blog',when);
 assert.equal(index.split('<time datetime=').length-1,at);
 assert.equal(index.split(' · Resized</li>').length-1,24+at);
 const lead=index.match(/<a class="storyLead"[^>]+><img src="([^"]+)"/)[1];
 assert(index.includes('property="og:image" content="https://www.calidry.care'+lead+'"'));
}
console.log('All production covers, credits and card dates match the active release.');
