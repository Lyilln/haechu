/* 12/15 生日咖啡廳的杯子重做（她：做到極限）
   用畫布畫一個真的外帶紙杯：上寬下窄的杯身、杯口捲邊、有喝口的拱蓋、杯身圓柱的光影和亮面反光；
   杯套是一圈厚紙板包在杯身中段，照片「包」在圓柱上（兩側會往後彎、變窄），上下有紙板厚度和壓在杯身上的陰影 */
function cfCupDraw0(cv,CW,CH,dpr,img,rot,mode){
  const x=cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0);
  const W=CW, H=CH, cx=W/2, e=.085;                                   /* e：從稍微上方看，圓口變成橢圓的扁度 */
  const lidTop=H*.035, lidH=H*.105, topY=lidTop+lidH, botY=H*.97, rT=W*.43, rB=W*.315;   /* 杯口半徑 rT、杯底半徑 rB */
  const rAt=y=>rT+(rB-rT)*(y-topY)/(botY-topY);
  /* 圓柱光影：左邊稍暗、左 1/3 一道亮面、右邊收暗 */
  const cyl=(a,shade)=>{ const g=x.createLinearGradient(cx-rT,0,cx+rT,0); g.addColorStop(0,`rgba(0,0,0,${.36*a})`); g.addColorStop(.07,`rgba(0,0,0,${.14*a})`); g.addColorStop(.16,`rgba(0,0,0,${.03*a})`); g.addColorStop(.26,`rgba(255,255,255,${.0*a})`); g.addColorStop(.31,`rgba(255,255,255,${(shade?.18:.55)*a})`); g.addColorStop(.37,`rgba(255,255,255,${.04*a})`); g.addColorStop(.7,`rgba(0,0,0,${.05*a})`); g.addColorStop(.86,`rgba(255,255,255,${(shade?.04:.12)*a})`); g.addColorStop(.94,`rgba(0,0,0,${.2*a})`); g.addColorStop(1,`rgba(0,0,0,${.44*a})`); return g; };
  const bodyPath=()=>{ x.beginPath(); x.moveTo(cx-rT,topY); x.lineTo(cx-rB,botY); x.ellipse(cx,botY,rB,rB*e,0,Math.PI,0,true); x.lineTo(cx+rT,topY); x.ellipse(cx,topY,rT,rT*e,0,0,Math.PI,false); x.closePath(); };
  if(mode==="base"){ /* 杯身 */
  x.save(); bodyPath(); x.fillStyle="#F6F2EC"; x.fill(); x.clip(); x.fillStyle=cyl(1,false); x.fillRect(0,0,W,H);
  const gv=x.createLinearGradient(0,topY,0,botY); gv.addColorStop(0,"rgba(0,0,0,.06)"); gv.addColorStop(.15,"rgba(0,0,0,0)"); gv.addColorStop(.85,"rgba(0,0,0,0)"); gv.addColorStop(1,"rgba(0,0,0,.12)"); x.fillStyle=gv; x.fillRect(0,0,W,H);
  /* 杯身的接縫（紙杯側邊那條） */
  x.strokeStyle="rgba(0,0,0,.06)"; x.lineWidth=.8; x.beginPath(); x.moveTo(cx+rT*.62,topY+2); x.lineTo(cx+rB*.62,botY-2); x.stroke(); x.restore();
  /* 杯底那一圈 */
  x.save(); x.beginPath(); x.ellipse(cx,botY,rB,rB*e,0,0,Math.PI); x.strokeStyle="rgba(0,0,0,.18)"; x.lineWidth=1; x.stroke(); x.restore(); }
  /* 杯套：中段，比杯身多一點點厚度 */
  const sT=H*.36, sB=H*.72, th=Math.max(1.2,W*.012);
  if(mode==="sleeve"&&img&&img.naturalWidth){ img=cfSmallImg(img); const r1=rAt(sT)+th, r2=rAt(sB)+th, IW=img.naturalWidth, IH=img.naturalHeight, A=Math.PI*.82, base=cfCupBase(img);   /* 照片印在杯套正面約 150°，其他地方是杯套底色；rot 轉杯子 */
    const asp=(A*(r1+r2)/2)/(sB-sT); let sw=IW, sh=IW/asp; if(sh>IH){ sh=IH; sw=IH*asp; } const sx=(IW-sw)/2, sy=(IH-sh)*.4;
    x.save(); x.beginPath(); x.moveTo(cx-r1,sT); x.lineTo(cx-r2,sB); x.ellipse(cx,sB,r2,r2*e,0,Math.PI,0,true); x.lineTo(cx+r1,sT); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI,false); x.closePath(); x.clip();
    x.fillStyle=base; x.fillRect(0,0,W,H);
    const N=Math.ceil(r1*2*dpr/2); for(let k=0;k<N;k++){ const px=-1+2*(k+.5)/N, ang=Math.asin(px); let t=ang+rot*Math.PI*2; t=((t+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; const u=.5+t/A; if(u<0||u>1) continue;
      const dA=Math.asin(Math.min(1,px+2/N))-ang, colW=Math.max(1,dA/A*sw)+.5, X1=cx+px*r1, X2=cx+px*r2, yo1=Math.sqrt(Math.max(0,1-px*px))*r1*e, yo2=Math.sqrt(Math.max(0,1-px*px))*r2*e, y1=sT+yo1, y2=sB+yo2, xm=(X1+X2)/2, w=2*r1/N+.6;
      x.drawImage(img,sx+u*sw,sy,colW,sh,xm-w/2,y1,w,y2-y1); }
    x.fillStyle=cyl(1.15,true); x.fillRect(0,0,W,H);   /* 杯套是霧面紙：光影比較柔，沒有亮晶晶的反光 */
    const gs=x.createLinearGradient(0,sT,0,sB); gs.addColorStop(0,"rgba(0,0,0,.14)"); gs.addColorStop(.06,"rgba(0,0,0,0)"); gs.addColorStop(.94,"rgba(0,0,0,0)"); gs.addColorStop(1,"rgba(0,0,0,.18)"); x.fillStyle=gs; x.fillRect(0,0,W,H); x.restore();
    /* 紙板的上下邊緣（看得到一點厚度）＋壓在杯身上的陰影 */
    x.save(); x.beginPath(); x.ellipse(cx,sB+1.5,r2,r2*e,0,0,Math.PI); x.strokeStyle="rgba(0,0,0,.22)"; x.lineWidth=2.2; x.stroke();
    x.beginPath(); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI); x.strokeStyle="rgba(255,250,240,.75)"; x.lineWidth=1; x.stroke();
    x.beginPath(); x.ellipse(cx,sT+1,r1,r1*e,0,0,Math.PI); x.strokeStyle="rgba(120,90,60,.45)"; x.lineWidth=.8; x.stroke(); x.restore(); }
  if(mode==="base"){ /* 杯口捲邊 */
  x.save(); x.beginPath(); x.ellipse(cx,topY,rT+1.5,(rT+1.5)*e+1.6,0,0,Math.PI*2); const gr=x.createLinearGradient(cx-rT,0,cx+rT,0); gr.addColorStop(0,"#D9D2C8"); gr.addColorStop(.3,"#FFFFFF"); gr.addColorStop(1,"#CFC7BB"); x.fillStyle=gr; x.fill(); x.restore();
  /* 蓋子：底圈（扣在杯口外面）→ 往上一階 → 拱起來的頂面，前面有一個喝口 */
  const lr=rT+2.5, lb=topY+1, l1=lidTop+lidH*.55, l2=lidTop+lidH*.2;
  const lg=a=>{ const g=x.createLinearGradient(cx-lr,0,cx+lr,0); g.addColorStop(0,`rgba(205,198,188,${a})`); g.addColorStop(.3,`rgba(255,255,255,${a})`); g.addColorStop(.75,`rgba(240,235,228,${a})`); g.addColorStop(1,`rgba(190,182,170,${a})`); return g; };
  x.save(); x.beginPath(); x.moveTo(cx-lr,lb); x.lineTo(cx-lr,l1); x.ellipse(cx,l1,lr,lr*e,0,Math.PI,0,false); x.lineTo(cx+lr,lb); x.ellipse(cx,lb,lr,lr*e,0,0,Math.PI,false); x.closePath(); x.fillStyle=lg(1); x.fill();
  x.beginPath(); x.ellipse(cx,lb,lr,lr*e,0,0,Math.PI); x.strokeStyle="rgba(0,0,0,.16)"; x.lineWidth=1; x.stroke();
  const r3=lr*.9; x.beginPath(); x.moveTo(cx-lr,l1); x.lineTo(cx-r3,l2); x.ellipse(cx,l2,r3,r3*e,0,Math.PI,0,false); x.lineTo(cx+lr,l1); x.ellipse(cx,l1,lr,lr*e,0,0,Math.PI,false); x.closePath(); x.fillStyle=lg(1); x.fill();
  x.beginPath(); x.ellipse(cx,l1,lr,lr*e,0,0,Math.PI); x.strokeStyle="rgba(0,0,0,.1)"; x.stroke();
  x.beginPath(); x.ellipse(cx,l2,r3,r3*e+.6,0,0,Math.PI*2); const tg=x.createLinearGradient(0,l2-r3*e,0,l2+r3*e); tg.addColorStop(0,"#FFFFFF"); tg.addColorStop(1,"#E6E0D7"); x.fillStyle=tg; x.fill();
  x.beginPath(); x.ellipse(cx,l2,r3*.72,r3*.72*e,0,0,Math.PI*2); x.strokeStyle="rgba(0,0,0,.07)"; x.lineWidth=.8; x.stroke();
  x.beginPath(); x.ellipse(cx-r3*.1,l2+r3*e*.55,r3*.2,Math.max(1.2,r3*e*.28),0,0,Math.PI*2); x.fillStyle="rgba(60,40,28,.75)"; x.fill();   /* 喝口 */
  x.restore(); } }
/* 12/16 轉杯子卡：杯身、杯蓋固定不動 → 畫一次存起來；每一格只重畫杯套那一圈 */
function cfCupDraw(cv,img,rot){ const dpr=Math.min(2,window.devicePixelRatio||1), CW=cv.clientWidth||120, CH=cv.clientHeight||200, w=Math.round(CW*dpr), h=Math.round(CH*dpr);
  if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
  let C=cv._cl; if(!C||C.w!==w||C.h!==h){ const b=cfLayer(w,h); cfCupDraw0(b,CW,CH,dpr,null,0,"base"); C=cv._cl={w,h,b}; }
  const x=cv.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,w,h); x.drawImage(C.b,0,0); if(img&&img.naturalWidth) cfCupDraw0(cv,CW,CH,dpr,img,rot||0,"sleeve"); }
/* 杯子的畫布：照片載完再畫 */
function cfCupBoot(){ document.querySelectorAll("canvas.cfx-cupc:not([data-on]):not(.cfx-drkc)").forEach(async cv=>{ cv.dataset.on="1"; cfCupDraw(cv,null);
  try{ const src=await mediaSrc(cv.dataset.mid); if(!src) return; const im=new Image(); im.onload=()=>{ if(cv.isConnected) cfCupDraw(cv,im); }; im.src=src; }catch(e){} }); }
setInterval(()=>{ if(document.querySelector("canvas.cfx-cupc:not([data-on]):not(.cfx-drkc)")) cfCupBoot(); },400);

/* 杯套底色：照片邊緣的平均色（像印刷時把背景延伸），太亮太暗就往牛皮紙色靠 */
function cfCupBase(img){ if(img._cb) return img._cb; try{ const c=document.createElement("canvas"); c.width=16; c.height=16; const x=c.getContext("2d"); x.drawImage(img,0,0,16,16); const d=x.getImageData(0,0,16,16).data; let r=0,g=0,b=0,n=0;
    for(let i=0;i<16;i++) for(const [X,Y] of [[i,0],[i,15],[0,i],[15,i]]){ const p=(Y*16+X)*4; r+=d[p]; g+=d[p+1]; b+=d[p+2]; n++; } r/=n; g/=n; b/=n; const k=.25; r=r*(1-k)+233*k; g=g*(1-k)+220*k; b=b*(1-k)+199*k;
    img._cb=`rgb(${r|0},${g|0},${b|0})`; }catch(e){ img._cb="#E9DCC7"; } return img._cb; }
/* 攤平的杯套：真的杯套打開是一段扇形的紙板，照片印在中間 */
/* 12/15 改：點杯套＝看「拿下來的杯套」——一圈上寬下窄的紙板環，從斜上方看得到裡面那一圈（牛皮紙內側），可以轉 */
function cfSleeveDraw0(cv,W,H,dpr,img,rot,mode,NZ){ const x=cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0);
  const cx=W/2, r1=W*.42, r2=W*.35, e=.24, hh=Math.min(H*.42,W*.5), sT=H/2-hh/2-r1*e*.3, sB=sT+hh, th=Math.max(2,W*.012), A=Math.PI*.82;
  if(mode==="base"){ /* 地上的影子 */
  x.save(); x.fillStyle="rgba(0,0,0,.35)"; x.filter="blur(10px)"; x.beginPath(); x.ellipse(cx+6,sB+r2*e+8,r2*1.05,r2*e*1.1,0,0,Math.PI*2); x.fill(); x.restore();
  /* 裡面：看得到的後半圈內側（牛皮紙），越往下越暗 */
  x.save(); x.beginPath(); x.ellipse(cx,sT,r1,r1*e,0,Math.PI,Math.PI*2); x.lineTo(cx+r2,sB); x.ellipse(cx,sB,r2,r2*e,0,0,Math.PI,true); x.closePath();
  const gi=x.createLinearGradient(0,sT-r1*e,0,sB); gi.addColorStop(0,"#B8916A"); gi.addColorStop(1,"#6E4E33"); x.fillStyle=gi; x.fill();
  const gs=x.createLinearGradient(cx-r1,0,cx+r1,0); gs.addColorStop(0,"rgba(0,0,0,.25)"); gs.addColorStop(.5,"rgba(255,235,200,.08)"); gs.addColorStop(1,"rgba(0,0,0,.3)"); x.fillStyle=gs; x.fill();
  for(let k=0;k<400;k++){ x.fillStyle=`rgba(${Math.random()<.5?"255,240,210":"60,35,15"},${(Math.random()*.08).toFixed(3)})`; x.fillRect(cx-r1+Math.random()*r1*2,sT-r1*e+Math.random()*(hh+r1*e),1,1); } x.restore(); }
  /* 外面（正面那半圈）：照片照圓柱包上去 */
  if(mode==="front"){ x.save(); x.beginPath(); x.moveTo(cx-r1,sT); x.lineTo(cx-r2,sB); x.ellipse(cx,sB,r2,r2*e,0,Math.PI,0,true); x.lineTo(cx+r1,sT); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI,false); x.closePath(); x.clip();
  x.fillStyle=img?cfCupBase(img):"#E9DCC7"; x.fillRect(0,0,W,H);
  if(img&&img.naturalWidth){ const IW=img.naturalWidth, IH=img.naturalHeight, asp=(A*(r1+r2)/2)/(sB-sT); let sw=IW, sh=IW/asp; if(sh>IH){ sh=IH; sw=IH*asp; } const sx=(IW-sw)/2, sy=(IH-sh)*.4, N=Math.ceil(r1*2*dpr/2.5);
    for(let k=0;k<N;k++){ const px=-1+2*(k+.5)/N, ang=Math.asin(px); let t=ang+rot*Math.PI*2; t=((t+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; const u=.5+t/A; if(u<0||u>1) continue;
      const dA=Math.asin(Math.min(1,px+2/N))-ang, colW=Math.max(1,dA/A*sw)+.5, q=Math.sqrt(Math.max(0,1-px*px)), y1=sT+q*r1*e, y2=sB+q*r2*e, xm=cx+px*(r1+r2)/2, w=2*r1/N+.8;
      x.drawImage(img,sx+u*sw,sy,colW,sh,xm-w/2,y1,w,y2-y1); } }
  const gc=x.createLinearGradient(cx-r1,0,cx+r1,0); [[0,"rgba(0,0,0,.42)"],[.08,"rgba(0,0,0,.14)"],[.3,"rgba(255,255,255,.1)"],[.36,"rgba(255,255,255,.02)"],[.75,"rgba(0,0,0,.06)"],[.94,"rgba(0,0,0,.22)"],[1,"rgba(0,0,0,.46)"]].forEach(([o,c])=>gc.addColorStop(o,c)); x.fillStyle=gc; x.fillRect(0,0,W,H);
  if(NZ){ x.setTransform(1,0,0,1,0,0); x.drawImage(NZ,0,0); } x.restore(); }
  /* 紙板厚度：上緣一圈亮邊（切口），下緣一圈暗邊；左右兩側看得到前後交界 */
  if(mode==="top"){ x.save(); x.lineWidth=th; x.strokeStyle="#D9BF98"; x.beginPath(); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI*2); x.stroke();
  x.lineWidth=1; x.strokeStyle="rgba(255,250,235,.85)"; x.beginPath(); x.ellipse(cx,sT-th/2,r1,r1*e,0,0,Math.PI); x.stroke();
  x.strokeStyle="rgba(0,0,0,.35)"; x.lineWidth=1.5; x.beginPath(); x.ellipse(cx,sB,r2,r2*e,0,0,Math.PI); x.stroke(); x.restore(); } }
/* 12/16 轉起來卡：影子（模糊）、內側、紙紋雜點、邊線都是固定的 → 只畫一次存起來；每一格只重畫印照片的那一面 */
function cfLayer(w,h){ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; }
function cfSleeveDraw(cv,img,rot){ const dpr=Math.min(2,window.devicePixelRatio||1), W=cv.clientWidth, H=cv.clientHeight, w=Math.round(W*dpr), h=Math.round(H*dpr); if(!w||!h) return;
  if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
  let C=cv._sl; if(!C||C.w!==w||C.h!==h){ const b=cfLayer(w,h), t=cfLayer(w,h), n=cfLayer(w,h); cfSleeveDraw0(b,W,H,dpr,null,0,"base"); cfSleeveDraw0(t,W,H,dpr,null,0,"top");
    { const x=n.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); const cx=W/2, r1=W*.42, e=.24, hh=Math.min(H*.42,W*.5), sT=H/2-hh/2-r1*e*.3; for(let k=0;k<700;k++){ x.fillStyle=`rgba(${Math.random()<.5?"255,255,255":"80,50,20"},${(Math.random()*.05).toFixed(3)})`; x.fillRect(cx-r1+Math.random()*r1*2,sT+Math.random()*(hh+r1*e),1,1); } }
    C=cv._sl={w,h,b,t,n}; }
  const x=cv.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,w,h); x.drawImage(C.b,0,0);
  cfSleeveDraw0(cv,W,H,dpr,img&&img.naturalWidth?cfSmallImg(img):img,rot||0,"front",C.n); x.setTransform(1,0,0,1,0,0); x.drawImage(C.t,0,0); }
/* 大照片每一條都從原圖裁很慢 → 先縮成一張小的（最長 900px） */
function cfSmallImg(img){ if(!img||!img.naturalWidth) return img; if(img._sm) return img._sm; const IW=img.naturalWidth, IH=img.naturalHeight, k=Math.min(1,900/Math.max(IW,IH));
  if(k>=1){ img._sm=img; return img; } const c=cfLayer(Math.round(IW*k),Math.round(IH*k)); c.getContext("2d").drawImage(img,0,0,c.width,c.height); c.naturalWidth=c.width; c.naturalHeight=c.height; c._cb=cfCupBase(img); img._sm=c; return c; }
/* 12/15 她：點咖啡＝看整杯（可以轉）；點杯套＝看攤開的杯套 */
function cfCupView(mid,img,name,sleeve){ const w=document.createElement("div"); w.className="cf2-cupv"; w.setAttribute("role","dialog"); w.setAttribute("aria-label",sleeve?"杯套":"咖啡");
  w.innerHTML=`<button class="cf2-cupv-x" aria-label="關閉">${typeof XI!=="undefined"?XI:"×"}</button><div class="cf2-cupv-st ${sleeve?"sl":"cp"}"><canvas></canvas></div><p><b>${esc(name||"")}</b> ${sleeve?"做的杯套":"做的杯套・套在咖啡上"}</p><small>左右拖動，轉一圈看看</small>${(()=>{ try{ const h=cfgBarHtml(mid,img); return h?`<div class="cf2-tk cf2-cupv-tk">${h}</div>`:""; }catch(e){ return ""; } })()}`;
  document.body.appendChild(w); const cv=w.querySelector("canvas"); let im=null, rot=0, v=0, drag=null, raf=0;
  const draw=()=>{ if(sleeve) cfSleeveDraw(cv,im,rot); else cfCupDraw(cv,im,rot); };
  let dirty=0; const loop=()=>{ if(!w.isConnected) return; raf=requestAnimationFrame(loop); if(!drag&&Math.abs(v)>.0002){ rot+=v; v*=.94; dirty=1; } if(dirty){ dirty=0; draw(); } };   /* 12/16 手指移動很多次也只在每一格畫一次 */
  mediaSrc(img).then(src=>{ if(!src) return; const i=new Image(); i.onload=()=>{ im=i; draw(); }; i.src=src; }).catch(()=>{}); draw();
  { loop(); const st=w.querySelector(".cf2-cupv-st"); st.addEventListener("pointerdown",e=>{ if(e.target.closest("button")) return; drag={x:e.clientX,r:rot,t:performance.now()}; v=0; st.setPointerCapture(e.pointerId); });
    st.addEventListener("pointermove",e=>{ if(!drag) return; const nr=drag.r-(e.clientX-drag.x)/(st.clientWidth*1.6); v=nr-rot; rot=nr; dirty=1; }); const up=()=>{ drag=null; }; st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up); }
  w.addEventListener("click",e=>{ if(e.target.closest(".cf2-cupv-x")||e.target===w){ cancelAnimationFrame(raf); w.remove(); } }); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="cfCup"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  const cv=b.querySelector("canvas"), r=cv.getBoundingClientRect(), fy=(e.clientY-r.top)/r.height; cfCupView(b.dataset.m,b.dataset.v,b.dataset.n,fy>=.33&&fy<=.74); },true);
