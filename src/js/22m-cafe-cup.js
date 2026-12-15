/* 12/15 生日咖啡廳的杯子重做（她：做到極限）
   用畫布畫一個真的外帶紙杯：上寬下窄的杯身、杯口捲邊、有喝口的拱蓋、杯身圓柱的光影和亮面反光；
   杯套是一圈厚紙板包在杯身中段，照片「包」在圓柱上（兩側會往後彎、變窄），上下有紙板厚度和壓在杯身上的陰影 */
function cfCupDraw(cv,img){ const dpr=Math.min(2,window.devicePixelRatio||1), CW=cv.clientWidth||120, CH=cv.clientHeight||200; cv.width=Math.round(CW*dpr); cv.height=Math.round(CH*dpr);
  const x=cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,CW,CH);
  const W=CW, H=CH, cx=W/2, e=.085;                                   /* e：從稍微上方看，圓口變成橢圓的扁度 */
  const lidTop=H*.035, lidH=H*.105, topY=lidTop+lidH, botY=H*.97, rT=W*.43, rB=W*.315;   /* 杯口半徑 rT、杯底半徑 rB */
  const rAt=y=>rT+(rB-rT)*(y-topY)/(botY-topY);
  /* 圓柱光影：左邊稍暗、左 1/3 一道亮面、右邊收暗 */
  const cyl=(a,shade)=>{ const g=x.createLinearGradient(cx-rT,0,cx+rT,0); g.addColorStop(0,`rgba(0,0,0,${.36*a})`); g.addColorStop(.07,`rgba(0,0,0,${.14*a})`); g.addColorStop(.16,`rgba(0,0,0,${.03*a})`); g.addColorStop(.26,`rgba(255,255,255,${.0*a})`); g.addColorStop(.31,`rgba(255,255,255,${(shade?.18:.55)*a})`); g.addColorStop(.37,`rgba(255,255,255,${.04*a})`); g.addColorStop(.7,`rgba(0,0,0,${.05*a})`); g.addColorStop(.86,`rgba(255,255,255,${(shade?.04:.12)*a})`); g.addColorStop(.94,`rgba(0,0,0,${.2*a})`); g.addColorStop(1,`rgba(0,0,0,${.44*a})`); return g; };
  const bodyPath=()=>{ x.beginPath(); x.moveTo(cx-rT,topY); x.lineTo(cx-rB,botY); x.ellipse(cx,botY,rB,rB*e,0,Math.PI,0,true); x.lineTo(cx+rT,topY); x.ellipse(cx,topY,rT,rT*e,0,0,Math.PI,false); x.closePath(); };
  /* 杯身 */
  x.save(); bodyPath(); x.fillStyle="#F6F2EC"; x.fill(); x.clip(); x.fillStyle=cyl(1,false); x.fillRect(0,0,W,H);
  const gv=x.createLinearGradient(0,topY,0,botY); gv.addColorStop(0,"rgba(0,0,0,.06)"); gv.addColorStop(.15,"rgba(0,0,0,0)"); gv.addColorStop(.85,"rgba(0,0,0,0)"); gv.addColorStop(1,"rgba(0,0,0,.12)"); x.fillStyle=gv; x.fillRect(0,0,W,H);
  /* 杯身的接縫（紙杯側邊那條） */
  x.strokeStyle="rgba(0,0,0,.06)"; x.lineWidth=.8; x.beginPath(); x.moveTo(cx+rT*.62,topY+2); x.lineTo(cx+rB*.62,botY-2); x.stroke(); x.restore();
  /* 杯底那一圈 */
  x.save(); x.beginPath(); x.ellipse(cx,botY,rB,rB*e,0,0,Math.PI); x.strokeStyle="rgba(0,0,0,.18)"; x.lineWidth=1; x.stroke(); x.restore();
  /* 杯套：中段，比杯身多一點點厚度 */
  const sT=H*.36, sB=H*.72, th=Math.max(1.2,W*.012);
  if(img&&img.naturalWidth){ const r1=rAt(sT)+th, r2=rAt(sB)+th, IW=img.naturalWidth, IH=img.naturalHeight, vis=.74;   /* 看得到大約 62% 的一圈：照片只取中間那段 */
    const asp=(Math.PI*((r1+r2)/2)*vis)/(sB-sT); let sw=IW, sh=IW/asp; if(sh>IH){ sh=IH; sw=IH*asp; } const sx=(IW-sw)/2, sy=(IH-sh)*.4;
    x.save(); x.beginPath(); x.moveTo(cx-r1,sT); x.lineTo(cx-r2,sB); x.ellipse(cx,sB,r2,r2*e,0,Math.PI,0,true); x.lineTo(cx+r1,sT); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI,false); x.closePath(); x.clip();
    x.fillStyle="#E9DCC7"; x.fillRect(0,0,W,H);
    const N=Math.ceil(r1*2*dpr); for(let k=0;k<N;k++){ const px=-1+2*(k+.5)/N, th0=Math.asin(px), u=.5+th0/(Math.PI*vis), u2=.5+Math.asin(Math.min(1,px+2/N))/(Math.PI*vis); if(u<0||u>1) continue;
      const X1=cx+px*r1, X2=cx+px*r2, yo1=Math.sqrt(Math.max(0,1-px*px))*r1*e, yo2=Math.sqrt(Math.max(0,1-px*px))*r2*e, colW=Math.max(1,(u2-u)*sw)+.5;
      x.save(); x.setTransform(dpr,0,0,dpr,0,0); const y1=sT+yo1, y2=sB+yo2, xm=(X1+X2)/2, w=2*r1/N+.6;
      x.drawImage(img,sx+u*sw,sy,colW,sh,xm-w/2,y1,w,y2-y1); x.restore(); }
    x.fillStyle=cyl(1.15,true); x.fillRect(0,0,W,H);   /* 杯套是霧面紙：光影比較柔，沒有亮晶晶的反光 */
    const gs=x.createLinearGradient(0,sT,0,sB); gs.addColorStop(0,"rgba(0,0,0,.14)"); gs.addColorStop(.06,"rgba(0,0,0,0)"); gs.addColorStop(.94,"rgba(0,0,0,0)"); gs.addColorStop(1,"rgba(0,0,0,.18)"); x.fillStyle=gs; x.fillRect(0,0,W,H); x.restore();
    /* 紙板的上下邊緣（看得到一點厚度）＋壓在杯身上的陰影 */
    x.save(); x.beginPath(); x.ellipse(cx,sB+1.5,r2,r2*e,0,0,Math.PI); x.strokeStyle="rgba(0,0,0,.22)"; x.lineWidth=2.2; x.stroke();
    x.beginPath(); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI); x.strokeStyle="rgba(255,250,240,.75)"; x.lineWidth=1; x.stroke();
    x.beginPath(); x.ellipse(cx,sT+1,r1,r1*e,0,0,Math.PI); x.strokeStyle="rgba(120,90,60,.45)"; x.lineWidth=.8; x.stroke(); x.restore(); }
  /* 杯口捲邊 */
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
  x.restore(); }
/* 杯子的畫布：照片載完再畫 */
function cfCupBoot(){ document.querySelectorAll("canvas.cfx-cupc:not([data-on])").forEach(async cv=>{ cv.dataset.on="1"; cfCupDraw(cv,null);
  try{ const src=await mediaSrc(cv.dataset.mid); if(!src) return; const im=new Image(); im.onload=()=>{ if(cv.isConnected) cfCupDraw(cv,im); }; im.src=src; }catch(e){} }); }
setInterval(()=>{ if(document.querySelector("canvas.cfx-cupc:not([data-on])")) cfCupBoot(); },400);
