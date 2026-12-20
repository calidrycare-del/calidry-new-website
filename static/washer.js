// Calidry · Subtle Bubbles. The animation lives inside the existing Book badge.
// No controls, layout styles or navigation handlers are replaced.
(() => {
'use strict';
const badge = document.querySelector('nav.dock button.central[data-book] > span');
const icon = badge?.querySelector('img.symbol');
if (!icon || !window.Path2D || !window.requestAnimationFrame || !window.matchMedia) return;
const mobile = matchMedia('(max-width: 900px)');
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const contrast = matchMedia('(forced-colors: active)');
const sheetPanel = document.getElementById('sheet');
const network = navigator.connection;
const viewport = window.visualViewport;
const topBar = document.getElementById('bar');
const active = document.createElement('canvas');
const drum = active.getContext('2d');
if (!drum) return;
active.setAttribute('aria-hidden','true');
active.className='washer-glass';
active.style.cssText='display:block;pointer-events:none;place-self:center;min-width:0;min-height:0;max-width:none;border-radius:50%';


function washer(ctx,t,mode=1) {
  t=((t%15)+15)%15;
  const c=ctx, {PI,sin,cos}=Math, tau=2*PI, q=t*tau/15;
  const grad=(g,st)=>{st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(st.length-1),s));return g};
  const rad=(x,y,r,a)=>grad(c.createRadialGradient(x,y,0,x,y,r),a);
  const line=(x,y,X,Y,...s)=>grad(c.createLinearGradient(x,y,X,Y),s);
  const circ=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,tau);if(col){c.fillStyle=col;c.fill()}};
  const disk=(r,col)=>circ(0,0,r,col);
  const arc=(x,y,r,a,b,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
  const path=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d))};
  const trim=(d,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))};
  c.save(); c.translate(50,50);c.lineCap="round";c.lineJoin="round";
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  const ramp=(x,a,b)=>smooth((x-a)/(b-a));
  const stop=mode===5||mode===0;
  const dry=stop ? ramp(t,7.18,9.5)-ramp(t,14,15) : 0;
  const boost=ramp(t,6.4,7.65)-ramp(t,8.5,9.58);
  function phase(v) {
    const x=(v+15)%15;
    const drive=ramp(x,0,3.15)-ramp(x,3.15,6.3);
    const spin=ramp(x,6.3,9.65);
    const roll=stop?0:ramp(x,9.65,12.24)-ramp(x,12.24,15);
    return {drive,spin,roll};
  }
  const motor=phase(t),drag=phase(t-.105);
  const drumAngle=tau*(1.88*motor.drive+4*motor.spin-1.43*motor.roll);
  const clothAngle=tau*(1.14*drag.drive+3*drag.spin-1.03*drag.roll);
  const jiggle=boost*.61;
  c.translate(jiggle*sin(105*q),jiggle*.56*cos(93*q));
  // Rounded enamel bezel and inset gasket
  disk(50,line(-10,-49,10,50,"#fabb29","#ffd343","#f4aa0e","#c67601"));
  disk(49.2,line(-17,-46,18,45,"#fff2a2","#ffdf52","#ffcc2b","#f9a811","#ffe15f"));
  disk(47.9,rad(-10,-22,68,["#ffe98c","#ffe15b","#ffd243","#ffbf0f","#f6a71f"]));
  disk(45.1,line(-30,-30,30,30,"#dd8500","#fca100","#ffce35","#fff6aa"));
  disk(43.8,line(-14,-38,16,40,"#080a24","#191834","#414562","#13142b","#242647"));
  disk(41.8,line(-20,-35,24,33,"#4f5162","#090c27","#191b34","#121733"));
  disk(40.6,line(-30,-20,30,24,"#7789a8","#f2f9ff","#5c7390","#d4e5f7","#4c637f"));
  disk(39.6,"#060d21");
  disk(37.8,rad(0,7,46,[[0,"#455774"],[.58,"#344469"],[.79,"#526783"],[.95,"#131932"],[1,"#080d24"]]));
  c.save(); disk(37.5);c.clip();
  // Drum, perforations and lifters
  c.save();
  c.rotate(drumAngle);
  disk(34.2,line(-32,-23,28,27,"#212c44","#7690ac","#384861","#617895","#2a3451"));
  disk(31.8,rad(-4,-9,44,["#334768","#202e4c","#3d4b61"]));
  for(let j=0;j<3;j++){
    const n=36-j*6, r=29-j*4.6;
    for(let i=0;i<n;i++) {
      const b=tau*(i+.5*j)/n,x=r*cos(b),y=r*sin(b);
      circ(x,y+.51,.96,"#b0d5ff61");circ(x,y,.92,"#080c1faa");
    }
  }
  for(let j=0;j<3;j++){
    c.rotate(tau/3);
    path("M-4 -39 L-3 -30 Q0 -26 3 -30 L5 -39 Z",line(-4,0,4,0,"#223e57","#adc8e3","#566a8c","#273650"));
  }
  c.restore();
  c.save(); c.globalCompositeOperation="screen";
  disk(37.5,line(-34,-12,33,16,"#00061900","#c9e4ff44","#00081400","#86b6d331","#00091600"));
  c.restore();
  // Soft cloth folds
  const colors=[
    ["#111e54","#2852b4","#528af6","#95ccff"],
    ["#313866","#746ab1","#b5abfe","#e4e5ff"],
    ["#415b81","#92adce","#f2faff","#ffffff"],
    ["#002a52","#066ab2","#1bb6fb","#a8f5ff"]
  ];
  function sheet(k,offset,base,amplitude,scale,turn) {
    let u=clothAngle+offset+(.35-.24*dry)*sin(q*3+offset);
    let a=u+.29*sin(u-.6),x=17*cos(a)+3*cos(2*a+.7),y=base+amplitude*sin(a)+2*cos(a*2)+dry*3.8;
    c.save();c.translate(x,y);c.rotate(turn*a+.32*sin(a*2.0));c.scale(scale*(1+.09*sin(u)),scale*(1-.12*sin(u)));
    let [deep,medium,light,bright]=colors[k];
    const w=2*sin(u*2),d=3*cos(u);
    path("M-19 3 Q-20 -7 -11 -11 Q-6 -14 3 -11 Q17 -16 20 0 Q24 11 9 15 L-6 14 Q-18 14 -19 3","#0a133b99");
    path("M-20 4 Q-23 -5 -12 -12 C-6 -17 2 -7 8 -12 Q19 -12 20 -1 L19 9 Q15 15 6 11 C0 9 -14 19 -20 4",line(-6,-14,6,14,light,bright,medium,deep,medium));
    path("M-20 3 Q-20 -9 -10 -12 C-4 -14 0 "+(-5+w)+" 11 -8 Q5 -1 -6 -3 Q-14 -4 -20 3",line(-2,-12,1,-2,medium,bright,light,medium));
    path("M-14 10 Q-15 0 -6 -2 C0 -4 "+(5+d)+" 1 17 -9 Q18 0 14 6 Q10 12 -2 8 Q-10 4 -14 10",line(-3,-3,2,10,light,bright,light,medium,deep));
    path("M-7 1 C1 -2 11 8 18 -3 Q20 6 13 8 Q6 10 1 4 Z",line(5,-1,4,9,deep,medium,light,medium));
    trim("M-19 0 Q-14 -10 -8 -9 Q-4 -9 -2 -8",.48,"#ffffff69");
    c.restore();
  }
  sheet(1,.8,5,22,1.15,1);
  sheet(2,2.35,9,18,.98,-1);
  sheet(0,4.15,6,23,1.18,1);
  sheet(3,5.57,6,17,1.08,-1);
  sheet(2,3.43,10,17,1.14,1);
  sheet(0,.18,16,13,1.05,-1);
  // Shallow moving water and sea-glass caustics
  if(dry<1){
  const level=11.9+dry*30;
  const surface=x=>level+(1-dry)*(4.4*sin(x*.079+q*8)+1.7*sin(x*.17-q*12)+.5*cos(.34*x+15*q)+.078*x*sin(6*q)+.11*x*sin(drumAngle/2));
  // A lifted lip of water curls inwards. Droplets follow short ballistic arcs.
  for(let j=0;j<2;j++){
    const side=j?1:-1;
    const p=(t*12/15+j*.5+.18)%1;
    const amp=sin(p*PI)**2*(1-dry);
    const rim=26*side;
    const h=(10+5*boost+3*cos(4*q))*amp;
    c.save();
    c.translate(rim,surface(rim));
    c.scale(-side,1);
    c.globalAlpha*=amp;
    c.beginPath();c.moveTo(-7,6);
    c.bezierCurveTo(-4,-h*.23,0,-h*1.9,10*p+2,-h*.61);
    c.bezierCurveTo(4,-h*.9,2,-h*.25,14,7);
    c.fillStyle=line(0,-h,0,6,"#e5ffffee","#50d5ffbb","#147ce585");c.fill();
    c.restore();
    if(dry<.84)for(let k=0;k<8;k++){
      let f=p*1.38-.19-.055*k;
      if(f<0||f>=1)continue;
      let x=rim-side*(2+f*(11+7*sin(k*33))+3*sin(k*5.65));
      let y=surface(x)-(12+9*cos(k*6.91)+6*boost)*(1-dry)*4*f*(1-f);
      let r=(1-dry)*(.75+.52*cos(1.7*k))*Math.sqrt(sin(PI*f));
      circ(x,y,r,"#89d9ffc8");circ(x-.24*r,y-.41*r,.54*r,"#f1ffff");
    }
  }
  c.beginPath();
  for(let x=-39;x<=39;x++)c.lineTo(x,surface(x));
  c.lineTo(39,40);c.lineTo(-39,40);c.closePath();c.fillStyle=line(0,9,0,38,"#c2ffff88","#1595ebe0","#084784e8");c.fill();
  c.beginPath();for(let x=-39;x<=39;x++)c.lineTo(x,surface(x));
  c.strokeStyle="#dfffffcc";c.lineWidth=1.27;c.stroke();
  for(let i=0;i<48;i++) {
    const p=q*(5+i%3)+i*2.3;
    let x=33*sin(i*1.472)+3*cos(p),y=surface(x)+2.4*sin(p*2)+1.8*sin(i*7.1);
    let r=.5+1.4*(.5+.5*cos(i*6.04))*(.65+.32*cos(p));
    circ(x,y,r,"#f7ffffb6");
  }
  for(let i=0;i<14;i++){
    let p=(t*(4+i%3)/15+i*.635)%1,x=30*sin(i*1.69)+2*sin(p*tau),y=surface(x)+18-21*p,r=(.8+(i%3)*.64)*sin(PI*p);
    arc(x,y,r,0,tau,.37,"#c2f7ffb0");circ(x-.38*r,y-.37*r,.3*r,"#fcffffc2");
  }
  }
  // Curved shade and reflected window
  disk(37.5,rad(0,0,37.5,[[0,"#060b2200"],[.65,"#07092700"],[.84,"#02092635"],[.965,"#060e317a"],[1,"#03091bb0"]]));
  disk(37.5,rad(-7,-10,48,["#e5fdff0a","#7ba8f111","#9ad4ff06","#b0dbff24"]));
  path("M-34 1 Q-32 -25 -8 -33 Q0 -35 5 -34 L-16 -8 Q-27 -6 -34 1",line(-27,-30,-13,-6,"#ffffffba","#f7fdff43","#d1eafe04"));
  path("M8 -34 Q14 -33 19 -29 L-2 -11 L-12 -9 Z",line(8,-39,3,-10,"#ffffff65","#c6ddff00"));
  arc(0,0,35.7,3.32,4.49,1.12,"#f5ffffb8");
  arc(0,0,34,.13,1.39,1.32,"#d1f0ff99");
  arc(0,0,34,1.48,1.63,1.08,"#e4fbffc7");
  arc(0,0,31.5,3.57,4.03,2.64,"#f4ffffdc");
  arc(0,0,31.5,4.16,4.28,2.55,"#ffffffed");
  arc(0,0,35.6,5.63,6.15,.7,"#b8d7ffa3");
  for(let i=0;i<19;i++){
    let f=(t*(1+i%2)/15+i*.382)%1, x=30*sin(i*1.54), y=-25+19*sin(i*3.24)+30*f*f;
    let r=(1-dry)*(.58+.43*(i%4))*Math.pow(sin(PI*f),.55);
    if(r<.15) continue;
    c.save(); c.translate(x,y); c.scale(1,1+f*.45);
    disk(r,line(0,-r,0,r,"#01071987","#050d291d","#ffffffb3"));
    circ(-r*.3,-r*.44,r*.28,"#ffffffd3"); c.restore();
  }
  // Specular bands follow a bowed path across the convex glass.
  const sheen=mode===4||mode===0;
  const progress=(t*(sheen?4:2)/15+.035)%1;
  const sweep=smooth((progress-.06)/(sheen?.59:.32));
  const X=-63+126*sweep;
  if(sweep>0&&sweep<1){
    c.save();
    c.rotate(.44);c.globalAlpha*=sheen?.94:.24;
    for(const [shift,width,alpha] of [[-4,18,.43],[1,7,.58],[10,1.8,.95],[15,3,.39]]){
      const x=X+shift,bend=-.51*x;
      c.beginPath();c.moveTo(x,-42);c.quadraticCurveTo(x+bend,0,x,42);
      c.strokeStyle='rgba(250,255,255,'+alpha+')';c.lineWidth=width;c.stroke();
    }
    c.restore();
  }
  c.restore();
  arc(0,0,38.1,3.1,4.4,.65,"#d1ecff7f");
  arc(0,0,39.05,.2,2.54,.84,"#6b8db28c");
  arc(0,0,47.7,3.64,4.61,1.43,"#fff9cdd0");
  arc(0,0,47.7,4.72,4.93,1.25,"#fff9cda6");
  if(sheen&&sweep>0&&sweep<1){
    const a=3.15+2.65*sweep;
    c.save();c.globalAlpha*=Math.sqrt(sin(sweep*PI));
    arc(0,0,47.4,a-.2,a+.2,1.76,'#fffadd');
    const x=46*cos(a),y=46*sin(a);
    circ(x,y,6,rad(x,y,6,["#ffffff","#fffbe6d3","#ffd98500"]));
    c.restore();
  }
  c.restore();
}

function soap(ctx,x,y,r,t=0,seed=0){
  if (!(r>.1)) return;
  const c=ctx,pi=Math.PI,turn=pi*2,phase=turn*t/15,psi=seed*2.39996;
  const drift=.16*Math.sin(2*phase+psi)+.12*Math.sin(psi);
  const u=.5+.5*Math.cos(phase*3+psi),v=Math.sin(3*phase+psi);
  c.save();c.translate(x,y);c.scale(r,r);c.lineCap="round";
  const paint=(g,a)=>{for(let i=0;i<a.length;i+=2)g.addColorStop(a[i],a[i+1]);return g};
  const dot=(x,y,s,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,s,0,turn);c.fill()};
  const arc=(s,a,b,w,f)=>{c.beginPath();c.arc(0,0,s,a,b);c.strokeStyle=f;c.lineWidth=w;c.stroke()};
  const edge=paint(c.createRadialGradient(-.07,-.1,.12,0,0,1),[
    0,"#ecfeff08",.43,"#8cdfff0f",.69,"#6acdf42e",.86,"#3caced65",.94,"#97e9ff77",1,"#2587d2a1"]);
  dot(0,0,1,edge);
  const film=paint(c.createLinearGradient(-.52,-.89+.18*v,.6,.84),[
    0,"#25cce8da",.23,"#438ce9c0",.43,"#b096fea9",.66,"#ff9ec8c4",.82,"#a799faba",1,"#01bedcfd"]);
  arc(.945,0,turn,.106,film);
  c.rotate(drift);
  c.beginPath();c.moveTo(-.85,.15);c.bezierCurveTo(-.95,-.54,-.3,-1.04,.4,-.77);
  c.bezierCurveTo(-.25,-.69,-.64,-.29,-.85,.15);
  c.fillStyle=paint(c.createLinearGradient(-.67,-.69,-.32,-.32),[0,"#ffffff95",1,"#d5ffff13"]);c.fill();
  arc(.84,.28,1.9,.107,paint(c.createLinearGradient(.18,.87,.79,.23),[
    0,"#ffffff05",.28,"#94f9f8d5",.58,"#fffde2dc",.8,"#ffb2ddbd",1,"#ffffff0a"]));
  arc(.79,3.46,4.15,.136,"#ffffffed");arc(.74,4.37,4.53,.091,"white");
  arc(.925,4.79,5.81,.042,"#ffffffc9");arc(.969,1.67,2.84,.049,"#ecffffc0");
  dot(-.47,-.54,.086+.025*u,"#fffffffa");dot(.62,.4,.046,"#ffffffed");
  dot(-.68,-.05,.034,"#ffffffcc");
  c.restore();
}

function burst(ctx,x,y,r,age,seed=0){
  if(!(r>.1)||age<0||age>=.6)return;
  const c=ctx,tau=Math.PI*2,p=age/.6,angle=seed*2.39996,ease=1-(1-p)**3;
  const alpha=c.globalAlpha;
  c.save();c.translate(x,y);c.lineCap="round";
  if(p<.36){
    const q=p/.36;
    c.globalAlpha=alpha*(1-q)**1.5;
    for(let i=0;i<6;i++){
      const a=angle+i*tau/6+q*.15;
      c.beginPath();c.arc(0,0,r*(1+q*(1.25+.24*Math.sin(i+seed))),a,a+(1-q*.93)*tau/6);
      c.lineWidth=1.2+r*.085;c.strokeStyle=i%2?"#3cbce5":"#8296f3";c.stroke();
      c.lineWidth=.68+r*.036;c.strokeStyle="#ffffff";c.stroke();
    }
  }
  for(let i=0;i<13;i++){
    const z=.5+.5*Math.sin(31*i+seed*13),k=.5+.5*Math.cos(19*i-seed);
    const a=angle+tau*i/13+.19*(z-.5),cs=Math.cos(a),sn=Math.sin(a);
    const d=r+ease*(r+8+z*1.56*r),dx=cs*d,dy=sn*d+12*p*p;
    const s=(.72+r*.067)*(1.15-.69*p)*(.68+.64*k);
    c.globalAlpha=alpha*Math.min(1,(1-p)**1.5*2);
    if(i%4===1){
      const h=s*(1+1.3*Math.sin(Math.PI*p));
      c.beginPath();c.moveTo(dx,dy-h*1.36);
      for(let j=0;j<4;j++){
        const a=tau*j/4,b=tau*(j+1)/4;
        c.quadraticCurveTo(dx+.19*h*(Math.sin(a)+Math.sin(b)),dy-.19*h*(Math.cos(a)+Math.cos(b)),dx+h*Math.sin(b),dy-1.36*h*Math.cos(b));
      }
      c.lineWidth=.75;c.strokeStyle="#479dccdb";c.stroke();c.fillStyle="white";c.fill();
    }else{
      const len=2.7*s*(1-p)**4;
      c.beginPath();c.moveTo(dx-cs*len,dy-sn*len);c.lineTo(dx+cs*.05,dy+sn*.05);
      c.lineWidth=s*1.95;c.strokeStyle=["#32bcdd","#739df9","#ae94fa","#43cedc"][i%4];c.stroke();
      c.beginPath();c.arc(dx-s*.22,dy-s*.34,s*.43,0,tau);c.fillStyle="#f1ffff";c.fill();
    }
  }
  c.restore();
}


// Tiny, independent transparent surfaces keep the rest of the screen out of the draw loop.
const layers = [];
let raf = 0, last = 0, time = 0, playing = false, pageAway = false;
let diameter = 0, cx = 0, cy = 0, endY = 0, spread = 0, count = 0;
const side = 108, step = 1000/30;
const clamp = (n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function prepare(canvas,ctx,px,ratio){
  const edge = Math.round(px * ratio);
  if(canvas.width !== edge || canvas.height !== edge){
    canvas.width = canvas.height = edge;
  }
  canvas.style.width = canvas.style.height = px+'px';
  ctx.setTransform(edge/px,0,0,edge/px,0,0);
}
function drawGlass(){
  drum.clearRect(0,0,diameter,diameter);
  drum.save();
  drum.scale(diameter/100,diameter/100);
  washer(drum,time,1);
  drum.restore();
}
function addLayer(){
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if(!ctx) return false;
  canvas.setAttribute('aria-hidden','true');
  canvas.className = 'washer-bubble';
  canvas.style.cssText = 'position:fixed;inset:0 auto auto 0;pointer-events:none;z-index:7;user-select:none;display:block;contain:strict';
  canvas.hidden = true;
  document.body.append(canvas);
  layers.push({canvas,ctx,cycle:-1,hit:null});
  return true;
}
function conceal(b){
  b.canvas.hidden = true;
  b.hit = null;
}
function hideAll(){
  for(const b of layers) conceal(b);
}
function tickBubble(b,i){
  // A new bubble every 3.2 s. Up to three can coexist, fewer on short screens.
  const gap = 3.2, period = gap * count;
  const start = time + 4.2 - gap*i;
  if(start < 0) { conceal(b); return; }
  const cycle = Math.floor(start/period);
  if(b.cycle !== cycle){
    b.cycle = cycle;
    b.popped = null;
  }
  const seed = i + count*cycle;
  const age = start-period*cycle;
  const life = Math.min(period-.1, 7.25+.49*Math.sin(4.4*seed));
  const p = Math.min(1,age/life);
  if(age>=life || (b.popped && time-b.popped.at>=.6)){
    conceal(b);
    return;
  }
  const reach = Math.min(1,p*3.6);
  const lane = (seed%2===0 ? 1 : -1)*(.64+.23*Math.cos(seed*3.5+1.55));
  const sway = Math.sin(p*9+seed*3.5)*.093;
  const x = cx + (lane+sway)*((diameter*.34)+(spread-diameter*.34)*reach*(2-reach));
  const y = cy - diameter*.37 - (cy-diameter*.37-endY-17*Math.cos(2.55*seed))*(p+.04*Math.sin(Math.PI*p));
  const r = [7.4,6.5,8.2,6.3,7.7,9.1][seed%6]*(1+.052*Math.cos(10*p+seed))*Math.min(1,age/.4);
  const center = b.popped || {x,y,r};
  b.x=center.x; b.y=center.y;
  const c=b.ctx;
  c.clearRect(0,0,side,side);
  if(b.popped){
    burst(c,side/2,side/2,center.r,time-b.popped.at,seed+4);
    b.hit = null;
  }else{
    c.save();
    c.globalAlpha=.72*Math.min(1,(life-age)/.88,age/.25);
    soap(c,side/2,side/2,r,time,seed+4);
    c.restore();
    b.hit = age>.3 && life-age>.17 ? {x,y,r} : null;
  }
  b.canvas.style.transform='translate3d('+(center.x-side/2).toFixed(2)+'px,'+(center.y-side/2).toFixed(2)+'px,0)';
  b.canvas.hidden=false;
}
function frame(ts){
  if(!playing) return;
  raf=requestAnimationFrame(frame);
  if(last && ts-last < step-1) return;
  if(last) time+=Math.min(.09,(ts-last)/1000);
  last=ts;
  drawGlass();
  for(let i=0;i<count;i++) tickBubble(layers[i],i);
}
function stop(){
  playing=false;
  cancelAnimationFrame(raf);
  raf=0;
  last=0;
  hideAll();
}
function sync(){
  stop();
  if(!mobile.matches || contrast.matches){
    if(active.parentNode===badge) active.replaceWith(icon);
    return;
  }
  if(document.hidden || pageAway || sheetPanel?.open) return;
  const rect=badge.getBoundingClientRect();
  if(!rect.width || !rect.height) return;
  // Use the original shell's border box at every breakpoint, including landscape.
  diameter=badge.offsetWidth;
  const border=badge.clientLeft;
  const dpr=clamp(window.devicePixelRatio||1,1,3);
  active.style.margin=(-border)+'px';
  prepare(active,drum,diameter,dpr);
  drawGlass();
  if(icon.parentNode===badge) icon.replaceWith(active);
  if(quiet.matches || network?.saveData || (viewport && viewport.scale>1.01) ||
     document.activeElement?.matches('input,textarea,select,[contenteditable="true"]')) return;
  cx=rect.left+rect.width/2;
  cy=rect.top+rect.height/2;
  endY=Math.max(94,(topBar?.getBoundingClientRect().bottom||0)+40);
  spread=Math.min(cx,document.documentElement.clientWidth-cx,286)-22;
  const available=cy-endY;
  count=available<115?0:available<300?1:available<505?2:3;
  while(layers.length<count){
    if(!addLayer()){ count=layers.length; break; }
  }
  for(const b of layers) prepare(b.canvas,b.ctx,side,Math.min(2,dpr));
  playing=true;
  raf=requestAnimationFrame(frame);
}
// A tap directly on a bubble above a large linked card should only pop it.
// Never intercept a control, a keyboard activation, a drag or the following tap.
let cardTap=null;
window.addEventListener('pointerdown',e=>{
  cardTap=null;
  if(!playing || e.isPrimary===false || e.button!==0 || sheetPanel?.open) return;
  if(e.target.closest?.('nav.dock,#bar,button,input,textarea,select,summary,dialog')) return;
  let nearest=null, distance=e.pointerType==='touch'?21:14;
  for (const b of layers){
    if(!b.hit || b.canvas.hidden) continue;
    const d=Math.hypot(e.clientX-b.hit.x,e.clientY-b.hit.y);
    if(d<distance){nearest=b;distance=d;}
  }
  if(nearest){
    const card=e.target.closest?.('a.storyLead,a.storyCard,a.tile');
    if(card && distance<=nearest.hit.r+(e.pointerType==='touch'?9:5)){
      cardTap={card,x:e.clientX,y:e.clientY,at:e.timeStamp};
    }
    nearest.popped={...nearest.hit,at:time};
    nearest.hit=null;
    tickBubble(nearest,layers.indexOf(nearest));
  }
},{passive:true,capture:true});
window.addEventListener('pointercancel',()=>{cardTap=null},{passive:true,capture:true});
window.addEventListener('click',e=>{
  const tap=cardTap;
  cardTap=null;
  if(!tap || !e.detail || e.timeStamp-tap.at>700 || e.button!==0 ||
     e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if(tap.card.contains(e.target) && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<10) e.preventDefault();
},{capture:true});

for(const obj of [mobile,quiet,contrast,network]) obj?.addEventListener?.('change',sync);
window.addEventListener('resize',sync,{passive:true});
viewport?.addEventListener('resize',sync,{passive:true});
window.addEventListener('pagehide',()=>{pageAway=true;stop()});
window.addEventListener('pageshow',()=>{pageAway=false;sync()});
document.addEventListener('visibilitychange',sync);
for(const name of ['focusin','focusout'])document.addEventListener(name,e=>{
  if(e.target.matches('input,textarea,select,[contenteditable="true"]')) sync();
});
if(sheetPanel) new MutationObserver(sync).observe(sheetPanel,{attributes:true,attributeFilter:['open']});
if(window.ResizeObserver)new ResizeObserver(sync).observe(badge);
sync();
})();

