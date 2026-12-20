// A reference identifies one website draft. It does not attest to a sent message.
(()=>{
 'use strict';
 const enabled=document.currentScript?.dataset.match==='on';
 const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
 const clicks='cd-ads-match-v1',choice='cd-ads-choice-v1';
 const available=new Map();
 const valid=id=>typeof id==='string'&&/^[A-Za-z0-9_][A-Za-z0-9_-]{5,511}$/.test(id);
 const incoming=new URLSearchParams(location.search).get('gclid');
 const get=key=>{try{return sessionStorage.getItem(key)}catch{return null}};
 const put=(key,value)=>{try{if(value)sessionStorage.setItem(key,value);else sessionStorage.removeItem(key)}catch{}};
 let id='', blocked=false;
 const now=()=>Date.now();
 const lifetime=30*60*1000;
 let expires=0;
 function make(){
  const random=crypto.getRandomValues(new Uint8Array(8));
  return 'CD-'+Array.from(random,v=>alphabet[v%32]).join('');
 }
 function setId(value){
  if(!valid(value))return;
  id=value;
  expires=now()+lifetime;
  put(clicks,JSON.stringify({id,expires}));
 }
 function reset(){
  id='';expires=0;put(clicks,'');available.clear();
 }
 function openChoice(){
  if(document.querySelector('.cdChoice'))return;
  const box=document.createElement('aside');
  box.setAttribute('aria-label','Optional ad measurement');
  box.className='cdChoice';
  box.innerHTML='<p>May we match this ad click to a confirmed pickup and report it to Google Ads? Your chat stays private. Booking works either way. <a href="/privacypolicy" target="_blank" rel="noopener">Privacy</a></p><div><button type="button" data-ok="no">No thanks</button><button type="button" data-ok="yes">Allow</button></div>';
  box.addEventListener('click',e=>{
   const answer=e.target.dataset.ok;if(!answer)return;
   put(choice,answer);
   if(answer==='yes'&&!blocked){if(valid(incoming)&&!id)setId(incoming)}
   else reset();
   box.remove();
  });
  document.body.append(box);
 }
 function setup(){
  blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
  if(blocked){reset();return}
  const decision=get(choice);
  if(decision==='yes'){
   let saved;try{saved=JSON.parse(get(clicks))}catch{}
   if(valid(incoming)&&incoming!==saved?.id)setId(incoming);
   else if(valid(saved?.id)&&saved.expires>now()){id=saved.id;expires=saved.expires}
   else reset();
  }else{reset();if(valid(incoming)&&decision!=='no')openChoice()}
  if(!document.querySelector('.cdReset')&&(valid(incoming)||decision)){
   const change=document.createElement('button');
   change.className='cdReset';change.type='button';change.textContent='Ad measurement';
   change.onclick=openChoice;
   document.querySelector('.copyright')?.append(change);
  }
 }
 function match(ref){
  if(!enabled||blocked||!id||now()>expires||get(choice)!=='yes')return;
  const active=id;
  try{
   fetch('/api/attribution',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({ref,gclid:active,consent:true})})
    .catch(()=>{}); // A connection failure must never prevent the customer from reaching WhatsApp.
  }catch{}
 }
 function draft(message,kind){
  try{
   const key=kind+'\n'+message;
   let record=available.get(key);
   if(!record||record.until<now()){
    record={ref:make(),until:now()+lifetime};available.set(key,record);
   }
   match(record.ref);
   return message+'\nRef: '+record.ref;
  }catch{return message}
 }
 function attach(a){
  try{
   const u=new URL(a.href);
   if(u.origin!=='https://wa.me'||u.pathname!=='/917301818183')return;
   const msg=(u.searchParams.get('text')||'Hi Calidry! I have a laundry enquiry.').replace(/\nRef: CD-[A-Z2-9]{8}$/,'');
   u.searchParams.set('text',draft(msg,'enquiry'));
   a.href=u.href;
  }catch{}
 }
 window.CDReference={draft,attach};
 if(enabled){
  setup();window.addEventListener('pageshow',e=>{if(e.persisted){resetOnBack()}});
  function resetOnBack(){
   const original=get(choice);
   if(original!=='yes'||blocked){reset();return}
   try{const value=JSON.parse(get(clicks));if(valid(value?.id)&&value.expires>now()){id=value.id;expires=value.expires;return}}catch{}
   reset();
  }
 }
})();
