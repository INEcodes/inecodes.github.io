const projects = [
 ['Voice customer agent','Speech','LiveKit · Twilio · Python','A voice assistant that schedules appointments and collects feedback. It handled five simultaneous calls with sub-second latency.'],
 ['Sanskrit text-to-speech','Speech','Python · Google Translation · Azure','I mapped Sanskrit characters in JSON and tested several transliteration methods for speech synthesis. The recognition pipeline reached 90% accuracy.','Sanskrit_Text-To-Speech'],
 ['Driver monitoring','Vision','OpenCV · Python','A computer vision system that tracks facial cues in real time to identify unsafe driving conditions.','Driver_Safety-Face-model'],
 ['Face detection system','Vision','OpenCV · Python · MySQL','I led a team of five that built a facial recognition system with 95% accuracy on a dataset of 13,000 images.','Face_recognition-opencv-'],
 ['Language guessing for Android Club','Language','NLP · AI/ML · Android','I worked with 30 teammates at Android Club VIT to train a program to identify which of five languages a sample uses.','Android-club-community-project'],
 ['Optical character recognition','Vision','OCR · GUI · AI','I added text recognition and a graphical interface to a face detection tool. We measured a 30% improvement in functionality and a 3% speed increase.','https://github.com/RahulJ15/Adaptxt'],
 ['AI agents','Language','Python · LLMs','I connected language models to Python workflows so an agent can carry out tasks during a conversation.','AI_Agents'],
 ['Résumé scanner','Language','NLP · LLMs','A document pipeline that extracts candidate information from résumés for analysis.','resume_scanner_hacktober'],
 ['Orpheus','Vision','Open source · NVIDIA Jetson','I contributed to a wildlife monitoring platform that processes animal calls and video on edge devices.','https://github.com/scottchronicity/orpheus']
];
const papers = [
 ['Sanskrit transliteration and speech synthesis','','IEEE CI2A · 2026','Our system achieved 82.68% pronunciation similarity to human speech.','https://doi.org/10.1109/CI2A69097.2026.11577115'],
 ['Driver drowsiness and inattention detection','','IJACEN · 2026','Our attention-based network classified six driving behaviours with 90.54% accuracy and ran at over 30 frames per second on a laptop.','https://lnkd.in/dK2KUsC3']
];
const $ = s => document.querySelector(s);
function render(container,rows){
 container.innerHTML=rows.map(([title,,stack,body,url])=>{
   const link=url?.startsWith('https:')?url:'https://github.com/INEcodes/'+url;
   return '<article><div><small>'+stack+'</small><h3>'+title+'</h3></div><p>'+body+'</p>'+
    (url?'<a aria-label="Open '+title+'" href="'+link+'">↗</a>':'')+'</article>';
 }).join('');
}
for(const category of ['All','Speech','Vision','Language']){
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

const canvas=$('canvas'), ctx=canvas.getContext('2d');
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
 const W=canvas.width,H=canvas.height,scale=Math.min(W,H)/8.25;
 const C=cos(yaw),S=sin(yaw),A=cos(pitch),B=sin(pitch);
 ctx.clearRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';
 for(const [x,y,z,color,brightness] of cloud){
  const X=C*x-S*z,Z=S*x+C*z,Y=A*y-B*Z,D=B*y+A*Z;
  const f=12/(12-D), size=Math.max(1,scale*.018*f);
  ctx.globalAlpha=Math.min(.95,(.42+.087*D)*brightness);
  ctx.fillStyle=color;
  ctx.fillRect(W*.5+X*scale*f,H*.5+Y*scale*f,size,size);
 }
 if(playing&&visible)frame=requestAnimationFrame(draw);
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
build();resize();playback();
window.addEventListener('resize',resize);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
