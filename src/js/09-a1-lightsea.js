/* HAECHU｜選秀、燈海、節奏遊戲 */
/* =========================================================
   SURVIVAL PROJECT（選秀宇宙）：先做好內容，管理員在 FOC 決定要不要開放
   ・每天 3 票免費，投給心儀的練習生，幫他衝向 PAK
   ========================================================= */
/* 11/17 選秀改版：整個搬到 31-survival.js（一季：招募 → 第一輪 → 第二輪 → 決賽 → 出道準備 → 限定團體出道） */

/* =========================================================
   應援棒玩法（燈海）
   ・藝人當燈控師：換全場顏色、切效果、下指令（一起揮／亮白燈／排字／全場任務）
   ・粉絲有自己的座位；揮棒累積熱度；應援口號節奏挑戰
   ・燈海待滿 20 秒，離開時拿到出席票根
   ========================================================= */
const LS_FX={breath:"呼吸",wave:"波浪",flash:"閃爍",rainbow:"彩虹"};
const LS_COLORS=["#C7AEFF","#F9A8D4","#93C5FD","#FDE68A","#86EFAC","#FFFFFF","#F472B6"];
function lsCtl(patch){ const ls=lightsea(); if(!ls) return; if(patch.fx) patch={...patch,fxTs:Date.now()}; const ctl=S.get(K.lightsea,null); S.set(K.lightsea,{...(ctl&&ctl.cid===ls.cid?ctl:{}),cid:ls.cid,...patch}); }
function lsCmd(type,extra={}){ lsCtl({cmd:{type,ts:Date.now(),until:Date.now()+(type==="mission"?30e3:type==="text"?15e3:10e3),...extra}}); }
const activeCmd=()=>{ const ls=lightsea(), c=ls&&ls.cmd; return c&&c.until>Date.now()?c:null; };

const curConcert=()=>(ui.lsDemo&&ui.lsDemo.own&&ui.lsDemo.endTs>Date.now()?ui.lsDemo:null)||liveConcert()||(ui.lsDemo&&ui.lsDemo.endTs>Date.now()?ui.lsDemo:null);
const canCtl=(c,mid)=>!c||c.demo||!c.host||c.host===mid||c.co===mid;
const ccItDur=x=>x.tk?x.tk*1000:((trackOf(x.sid)||{dur:180}).dur||180)*1000;   /* 歌單一項多長（tk＝說話時間，09c） */
function ccTimeline(c){ if(!c||!c.setlist||!c.setlist.length) return null; const n=Math.max(Date.now(),c.lead||0), L=c.setlist, tot=L.filter(x=>x.sid).length; let t=c.startTs, sn=0;
  for(let i=0;i<L.length;i++){ const it=L[i], d=ccItDur(it); if(it.sid) sn++; if(n<t+d) return {i,it,sn,cur:it.tk?null:{sid:it.sid,at:t},talk:it.tk&&n>=t?{at:t,end:t+d}:null,ia:i<(c.nIa||0),ch:it.ch!==0,total:tot,next:L.slice(i+1).find(x=>x.sid)||null}; t+=d; }
  return {i:L.length,it:null,sn,cur:null,talk:null,ia:false,total:tot,ch:true,done:true,next:null}; }

/* 燈海 3D：從舞台看出去的整個場館，幾千支應援棒一階一階排上去
   ・顏色、呼吸／閃爍／波浪／彩虹、亮白燈、排字、揮棒熱度（SEA.boost）、燈暗（dim）全部跟著燈控台
   ・webgl-noise 讓每一支的亮度有自然的起伏，不會整片一模一樣
   ・先照原本的 2D 畫，three.js 載好再換成 3D；不支援 WebGL 就一直用 2D */
function seaRun(cv,color){ seaRun2D(cv,color); if(!cv||!C3.gl()) return; loadThree().then(()=>{ if(!cv.isConnected) return; try{ sea3D(cv,color); }catch(e){ console.warn("sea3D",e); } }).catch(()=>{}); }
function sea3D(old,color){
  const cv=document.createElement("canvas"); cv.className=old.className; cv.setAttribute("aria-hidden","true");
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true,powerPreference:"high-performance"}), dpr=Math.min(2,devicePixelRatio||1); R.setClearColor(0x000000,0); R.setPixelRatio(dpr);
  old.replaceWith(cv);
  const sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(50,1,.1,120);
  const pos=[], grid=[], ph=[], ROWS=34;
  for(let r=0;r<ROWS;r++){ const rad=7.5+r*.6, y=r*.36, A=1.18, n=Math.round(rad*A*2/.3);
    for(let i=0;i<n;i++){ const u=(i+.5+(Math.random()-.5)*.6)/n, a=(u-.5)*2*A, j=(Math.random()-.5)*.2; pos.push(Math.sin(a)*(rad+j),y+(Math.random()-.5)*.14,-Math.cos(a)*(rad+j)); grid.push(u,r/(ROWS-1)); ph.push(Math.random()*6.2832); } }
  const N=ph.length, mk=new Float32Array(N), g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("aGrid",new THREE.Float32BufferAttribute(grid,2)); g.setAttribute("aPh",new THREE.Float32BufferAttribute(ph,1)); g.setAttribute("aMask",new THREE.BufferAttribute(mk,1));
  const U={uT:{value:0},uCol:{value:new THREE.Color(color||"#C7AEFF")},uFx:{value:0},uBoost:{value:0},uDim:{value:1},uWhite:{value:0},uMask:{value:0},uPx:{value:dpr},uH:{value:300},uPal:{value:LS_COLORS.map(h=>new THREE.Color(h))}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:`attribute vec2 aGrid; attribute float aPh; attribute float aMask;
      uniform float uT; uniform float uFx; uniform float uBoost; uniform float uDim; uniform float uWhite; uniform float uMask; uniform float uPx; uniform float uH; uniform vec3 uCol; uniform vec3 uPal[7];
      varying vec3 vCol; varying float vA;
      ${C3_NOISE}
      void main(){
        vec3 p=position; float sw=sin(uT*(0.9+fract(aPh)*1.4)+aPh);
        float hold=uMask>0.5?0.12:1.0; p.x+=sw*0.07*(1.0+uBoost*2.5)*hold; p.y+=abs(sw)*0.05*(1.0+uBoost*3.0)*hold;
        float gx=aGrid.x, gy=aGrid.y, a;
        if(uFx<0.5) a=0.3+0.3*(0.5+0.5*sin(uT*2.3+aPh))+0.25*max(0.0,sin(uT*1.7-gx*7.0));
        else if(uFx<1.5) a=sin(uT*9.0+aPh*0.2)>0.0?0.85:0.12;
        else if(uFx<2.5) a=0.15+0.8*max(0.0,sin(uT*2.4-gx*9.0+gy*2.0));
        else a=0.45+0.35*(0.5+0.5*sin(uT*2.0+aPh));
        a+=0.14*snoise(vec3(gx*6.0,gy*5.0,uT*0.45));
        vec3 c=uCol;
        if(uFx>2.5){ float k=mod(floor(gx*6.0+uT*0.8),7.0); for(int i=0;i<7;i++){ if(abs(float(i)-k)<0.5) c=uPal[i]; } }
        if(uWhite>0.5) c=vec3(1.0);
        float big=1.0;
        if(uMask>0.5){ if(aMask>0.5){ a=0.95+0.05*sin(uT*5.0); c=vec3(1.0); big=1.2; } else a=0.035; }
        a=clamp(min(1.0,a+0.5*uBoost)*uDim,0.0,1.0);
        vCol=c; vA=a;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv;
        gl_PointSize=uPx*uH*0.26*big/(-mv.z);
      }`,
    fragmentShader:`varying vec3 vCol; varying float vA;
      void main(){ vec2 q=gl_PointCoord-0.5; float d=length(q); if(d>0.5) discard;
        float glow=exp(-d*d*14.0), core=smoothstep(0.16,0.0,d);
        vec3 c=(vCol*glow+vec3(1.0)*core*0.85)*vA; gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))); }`});
  sc.add(new THREE.Points(g,mat));
  const dotG=new THREE.BufferGeometry(), U2={uT:{value:0},uSz:{value:4}};
  const dots=new THREE.Points(dotG,new THREE.ShaderMaterial({uniforms:U2,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aPh; uniform float uT; uniform float uSz; varying float vA; void main(){ vA=0.82+0.18*sin(uT*4.0+aPh); gl_Position=vec4(position.xy,0.0,1.0); gl_PointSize=uSz; }`,
    fragmentShader:`varying float vA; void main(){ vec2 q=gl_PointCoord-0.5; float d=length(q); if(d>0.5) discard; float a=(exp(-d*d*10.0)*0.75+smoothstep(0.22,0.0,d))*vA; gl_FragColor=vec4(vec3(a),a); }`}));
  dots.frustumCulled=false; dots.visible=false; sc.add(dots);
  /* 11/17 排字變清楚：字撐滿整片觀眾席（以前只佔後面幾排，中文會糊成一團），字型加粗描邊，排字時應援棒幾乎不晃 */
  const textMask=(txt,MW,MH)=>{ const c=document.createElement("canvas"); c.width=MW; c.height=MH; const x=c.getContext("2d"), F='"PingFang TC","Noto Sans TC","Heiti TC",sans-serif';
    let fs=MH*.86; x.font=`900 ${fs}px ${F}`; const w=x.measureText(txt).width; if(w>MW*.94) fs*=MW*.94/w; x.font=`900 ${fs}px ${F}`;
    x.fillStyle=x.strokeStyle="#fff"; x.lineWidth=/[\u3000-\u9fff\uac00-\ud7af]/.test(txt)?0:fs*.04; x.lineJoin="round"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(txt,MW/2,MH*.53); if(x.lineWidth>0) x.strokeText(txt,MW/2,MH*.53); return x.getImageData(0,0,MW,MH).data; };
  let maskKey=null, raf=0, W0=0, H0=0; const t0=performance.now();
  const done=()=>{ cancelAnimationFrame(raf); try{ g.dispose(); mat.dispose(); dotG.dispose(); dots.material.dispose(); R.dispose(); if(R.forceContextLoss) R.forceContextLoss(); }catch(e){} };
  (function f(now){ if(!cv.isConnected){ done(); return; } raf=requestAnimationFrame(f);
    const W=cv.clientWidth, H=cv.clientHeight; if(!W||!H) return; if(W!==W0||H!==H0){ W0=W; H0=H; R.setSize(W,H,false); cam.aspect=W/H; cam.updateProjectionMatrix(); U.uH.value=H; }
    const t=(now-t0)/1000, ls=lightsea(), cmd=activeCmd(), cue=typeof lsCue==="function"?lsCue():null, fx=cue?cue.fx:ls&&ls.fx||"breath";
    SEA.dim=cue?cue.dim:1; SEA.boost*=.965;
    U.uT.value=t; U.uCol.value.set(SEA.color||color||"#C7AEFF"); U.uFx.value=({breath:0,flash:1,wave:2,rainbow:3})[fx]??0; U.uBoost.value=SEA.boost; U.uDim.value=SEA.dim==null?1:SEA.dim; U.uWhite.value=cmd&&cmd.type==="white"?1:0;
    const txt=cmd&&cmd.type==="text"?cmd.text:"", mkey=txt&&txt+"|"+W+"x"+H; if(mkey!==maskKey){ maskKey=mkey; U.uMask.value=txt?1:0;
      if(txt){ const v=new THREE.Vector3(), P=new Float32Array(N*2); let x0=1,x1=-1,y0=1,y1=-1; cam.position.set(0,1.5,3); cam.lookAt(0,3.6,-14); cam.updateMatrixWorld();   /* 照畫面上看到的位置排字，手機直拿也不會切到 */
        for(let i=0;i<N;i++){ v.set(pos[i*3],pos[i*3+1],pos[i*3+2]).project(cam); const px=v.x, py=v.y; P[i*2]=px; P[i*2+1]=py; if(Math.abs(px)<=1&&Math.abs(py)<=1){ if(px<x0) x0=px; if(px>x1) x1=px; if(py<y0) y0=py; if(py>y1) y1=py; } }
        { const mx=(x1-x0)*.04, my=(y1-y0)*.06; x0+=mx; x1-=mx; y0+=my; y1-=my; }
        const bw=(x1-x0)*W, bh=(y1-y0)*H, MW=240, MH=Math.max(40,Math.min(240,Math.round(MW*bh/bw))), m=textMask(txt,MW,MH);
        for(let i=0;i<N;i++){ const mx=Math.floor((P[i*2]-x0)/(x1-x0+1e-6)*MW), my=Math.floor((y1-P[i*2+1])/(y1-y0+1e-6)*MH); mk[i]=mx>=0&&mx<MW&&my>=0&&my<MH&&m[(my*MW+mx)*4+3]>80?1:0; } g.attributes.aMask.needsUpdate=true;
        /* 應援棒本身數量有限，中文筆畫會斷；再照字型鋪一層排得整整齊齊的小燈點，字就清楚了 */
        const st=Math.max(3.4,bw/96), CW=Math.round(bw/st), CH=Math.round(bh/st), m2=textMask(txt,CW,CH), dp=[], dph=[];
        for(let yy=0;yy<CH;yy++) for(let xx=0;xx<CW;xx++) if(m2[(yy*CW+xx)*4+3]>110){ dp.push(x0+(xx+.5)/CW*(x1-x0)+(Math.random()-.5)*.25/CW,y1-(yy+.5)/CH*(y1-y0),0); dph.push(Math.random()*6.2832); }
        dotG.setAttribute("position",new THREE.Float32BufferAttribute(dp,3)); dotG.setAttribute("aPh",new THREE.Float32BufferAttribute(dph,1)); dotG.setDrawRange(0,dph.length); U2.uSz.value=st*.95*dpr; }
      dots.visible=!!txt; } U2.uT.value=t;
    const cs=txt?.15:1; cam.position.set(Math.sin(t*.13)*.3*cs,1.5+Math.sin(t*.21)*.08*cs,3); cam.lookAt(0,3.6,-14);
    R.render(sc,cam); })(t0);
}
/* 燈海畫布（2D）：顏色、效果、排字、自己的座位都畫在這裡 */
function seaRun2D(cv,color){
  const ctx=cv.getContext("2d"), dots=Array.from({length:380},()=>{ const d=Math.pow(Math.random(),.8); return {x:Math.random(),d,ph:Math.random()*6.28,sp:.8+Math.random()*1.6}; }).sort((a,b)=>a.d-b.d);
  const t0=performance.now(); let maskKey="", mask=null;
  const textMask=(txt,W,H)=>{ const c=document.createElement("canvas"); c.width=200; c.height=100; const x=c.getContext("2d"); x.fillStyle="#fff"; x.font="900 64px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(txt,100,52,190); return x.getImageData(0,0,200,100).data; };
  (function f(now){
    if(!cv.isConnected) return;
    const dpr=Math.min(2,devicePixelRatio||1), W=cv.clientWidth*dpr, H=cv.clientHeight*dpr; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
    const t=(now-t0)/1000, ls=lightsea(), cmd=activeCmd(), cue=typeof lsCue==="function"?lsCue():null, fx=cue?cue.fx:ls&&ls.fx||"breath", baseCol=SEA.color||color; SEA.dim=cue?cue.dim:1;
    ctx.clearRect(0,0,W,H); ctx.globalCompositeOperation="lighter"; SEA.boost*=.965;
    const white=cmd&&cmd.type==="white", txt=cmd&&cmd.type==="text"?cmd.text:"";
    if(txt!==maskKey){ maskKey=txt; mask=txt?textMask(txt):null; }
    for(const p of dots){
      const y=H*(.5+.5*p.d), x=W*p.x+Math.sin(t*p.sp+p.ph)*4*dpr*(1+SEA.boost*2), r=(1.2+p.d*4.2)*dpr;
      let a, col=white?"255,255,255":hex2rgbArr(fx==="rainbow"?LS_COLORS[Math.floor((p.x*6+t*.8))%LS_COLORS.length]:baseCol);
      if(fx==="flash") a=(Math.sin(t*9+p.ph*.2)>0?.85:.12); else if(fx==="wave") a=.15+.8*Math.max(0,Math.sin(t*2.4-p.x*9+p.d*2)); else a=.3+.3*(.5+.5*Math.sin(t*2.3+p.ph))+.25*Math.max(0,Math.sin(t*1.7-p.x*7));
      if(mask){ const mx=Math.floor(p.x*200), my=Math.floor(((y/H)-.5)/.5*100); const on=mx>=0&&mx<200&&my>=0&&my<100&&mask[(my*200+mx)*4+3]>80; a=on?1:.06; if(on) col="255,255,255"; }
      a=Math.min(1,a+.5*SEA.boost)*(.35+.65*p.d)*(SEA.dim==null?1:SEA.dim);
      const g=ctx.createRadialGradient(x,y,0,x,y,r*3); g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(.25,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*3,0,7); ctx.fill();
    }
    if(mask){ const step=3, pulse=.75+.25*Math.sin(t*5);   // 排字：把字型的點直接畫亮，遠看就是一排字
      for(let gy=0;gy<100;gy+=step) for(let gx=0;gx<200;gx+=step){ if(mask[(gy*200+gx)*4+3]<=80) continue;
        const x=W*(.08+.84*gx/200), y=H*(.2+.42*gy/100), r=(1.8+1.6*gy/100)*dpr, gg=ctx.createRadialGradient(x,y,0,x,y,r*3);
        gg.addColorStop(0,`rgba(255,255,255,${pulse})`); gg.addColorStop(.35,`rgba(${hex2rgbArr(baseCol)},${pulse*.8})`); gg.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(x,y,r*3,0,7); ctx.fill(); } }
    ctx.globalCompositeOperation="source-over"; requestAnimationFrame(f);
  })(t0);
}
/* 粉絲端：每 0.4 秒跟著燈控台走 */
let ccTimer=null;
function ccTick(){
  const box=layer.querySelector(".concert2"); if(!box){ clearInterval(ccTimer); return; } rgSync();
  const ls=lightsea(), cmd=activeCmd(), el=layer.querySelector(".concert-ls"), base=box.dataset.glow;
  const col=cmd&&cmd.type==="white"?"#FFFFFF":ls&&ls.color?ls.color:base; SEA.color=col;
  if(el&&el._ls&&!el._ls._dk&&el._ls._col!==col){ el._ls._col=col; el._ls.set("glow",col); }
  if(el&&el._ls){ const cue=typeof lsCue==="function"?lsCue():null, fx=cue?cue.fx:ls&&ls.fx; el._ls.set("pulse",fx==="flash"?2:fx==="wave"?1:3); const dk=cue&&cue.dim<.3; if(el._ls._dk!==dk){ el._ls._dk=dk; el._ls.set("glow",dk?"#2A2430":col); el._ls._col=dk?"#2A2430":col; } }
  { const nw=document.getElementById("ccNow"); if(nw&&!box.classList.contains("cc3")){ const tl=ls&&ls.tl; nw.textContent=tl?(tl.done?"演出結束，謝謝大家":`${tl.ia?"互動中":"純放中"}・現在播放《${trackName(tl.cur.sid)}》`):""; } }
  { const bb=document.getElementById("ccBd"); if(bb){ const tl=ls&&ls.tl; bb.hidden=!(!tl||tl.ia); } }
  const ban=document.getElementById("ccCmd"), k=cmd?cmd.ts:"";
  if(ban&&ban.dataset.k!==String(k)){ ban.dataset.k=k; const tx=!cmd?"":cmd.type==="wave"?"一起揮，手燈舉高":cmd.type==="white"?"全場亮白燈":cmd.type==="mission"?"30 秒，一起把這條揮滿":""; if(cmd&&cmd.type==="text"||!cmd&&ban.dataset.w) return ccTickMis(cmd,ban); ban.className="cc3-cmd"+(tx?" on":""); if(tx) ban.innerHTML=tx;
    if(cmd&&cmd.type==="mission"){ ui.misBase=ui.swings||0; ui.misDone=false; } }
  ccTickMis(cmd,ban);
}
function ccTickMis(cmd,ban){ const mb=document.getElementById("ccMis");
  if(mb){ if(cmd&&cmd.type==="mission"&&ui.misHide!==cmd.ts){ const st0=!!layer.querySelector(".concert2.stage"), mine=st0?0:(ui.swings||0)-(ui.misBase||0), v=Math.min(cmd.target,ccMission(cmd,mine)+((lightsea()||{}).demo&&!(lightsea()||{}).own?1:0)*Math.floor(cmd.target*Math.min(1,(Date.now()-cmd.ts)/16e3)));   /* 真的加總在場每個人揮的，不灌水 */
      mb.hidden=false; mb.querySelector("i").style.width=(v/cmd.target*100)+"%"; mb.querySelector("b").textContent=`${fmt(v)}／${fmt(cmd.target)}${st0?"":`　你揮了 ${mine} 下`}`;
      if(v>=cmd.target&&!ui.misDone){ ui.misDone=true; const cc=typeof curConcert==="function"&&curConcert(), got=cc&&cc.own&&(!cc.run||cc.view)?0:fanEarn("ccmis",20,{once:"ccm_"+((cc&&(cc.run||cc.id))||new Date().toISOString().slice(0,10)),why:"演唱會現場任務達成",quiet:1}); if(CC.st){ CC.st.confetti(); CC.st.sparks(3); CC.st.ripple(1.4); } if(ban) ban.innerHTML=got?"揮滿了，+20 積分":"揮滿了"; setTimeout(()=>{ const c=activeCmd(); if(c&&c.ts===cmd.ts&&ban){ ban.classList.remove("on"); mb.hidden=true; ui.misHide=cmd.ts; } },3500); }   /* 11/23 積分表：一場一次，記到 App 自動加分紀錄 */ }
    else mb.hidden=true; }
}
function concertOn(){
  const ls=lightsea(); if(!ls){ toast("現在沒有演唱會，演唱會時間到了才能進燈海喔"); return; } if(!ls.demo&&!tourGate()) return; audioUnlock();
  const gid0=ls.gid, own=hasStick(gid0), gid=own?gid0:"generic", g=groupOf(gid0), ds=stickOf(gid), glow=ds.glow||GRADS[g.g%GRADS.length][0];
  ui.ccCount=1; ui.swings=0; ui.heat=0; ui.ccStart=Date.now(); ui.ccGroup=gid0;
  layer.innerHTML=`<div class="concert2" role="dialog" aria-label="應援棒模式" data-glow="${glow}">
    <span class="cc-sky" style="background:radial-gradient(120% 70% at 50% 105%,${glow}66,transparent 60%),radial-gradient(80% 50% at 50% -10%,${glow}33,transparent 70%),linear-gradient(#0B0820,#140B2E 55%,#1E0F3A)"></span>
    <span class="cc-beam b1" style="background:linear-gradient(${glow}aa,transparent 75%);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)"></span><span class="cc-beam b2" style="background:linear-gradient(#ffffffaa,transparent 70%);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)"></span>
    <canvas class="cc-sea"></canvas>
    <header class="cc-top"><button class="cc-x" data-a="concertOff" aria-label="關閉應援棒模式">${XI}</button><button class="cc-x cc-more" data-a="ccMenu" aria-label="更多" style="position:absolute;right:14px;top:calc(env(safe-area-inset-top,0px) + 12px)">⋯</button>
      <div class="cc-t"><span class="cc-pill"><i></i>${esc(g.name)}・${esc(ls.title)}</span><b>${own?esc(g.name)+" 官方應援棒":"通用應援棒"}</b><small id="ccCount">${fmt(ui.ccCount)} 人一起亮燈</small><span class="cc-seat">${fsWhen(ls.endTs).split(" ")[1]} 結束</span><small id="ccNow"></small></div></header>
    <div id="ccCmd" class="cc-cmd"></div><div id="ccInv" class="cc-cmd show" style="margin-top:58px" hidden><span>音樂挑戰開始</span><button data-a="rgJoin" style="margin-left:10px;padding:2px 12px;border-radius:8px;background:#fff;color:#3C3489;font-weight:700">加入</button></div>
    <div id="ccMis" class="cc-mis" hidden><i></i><b></b></div><button id="ccBd" class="cc-bd" data-a="bdOpen" hidden>🪧 舉牌</button>
    <div class="ls-box concert-ls" data-ls="${gid}" data-o="swing,bright,pulse,still"></div>
    <div class="cc-heat"><span>熱度</span><i><u id="ccHeat"></u></i></div>
    <div class="cc-foot"><p class="cc-hint">左右拖動揮舞・上下拖動前後搖擺</p><div class="cc-fb"><button class="cc-chant" data-a="bdOpen">🪧 舉應援板</button><button class="cc-chant" data-a="chantStart">🎵 應援口號挑戰</button><button class="cc-chant cc-lv" data-a="rgLv">音樂難度：${rgLv()==="easy"?"輕鬆":"普通"}</button></div></div>
    <div id="chant" class="chant" hidden></div>
  </div>`;
  mountSticks(layer); seaRun(layer.querySelector(".cc-sea"),glow);
  clearInterval(ccTimer); ccTimer=setInterval(ccTick,400); ccTick();
  clearInterval(concertTimer); concertTimer=setInterval(()=>{
    const c=document.getElementById("ccCount"); if(!c){ clearInterval(concertTimer); return; } c.textContent=fmt(ui.ccCount)+" 人一起亮燈"; },1500);
}

/* ===== 藝人端：走進演唱會現場（手上拿的是麥克風；燈海裡會隨機舉起粉絲的應援板） ===== */

function artStageOn(){
  const s=session(), mid=s.member||uniMe(), ls=lightsea(); if(!ls){ toast("現在沒有演唱會"); return; }
  const g=groupOf(ls.gid), glow=GRADS[g.g%GRADS.length][0], cc=curConcert();
  ui.stMid=mid; ui.ccCount=1;
  layer.innerHTML=`<div class="concert2 stage" role="dialog" aria-label="演唱會現場" data-glow="${glow}">
    <span class="cc-sky" style="background:radial-gradient(120% 70% at 50% 105%,${glow}66,transparent 60%),radial-gradient(80% 50% at 50% -10%,${glow}33,transparent 70%),linear-gradient(#0B0820,#140B2E 55%,#1E0F3A)"></span>
    <span class="cc-beam b1" style="background:linear-gradient(${glow}aa,transparent 75%);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)"></span><span class="cc-beam b2" style="background:linear-gradient(#ffffffaa,transparent 70%);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)"></span>
    <canvas class="cc-sea"></canvas>
    <div class="st-bds" id="stBds"></div>
    <header class="cc-top"><button class="cc-x" data-a="stOff" aria-label="離開舞台">${XI}</button><button class="cc-x cc-more" data-a="stMenu" aria-label="更多" style="position:absolute;right:14px;top:calc(env(safe-area-inset-top,0px) + 12px)">⋯</button>
      <div class="cc-t"><span class="cc-pill"><i></i>${esc(g.name)}・${esc(ls.title)}</span><b>${esc(artName(mid,"feed"))}</b><span class="cc-seat">${fsWhen(ls.endTs).split(" ")[1]} 結束</span><small id="ccNow"></small></div></header>
    <div id="ccCmd" class="cc-cmd"></div><div id="ccMis" class="cc-mis" hidden><i></i><b></b></div>
    <div class="st-mic3" id="stMic"></div>
    <div class="st-dock" id="stDock">${stDockHtml()}</div>
  </div>`;
  seaRun(layer.querySelector(".cc-sea"),glow);
  clearInterval(ccTimer); ccTimer=setInterval(()=>{ ccTick(); stTick(); },400); ccTick();
  clearInterval(ui.stBdT); ui.stBdT=setInterval(stBoardPop,2300); setTimeout(stBoardPop,700);
  stMicDrag(); }
function stCan(){ const cc=curConcert(); return canCtl(cc,ui.stMid); }
function stDockHtml(){ const ls=lightsea(); if(!ls) return ""; if(!stCan()) return "";
  const cc=curConcert(), tl=cc&&ccTimeline(cc), ia=!tl||tl.ia, col=ls.color||"", fx=ls.fx||"breath", c=activeCmd(), mid=ui.stMid;
  return `<div class="st-cols">${[["",grad(MEMBERS[mid].g)],...LS_COLORS.map(h=>[h,h])].map(([v,bg])=>`<button class="${col===v?"on":""}" data-a="stColor" data-v="${v}" style="background:${bg}" aria-label="燈色"></button>`).join("")}</div>
    <div class="st-fx">${Object.entries(LS_FX).map(([k,l])=>`<button class="${fx===k?"on":""}" data-a="stFx" data-v="${k}">${l}</button>`).join("")}</div>
    ${ia?`<div class="st-cmd">${[["wave","🙌","一起揮"],["white","🤍","亮白燈"],["mission","🔥","全場任務"]].map(([k,e,l])=>`<button class="${c&&c.type===k?"on":""}" data-a="stCmd" data-v="${k}"><i>${e}</i><span>${l}</span></button>`).join("")}</div>`:`<div class="st-rest">♪ 純放中，休息一下吧</div>`}`; }
function stRefresh(){ const d=document.getElementById("stDock"); if(d) d.innerHTML=stDockHtml(); }
function stTick(){ const st=layer.querySelector(".concert2.stage"); if(!st) return; const ls=lightsea(); if(!ls){ stOff(); toast("演唱會結束了，辛苦了"); return; }
  const k=JSON.stringify([ls.color,ls.fx,(activeCmd()||{}).type,(curConcert()&&ccTimeline(curConcert())||{}).ia,(curConcert()&&ccTimeline(curConcert())||{}).i,stCan()]); if(ui.stK!==k){ ui.stK=k; stRefresh(); } }
function stBoardPop(){ const host=document.getElementById("stBds"); if(!host){ clearInterval(ui.stBdT); return; }
  const cc=curConcert(); if(!cc) return; if(!cc.id) cc.id="demo-cc"; const tl=ccTimeline(cc); if(tl&&!tl.ia) return; bdSim(cc);
  const mid=ui.stMid, shown=new Set([...host.children].map(x=>x.dataset.v)), L=bdAll().filter(x=>x.cid===cc.id&&x.up&&!x.ans&&(x.tg===mid||x.tg==="all")&&!shown.has(x.id)); if(!L.length||host.children.length>=3) return;
  const x=L[Math.floor(Math.random()*L.length)], el=document.createElement("button"); el.className="st-bd"; el.dataset.a="stBd"; el.dataset.v=x.id;
  const side=host.children.length%2?Math.random()<.5:host.querySelector(".st-bd")?.dataset.side!=="l"; el.dataset.side=side?"l":"r"; el.style.left=(side?3+Math.random()*16:56+Math.random()*12)+"%"; const far=bdFar(x.z), k=bdScale(x); el.style.width=Math.round(132*k)+"px"; el.style.bottom=(x.z==="rail"?24+Math.random()*7:far?46+Math.random()*8:33+Math.random()*12)+"%"; el.style.setProperty("--r",(Math.random()*14-7).toFixed(1)+"deg");
  el.innerHTML=bdHtml(x,cc.gid,true); host.appendChild(el); setTimeout(()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),450); },5000); }
/* 麥克風：真的 3D，跟應援棒同一個畫法、同一套彈簧（左右、前後都能揮） */
function stMicDrag(){ const m=document.getElementById("stMic"); if(!m) return; const ls=lightsea(), col=(ls&&ls.color)||m.closest(".concert2")?.dataset.glow||"#C7AEFF";
  m._ls=LS3D.mount(m,{glow:col},{mic:true,swing:true,auto:false,glow:col,onSwing:v=>{ SEA.boost=Math.min(1.4,SEA.boost+v*.003); }}); }
function stOff(){ clearInterval(ccTimer); clearInterval(ui.stBdT); ui.stK=null; layer.innerHTML=""; render(); }
function stReply(id,txt){ const L=bdAll(), x=L.find(y=>y.id===id); if(!x) return; x.ans={by:ui.stMid,text:txt,ts:Date.now()}; x.up=false; bdSave(L); const el=document.querySelector(`.st-bd[data-v="${id}"]`); if(el){ el.classList.add("hit"); setTimeout(()=>el.remove(),500); } toast("已回應"); }
function stSheet(html){ const st=layer.querySelector(".concert2.stage"); if(!st) return; st.querySelector(".st-shw")?.remove(); const w=document.createElement("div"); w.className="st-shw"; w.dataset.a="stShX"; w.innerHTML=`<div class="st-sh" data-a="stNoop">${html}</div>`; st.appendChild(w); requestAnimationFrame(()=>w.classList.add("open")); }
function stMenu(){ const cc=curConcert(), mid=ui.stMid, host=cc&&!cc.demo&&cc.host===mid, items=[];
  if(host){ const ms=grpMembers(MEMBERS[mid].group).filter(x=>x!==mid&&!MEMBERS[x].official); if(ms.length) items.push(`<b class="st-sht">一起控燈的成員</b><div class="st-co">${ms.map(x=>`<button class="${cc.co===x?"on":""}" data-a="stCo" data-v="${x}"><span class="av" style="background:${grad(MEMBERS[x].g)}">${mAvIn(x)}</span>${esc(artName(x,"feed"))}</button>`).join("")}</div>`); }
  if(stCan()&&!(cc&&cc.setlist)){ const gid=MEMBERS[mid].group, T=getTracks(), songs=[...getMShow().songs,...(getMShow().ended||[])].filter(x=>x.gid===gid&&T[x.id]); items.push(`<b class="st-sht">播放音樂</b><div class="st-songs">${songs.map(x=>`<button data-a="stPlay" data-v="${x.id}">▶ 《${esc(x.title)}》</button>`).join("")}<button data-a="stPlay" data-v="demo">▶ 示範曲</button><button data-a="stPlay" data-v="">■ 停止</button></div>`); }
  if(cc&&(host||(!cc.host&&!cc.demo))) items.push(`<button class="st-end" data-a="stEnd">結束演唱會</button>`);
  items.push(`<button class="st-cancel" data-a="stShX">取消</button>`); stSheet(items.join("")); }

function onSwingMove(v){ SEA.boost=Math.min(1.4,SEA.boost+v*.004); ui.swAcc=(ui.swAcc||0)+v; if(ui.swAcc>90){ ui.swAcc=0; ui.swings=(ui.swings||0)+1; ui.heat=Math.min(100,(ui.heat||0)+3); } const h=document.getElementById("ccHeat"); if(h) h.style.width=(ui.heat||0)+"%"; }
setInterval(()=>{ if(ui.heat>0){ ui.heat=Math.max(0,ui.heat-1); const h=document.getElementById("ccHeat"); if(h) h.style.width=ui.heat+"%"; } },500);
function concertOff(){
  rgStop(); clearInterval(concertTimer); clearInterval(ccTimer); concertTimer=null; chantStop(); try{ navigator.vibrate&&navigator.vibrate(0); }catch(e){} layer.innerHTML="";
}
