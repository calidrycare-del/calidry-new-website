
(()=>{
 const openArea=()=>{const el=document.getElementById(location.hash.slice(1));if(el?.matches('.cjarea details'))el.open=true};
 openArea();window.addEventListener('hashchange',openArea);
 const byId=id=>document.getElementById('cj'+id),form=byId('calc');
 if(!form)return;
 const items=new Map(),sel=byId('item'),num=byId('num'),list=byId('lines');
 const book=document.querySelector('.cjcta [data-book]');
 const defaultLabel=book.textContent;
 const price=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
 function change(){
  const unit=sel.selectedOptions[0].dataset.unit;
  byId('unit').textContent=({kg:'Weight in kg','sq ft':'Area in sq ft',pair:'Pairs'})[unit]||'Pieces';
  num.min=num.step=['kg','sq ft'].includes(unit)?'0.01':'1';
  num.value='1';
 }
 function render(){
  list.replaceChildren();
  let sum=0;
  for(const [id,{name,quantity,rate,unit}] of items){
   const cents=Math.round(quantity*rate*100);
   sum+=cents;
   const li=document.createElement('li'),remove=document.createElement('button');
   remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+name);
   remove.onclick=()=>{items.delete(id);render();sel.focus()};
   li.append(name+' × '+quantity+(unit?' '+unit:'')+' · '+price(cents/100),remove);list.appendChild(li);
  }
  // The request carries the service choices only. Pricing stays in the estimator.
  const services=[...new Set([...items.values()].map(i=>i.service))];
  book.dataset.book=services.join(',')||'unsure';
  book.textContent=services.length?'Request a pickup':defaultLabel;
  byId('sum').textContent=price(sum/100);
 }
 sel.addEventListener('change',change);change();
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!form.reportValidity()||!Number.isFinite(num.valueAsNumber))return;
  const id=sel.value,{unit,rate,name}=sel.selectedOptions[0].dataset;
  const service=sel.selectedOptions[0].dataset.service;
  const quantity=Math.round(((items.get(id)?.quantity||0)+num.valueAsNumber)*100)/100;
  items.set(id,{quantity,unit,rate:Number(rate),name,service});render();
  (window.dataLayer=window.dataLayer||[]).push({event:'estimate_item_added'});
 });
})();

