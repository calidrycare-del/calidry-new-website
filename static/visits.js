// Pick the artwork once per visit, before first paint. Only download the selected film.
const looks=[
 {name:'bordeaux',color:'#480f1b',phrase:'ironing shirts.'},
 {name:'navy',color:'#111e32',phrase:'racing the rain.'},
 {name:'olive',color:'#303b30',phrase:'folding sheets.'},
 {name:'truffle',color:'#38241f',phrase:'losing Sundays.'}
];
const lookKey='calidry-opening-v5',gap=30*60*1000;
function getVisit(){
 const now=Date.now();
 // A direct link to the selected Sunday Breeze campaign lands there on arrival.
 const sunday=new URLSearchParams(location.search).get('welcome')==='sunday-breeze';
 try{
   const s=JSON.parse(sessionStorage.getItem(lookKey)||'null'),recent=JSON.parse(localStorage.getItem(lookKey)||'null');
   const nav=performance.getEntriesByType('navigation')[0]?.type;
   const continuing=s&&looks[s.i]&&now-s.t<gap&&(['reload','back_forward'].includes(nav)||document.referrer.startsWith(location.origin+'/'));
   const i=sunday?3:continuing?s.i:recent&&looks[recent.i]&&now-recent.t<5000?recent.i:recent&&looks[recent.i]?(recent.i+1)%looks.length:0;
   if(sunday||!continuing)localStorage.setItem(lookKey, JSON.stringify({i,t:now}));
   sessionStorage.setItem(lookKey,JSON.stringify({i,t:now}));
   return i;
 }catch{return sunday?3:0}
}
let look=getVisit();
const opening=looks[look],baseFilm='/media/'+opening.name;
document.documentElement.dataset.look=opening.name;
document.querySelector('meta[name="theme-color"]').content=opening.color;
const portrait=matchMedia('(max-aspect-ratio: 1/1)');
const medium=()=>baseFilm+(portrait.matches?'-tall':'-wide');
const preload=document.createElement('link');
preload.rel='preload';
preload.as='image';
preload.fetchPriority='high';
preload.href=medium()+'.webp';
document.head.append(preload);
function showOpening(){
 const v=document.querySelector('#cloth');
 const container=v.parentNode;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const network=navigator.connection;
 document.querySelector('#phrase').textContent=opening.phrase;
 v.defaultMuted=v.muted=true;
 let inView=true,failed=false,asset='';
 function sync(){
  const next=medium(),quiet=reduce.matches||network?.saveData;
  if(asset!==next||quiet){
   if(asset!==next)failed=false;
   asset=next;
   v.poster=asset+'.webp';
   container.style.backgroundImage='url("'+v.poster+'")';
   if(v.hasAttribute('src')){v.removeAttribute('src');v.load()}
  }
  if(quiet||failed||document.hidden||!inView){v.pause();return}
  if(!v.hasAttribute('src'))v.src=asset+'.mp4';
  if(v.paused)v.play().catch(()=>{/* Keep the first frame on devices that restrict autoplay. */});
 }
 v.addEventListener('error',()=>{
  if(!v.hasAttribute('src'))return;
  failed=true;v.removeAttribute('src');v.load();
 });
 for(const target of [portrait,reduce,network])target?.addEventListener?.('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(container);
 }
 sync();
}
