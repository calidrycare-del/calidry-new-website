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
 a.hidden=(filter!=='all'&&g.id!==filter)||!words.every(w=>text.includes(w));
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
