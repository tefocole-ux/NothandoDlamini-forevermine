const $=id=>document.getElementById(id);
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const stand=i=>{const hues=[["#35509c","#f4b6c8"],["#243b80","#ffdca8"],["#4a3f8f","#8fbaff"],["#1f5a80","#ffe9c7"],["#5a3d7a","#ffc2b0"],["#14285e","#a9c8ff"]][i%6];
  return "data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${hues[0]}"/><circle cx="${60+i*17}" cy="62" r="24" fill="${hues[1]}"/><path d="M0 150Q55 105 105 145T200 130V200H0Z" fill="#0c1a45" opacity=".75"/><text x="100" y="185" text-anchor="middle" font-family="Georgia" font-size="15" fill="#eef1ff">your photo here</text></svg>`)};

/* sky */
const cv=$("sky"),cx=cv.getContext("2d");let W,H,stars=[],kept=[],glow=.45,glowTo=.45,heartAt=0;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
size();addEventListener("resize",size);
for(let i=0;i<150;i++)stars.push({x:Math.random(),y:Math.random(),r:Math.random()*1.3+.3,p:Math.random()*6.3});
function dot(x,y,r,a,c){cx.globalAlpha=a;cx.fillStyle=c;cx.shadowColor=c;cx.shadowBlur=r*6;cx.beginPath();cx.arc(x,y,r,0,6.3);cx.fill()}
function heartPoint(i,n){const t=i/n*Math.PI*2,r=$("heartSpace").getBoundingClientRect(),s=r.width/34;
  return [r.left+r.width/2+s*16*Math.sin(t)**3, r.top+r.height/2-s*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))-s*2]}
function sky(t){cx.clearRect(0,0,W,H);glow+=(glowTo-glow)*.02;
  for(const s of stars)dot(s.x*W,s.y*H,s.r,glow*(calm?1:.65+.35*Math.sin(t/900+s.p)),"#eef1ff");
  if(!heartAt){for(const k of kept)dot(k.x*W,k.y*H,2.6,.9,"#ffdca8")}
  else{const n=24,age=calm?9e3:t-heartAt,m=Math.min(1,Math.max(0,age/2600)),e=1-(1-m)**3,pts=[];
    for(let i=0;i<n;i++){const from=kept[i]||stars[i],[tx,ty]=heartPoint(i,n);pts.push([from.x*W+(tx-from.x*W)*e,from.y*H+(ty-from.y*H)*e])}
    const lines=Math.min(n,Math.max(0,(age-2400)/90));cx.strokeStyle="#8fbaff";cx.lineWidth=1.4;cx.shadowColor="#8fbaff";cx.shadowBlur=10;cx.globalAlpha=.85;cx.beginPath();
    for(let i=0;i<lines;i++){const a=pts[i%n],b=pts[(i+1)%n],f=Math.min(1,lines-i);cx.moveTo(a[0],a[1]);cx.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)}cx.stroke();
    for(const p of pts)dot(p[0],p[1],2.8,1,"#ffdca8")}
  cx.globalAlpha=1;cx.shadowBlur=0}

/* scenes */
let current="welcome";
function go(id){$(current).classList.remove("on");current=id;$(id).classList.add("on")}

/* falling photographs */
const field=$("field"),cards=MEMORIES.map((m,i)=>{const b=document.createElement("button");b.className="polaroid";b.setAttribute("aria-label","Open memory: "+m.title);
  m.src=m.src||stand(i);b.innerHTML="<img alt=''><span></span>";b.firstChild.src=m.src;b.lastChild.textContent=m.title;field.appendChild(b);
  const c={el:b,m,i,seen:false,y:0,tilt:(i%2?1:-1)*(3+i)};b.onclick=()=>openMemory(c);return c});
function place(){const n=cards.length;cards.forEach(c=>{const w=c.el.offsetWidth||130,cols=3;
  c.x=(c.i%cols+.5)*W/cols-w/2+(c.i<cols?-4:4);
  const span=H+260;
  c.y=calm?110+Math.floor(c.i/cols)*Math.min(230,(H-260)/Math.ceil(n/cols)):((c.i*(span/n))+120)%span-100})}
let last=0;
function frame(t){const dt=Math.min(50,t-last)/1000;last=t;sky(t);
  if(current==="rain"&&!document.querySelector(".veil.on"))for(const c of cards){
    if(!calm&&!c.el.matches(":focus-visible")){c.y+=dt*(30+(c.i%3)*7);if(c.y>H+20)c.y=-240}
    c.el.style.transform=`translate(${c.x+(calm?0:Math.sin(t/1600+c.i)*10)}px,${c.y}px) rotate(${c.tilt+(calm?0:Math.sin(t/2100+c.i*2)*3)}deg)`}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
addEventListener("resize",place);

let letterTimer;
$("begin").onclick=()=>{if(song)music(true);go("rain");place();letterTimer=setTimeout(()=>$("toLetter").classList.add("show"),30000)};
function openMemory(c){$("mImg").src=c.m.src;$("mImg").alt=c.m.title;$("mTitle").textContent=c.m.title;$("mText").textContent=c.m.message;
  $("memory").classList.add("on");setTimeout(()=>$("mClose").focus(),100);
  if(!c.seen){c.seen=true;c.el.classList.add("seen");const k=kept.length;kept.push({x:.08+((k*.37)%.84),y:.16+((k*.23)%.66)})}
  $("count").textContent=kept.length===cards.length?"You found them all ✨":`${kept.length} of ${cards.length} found. Each one lights a star.`}
$("mClose").onclick=()=>{$("memory").classList.remove("on");if(kept.length>=Math.min(3,cards.length))$("toLetter").classList.add("show")};

LETTER.concat(SIGN).forEach((line,i)=>{const p=document.createElement("p");p.textContent=line;if(i===LETTER.length)p.className="sign";$("lBody").appendChild(p)});
$("toLetter").onclick=()=>{$("letter").classList.add("on");$("letter").scrollTop=0};
$("lClose").onclick=()=>{clearTimeout(letterTimer);$("letter").classList.remove("on");go("quiet");glowTo=.9;
  setTimeout(()=>$("quietText").classList.add("show"),2200);setTimeout(()=>go("ask"),8000)};

document.querySelectorAll(".yes").forEach(b=>b.onclick=()=>{
  if(current==="yes")return;go("yes");glowTo=1;heartAt=performance.now();chime();
  $("final").textContent=FINAL;
  $("date").textContent="Our chapter one: "+new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  if(!calm)for(let i=0;i<46;i++){const s=document.createElement("span");s.className="float";s.textContent=["💙","✨","💙","🤍"][i%4];
    s.style.left=Math.random()*100+"vw";s.style.fontSize=14+Math.random()*24+"px";s.style.animationDuration=4+Math.random()*4+"s";s.style.animationDelay=Math.random()*3+"s";
    s.onanimationend=()=>s.remove();s.style.opacity=.95;document.body.appendChild(s)}});
$("again").onclick=()=>location.reload();

/* soft music box, generated in the browser */
let ac,timer;
function note(f,when,len,vol){const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=f;const s=ac.currentTime+when;
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(vol,s+.03);g.gain.exponentialRampToValueAtTime(.001,s+len);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+len)}
const BARS=[[262,330,392,494],[220,262,330,392],[175,220,262,330],[196,247,294,392]];let bar=0;
function play(){BARS[bar++%4].forEach((f,i)=>{note(f*2,i*.55,2.2,.05);if(!i)note(f/2,0,3,.04)})}
const song=typeof SONG!=="undefined"&&SONG?new Audio(SONG):null;
if(song){song.loop=true;song.volume=.6}
function label(on){$("sound").textContent=on?"Music on":"Music off";$("sound").setAttribute("aria-pressed",on)}
function music(on){label(on);
  if(song){if(on)song.play().catch(()=>label(false));else song.pause();return}
  try{ac=ac||new AudioContext();ac.resume();clearInterval(timer);if(on){play();timer=setInterval(play,2600)}}catch(e){$("sound").hidden=true}}
$("sound").onclick=()=>music($("sound").getAttribute("aria-pressed")!=="true");
function chime(){if(ac&&$("sound").getAttribute("aria-pressed")==="true")[523,659,784,1047].forEach((f,i)=>note(f,i*.18,3,.08))}
