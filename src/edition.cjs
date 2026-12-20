'use strict';
// The registry contains only generated pages. The request selects a known page. The server sets the time.
const day=86400000;
const ist=19800000;
const iso=ms=>new Date(ms+ist).toISOString().slice(0,10);
const formatter=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});

function calendar(plan,now=Date.now(),pinned=process.env.CALIDRY_FIRST_PUBLISH){
 const date=pinned||plan.earliest;
 const start=Date.parse(date+'T'+String(plan.hourIST).padStart(2,'0')+':00:00+05:30');
 if(!Number.isFinite(start)||iso(start)!==date)throw Error('Use YYYY-MM-DD in CALIDRY_FIRST_PUBLISH');
 // The first deployment cannot make a claim to a past launch. Persist the announced
 // date across subsequent builds by setting CALIDRY_FIRST_PUBLISH on the project.
 const first=(pinned||start>now)?start:start+day*(1+Math.floor((now-start)/day));
 return Object.fromEntries(plan.order.map((slug,i)=>['/blog/'+slug,first+i*plan.intervalDays*day]));
}

const pathOf=url=>new URL(url,'https://www.calidry.care').pathname.replace(/\/$/,'')||'/';
const linkPath=tag=>pathOf(tag.match(/\shref="([^"]+)"/)?.[1]||'/');
const schema=(html,update)=>html.replace(/<script type="application\/ld\+json">(.+?)<\/script>/,(_,body)=>{
 const data=JSON.parse(body);
 update(data['@graph'].at(-1));
 return '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
});
function render(book,path,now=Date.now()){
 const {calendar:dates,pages}=book;
 const live=key=>!Object.hasOwn(dates,key)||dates[key]<=now;
 if(!Object.hasOwn(pages,path)||(book.production&&!live(path)))return null;
 let html=pages[path];
 if(!book.production)return html;
 if(path==='/sitemap.xml'){
  return html.replace(/<url><loc>([^<]+)<\/loc>.*?<\/url>/g,(tag,url)=>live(pathOf(url))?tag:'');
 }
 if(path==='/blog'){
  const newCount=Object.keys(dates).filter(live).length;
  const allCards=html.match(/<a class="storyCard"[^>]*>[\s\S]*?<\/a>/g)||[];
  const oldLead=allCards.find(tag=>linkPath(tag)==='/blog/history-laundry-kochi-dhobi-khana');
  const fallbackImage=oldLead?.match(/<img src="([^"]+)"/)?.[1];
  const fallback=oldLead?oldLead.replace(/<a [^>]+><div>/,'<a class="storyLead" href="'+linkPath(oldLead)+'">')
   .replace('</div><div><small>','<div><small>Featured · ').replace('loading="lazy"','loading="eager"')
   .replace('<h3>','<h2>').replace('</h3>','</h2>').replace('</p></div></a>','</p><b>Read the story ↗</b></div></a>'):'';
  if(!live(linkPath(html.match(/<a class="storyLead"[^>]+>/)?.[0]||''))&&fallbackImage){
   const cover='https://www.calidry.care'+fallbackImage;
   html=schema(html,node=>{node.image=cover}).replace(/<meta property="og:image" content="[^"]+">/,'<meta property="og:image" content="'+cover+'">');
  }
  let total=0;
  html=schema(html,node=>{
   node.mainEntity.itemListElement=node.mainEntity.itemListElement.filter(item=>live(pathOf(item.url)))
    .map((item,i)=>({...item,position:i+1}));
   total=node.mainEntity.itemListElement.length;
  });
  html=html.replace(/<a class="storyCard"[^>]*>[\s\S]*?<\/a>/g,tag=>{
    const key=linkPath(tag);
    if(!live(key))return '';
    if(!Object.hasOwn(dates,key))return tag;
    const when=dates[key],dayLabel=formatter.format(when);
    return tag.replace('<small>New · ','<small><time datetime="'+new Date(when).toISOString()+'">'+dayLabel+'</time> · ');
   })
   .replace(/<li data-cover="([^"]+)">[\s\S]*?<\/li>/g,(tag,key)=>live(key)?tag.replace(/ data-cover="[^"]+"/,''):'')
   .replace(/<a class="storyLead"[^>]*>[\s\S]*?<\/a>/g,tag=>live(linkPath(tag))?tag:fallback)
   .replace(/(<p id="totalPosts"[^>]*>)[^<]*/,(_,mark)=>mark+total+' articles')
   .replace(/(<button [^>]*data-filter="latest"[^>]*>)[^<]*<\/button>/,(_,mark)=>newCount?mark+'Latest '+newCount+'</button>':'')
   .replace(/<section id="([^"]+)"><h2>[^<]*<\/h2><div>\s*<\/div><\/section>/g,'');
  html=html.replace(/<button [^>]*data-filter="([^"]+)"[^>]*>[^<]*<\/button>/g,(tag,name)=>
    ['all','latest'].includes(name)||html.includes('data-kind="'+name+'"')?tag:'');
 }
 if(Object.hasOwn(dates,path)){
  const when=dates[path],time=new Date(when).toISOString();
  html=schema(html,node=>Object.assign(node,{datePublished:time,dateModified:time}));
  html=html.replace('</head>','<meta property="article:published_time" content="'+time+'"></head>').replace(/(<small>Calidry · \d+ min read)[^<]*<\/small>/,(_,byline)=>
   byline+' · Published <time datetime="'+time+'">'+formatter.format(when)+'</time></small>');
 }
 // Retain three recommendations on the homepage, including before the first release.
 if(path==='/'){
  const old=['white-shoe-cleaning-kochi','apartment-laundry-kochi-small-balcony','history-laundry-kochi-dhobi-khana'];
  let i=0;
  html=html.replace(/<li><a href="\/blog\/[^"]+">[^<]+<\/a><\/li>/g,tag=>{
   const alt='/blog/'+old[i++];
   if(live(linkPath(tag)))return tag;
   const title=pages[alt]?.match(/<h1>([^<]+)<\/h1>/)?.[1];
   return title?'<li><a href="'+alt+'">'+title+'</a></li>':'';
  });
 }
 // Related articles are normal links, never client-side placeholders.
 return html.replace(/<li><a href="\/blog\/[^"]+">[^<]+<\/a><\/li>/g,tag=>live(linkPath(tag))?tag:'')
  .replace('<ul class="cjlist"></ul>','');
}
module.exports={calendar,iso,render};
