// Offline checks. No network, phone, account or real credentials are used.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const handler = require('../api/attribution.js');
const ref = 'CD-A2YZ34B7', gclid = 'Example_AbC923';
const sample = {ref,gclid,consent:true};
const secret = 'x'.repeat(40);
const config = {CALIDRY_LOG_SECRET:secret,OWNER_BOOK_ID:'office',STAFF_BOOK_ID:'staff'};
const rows = [['Reference','Google Click ID','Captured at IST']];
const range = n=>({
  getValues:()=>rows.slice(n-1),
  setNumberFormat(){return this;},
  setValues:values=>{rows.push(values[0]);}
});
const sheet={getLastRow:()=>rows.length,getMaxRows:()=>1000,getRange:range};
const fake = {
  Date,
  SpreadsheetApp:{flush(){},openById:()=>({getSheetByName:()=>sheet})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>config[key]})},
  ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})},
  Utilities:{formatDate:(date,zone)=>{
    assert.equal(zone,'Asia/Kolkata');
    return new Date(date.valueOf()+19800000).toISOString().slice(0,19);
  }}
};
vm.createContext(fake);
vm.runInContext(fs.readFileSync(__dirname + '/Calidry.gs','utf8'),fake);
const post=data=>fake.doPost({postData:{contents:JSON.stringify(data)}}).ok;
const now = new Date(), confirm = new Date(now-2000);
const booking=[ref,'Confirmed',confirm];
assert.equal(post({...sample,secret:'invalid'}),false);
assert.equal(post({...sample,secret,consent:false}),false);
assert.equal(post({...sample,secret,gclid:'=INVALID()'}),false);
assert.equal(rows.length,1);
let calls=0;
global.fetch=async (url,options)=>{
  calls++;
  assert.equal(url,process.env.CALIDRY_LOG_URL);
  assert.equal(options.method,'POST');
  return {ok:true,json:async()=>({ok:post(JSON.parse(options.body))})};
};
const headers = {origin:'https://www.calidry.care','content-type':'application/json'};
async function run(body=sample,extra={}) {
  let code;
  await handler({method:'POST',headers,body,...extra},{
    setHeader(){},status(n){code=n;return this;},end(){}
  });
  return code;
}
(async()=>{
  process.env.CALIDRY_MEASUREMENT='0';
  assert.equal(await run(),404);
  process.env.CALIDRY_LOG_SECRET=secret;
  process.env.CALIDRY_LOG_URL='https://script.google.com/macros/s/example/exec';
  process.env.CALIDRY_MEASUREMENT='1';
  assert.equal(await run(sample,{method:'GET'}),405);
  assert.equal(await run(sample,{headers:{...headers,origin:'https://example.org'}}),403);
  assert.equal(await run(sample,{headers:{...headers,'content-type':'text/plain'}}),415);
  for (const bad of [{consent:false},{message:'example'},{ref:'CD-IOIOIOIO'},{gclid:'+123456'}, {gclid:[]}]){
    assert.equal(await run({...sample,...bad}),400);
  }
  assert.equal(calls,0);
  assert.equal(await run(),204);
  assert.equal(await run(JSON.stringify(sample)),204);
  assert.equal(await run({...sample,gclid:'DifferentID'}),502);
  assert.equal(rows.length,2);
  assert.equal(rows[1][1],gclid);
  const staff = {getName:()=>'Pickups',getRange:()=>({getValues:()=>[[ref,'Confirmed','']],setValues:v=>{staff.stamp=v[0][0];}})};
  fake.recordConfirmation({source:{getId:()=>'staff'},range:{getSheet:()=>staff,getRow:()=>2,getColumn:()=>2,getNumRows:()=>1}});
  assert.ok(staff.stamp instanceof Date);
  const clicks = [[ref,gclid,new Date(now-6000)]];
  const exportRows=entries=>fake.exportRows_(clicks,entries,now);
  assert.equal(exportRows([booking]).length,1);
  assert.equal(exportRows([booking])[0][3], ref);
  assert.ok(exportRows([booking])[0][2].endsWith('+05:30'));
  assert.equal(Date.parse(exportRows([booking])[0][2]), Math.floor(confirm.valueOf()/1000)*1000);
  for(const group of [[],[booking,booking],[[ref,'Received',confirm]],[[ref,'Cancelled',confirm]],[[ref,'Confirmed','']],[[ref,'Confirmed',new Date(now-31*86400000)]],[['CD-23456789','Confirmed',confirm]]]){
    assert.equal(exportRows(group).length,0);
  }
  assert.equal(fake.exportRows_([[ref,gclid,new Date(now-31*86400000)]],[booking],now).length,0);
  global.fetch=async()=>{throw Error('offline');};
  assert.equal(await run(),502);
  console.log('Offline checks passed for click matching, consent, input checks, timestamp, duplicates, cancellations, unmapped requests and expiry.');
})().catch(e=>{console.error(e);process.exitCode=1;});

