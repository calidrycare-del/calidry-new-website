// All monetary data comes from the site catalogue. No request leaves the browser.
const {services}=require('./data.json');
function rate(s,item,group=0,column=1){
 const line=services.find(x=>x.slug===s).groups[group].rows.find(([name])=>name===item);
 const n=parseFloat(line[column]); if(!Number.isFinite(n))throw Error('Missing price for '+item);
 return n
}
const guides={
 repair:['What changed on the sneaker?',[
 ['Surface dirt','If the mark crosses a seam, photograph both sides of the seam so we can assess the stain. We hand-clean sneakers for ₹'+rate('shoecare','Sneakers').toLocaleString('en-IN')+' per pair.'],
 ['Lost colour','Ask a restoration specialist about the finish. Request a quote for any recolouring separately. A clean alone cannot replace missing pigment.'],
 ['Tear or loose sole','Show the damaged area to a shoe repairer first. Ask if preparation is included in the repair price before paying for a separate clean.'],
 ['Worn tread','For running shoes, check grip and cushioning before deciding whether to spend on appearance. A cosmetic treatment cannot rebuild worn tread.']]],
 bridal:['Where is your outfit now?',[
 ['Just taken off','Support the skirt, remove loose pins and check each layer for spills. Keep any detached beads in a labelled envelope.'],
 ['Ready for pickup','List the gown or skirt, blouse, veil, dupatta and detachable pieces. Photograph each item. Ask for a quote that explicitly counts the separate parts.'],
 ['Back from cleaning','Match every piece to the list and check the hem, closures and embroidery in daylight. Leave any concern visible for the cleaner to inspect.'],
 ['Going into storage','Check for dampness and ask about suitable tissue and support for the fabric and beadwork. Put a reminder in your calendar to inspect the box during the rains.']]],
 leather:['Which surface needs attention?',[
 ['Smooth leather','If wet, lift moisture gently with a soft, absorbent white cloth, following the care card. Avoid rubbing the spot or applying heat.'],
 ['Suede or nubuck','Keep water and smooth-leather cream away. A close photograph taken from the side can reveal a change in the nap.'],
 ['Patent finish','Separate the surface from dark clothing. Photograph colour transfer before experimenting with any cleaning product.'],
 ['Metallic trim','Check whether the coating has worn away at a corner. Ask about the limits of cleaning before authorising work.']]],
 school:['What came home on the uniform?',[
 ['Ink','Remove the pen. Put a clean white absorbent cloth inside the pocket. Blot gently without spreading the ink. Stop if fabric dye transfers.'],
 ['Curry','Lift solids gently with a spoon. If washable, check the garment and product labels before pretreating. Inspect for an oily ring before applying heat.'],
 ['Playground mud','Let the mud dry, then gently brush off any loose dirt. On washable fabric, rinse the stain from the back with cool water. Check the hem too.'],
 ['Unknown','Keep the iron off the mark. Note the previous wash and take a close photo without the child’s name, badge or ID. Ask for an assessment.']]],
 festival:['How soon will you wear it again?',[
 ['Under 48 hours','Even standard steam pressing takes 48 hours. Reserve a second outfit. Call to ask whether an urgent service is suitable before relying on it.'],
 ['2–4 days','For a clean but creased saree, ask if pressing is suitable. If stained, allow time for assessment. The usual dry cleaning window extends to five days.'],
 ['5 days or more','Allow 4–5 days for standard dry cleaning, plus a buffer for collection, inspection and festival closures. Confirm the actual return slot before making plans.']]],
 workers:['Four reports from the washing yard',[
 ['2012 · Equipment','How was the cost of running one spinner divided between independent workers?',3],
 ['2016 · Weather','Why might the same load go up on the line several times in a single day?',4],
 ['2023 · Technique','Look at the ropes and the small bundle of fabric beside the iron. Which two tools do they stand in for?',0],
 ['2024 · Responsibility','Who keeps track of a finished order in a space shared with other families?',1]]]
};
const calculators={
 pairs:['Estimate a footwear order','Enter the number of pairs in each category.',[
 ['Sandals',1,rate('shoecare','Sandals')],['Sneakers',0,rate('shoecare','Sneakers')],['Formal shoes',1,rate('shoecare','Formal Shoes')],['High boots',0,rate('shoecare','High Boots')]],'Calidry confirms materials and charges after inspection. Standard care takes 4–5 days.'],
 panels:['Measure one set of curtains','Enter the full measurements of one panel in inches. Count only panels of that size.',[
 ['Width (in)',54,rate('homecare','Curtain',1),0.25,0.25,1200],['Drop (in)',84,rate('homecare','Curtain'),0.25,0.25,1200],['Panels',2,0,1]],'Compare prices only for suitable treatments. Ask the team to check linings and pleats.'],
 office:['Compare a monthly plan','Enter the number of shirts and trousers you send each month, plus a quote for the same Wash & Press order. The monthly quote is an example you can change.',[
 ['Shirts',12,rate('washandpress','Shirt'),0,1,500,rate('steampress','Shirt')],['Trousers',6,rate('washandpress','Pants',1),0,1,500,rate('steampress','Pants',1)],['Monthly quote (₹)',900,0,0,1,1000000]],'Steam Press is for clothes that are already clean. The sample monthly quote is for comparison only.'],
 bedding:['Weigh your bedding','Enter the total dry weight in each group. Exclude removable covers.',[
 ['Blankets (kg)',2.4,rate('homecare','Blanket'),0,0.01],['Duvets (kg)',1.6,rate('homecare','Duvet'),0,0.01],['Double sheets',0,rate('homecare','Bed Sheet · Double',1)],['Pillow covers',0,rate('homecare','Pillow Cover',1)]],'Blankets and duvets use the dry cleaning rate. Double sheets and pillow covers use Wash & Press. Confirm care labels, weight and price before pickup.']
};
module.exports=(post,escape)=>{
 const key=post.mode;
 if(!key)return '';
 if(guides[key]){
 const [heading,items]=guides[key];
 return `<section class="fieldGuide" id="try" data-guide><p class="fgcap">${key==='workers'?'Reporting archive':'Quick guide'}</p><h2>${heading}</h2>${items.map(([name,answer,link],idx)=>`<details name="guide"${idx?'':' open'}><summary>${escape(name)}</summary><p>${escape(answer)}${link!=null?`<br><a href="${escape(post.sources[link].url)}">${escape(post.sources[link].label)} ↗</a>`:''}</p></details>`).join('')}</section>`;
 }
 const [heading,lead,fields,note]=calculators[key];
 return `<section class="fieldGuide" id="try" data-estimator="${key}"><p class="fgcap">Interactive estimate</p><h2>${heading}</h2><p>${lead}</p><div class="fgFields">${fields.map(([name,val,price,min=0,step=1,max=100,press=0])=>`<label>${name}<input type="number" required inputmode="${step<1?'decimal':'numeric'}" min="${min}" step="${step}" max="${max}" value="${val}" data-unit-price="${price}" data-press="${press}"></label>`).join('')}</div><output aria-live="polite">Enable JavaScript for a live estimate or follow the worked example below.</output><small>${note}</small><button type="button" class="textlink" data-restore>Reset example</button></section>`;
};
