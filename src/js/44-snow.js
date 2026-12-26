/* 12/25 她：像 Claude App 的聖誕彩蛋一樣，雪花飄下來、積在底部選單上面（全站）。
   12/25 改成只飄雪、不積雪。放到 2027/1/6 00:00（台灣時間）自動關掉。只是畫面效果：不擋任何按鈕、不存任何資料。
   手機切到背景就停，系統有開「減少動態效果」就不下雪。 */
(function(){
  const END=Date.UTC(2027,0,5,16,0,0);   // 2027-01-06 00:00 台灣
  if(Date.now()>=END) return;
  try{ if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(e){}
  let rad=0, bits=[], sw=null, cv2=null, cx2=null, cv=null, cx=null, W=0, H=0, dpr=1, raf=0, last=0, flakes=[], pile=null, pileKey="", navEl=null, navR=null;
  const COL=3, MAXH=13, N=46;
  /* 12/25 她：雪像浮在最上層、很假 → 分兩層：雪花和被撥掉的雪在選單「後面」（會被選單的毛玻璃糊掉、穿過去），積雪才在選單上面 */
  function mk(){ const c=(z,k)=>{ const e=document.createElement("canvas"); e.className="snowfx "+k; e.setAttribute("aria-hidden","true"); e.style.cssText=`position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${z}`; document.body.appendChild(e); return e; };
    cv=c(29,"fall"); cx=cv.getContext("2d"); cv2=document.createElement("canvas"); cx2=cv2.getContext("2d"); size(); }
  function size(){ dpr=Math.min(2,window.devicePixelRatio||1); W=innerWidth; H=innerHeight; [cv,cv2].forEach(e=>{ e.width=Math.round(W*dpr); e.height=Math.round(H*dpr); }); cx.setTransform(dpr,0,0,dpr,0,0); cx2.setTransform(dpr,0,0,dpr,0,0); }
  const flake=y=>({ex:0,ey:0,x:Math.random()*W,y:y==null?-10:y,r:.7+Math.random()*1.6,vy:.35+Math.random()*.55,ph:Math.random()*6.28,sw:.25+Math.random()*.45,a:.55+Math.random()*.4});
  function nav(){ const L=document.querySelectorAll(".nav .nav-in"); for(const e of L){ const r=e.getBoundingClientRect(); if(r.width>40&&r.height>20&&r.bottom>0&&r.top<H&&getComputedStyle(e).visibility!=="hidden") return [e,r]; } return [null,null]; }
  function syncPile(){ const [e,r]=nav(); navEl=e; navR=r; if(!r){ pile=null; pileKey=""; return; }
    rad=Math.min(r.height/2,parseFloat(getComputedStyle(e).borderTopLeftRadius)||0); const k=Math.round(r.left)+"|"+Math.round(r.width); if(k!==pileKey){ pileKey=k; pile=new Float32Array(Math.ceil(r.width/COL)+1); } }
  const base=x=>{ const L=navR.left, R=navR.right, t=navR.top+1; let d=Math.min(x-L,R-x); if(d>=rad) return t; d=Math.max(0,d); return t+rad-Math.sqrt(Math.max(0,rad*rad-(rad-d)*(rad-d))); };   /* 選單是圓角膠囊，兩端的雪要沿著弧線 */
  function land(x){ const i=Math.round((x-navR.left)/COL); if(i<0||i>=pile.length) return;
    const n=pile.length, sp=Math.max(1,rad/COL*.7), edge=Math.min(i,n-1-i), cap=Math.min(MAXH,1+edge/sp*MAXH*.6);   // 兩端圓角那邊積得少
    for(let d=-3;d<=3;d++){ const j=i+d; if(j<0||j>=n) continue; const e2=Math.min(j,n-1-j), c2=Math.min(MAXH,1+e2/sp*MAXH*.6); pile[j]=Math.min(c2,pile[j]+(d===0?1.6:1.6/(1+Math.abs(d)*1.2))); }
    if(pile[i]>cap) pile[i]=cap; }
  function drawPile(dk){ if(!pile||!navR) return; const L=navR.left, n=pile.length; let any=false; for(let i=0;i<n;i++) if(pile[i]>.4){ any=true; break; } if(!any) return;
    const P=[]; for(let i=0;i<n;i++){ const x=Math.min(navR.right,L+i*COL), h=(pile[Math.max(0,i-2)]+pile[Math.max(0,i-1)]*2+pile[i]*3+pile[Math.min(n-1,i+1)]*2+pile[Math.min(n-1,i+2)])/9; P.push([x,base(x)-h,base(x)]); }
    cx2.beginPath(); cx2.moveTo(P[0][0],P[0][2]); cx2.lineTo(P[0][0],P[0][1]);
    for(let i=1;i<P.length;i++){ const mx=(P[i-1][0]+P[i][0])/2, my=(P[i-1][1]+P[i][1])/2; cx2.quadraticCurveTo(P[i-1][0],P[i-1][1],mx,my); }
    for(let i=P.length-1;i>=0;i--) cx2.lineTo(P[i][0],P[i][2]+.5); cx2.closePath();
    const top=navR.top-MAXH, g=cx2.createLinearGradient(0,top,0,navR.top+2); g.addColorStop(0,"#ffffff"); g.addColorStop(.55,dk?"#f3f1fa":"#f6f3fd"); g.addColorStop(1,dk?"#d9d4ea":"#ddd6f0");   /* 上亮下暗一點點，像真的雪堆，不用外陰影 */
    cx2.fillStyle=g; cx2.fill(); cx2.lineWidth=.6; cx2.strokeStyle=dk?"rgba(255,255,255,.5)":"rgba(170,160,200,.35)"; cx2.stroke(); }
  function step(t){ raf=requestAnimationFrame(step); if(t-last<33) return; const dt=Math.min(3,(t-last)/16.7||1); last=t;
    if(W!==innerWidth||H!==innerHeight) size(); navR=null; pile=null;   /* 12/25 她：不要積雪，只要飄雪 */
    cx.clearRect(0,0,W,H); cx2.clearRect(0,0,W,H); const dk=document.documentElement.dataset.theme==="dark", FC=dk?"255,255,255":"196,186,222";   /* 淺色模式：雪是淡淡的灰紫，不加陰影（加陰影像泡泡） */
    if(document.querySelector(".xm-tree,.page.ww,.wwo")){ return; }   /* 12/26 她：狼人殺不要下雪 */   /* 聖誕樹抽獎頁本身就有雪景，不再疊一層（會蓋到結果卡） */
    const dmp=Math.pow(.93,dt); for(const f of flakes){ f.ph+=.02*dt; f.y+=(f.vy+f.ey)*dt; f.x+=(Math.sin(f.ph)*f.sw*.6+f.ex)*dt; f.ex*=dmp; f.ey*=dmp; if(f.x<-12) f.x+=W+24; else if(f.x>W+12) f.x-=W+24; if(f.y<-24) f.y+=H+40;
      if(navR&&pile&&f.x>navR.left+2&&f.x<navR.right-2){ const i=Math.round((f.x-navR.left)/COL), h=pile[Math.max(0,Math.min(pile.length-1,i))]||0; if(f.y>=base(f.x)-h){ land(f.x); Object.assign(f,flake()); continue; } }
      if(f.y>H+10){ if(f.ey>1) f.y-=H+30; else Object.assign(f,flake()); }
      cx.globalAlpha=f.a*(dk?1:.9); cx.beginPath(); cx.arc(f.x,f.y,f.r,0,6.283); cx.fillStyle=`rgb(${FC})`; cx.fill(); }
    cx.globalAlpha=1;
    for(let k=bits.length-1;k>=0;k--){ const b=bits[k]; b.vy+=.28*dt; b.vx*=.97; b.x+=b.vx*dt; b.y+=b.vy*dt; b.a-=.012*dt; if(b.a<=0||b.y>H+10){ bits.splice(k,1); continue; } cx.globalAlpha=Math.max(0,b.a)*(dk?.95:.85); cx.beginPath(); cx.arc(b.x,b.y,b.r,0,6.283); cx.fillStyle=`rgb(${FC})`; cx.fill(); }
    cx.globalAlpha=1; drawPile(dk);
    if(Date.now()>=END) stop(true); }
  /* 12/25 她：要跟影片一樣可以把雪清掉 → 手指在底部選單上左右滑，滑過的地方雪會被撥掉、往旁邊飛 */
  function brush(x,dir){ if(!pile||!navR) return; const i0=Math.round((x-navR.left)/COL); for(let d=-7;d<=7;d++){ const j=i0+d; if(j<0||j>=pile.length) continue; const h0=pile[j]; if(h0<.5) continue; const k=Math.abs(d)<=4?0:(Math.abs(d)-4)/4, h=h0*(1-k); pile[j]=h0*k; const ah=j+dir*6; if(ah>=0&&ah<pile.length&&Math.abs(d)<=4) pile[ah]=Math.min(MAXH,pile[ah]+h*.25);   /* 被推的雪一部分堆到前面，像用手撥 */
      const px=navR.left+j*COL; for(let q=0;q<Math.min(3,h/4);q++) if(bits.length<120) bits.push({x:px,y:base(px)-Math.random()*h,r:.6+Math.random()*1.1,vx:dir*(.8+Math.random()*1.6),vy:-.6-Math.random()*1.2,a:1}); } if(!raf) start(); }
  /* 不能在選單上滑（選單本身左右拖是切換分頁），所以是在「積雪那一條」：選單正上方一小段，左右滑就撥掉 */
  const onSnow=(x,y)=>!!(navR&&pile&&x>24&&x>navR.left&&x<navR.right&&y<navR.top+2&&y>navR.top-MAXH-26);

  /* 12/26 她：雪很假，因為畫面怎麼拖、怎麼滑，雪都不理你 → 加物理：
     ① 頁面上下滑：雪跟著被帶動（大片的近、動得多，小片的遠、動得少），放手後慢慢停下來
     ② 手指在畫面上拖：手指附近的雪被手指帶起來的風吹走 */
  const lastS=new WeakMap();
  document.addEventListener("scroll",e=>{ if(!flakes.length) return; const el=e.target===document||e.target===document.documentElement?document.scrollingElement||document.documentElement:e.target; if(!el||el.scrollTop==null) return;
    const now=el.scrollTop, was=lastS.has(el)?lastS.get(el):now; lastS.set(el,now); const dy=now-was; if(!dy||Math.abs(dy)>400) return;
    for(const f of flakes){ const k=.18+f.r*.22; f.y-=dy*k; f.ey=Math.max(-6,Math.min(6,f.ey-dy*.018*f.r)); } },{passive:true,capture:true});
  let tp=null;
  document.addEventListener("touchstart",e=>{ const t=e.touches[0]; if(t) tp={x:t.clientX,y:t.clientY}; },{passive:true,capture:true});
  document.addEventListener("touchmove",e=>{ const t=e.touches[0]; if(!t||!tp) return; const vx=t.clientX-tp.x, vy=t.clientY-tp.y; tp={x:t.clientX,y:t.clientY}; if(!flakes.length) return;
    for(const f of flakes){ const dx=f.x-t.clientX, dy=f.y-t.clientY, d2=dx*dx+dy*dy; if(d2>110*110) continue; const fo=(1-Math.sqrt(d2)/110)*.45; f.ex=Math.max(-9,Math.min(9,f.ex+vx*fo)); f.ey=Math.max(-9,Math.min(9,f.ey+vy*fo)); } },{passive:true,capture:true});
  document.addEventListener("touchend",()=>{ tp=null; },{passive:true,capture:true});
  function start(){ if(raf||document.hidden) return; if(!cv) mk(); if(!flakes.length) for(let i=0;i<N;i++) flakes.push(flake(Math.random()*H)); last=0; raf=requestAnimationFrame(step); }
  function stop(gone){ cancelAnimationFrame(raf); raf=0; if(gone&&cv){ cv.remove(); cv=null; } }
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) stop(); else start(); });
  addEventListener("resize",()=>{ if(cv) size(); });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else setTimeout(start,300);
})();
