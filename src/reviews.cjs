'use strict';
// Use the same credited excerpts in the homepage reader and the full review list.
module.exports=function customerViews({icon,external,C,eyebrow,intro,book}){
 const {reviews,googleSnapshot:summary,storefront:photo}=require('./data.json');
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const snapshot=`<time datetime="${summary.date}">${summary.label}</time>`;
 const rating=`<a class="rating" href="${C.maps}" target="_blank" rel="noopener" aria-label="Read all Google reviews. ${summary.rating} out of 5 from ${summary.count} reviews on ${summary.label}">${icon('google')}<span><b>${summary.rating} <span class="star" aria-hidden="true">★</span></b> · ${summary.count} Google reviews</span></a>`;
 const shop=`<figure class="shop shop-photo">
  <a class="shop-exterior" href="${photo.url}" target="_blank" rel="noopener" aria-label="Open the original photograph on Google Maps">
  <img loading="lazy" width="645" height="860" src="/media/${photo.file}" alt="The white Calidry storefront on Civil Line Road in Padivattom, Kochi">
  </a><figcaption>${external(C.maps,icon('pin')+'Padivattom, Kochi')} ${external(photo.url,'Original photo by '+safe(photo.credit)+' · Retouched')}</figcaption>
 </figure>`;
 const starRow=r=>`<span class="stars" role="img" aria-label="${r.stars} out of 5 stars">${'★'.repeat(r.stars)}</span>`;
 const customer=r=>`<a class="review-credit" href="${r.url}" target="_blank" rel="noopener" aria-label="Read ${safe(r.name)}’s original review on Google Maps">
 <span class="review-avatar" aria-hidden="true">${safe(r.name[0].toUpperCase())}<img width="36" height="36" loading="lazy" alt="" referrerpolicy="no-referrer" src="${safe(r.avatar)}"></span>
 <span class="review-name"><strong>${safe(r.name)}</strong><span>${starRow(r)} <small title="As shown on Google Maps on ${summary.label}">${safe(r.when)}</small></span></span></a>`;
 const reviewPhotos=r=>r.photos.length?`<div class="review-photos">${r.photos.map((p,index)=>`<button type="button" data-expand-photo aria-label="Enlarge photo ${index+1} by ${safe(r.name)}"><img src="/media/${p.file}" width="${p.w}" height="${p.h}" alt="${safe(p.alt)}" loading="lazy"></button>`).join('')}</div>`:'';
 const card=(r,i,compact)=>`<article class="testimonial" ${compact?'data-slide aria-label="Review '+(i+1)+' of '+reviews.length+'"'+(i?' hidden':''):'id="customer-'+(i+1)+'"'}>
 <header>${customer(r)}${compact?'':icon('google')}</header>
 <blockquote cite="${r.url}">“${safe(r.text)}”</blockquote>
${reviewPhotos(r)}
 <a class="original-review" target="_blank" rel="noopener" href="${r.url}">Read on Google Maps</a></article>`;
 const selection=`<p class="snapshot">Selected five-star reviews · Google Maps, ${snapshot}</p>`;
 const proof=`<section id="reviews" class="wrap pad dual" aria-labelledby="reviewsTitle">${shop}<div>
 ${eyebrow('Customer reviews')}<h2 id="reviewsTitle">At home in Kochi<br>since 2021.</h2>${rating}
 <div class="reader" aria-roledescription="carousel" aria-label="Selected five-star reviews" role="region">
 <div class="byline"><button type="button" data-review="-1" aria-label="Previous review">${icon('back')}</button><button type="button" data-review="1" aria-label="Next review">${icon('back')}</button></div>
 <div class="review-slides" aria-live="polite" aria-atomic="true">${reviews.map((r,i)=>card(r,i,true)).join('')}</div>
 </div>
 <a class="textlink review-all" href="/reviews/">See all ${reviews.length} selected reviews</a>${selection}
 </div></section>`;
 const pageTop=`<section class="wrap pad dual review-intro"><div>${intro('Customer reviews','Calidry in our<br>customers’ words.')}
 ${rating}<p class="lead">Ten selected five-star reviews of our Padivattom store, newest first.</p>
 <p class="snapshot">Ratings and dates from Google Maps as of ${snapshot}.</p>
 <div class="actions">${book()}<a class="textlink" href="${C.maps}" target="_blank" rel="noopener">All Google reviews</a></div></div>${shop}</section>
 <div class="pale"><section class="wrap pad reviewlist" aria-label="Selected Google Maps review excerpts">${reviews.map((r,i)=>card(r,i,false)).join('')}</section></div>`;
 return {shop,proof,pageTop};
};
