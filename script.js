/* ============================================================
   個人化設定：只要修改這一段
   ============================================================ */
const CONFIG = {
  toName: "最特別的你",
  fromName: "永遠偏向你的我",
  question: "你願意，和我一起寫接下來的故事嗎？",
  answer: "程式運行成功。從現在開始，我的每一個明天，都想多一個你。♥"
};

const codeLines = [
  "// compiling a universe for one special person...",
  "const you = await universe.find(\"the one\");",
  "const myHeart = new Heart({ brave: true });",
  "",
  "function createRomance() {",
  "  const flower = Code.bloom({ color: \"pink\" });",
  "  const cat = Code.draw(\"waiting for you\");",
  "  const bridge = Promise.connect(me, you);",
  "  const fireworks = Sky.celebrate(Infinity);",
  "",
  "  return { flower, cat, bridge, fireworks };",
  "}",
  "",
  "while (tomorrow.exists) {",
  "  myHeart.choose(you);",
  "  myHeart.remember(you.smile);",
  "}",
  "",
  "if (you.pressRun) ourStory.begin();"
];

const SCENES = [
  {key:"flower", chapter:"CHAPTER 01 · BLOOM", title:"我把沒說出口的話，種成一朵花", body:"每一個發光的字元，都是一句想念。它們慢慢靠近，最後只為你盛開。", duration:7200},
  {key:"cat", chapter:"CHAPTER 02 · WAITING", title:"有一隻貓，替我在星光裡等你", body:"牠把尾巴繞成溫柔的弧線，也把一句「好想見你」藏進程式碼裡。", duration:6500},
  {key:"bridge", chapter:"CHAPTER 03 · TOGETHER", title:"我想陪你，走過每一座橋", body:"不只看風景最美的時刻，也陪你走過安靜、下雨，和所有普通的日常。", duration:7000},
  {key:"heart", chapter:"CHAPTER 04 · CONFESSION", title:"如果心動能被寫成程式", body:"那我的答案沒有例外、沒有分支，也不需要重新計算——每一行都會指向你。", duration:7200},
  {key:"final", chapter:"CHAPTER 05 · FOREVER", title:"今晚的煙火，只為一個人綻放", body:"而那個人，是你。", duration:9000}
];

const $ = s => document.querySelector(s);
const terminal=$("#terminal"), cinema=$("#cinema"), codeEl=$("#code"), lineNums=$("#lineNums");
const art=$("#artCanvas"), actx=art.getContext("2d"), fx=$("#fxCanvas"), fctx=fx.getContext("2d");
let cancelled=false, launched=false, audioOn=true, audioCtx=null, musicTimer=null;
let W=innerWidth,H=innerHeight,DPR=1,particles=[],sceneIndex=0,sceneStarted=0,sceneTimer=0,animationStarted=false;
const glyphs=["0","1","{","}","<",">","/","*","+","=","♥","愛","你","const","love","()",";","if"];

function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function tokenLine(line){
  const re=/(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|function|return|while|if|new|await|true)\b|\b(?:Infinity)\b)/g;
  let out="",last=0,m;
  while((m=re.exec(line))){out+=esc(line.slice(last,m.index));const t=m[0];let c="kw";if(t.startsWith("//"))c="cm";else if(t[0]==='"'||t[0]==="'")c="str";else if(t==="Infinity")c="num";out+='<span class="'+c+'">'+esc(t)+'</span>';last=m.index+t.length}
  return out+esc(line.slice(last));
}
function renderCode(done,partial,cursor=true){const a=done.concat(partial!==null?[partial]:[]);codeEl.innerHTML=a.map(tokenLine).join("\n")+(cursor?'<i class="cursor"></i>':"");lineNums.textContent=a.map((_,i)=>i+1).join("\n");const box=codeEl.parentElement;box.scrollTop=box.scrollHeight}
async function typeCode(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return finishCode();
  const done=[],total=codeLines.reduce((n,l)=>n+l.length+1,0);let typed=0;
  for(const line of codeLines){let p="";for(const ch of line){if(cancelled)return;p+=ch;typed++;renderCode(done,p);$("#percent").textContent=Math.min(99,Math.round(typed/total*100))+"%";await new Promise(r=>setTimeout(r,7+Math.random()*17))}done.push(line);typed++;renderCode(done,null);await new Promise(r=>setTimeout(r,line?65:120))}finishCode();
}
function finishCode(){cancelled=true;renderCode(codeLines,null,false);$("#percent").textContent="100%";$("#statusText").textContent="編譯完成 · 等待運行";$("#compileState").textContent="READY";$("#skipCode").hidden=true}

function resize(){
  W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);
  for(const c of [art,fx]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+"px";c.style.height=H+"px"}
  actx.setTransform(DPR,0,0,DPR,0,0);fctx.setTransform(DPR,0,0,DPR,0,0);
  if(launched)setShape(SCENES[sceneIndex].key,true);
}
addEventListener("resize",resize,{passive:true});resize();

function shapeImage(kind){
  const maxW=Math.min(W,620),maxH=Math.min(H,920),c=document.createElement("canvas");c.width=maxW;c.height=maxH;const x=c.getContext("2d");
  const sw=c.width,sh=c.height,cx=sw/2,cy=sh*.54,s=Math.min(sw,sh);
  x.lineCap="round";x.lineJoin="round";
  if(kind==="flower"){
    const r=s*.16,fy=sh*.48;x.save();x.translate(cx,fy);
    for(let i=0;i<12;i++){const a=i*Math.PI*2/12;x.save();x.rotate(a);x.translate(0,-r*.64);x.fillStyle=i%2?"#ff4fa3":"#ff8bc2";x.beginPath();x.ellipse(0,0,r*.31,r*.68,0,0,Math.PI*2);x.fill();x.restore()}
    x.fillStyle="#ffd0e4";x.beginPath();x.arc(0,0,r*.36,0,Math.PI*2);x.fill();x.restore();
    x.strokeStyle="#55f0a9";x.lineWidth=Math.max(7,s*.018);x.beginPath();x.moveTo(cx,fy+r*.25);x.bezierCurveTo(cx-r*.2,sh*.62,cx+r*.13,sh*.72,cx,sh*.86);x.stroke();
    x.fillStyle="#48c98e";for(const side of [-1,1]){x.save();x.translate(cx+side*r*.05,sh*.69);x.rotate(side*.75);x.beginPath();x.ellipse(side*r*.48,0,r*.55,r*.2,0,0,Math.PI*2);x.fill();x.restore()}
  } else if(kind==="cat"){
    const scale=s*.24,by=sh*.71;x.fillStyle="#f0d8e7";x.beginPath();x.ellipse(cx,by,scale*.68,scale,0,0,Math.PI*2);x.fill();
    x.beginPath();x.arc(cx,by-scale*.88,scale*.65,0,Math.PI*2);x.fill();
    x.fillStyle="#ff7ab5";x.beginPath();x.moveTo(cx-scale*.58,by-scale*1.25);x.lineTo(cx-scale*.83,by-scale*1.82);x.lineTo(cx-scale*.18,by-scale*1.48);x.closePath();x.fill();x.beginPath();x.moveTo(cx+scale*.58,by-scale*1.25);x.lineTo(cx+scale*.83,by-scale*1.82);x.lineTo(cx+scale*.18,by-scale*1.48);x.closePath();x.fill();
    x.strokeStyle="#f0d8e7";x.lineWidth=scale*.2;x.beginPath();x.moveTo(cx+scale*.52,by+scale*.36);x.bezierCurveTo(cx+scale*1.3,by+scale*.15,cx+scale*1.45,by+scale*.9,cx+scale*.83,by+scale*.92);x.stroke();
    x.fillStyle="#392330";x.beginPath();x.ellipse(cx-scale*.23,by-scale*.94,scale*.06,scale*.1,0,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(cx+scale*.23,by-scale*.94,scale*.06,scale*.1,0,0,Math.PI*2);x.fill();
    x.fillStyle="#ff3f8d";x.beginPath();x.arc(cx,by-scale*.76,scale*.06,0,Math.PI*2);x.fill();
    x.fillStyle="#ff408e";x.beginPath();x.moveTo(cx,by-scale*.28);x.bezierCurveTo(cx-scale*.42,by-scale*.62,cx-scale*.7,by-scale*.1,cx,by+scale*.1);x.bezierCurveTo(cx+scale*.7,by-scale*.1,cx+scale*.42,by-scale*.62,cx,by-scale*.28);x.fill();
  } else if(kind==="bridge"){
    const y=sh*.68,left=sw*.12,right=sw*.88,t1=sw*.28,t2=sw*.72,top=sh*.39;
    x.strokeStyle="#ff8bc0";x.lineWidth=Math.max(5,s*.012);x.beginPath();x.moveTo(left,y);x.lineTo(right,y);x.stroke();
    x.strokeStyle="#f4d8e8";x.lineWidth=Math.max(7,s*.017);for(const tx of [t1,t2]){x.beginPath();x.moveTo(tx,y);x.lineTo(tx,top);x.stroke();x.beginPath();x.moveTo(tx-sw*.045,top+sh*.06);x.lineTo(tx+sw*.045,top+sh*.06);x.stroke()}
    x.strokeStyle="#ff5ba8";x.lineWidth=Math.max(2,s*.005);x.beginPath();x.moveTo(left,sh*.52);x.bezierCurveTo(sw*.18,sh*.52,t1,sh*.55,t1,top);x.bezierCurveTo(sw*.37,sh*.5,sw*.43,sh*.5,cx,sh*.53);x.bezierCurveTo(sw*.57,sh*.5,sw*.63,sh*.5,t2,top);x.bezierCurveTo(t2,sh*.55,sw*.82,sh*.52,right,sh*.52);x.stroke();
    for(let i=0;i<22;i++){const px=left+(right-left)*i/21;x.beginPath();x.moveTo(px,sh*.55+Math.abs(px-cx)*.15);x.lineTo(px,y);x.stroke()}
    x.strokeStyle="#61ffc1";x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();x.moveTo(sw*.2+i*sw*.075,y+8+i%2*5);x.lineTo(sw*.25+i*sw*.06,y+8+i%2*5);x.stroke()}
  } else {
    const hr=s*.22,hy=sh*.58;x.fillStyle="#ff438f";x.beginPath();x.moveTo(cx,hy+hr*.8);x.bezierCurveTo(cx-hr*1.6,hy-hr*.15,cx-hr*.95,hy-hr*1.25,cx,hy-hr*.55);x.bezierCurveTo(cx+hr*.95,hy-hr*1.25,cx+hr*1.6,hy-hr*.15,cx,hy+hr*.8);x.fill();
    x.fillStyle="#ffd6e7";x.font="700 "+Math.max(18,s*.055)+"px ui-monospace, monospace";x.textAlign="center";x.fillText("I LOVE YOU",cx,hy+hr*1.35);
  }
  return c;
}
function sampleShape(kind,count){
  const c=shapeImage(kind),x=c.getContext("2d"),d=x.getImageData(0,0,c.width,c.height).data,pts=[],step=innerWidth<600?3:4;
  for(let yy=0;yy<c.height;yy+=step)for(let xx=0;xx<c.width;xx+=step){const i=(yy*c.width+xx)*4;if(d[i+3]>55)pts.push({x:xx/c.width*W,y:yy/c.height*H,color:"rgb("+d[i]+","+d[i+1]+","+d[i+2]+")"})}
  for(let i=pts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}
  const out=[];for(let i=0;i<count;i++){const p=pts[i%Math.max(1,pts.length)]||{x:W/2,y:H/2,color:"#ff5aa7"};out.push({x:p.x+(i>=pts.length?(Math.random()-.5)*3:0),y:p.y+(i>=pts.length?(Math.random()-.5)*3:0),color:p.color})}return out;
}
function setShape(kind,instant=false){
  const count=innerWidth<600?1050:1550,targets=sampleShape(kind==="final"?"heart":kind,count);
  while(particles.length<count)particles.push({x:Math.random()*W,y:Math.random()*H,tx:W/2,ty:H/2,color:"#ff5ba8",g:Math.floor(Math.random()*glyphs.length),a:0,phase:Math.random()*6.28});
  if(particles.length>count)particles.length=count;
  particles.forEach((p,i)=>{const t=targets[i];p.tx=t.x;p.ty=t.y;p.color=t.color;p.a=1;if(instant){p.x=t.x;p.y=t.y}});
}
function drawParticles(now){
  actx.clearRect(0,0,W,H);actx.textAlign="center";actx.textBaseline="middle";actx.globalCompositeOperation="lighter";
  const font=innerWidth<600?"6px ui-monospace,Consolas,monospace":"7px ui-monospace,Consolas,monospace";actx.font=font;
  for(const p of particles){p.x+=(p.tx-p.x)*.055;p.y+=(p.ty-p.y)*.055;const wave=Math.sin(now*.0015+p.phase)*.7;actx.globalAlpha=.52+Math.sin(now*.002+p.phase)*.22;actx.fillStyle=p.color;actx.shadowColor=p.color;actx.shadowBlur=4;actx.fillText(glyphs[p.g],p.x+wave,p.y+wave*.4)}
  actx.shadowBlur=0;actx.globalAlpha=1;actx.globalCompositeOperation="source-over";
}

const fireworks=(()=>{
  let sparks=[];const colors=["#ff4fa3","#ffb4d6","#ffd36e","#72f6ff","#b48cff","#fff"];
  function burst(x,y,big=true){const n=big?90:58,c=colors[Math.floor(Math.random()*colors.length)];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.08,sp=1.5+Math.random()*(big?4.8:3.4);sparks.push({x,y,px:x,py:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,d:.009+Math.random()*.013,c,w:.6+Math.random()*1.5})}pop()}
  function draw(){fctx.globalCompositeOperation="destination-out";fctx.fillStyle="rgba(0,0,0,.19)";fctx.fillRect(0,0,W,H);fctx.globalCompositeOperation="lighter";sparks=sparks.filter(s=>s.life>0);for(const s of sparks){s.px=s.x;s.py=s.y;s.vy+=.035;s.vx*=.993;s.x+=s.vx;s.y+=s.vy;s.life-=s.d;fctx.globalAlpha=Math.max(0,s.life);fctx.strokeStyle=s.c;fctx.lineWidth=s.w;fctx.beginPath();fctx.moveTo(s.px,s.py);fctx.lineTo(s.x,s.y);fctx.stroke()}fctx.globalAlpha=1}
  return {draw,show(n=8){for(let i=0;i<n;i++)setTimeout(()=>burst(W*(.1+Math.random()*.8),H*(.13+Math.random()*.42),i%2===0),i*280)},burst};
})();

function render(now){if(!animationStarted)return;drawParticles(now);fireworks.draw();const scene=SCENES[sceneIndex];const pct=Math.min(1,(now-sceneStarted)/scene.duration);$("#timelineFill").style.width=(pct*100)+"%";requestAnimationFrame(render)}
function setupRain(){const words=["const love = true;","you + me","while(tomorrow)","choose(you);","花","貓","橋","煙火","I LOVE YOU","return forever; "];$("#codeRain").textContent=Array.from({length:210},()=>words[Math.floor(Math.random()*words.length)]).join("  ")}
function setupDots(){const wrap=$("#sceneDots");wrap.innerHTML=SCENES.map(()=>"<i></i>").join("")}

function goScene(index,manual=false){
  clearTimeout(sceneTimer);sceneIndex=(index+SCENES.length)%SCENES.length;const s=SCENES[sceneIndex],cap=$("#caption");cap.classList.add("out");
  setTimeout(()=>{$("#chapter").textContent=s.chapter;$("#sceneTitle").textContent=s.title;$("#sceneBody").textContent=s.body;$("#sceneCounter").textContent=String(sceneIndex+1).padStart(2,"0")+" / 05";cap.classList.remove("out")},280);
  document.querySelectorAll("#sceneDots i").forEach((d,i)=>d.classList.toggle("on",i===sceneIndex));
  $("#finalCard").classList.remove("show");$("#finalCard").setAttribute("aria-hidden","true");
  setShape(s.key);sceneStarted=performance.now();$("#timelineFill").style.width="0";
  if(sceneIndex===4){$("#next").textContent="重新播放 ↻";setTimeout(()=>fireworks.show(13),900);setTimeout(()=>{$("#finalCard").classList.add("show");$("#finalCard").setAttribute("aria-hidden","false")},2600)}else{$("#next").textContent="下一幕 ›";sceneTimer=setTimeout(()=>goScene(sceneIndex+1),s.duration)}
}

function initAudio(){
  if(!audioOn||audioCtx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{audioCtx=new AC();const notes=[220,261.63,329.63,392];let n=0;const play=()=>{if(!audioCtx||!audioOn)return;const now=audioCtx.currentTime;for(const [i,m] of [[0,.024],[2,.012]]){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.value=notes[(n+i)%notes.length]*(i?1:.5);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(m,now+.12);g.gain.exponentialRampToValueAtTime(.0001,now+3.5);o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+3.7)}n++};play();musicTimer=setInterval(play,3200)}catch(e){audioCtx=null}
}
function pop(){if(!audioCtx||!audioOn)return;const now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="triangle";o.frequency.setValueAtTime(170,now);o.frequency.exponentialRampToValueAtTime(55,now+.2);g.gain.setValueAtTime(.02,now);g.gain.exponentialRampToValueAtTime(.0001,now+.22);o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+.23)}
function toggleSound(){audioOn=!audioOn;$("#sound").textContent=audioOn?"♫":"×";if(audioCtx){audioOn?audioCtx.resume():audioCtx.suspend()}else if(audioOn)initAudio()}

function launch(){
  if(launched)return;launched=true;finishCode();initAudio();terminal.classList.add("exit");cinema.classList.add("active");cinema.setAttribute("aria-hidden","false");setupRain();setupDots();animationStarted=true;setShape("flower");sceneStarted=performance.now();requestAnimationFrame(render);
  setTimeout(()=>{terminal.remove();goScene(0)},950);
}
function nextScene(){if(sceneIndex===4){$("#answer").textContent="";$("#yes").disabled=false;$("#yes").textContent="我願意 ♥";goScene(0,true)}else goScene(sceneIndex+1,true)}
function sayYes(e){$("#answer").textContent=CONFIG.answer;e.currentTarget.textContent="故事開始了 ♥";e.currentTarget.disabled=true;fireworks.show(18);const r=e.currentTarget.getBoundingClientRect();for(let i=0;i<34;i++){const h=document.createElement("i");h.className="heart-fly";h.textContent=i%4?"♥":"✦";h.style.left=r.left+r.width/2+"px";h.style.top=r.top+r.height/2+"px";h.style.setProperty("--x",(-170+Math.random()*340)+"px");h.style.setProperty("--y",(-80-Math.random()*300)+"px");h.style.animationDelay=Math.random()*.25+"s";document.body.appendChild(h);setTimeout(()=>h.remove(),1900)}}

$("#question").textContent=CONFIG.question;$("#signature").textContent="— "+CONFIG.fromName;
$("#run").addEventListener("click",launch);$("#skipCode").addEventListener("click",finishCode);$("#next").addEventListener("click",nextScene);$("#sound").addEventListener("click",toggleSound);$("#yes").addEventListener("click",sayYes);
typeCode();
if(location.hash.startsWith("#preview")){setTimeout(launch,180);const target=location.hash.split("-")[1];setTimeout(()=>{const idx=target?SCENES.findIndex(s=>s.key===target):0;if(idx>=0){goScene(idx,true);setTimeout(()=>setShape(SCENES[idx].key,true),320)}},1500)}
