/* 12/18 她：加特調做成小遊戲、選擇要多（50～70 種以上）→ 調飲台：一步一步自己做，做出來的樣子照實保留
   1 選杯子（4）→ 2 倒基底（9，按住倒、對刻度線）→ 3 加料（8，最多 2 種，用湯匙拖進杯子）→ 4 搖一搖（搖手機或快速左右滑；不搖會分層）
   → 5 頂層（6：奶蓋、奶泡、鮮奶油、黑糖漿、拉花、不加，用手指拉／畫）→ 6 取名字、上黑板
   菜單資料多一個 r（配方）：{cup,base,add:[],top,lvl,mix,tp:[[k,x,y]],cov,wh,sy:[],art:[[x,y]|null...]}；t 照配方換成舊的種類（3D 和舊畫法用） */
const CFM_CUP={plastic:["高塑膠杯","封膜"],dome:["胖胖杯","圓頂蓋"],glass:["玻璃直筒杯",""],mason:["梅森罐","有把手"],paper:["外帶紙杯","熱飲"],mug:["馬克杯","陶瓷"],sundae:["聖代杯","高腳"],collins:["可林杯","細長"],rocks:["威士忌杯","矮杯"],milk:["牛奶瓶",""],bulb:["燈泡杯",""],beer:["啤酒杯","有把手"]};
const CFM_STRAW={plastic:1,dome:1,glass:1,mason:1,collins:1,milk:1,bulb:1,sundae:1};
const CFM_GLASS={glass:1,mason:1,collins:1,rocks:1,beer:1};
/* 12/18 她：基底、加料、頂層太少 → 基底 23、加料 14（最多 3 種）、頂層 7＋撒在上面的裝飾 7（可以疊） */
const CFM_BASE={black:["紅茶","#A4512D"],green:["綠茶","#B9C27C"],oolong:["烏龍","#B77A33"],jasmine:["茉莉","#D9C27A"],matcha:["抹茶","#7FA650"],hojicha:["焙茶","#9B5E36"],
  milktea:["奶茶","#C9A083"],milk:["鮮奶","#F1ECE3"],brownmilk:["黑糖鮮奶","#C79A72"],taromilk:["芋頭牛奶","#BFA6CF"],berrymilk:["草莓牛奶","#F2B6C3"],coconut:["椰奶","#F4EFE6"],
  coffee:["咖啡","#6A3F25"],latte:["拿鐵","#B98C64"],cocoa:["可可","#6E4332"],
  soda:["氣泡水","#DCEFF0"],juice:["柳橙汁","#F3A53A"],mango:["芒果","#F6C243"],peach:["水蜜桃","#F7B49A"],watermelon:["西瓜","#F06A6A"],grape:["葡萄","#7C3F7A"],lemon:["蜂蜜檸檬","#F2D27A"],butterfly:["蝶豆花","#5B7FD6"]};
const CFM_BG=[["茶",["black","green","oolong","jasmine","matcha","hojicha"]],["奶",["milktea","milk","brownmilk","taromilk","berrymilk","coconut"]],["咖啡・可可",["coffee","latte","cocoa"]],["果汁・氣泡",["soda","juice","mango","peach","watermelon","grape","lemon","butterfly"]]];
const CFM_LAYER={milktea:1,latte:1,brownmilk:1,taromilk:1,berrymilk:1,matcha:1,hojicha:1,coffee:1,cocoa:1};   /* 沒搖會分層（下面奶、上面茶／咖啡） */
const CFM_FIZZ={soda:1,lemon:1,butterfly:1};
const CFM_ADD={pearl:"珍珠",crystal:"白玉珍珠",taro:"芋圓",coco:"椰果",grass:"仙草",pudding:"布丁",aiyu:"愛玉",fengo:"粉粿",redbean:"紅豆",aloe:"蘆薈",fruit:"果肉",lemon:"檸檬片",mint:"薄荷葉",ice:"冰塊"};
const CFM_TOP={none:"不加",cream:"奶蓋",cheese:"起司奶蓋",foam:"奶泡",whip:"鮮奶油",syrup:"黑糖漿",art:"拉花"};
const CFM_DEC={caramel:"焦糖醬",choco:"巧克力醬",cinnamon:"肉桂粉",cocoapow:"可可粉",matchapow:"抹茶粉",sprinkle:"彩色糖珠",cookie:"餅乾碎"};
const CFM_FLOAT={ice:1,fruit:1,lemon:1,mint:1};
const CFM_ADDMAX=3;
/* 杯子能做的頂層：塑膠杯有封膜、紙杯有蓋子、圓頂蓋放得下鮮奶油但看不到拉花、燈泡杯牛奶瓶杯口太小 */
const cfmDecOk=cup=>cup!=="plastic"&&cup!=="paper";
const cfmTopOk=(cup,k0)=>{ const k=k0==="cheese"?"cream":k0; return k==="none"||(cup==="paper"?false:cup==="plastic"?["cream","foam","syrup"].includes(k):cup==="dome"?k!=="art":(cup==="bulb"||cup==="milk")?k!=="art"&&k!=="whip":true); };
const cfmAddOk=(cup,k)=>!(cup==="paper"&&k==="ice");
function cfmLegacyT(r){ return r.cup==="paper"?"coffee":(r.top==="cream"||r.top==="cheese")?"cream":(r.add||[]).includes("pearl")?"pearl":(r.add||[]).some(k=>k==="fruit"||k==="ice")||r.base==="soda"||r.base==="juice"?"fruit":"milk"; }
/* 配方 → 畫杯子用的參數 */
function cfdROpts(m,seed){ const r=m.r||{}, liq=/^#[0-9a-f]{6}$/i.test(m.c||"")?m.c:(CFM_BASE[r.base]||CFM_BASE.milktea)[1], paper=r.cup==="paper";
  return {r,t:paper?"coffee":"pearl",v:cfmLegacyT(r),liq,cup:r.cup,top:r.top==="cheese"?"cream":r.top||"none",cheese:r.top==="cheese"?1:0,cov:r.cov==null?1:r.cov,wh:r.wh||0,mix:r.mix?1:0,lvl:Math.max(.05,Math.min(1.08,r.lvl==null?.85:r.lvl)),
    P:[],F:[],TP:(r.tp||[]).map(([k,x,y],i)=>({k,x,y,s:(i*37%10)/10})),seal:r.cup==="plastic"?1:0,straw:CFM_STRAW[r.cup]?1:0,cream:1}; }
/* ---------- 額外的畫法（給 cfdDraw 叫） ---------- */
function cfdX(x,o,G,ph,A){ const {W,H,cx,topY,botY,e,rAt}=G, surfY=A.surfY, liq=A.liq, r=o.r||{};
  const toppingAt=(t,back)=>{ const q=Math.max(.25,Math.min(.95,Math.abs(t.x)+.1)), a=Math.asin(Math.max(-1,Math.min(1,t.x/q))), yy=CFM_FLOAT[t.k]?Math.max(surfY+H*.012,botY-t.y*(botY-topY)):botY-t.y*(botY-topY), P=A.proj(a+A.rotA,q,yy); if(back!==(P.d<0)) return;
    const s=W*({pearl:.05,crystal:.05,taro:.055,coco:.06,grass:.07,pudding:.11,fruit:.075,ice:.07,aiyu:.065,fengo:.07,redbean:.03,aloe:.06,lemon:.09,mint:.07}[t.k]||.05)*(.85+t.s*.4); x.save(); x.globalAlpha=back?.45:1; x.translate(P.X,P.Y);
    if(t.k==="pearl"||t.k==="taro"){ const c1=t.k==="pearl"?["#7a4a33","#3a2014","#140904"]:(t.s>.5?["#F6E0B8","#E3B072","#B4783E"]:["#E2D2F0","#B596D6","#7B5AA6"]), g=x.createRadialGradient(-s*.3,-s*.35,s*.1,0,0,s*.95); g.addColorStop(0,c1[0]); g.addColorStop(.4,c1[1]); g.addColorStop(1,c1[2]); x.fillStyle=g; x.beginPath(); x.arc(0,0,s*(t.k==="taro"?1.05:.85),0,Math.PI*2); x.fill(); if(!back){ x.fillStyle="rgba(255,250,240,.55)"; x.beginPath(); x.arc(-s*.28,-s*.3,s*.2,0,Math.PI*2); x.fill(); } }
    else if(t.k==="coco"){ x.rotate(t.s*2); cfdRR(x,-s*.6,-s*.6,s*1.2,s*1.2,s*.25); x.fillStyle="rgba(250,250,240,.62)"; x.fill(); x.strokeStyle="rgba(255,255,255,.8)"; x.lineWidth=.7; x.stroke(); }
    else if(t.k==="grass"){ x.rotate(t.s*2); cfdRR(x,-s*.7,-s*.7,s*1.4,s*1.4,s*.2); x.fillStyle="#241712"; x.fill(); x.fillStyle="rgba(255,255,255,.25)"; x.fillRect(-s*.5,-s*.55,s*.35,s*.12); }
    else if(t.k==="pudding"){ x.beginPath(); x.moveTo(-s*.8,s*.55); x.lineTo(-s*.55,-s*.55); x.lineTo(s*.55,-s*.55); x.lineTo(s*.8,s*.55); x.closePath(); x.fillStyle="#F4CF62"; x.fill(); x.fillStyle="#8A4B1D"; x.fillRect(-s*.55,-s*.6,s*1.1,s*.22); }
    else if(t.k==="fruit"){ x.rotate(t.s*3); x.fillStyle="rgba(255,255,255,.75)"; x.beginPath(); x.ellipse(0,0,s*.95,s*.62,0,0,Math.PI*2); x.fill(); x.fillStyle=cfdShade(liq,-.22); x.beginPath(); x.ellipse(0,0,s*.86,s*.55,0,0,Math.PI*2); x.fill(); x.fillStyle=cfdShade(liq,.5); x.beginPath(); x.ellipse(0,0,s*.45,s*.27,0,0,Math.PI*2); x.fill(); }
    else if(t.k==="crystal"){ const g=x.createRadialGradient(-s*.3,-s*.35,s*.05,0,0,s*.9); g.addColorStop(0,"rgba(255,255,255,.95)"); g.addColorStop(.5,"rgba(240,240,245,.6)"); g.addColorStop(1,"rgba(200,205,215,.45)"); x.fillStyle=g; x.beginPath(); x.arc(0,0,s*.85,0,Math.PI*2); x.fill(); x.strokeStyle="rgba(255,255,255,.8)"; x.lineWidth=.6; x.stroke(); }
    else if(t.k==="aiyu"||t.k==="aloe"||t.k==="fengo"){ x.rotate(t.s*2-1); const z=s*1.3, c=t.k==="aiyu"?["rgba(246,226,150,.6)","rgba(200,160,60,.5)"]:t.k==="aloe"?["rgba(210,240,200,.6)","rgba(120,170,110,.5)"]:["rgba(214,150,70,.72)","rgba(140,80,30,.6)"]; cfdRR(x,-z/2,-z/2,z,z*(t.k==="fengo"?.8:1),z*.25); x.fillStyle=c[0]; x.fill(); x.strokeStyle=c[1]; x.lineWidth=.8; x.stroke(); x.fillStyle="rgba(255,255,255,.55)"; x.fillRect(-z*.32,-z*.36,z*.24,z*.1); }
    else if(t.k==="redbean"){ x.rotate(t.s*3); x.fillStyle="#6E1F1A"; x.beginPath(); x.ellipse(0,0,s*1.2,s*.85,0,0,Math.PI*2); x.fill(); x.fillStyle="rgba(255,220,210,.45)"; x.beginPath(); x.arc(-s*.4,-s*.3,s*.28,0,Math.PI*2); x.fill(); }
    else if(t.k==="lemon"){ x.rotate(t.s*2); x.scale(1,.55+t.s*.3); x.fillStyle="#E9C93C"; x.beginPath(); x.arc(0,0,s,0,Math.PI*2); x.fill(); x.fillStyle="#FBF0B4"; x.beginPath(); x.arc(0,0,s*.86,0,Math.PI*2); x.fill(); x.strokeStyle="rgba(230,200,70,.9)"; x.lineWidth=.7; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; x.beginPath(); x.moveTo(0,0); x.lineTo(Math.cos(a)*s*.8,Math.sin(a)*s*.8); x.stroke(); } }
    else if(t.k==="mint"){ x.rotate(t.s*3); x.fillStyle="#4FA35A"; x.beginPath(); x.moveTo(-s,0); x.quadraticCurveTo(0,-s*.75,s,0); x.quadraticCurveTo(0,s*.75,-s,0); x.fill(); x.strokeStyle="rgba(220,255,220,.6)"; x.lineWidth=.6; x.beginPath(); x.moveTo(-s*.85,0); x.lineTo(s*.85,0); x.stroke(); }
    else if(t.k==="ice"){ x.rotate(t.s*1.2-.6); const z=s*1.5; cfdRR(x,-z/2,-z/2,z,z,z*.22); const gi=x.createLinearGradient(-z/2,-z/2,z/2,z/2); gi.addColorStop(0,"rgba(255,255,255,.45)"); gi.addColorStop(.5,"rgba(255,255,255,.1)"); gi.addColorStop(1,"rgba(255,255,255,.32)"); x.fillStyle=gi; x.fill(); x.strokeStyle="rgba(90,110,125,.45)"; x.lineWidth=1; x.stroke(); x.strokeStyle="rgba(255,255,255,.75)"; x.lineWidth=.6; x.stroke(); }
    x.restore(); };
  if(ph==="back"||ph==="front"){ if(ph==="back") cfmCupX(x,o,G,"back",A); (o.TP||[]).forEach(t=>toppingAt(t,ph==="back")); return; }
  if(ph==="liq"){
    /* 沒搖：上下分層（下面奶白、上面茶色），交界有一段漸層 */
    if(!o.mix&&CFM_LAYER[r.base]){ const mid=surfY+(botY-surfY)*.55, g=x.createLinearGradient(0,mid-H*.05,0,mid+H*.05); g.addColorStop(0,"rgba(250,244,234,0)"); g.addColorStop(1,"rgba(250,244,234,.82)"); x.fillStyle=g; x.fillRect(0,mid-H*.05,W,H*.1); x.fillStyle="rgba(250,244,234,.82)"; x.fillRect(0,mid+H*.05,W,botY); }
    if(CFM_FIZZ[r.base]){ const R=cfdRand("b"+(o.label||"")); x.fillStyle="rgba(255,255,255,.75)"; for(let i=0;i<26;i++){ const yy=surfY+R()*(botY-surfY), X=cx+(R()-.5)*rAt(yy)*1.7; x.beginPath(); x.arc(X,yy,.6+R()*1.4,0,Math.PI*2); x.fill(); } }
    /* 黑糖漿掛壁：從液面往下流的虎紋 */
    if(o.top==="syrup"){ const L=(r.sy&&r.sy.length?r.sy:[-.6,-.2,.25,.65]); L.forEach((sx,i)=>{ const R=cfdRand("s"+i+sx), X0=cx+sx*rAt(surfY)*.9; x.strokeStyle="rgba(78,36,12,.78)"; x.lineCap="round"; x.globalAlpha=.7; x.lineWidth=W*(.05+R()*.04); x.beginPath(); x.moveTo(X0,surfY); const Lb=(botY-surfY)*(.55+R()*.4); x.bezierCurveTo(X0+W*.06,surfY+Lb*.33,X0-W*.06,surfY+Lb*.66,X0+W*.02,surfY+Lb); x.stroke(); x.globalAlpha=1; x.lineWidth*=.35; x.strokeStyle="rgba(140,70,25,.45)"; x.stroke(); }); }
    /* 奶泡：比奶蓋厚、比較輕，上面一顆一顆小泡泡 */
    if(o.top==="foam"){ const ch=H*.15*Math.max(.35,o.cov), y1=surfY, y2=surfY+ch; x.beginPath(); x.moveTo(0,y1-40); x.lineTo(W,y1-40); x.lineTo(W,y2); for(let X=W;X>=0;X-=4) x.lineTo(X,y2+Math.sin(X*.33)*H*.005); x.closePath(); const gc=x.createLinearGradient(0,y1,0,y2); gc.addColorStop(0,"#FFFDF8"); gc.addColorStop(1,"rgba(246,238,226,.92)"); x.fillStyle=gc; x.fill();
      const R=cfdRand("f"+(o.label||"")); x.strokeStyle="rgba(170,140,110,.28)"; x.lineWidth=.6; for(let i=0;i<30;i++){ const yy=y1+R()*ch, X=cx+(R()-.5)*rAt(yy)*1.8; x.beginPath(); x.arc(X,yy,.8+R()*1.8,0,Math.PI*2); x.stroke(); } }
    return; }
  if(ph==="top"){
    /* 滿出來：杯口往下流的幾道 */
    if(o.lvl>1.001){ const k=Math.min(1,(o.lvl-1)/.08); x.fillStyle=cfdShade(liq,.05); x.globalAlpha=.85; [-.8,-.3,.4,.85].forEach((sx,i)=>{ const X=cx+sx*G.rT, Lh=H*(.05+((i*29)%7)/100)*k; x.beginPath(); x.moveTo(X-W*.018,topY); x.quadraticCurveTo(X-W*.02,topY+Lh,X,topY+Lh+W*.02); x.quadraticCurveTo(X+W*.02,topY+Lh,X+W*.018,topY); x.fill(); }); x.globalAlpha=1; }
    if(G.shape!=="dome") cfmCupX(x,o,G,"top",A);
    /* 鮮奶油：杯口上面一坨一坨捲起來 */
    if(o.top==="whip"&&o.wh>0) cfmWhip(x,G,o.wh);
    /* 拉花：畫在液面上（從側面看是扁的） */
    if(r.dec&&r.dec.length&&cfmDecOk(r.cup)) cfmDecDraw(x,o,G,A);
    if(G.shape==="dome") cfmCupX(x,o,G,"top",A);   /* 圓頂蓋蓋在鮮奶油外面 */
    if(o.top==="art"&&r.art&&r.art.length){ const surfY=o._sy||A.surfY, rs=o._sy?o._sr:rAt(surfY)-2; cfmArtPaint(x,cx,surfY,rs,e,r.art,liq); }
  } }

/* 12/18 她：鮮奶油太醜 → 照真的擠花嘴擠出來：一條有星形紋路的奶油管沿著螺旋往上繞、越上面越細，最上面一個小尖勾；
   按住擠的時候是一圈一圈擠出來（wh＝擠到哪）。後半圈先畫、前半圈後畫，才不會穿插 */
function cfmWhipGeo(G){ const sh=G.shape, R0=G.rT*(sh==="dome"?.74:sh==="mug"||sh==="rocks"?.8:sh==="sundae"?.86:.9); return {R0,Hh:Math.min(R0*(sh==="dome"?.95:1.25),sh==="dome"?G.H*.1:G.topY-G.H*.035),y0:G.topY-(sh==="mason"?G.H*.005:0),ep:.3,turns:3.25}; }
function cfmWhip(x,G,wh){ const {cx}=G, P=cfmWhipGeo(G), N=360, T=Math.min(1,wh), pts=[];
  for(let i=0;i<=N;i++){ const t=i/N; if(t>T) break; const th=t*P.turns*Math.PI*2+.4, k=Math.pow(1-t,.9), rho=P.R0*(.1+.9*k)*(1-.25*t), lift=P.Hh*(1-Math.pow(1-t,1.25))*.9;
    const tw=P.R0*(.44-.27*t)*Math.min(1,.55+t*14);
    pts.push({X:cx+Math.cos(th)*rho,Y:P.y0-lift+Math.sin(th)*rho*P.ep,tw,z:Math.sin(th),t}); }
  if(!pts.length) return;
  if(T>=.999){ const l=pts[pts.length-1]; for(let k=1;k<=16;k++){ const u=k/16; pts.push({X:l.X-Math.sin(u*2.4)*P.R0*.15,Y:l.Y-u*P.Hh*.2,tw:l.tw*(1-u*.88),z:1,t:1}); } }
  x.save(); x.lineCap="round"; x.lineJoin="round";
  const sg=x.createRadialGradient(cx,P.y0+1,0,cx,P.y0+1,P.R0*1.25); sg.addColorStop(0,"rgba(50,25,8,.32)"); sg.addColorStop(1,"rgba(50,25,8,0)"); x.fillStyle=sg; x.beginPath(); x.ellipse(cx,P.y0+1,P.R0*1.25,P.R0*1.25*P.ep*1.2,0,0,Math.PI*2); x.fill();
  /* 一段連續的半圈一次畫成一條線（不會在接縫冒出小點）：先陰影、再本體、再花嘴的稜跟溝（左右對稱）、上緣反光 */
  const runs=[]; let cur=null; for(let i=0;i<pts.length;i++){ const g=pts[i].z<-.05?0:1; if(!cur||cur.g!==g){ cur={g,P:i?[pts[i-1]]:[]}; runs.push(cur); } cur.P.push(pts[i]); }
  const nrm=(P,i)=>{ const a=P[Math.max(0,i-1)], b=P[Math.min(P.length-1,i+1)], dx=b.X-a.X, dy=b.Y-a.Y, L=Math.hypot(dx,dy)||1; return [-dy/L,dx/L]; };
  const path=(P,f)=>{ x.beginPath(); P.forEach((p,i)=>{ const [ox,oy]=f(p,i); i?x.lineTo(p.X+ox,p.Y+oy):x.moveTo(p.X+ox,p.Y+oy); }); };
  const draw=(R,pass)=>{ const P=R.P; if(P.length<2) return; const w=P.reduce((s,p)=>s+p.tw,0)/P.length, z=P.reduce((s,p)=>s+p.z,0)/P.length, tt=P[P.length>>1].t, lit=Math.max(0,Math.min(1,.45+.4*z+.3*tt)), c=v=>Math.round(v);
    const st=(lw,col,cap)=>{ x.lineCap=cap||"round"; x.lineWidth=lw; x.strokeStyle=col; x.stroke(); };
    if(pass===0){ path(P,()=>[0,w*.16]); st(w*1.02,"rgba(168,132,98,.32)"); path(P,()=>[0,w*.26]); st(w*.8,"rgba(110,72,42,.16)"); return; }
    path(P,()=>[0,0]); st(w,`rgb(${c(228+27*lit)},${c(216+33*lit)},${c(196+46*lit)})`);
    path(P,()=>[0,w*.22]); st(w*.5,`rgba(185,150,112,${(.26-.1*lit).toFixed(2)})`,"butt");
    [[0,.08,"rgba(255,255,255,.7)"],[.13,.06,"rgba(196,164,126,.5)"],[-.13,.06,"rgba(196,164,126,.5)"],[.26,.07,"rgba(255,252,246,.55)"],[-.26,.07,"rgba(255,252,246,.55)"],[.37,.05,"rgba(186,152,116,.4)"],[-.37,.05,"rgba(186,152,116,.4)"]].forEach(([o,lw,col])=>{ path(P,(p,i)=>{ const n=nrm(P,i); return [n[0]*o*p.tw,n[1]*o*p.tw]; }); st(Math.max(.45,w*lw),col,"butt"); });
    path(P,()=>[0,-w*.27]); st(w*.14,`rgba(255,255,255,${(.35+.6*lit).toFixed(2)})`,"butt"); };
  const B=runs.filter(r=>r.g===0), F=runs.filter(r=>r.g===1);
  [B,F].forEach(L=>{ L.forEach(r=>draw(r,0)); L.forEach(r=>draw(r,1)); });
  x.restore(); }
/* 撒在最上面的裝飾：在鮮奶油上（有的話）或飲料表面；醬是之字形淋、粉是細點、糖珠是小彩條 */
function cfmDecDraw(x,o,G,A){ const {W,H,cx,topY,e,rAt}=G, r=o.r||{}; let ex,ey,rx,ry;
  if(o.top==="whip"&&o.wh>0){ const P=cfmWhipGeo(G), hh=P.Hh*Math.min(1,o.wh); ex=cx; ey=P.y0-hh*.5; rx=P.R0*(1-.45*Math.min(1,o.wh)); ry=rx*P.ep*.9+hh*.25; } else { ey=o._sy||A.surfY; rx=(o._sy?o._sr:rAt(ey)-2)*.9; ex=cx; ry=rx*e; }
  x.save(); r.dec.forEach((k,di)=>{ const Rn=cfdRand("dec"+k+di);
    if(k==="caramel"||k==="choco"){ /* 醬：細細一條來回淋過去，每一條中間往下垂，邊邊滴下來幾滴，上面有一道亮光 */
      const c=k==="caramel"?["#B8701F","#E9A64A","#FFE0A8"]:["#2E170E","#5E3523","#B98A70"], onW=o.top==="whip"&&o.wh>0, n=7, P=[];
      if(onW){ /* 鮮奶油上：一條一條橫過前面、中間往下垂（球面），兩端繞到後面看不到；有幾條掛著滴下來 */
        const WG=cfmWhipGeo(G), Tw=Math.min(1,o.wh), top=WG.y0-WG.Hh*Tw*.78, bot=WG.y0-WG.Hh*.04, rad=y=>WG.R0*(.25+.95*Math.pow(Math.max(0,(y-top)/(bot-top)),.8)), lw=Math.max(1,W*.011), m=5;
        for(let i=0;i<m;i++){ const y1=top+(bot-top)*(i+.15)/m, sl=(i%2?1:-1)*(bot-top)/m*.55, rr=rad(y1+Math.abs(sl)/2)*1.02, x1=ex-rr, x2=ex+rr, ya=y1+(sl<0?-sl:0), yb=y1+(sl>0?sl:0), sag=rr*WG.ep*1.15;
          [[c[0],lw*1.3],[c[1],lw],[c[2],lw*.32]].forEach(([cc,l],pass)=>{ const g=x.createLinearGradient(x1,0,x2,0); g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(.12,cc); g.addColorStop(.88,cc); g.addColorStop(1,"rgba(0,0,0,0)"); x.strokeStyle=g; x.lineWidth=l; x.lineCap="round"; x.beginPath(); const oy=pass===2?-l*1.2:0, ox=pass===2?-l*.5:0; x.moveTo(x1+ox,ya+oy); x.quadraticCurveTo(ex+ox,(ya+yb)/2+sag*2+oy,x2+ox,yb+oy); x.stroke(); });
          if(i===1||i===3||i===4){ const u=i===3?.3:i===1?.72:.5, X=(1-u)*(1-u)*x1+2*u*(1-u)*ex+u*u*x2, Y=(1-u)*(1-u)*ya+2*u*(1-u)*((ya+yb)/2+sag*2)+u*u*yb, dl=WG.Hh*(.08+i*.02); x.fillStyle=c[1]; x.beginPath(); x.moveTo(X-lw*.55,Y); x.quadraticCurveTo(X-lw*.6,Y+dl*.7,X,Y+dl); x.quadraticCurveTo(X+lw*.6,Y+dl*.7,X+lw*.55,Y); x.fill(); x.fillStyle=c[2]; x.beginPath(); x.arc(X-lw*.15,Y+dl*.75,lw*.18,0,Math.PI*2); x.fill(); } }
        return; }
      for(let i=0;i<=n;i++){ const side=i%2?1:-1, a=(i/n-.5)*1.6, X=ex+side*rx*.9*Math.sqrt(Math.max(0,1-a*a*.3)), Y=ey+a*ry*.95; P.push([X,Y]); }
      x.lineCap="round"; x.lineJoin="round"; const lw=Math.max(1,W*.011), sag=ry*.1;
      [[c[0],lw*1.25],[c[1],lw],[c[2],lw*.3]].forEach(([cc,l],pass)=>{ x.strokeStyle=cc; x.lineWidth=l; x.beginPath(); for(let i=0;i<P.length;i++){ const p=P[i]; if(!i){ x.moveTo(p[0],p[1]); continue; } const p0=P[i-1], pm=P[i-2]||p0, pn=P[i+1]||p; x.bezierCurveTo(p0[0]+(p[0]-pm[0])/5,p0[1]+(p[1]-pm[1])/5+sag,p[0]-(pn[0]-p0[0])/5,p[1]-(pn[1]-p0[1])/5+sag,p[0],p[1]); } if(pass===2){ x.save(); x.translate(-l*.6,-l*.9); x.stroke(); x.restore(); } else x.stroke(); }); }
    else if(k==="cinnamon"||k==="cocoapow"||k==="matchapow"){ x.fillStyle=k==="cinnamon"?"rgba(139,84,40,.75)":k==="cocoapow"?"rgba(70,40,26,.8)":"rgba(110,160,70,.8)"; for(let i=0;i<150;i++){ const a=Rn()*Math.PI*2, q=Math.sqrt(Rn())*.95; x.beginPath(); x.arc(ex+Math.cos(a)*q*rx,ey+Math.sin(a)*q*ry,.35+Rn()*.7,0,Math.PI*2); x.fill(); } }
    else if(k==="sprinkle"){ const C=["#F28AA8","#7FC8F0","#F7D35A","#9BD67F","#C79BEB","#FFFFFF"]; for(let i=0;i<34;i++){ const a=Rn()*Math.PI*2, q=Math.sqrt(Rn())*.9; x.save(); x.translate(ex+Math.cos(a)*q*rx,ey+Math.sin(a)*q*ry); x.rotate(Rn()*3); x.fillStyle=C[i%C.length]; cfdRR(x,-W*.012,-W*.004,W*.024,W*.008,W*.004); x.fill(); x.restore(); } }
    else if(k==="cookie"){ for(let i=0;i<22;i++){ const a=Rn()*Math.PI*2, q=Math.sqrt(Rn())*.85, s=W*(.008+Rn()*.014); x.fillStyle=Rn()<.8?"#2A1A14":"#EDE6DA"; x.beginPath(); x.moveTo(ex+Math.cos(a)*q*rx-s,ey+Math.sin(a)*q*ry); x.lineTo(ex+Math.cos(a)*q*rx+s*.4,ey+Math.sin(a)*q*ry-s*.8); x.lineTo(ex+Math.cos(a)*q*rx+s,ey+Math.sin(a)*q*ry+s*.5); x.closePath(); x.fill(); } } });
  x.restore(); }
/* 杯子本身的造型：玻璃厚底、把手、梅森蓋環、圓頂蓋、高腳、燈泡螺口、馬克杯陶瓷 */
function cfmCupX(x,o,G,ph,A){ const {W,H,cx,topY,botY,e,rAt}=G, sh=G.shape;
  const handle=(y1,y2,glass)=>{ const hx=cx+rAt((y1+y2)/2)-2, w=W*.17; x.save(); x.lineCap="round"; x.strokeStyle=glass?"rgba(255,255,255,.42)":"#EFE7DA"; x.lineWidth=W*(glass?.05:.065); x.beginPath(); x.moveTo(hx,y1); x.bezierCurveTo(hx+w,y1,hx+w,y2,hx,y2); x.stroke(); x.strokeStyle=glass?"rgba(255,255,255,.2)":"rgba(160,140,120,.5)"; x.lineWidth=W*.018; x.stroke(); x.restore(); };
  if(ph==="back"){ if(sh==="mug"){ x.save(); x.beginPath(); x.ellipse(cx,topY,G.rT,G.rT*e,0,0,Math.PI*2); x.fillStyle="#E9E0D2"; x.fill(); x.restore(); } return; }
  if(CFM_GLASS[sh]||sh==="sundae"){ const t=H*(sh==="rocks"?.05:.035); if(sh!=="sundae"){ const by=botY-t, rb=rAt(by)-1; x.save(); x.fillStyle="rgba(255,255,255,.16)"; x.beginPath(); x.ellipse(cx,by,rb,rb*e,0,0,Math.PI*2); x.fill(); x.fillRect(cx-rb,by,rb*2,t); x.strokeStyle="rgba(255,255,255,.35)"; x.lineWidth=.8; x.beginPath(); x.ellipse(cx,by,rb,rb*e,0,0,Math.PI); x.stroke(); x.restore(); } }
  if(sh==="sundae"){ const fy=H*.955, fr=W*.27; x.save(); const g=x.createLinearGradient(cx-W*.04,0,cx+W*.04,0); g.addColorStop(0,"rgba(255,255,255,.25)"); g.addColorStop(.4,"rgba(255,255,255,.6)"); g.addColorStop(1,"rgba(255,255,255,.2)"); x.fillStyle=g; x.beginPath(); x.moveTo(cx-G.rB*.7,botY); x.quadraticCurveTo(cx-W*.025,botY+H*.05,cx-W*.025,botY+H*.1); x.lineTo(cx-W*.025,fy-H*.03); x.quadraticCurveTo(cx-W*.03,fy,cx-fr,fy); x.lineTo(cx+fr,fy); x.quadraticCurveTo(cx+W*.03,fy,cx+W*.025,fy-H*.03); x.lineTo(cx+W*.025,botY+H*.1); x.quadraticCurveTo(cx+W*.025,botY+H*.05,cx+G.rB*.7,botY); x.closePath(); x.fill();
    x.strokeStyle="rgba(255,255,255,.5)"; x.lineWidth=.9; x.beginPath(); x.ellipse(cx,fy,fr,fr*.14,0,0,Math.PI*2); x.stroke(); x.fillStyle="rgba(255,255,255,.12)"; x.fill(); x.restore(); }
  if(sh==="mason"){ handle(H*.4,H*.78,1); if(o.top!=="whip"){ x.save(); const g=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); g.addColorStop(0,"#8d8a84"); g.addColorStop(.4,"#e9e6df"); g.addColorStop(1,"#77736c"); x.fillStyle=g; cfdRR(x,cx-G.rT-1.5,topY-H*.012,G.rT*2+3,H*.04,2); x.fill(); x.strokeStyle="rgba(0,0,0,.15)"; for(let i=1;i<4;i++){ x.beginPath(); x.moveTo(cx-G.rT,topY-H*.012+i*H*.01); x.lineTo(cx+G.rT,topY-H*.012+i*H*.01); x.stroke(); } x.restore(); } }
  if(sh==="beer"){ handle(H*.32,H*.82,1); x.save(); x.strokeStyle="rgba(255,255,255,.18)"; x.lineWidth=W*.02; for(let i=0;i<4;i++){ const X=cx+(i-1.5)*G.rT*.5; x.beginPath(); x.moveTo(X,topY+H*.1); x.lineTo(X,botY-H*.08); x.stroke(); } x.restore(); }
  if(sh==="bulb"){ x.save(); const g=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); g.addColorStop(0,"#9a7c3e"); g.addColorStop(.45,"#f4dc9a"); g.addColorStop(1,"#8a6a2e"); x.fillStyle=g; cfdRR(x,cx-G.rT-1.5,topY-H*.008,G.rT*2+3,H*.05,2); x.fill(); x.strokeStyle="rgba(90,60,20,.4)"; x.lineWidth=.8; for(let i=1;i<5;i++){ x.beginPath(); x.moveTo(cx-G.rT,topY-H*.008+i*H*.01); x.lineTo(cx+G.rT,topY-H*.008+i*H*.01+H*.004); x.stroke(); } x.restore(); }
  if(sh==="dome"){ const dh=H*.13, r=G.rT+1; x.save(); x.beginPath(); x.moveTo(cx-r,topY); x.bezierCurveTo(cx-r,topY-dh*1.3,cx+r,topY-dh*1.3,cx+r,topY); x.ellipse(cx,topY,r,r*e,0,0,Math.PI); x.closePath(); x.fillStyle="rgba(255,255,255,.1)"; x.fill(); x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=1; x.stroke();
    const g=x.createLinearGradient(cx-r,topY-dh,cx,topY); g.addColorStop(0,"rgba(255,255,255,0)"); g.addColorStop(.5,"rgba(255,255,255,.35)"); g.addColorStop(.7,"rgba(255,255,255,0)"); x.fillStyle=g; x.fill(); x.lineWidth=Math.max(2,W*.025); x.strokeStyle="rgba(255,255,255,.5)"; x.beginPath(); x.ellipse(cx,topY,r,r*e,0,0,Math.PI*2); x.stroke(); x.restore(); }
  if(sh==="mug"){ /* 陶瓷不透明：前面的杯身蓋住飲料，只看得到杯口裡面 */ x.save(); x.beginPath(); x.moveTo(cx-G.rT,topY); x.lineTo(cx-G.rB,botY); x.ellipse(cx,botY,G.rB,G.rB*e,0,Math.PI,0,true); x.lineTo(cx+G.rT,topY); x.ellipse(cx,topY,G.rT,G.rT*e,0,0,Math.PI,false); x.closePath();
    const g=x.createLinearGradient(cx-G.rT,0,cx+G.rT,0); g.addColorStop(0,"#B9AE9E"); g.addColorStop(.25,"#F4EEE4"); g.addColorStop(.45,"#FFFDF8"); g.addColorStop(.8,"#E4DACB"); g.addColorStop(1,"#A79A88"); x.fillStyle=g; x.fill(); x.fillStyle=cfxCol0(o); x.globalAlpha=.85; x.fillRect(cx-G.rT,botY-H*.2,G.rT*2,H*.03); x.globalAlpha=1; x.restore(); handle(topY+H*.1,botY-H*.12,0);
    o._sy=null; if(A.surfY<botY-1){ const yy=topY+Math.min((A.surfY-topY)*.35,G.rT*e*.7), rr=G.rT*.95; o._sy=yy; o._sr=rr; x.save(); x.beginPath(); x.ellipse(cx,topY,G.rT,G.rT*e,0,0,Math.PI*2); x.clip(); x.beginPath(); x.ellipse(cx,yy,rr,rr*e,0,0,Math.PI*2); const lq=(o.top==="cream"||o.top==="foam")&&o.cov>.2?"#FFF9F0":cfdMix(A.liq,"#FFFFFF",.12), g2=x.createLinearGradient(cx-rr,0,cx+rr,0); g2.addColorStop(0,cfdShade(lq,-.2)); g2.addColorStop(.45,lq); g2.addColorStop(1,cfdShade(lq,-.22)); x.fillStyle=g2; x.fill(); x.restore(); }
    x.save(); x.lineWidth=Math.max(2,W*.02); x.strokeStyle="#FBF7F0"; x.beginPath(); x.ellipse(cx,topY,G.rT,G.rT*e,0,0,Math.PI*2); x.stroke(); x.restore(); } }
const cfxCol0=o=>o.col||"#E58FA8";
/* ---------- 拉花（12/18 她：高級一點）----------
   art 裡可以放範本代號（"T:heart" 這種，畫的時候才展開，不佔同步空間）或手畫的點 [x,y,粗細]，null 是抬筆 */
const CFM_TPL={heart:"愛心",tulip:"鬱金香",rosetta:"葉子",hearts:"雙愛心"};
/* 範本是畫出來的形狀（不是一堆點），座標以杯面半徑 1 為準；k 是倒到哪（0～1，動畫用） */
function cfmTplDraw(x,k,K){ const MILK="#FFF9F0", RIP="rgba(160,100,55,.3)";
  const soft=(path,ripN)=>{ x.save(); path(); x.fillStyle="rgba(92,48,20,.18)"; x.lineWidth=.07; x.strokeStyle="rgba(92,48,20,.16)"; x.stroke(); path(); const g=x.createRadialGradient(0,-.1,0,0,0,.9); g.addColorStop(0,"#FFFDF8"); g.addColorStop(1,"#F7EAD6"); x.fillStyle=g; x.fill(); x.lineWidth=.025; x.strokeStyle="rgba(255,246,232,.7)"; x.stroke();
    if(ripN){ x.clip(); x.strokeStyle=RIP; x.lineWidth=.012; ripN(); } x.restore(); };
  const heartP=(cx,cy,sx,sy,rot)=>()=>{ x.save(); x.translate(cx,cy); x.rotate(rot||0); x.scale(sx,sy); x.beginPath(); x.moveTo(0,.32); x.bezierCurveTo(-.15,.18,-.5,0,-.5,-.25); x.bezierCurveTo(-.5,-.5,-.15,-.58,0,-.34); x.bezierCurveTo(.15,-.58,.5,-.5,.5,-.25); x.bezierCurveTo(.5,0,.15,.18,0,.32); x.closePath(); x.restore(); };
  const ripH=(cx,cy,sx,sy,rot)=>()=>{ for(let t=.82;t>.2;t-=.16){ heartP(cx,cy-(1-t)*.06*sy,sx*t,sy*t,rot)(); x.stroke(); } };
  const cut=(x1,y1,x2,y2,p)=>{ if(p<=0) return; x.save(); x.lineCap="round"; x.strokeStyle=MILK; const n=12; for(let i=0;i<n*p;i++){ const a=i/n, b=Math.min(p,(i+1)/n); x.lineWidth=.05*(1-a)+.008; x.beginPath(); x.moveTo(x1+(x2-x1)*a,y1+(y2-y1)*a); x.lineTo(x1+(x2-x1)*b,y1+(y2-y1)*b); x.stroke(); } x.restore(); };
  const g=Math.min(1,k/.75), c=(k-.75)/.25, e=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),2);
  if(K==="heart"){ const s=.3+.85*e(g); soft(heartP(0,0,s*1.25,s*1.2),ripH(0,0,s*1.25,s*1.2)); cut(0,-.55,0,.62,c); }
  else if(K==="hearts"){ const s=.3+.55*e(g); soft(heartP(-.26,.08,s*.95,s*.92,-.35),ripH(-.26,.08,s*.95,s*.92,-.35)); soft(heartP(.28,-.12,s*.85,s*.82,.35),ripH(.28,-.12,s*.85,s*.82,.35)); cut(-.2,-.4,-.32,.5,c); cut(.36,-.55,.22,.28,c); }
  else if(K==="tulip"){ /* 由下往上一層一層推出來，每層是一個月牙，最上面一顆小愛心 */
    const L=[[.42,.5,.3],[.27,.42,.24],[.1,.35,.2],[-.06,.28,.17]];
    L.forEach(([cy,rx,ry],i)=>{ const t=e(g*L.length-i); if(t<=0) return; const sx=rx*(.4+.6*t), sy=ry*(.4+.6*t), yy=cy-.08*i*t;
      soft(()=>{ x.beginPath(); x.ellipse(0,yy,sx,sy,0,0,Math.PI*2); x.moveTo(sx*.62,yy-sy*.42); x.ellipse(0,yy-sy*.42,sx*.62,sy*.62,0,0,Math.PI*2,true); },()=>{ x.beginPath(); x.ellipse(0,yy+sy*.1,sx*.8,sy*.7,0,Math.PI*.1,Math.PI*.9); x.stroke(); }); });
    const th=e(g*5-4); if(th>0) soft(heartP(0,-.36,.42*th,.4*th),null); cut(0,.68,0,-.52,c); }
  else if(K==="rosetta"){ /* 葉子：一片一片的葉紋，下面寬上面窄 */
    const n=13; x.save(); x.lineCap="round"; for(let i=0;i<n;i++){ const t=e(g*n-i); if(t<=0) continue; const q=i/(n-1), y=.5-q*.95, a=(.56*Math.sin(Math.PI*(.14+.8*(1-q))))*(.55+.45*t), sag=.11+.1*(1-q);
      x.strokeStyle="rgba(92,48,20,.18)"; x.lineWidth=.085; x.beginPath(); x.moveTo(-a,y-sag*.4); x.quadraticCurveTo(0,y+sag*1.6,a,y-sag*.4); x.stroke(); x.strokeStyle=MILK; x.lineWidth=.052; x.stroke(); x.strokeStyle="rgba(255,252,246,.8)"; x.lineWidth=.02; x.stroke(); }
    x.restore(); const th=e(g*n-(n-1)); if(th>0) soft(heartP(0,-.52,.26*th,.24*th),null); cut(0,.66,0,-.62,c); } }
function cfmArtPts(art){ return (art||[]).filter(p=>typeof p!=="string"); }
/* 在 (cx,cy) 半徑 R 的圓上畫一杯拉花（ey<1 就是從側面看、壓扁）；tk：最後一個範本倒到哪（動畫） */
function cfmArtPaint(x,cx,cy,R,ey,art,liq,tk){ const crema=cfdMix(liq,"#B5753F",.55), A=art||[];
  x.save(); x.beginPath(); x.ellipse(cx,cy,R,R*ey,0,0,Math.PI*2); x.clip();
  x.save(); x.translate(cx,cy); x.scale(1,ey); x.translate(-cx,-cy);
  /* 咖啡底：中間焦糖色、外圈深、靠杯壁一圈奶白，加一點點油脂的斑點 */
  const g=x.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,cfdShade(crema,.12)); g.addColorStop(.62,crema); g.addColorStop(.86,cfdShade(crema,-.32)); g.addColorStop(.95,cfdMix(crema,"#F1E1C8",.45)); g.addColorStop(1,cfdShade(crema,-.2)); x.fillStyle=g; x.fillRect(cx-R,cy-R,R*2,R*2);
  const Rn=cfdRand("crema"); for(let i=0;i<Math.round(R*1.4);i++){ const a=Rn()*Math.PI*2, q=Math.sqrt(Rn())*R; x.fillStyle=Rn()<.5?"rgba(70,35,12,.13)":"rgba(255,230,190,.1)"; x.beginPath(); x.arc(cx+Math.cos(a)*q,cy+Math.sin(a)*q,.4+Rn()*R*.018,0,Math.PI*2); x.fill(); }
  /* 照順序畫：範本、手畫的線 */
  const lastT=(()=>{ for(let i=A.length-1;i>=0;i--) if(typeof A[i]==="string") return i; return -1; })();
  let run=[]; const flush=()=>{ if(run.length<1){ run=[]; return; } x.lineCap="round"; x.lineJoin="round"; [["rgba(92,48,20,.2)",1.7],["rgba(252,244,230,.55)",1.28],["#FFF9F0",1]].forEach(([c,m])=>{ x.strokeStyle=c; let a=null; run.forEach(p=>{ if(!p){ a=null; return; } const w=(p[2]||.05)*R*m; if(a){ x.lineWidth=w; x.beginPath(); x.moveTo(cx+a[0]*R,cy+a[1]*R); x.lineTo(cx+p[0]*R,cy+p[1]*R); x.stroke(); } else { x.fillStyle=c; x.beginPath(); x.arc(cx+p[0]*R,cy+p[1]*R,w/2,0,Math.PI*2); x.fill(); } a=p; }); }); run=[]; };
  A.forEach((p,i)=>{ if(typeof p==="string"){ flush(); if(p.slice(0,2)==="T:"){ x.save(); x.translate(cx,cy); x.scale(R,R); cfmTplDraw(x,i===lastT&&tk!=null?tk:1,p.slice(2)); x.restore(); } } else run.push(p); }); flush();
  x.restore();
  /* 表面光澤 */
  const gl=x.createRadialGradient(cx-R*.35,cy-R*ey*.45,0,cx-R*.35,cy-R*ey*.45,R*.9); gl.addColorStop(0,"rgba(255,255,255,.16)"); gl.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=gl; x.fillRect(cx-R,cy-R*ey,R*2,R*2*ey);
  x.restore(); }

/* ---------- 調飲台小遊戲 ---------- */
function cfmOpen(mid){ const c=cfCur(mid); if(!c) return; document.getElementById("cfm")&&document.getElementById("cfm").remove();
  const r={cup:"plastic",base:"milktea",add:[],top:"none",dec:[],lvl:0,mix:0,tp:[],cov:0,wh:0,sy:[],art:[]}; let step=0, col="", name="";
  const STEPS=["杯子","倒基底","加料","搖一搖","頂層","取名字"];
  const d=document.createElement("div"); d.id="cfm"; d.className="cfm"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","調一杯生日特調");
  try{ cfxFonts(); }catch(e){}
  d.innerHTML=`<i class="cfm-bg" aria-hidden="true"></i><div class="cfm-h"><button class="cfm-x" data-x="1" aria-label="不調了，回吧台">${I.back}</button><div class="cfm-t"><small>MIX BAR</small><b>調一杯生日特調</b></div><span class="cfm-dots"></span></div>
    <div class="cfm-st"><div class="cfm-cup"><canvas></canvas><i class="cfm-line" aria-hidden="true"><em>剛好</em></i><i class="cfm-pour" aria-hidden="true"></i></div><div class="cfm-art" hidden><canvas></canvas><small>在杯子上畫拉花</small></div><p class="cfm-msg"></p></div>
    <div class="cfm-ctl"></div>`;
  document.body.appendChild(d);
  const cv=d.querySelector(".cfm-cup canvas"), cupEl=d.querySelector(".cfm-cup"), ctl=d.querySelector(".cfm-ctl"), msg=d.querySelector(".cfm-msg"), line=d.querySelector(".cfm-line"), pourEl=d.querySelector(".cfm-pour"), artBox=d.querySelector(".cfm-art"), acv=artBox.querySelector("canvas");
  const snd=(k,...a)=>{ try{ CFDS[k](...a); }catch(e){} };
  const opts=()=>Object.assign(cfdROpts({r,c:col},"pv"),{label:step===5?name:"",col:cfxCol(mid),band:0,lvl:r.lvl,steam:r.cup==="paper"&&r.lvl>.2?.5:0});
  const draw=()=>{ const G=cfdGeo(cv.clientWidth||200,cv.clientHeight||320,r.cup); cfdDraw(cv,opts()); const surf=G.botY-(G.botY-(G.topY+G.H*.045))*.85; line.style.top=surf+"px"; };
  const say=t=>{ msg.textContent=t||""; };
  const go=n=>{ step=n; d.querySelector(".cfm-dots").innerHTML=`<em>STEP ${step+1} / ${STEPS.length}</em><span>${STEPS.map((s,i)=>`<i class="${i<step?"ok":i===step?"on":""}"></i>`).join("")}</span><small>${STEPS[step]}</small>`; line.hidden=step!==1; artBox.hidden=!(step===4&&r.top==="art"); cupEl.hidden=!artBox.hidden; say(""); ctl.innerHTML=UI[step](); bind[step]&&bind[step](); draw(); };
  const nav=(ok,lab)=>`<div class="cfm-nav">${step?`<button data-b="1">上一步</button>`:""}<button class="p" data-n="1" ${ok?"":"disabled"}>${lab||"下一步"}</button></div>`;
  const UI=[
    ()=>`<div class="cfm-q">選一個杯子</div><div class="cfm-cg">${Object.keys(CFM_CUP).map(k=>`<button class="${r.cup===k?"on":""}" data-cup="${k}" aria-label="${CFM_CUP[k][0]}"><canvas data-th="${k}"></canvas><b>${CFM_CUP[k][0]}</b></button>`).join("")}</div>${nav(1)}`,
    ()=>`<div class="cfm-q">選基底，再按住「倒」倒到刻度線</div>${CFM_BG.map(([g,L])=>`<div class="cfm-ch cfm-row" data-noswipe="1"><em class="gh">${g}</em>${L.map(k=>`<button class="${r.base===k?"on":""}" data-base="${k}" aria-pressed="${r.base===k}"><i style="background:${CFM_BASE[k][1]}"></i>${CFM_BASE[k][0]}</button>`).join("")}</div>`).join("")}
      <div class="cfm-pr"><button class="cfm-hold" data-pour="1"><i style="background:${CFM_BASE[r.base][1]}"></i>按住倒<span>${CFM_BASE[r.base][0]}</span></button><button class="cfm-sub" data-dump="1">倒掉重來</button></div>${nav(r.lvl>.2)}`,
    ()=>`<div class="cfm-q">點一下加一匙，或拖到杯子上想放的位置（最多 ${CFM_ADDMAX} 種）</div><div class="cfm-ch">${Object.keys(CFM_ADD).map(k=>`<button class="${r.add.includes(k)?"on":""}" data-add="${k}" ${cfmAddOk(r.cup,k)?"":"disabled"}>${CFM_ADD[k]}${r.tp.filter(t=>t[0]===k).length?`<em>${Math.ceil(r.tp.filter(t=>t[0]===k).length/3)}</em>`:""}</button>`).join("")}</div>
      <div class="cfm-pr"><button class="cfm-sub" data-clr="1">清掉加料</button></div>${nav(1,r.tp.length?"下一步":"不加料，下一步")}`,
    ()=>`<div class="cfm-q">搖一搖：搖手機，或手指在杯子上快速左右滑</div><div class="cfm-bar"><i style="width:${r.mix?100:0}%"></i></div>
      <div class="cfm-pr">${typeof DeviceMotionEvent!=="undefined"?`<button class="cfm-sub" data-motion="1">用手機搖</button>`:""}</div>${nav(1,r.mix?"搖好了，下一步":"不搖（會分層），下一步")}`,
    ()=>`<div class="cfm-q">${r.top==="none"?"選一種頂層":r.top==="cream"||r.top==="cheese"||r.top==="foam"?"手指在杯口左右拉，鋪滿一層":r.top==="whip"?"按住擠鮮奶油":r.top==="syrup"?"手指在杯子上往下畫，糖漿沿著杯壁流":"在圓圈裡畫拉花"}</div><div class="cfm-ch">${Object.keys(CFM_TOP).map(k=>`<button class="${r.top===k?"on":""}" data-top="${k}" aria-pressed="${r.top===k}" ${cfmTopOk(r.cup,k)?"":"disabled"}>${CFM_TOP[k]}</button>`).join("")}</div>
      ${cfmDecOk(r.cup)?`<div class="cfm-gh">撒在最上面（可以疊）</div><div class="cfm-ch">${Object.keys(CFM_DEC).map(k=>`<button class="${(r.dec||[]).includes(k)?"on":""}" data-dec="${k}" aria-pressed="${(r.dec||[]).includes(k)}">${CFM_DEC[k]}</button>`).join("")}</div>`:`<div class="cfm-gh">${r.cup==="paper"?"紙杯有蓋子":"塑膠杯有封膜"}，撒在上面的裝飾看不到</div>`}
      ${r.top==="art"?`<div class="cfm-q s">倒一個範本，或直接在杯子上畫（慢慢拉比較粗、快快拉比較細）</div><div class="cfm-ch">${Object.keys(CFM_TPL).map(k=>`<button data-tpl="${k}">${CFM_TPL[k]}</button>`).join("")}</div>`:""}<div class="cfm-pr">${r.top==="whip"?`<button class="cfm-hold" data-whip="1">按住擠</button>`:""}${r.top!=="none"?`<button class="cfm-sub" data-tclr="1">重來</button>`:""}</div>${nav(1)}`,
    ()=>`<div class="cfm-q">幫它取個名字，寫上黑板</div><div class="cfd-mni cfm-in"><input maxlength="16" placeholder="例如：草莓雲朵奶蓋" value="${esc(name)}" autocomplete="off"><span>${[...name].length}/16</span></div>
      <div class="cfm-q s">顏色・${col?"自己選":"照基底"}</div><div class="cfd-cl" role="group" aria-label="顏色"><button type="button" class="${col?"":"on"} au" data-c="">自動</button>${CFD_C.map(([n,cc])=>`<button type="button" class="${col===cc?"on":""}" data-c="${cc}" aria-label="${n}" style="background:${cc}"></button>`).join("")}</div>${nav(name.trim(),"寫上黑板")}`];
  /* ---- 每一步的手勢 ---- */
  let raf=0; const loop=fn=>{ cancelAnimationFrame(raf); let last=performance.now(); const f=now=>{ const dt=Math.min(.05,(now-last)/1000); last=now; if(fn(dt)!==false&&d.isConnected) raf=requestAnimationFrame(f); }; raf=requestAnimationFrame(f); };
  const cupRect=()=>{ const b=cv.getBoundingClientRect(), G=cfdGeo(b.width,b.height,r.cup); return {b,G}; };
  const bind=[()=>{ ctl.querySelectorAll("[data-th]").forEach(c=>{ const k=c.dataset.th; cfdDraw(c,Object.assign(cfdROpts({r:{cup:k,base:"milktea",lvl:.72,mix:1}},"th"),{label:"",col:cfxCol(mid),band:0,lvl:.72})); }); },
    ()=>{ const h=ctl.querySelector("[data-pour]"); let on=false; const start=e=>{ e.preventDefault(); if(r.lvl>=1.08) return; on=true; h.classList.add("on"); pourEl.classList.add("on"); pourEl.style.background=CFM_BASE[r.base][1]; snd("pour",.6); loop(dt=>{ if(!on) return false; r.lvl=Math.min(1.08,r.lvl+dt*.34); draw(); if(r.lvl>=1.08){ stop(); return false; } }); };
      const stop=()=>{ if(!on) return; on=false; h.classList.remove("on"); pourEl.classList.remove("on"); const L=r.lvl; say(L>1.001?"滿出來了！":L>=.8&&L<=.9?"剛好！":L>.9?"有點多":L<.5?"還很少":"差一點點"); if(L>=.8&&L<=.9){ cupEl.classList.add("ok"); setTimeout(()=>cupEl.classList.remove("ok"),700); } ctl.querySelector("[data-n]").disabled=r.lvl<=.2; };
      h.addEventListener("pointerdown",start); ["pointerup","pointercancel","pointerleave"].forEach(t=>h.addEventListener(t,stop)); },
    ()=>{ /* 從料的按鈕拖一匙到杯子上：放開的位置就是掉下去的地方；也可以點料再點杯子 */
      let sel=null, ghost=null; const drop=(k,clientX)=>{ const {b,G}=cupRect(), rx=(clientX-b.left-G.cx)/G.rT; if(Math.abs(rx)>1.25) return false;
        if(!r.add.includes(k)){ if(r.add.length>=CFM_ADDMAX){ say(`最多 ${CFM_ADDMAX} 種料`); return true; } r.add.push(k); }
        if(r.tp.length>=36){ say("杯子裝不下了"); return true; } const fl=CFM_FLOAT[k], n=k==="pudding"?1:3, tops=r.tp.filter(t=>!CFM_FLOAT[t[0]]).length;
        r.tp=r.tp.map(t=>t._a?[t[0],t[1],t._ty]:t);   /* 上一匙還在掉的，直接放到底 */
        const news=[]; for(let i=0;i<n;i++){ const x0=Math.max(-.85,Math.min(.85,rx+(Math.random()-.5)*.35)), ty=fl?.86-Math.random()*.06:.02+.045*Math.floor((tops+i)/5)+Math.random()*.02; news.push({k,x:x0,y:1.15,ty,v:0}); }
        snd("plop"); loop(dt=>{ let mv=false; news.forEach(p=>{ if(p.y>p.ty){ p.v+=(p.y<.85&&!fl?1.2:3.5)*dt; p.y=Math.max(p.ty,p.y-p.v*dt); mv=true; } }); r.tp=r.tp.filter(t=>!t._a).concat(news.map(p=>Object.assign([p.k,+p.x.toFixed(3),+p.y.toFixed(3)],mv?{_a:1,_ty:+p.ty.toFixed(3)}:{}))); draw(); if(!mv){ r.tp=r.tp.map(t=>[t[0],t[1],t[2]]); ctl.innerHTML=UI[2](); bind[2](); return false; } });
        return true; };
      ctl.querySelectorAll("[data-add]").forEach(bn=>{ bn.addEventListener("pointerdown",e=>{ const k=bn.dataset.add, sx0=e.clientX, sy0=e.clientY; sel=k; ghost=document.createElement("div"); ghost.className="cfm-spoon"; ghost.textContent=CFM_ADD[k]; document.body.appendChild(ghost); const mv=ev=>{ ghost.style.transform=`translate(${ev.clientX-28}px,${ev.clientY-40}px)`; }; mv(e);
        const up=ev=>{ document.removeEventListener("pointermove",mv); document.removeEventListener("pointerup",up); ghost.remove(); ghost=null; const st=cupEl.getBoundingClientRect(); if(Math.hypot(ev.clientX-sx0,ev.clientY-sy0)<12) drop(k,st.left+st.width/2+(Math.random()-.5)*st.width*.45); else if(ev.clientY<st.bottom&&ev.clientY>st.top) drop(k,ev.clientX); else say(`把「${CFM_ADD[k]}」拖到杯子上`); };
        document.addEventListener("pointermove",mv); document.addEventListener("pointerup",up); }); });
      const clr=ctl.querySelector("[data-clr]"); clr&&clr.addEventListener("click",()=>{ r.tp=[]; r.add=[]; ctl.innerHTML=UI[2](); bind[2](); draw(); }); },
    ()=>{ /* 搖：左右快速滑（換方向一次 +8%）或搖手機 */ const bar=ctl.querySelector(".cfm-bar i"); let p=r.mix?1:0, lx=null, dir=0; const add=v=>{ if(r.mix) return; p=Math.min(1,p+v); bar.style.width=p*100+"%"; cupEl.classList.remove("shk"); void cupEl.offsetWidth; cupEl.classList.add("shk"); if(p>=1){ r.mix=1; snd("clink"); say("搖勻了！"); ctl.querySelector("[data-n]").textContent="搖好了，下一步"; draw(); } };
      const pm=e=>{ if(lx==null){ lx=e.clientX; return; } const dx=e.clientX-lx; if(Math.abs(dx)>14){ const nd=Math.sign(dx); if(nd!==dir){ dir=nd; add(.08); } lx=e.clientX; } };
      cupEl.addEventListener("pointermove",pm); cupEl.addEventListener("pointerleave",()=>{ lx=null; });
      const mb=ctl.querySelector("[data-motion]"); mb&&mb.addEventListener("click",()=>{ const on=()=>{ let lt=0; const h=ev=>{ if(!d.isConnected||step!==3){ removeEventListener("devicemotion",h); return; } const a=ev.accelerationIncludingGravity||ev.acceleration||{}, m=Math.abs(a.x||0); if(m>14&&performance.now()-lt>120){ lt=performance.now(); add(.1); } }; addEventListener("devicemotion",h); say("用力搖手機！"); };
        try{ if(typeof DeviceMotionEvent.requestPermission==="function") DeviceMotionEvent.requestPermission().then(s=>{ if(s==="granted") on(); else say("沒有開權限，改用手指左右滑"); }).catch(()=>say("沒有開權限，改用手指左右滑")); else on(); }catch(e){ say("改用手指左右滑"); } }); },
    ()=>{ /* 頂層 */
      const wb=ctl.querySelector("[data-whip]"); if(wb){ let on=false; const st=e=>{ e.preventDefault(); on=true; wb.classList.add("on"); loop(dt=>{ if(!on) return false; r.wh=Math.min(1,r.wh+dt*.5); draw(); }); }; const sp=()=>{ on=false; wb.classList.remove("on"); }; wb.addEventListener("pointerdown",st); ["pointerup","pointercancel","pointerleave"].forEach(t=>wb.addEventListener(t,sp)); }
      const tc=ctl.querySelector("[data-tclr]"); tc&&tc.addEventListener("click",()=>{ r.cov=0; r.wh=0; r.sy=[]; r.art=[]; draw(); if(r.top==="art") artDraw(); });
      let lx=null, sy0=null; cupEl.onpointerdown=e=>{ lx=e.clientX; sy0=e.clientY; try{ cupEl.setPointerCapture(e.pointerId); }catch(_){} };
      cupEl.onpointermove=e=>{ if(lx==null) return; if(r.top==="cream"||r.top==="cheese"||r.top==="foam"){ r.cov=Math.min(1,r.cov+Math.abs(e.clientX-lx)/400); lx=e.clientX; draw(); if(r.cov>=1) say("鋪滿了！"); } };
      cupEl.onpointerup=e=>{ if(r.top==="syrup"&&sy0!=null&&e.clientY-sy0>30&&r.sy.length<6){ const {b,G}=cupRect(); r.sy.push(+Math.max(-.9,Math.min(.9,(e.clientX-b.left-G.cx)/G.rT)).toFixed(2)); draw(); } lx=null; sy0=null; };
      if(r.top==="art") artBind(); },
    ()=>{ const inp=ctl.querySelector("input"); inp.addEventListener("input",()=>{ name=inp.value; ctl.querySelector(".cfm-in span").textContent=`${[...name].length}/16`; ctl.querySelector("[data-n]").disabled=!name.trim(); }); setTimeout(()=>inp.focus(),200); }];
  /* 拉花：從上面看的一杯（圓），手指畫線；存成 -1～1 的座標 */
  let artN=null;
  const artDraw=()=>{ const W=acv.clientWidth||220, dpr=Math.min(2,devicePixelRatio||1); if(acv.width!==Math.round(W*dpr)){ acv.width=Math.round(W*dpr); acv.height=Math.round(W*dpr); } const x=acv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,W); const c=W/2, R=W/2-W*.09, liq=/^#[0-9a-f]{6}$/i.test(col)?col:CFM_BASE[r.base][1];
    /* 從上面看的一杯：陶瓷杯緣（外圈有影子、內圈有一點杯壁） */
    const rim=x.createRadialGradient(c-W*.12,c-W*.14,R*.6,c,c,W/2); rim.addColorStop(0,"#FFFFFF"); rim.addColorStop(.85,"#F1EBE2"); rim.addColorStop(1,"#C9BFB1"); x.fillStyle=rim; x.beginPath(); x.arc(c,c,W/2-1,0,Math.PI*2); x.fill();
    x.fillStyle="#E4DACC"; x.beginPath(); x.arc(c,c,R+W*.025,0,Math.PI*2); x.fill();
    cfmArtPaint(x,c,c,R,1,r.art,liq,artN);
    const sh=x.createRadialGradient(c,c,R*.82,c,c,R+1); sh.addColorStop(0,"rgba(0,0,0,0)"); sh.addColorStop(1,"rgba(40,20,5,.32)"); x.fillStyle=sh; x.beginPath(); x.arc(c,c,R+1,0,Math.PI*2); x.fill(); };
  const artPour=k=>{ if(r.art.length>290) return say("畫太多了，按重來"); if(r.art.length) r.art.push(null); r.art.push("T:"+k); snd("pour",.4); let t0=performance.now(); loop(()=>{ const k2=Math.min(1,(performance.now()-t0)/1600); artN=k2; artDraw(); if(k2>=1){ artN=null; artDraw(); draw(); return false; } }); };
  const artBind=()=>{ artDraw(); let on=false; const pt=e=>{ const b=acv.getBoundingClientRect(), R=b.width/2-6; let px=(e.clientX-b.left-b.width/2)/R, py=(e.clientY-b.top-b.height/2)/R; const m=Math.hypot(px,py); if(m>.97){ px*=.97/m; py*=.97/m; } const L=r.art[r.art.length-1]; let w=.075; if(L&&typeof L!=="string"){ const dd=Math.hypot(px-L[0],py-L[1]); w=(L[2]||.06)*.6+Math.max(.022,Math.min(.085,.085-dd*1.1))*.4; } return [+px.toFixed(2),+py.toFixed(2),+w.toFixed(3)]; };
    acv.onpointerdown=e=>{ if(r.art.length>290) return say("畫太多了，按重來"); on=true; if(r.art.length) r.art.push(null); r.art.push(pt(e)); try{ acv.setPointerCapture(e.pointerId); }catch(_){} artDraw(); };
    acv.onpointermove=e=>{ if(!on||r.art.length>290) return; const q=pt(e), L=r.art[r.art.length-1]; if(L&&Math.hypot(q[0]-L[0],q[1]-L[1])<.015) return; r.art.push(q); artDraw(); }; acv.onpointerup=()=>{ on=false; draw(); }; };
  d.addEventListener("click",e=>{ const t=e.target;
    if(t.closest("[data-x]")){ cancelAnimationFrame(raf); d.remove(); return; }
    const b=t.closest("button"); if(!b||b.disabled) return;
    if(b.dataset.cup){ r.cup=b.dataset.cup; r.add=r.add.filter(k=>cfmAddOk(r.cup,k)); r.tp=r.tp.filter(t2=>cfmAddOk(r.cup,t2[0])); if(!cfmTopOk(r.cup,r.top)) r.top="none"; ctl.querySelectorAll("[data-cup]").forEach(x=>x.classList.toggle("on",x===b)); cupEl.classList.remove("pop"); void cupEl.offsetWidth; cupEl.classList.add("pop"); draw(); return; }
    if(b.dataset.base){ r.base=b.dataset.base; const B=CFM_BASE[r.base]; ctl.querySelectorAll("[data-base]").forEach(x=>{ const on=x===b; x.classList.toggle("on",on); x.setAttribute("aria-pressed",on); }); const h=ctl.querySelector("[data-pour]"); h.innerHTML=`<i style="background:${B[1]}"></i>按住倒<span>${B[0]}</span>`; h.classList.remove("ready"); void h.offsetWidth; h.classList.add("ready");
      say(r.lvl>0?`換成${B[0]}`:`選好了：${B[0]}`); pourEl.style.background=B[1]; b.classList.remove("pk"); void b.offsetWidth; b.classList.add("pk"); draw(); return; }
    if(b.dataset.dec){ const k=b.dataset.dec, L=r.dec, i=L.indexOf(k); if(i>=0) L.splice(i,1); else L.push(k); b.classList.toggle("on",i<0); b.setAttribute("aria-pressed",i<0); say(i<0?`撒上${CFM_DEC[k]}`:""); draw(); return; }
    if(b.dataset.dump){ r.lvl=0; go(1); return; }
    if(b.dataset.tpl){ artPour(b.dataset.tpl); return; }
    if(b.dataset.top){ r.top=b.dataset.top; r.cov=r.top==="cream"||r.top==="cheese"||r.top==="foam"?0:r.cov; go(4); return; }
    if(b.dataset.c!=null){ col=b.dataset.c; ctl.querySelectorAll(".cfd-cl button").forEach(x=>x.classList.toggle("on",x===b)); ctl.querySelector(".cfm-q.s").textContent=`顏色・${col?"自己選":"照基底"}`; draw(); return; }
    if(b.dataset.b){ go(Math.max(0,step-1)); return; }
    if(b.dataset.n){ if(step===4&&(r.top==="cream"||r.top==="cheese"||r.top==="foam")&&r.cov<.25){ r.cov=.6; } if(step===4&&r.top==="whip"&&r.wh<.2) r.wh=.6; if(step<5){ go(step+1); return; } save(); } });
  const save=()=>{ const v=name.trim(); if(!v) return; if(!isAdminAcct()&&banBlock(v)) return; const c2=cfCur(mid); if(!c2) return;
    const rr={cup:r.cup,base:r.base,add:r.add.slice(0,CFM_ADDMAX),top:r.top,dec:cfmDecOk(r.cup)?r.dec.slice(0,7):[],lvl:+r.lvl.toFixed(3),mix:r.mix?1:0,tp:r.tp.slice(0,36),cov:+(r.cov||0).toFixed(2),wh:+(r.wh||0).toFixed(2),sy:r.sy.slice(0,6),art:r.top==="art"?r.art.slice(0,300):[]};
    c2.menu=c2.menu||[]; c2.menu.push(Object.assign({id:"m"+Date.now().toString(36),name:v,t:cfmLegacyT(rr),r:rr,by:cfMe(),by_n:ME.name,ts:Date.now()},col?{c:col}:{})); c2.menu=c2.menu.slice(-30); cfPut(c2);
    try{ fanEarn("cfdeco_"+c2.id,50,{cap:150,life:1,why:"幫忙佈置咖啡廳"}); }catch(e){} cancelAnimationFrame(raf); d.remove(); const y=window.scrollY; render(); window.scrollTo(0,y); toast("寫上黑板了"); };
  go(0); }
