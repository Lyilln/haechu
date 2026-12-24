/* 12/25 她：像 Claude App 的聖誕彩蛋一樣，雪花飄下來、積在底部選單上面（全站）。
   放到 2027/1/6 00:00（台灣時間）自動關掉。只是畫面效果：不擋任何按鈕、不存任何資料。
   手機切到背景就停，系統有開「減少動態效果」就不下雪。 */
(function(){
  const END=Date.UTC(2027,0,5,16,0,0);   // 2027-01-06 00:00 台灣
  if(Date.now()>=END) return;
  try{ if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(e){}
  let rad=0, cv=null, cx=null, W=0, H=0, dpr=1, raf=0, last=0, flakes=[], pile=null, pileKey="", navEl=null, navR=null;
  const COL=3, MAXH=13, N=46;
  function mk(){ cv=document.createElement("canvas"); cv.className="snowfx"; cv.setAttribute("aria-hidden","true");
    cv.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:31";
    document.body.appendChild(cv); cx=cv.getContext("2d"); size(); }
  function size(){ dpr=Math.min(2,window.devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); cx.setTransform(dpr,0,0,dpr,0,0); }
  const flake=y=>({x:Math.random()*W,y:y==null?-10:y,r:.7+Math.random()*1.6,vy:.35+Math.random()*.55,ph:Math.random()*6.28,sw:.25+Math.random()*.45,a:.55+Math.random()*.4});
  function nav(){ const L=document.querySelectorAll(".nav .nav-in"); for(const e of L){ const r=e.getBoundingClientRect(); if(r.width>40&&r.height>20&&r.bottom>0&&r.top<H&&getComputedStyle(e).visibility!=="hidden") return [e,r]; } return [null,null]; }
  function syncPile(){ const [e,r]=nav(); navEl=e; navR=r; if(!r){ pile=null; pileKey=""; return; }
    rad=Math.min(r.height/2,parseFloat(getComputedStyle(e).borderTopLeftRadius)||0); const k=Math.round(r.left)+"|"+Math.round(r.width); if(k!==pileKey){ pileKey=k; pile=new Float32Array(Math.ceil(r.width/COL)+1); } }
  const base=x=>{ const L=navR.left, R=navR.right, t=navR.top+1; let d=Math.min(x-L,R-x); if(d>=rad) return t; d=Math.max(0,d); return t+rad-Math.sqrt(Math.max(0,rad*rad-(rad-d)*(rad-d))); };   /* 選單是圓角膠囊，兩端的雪要沿著弧線 */
  function land(x){ const i=Math.round((x-navR.left)/COL); if(i<0||i>=pile.length) return;
    const n=pile.length, sp=Math.max(1,rad/COL*.7), edge=Math.min(i,n-1-i), cap=Math.min(MAXH,1+edge/sp*MAXH*.6);   // 兩端圓角那邊積得少
    for(let d=-3;d<=3;d++){ const j=i+d; if(j<0||j>=n) continue; const e2=Math.min(j,n-1-j), c2=Math.min(MAXH,1+e2/sp*MAXH*.6); pile[j]=Math.min(c2,pile[j]+(d===0?1.6:1.6/(1+Math.abs(d)*1.2))); }
    if(pile[i]>cap) pile[i]=cap; }
  function drawPile(){ if(!pile||!navR) return; const L=navR.left, n=pile.length; let any=false; for(let i=0;i<n;i++) if(pile[i]>.4){ any=true; break; } if(!any) return;
    const P=[]; for(let i=0;i<n;i++){ const x=Math.min(navR.right,L+i*COL), h=(pile[Math.max(0,i-2)]+pile[Math.max(0,i-1)]*2+pile[i]*3+pile[Math.min(n-1,i+1)]*2+pile[Math.min(n-1,i+2)])/9; P.push([x,base(x)-h,base(x)]); }
    cx.beginPath(); cx.moveTo(P[0][0],P[0][2]); cx.lineTo(P[0][0],P[0][1]);
    for(let i=1;i<P.length;i++){ const mx=(P[i-1][0]+P[i][0])/2, my=(P[i-1][1]+P[i][1])/2; cx.quadraticCurveTo(P[i-1][0],P[i-1][1],mx,my); }
    for(let i=P.length-1;i>=0;i--) cx.lineTo(P[i][0],P[i][2]+.5); cx.closePath();
    cx.fillStyle="rgba(255,255,255,.97)"; cx.shadowColor="rgba(120,110,150,.3)"; cx.shadowBlur=4; cx.shadowOffsetY=1; cx.fill(); cx.shadowBlur=0; cx.shadowOffsetY=0; }
  function step(t){ raf=requestAnimationFrame(step); if(t-last<33) return; const dt=Math.min(3,(t-last)/16.7||1); last=t;
    if(W!==innerWidth||H!==innerHeight) size(); syncPile();
    cx.clearRect(0,0,W,H); const dk=document.documentElement.dataset.theme==="dark"; cx.shadowColor=dk?"rgba(0,0,0,0)":"rgba(130,110,175,.55)"; cx.shadowBlur=dk?0:2.5;   /* 淺色模式白雪看不到 → 加一點淡紫陰影 */
    for(const f of flakes){ f.ph+=.02*dt; f.y+=f.vy*dt; f.x+=Math.sin(f.ph)*f.sw*.6*dt;
      if(navR&&pile&&f.x>navR.left+2&&f.x<navR.right-2){ const i=Math.round((f.x-navR.left)/COL), h=pile[Math.max(0,Math.min(pile.length-1,i))]||0; if(f.y>=base(f.x)-h){ land(f.x); Object.assign(f,flake()); continue; } }
      if(f.y>H+10) Object.assign(f,flake());
      cx.globalAlpha=f.a; cx.beginPath(); cx.arc(f.x,f.y,f.r,0,6.283); cx.fillStyle="#fff"; cx.fill(); }
    cx.globalAlpha=1; cx.shadowBlur=0; drawPile();
    if(Date.now()>=END) stop(true); }
  function start(){ if(raf||document.hidden) return; if(!cv) mk(); if(!flakes.length) for(let i=0;i<N;i++) flakes.push(flake(Math.random()*H)); last=0; raf=requestAnimationFrame(step); }
  function stop(gone){ cancelAnimationFrame(raf); raf=0; if(gone&&cv){ cv.remove(); cv=null; } }
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) stop(); else start(); });
  addEventListener("resize",()=>{ if(cv) size(); });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else setTimeout(start,300);
})();
