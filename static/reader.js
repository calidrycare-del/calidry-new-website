(()=>{
 const input=document.querySelector('#storySearch');
 if(input){
 const categories=[...document.querySelectorAll('[data-filter]')],groups=[...document.querySelectorAll('.storiesGrid section')];
 const norm=t=>t.toLowerCase().normalize('NFC').replace(/[^a-z0-9\u0d00-\u0d7f]+/g,' ').replace(/edapally/g,'edappally').replace(/vytila|vytilla/g,'vyttila').replace(/kacheripady/g,'kacherypady').replace(/vazakkala/g,'vazhakkala').replace(/kakkanadu/g,'kakkanad').replace(/cochin/g,'kochi').replace(/എടപ്പള്ളി/g,'edappally').replace(/\bsneakers\b/g,'sneaker').replace(/\bshoes\b/g,'shoe').trim();
 let filter='all';
 function refresh(){
 const words=norm(input.value).split(/\s+/);let count=0;
 categories.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
 for(const g of groups){
 let visible=0;
 for(const a of g.querySelectorAll('.storyCard')){
 const text=norm(a.textContent+' '+a.dataset.terms);
 a.hidden=(filter==='latest'?a.dataset.new!=='true':filter!=='all'&&g.id!==filter)||!words.every(w=>text.includes(w));
 if(!a.hidden)visible++;
 }
 g.hidden=!visible;count+=visible;
 }
 document.getElementById('totalPosts').textContent=count?count+(count===1?' article':' articles'):'No matches. Try a material, service or locality.';
 document.getElementById('clearPosts').hidden=!input.value&&filter==='all';
 }
 categories.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;refresh()}));
 input.addEventListener('input',refresh);
 document.getElementById('clearPosts').onclick=()=>{input.value='';filter='all';refresh();input.focus()};
 refresh();
 }
 document.querySelectorAll('.storySteps').forEach(block=>{
 const sync=()=>{block.querySelector('output').textContent=block.querySelectorAll(':checked').length+' of 3 complete'};
 block.addEventListener('change',sync);sync();
 });
})();
document.querySelectorAll('.quickQuote input').forEach(slider=>{
 const render=()=>{
 const unit=slider.dataset.unit+(slider.dataset.unit==='pair'&&slider.valueAsNumber>1?'s':'');
 slider.closest('section').querySelector('output').textContent=slider.value+' '+unit+' × ₹'+slider.dataset.rate+' = ₹'+new Intl.NumberFormat('en-IN',{minimumFractionDigits:Number.isInteger(slider.valueAsNumber*Number(slider.dataset.rate))?0:2}).format(slider.valueAsNumber*Number(slider.dataset.rate));
 };
 slider.addEventListener('input',render);render();
});

document.querySelectorAll('.fieldGuide[data-estimator]').forEach(block=>{
 const mode=block.dataset.estimator,fields=Array.from(block.querySelectorAll('input'));
 const output=block.querySelector('output');
 const format=new Intl.NumberFormat('en-IN',{maximumFractionDigits:2});
 const money=n=>'₹'+format.format(n);
 function update(){
  const bad=fields.find(x=>!x.validity.valid);
  if(bad){
   output.textContent=bad.closest('label').textContent+' · '+bad.validationMessage;
   return;
  }
  const q=fields.map(x=>x.valueAsNumber), rate=fields.map(x=>Number(x.dataset.unitPrice));
  const total=q.reduce((s,x,k)=>s+x*rate[k],0);
  let lines;
  if(mode==='pairs'){
   const num=q.reduce((a,b)=>a+b,0);
   lines=[format.format(num)+(num===1?' pair':' pairs')+' · '+money(total)];
  }else if(mode==='panels'){
   const sqft=q[0]*q[1]*q[2]/144;
   lines=[(sqft<0.01?'< 0.01':format.format(sqft))+' sq ft in total','Wash & Press · '+money(sqft*rate[0]),'Dry cleaning · '+money(sqft*rate[1])];
  }else if(mode==='office'){
   const press=q.reduce((s,x,k)=>s+x*Number(fields[k].dataset.press),0);
   const gap=total-q[2];
   lines=['Wash & Press · '+money(total),'Steam Press only · '+money(press),
    gap===0?'Both Wash & Press options cost the same.':(gap>0?'Monthly quote':'Pay per item')+' saves '+money(Math.abs(gap))+' on Wash & Press.'];
  }else if(mode==='bedding'){
   lines=[format.format(q[0]+q[1])+' kg of bedding · '+money(q[0]*rate[0]+q[1]*rate[1]),'Sheets and covers · '+money(q[2]*rate[2]+q[3]*rate[3]),'Estimated total · '+money(total)];
  }
  output.textContent=lines.join('\n');
 }
 block.addEventListener('input',update);
 block.addEventListener('change',update);
 block.querySelector('[data-restore]').addEventListener('click',()=>{
  fields.forEach(x=>x.value=x.defaultValue);
  update();
 });
 update();
});
