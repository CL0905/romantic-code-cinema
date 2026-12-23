/* ============================================================
   個人化設定：修改這裡即可更換稱呼與告白內容
   ============================================================ */
const CONFIG={
  toName:"最特別的你",
  fromName:"永遠偏向你的我",
  question:"你願意，和我一起寫接下來的故事嗎？",
  answer:"程式運行成功。從現在開始，我的每一個明天，都想多一個你。♥"
};

const codeLines=[
  "// rendering love from 22,000 luminous words...",
  "const you = await universe.find(\"the one\");",
  "const rose = new WordSculpture(\"love\");",
  "const cat = ASCII.create({ waitingFor: you });",
  "const bridge = Promise.connect(me, you);",
  "const mobius = Infinity.twist({ sides: 1 });",
  "",
  "for (const language of world.languages) {",
  "  rose.write(language.say(\"I love you\"));",
  "}",
  "",
  "while (tomorrow.exists) {",
  "  myHeart.choose(you);",
  "  fireworks.celebrate(ourStory);",
  "}",
  "",
  "if (you.pressRun) forever.begin();"
];

const SCENES=[
 {key:"rose",chapter:"01 · A ROSE MADE OF WORDS",title:"我把 22,000 次喜歡，寫成一朵玫瑰",body:"每一片花瓣，都是不同語言裡的「我愛你」。",duration:7600,scale:.35,spin:.22},
 {key:"cat",chapter:"02 · THE ONE WHO WAITS",title:"有一隻貓，替我在星光裡等你",body:"牠從一行一行的字元醒來，只想把思念交給你。",duration:6500,scale:.34,spin:.035},
 {key:"bridge",chapter:"03 · CONNECT",title:"我想陪你，走過每一座橋",body:"走過晴天、雨天，也走過那些看似普通，卻因你而閃亮的日常。",duration:6800,scale:.38,spin:.025},
 {key:"mobius",chapter:"04 · MÖBIUS ∞",title:"像莫比烏斯環一樣，愛沒有起點，也沒有終點",body:"沿著唯一的表面一直走，我們終究會再次相遇。",duration:7600,scale:.26,spin:.56},
 {key:"heart",chapter:"05 · ONE ANSWER",title:"如果心動能被寫成程式",body:"我的答案沒有例外、沒有分支——每一行都指向你。",duration:6500,scale:.34,spin:.24},
 {key:"final",chapter:"06 · FOREVER",title:"今晚的煙火，只為一個人綻放",body:"而那個人，是你。",duration:9000,scale:.34,spin:.18}
];

const $=s=>document.querySelector(s),TAU=Math.PI*2;
const terminal=$("#terminal"),cinema=$("#cinema"),codeEl=$("#code"),lineNums=$("#lineNums");
const art=$("#artCanvas"),actx=art.getContext("2d"),fx=$("#fxCanvas"),fctx=fx.getContext("2d");
let W=innerWidth,H=innerHeight,DPR=1,particles=[],sceneIndex=0,sceneStarted=0,sceneTimer=0;
let cancelled=false,launched=false,animationStarted=false,audioOn=true,audioCtx=null,musicTimer=null;
const glyphs=["love","愛","你","♥","I","YOU","0","1","{","}","<",">","/","*","+","=","∞","if","const","()",";","我愛你","te amo","사랑해","愛してる"];
const palette=["#ff2d8d","#ff64ad","#ff9dca","#ffd6e7","#ffffff","#70ffc2","#73dcff","#b68cff"];

function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function tokenLine(line){const re=/(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|for|of|while|if|new|await|true)\b)/g;let out="",last=0,m;while((m=re.exec(line))){out+=esc(line.slice(last,m.index));const t=m[0],c=t.startsWith("//")?"cm":t[0]==='"'||t[0]==="'"?"str":"kw";out+='<span class="'+c+'">'+esc(t)+'</span>';last=m.index+t.length}return out+esc(line.slice(last))}
function renderCode(done,partial,cursor=true){const a=done.concat(partial!==null?[partial]:[]);codeEl.innerHTML=a.map(tokenLine).join("\n")+(cursor?'<i class="cursor"></i>':"");lineNums.textContent=a.map((_,i)=>i+1).join("\n");codeEl.parentElement.scrollTop=codeEl.parentElement.scrollHeight}
async function typeCode(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return finishCode();const done=[],total=codeLines.reduce((n,l)=>n+l.length+1,0);let typed=0;for(const line of codeLines){let p="";for(const ch of line){if(cancelled)return;p+=ch;typed++;renderCode(done,p);$("#percent").textContent=Math.min(99,Math.round(typed/total*100))+"%";await new Promise(r=>setTimeout(r,6+Math.random()*14))}done.push(line);typed++;renderCode(done,null);await new Promise(r=>setTimeout(r,line?55:100))}finishCode()}
function finishCode(){cancelled=true;renderCode(codeLines,null,false);$("#percent").textContent="100%";$("#statusText").textContent="編譯完成 · 等待運行";$("#compileState").textContent="READY";$("#skipCode").hidden=true}

function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);for(const c of [art,fx]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);c.style.width=W+"px";c.style.height=H+"px"}actx.setTransform(DPR,0,0,DPR,0,0);fctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener("resize",resize,{passive:true});resize();
const rnd=(a=1,b=0)=>b+Math.random()*(a-b);
function point(x,y,z,color,g){return{x,y,z,color:color||palette[Math.floor(Math.random()*palette.length)],g:g??Math.floor(Math.random()*glyphs.length)}}

function roseTargets(n){const a=[],flower=Math.floor(n*.81),stem=Math.floor(n*.13),rings=[{petals:4,base:.03,len:.34,width:.18,lift:.7,drop:.05,color:"#ffd4e6"},{petals:7,base:.12,len:.56,width:.27,lift:.53,drop:.13,color:"#ff8abd"},{petals:11,base:.2,len:.78,width:.36,lift:.34,drop:.25,color:"#ff438f"}];for(let i=0;i<flower;i++){const ring=i<flower*.2?0:i<flower*.53?1:2,R=rings[ring],petal=Math.floor(Math.random()*R.petals),u=Math.pow(Math.random(),.78),v=(Math.random()*2-1),ang=petal*TAU/R.petals+ring*.33;const radial=R.base+R.len*u,width=R.width*Math.pow(Math.sin(Math.PI*Math.max(.02,u)),.7)*v;const x=radial*Math.cos(ang)+width*Math.cos(ang+Math.PI/2),z=(radial*Math.sin(ang)+width*Math.sin(ang+Math.PI/2))*.78;const curl=.09*Math.cos(v*Math.PI)*Math.sin(u*Math.PI);const y=.47+R.lift*(1-u)+curl-R.drop*u;a.push(point(x,y,z,R.color,Math.random()<.45?Math.floor(Math.random()*6):Math.floor(Math.random()*glyphs.length)))}for(let i=0;i<stem;i++){const t=i/Math.max(1,stem-1),ang=t*9;a.push(point(.023*Math.sin(ang),.43-t*1.85,.025*Math.cos(ang),i%5?"#54e49b":"#d2ffea",12))}while(a.length<n){const side=Math.random()<.5?-1:1,t=Math.random(),y=-.38-Math.random()*.72,x=side*(.08+.63*t),z=(Math.random()-.5)*.09;a.push(point(x,y+.2*Math.sin(t*Math.PI),z,"#5af0a7",Math.random()<.3?20:12))}return a}

function drawCatMask(c){const x=c.getContext("2d"),w=c.width,h=c.height,cx=w/2,s=w*.24,by=h*.63;x.lineCap="round";x.fillStyle="#fff";x.beginPath();x.ellipse(cx,by,s*.72,s*1.13,0,0,TAU);x.fill();x.beginPath();x.arc(cx,by-s*1.02,s*.72,0,TAU);x.fill();for(const side of[-1,1]){x.beginPath();x.moveTo(cx+side*s*.55,by-s*1.35);x.lineTo(cx+side*s*.92,by-s*2.05);x.lineTo(cx+side*s*.12,by-s*1.68);x.closePath();x.fill()}x.strokeStyle="#fff";x.lineWidth=s*.19;x.beginPath();x.moveTo(cx+s*.56,by+s*.34);x.bezierCurveTo(cx+s*1.45,by+s*.1,cx+s*1.53,by+s*1.08,cx+s*.78,by+s*1.03);x.stroke();x.globalCompositeOperation="destination-out";x.beginPath();x.ellipse(cx-s*.24,by-s*1.05,s*.09,s*.14,0,0,TAU);x.fill();x.beginPath();x.ellipse(cx+s*.24,by-s*1.05,s*.09,s*.14,0,0,TAU);x.fill();x.globalCompositeOperation="source-over"}
function drawBridgeMask(c){const x=c.getContext("2d"),w=c.width,h=c.height,y=h*.64,l=w*.07,r=w*.93,t1=w*.28,t2=w*.72,top=h*.31;x.lineCap="round";x.strokeStyle="#fff";x.lineWidth=8;x.beginPath();x.moveTo(l,y);x.lineTo(r,y);x.stroke();x.lineWidth=12;for(const t of[t1,t2]){x.beginPath();x.moveTo(t,y);x.lineTo(t,top);x.stroke();x.beginPath();x.moveTo(t-w*.055,top+h*.055);x.lineTo(t+w*.055,top+h*.055);x.stroke()}x.lineWidth=4;x.beginPath();x.moveTo(l,h*.49);x.bezierCurveTo(w*.15,h*.49,t1,h*.53,t1,top);x.bezierCurveTo(w*.36,h*.46,w*.44,h*.47,w*.5,h*.51);x.bezierCurveTo(w*.56,h*.47,w*.64,h*.46,t2,top);x.bezierCurveTo(t2,h*.53,w*.85,h*.49,r,h*.49);x.stroke();for(let i=0;i<28;i++){const px=l+(r-l)*i/27;x.beginPath();x.moveTo(px,h*.5+Math.abs(px-w/2)*.12);x.lineTo(px,y);x.stroke()}}
function maskTargets(kind,n){const c=document.createElement("canvas");c.width=420;c.height=720;kind==="cat"?drawCatMask(c):drawBridgeMask(c);const ctx=c.getContext("2d"),d=ctx.getImageData(0,0,c.width,c.height).data,pts=[];for(let y=0;y<c.height;y+=3)for(let x=0;x<c.width;x+=3)if(d[(y*c.width+x)*4+3]>30)pts.push([x,y]);for(let i=pts.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}const out=[];for(let i=0;i<n;i++){const p=pts[i%pts.length];let col=kind==="cat"?(Math.random()<.18?"#ff3d93":"#f8eefa"):(Math.random()<.24?"#6affc0":"#ff70b5");out.push(point((p[0]-210)/145,-(p[1]-390)/210,(Math.random()-.5)*.11,col))}return out}
function mobiusTargets(n){const a=[];for(let i=0;i<n;i++){const u=Math.random()*TAU,v=(Math.random()-.5)*.78;const x=(1+v*Math.cos(u/2))*Math.cos(u),z=(1+v*Math.cos(u/2))*Math.sin(u),y=v*Math.sin(u/2);const hue=(u/TAU);a.push(point(x,y,z,hue<.33?"#ff4da0":hue<.66?"#b983ff":"#62f8d0",[16,3,0,1][Math.floor(Math.random()*4)]))}return a}
function heartTargets(n){const a=[];for(let i=0;i<n;i++){const t=Math.random()*TAU,s=Math.sqrt(Math.random());const x=s*Math.pow(Math.sin(t),3)*1.18;const y=s*(.83*Math.cos(t)-.32*Math.cos(2*t)-.13*Math.cos(3*t)-.07*Math.cos(4*t));const z=(Math.random()-.5)*.45*(1-.4*s);a.push(point(x,y+.05,z,Math.random()<.18?"#fff1f7":Math.random()<.55?"#ff3b91":"#ff87bd",Math.random()<.3?10:Math.floor(Math.random()*glyphs.length)))}return a}
function makeTargets(kind,n){if(kind==="rose")return roseTargets(n);if(kind==="cat"||kind==="bridge")return maskTargets(kind,n);if(kind==="mobius")return mobiusTargets(n);return heartTargets(n)}
function setShape(kind,instant=false){const n=innerWidth<600?1350:1900,t=makeTargets(kind==="final"?"heart":kind,n);while(particles.length<n)particles.push({x:rnd(2,-2),y:rnd(2,-2),z:rnd(2,-2),tx:0,ty:0,tz:0,color:"#fff",g:0,phase:Math.random()*TAU});particles.length=n;particles.forEach((p,i)=>{const q=t[i];p.tx=q.x;p.ty=q.y;p.tz=q.z;p.color=q.color;p.g=q.g;if(instant){p.x=q.x;p.y=q.y;p.z=q.z}})}

function rotate(x,y,z,ay,ax){let c=Math.cos(ay),s=Math.sin(ay),x1=x*c-z*s,z1=x*s+z*c;c=Math.cos(ax);s=Math.sin(ax);return[x1,y*c-z1*s,y*s+z1*c]}
function drawParticles(now){actx.clearRect(0,0,W,H);const sc=SCENES[sceneIndex],elapsed=(now-sceneStarted)/1000,ay=elapsed*sc.spin,ax=sc.key==="mobius"?.45+.1*Math.sin(elapsed*.7):sc.key==="rose"?-.13:sc.key==="bridge"?.04:0;const centerY=H*(sc.key==="rose"?.57:sc.key==="cat"?.59:.57),scale=Math.min(W,H)*sc.scale;const list=[];for(const p of particles){p.x+=(p.tx-p.x)*.058;p.y+=(p.ty-p.y)*.058;p.z+=(p.tz-p.z)*.058;const r=rotate(p.x,p.y,p.z,ay+Math.sin(elapsed*.35)*.05,ax),depth=4.2-r[2],fac=4.2/depth;list.push({p,x:W/2+r[0]*scale*fac,y:centerY-r[1]*scale*fac,z:r[2],fac})}list.sort((a,b)=>a.z-b.z);actx.textAlign="center";actx.textBaseline="middle";actx.globalCompositeOperation="lighter";const glitchBand=Math.floor(now/130)%9;actx.font=(innerWidth<600?"5.6px":"6.6px")+" ui-monospace,Consolas,monospace";actx.shadowBlur=innerWidth<600?2:3;for(const q of list){const p=q.p,wave=Math.sin(now*.0018+p.phase)*.4,glitch=Math.floor(q.y/24)%9===glitchBand?Math.sin(now*.04+p.phase)*2.5:0;actx.globalAlpha=Math.max(.48,Math.min(1,.6+q.fac*.25));actx.fillStyle=p.color;actx.shadowColor=p.color;actx.fillText(glyphs[p.g],q.x+wave+glitch,q.y+wave*.3)}actx.globalAlpha=1;actx.shadowBlur=0;actx.globalCompositeOperation="source-over"}

const fireworks=(()=>{let sparks=[];const colors=["#ff4fa3","#ffb4d6","#ffd36e","#72f6ff","#b48cff","#fff"];function burst(x,y,big=true){const n=big?95:62,c=colors[Math.floor(Math.random()*colors.length)];for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.08,sp=1.5+Math.random()*(big?5:3.5);sparks.push({x,y,px:x,py:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,d:.009+Math.random()*.013,c,w:.6+Math.random()*1.5})}pop()}function draw(){fctx.globalCompositeOperation="destination-out";fctx.fillStyle="rgba(0,0,0,.18)";fctx.fillRect(0,0,W,H);fctx.globalCompositeOperation="lighter";sparks=sparks.filter(s=>s.life>0);for(const s of sparks){s.px=s.x;s.py=s.y;s.vy+=.035;s.vx*=.993;s.x+=s.vx;s.y+=s.vy;s.life-=s.d;fctx.globalAlpha=Math.max(0,s.life);fctx.strokeStyle=s.c;fctx.lineWidth=s.w;fctx.beginPath();fctx.moveTo(s.px,s.py);fctx.lineTo(s.x,s.y);fctx.stroke()}fctx.globalAlpha=1}return{draw,show(n=9){for(let i=0;i<n;i++)setTimeout(()=>burst(W*(.08+Math.random()*.84),H*(.12+Math.random()*.44),i%2===0),i*260)}}})();
function render(now){if(!animationStarted)return;drawParticles(now);fireworks.draw();$("#timelineFill").style.width=Math.min(100,(now-sceneStarted)/SCENES[sceneIndex].duration*100)+"%";requestAnimationFrame(render)}
function setupRain(){const words=["I love you","我愛你","愛してる","사랑해","te amo","je t’aime","ich liebe dich","const love=true;","forever.begin()","∞","花","貓","橋","煙火"];$("#codeRain").textContent=Array.from({length:260},()=>words[Math.floor(Math.random()*words.length)]).join("   ")}
function setupDots(){$("#sceneDots").innerHTML=SCENES.map(()=>"<i></i>").join("")}
function goScene(index){clearTimeout(sceneTimer);sceneIndex=(index+SCENES.length)%SCENES.length;const s=SCENES[sceneIndex],cap=$("#caption");cap.classList.add("out");setTimeout(()=>{$("#chapter").textContent=s.chapter;$("#sceneTitle").textContent=s.title;$("#sceneBody").textContent=s.body;$("#sceneCounter").textContent=String(sceneIndex+1).padStart(2,"0")+" / 06";cap.classList.remove("out")},240);document.querySelectorAll("#sceneDots i").forEach((d,i)=>d.classList.toggle("on",i===sceneIndex));$("#finalCard").classList.remove("show");$("#finalCard").setAttribute("aria-hidden","true");setShape(s.key);sceneStarted=performance.now();$("#timelineFill").style.width="0";if(sceneIndex===5){$("#next").textContent="重新播放 ↻";setTimeout(()=>fireworks.show(15),700);setTimeout(()=>{$("#finalCard").classList.add("show");$("#finalCard").setAttribute("aria-hidden","false")},2500)}else{$("#next").textContent="下一幕 ›";sceneTimer=setTimeout(()=>goScene(sceneIndex+1),s.duration)}}

function initAudio(){if(!audioOn||audioCtx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{audioCtx=new AC();const notes=[220,261.63,329.63,392,440];let n=0;const play=()=>{if(!audioCtx||!audioOn)return;const now=audioCtx.currentTime;for(const[i,m]of[[0,.022],[2,.01]]){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.value=notes[(n+i)%notes.length]*(i?1:.5);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(m,now+.12);g.gain.exponentialRampToValueAtTime(.0001,now+3.4);o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+3.5)}n++};play();musicTimer=setInterval(play,3100)}catch(e){audioCtx=null}}
function pop(){if(!audioCtx||!audioOn)return;const now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="triangle";o.frequency.setValueAtTime(170,now);o.frequency.exponentialRampToValueAtTime(55,now+.2);g.gain.setValueAtTime(.018,now);g.gain.exponentialRampToValueAtTime(.0001,now+.22);o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+.23)}
function toggleSound(){audioOn=!audioOn;$("#sound").textContent=audioOn?"♫":"×";if(audioCtx){audioOn?audioCtx.resume():audioCtx.suspend()}else if(audioOn)initAudio()}
function launch(){if(launched)return;launched=true;finishCode();initAudio();terminal.classList.add("exit");cinema.classList.add("active");cinema.setAttribute("aria-hidden","false");setupRain();setupDots();animationStarted=true;setShape("rose");sceneStarted=performance.now();requestAnimationFrame(render);setTimeout(()=>{terminal.remove();goScene(0)},900)}
function nextScene(){if(sceneIndex===5){$("#answer").textContent="";$("#yes").disabled=false;$("#yes").textContent="我願意 ♥";goScene(0)}else goScene(sceneIndex+1)}
function sayYes(e){$("#answer").textContent=CONFIG.answer;e.currentTarget.textContent="故事開始了 ♥";e.currentTarget.disabled=true;fireworks.show(20);const r=e.currentTarget.getBoundingClientRect();for(let i=0;i<38;i++){const h=document.createElement("i");h.className="heart-fly";h.textContent=i%4?"♥":"✦";h.style.left=r.left+r.width/2+"px";h.style.top=r.top+r.height/2+"px";h.style.setProperty("--x",(-180+Math.random()*360)+"px");h.style.setProperty("--y",(-90-Math.random()*310)+"px");h.style.animationDelay=Math.random()*.25+"s";document.body.appendChild(h);setTimeout(()=>h.remove(),1900)}}
$("#question").textContent=CONFIG.question;$("#signature").textContent="— "+CONFIG.fromName;$("#run").addEventListener("click",launch);$("#skipCode").addEventListener("click",finishCode);$("#next").addEventListener("click",nextScene);$("#sound").addEventListener("click",toggleSound);$("#yes").addEventListener("click",sayYes);typeCode();
if(location.hash.startsWith("#preview")){setTimeout(launch,120);const target=location.hash.split("-")[1];setTimeout(()=>{const idx=target?SCENES.findIndex(s=>s.key===target):0;if(idx>=0){goScene(idx);setTimeout(()=>setShape(SCENES[idx].key,true),300)}},1350)}
