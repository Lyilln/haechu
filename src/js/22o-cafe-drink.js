/* 12/16 吧台改成「點一杯」（她：菜單跟咖啡要掛勾、要有特別的玩法）
   - 黑板上的特調＝飲料，大家做的杯套＝外包裝；點單：選一款特調＋選一款杯套 → 店員做飲料的動畫 → 放上吧台
   - 杯子看飲料：珍奶／奶蓋茶／果茶用透明杯（看得到珍珠、奶蓋、果肉），咖啡用紙杯；轉杯子時珍珠會跟著晃
   - 每人每天點 1 杯＝集 1 點；集滿 5 點，生日當天換「壽星生日限定小卡」
   - 壽星本人：黑板上按 ★＝「本人推薦」；點開粉絲的那杯可以簽名
   資料：c.orders=[{id,by,name,m(特調 id),s(杯套 id),ts,d(日期)}]、c.bdGot={email:ts}；菜單的 t＝杯子種類（舊的沒有 t 就照名字猜，只是顯示，不寫回去） */
const CFD_T={pearl:"珍奶",milk:"鮮奶茶",cream:"奶蓋茶",fruit:"果茶",soda:"氣泡飲",coffee:"咖啡",hot:"熱飲"}, CFD_N=5;
/* 12/17 多了鮮奶茶（不加料）、氣泡飲（只有冰塊）、熱飲（紙杯）；畫法沿用原本四種，cfdB 換回原本那種 */
const CFD_TS={pearl:"透明杯・珍珠",milk:"透明杯・不加料",cream:"透明杯・奶蓋",fruit:"透明杯・果肉",soda:"透明杯・冰塊",coffee:"紙杯",hot:"紙杯・可可熱茶"};
const cfdB=t=>({milk:"pearl",soda:"fruit",hot:"coffee"})[t]||t;
const CFD_C=[["奶茶","#C9A083"],["黑糖","#9A6440"],["可可","#6E4332"],["咖啡","#7A4A2C"],["抹茶","#A8BF74"],["芋頭","#B9A0CC"],["莓粉","#EDB0B5"],["草莓","#E3485F"],["水蜜桃","#F4A98C"],["芒果","#F3B23E"],["檸檬","#F0DD72"],["葡萄","#7E3C79"],["藍柑","#5AA9D6"],["薄荷","#8ED1B8"]];
function cfdType(it){ if(it&&CFD_T[it.t]) return it.t; const n=String(it&&it.name||"");
  if(/珍珠|波霸|粉圓|珍奶|QQ/i.test(n)) return "pearl"; if(/氣泡|蘇打|汽水|soda/i.test(n)) return "soda"; if(/奶蓋|芝士|奶霜/.test(n)) return "cream"; if(/咖啡|拿鐵|美式|摩卡|卡布|latte|coffee|mocha/i.test(n)) return "coffee";
  if(/果|莓|檸檬|葡萄|芒果|柳橙|橙|桃|鳳梨|西瓜|百香|柚/.test(n)) return "fruit"; return /茶|奶/.test(n)?"pearl":"coffee"; }
function cfdLiq(it,t){ if(it&&/^#[0-9a-f]{6}$/i.test(it.c||"")) return it.c; const n=String(it&&it.name||"");
  if(t==="cream"){ if(/綠茶|抹茶/.test(n)) return "#9DB46A"; if(/烏龍|青茶/.test(n)) return "#B77A33"; return "#A4512D"; }
  const K=[[/抹茶|綠茶/,"#A8BF74"],[/芋/,"#B9A0CC"],[/黑糖/,"#9A6440"],[/可可|巧克力/,"#6E4332"],[/芒果/,"#F3B23E"],[/葡萄/,"#7E3C79"],[/檸檬|柚/,"#F0DD72"],[/草莓|莓/,t==="fruit"?"#E3485F":"#EDB0B5"],[/水蜜桃|桃/,"#F4A98C"],[/百香/,"#F2B23A"],[/西瓜/,"#F06070"],[/拿鐵|latte/i,"#C9A27E"]];
  for(const [r,c] of K) if(r.test(n)) return c; return t==="fruit"?"#E9965A":t==="coffee"?"#7A4A2C":"#C9A083"; }
const cfdDay=()=>{ const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
const cfdMine=(c,em)=>(c.orders||[]).filter(o=>o.by===em);
const cfdToday=(c,em)=>cfdMine(c,em).some(o=>o.d===cfdDay());
function cfdCount(c){ const n={}; (c.orders||[]).forEach(o=>{ n[o.m]=(n[o.m]||0)+1; }); return n; }
function cfdTop(c){ const n=cfdCount(c); let b=null; Object.keys(n).forEach(k=>{ if(n[k]>=2&&(!b||n[k]>n[b])) b=k; }); return b; }   /* 人氣 No.1：至少 2 杯才算 */
function cfdRand(s){ let h=2166136261; for(const ch of String(s)) h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0; return ()=>{ h=Math.imul(h^(h>>>15),2246822507)>>>0; h=Math.imul(h^(h>>>13),3266489909)>>>0; return ((h^=h>>>16)>>>0)/4294967296; }; }
function cfdShade(hex,k){ const n=parseInt(String(hex).slice(1),16); let r=n>>16&255,g=n>>8&255,b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k))); return `rgb(${f(r)},${f(g)},${f(b)})`; }

/* ---------- 透明杯的幾何（CSS px） ---------- */
function cfdGeo(W,H){ const topY=H*.17, botY=H*.965, rT=W*.40, rB=W*.29; return {W,H,cx:W/2,topY,botY,rT,rB,e:.085,rAt:y=>rT+(rB-rT)*(y-topY)/(botY-topY),sT:H*.47,sB:H*.68,pr:Math.max(2.2,W*.036)}; }
/* 珍珠堆：每顆有角度 a、離中心 q、目標高度 ty（從杯底往上 px） */
function cfdPearls(seed,G,n){ const R=cfdRand(seed), P=[]; const per=7; for(let i=0;i<n;i++){ const row=Math.floor(i/per), a=R()*Math.PI*2, q=Math.sqrt(R())*.92; P.push({a,q,ty:G.pr*(1+row*1.55)+R()*G.pr*.5,y:0,v:0,on:1}); } return P; }
function cfdFruits(seed,G,ice){ const R=cfdRand(seed+"f"), F=[]; for(let i=0;i<11;i++) F.push({a:R()*Math.PI*2,q:.25+R()*.65,y:.03+R()*.9,s:.7+R()*.5,r:R()*Math.PI,k:ice||i%3===0?"ice":"fr"}); return F; }

/* 包照片在圓柱上（跟紙杯杯套同一套做法） */
function cfdBand(x,img,cx,sT,sB,r1,r2,e,rot,dpr){ const A=Math.PI*.82, IW=img.naturalWidth, IH=img.naturalHeight, asp=(A*(r1+r2)/2)/(sB-sT); let sw=IW, sh=IW/asp; if(sh>IH){ sh=IH; sw=IH*asp; } const sx=(IW-sw)/2, sy=(IH-sh)*.4, N=Math.ceil(r1*2*dpr/2);
  for(let k=0;k<N;k++){ const px=-1+2*(k+.5)/N, ang=Math.asin(px); let t=ang+rot*Math.PI*2; t=((t+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; const u=.5+t/A; if(u<0||u>1) continue;
    const dA=Math.asin(Math.min(1,px+2/N))-ang, colW=Math.max(1,dA/A*sw)+.5, q=Math.sqrt(Math.max(0,1-px*px)), y1=sT+q*r1*e, y2=sB+q*r2*e, xm=cx+px*(r1+r2)/2, w=2*r1/N+.6;
    x.drawImage(img,sx+u*sw,sy,colW,sh,xm-w/2,y1,w,y2-y1); } }
function cfdRR(x,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.lineTo(X+w-r,Y); x.quadraticCurveTo(X+w,Y,X+w,Y+r); x.lineTo(X+w,Y+h-r); x.quadraticCurveTo(X+w,Y+h,X+w-r,Y+h); x.lineTo(X+r,Y+h); x.quadraticCurveTo(X,Y+h,X,Y+h-r); x.lineTo(X,Y+r); x.quadraticCurveTo(X,Y,X+r,Y); x.closePath(); }

/* 畫一杯：o={t,liq,img,rot,lvl,cream,seal,straw,band,plate,P,F,sig,label,col,swirl} */
function cfdDraw(cv,o){ const dpr=Math.min(2,window.devicePixelRatio||1), W=cv.clientWidth||120, H=cv.clientHeight||200, w=Math.round(W*dpr), h=Math.round(H*dpr); if(!w||!h) return;
  if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
  const x=cv.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,w,h);
  if(o.t==="coffee"){ /* 咖啡：紙杯（杯套照片可以從下面滑上來） */
    let C=cv._cl; if(!C||C.w!==w||C.h!==h){ const b=cfLayer(w,h); cfCupDraw0(b,W,H,dpr,null,0,"base"); C=cv._cl={w,h,b}; } x.drawImage(C.b,0,0);
    if(o.img&&o.img.naturalWidth&&o.band>0){ x.save(); x.globalAlpha=Math.min(1,o.band*1.6); x.translate(0,(1-o.band)*H*.3*dpr); cfCupDraw0(cv,W,H,dpr,o.img,o.rot||0,"sleeve"); x.restore(); }
    x.setTransform(dpr,0,0,dpr,0,0); if(o.steam){ for(let i=0;i<3;i++){ const ph=o.steam*2+i*1.3; x.strokeStyle=`rgba(255,255,255,${.16*Math.sin(Math.min(1,o.steam)*Math.PI)})`; x.lineWidth=3; x.beginPath(); for(let k=0;k<=12;k++){ const yy=H*.13-k*H*.012, xx=W*(.4+i*.1)+Math.sin(ph+k*.6)*W*.03; k?x.lineTo(xx,yy):x.moveTo(xx,yy); } x.stroke(); } }
    cfdSticker(x,W,H,o,{cx:W/2,y:H*.30,r:W*.40}); cfdSig(x,W,H,o,H*.86); return; }
  const G=cfdGeo(W,H), {cx,topY,botY,e,rAt,pr}=G; x.setTransform(dpr,0,0,dpr,0,0);
  const surfY=botY-(botY-(topY+H*.045))*Math.max(0,Math.min(1,o.lvl==null?1:o.lvl));
  /* 杯子的後半圈 */
  x.save(); x.strokeStyle="rgba(255,255,255,.28)"; x.lineWidth=1; x.beginPath(); x.ellipse(cx,topY,G.rT,G.rT*e,0,Math.PI,Math.PI*2); x.stroke(); x.restore();
  const cupPath=(y0)=>{ const r0=rAt(y0); x.beginPath(); x.moveTo(cx-r0,y0); x.lineTo(cx-G.rB,botY); x.ellipse(cx,botY,G.rB,G.rB*e,0,Math.PI,0,true); x.lineTo(cx+r0,y0); x.ellipse(cx,y0,r0,r0*e,0,0,Math.PI,false); x.closePath(); };
  const proj=(a,q,yy)=>{ const r=rAt(yy)-pr*1.1, s=Math.sin(a), c=Math.cos(a); return {X:cx+s*q*r,Y:yy+c*q*r*e,d:c}; };
  const rotA=(o.rot||0)*Math.PI*2+(o.swirl||0);
  /* 後面的珍珠／果肉（隔著飲料，看起來淡） */
  const pearl=(p,back)=>{ const yy=botY-p.y; const P=proj(p.a+rotA,p.q,yy); if(back!==(P.d<0)) return; const rr=pr*(.92+.08*P.d);
    const g=x.createRadialGradient(P.X-rr*.35,P.Y-rr*.4,rr*.1,P.X,P.Y,rr); g.addColorStop(0,"#7a4a33"); g.addColorStop(.35,"#3a2014"); g.addColorStop(1,"#140904"); x.fillStyle=g; x.globalAlpha=back?.5:1; x.beginPath(); x.arc(P.X,P.Y,rr,0,Math.PI*2); x.fill(); x.globalAlpha=1;
    if(!back){ x.fillStyle="rgba(255,240,225,.55)"; x.beginPath(); x.arc(P.X-rr*.32,P.Y-rr*.38,rr*.22,0,Math.PI*2); x.fill(); } };
  const fruit=(f,back)=>{ const fa=o.fa==null?1:o.fa; if(fa<=0) return; const yy=topY+H*.07+(botY-topY-H*.07)*f.y-(1-fa)*H*.4; const P=proj(f.a+rotA*.85,f.q,yy); if(back!==(P.d<0)) return; const s=W*.07*f.s; x.save(); x.globalAlpha=(back?.55:.95)*Math.min(1,fa*1.5); x.translate(P.X,P.Y); x.rotate(f.r+rotA*.3);
    if(f.k==="ice"){ cfdRR(x,-s*.7,-s*.7,s*1.4,s*1.4,s*.3); x.fillStyle="rgba(255,255,255,.28)"; x.fill(); x.strokeStyle="rgba(255,255,255,.7)"; x.lineWidth=1; x.stroke(); }
    else { x.fillStyle="rgba(255,255,255,.75)"; x.beginPath(); x.ellipse(0,0,s*.88,s*.62,0,0,Math.PI*2); x.fill(); x.fillStyle=cfdShade(o.liq,-.22); x.beginPath(); x.ellipse(0,0,s*.8,s*.55,0,0,Math.PI*2); x.fill(); x.fillStyle=cfdShade(o.liq,.5); x.beginPath(); x.ellipse(0,0,s*.45,s*.28,0,0,Math.PI*2); x.fill(); x.fillStyle="rgba(255,255,255,.6)"; for(let k=0;k<5;k++){ x.beginPath(); x.arc(Math.cos(k*1.3)*s*.55,Math.sin(k*1.3)*s*.35,.8,0,Math.PI*2); x.fill(); } }
    x.restore(); };
  (o.P||[]).forEach(p=>pearl(p,true)); if(o.t==="fruit") (o.F||[]).forEach(f=>fruit(f,true));
  /* 飲料 */
  if(surfY<botY-1){ x.save(); cupPath(surfY); x.clip(); const g=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); g.addColorStop(0,cfdShade(o.liq,-.28)); g.addColorStop(.3,cfdShade(o.liq,.06)); g.addColorStop(.62,o.liq); g.addColorStop(1,cfdShade(o.liq,-.32));
    x.globalAlpha=o.t==="fruit"?.78:.9; x.fillStyle=g; x.fillRect(0,0,W,H); x.globalAlpha=1;
    const gv=x.createLinearGradient(0,surfY,0,botY); gv.addColorStop(0,"rgba(255,255,255,.2)"); gv.addColorStop(.35,"rgba(255,255,255,0)"); gv.addColorStop(1,"rgba(40,10,0,.32)"); x.fillStyle=gv; x.fillRect(0,0,W,H);
    if(o.t==="cream"&&o.cream>0){ const ch=H*.09*Math.min(1,o.cream), y1=surfY, y2=surfY+ch; x.beginPath(); x.moveTo(0,y1-20); x.lineTo(W,y1-20); x.lineTo(W,y2); for(let X=W;X>=0;X-=4){ x.lineTo(X,y2+Math.sin(X*.18+(o.rot||0)*20)*H*.008+Math.sin(X*.07)*H*.006); } x.closePath();
      const gc=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); gc.addColorStop(0,"#E6D9C4"); gc.addColorStop(.35,"#FFFBF3"); gc.addColorStop(1,"#DCCDB6"); x.fillStyle=gc; x.fill(); }
    x.restore();
    /* 液面 */
    const rs=rAt(surfY)-.5; x.save(); x.beginPath(); x.ellipse(cx,surfY,rs,rs*e,0,0,Math.PI*2); x.fillStyle=o.t==="cream"&&o.cream>.3?"#FFF8EC":cfdShade(o.liq,.18); x.fill(); x.restore(); }
  (o.P||[]).forEach(p=>pearl(p,false)); if(o.t==="fruit") (o.F||[]).forEach(f=>fruit(f,false));
  /* 12/17 冰塊浮在上面、吸管泡在飲料裡的那一段（隔著飲料看起來淡淡的） */
  if(o.lvl>=.95&&(o.t==="pearl"||o.ice)&&!o.ice){ const R=cfdRand(String(o.label)+"i"); for(let i=0;i<4;i++){ const yy=surfY+H*(.02+R()*.08), r=rAt(yy), X=cx+(R()-.5)*r*1.3, s=W*(.07+R()*.03); x.save(); x.translate(X,yy); x.rotate(R()*1.2-.6); cfdRR(x,-s/2,-s/2,s,s,s*.25); x.fillStyle="rgba(255,255,255,.22)"; x.fill(); x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=.8; x.stroke(); x.fillStyle="rgba(255,255,255,.5)"; x.fillRect(-s*.3,-s*.32,s*.25,s*.08); x.restore(); } }
  if(o.straw>=.99&&o.t!=="coffee"){ const sx=cx+G.rT*.28, sw=Math.max(2.4,W*.05); x.save(); cupPath(topY); x.clip(); x.translate(sx,topY); x.rotate(.12); x.globalAlpha=.32; x.fillStyle=cfdShade(o.col||"#E58FA8",.35); x.fillRect(-sw/2,0,sw,botY-topY); x.restore(); }
  /* 杯套 */
  if(o.img&&o.img.naturalWidth&&o.band>0){ const off=(1-o.band)*H*.32, sT=G.sT+off, sB=G.sB+off, th=Math.max(1.2,W*.012), r1=rAt(Math.min(sT,botY))+th, r2=rAt(Math.min(sB,botY))+th, im=cfSmallImg(o.img);
    x.save(); x.globalAlpha=Math.min(1,o.band*1.5); x.beginPath(); x.moveTo(cx-r1,sT); x.lineTo(cx-r2,sB); x.ellipse(cx,sB,r2,r2*e,0,Math.PI,0,true); x.lineTo(cx+r1,sT); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI,false); x.closePath(); x.clip();
    x.fillStyle=cfCupBase(im); x.fillRect(0,0,W,H); cfdBand(x,im,cx,sT,sB,r1,r2,e,o.rot||0,dpr);
    const gs=x.createLinearGradient(cx-r1,0,cx+r1,0); [[0,"rgba(0,0,0,.36)"],[.1,"rgba(0,0,0,.1)"],[.3,"rgba(255,255,255,.12)"],[.38,"rgba(255,255,255,0)"],[.8,"rgba(0,0,0,.06)"],[1,"rgba(0,0,0,.38)"]].forEach(([k,c])=>gs.addColorStop(k,c)); x.fillStyle=gs; x.fillRect(0,0,W,H); x.restore();
    x.save(); x.globalAlpha=Math.min(1,o.band*1.5); x.strokeStyle="rgba(0,0,0,.25)"; x.lineWidth=1.6; x.beginPath(); x.ellipse(cx,sB+1,r2,r2*e,0,0,Math.PI); x.stroke(); x.strokeStyle="rgba(255,250,240,.7)"; x.lineWidth=1; x.beginPath(); x.ellipse(cx,sT,r1,r1*e,0,0,Math.PI); x.stroke(); x.restore(); }
  /* 塑膠杯：邊緣、亮面、杯底 */
  x.save(); cupPath(topY); const gp=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); [[0,"rgba(255,255,255,.34)"],[.06,"rgba(255,255,255,.06)"],[.22,"rgba(255,255,255,0)"],[.27,"rgba(255,255,255,.38)"],[.31,"rgba(255,255,255,.05)"],[.86,"rgba(255,255,255,0)"],[.93,"rgba(255,255,255,.22)"],[1,"rgba(255,255,255,.4)"]].forEach(([k,c])=>gp.addColorStop(k,c)); x.fillStyle=gp; x.fill();
  x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=1; x.stroke(); x.restore();
  x.save(); x.strokeStyle="rgba(255,255,255,.5)"; x.lineWidth=1.2; x.beginPath(); x.ellipse(cx,botY,G.rB,G.rB*e,0,0,Math.PI); x.stroke(); x.restore();
  /* 12/17 杯身上的水珠（冰飲才有，杯套那一圈不畫） */
  if(o.lvl>=.95&&o.seal){ const R=cfdRand(String(o.label)+"d"), n=Math.round(W*.32); x.save(); cupPath(topY); x.clip(); for(let i=0;i<n;i++){ const yy=topY+H*.04+R()*(botY-topY-H*.06); if(o.img&&o.band>.9&&yy>G.sT-2&&yy<G.sB+2) continue; const r=rAt(yy), X=cx+(R()*2-1)*r*.9, d=Math.max(.6,W*(.006+R()*.012)); x.fillStyle="rgba(255,255,255,.28)"; x.beginPath(); x.ellipse(X,yy,d*.8,d,0,0,Math.PI*2); x.fill(); x.fillStyle="rgba(255,255,255,.75)"; x.beginPath(); x.arc(X-d*.25,yy-d*.35,d*.32,0,Math.PI*2); x.fill(); } x.restore(); }
  /* 杯口捲邊 */
  x.save(); x.lineWidth=2.2; x.strokeStyle="rgba(255,255,255,.75)"; x.beginPath(); x.ellipse(cx,topY,G.rT,G.rT*e,0,0,Math.PI*2); x.stroke(); x.restore();
  /* 封膜機的壓板 */
  if(o.plate>0){ const py=topY-H*.2+H*.2*o.plate; x.save(); cfdRR(x,cx-G.rT*1.25,py-H*.08,G.rT*2.5,H*.08,6); const gm=x.createLinearGradient(0,py-H*.08,0,py); gm.addColorStop(0,"#5b5148"); gm.addColorStop(1,"#2a241f"); x.fillStyle=gm; x.fill(); x.fillStyle="rgba(255,200,120,.75)"; x.fillRect(cx-G.rT*1.1,py-3,G.rT*2.2,2); x.restore(); }
  /* 封膜 */
  if(o.seal>0){ x.save(); x.globalAlpha=Math.min(1,o.seal); x.beginPath(); x.ellipse(cx,topY,G.rT+1,(G.rT+1)*e,0,0,Math.PI*2); const gf=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); gf.addColorStop(0,"rgba(235,228,220,.92)"); gf.addColorStop(.4,"rgba(255,255,255,.95)"); gf.addColorStop(1,"rgba(225,216,205,.92)"); x.fillStyle=gf; x.fill(); x.clip();
    x.fillStyle=o.col||"#E58FA8"; x.globalAlpha*=.55; for(let i=-6;i<=6;i++){ x.beginPath(); x.ellipse(cx+i*G.rT*.3,topY,G.rT*.06,G.rT*.06*e*2.2,0,0,Math.PI*2); x.fill(); } x.restore(); }
  /* 吸管 */
  if(o.straw>0){ const sx=cx+G.rT*.28, sw=Math.max(2.4,W*.05), len=topY-H*.035, yo=(1-o.straw)*-H*.45, sc=o.col||"#E58FA8"; x.save(); x.translate(sx,topY+yo); x.rotate(.12);
    x.save(); x.beginPath(); x.rect(-sw*2,-len-sw,sw*4,len+sw+(o.seal>0?-.5:H*.18)); x.clip();
    const g=x.createLinearGradient(-sw/2,0,sw/2,0); g.addColorStop(0,cfdShade(sc,-.12)); g.addColorStop(.3,cfdShade(sc,.55)); g.addColorStop(.55,cfdShade(sc,.25)); g.addColorStop(1,cfdShade(sc,-.2)); x.fillStyle=g; x.globalAlpha=.92;
    cfdRR(x,-sw/2,-len,sw,len+H*.18,sw*.35); x.fill(); x.globalAlpha=1; x.fillStyle="rgba(255,255,255,.55)"; x.fillRect(-sw*.22,-len+sw*.5,sw*.14,len+H*.18-sw);
    x.fillStyle=cfdShade(sc,-.35); x.beginPath(); x.ellipse(0,-len+sw*.18,sw*.36,sw*.14,0,0,Math.PI*2); x.fill(); x.restore(); x.restore(); }
  cfdSticker(x,W,H,o,{cx,y:H*.33,r:rAt(H*.33)}); cfdSig(x,W,H,o,H*.875); }
/* 杯子上的貼紙：飲料名（轉到背面就看不到） */
function cfdSticker(x,W,H,o,g){ if(!o.label) return; const vis=Math.cos((o.rot||0)*Math.PI*2-.5); if(vis<.15) return; const sw=W*.36*vis, sh=H*.06, X=g.cx+Math.sin((o.rot||0)*Math.PI*2-.5)*g.r*-.55-sw/2-g.r*.12, Y=g.y-sh/2;
  x.save(); x.globalAlpha=Math.min(1,vis*1.4); cfdRR(x,X,Y,sw,sh,3); x.fillStyle="#FFFDF7"; x.fill(); x.strokeStyle="rgba(0,0,0,.12)"; x.lineWidth=.6; x.stroke(); x.clip();
  x.fillStyle="#3a2617"; let t=String(o.label), t2=t.replace(/^\S+\s+/,""); if(t2) t=t2; if(t.length>7) t=t.slice(0,7)+"…"; let fs=Math.max(6,H*.032); x.font=`600 ${fs}px -apple-system,sans-serif`; const tw=x.measureText(t).width, mw=W*.36*.88; if(tw>mw){ fs*=mw/tw; x.font=`600 ${fs}px -apple-system,sans-serif`; } x.textBaseline="middle"; x.save(); x.translate(X+sw/2,Y+sh/2); x.scale(vis,1); x.textAlign="center"; x.fillText(t,0,0); x.restore(); x.restore(); }   /* 貼紙只寫飲料名（去掉前面的藝人名），太長就縮小字 */
function cfdSig(x,W,H,o,y){ if(!o.sig||!o.sig.naturalWidth) return; const vis=Math.cos((o.rot||0)*Math.PI*2+.4); if(vis<.2) return; const sw=W*.42*vis, sh=sw*o.sig.naturalHeight/o.sig.naturalWidth/Math.max(.2,vis);
  x.save(); x.globalAlpha=Math.min(1,vis*1.3)*.9; x.drawImage(o.sig,W/2-sw/2+Math.sin((o.rot||0)*Math.PI*2+.4)*-W*.12,y-sh/2,sw,Math.min(sh,H*.1)); x.restore(); }

/* ---------- 吧台上的杯子 ---------- */
const CFD_IMG={};
function cfdLoad(id){ if(!id) return Promise.resolve(null); if(CFD_IMG[id]) return CFD_IMG[id]; return CFD_IMG[id]=mediaSrc(id).then(src=>src?new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }):null).catch(()=>null); }
function cfdOrderOpts(c,o){ const m=(c.menu||[]).find(x=>x.id===o.m)||{name:o.mn||""}, s=(c.cups||[]).find(x=>x.id===o.s), v=o.t||cfdType(m), t=cfdB(v), np=v==="milk", ice=v==="soda", G=cfdGeo(120,200);
  return {t,v,np,ice,lb:np?{"加珍珠":"加冰塊"}:ice?{"加果肉跟冰塊":"加冰塊","倒果茶":"倒氣泡飲"}:v==="hot"?{"倒咖啡":"倒熱飲"}:{},liq:cfdLiq(m,t),label:m.name||"",col:cfxCol(c.mid),simg:s&&s.img,sig:o.sig&&(c.art||{}).sig,P:t==="pearl"&&!np?cfdPearls(o.id,G,24).map(p=>(p.y=p.ty,p)):[],F:t==="fruit"?cfdFruits(o.id,G,ice):[],lvl:1,cream:1,seal:1,straw:t==="coffee"?0:1,band:1}; }
let cfdPre=0; function cfdBoot(){ if(!cfdPre&&typeof CFD3_OK==="function"&&CFD3_OK()){ cfdPre=1; setTimeout(()=>{ try{ loadThree(); }catch(e){} },4000); }   /* 12/17 等杯子掉完、黑板寫完才載，不然進吧台那幾秒會卡 */   /* 先把 3D 載好，點開才不會黑一下 */
  document.querySelectorAll("canvas.cfx-drkc:not([data-on])").forEach(async cv=>{ cv.dataset.on="1"; const mid=cv.dataset.m, c=cfCur(mid); if(!c) return; const o=(c.orders||[]).find(x=>x.id===cv.dataset.o); if(!o) return;
  const O=cfdOrderOpts(c,o); const G=cfdGeo(cv.clientWidth||120,cv.clientHeight||200); if(O.P.length) O.P=cfdPearls(o.id,G,24).map(p=>(p.y=p.ty,p)); cfdDraw(cv,O);
  const [im,sg]=await Promise.all([cfdLoad(O.simg),cfdLoad(O.sig)]); O.img=im; O.sig=sg; if(cv.isConnected) cfdDraw(cv,O); }); }
setInterval(()=>{ if(document.querySelector("canvas.cfx-drkc:not([data-on])")) cfdBoot(); },400);
/* 吧台的 html：12/16 她選「吧台只放飲料，杯套收到杯套架」 */
function cfdBarCups(c,mid,star){ const O=(c.orders||[]).slice(-40).reverse();
  return {n:O.length,html:O.map((o,i)=>{ const pos=`style="left:${16.6+i*17.4}%"`, m=(c.menu||[]).find(x=>x.id===o.m);
    return `<div class="cfx-cup drk${ui.cfdNew===o.id?" nw":""}" data-i="${i}" ${pos}><i class="sh"></i><i class="wr"></i><button class="cv" data-a="cfDrk" data-v="${o.id}" data-m="${mid}" aria-label="${esc(o.name||"")} 點的 ${esc(m?m.name:"飲料")}"><canvas class="cfx-cupc cfx-drkc" data-m="${mid}" data-o="${o.id}" data-keep="drk:${o.id}${o.sig?":s":""}"></canvas></button>${o.sig?`<span class="cfx-cpk">簽</span>`:""}<small>${esc(o.name||"")}</small></div>`; }).join("")}; }
/* 杯套架：大家做的杯套都掛在這裡，點一個看整圈杯套；粉絲在這裡做新的杯套；壽星本人按 ★ */
function cfdRack(mid){ const c=cfCur(mid); if(!c) return; document.getElementById("cfdRk")&&document.getElementById("cfdRk").remove(); const w=cfWindow(mid), ss=session()||{}, fan=ss.role!=="artist", mine=ss.role==="artist"&&ss.member===mid, dk=w&&(w.open||w.prep), C=(c.cups||[]).slice().reverse(), used=cfdCount2(c);
  const d=document.createElement("div"); d.id="cfdRk"; d.className="cf2-bns cfd-pk cfd-rk";
  d.innerHTML=`<i class="cf2-bns-dim" data-x="1"></i><div class="cf2-bns-p" role="dialog" aria-label="杯套架"><b>杯套架</b><small class="cfd-rks">${C.length?`${C.length} 款杯套・點一個看整圈`:"還沒有杯套"}${mine?"・按 ★ 選你最愛的":""}</small>
    <div class="cfd-rkg">${C.map(x=>`<div class="it"><button data-a="cfdRkV" data-v="${x.img}" data-n="${esc(x.name||"")}" aria-label="${esc(x.name||"")} 做的杯套"><img data-mid="${x.img}" alt=""></button><small>${esc(x.name||"")}${used[x.id]?`・${used[x.id]} 杯`:""}</small>${cfFav(c,"c:"+x.id)?`<i class="fv">★</i>`:""}${mine&&w&&w.open?`<button class="st ${cfFav(c,"c:"+x.id)?"on":""}" data-a="cfFav" data-v="${mid}" data-k="c:${x.id}" aria-label="藝人最愛">★</button>`:""}</div>`).join("")}</div>
    <div class="cf2-bns-b"><button data-x="1">關閉</button>${fan&&dk?`<label class="p cfd-mkc">做一款杯套<input type="file" accept="image/*" id="cfCup" data-v="${mid}"></label>`:""}</div></div>`;
  document.body.appendChild(d); try{ hydrateMedia(d); }catch(e){}
  d.addEventListener("click",e=>{ if(e.target.closest("[data-x]")){ d.remove(); return; } const b=e.target.closest('[data-a="cfdRkV"]'); if(b) cfCupView(mid,b.dataset.v,b.dataset.n,true); if(e.target.closest('[data-a="cfFav"]')) setTimeout(()=>{ d.remove(); cfdRack(mid); },150); });
  d.addEventListener("change",()=>setTimeout(()=>d.remove(),0)); }
function cfdCount2(c){ const n={}; (c.orders||[]).forEach(o=>{ n[o.s]=(n[o.s]||0)+1; }); return n; }
/* ---------- 點一杯 ---------- */
function cfdStampsHtml(c,em,w){ const n=Math.min(CFD_N,cfdMine(c,em).length), got=(c.bdGot||{})[em], bd=w&&w.open&&w.diff===0||cfPv()===c.mid;
  return `<div class="cfd-stp"><div class="h"><b>${esc((MEMBERS[c.mid]||{}).name||"")} café 集點卡</b><span>${n} / ${CFD_N}</span></div><div class="d">${Array.from({length:CFD_N},(_,i)=>`<i class="${i<n?"on":""}">${i<n?"✓":""}</i>`).join("")}</div>
    <small>${got?"生日限定小卡已經領了，去卡冊看看":n>=CFD_N?(bd?"集滿了！現在就能領":"集滿了！生日當天回來領生日限定小卡"):`每天點 1 杯集 1 點，集滿 ${CFD_N} 點生日當天換壽星生日限定小卡`}</small>
    ${n>=CFD_N&&!got&&bd?`<button class="cfd-get" data-a="cfdGet" data-v="${c.mid}">領生日限定小卡</button>`:""}</div>`; }
function cfdSheet(mid){ const c=cfCur(mid), em=cfMe(), w=cfWindow(mid); if(!c||!em) return; document.getElementById("cfdPk")&&document.getElementById("cfdPk").remove();
  const M=(c.menu||[]).slice().reverse(), C=(c.cups||[]).slice().reverse(), cnt=cfdCount(c), top=cfdTop(c), done=cfdToday(c,em);
  const d=document.createElement("div"); d.id="cfdPk"; d.className="cf2-bns cfd-pk";
  d.innerHTML=`<i class="cf2-bns-dim" data-x="1"></i><div class="cf2-bns-p" role="dialog" aria-label="點一杯"><b>點一杯</b>${cfdStampsHtml(c,em,w)}
    ${done?`<p class="cfd-e">今天已經點過了，明天再來</p>`:!M.length?`<p class="cfd-e">黑板上還沒有特調，先加一杯</p>`:!C.length?`<p class="cfd-e">還沒有杯套，先做一款杯套</p>`:`
    <div class="cfd-h">1．選特調</div><div class="cfd-ms">${M.map((x,i)=>`<button class="${i===0?"on":""}" data-m="${x.id}"><span>${esc(x.name)}</span><em>${CFD_T[cfdType(x)]}</em>${cfFav(c,"m:"+x.id)?`<i class="rec">本人推薦</i>`:top===x.id?`<i class="top">人氣 No.1</i>`:""}${cnt[x.id]?`<small>${cnt[x.id]} 杯</small>`:""}</button>`).join("")}</div>
    <div class="cfd-h">2．選杯套</div><div class="cfd-ss">${C.map((x,i)=>`<button class="${i===0?"on":""}" data-s="${x.id}" aria-label="${esc(x.name||"")} 做的杯套"><img data-mid="${x.img}" alt=""><small>${esc(x.name||"")}</small></button>`).join("")}</div>`}
    <div class="cf2-bns-b"><button data-x="1">${done?"關閉":"取消"}</button>${done||!M.length||!C.length?"":`<button class="p" data-a="cfdGo">點這杯</button>`}</div></div>`;
  document.body.appendChild(d); try{ hydrateMedia(d); }catch(e){}
  d.addEventListener("click",e=>{ if(e.target.closest("[data-x]")){ d.remove(); return; }
    const b=e.target.closest(".cfd-ms button,.cfd-ss button"); if(b){ b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); return; }
    if(e.target.closest('[data-a="cfdGo"]')){ const m=(d.querySelector(".cfd-ms .on")||{}).dataset, s=(d.querySelector(".cfd-ss .on")||{}).dataset; if(!m||!s||!m.m||!s.s) return; d.remove(); cfdOrder(mid,m.m,s.s); } }); }
function cfdOrder(mid,mId,sId){ const c=cfCur(mid), em=cfMe(); if(!c||!em) return; if(cfdToday(c,em)){ toast("今天已經點過了"); return; }
  const m=(c.menu||[]).find(x=>x.id===mId); if(!m){ toast("這款特調已經下架了"); return; }
  const o={id:"o"+Date.now().toString(36)+(Math.random()*1296|0).toString(36),by:em,name:ME.name||"",m:mId,mn:m.name,t:cfdType(m),s:sId,ts:Date.now(),d:cfdDay()};
  /* 12/16 順序：做好 → 在做飲料的畫面上蓋章 → 關掉回到吧台，才看到杯子滑進來（以前三件事疊在一起，還被積分提示蓋住） */
  cfdMake(c,o,close=>{ const c2=cfCur(mid); if(!c2){ close(); return; } if(cfdToday(c2,em)){ toast("今天已經點過了"); close(); return; } (c2.orders=c2.orders||[]).push(o); c2.orders=c2.orders.slice(-300); cfPut(c2);
    cfdStampFx(mid,()=>{ close(); ui.cfdNew=o.id; setTimeout(()=>{ if(ui.cfdNew===o.id) ui.cfdNew=null; },2500); render(); setTimeout(()=>{ try{ fanEarn("cfdrink",10,{cap:10,why:"生日咖啡廳點一杯"}); }catch(e){} },1300); }); }); }
/* 蓋章：印章「啪」一聲蓋下去、墨水暈開；集滿時卡片翻過來 */
function cfdStampFx(mid,onClose){ const c=cfCur(mid), em=cfMe(); if(!c||!em){ onClose&&onClose(); return; } const n=Math.min(CFD_N,cfdMine(c,em).length), w=cfWindow(mid), bd=w&&w.open&&w.diff===0||cfPv()===mid, full=n>=CFD_N, got=(c.bdGot||{})[em];
  const d=document.createElement("div"); d.className="cfd-sfx"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","集點卡");
  d.innerHTML=`<div class="cfd-sc"><div class="f"><b>${esc((MEMBERS[mid]||{}).name||"")} café</b><small>STAMP CARD</small><div class="d">${Array.from({length:CFD_N},(_,i)=>`<i class="${i<n-1?"on":i===n-1?"nw":""}"><em>${i+1}</em></i>`).join("")}</div><span>${n} / ${CFD_N}</span></div>
    <div class="bk"><b>集滿了</b><small>${got?"生日限定小卡已經領了":bd?"現在就能領生日限定小卡":"生日當天回來領生日限定小卡"}</small>${bd&&!got?`<button data-a="cfdGet" data-v="${mid}">領生日限定小卡</button>`:""}</div></div><p>點任何地方回到吧台</p>`;
  document.body.appendChild(d); setTimeout(()=>{ d.classList.add("go"); try{ CFDS.press(); }catch(e){} try{ navigator.vibrate&&navigator.vibrate(25); }catch(e){} },350); if(full) setTimeout(()=>d.classList.add("flip"),1500);
  let gone=false; const bye=()=>{ if(gone) return; gone=true; d.remove(); onClose&&onClose(); }; d.addEventListener("click",bye); d._bye=bye; }

/* ---------- 店員做飲料（大約 4.5 秒，可以跳過） ---------- */
function cfdMake(c,o,done){ const O=cfdOrderOpts(c,o), wv=document.createElement("div"); wv.className="cf2-cupv cfd-mk"; wv.setAttribute("role","dialog"); wv.setAttribute("aria-label","做飲料中");
  wv.innerHTML=`<div class="cf2-cupv-st cp"><canvas></canvas></div><p><b>${esc(O.label)}</b></p><small class="cfd-step">店員準備中</small><button class="cfd-skip">跳過</button>`;
  document.body.appendChild(wv); const cv=wv.querySelector("canvas"), stp=wv.querySelector(".cfd-step"); let raf=0, t0=0, fin=false;
  if(typeof CFD3_OK==="function"&&CFD3_OK()){   /* 12/16 3D 版：雪克杯、水柱、封膜機、音效 */
    const st=wv.querySelector(".cf2-cupv-st"); cv.classList.add("cfd-ph"); { const P0=Object.assign({},O,{lvl:0,cream:0,seal:0,straw:0,band:0,P:[],F:[]}); requestAnimationFrame(()=>cfdDraw(cv,P0)); } const sb=document.createElement("button"); sb.className="cfd-snd"; const lab=()=>{ sb.textContent=CFDS.on()?"音效 開":"音效 關"; }; lab(); sb.onclick=()=>{ CFDS.set(!CFDS.on()); lab(); }; wv.appendChild(sb);
    let done3=false; const end=()=>{ if(done3) return; done3=true; wv.classList.add("ok"); stp.textContent="好了！"; setTimeout(()=>done(()=>{ try{ api.stop(); }catch(e){} wv.remove(); }),700); };
    const api=cfd3(st,O,{make:true,onStep:t=>{ stp.textContent=O.lb[t]||t; },onDone:end,onReady:()=>{ cv.remove(); }}); cfdLoad(O.simg).then(im=>{ O.img=im; if(im&&api.setImg) api.setImg(im); });
    wv.querySelector(".cfd-skip").addEventListener("click",()=>{ api.finish(); }); return; }
  const G=cfdGeo(cv.clientWidth||200,cv.clientHeight||330); O.P=O.t==="pearl"&&!O.np?cfdPearls(o.id,G,24).map(p=>(p.y=G.botY-G.topY+G.pr*2+p.ty*.3,p.v=0,p.on=0,p)):[]; O.P.forEach((p,i)=>p.dl=.15+i*.022);
  Promise.all([cfdLoad(O.simg)]).then(([im])=>{ O.img=im; });
  const T=O.t==="coffee"?[["倒咖啡",0,1.5],["套上杯套",1.5,2.6]]:O.t==="pearl"?[["加珍珠",0,1.1],["倒奶茶",.9,2],["封膜",2,2.8],["插吸管",2.8,3.4],["套上杯套",3.4,4.2]]:O.t==="cream"?[["倒茶",0,1.1],["加奶蓋",1.1,1.9],["封膜",1.9,2.7],["插吸管",2.7,3.3],["套上杯套",3.3,4.1]]:[["加果肉跟冰塊",0,.9],["倒果茶",.7,1.8],["封膜",1.8,2.6],["插吸管",2.6,3.2],["套上杯套",3.2,4]];
  const END=T[T.length-1][2]+.5, ph=(k,t)=>{ const s=T.find(x=>x[0]===k); return s?Math.max(0,Math.min(1,(t-s[1])/(s[2]-s[1]))):1; }, ease=v=>1-Math.pow(1-v,3);
  const finish=()=>{ if(fin) return; fin=true; cancelAnimationFrame(raf); wv.classList.add("ok"); stp.textContent="好了！"; setTimeout(()=>done(()=>wv.remove()),600); };
  wv.querySelector(".cfd-skip").addEventListener("click",finish);
  let last=0; const frame=now=>{ if(!wv.isConnected||fin) return; raf=requestAnimationFrame(frame); if(!t0){ t0=now; last=now; } const t=(now-t0)/1000, dt=Math.min(.033,(now-last)/1000); last=now; const cur=T.find(x=>t>=x[1]&&t<x[2]); if(cur) stp.textContent=O.lb[cur[0]]||cur[0];
    if(O.t==="coffee"){ O.steam=t; O.band=ease(ph("套上杯套",t)); }
    else { const pour=O.t==="pearl"?"倒奶茶":O.t==="cream"?"倒茶":"倒果茶"; O.lvl=ease(ph(pour,t)); O.cream=ease(ph("加奶蓋",t)); const sp=ph("封膜",t); O.plate=sp<=0?0:Math.sin(sp*Math.PI); O.seal=sp>.5?1:0; O.straw=ease(ph("插吸管",t)); O.band=ease(ph("套上杯套",t));
      if(O.t==="fruit"){ O.F=O._F||(O._F=cfdFruits(o.id,G,O.ice)); O.fa=ease(ph("加果肉跟冰塊",t)); O.lvl=Math.max(O.lvl,.001); }
      /* 珍珠：一顆一顆掉進去，有重力、落地會彈一下（倒了奶茶以後在液體裡掉得慢） */
      O.P.forEach(p=>{ if(t<p.dl) return; const inLiq=p.y<(G.botY-G.topY)*O.lvl; p.v-=(inLiq?900:2200)*dt; if(inLiq) p.v*=.9; p.y+=p.v*dt; if(p.y<=p.ty){ p.y=p.ty; p.v=-p.v*.32; if(Math.abs(p.v)<20) p.v=0; } }); }
    cfdDraw(cv,O); if(t>END) finish(); };
  raf=requestAnimationFrame(frame); }

/* ---------- 點開吧台上的一杯：可以轉、珍珠會晃 ---------- */
function cfdView(mid,oid){ const c=cfCur(mid); if(!c) return; const o=(c.orders||[]).find(x=>x.id===oid); if(!o) return; const O=cfdOrderOpts(c,o), s=(c.cups||[]).find(x=>x.id===o.s), ss=session()||{}, isArt=ss.role==="artist"&&ss.member===mid, sigId=(c.art||{}).sig;
  const w=document.createElement("div"); w.className="cf2-cupv"; w.setAttribute("role","dialog"); w.setAttribute("aria-label",O.label);
  w.innerHTML=`<button class="cf2-cupv-x" aria-label="關閉">${typeof XI!=="undefined"?XI:"×"}</button><div class="cf2-cupv-st cp"><canvas></canvas></div><p><b>${esc(o.name||"")}</b> 點的 ${esc(O.label)}</p><small>${s&&s.name?`杯套：${esc(s.name)} 做的・`:""}左右拖動，轉一圈看看</small>
    ${isArt?`<div class="cf2-tk cf2-cupv-tk">${o.sig?`<small>你簽過名了</small>`:sigId?`<button data-a="cfdSig" data-v="${mid}" data-k="${oid}">在這杯簽名</button>`:`<small>先到咖啡廳牆上簽名，就能在杯子上簽</small>`}</div>`:(()=>{ try{ const h=s?cfgBarHtml(mid,s.img):""; return h?`<div class="cf2-tk cf2-cupv-tk">${h}</div>`:""; }catch(e){ return ""; } })()}`;
  document.body.appendChild(w); const cv=w.querySelector("canvas"); let rot=0, v=0, drag=null, raf=0, sw=0, sv=0, dirty=1;
  if(typeof CFD3_OK==="function"&&CFD3_OK()){   /* 12/16 3D 版：可以轉、可以換角度，珍珠和液面有物理 */
    const st=w.querySelector(".cf2-cupv-st"); cv.classList.add("cfd-ph"); requestAnimationFrame(()=>cfdDraw(cv,O)); w.querySelector(".cf2-cupv>small, small").textContent=`${s&&s.name?`杯套：${s.name} 做的・`:""}左右拖動轉杯子、上下拖動換角度`;
    const api=cfd3(st,O,{onReady:()=>{ cv.remove(); }}); Promise.all([cfdLoad(O.simg),cfdLoad(O.sig)]).then(([im,sg])=>{ O.img=im; O.sigI=sg; if(im&&api.setImg) api.setImg(im); if(sg&&api.setSig) api.setSig(sg); });   /* 3D 還沒載好時，圖先放在 O 裡，載好會自己拿 */
    w.addEventListener("click",e=>{ if(e.target.closest(".cf2-cupv-x")||e.target===w){ try{ api.stop(); }catch(_){} w.remove(); return; }
      const b=e.target.closest('[data-a="cfdSig"]'); if(b){ e.stopPropagation(); const c2=cfCur(mid), o2=c2&&(c2.orders||[]).find(x=>x.id===oid); if(!o2) return; o2.sig=1; cfPut(c2); cfdLoad(sigId).then(sg=>{ O.sigI=sg; if(sg&&api.setSig) api.setSig(sg); }); b.parentNode.innerHTML="<small>簽好了</small>"; render(); toast("簽好了"); } }); return; }
  const G=cfdGeo(cv.clientWidth||200,cv.clientHeight||330); if(O.P.length) O.P=cfdPearls(o.id,G,24).map(p=>(p.y=p.ty,p)); if(O.F.length) O.F=cfdFruits(o.id,G);
  Promise.all([cfdLoad(O.simg),cfdLoad(O.sig)]).then(([im,sg])=>{ O.img=im; O.sig=sg; dirty=1; });
  /* 飲料不會跟著杯子一起轉：杯子轉，裡面的珍珠慢半拍才跟上，還會晃 */
  let lastR=0; const loop=()=>{ if(!w.isConnected) return; raf=requestAnimationFrame(loop); if(!drag&&Math.abs(v)>.0002){ rot+=v; v*=.94; dirty=1; }
    const dr=rot-lastR; lastR=rot; sv+=(-dr*Math.PI*2*.85)-sw*.06; sv*=.9; sw+=sv; if(Math.abs(sw)>.001||Math.abs(sv)>.001) dirty=1;
    if(O.P.length&&Math.abs(dr)>.002) O.P.forEach(p=>{ if(p.y<=p.ty+.5) p.v+=Math.abs(dr)*600*(.5+((p.a*7)%1)); });
    O.P.forEach(p=>{ if(p.y>p.ty||p.v){ p.v-=900/60; p.v*=.9; p.y+=p.v/60; if(p.y<=p.ty){ p.y=p.ty; p.v=0; } dirty=1; } });
    if(dirty){ dirty=0; O.rot=rot; O.swirl=sw; cfdDraw(cv,O); } };
  loop(); const st=w.querySelector(".cf2-cupv-st");
  st.addEventListener("pointerdown",e=>{ drag={x:e.clientX,r:rot}; v=0; st.setPointerCapture(e.pointerId); });
  st.addEventListener("pointermove",e=>{ if(!drag) return; const nr=drag.r-(e.clientX-drag.x)/(st.clientWidth*1.6); v=nr-rot; rot=nr; dirty=1; }); const up=()=>{ drag=null; }; st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up);
  w.addEventListener("click",e=>{ if(e.target.closest(".cf2-cupv-x")||e.target===w){ cancelAnimationFrame(raf); w.remove(); return; }
    const b=e.target.closest('[data-a="cfdSig"]'); if(b){ e.stopPropagation(); const c2=cfCur(mid), o2=c2&&(c2.orders||[]).find(x=>x.id===oid); if(!o2) return; o2.sig=1; cfPut(c2); cfdLoad(sigId).then(sg=>{ O.sig=sg; dirty=1; }); b.parentNode.innerHTML="<small>簽好了</small>"; render(); toast("簽好了"); } }); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="cfDrk"],[data-a="cfdOpen"],[data-a="cfdGet"],[data-a="cfdTp"],[data-a="cfdRack"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  const a=b.dataset.a; if(a==="cfDrk") cfdView(b.dataset.m,b.dataset.v); else if(a==="cfdOpen") cfdSheet(b.dataset.v); else if(a==="cfdRack") cfdRack(b.dataset.v); else if(a==="cfdGet") cfdGet(b.dataset.v);
  else if(a==="cfdTp"){ b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); } },true);

/* ---------- 生日限定小卡：虛擬專輯 bd_<咖啡廳 id>，卡面用壽星最多讚的海報（或官方照）畫一張生日卡 ---------- */
function bdAlb(cid){ const c=cfAll()[cid]; if(!c||!c.mid||!MEMBERS[c.mid]) return null; const m=MEMBERS[c.mid];
  return {id:"bd_"+cid,gid:m.group,title:`${m.name} 生日咖啡廳 ${c.y}`,ord:"生日限定小卡",sys:1,fm:1,ts:0,vers:[],ex:[{id:"bd",rule:"bd",name:"生日限定小卡",w:5.5,h:8.5,pool:[{id:"b1",mid:c.mid}]}]}; }
async function cfdBdFace(c){ const key=`ph|bd_${c.id}|b1|f`; if(PCI[key]) return true; const W=550,H=850, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d"), col=cfxCol(c.mid), m=MEMBERS[c.mid]||{};
  let im=null; try{ const p=cfTopPoster(c); if(p) im=await cfdLoad(p.img); if(!im){ const u=(S.get(K.mPhoto,{})||{})[c.mid]; if(u){ const bl=await (await fetch(u)).blob(); im=await new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=URL.createObjectURL(bl); }); } } }catch(e){}
  x.fillStyle=cfdShade(col,.75); x.fillRect(0,0,W,H);
  if(im){ const s=Math.max(W/im.naturalWidth,H/im.naturalHeight), iw=im.naturalWidth*s, ih=im.naturalHeight*s; x.drawImage(im,(W-iw)/2,(H-ih)*.35,iw,ih); }
  const g=x.createLinearGradient(0,H*.55,0,H); g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.6)"); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.strokeStyle="rgba(255,255,255,.85)"; x.lineWidth=3; x.strokeRect(22,22,W-44,H-44); x.fillStyle="#fff"; x.textAlign="center";
  x.font="italic 600 52px 'Cormorant Garamond',Georgia,serif"; x.fillText("Happy Birthday",W/2,H-150); x.font="600 30px -apple-system,sans-serif"; x.fillText(String(m.name||""),W/2,H-100);
  const b=String(getBdays()[c.mid]||m.bday||"").split("-"); x.font="500 20px -apple-system,sans-serif"; x.fillStyle="rgba(255,255,255,.85)"; x.fillText(`${c.y}.${String(b[0]||"").padStart(2,"0")}.${String(b[1]||"").padStart(2,"0")}  ·  CAFÉ LIMITED`,W/2,H-62);
  x.fillStyle=col; x.beginPath(); x.arc(W-62,62,22,0,Math.PI*2); x.fill(); x.fillStyle="#fff"; x.font="700 16px -apple-system,sans-serif"; x.fillText("BD",W-62,68);
  try{ const bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.9)); if(!bl) return false; await PIMG.put(key,bl); return true; }catch(e){ return false; } }
async function cfdGet(mid){ const c=cfCur(mid), em=cfMe(), w=cfWindow(mid); if(!c||!em) return; c.bdGot=c.bdGot||{}; if(c.bdGot[em]){ toast("你已經領過了"); return; }
  if(cfdMine(c,em).length<CFD_N){ toast(`集滿 ${CFD_N} 點才能領`); return; } if(!(w&&w.open&&w.diff===0)&&cfPv()!==mid){ toast("生日當天才能領"); return; }
  document.querySelectorAll(".cfd-sfx").forEach(x=>{ if(x._bye) x._bye(); else x.remove(); }); toast("生日限定小卡準備中…"); const ok=await cfdBdFace(c); if(!ok){ toast("卡面做不出來，等一下再試"); return; }
  const c2=cfCur(mid); c2.bdGot=c2.bdGot||{}; if(c2.bdGot[em]) return; c2.bdGot[em]=Date.now(); cfPut(c2); const cid=`it|bd_${c2.id}|bd|b1`; giveItem([cid]); document.getElementById("cfdPk")&&document.getElementById("cfdPk").remove(); render();
  /* 小卡從信封裡抽出來，再打開 3D 小卡 */
  const d=document.createElement("div"); d.className="cfd-rv"; d.innerHTML=`<div class="env"><i class="cd" style="background-image:url(${PCI[`ph|bd_${c2.id}|b1|f`]||""})"></i><i class="fr"></i></div><p>生日限定小卡</p>`; document.body.appendChild(d);
  try{ CFDS.slide(); }catch(e){} setTimeout(()=>d.classList.add("go"),60); setTimeout(()=>{ d.remove(); try{ openItemView(cid); confetti(innerWidth/2,innerHeight*.4); }catch(e){ toast("領到了！去卡冊看看"); } },1700); }

/* ---------- 加一杯生日特調（12/17 她：種類太少、彈窗很醜 → 改成咖啡廳風格的底部面板，上面即時預覽杯子） ---------- */
function cfdMenuSheet(mid){ document.getElementById("cfdMn")&&document.getElementById("cfdMn").remove(); const d=document.createElement("div"); d.id="cfdMn"; d.className="cf2-bns cfd-pk cfd-mn";
  d.innerHTML=`<i class="cf2-bns-dim" data-x="1"></i><div class="cf2-bns-p" role="dialog" aria-label="加一杯生日特調"><b>加一杯生日特調</b><small>寫上黑板，大家點單時就能選這杯</small>
    <div class="cfd-mnv"><canvas></canvas></div>
    <div class="cfd-mni"><input id="cfMenuIn" maxlength="16" placeholder="特調名稱，例如：草莓雲朵奶蓋" autocomplete="off"><span>0/16</span></div>
    <div class="cfd-h">杯子・種類</div><div class="cfd-tp" role="group" aria-label="種類">${Object.keys(CFD_T).map((k,i)=>`<button type="button" class="${i===0?"on":""}" data-k="${k}"><b>${CFD_T[k]}</b><small>${CFD_TS[k]}</small></button>`).join("")}</div>
    <div class="cfd-h">顏色・<span class="cfd-cn">照名字自動</span></div><div class="cfd-cl" role="group" aria-label="顏色"><button type="button" class="on au" data-c="" aria-label="照名字自動">自動</button>${CFD_C.map(([n,c])=>`<button type="button" data-c="${c}" data-n="${n}" aria-label="${n}" style="background:${c}"></button>`).join("")}</div>
    <div class="cf2-bns-b"><button data-x="1">取消</button><button class="p" data-a="cfdMnOk" disabled>加到菜單</button></div></div>`;
  document.body.appendChild(d); const cv=d.querySelector("canvas"), inp=d.querySelector("input"), ok=d.querySelector('[data-a="cfdMnOk"]'), cur=()=>({v:(d.querySelector(".cfd-tp .on")||{}).dataset.k||"pearl",c:(d.querySelector(".cfd-cl .on")||{}).dataset.c||""});
  const pv=()=>{ const {v,c}=cur(), t=cfdB(v), it={name:inp.value,t:v,c}, G=cfdGeo(cv.clientWidth||110,cv.clientHeight||170);
    cfdDraw(cv,{t,liq:cfdLiq(it,t),label:"",col:cfxCol(mid),P:t==="pearl"&&v!=="milk"?cfdPearls("pv",G,24).map(p=>(p.y=p.ty,p)):[],F:t==="fruit"?cfdFruits("pv",G,v==="soda"):[],lvl:1,cream:1,seal:1,straw:t==="coffee"?0:1,band:0,steam:t==="coffee"?.5:0}); };
  requestAnimationFrame(pv); setTimeout(()=>inp.focus(),250);
  inp.addEventListener("input",()=>{ d.querySelector(".cfd-mni span").textContent=`${[...inp.value].length}/16`; ok.disabled=!inp.value.trim(); if(!cur().c) pv(); });
  d.addEventListener("click",e=>{ if(e.target.closest("[data-x]")){ d.remove(); return; } const b=e.target.closest(".cfd-tp button,.cfd-cl button");
    if(b){ b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); if(b.dataset.c!=null) d.querySelector(".cfd-cn").textContent=b.dataset.n||"照名字自動"; pv(); return; }
    if(e.target.closest('[data-a="cfdMnOk"]')){ const v=inp.value.trim(); if(!v) return; if(!isAdminAcct()&&banBlock(v)) return; const {v:t,c:col}=cur(), c=cfCur(mid); if(!c) return;
      c.menu.push(Object.assign({id:"m"+Date.now().toString(36),name:v,t,by:cfMe(),by_n:ME.name,ts:Date.now()},col?{c:col}:{})); c.menu=c.menu.slice(-30); cfPut(c); fanEarn("cfdeco_"+c.id,50,{cap:150,life:1,why:"幫忙佈置咖啡廳"}); d.remove(); const y=window.scrollY; render(); window.scrollTo(0,y); } }); }
