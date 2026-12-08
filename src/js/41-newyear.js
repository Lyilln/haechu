/* =========================================================
   12/8 跨年：12/31 23:59:00 起全站倒數（最後 10 秒大數字），2027/1/1 00:00:00 整點煙火 50 秒
   ・煙火用 canvas：升空尾焰 → 爆開（牡丹、柳枝金雨、雙層環、棕櫚、閃爍星）、亮光照亮夜空、拖尾漸隱
   ・舊手機自動減量；開「減少動態效果」只放字不放煙火
   ・任何頁面都會出現（蓋在最上層），點右上角 × 可以關
   ========================================================= */
const NY_T=new Date(2027,0,1,0,0,0).getTime();
let NY=null;
function nyTick(){ const n=Date.now(), d=NY_T-n;
  if(d<=60e3&&d>0&&!NY) nyOpen("count");
  if(d<=0&&d>-50e3&&(!NY||NY.mode==="count")){ if(!NY) nyOpen("fire"); else nyFire(); }
  if(NY&&NY.mode==="count"){ const s=Math.ceil(d/1000), el=NY.el.querySelector(".ny-n"); if(el&&el.dataset.s!=s){ el.dataset.s=s; el.textContent=s>10?`00:${String(s).padStart(2,"0")}`:s; el.className="ny-n"+(s<=10?" big":""); void el.offsetWidth; el.classList.add("pop"); } } }
setInterval(nyTick,250);
function nyOpen(mode){ if(NY) return; const el=document.createElement("div"); el.className="ny"; el.innerHTML=`<canvas></canvas><div class="ny-c"><small>COUNTDOWN TO 2027</small><b class="ny-n"></b><p>全站一起倒數</p></div><div class="ny-h"><small>HAPPY NEW YEAR</small><b>2027</b><p>新年快樂</p></div><button class="ny-x" aria-label="關閉">×</button>`;
  document.body.appendChild(el); el.querySelector(".ny-x").onclick=nyClose; NY={el,mode:"count",P:[],R:[],t0:0,raf:0,last:0,flash:0};
  if(mode==="fire") nyFire(); }
function nyClose(){ if(!NY) return; cancelAnimationFrame(NY.raf); NY.el.remove(); NY=null; nyDone=1; }
let nyDone=0;
/* ---------- 煙火 ---------- */
function nyFire(){ if(!NY||NY.mode==="fire") return; NY.mode="fire"; NY.el.classList.add("on"); const cv=NY.el.querySelector("canvas"), g=cv.getContext("2d");
  const lo=/OS 1[0-5]_/.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<=2, dpr=Math.min(devicePixelRatio||1,lo?1.5:2), K=lo?.55:1;
  const fit=()=>{ cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; g.setTransform(dpr,0,0,dpr,0,0); }; fit(); addEventListener("resize",fit);
  const W=()=>innerWidth, H=()=>innerHeight, rnd=(a,b)=>a+Math.random()*(b-a);
  const PAL=[["#ffd98a","#fff3c8"],["#ff5f7e","#ffc2cf"],["#b59cff","#efe6ff"],["#7fd8ff","#e6f8ff"],["#ffffff","#fff8e6"],["#ff9a3c","#ffe0b8"],["#6ff2c2","#e3fff5"]];
  const red=matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P=NY.P, R=NY.R;
  function launch(x,type){ const p=PAL[Math.random()*PAL.length|0]; R.push({x,y:H()+10,vx:rnd(-.6,.6),vy:-rnd(H()*.0135,H()*.0165),ty:rnd(H()*.12,H()*.42),c:p,type:type||["peony","peony","willow","ring","palm","crackle","double"][Math.random()*7|0],trail:[]}); }
  function burst(r){ const n=Math.round(({peony:110,willow:90,ring:70,palm:16,crackle:80,double:120}[r.type]||100)*K), sp=rnd(4,5.6)*Math.min(1.4,W()/390);
    NY.flash=Math.min(1,NY.flash+.55); NY.fx=r.x; NY.fy=r.y; NY.fc=r.c[0];
    const add=(vx,vy,o)=>P.push({x:r.x,y:r.y,vx,vy,life:o.life||rnd(70,100),age:0,c:o.c||r.c[0],c2:r.c[1],drag:o.drag||.975,grav:o.grav||.045,size:o.size||rnd(1.6,2.8),tw:o.tw||0,trail:o.trail||0,hist:[],sub:o.sub||0});
    if(r.type==="ring"){ const tilt=rnd(.35,.8), rot=rnd(0,Math.PI); for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, x=Math.cos(a)*sp, y=Math.sin(a)*sp*tilt; add(x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot),{life:80}); } }
    else if(r.type==="palm"){ for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+rnd(-.1,.1); add(Math.cos(a)*sp*1.25,Math.sin(a)*sp*1.25-1,{life:110,c:"#ffd98a",grav:.06,trail:10,size:2.6,drag:.97}); } }
    else if(r.type==="willow"){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, s=Math.sqrt(Math.random())*sp*1.05; add(Math.cos(a)*s,Math.sin(a)*s,{life:rnd(140,180),c:"#ffcf6e",drag:.985,grav:.022,trail:14,size:1.6}); } }
    else { for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, s=(r.type==="peony"?Math.cbrt(Math.random()):Math.sqrt(Math.random()))*sp; add(Math.cos(a)*s,Math.sin(a)*s,{tw:r.type==="crackle"?1:Math.random()<.25?1:0,trail:r.type==="peony"?4:0,sub:r.type==="crackle"&&Math.random()<.3?1:0}); }
      if(r.type==="double"){ for(let i=0;i<n*.5;i++){ const a=Math.random()*Math.PI*2, s=Math.cbrt(Math.random())*sp*.55; add(Math.cos(a)*s,Math.sin(a)*s,{c:"#ffffff",life:60,size:1.3}); } } } }
  /* 節目單：倒數歸零先 5 顆齊放，之後越來越密，最後 10 秒大結局 */
  const sched=[]; const at=(t,fn)=>sched.push([t,fn]);
  at(0,()=>{ [.2,.35,.5,.65,.8].forEach((f,i)=>launch(W()*f,i===2?"double":"peony")); });
  for(let t=1.4;t<38;t+=rnd(.35,.9)) at(t,()=>launch(rnd(W()*.12,W()*.88)));
  for(let t=38;t<46;t+=.18) at(t,()=>launch(rnd(W()*.08,W()*.92),Math.random()<.4?"willow":undefined));
  at(46.5,()=>{ for(let i=0;i<7;i++) launch(W()*(.1+i*.13),"willow"); });
  NY.t0=performance.now(); let si=0;
  const loop=now=>{ if(!NY) return; const t=(now-NY.t0)/1000;
    while(si<sched.length&&sched[si][0]<=t){ if(!red) sched[si][1](); si++; }
    if(t>2) NY.el.classList.add("hny");
    g.globalCompositeOperation="destination-out"; g.fillStyle="rgba(0,0,0,.18)"; g.fillRect(0,0,W(),H());
    g.globalCompositeOperation="lighter";
    if(NY.flash>.01){ const gr=g.createRadialGradient(NY.fx,NY.fy,0,NY.fx,NY.fy,Math.max(W(),H())*.7); gr.addColorStop(0,NY.fc+"40"); gr.addColorStop(1,"rgba(0,0,0,0)"); g.globalAlpha=NY.flash*.6; g.fillStyle=gr; g.fillRect(0,0,W(),H()); g.globalAlpha=1; NY.flash*=.86; }
    for(let i=R.length-1;i>=0;i--){ const r=R[i]; r.x+=r.vx; r.y+=r.vy; r.vy*=.985; r.vy+=.05;
      g.fillStyle=r.c[1]; g.beginPath(); g.arc(r.x,r.y,1.8,0,7); g.fill();
      for(let k=0;k<2;k++){ g.fillStyle="rgba(255,210,150,"+rnd(.2,.6)+")"; g.fillRect(r.x+rnd(-1.5,1.5),r.y+rnd(2,10),1.2,1.2); }
      if(r.y<=r.ty||r.vy>=-.6){ burst(r); R.splice(i,1); } }
    for(let i=P.length-1;i>=0;i--){ const p=P[i]; p.age++; p.vx*=p.drag; p.vy=p.vy*p.drag+p.grav; p.x+=p.vx; p.y+=p.vy;
      const k=1-p.age/p.life; if(k<=0){ if(p.sub){ for(let j=0;j<6;j++){ const a=Math.random()*7; P.push({x:p.x,y:p.y,vx:Math.cos(a)*1.4,vy:Math.sin(a)*1.4,life:22,age:0,c:"#fff3c8",c2:"#fff",drag:.92,grav:.03,size:1.1,tw:1,trail:0,hist:[]}); } } P.splice(i,1); continue; }
      if(p.trail){ p.hist.push(p.x,p.y); if(p.hist.length>p.trail*2) p.hist.splice(0,2); g.strokeStyle=p.c; g.globalAlpha=k*.55; g.lineWidth=p.size*.8; g.beginPath(); g.moveTo(p.hist[0],p.hist[1]); for(let j=2;j<p.hist.length;j+=2) g.lineTo(p.hist[j],p.hist[j+1]); g.stroke(); }
      const a=p.tw?(Math.random()<.5?k:k*.15):k; g.globalAlpha=a; g.fillStyle=p.age<6?p.c2:p.c; g.beginPath(); g.arc(p.x,p.y,p.size*(.6+.4*k),0,7); g.fill(); }
    g.globalAlpha=1;
    if(t>50&&!P.length&&!R.length){ NY.el.classList.add("end"); setTimeout(nyClose,2500); return; }
    NY.raf=requestAnimationFrame(loop); };
  NY.raf=requestAnimationFrame(loop); }
/* 管理員預覽：在主控台打 nyPreview() 或從示範按鈕叫 */
function nyPreview(){ nyClose(); nyDone=0; nyOpen("count"); NY.el.querySelector(".ny-n").textContent=3; setTimeout(()=>{ if(NY) NY.el.querySelector(".ny-n").textContent=2; },800); setTimeout(()=>{ if(NY) NY.el.querySelector(".ny-n").textContent=1; },1600); setTimeout(nyFire,2400); }
