// New entries follow the original 24. Each record owns its related links,
// local image fallbacks and its interactive feature.
const [pro,repair]=require('./pairs.json');
const [drapes,bedding]=require('./house.json');
const [bridal,onam]=require('./festive.json');
const [office,leather,uniform]=require('./everyday.cjs');
const [fort]=require('./people.json');
function add(post,topic,pictures,links,guides,mode,terms){
 return {...post,topic,pictures,links,guides,mode,terms};
}
module.exports=[
 add(pro,'shoes',[0,1,12],[25,20,22],[5],'pairs','shoe laundry cleaning prices sandals boots formal shoes running sneakers rates pair Edappally Kakkanad'),
 add(repair,'shoes',[12,1,0],[24,19,22],[5],'repair','sneaker restoration repair price sole damage peeling shoe cleaning cost'),
 add(drapes,'house',[10,4,6],[31,7,13],[3],'panels','curtain washing cleaning blackout lining price rate cost sq ft square feet dry clean'),
 add(bridal,'special',[4,13,10],[18,3,17],[1],'bridal','wedding gown lehenga bridal cleaning price storage preservation reception'),
 add(office,'costs',[16,14,3],[6,5,9],[6],'office','monthly plan office shirts laundry subscriptions kakkanad infopark kochi cost ironing rate steam press'),
 add(leather,'shoes',[8,4,7],[13,24,25],[7],'leather','leather handbag cleaning price suede bag care water marks stains purse'),
 add(uniform,'house',[2,13,16],[15,14,11],[],'school','stain removal school uniform ink pen curry mud shirt'),
 add(bedding,'house',[11,5,15],[26,9,7],[4],'bedding','blanket duvet washing dry cleaning quilt comforter bedding price cost weight per kg'),
 add(onam,'special',[10,17,14],[16,17,27],[0],'festival','onam kasavu kerala saree set mundu sadhya sadya stains ghee pickle price pressing'),
 add(fort,'city',[14,3,7],[21,11,7],[],'workers','dhobi khana kochi cochin laundry workers traditional laundry history washermen washerwomen Veli ground')
];
