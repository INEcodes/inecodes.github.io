const projects = [
 ['ML production application','Systems','PyTorch · FastAPI · Docker · Oracle Cloud · React','I trained a CNN (CIFAR-10) and an RNN (AG News), exported them to TorchScript and serve them from a FastAPI container on an Oracle Cloud VM. A React frontend on Vercel calls the API, and CI runs linting and tests on every push.','ML-Production-Application','https://ml-production-application-frontend.vercel.app'],
 ['Claude Code tool tracker','Systems','FastAPI · React · WebSockets · MCP','Hooks capture every tool call Claude Code makes and send it to a FastAPI service. A live React dashboard charts the calls, and an embedded MCP server lets Claude query its own usage.','Claude-Micro-Manager'],
 ['Sentinel security audit harness','Systems','FastAPI · React · Supabase · Docker · DeepSeek','A QA agent harness that audits a git repository. A background worker runs gitleaks, semgrep and dependency audits, and can attack a live app with OWASP ZAP and a live LLM with garak and PyRIT. A DeepSeek agent triages the findings by severity with fixes, and reports export as SARIF for CI pipelines.'],
 ['Voice customer agent','Speech','LiveKit · Twilio · Python','A voice assistant that schedules appointments and collects feedback. It handled five simultaneous calls with sub-second latency.']
];
const papers = [
 ['Sanskrit transliteration and speech synthesis','','IEEE CI2A · 2026','Our system achieved 82.68% pronunciation similarity to human speech.','https://doi.org/10.1109/CI2A69097.2026.11577115'],
 ['Driver drowsiness and inattention detection','','IJACEN · 2026','Our attention-based network classified six driving behaviours with 90.54% accuracy and ran at over 30 frames per second on a laptop.','https://lnkd.in/dK2KUsC3']
];
const $ = s => document.querySelector(s);
function render(container,rows){
 container.innerHTML=rows.map(([title,,stack,body,url,demo,demoLabel='Live demo'])=>{
   const link=url?.startsWith('https:')?url:'https://github.com/INEcodes/'+url;
   return '<article><div><small>'+stack+'</small><h3>'+title+'</h3></div><p>'+body+
    (demo?' <a class="demo" href="'+demo+'" target="_blank" rel="noopener noreferrer">'+demoLabel+' ↗</a>':'')+'</p>'+
    (url?'<a aria-label="Open '+title+'" href="'+link+'" target="_blank" rel="noopener noreferrer">↗</a>':'')+'</article>';
 }).join('');
}
for(const category of ['All',...new Set(projects.map(row=>row[1]))]){
 const button=document.createElement('button');
 button.textContent=category;
 button.onclick=()=>{
  for(const item of $('.filters').children)item.setAttribute('aria-pressed',item===button);
  render($('#project-list'),projects.filter(row=>category==='All'||row[1]===category));
 };
 $('.filters').append(button);
}
$('.filters button').click();
render($('#papers'),papers);

const canvas=$('.hero canvas'), ctx=canvas.getContext('2d');
const tau=Math.PI*2, {sin,cos}=Math;
let mode=0, yaw=0, pitch=-.32, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let visible=true,drag=null,frame,last=0,cloud=[];
function build(){
 cloud=[];
 const samples=innerWidth<700?350:620;
 // Sweep rippling strands around a closed space curve.
 function curve(t){
  if(mode===0)return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)*1.22];
  if(mode===1)return [2.3*cos(t),1.65*sin(2*t),1.3*sin(t)];
  return [2*cos(t),2*sin(t),1.15*cos(5*t)];
 }
 for(let j=0;j<samples;j++){
  const t=tau*j/samples, [x,y,z]=curve(t), [a,b,c]=curve(t+.001);
  const angle=Math.atan2(b-y,a-x), tilt=Math.atan2(c-z,Math.hypot(a-x,b-y));
  for(let k=0;k<100;k++){
   const u=k*tau/100+t*2+.26*sin(6*t);
   const radius=(mode===0?.68:.85)*(1+.17*sin(5*u+3*t)+.11*cos(6*t));
   const v=radius*cos(u), w=radius*sin(u);
   const X=x-v*sin(angle)-w*cos(angle)*sin(tilt);
   const Y=y+v*cos(angle)-w*sin(angle)*sin(tilt);
   const Z=z+w*cos(tilt);
   const tone=sin(u*3+t*4);
   cloud.push([X,Y+.33,Z, tone>.65?'#d1ffe8':tone>-.3?'#60ffac':'#14b998',.6+.4*cos(k*1.57)]);
  }
 }
}
function draw(now){
 const delta=Math.min(50,now-last);last=now;
 if(playing&&!drag)yaw+=delta*.00013;
 renderCloud(ctx,cloud,yaw,pitch);
 if(playing&&visible)frame=requestAnimationFrame(draw);
}
function renderCloud(ctx,cloud,yaw,pitch,minSize=1){
 const {width:W,height:H}=ctx.canvas,scale=Math.min(W,H)/8.25;
 const C=cos(yaw),S=sin(yaw),A=cos(pitch),B=sin(pitch);
 ctx.clearRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';
 for(const [x,y,z,color,brightness] of cloud){
  const X=C*x-S*z,Z=S*x+C*z,Y=A*y-B*Z,D=B*y+A*Z;
  const f=12/(12-D), size=Math.max(minSize,scale*.018*f);
  ctx.globalAlpha=Math.min(.95,(.42+.087*D)*brightness);
  ctx.fillStyle=color;
  ctx.fillRect(W*.5+X*scale*f,H*.5+Y*scale*f,size,size);
 }
}
function refresh(){
 cancelAnimationFrame(frame);
 draw(performance.now());
}
function resize(){
 const ratio=Math.min(2,devicePixelRatio||1);
 canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;
 refresh();
}
function select(step){
 mode=(mode+step+3)%3;
 $('output').textContent='0'+(mode+1)+' / 03';
 $('#shape').textContent=['Neural knot','Signal loop','Wave ring'][mode];
 yaw=0;pitch=-.32;build();refresh();
}
$('#prev').onclick=()=>select(-1);
$('#next').onclick=()=>select(1);
function playback(){
 $('#play').textContent=playing?'Ⅱ':'▶';
 $('#play').setAttribute('aria-label',playing?'Pause rotation':'Play rotation');
 refresh();
 refreshOrb();
}
$('#play').onclick=()=>{playing=!playing;playback()};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
canvas.onpointermove=e=>{
 if(!drag)return;
 yaw+=(e.clientX-drag.clientX)*.009; pitch+=(e.clientY-drag.clientY)*.009;
 drag=e;refresh();
};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();
 yaw+=(e.key==='ArrowRight')*.15-(e.key==='ArrowLeft')*.15;
 pitch+=(e.key==='ArrowDown')*.15-(e.key==='ArrowUp')*.15;
 refresh();
};
const orb=$('#orb'), orbCtx=orb.getContext('2d');
let orbPoints=[],orbAngle=0,orbFrame,orbVisible=false,orbLast=0;
function resizeOrb(){
 const width=orb.clientWidth;
 orb.width=orb.height=Math.round(width*Math.min(2,devicePixelRatio||1));
 // Ripple the latitude lines of a sphere, sampling smaller circles less densely.
 const bands=Math.round(width/6)+12;
 orbPoints=[];
 for(let i=1;i<bands;i++){
  const t=Math.PI*i/bands, count=Math.ceil(width*.75*sin(t));
  for(let j=0;j<count;j++){
   const u=tau*j/count, wave=sin(3*u+6*t);
   const r=3.15+.48*wave*sin(t);
   const color=wave>.6?'#d1ffe8':wave>-.25?'#60ffac':'#14b998';
   orbPoints.push([r*sin(t)*cos(u),r*cos(t),r*sin(t)*sin(u),color,1]);
  }
 }
 refreshOrb();
}
function drawOrb(now){
 if(now-orbLast>=32 || !playing){
  if(playing)orbAngle+=Math.min(50,now-orbLast)*.00024;
  orbLast=now;
  renderCloud(orbCtx,orbPoints,orbAngle,-.48,1.25*Math.min(2,devicePixelRatio||1));
 }
 if(playing)orbFrame=requestAnimationFrame(drawOrb);
}
function refreshOrb(){
 cancelAnimationFrame(orbFrame);
 orbLast=0;
 if(orbVisible)drawOrb(performance.now());
}
new ResizeObserver(resizeOrb).observe(orb);
new IntersectionObserver(([entry])=>{orbVisible=entry.isIntersecting;refreshOrb()}).observe(orb);

build();resize();playback();
window.addEventListener('resize',resize);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
