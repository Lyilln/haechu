/* ===== 11/18 小卡卡況：廠損、多次拿出來看會磨損、卡套保護 =====
   卡況記在每一張卡的序號那筆上（K.serials 的 {id,n,ts,c}）：c={lv,d:[瑕疵],sl}；沒有 c＝全新、沒套卡套。
   ・廠損：拿到新卡時 8% 機率（印刷線、裁切偏移、小凹痕）→ 一拿到就是「近全新」。這個版本之前拿到的卡都算全新。
   ・磨損：（拿到 24 小時後）點開看大圖時，沒套卡套 3%、軟卡套 1%、硬殼卡套 0% 機率降一級；同一張一天最多一次。
   ・卡套：在大圖按「套卡套」，用積分買了直接套上（軟 5、硬殼 20），可以拿掉。
   ・賣到市場：整筆跟著卡走，買的人看得到卡況。 */
const COND_N=["全新","近全新","輕微使用","明顯使用","嚴重損傷"];
const COND_F=["印刷線","裁切偏移","小凹痕"], COND_W=["右下角白邊","左上角白邊","邊緣磨損","表面刮痕","卡角凹折","輕微彎折"];
const SLV={1:{n:"軟卡套",p:5,odd:.01,pk:100,pp:500},2:{n:"硬殼卡套",p:20,odd:0,pk:25,pp:500}};   /* 在 SHOP 一包一包買（軟 100 入 500、硬殼 25 入 500），存在自己的庫存；硬殼裡面已經含一層軟卡套 */
const SLK=()=>acK("daisuki_slv_inv"), slvInv=()=>({1:0,2:0,...(S.get(SLK(),{})||{})}), slvSet=v=>S.set(SLK(),v);   /* 真的硬殼卡套不能直接放卡（裡面硬、會刮傷），一定先套一層軟卡套 */
const condOf=cp=>(cp&&cp.c)||{lv:0,d:[],sl:0};
/* 新拿到的一張：8% 廠損 */
const condNew=()=>Math.random()<.08?{c:{lv:1,d:[COND_F[Math.random()*COND_F.length|0]],sl:0}}:{};
const condCp=(cid,sid)=>(getSerials()[cid]||[]).find(x=>x.id===sid)||null;
/* 點開看：可能磨損一級 */
function condWear(cid,sid){ const L=getSerials(), cp=(L[cid]||[]).find(x=>x.id===sid); if(!cp) return null; const c={lv:0,d:[],sl:0,...(cp.c||{})}, day=ymd(Date.now());
  /* 12/19 修：剛抽到、拿到當天就被判磨損（打開看、套卡套重開都會算）→ 只把「拿到那天的那一次磨損」退回去。記號 fx0 存在這張卡自己的紀錄上（會跟帳號同步），只跑到 2027/1/31 */
  if(!c.fx0&&cp.ts&&c.wd&&c.wd===ymd(cp.ts)&&Date.now()<new Date(2027,0,31).getTime()&&c.d.length&&COND_W.includes(c.d[c.d.length-1])&&c.lv>0){ c.d=c.d.slice(0,-1); c.lv--; c.fx0=1; cp.c=c; S.set(K.serials,L); }
  if(Date.now()-(cp.ts||0)<864e5||ui.c3In) return null;   /* 12/19 拿到 24 小時內不會磨損；套／拿卡套後重開大圖不算「拿出來看」 */
  if(c.lv>=4||c.wd===day) return null; const odd=c.sl&&!c.out?SLV[c.sl].odd:.03;   /* 拿出卡套的卡＝裸卡 */ if(Math.random()>=odd) return null;
  const pool=COND_W.filter(x=>!c.d.includes(x)&&(c.lv>=2||x!=="輕微彎折")), w=pool[Math.random()*pool.length|0]||COND_W[0];
  c.lv++; c.d=[...c.d,w]; c.wd=day; cp.c=c; S.set(K.serials,L); return w; }
function condTxt(cid,sid){ const cp=condCp(cid,sid); if(!cp) return ""; const c=condOf(cp);
  return `<small class="cv-cond l${c.lv}">卡況：<b>${COND_N[c.lv]}</b>${c.d.length?`（${c.d.map(esc).join("、")}）`:""}${c.sl&&!c.out?`・${SLV[c.sl].n}`:"・沒套卡套"}</small>`; }
/* 卡冊、市場的卡面：畫上瑕疵 */
function condFx(cp){ const c=condOf(cp); if(!c.lv&&!c.sl) return ""; const D=c.d||[], q=D.length&&cp&&cp.id?condOvQ(c,cp.id):null, u=q&&q.u;
  if(q&&!u) return `<i class="pcw pcw2 l${c.lv}" data-ovk="${q.h}"></i>${c.sl&&!c.out?`<i class="pcs s${c.sl}"></i>`:""}`;   /* 12/16 還沒畫好的瑕疵圖：先出畫面，背景再一張一張補（以前一次全畫完才出畫面，點了要等） */   /* 12/15 瑕疵改用同一張疊圖（跟 3D 大圖一樣的位置），不再用 CSS 畫的假線條 */
  return `${u?`<i class="pcw pcw2 l${c.lv}" style="background-image:url(${u})"></i>`:""}${c.sl&&!c.out?`<i class="pcs s${c.sl}"></i>`:""}`; }
/* 11/18 點卡面就套／拿出卡套（沒有按鈕）：沒套→用選好的那種套上（庫存扣一個）；套著→拿出來（卡套收回庫存）。
   大圖下面只有一行提示；兩種卡套都有時多一排小選項選要用哪種；庫存都沒有才出現「去 SHOP 買卡套」 */
/* 12/10 卡冊裡只能套軟卡套：硬殼卡套是賣卡／寄卡時才用（上架時選） */
const slvPick=()=>slvInv()[1]>0?1:0;
/* 之前套了硬殼的卡：硬殼退回庫存，卡留在裡面那層軟卡套（只做一次） */
function slvHardBack(){ return; /* 12/15 停用：這個一次性修正的「做過了」記號只存在這支手機，換手機／清快取／更新後會再跑一次，把已經用掉的東西又改回去。修正早就跑完了，不再執行 */ try{ const s=session(); if(!s||s.role!=="fan") return; const fk=acK("hc_slv_hd1"); if(localStorage.getItem(fk)) return; const L=getSerials(); let n=0;
  Object.values(L).forEach(a=>(a||[]).forEach(c=>{ if(c&&c.c&&c.c.sl===2){ c.c.sl=1; c.c.out=0; n++; } })); if(n){ const I=slvInv(); I[2]=(I[2]||0)+n; slvSet(I); S.set(K.serials,L); }
  localStorage.setItem(fk,"1"); if(n) setTimeout(()=>toast(`卡冊的袋子放不進硬殼卡套：${n} 個硬殼收回庫存了，賣卡寄出時可以用`),1500); }catch(e){} }
setTimeout(slvHardBack,3000);
function condBtns(cid,sid){ const c=condOf(condCp(cid,sid)), I=slvInv(), on=c.out?0:c.sl, k=slvPick();
  if(on) return `<small class="cv-tap">點卡面，把卡從${SLV[on].n}拿出來</small>`;
  if(!k) return `<button class="btn btn-soft btn-sm" data-a="slvGoShop">去 SHOP 買軟卡套</button>`;
  return `${0?`<span class="cv-slk">${[1,2].map(x=>`<button class="${x===k?"on":""}" data-a="slvK" data-k="${x}" data-v="${cid}" data-s="${sid}">${SLV[x].n}・${I[x]}</button>`).join("")}</span>`:""}<small class="cv-tap">點卡面，套上${SLV[k].n}（剩 ${I[k]}）</small>`; }
function condTap(cid,sid){ const now=Date.now(); if(now-(condTap.t||0)<700) return; condTap.t=now;   /* 3D 跟 CSS 版都會收到同一下點擊：只算一次 */ const c=condOf(condCp(cid,sid)), on=c.out?0:c.sl; if(on){ condTgGo(cid,sid,on); return; } const k=slvPick(); if(!k){ toast("沒有軟卡套了，到 SHOP 買"); return; } condTgGo(cid,sid,k); }
function condTgGo(cid,sid,k,btn){ if(condTgGo.on&&Date.now()-condTgGo.on<4000) return; condTgGo.on=0;   /* 12/15 修：拿出卡套的動畫被打斷（例如按住播動態），鎖不會解開，之後每張卡都套不了 → 4 秒後自動解開 */ const L=getSerials(), cp=(L[cid]||[]).find(x=>x.id===sid); if(!cp) return; const I=slvInv(), c={lv:0,d:[],...(cp.c||{})}, on=c.out?0:c.sl;
  if(on===k){ /* 拿出來：播滑出來的動畫，卡套收回庫存 */ condTgGo.on=Date.now(); if(btn) btn.disabled=true; let done=0;
    const fin=()=>{ if(done) return; done=1; condTgGo.on=0; I[k]=(I[k]||0)+1; slvSet(I); cp.c={...c,sl:0,out:0}; S.set(K.serials,L); condTileUp(cid,sid); const v=layer.querySelector(".cv-cond"); if(v) v.outerHTML=condTxt(cid,sid); const b=layer.querySelector(".cv-btns"); if(b) b.innerHTML=condBtns(cid,sid); };
    if(ui.s3&&ui.s3.slide){ ui.s3.slide(true,fin); setTimeout(fin,2600); return; }   /* 動畫沒跑完也一定收尾 */
    const f=layer.querySelector(".s3-f"), o=layer.querySelector(".s3-obj"), p=f&&f.querySelector(".pcs"); if(o) o.classList.add("cso"); if(p){ p.style.transition="opacity .6s"; setTimeout(()=>{ p.style.opacity=0; },800); }
    setTimeout(()=>{ if(o) o.classList.remove("cso"); if(p) p.remove(); fin(); },1500); return; }
  if(!(I[k]>0)) return; if(c.sl){ I[c.sl]=(I[c.sl]||0)+1; } I[k]--;   /* 原本卡上有（含舊版「拿出來」放旁邊的）卡套 → 先收回庫存 */ slvSet(I); cp.c={...c,sl:k,out:0}; S.set(K.serials,L); condTileUp(cid,sid);
  if(ui.s3&&ui.s3.put&&layer.querySelector(".ph-view.cv")){ const up=()=>{ const v=layer.querySelector(".cv-cond"); if(v) v.outerHTML=condTxt(cid,sid); const b=layer.querySelector(".cv-btns"); if(b) b.innerHTML=condBtns(cid,sid); }; up(); ui.s3.put(k,up); return; }   /* 12/7 大圖開著：直接套，不重開（不會閃） */
  ui.c3In=1; ui.cvSid=sid; openItemView(cid); }
/* 卡冊後面那一格也要跟著換（大圖是蓋在卡冊上面的，關掉後不會重畫） */
function condTileUp(cid,sid){ try{ const cp=condCp(cid,sid); document.querySelectorAll(`.cb-it[data-s="${sid}"]`).forEach(el=>{ const c=condOf(cp); el.querySelectorAll(".pcw,.pcs").forEach(x=>x.remove()); el.classList.remove("slv","sl1","sl2"); if(c.sl&&!c.out) el.classList.add("slv","sl"+c.sl); el.insertAdjacentHTML("beforeend",condFx(cp)); }); }catch(e){} }
/* SHOP：收藏用品（卡套） */
function slvShopHtml(){ const I=slvInv();
  /* 12/21 修改清單：卡套的差別收成一個展開項，首屏只留名字、用途一句、價錢 */
  return `<section class="slv-shop" id="slvShop"><h2>收藏用品</h2>
    ${[1,2].map(k=>`<div class="slv-it"><span class="slv-pic k${k}"><i></i></span><span class="slv-b"><b>${SLV[k].n}・${SLV[k].pk} 入</b><small>${k===1?"套在卡冊裡的小卡上，減少磨損":"賣卡寄出時用"}</small><em>庫存 ${I[k]} 個</em></span><button class="btn btn-main btn-sm" data-a="slvBuy" data-k="${k}">${SLV[k].pp} 積分</button></div>`).join("")}
    <details class="slv-more"><summary>軟卡套和硬殼卡套差在哪？</summary><p>・軟卡套：貼身透明袋（58×89mm），上面開口。小卡拿出來看會磨損，套上後磨損機率降到 1%。在卡冊點開小卡就能套。</p><p>・硬殼卡套：硬塑膠殼，太厚放不進卡冊的袋子。賣卡寄出時套上，寄送途中不會被壓壞，買家收到會連硬殼一起收下。上架賣卡時選。</p></details></section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="condTg"],[data-a="slvBuy"],[data-a="slvGoShop"],[data-a="slvK"]'); if(!t) return; e.stopImmediatePropagation(); const a=t.dataset.a;
  if(a==="slvK"){ ui.slvK=+t.dataset.k; const b=layer.querySelector(".cv-btns"); if(b) b.innerHTML=condBtns(t.dataset.v,t.dataset.s); return; }
  if(a==="condTg"){ condTgGo(t.dataset.v,t.dataset.s,+t.dataset.k,t); return; }
  if(a==="slvBuy"){ const k=+t.dataset.k, P=SLV[k]; if(points()<P.pp){ toast("積分不夠"); return; } S.set(K.points,points()-P.pp); const I=slvInv(); I[k]=(I[k]||0)+P.pk; slvSet(I); try{ recordSale("slv",{pts:P.pp,label:`${P.n} ×${P.pk}`}); }catch(e){}   /* 12/14 卡套也要進購買紀錄（扣了多少、拿到幾個） */ toast(`買了${P.n} ${P.pk} 個，到卡冊點開小卡就能套`); const y=window.scrollY; render(); window.scrollTo(0,y); return; }
  if(a==="slvGoShop"){ layer.innerHTML=""; ui.shopG=null; ui.prod=null; go("fan",null,"shop"); setTimeout(()=>{ const el=document.getElementById("slvShop"); if(el) el.scrollIntoView({block:"center"}); },400); return; }
  },true);
/* 11/18 舊的公放卡（分節目之前發的）搬進各節目：照「哪個節目拿到的」紀錄（K.mcGot：週|節目|團）放回那個節目；
   對不到的就照順序分到各節目。序號在新的節目系列裡重抽，卡況、卡套跟著走。每個人只跑一次。 */
function mcMigrate(){ try{ const s=session(); if(!s||s.role!=="fan"||S.get(acK("daisuki_mc_mig"),0)) return false; const own=getCards(), L=getSerials(), got=S.get(K.mcGot,{})||{}; let ch=false;
  Object.keys(own).forEach(cid=>{ const o=String(cid).startsWith("it|")&&parseIt(cid); if(!o||o.it.rule!=="mc"||o.it.show) return; const gid=o.a.gid, m=o.p.mid||"g", n=own[cid]|0; if(!n) return;
    const sh=Object.entries(got).filter(([k])=>k.endsWith("|"+gid)&&SHOWS.some(x=>k.split("|")[1]===x.id)).sort((a,b)=>a[1]-b[1]).map(([k])=>k.split("|")[1]);
    const cps=(L[cid]||[]).slice(0,n); while(cps.length<n) cps.push({id:uid("s"),n:null,ts:Date.now()});
    cps.forEach((cp,i)=>{ const so=sh[i]||SHOWS[i%SHOWS.length].id, nc=`it|mc_${gid}|mc_${so}|${m}_${so}`; own[nc]=(own[nc]||0)+1; (L[nc]=L[nc]||[]).push({...cp,n:null}); });
    delete own[cid]; delete L[cid]; ch=true; });
  if(ch){ S.set(K.cards,own); S.set(K.serials,L); } S.set(acK("daisuki_mc_mig"),1); return ch; }catch(e){ return false; } }
/* 12/10 卡況做到大圖的 3D 卡上：凹痕、刮痕、折痕、彎折做成「法線貼圖」（卡面上的細小凹凸），只有光剛好打到那個角度才會反光浮出來，
   正面看幾乎看不到；白邊、磨邊、印刷線、裁切偏移直接畫在卡面上（一直看得到）。每張卡用自己的序號當種子，同一張卡每次看都長一樣 */
function condRng(seed){ let h=2166136261; for(const ch of String(seed||"x")) h=Math.imul(h^ch.charCodeAt(0),16777619); return ()=>{ h=Math.imul(h^h>>>15,2246822507); h=Math.imul(h^h>>>13,3266489909); h^=h>>>16; return (h>>>0)/4294967296; }; }
/* ===== 12/15 卡況重做（她：傷痕、損傷要做到極限）=====
   一張卡的所有瑕疵先算出「長在哪」（condGeo，照序號固定），再用同一份去畫：
   ・condOverlay：疊在卡面上的那層（白邊的紙纖維、髮絲般的刮痕、凹痕的明暗、卡角折痕的白色裂線、彎折的光影、印刷線、裁切偏移）
   ・condNmap：3D 卡的凹凸（同一個位置），轉到有光的角度會反光
   卡冊格子和 3D 大圖用的是同一張，位置一樣 */
function condGeo(c,seed){ const D=(c&&c.d)||[], R=condRng(seed+"|geo"), lv=Math.max(1,c.lv||1), G={lv,corners:[],edge:0,scr:null,dents:[],fold:null,bend:null,pline:null,cut:null};
  if(D.includes("右下角白邊")) G.corners.push([1,1,.55+lv*.18]); if(D.includes("左上角白邊")) G.corners.push([0,0,.5+lv*.16]);
  if(D.includes("邊緣磨損")){ G.edge=.45+lv*.2; [[0,0],[1,0],[0,1],[1,1]].forEach(([x,y])=>{ if(R()<.55&&!G.corners.some(k=>k[0]===x&&k[1]===y)) G.corners.push([x,y,.3+R()*.35*lv]); }); }
  if(D.includes("表面刮痕")){ const th=R()*Math.PI, cx=.2+R()*.6, cy=.2+R()*.6, L=[];
    for(let k=0;k<3+lv*2;k++){ const a=th+(R()-.5)*.35, len=.06+R()*.2, ox=cx+(R()-.5)*.36, oy=cy+(R()-.5)*.3, bw=(R()-.5)*.025; L.push({x0:ox-Math.cos(a)*len/2,y0:oy-Math.sin(a)*len/2,x1:ox+Math.cos(a)*len/2,y1:oy+Math.sin(a)*len/2,bw,w:.4+R()*.5,al:.18+R()*.16}); }
    const M=[]; for(let k=0;k<14+lv*8;k++){ const a=R()*Math.PI*2, len=.008+R()*.03, ox=cx+(R()-.5)*.7, oy=cy+(R()-.5)*.6; M.push({x0:ox,y0:oy,x1:ox+Math.cos(a)*len,y1:oy+Math.sin(a)*len,bw:0,w:.3+R()*.35,al:.1+R()*.12}); } G.scr={L,M}; }
  if(D.some(x=>/凹痕/.test(x))){ const n=D.filter(x=>/凹痕/.test(x)).length; for(let k=0;k<n+(lv>2?1:0);k++) G.dents.push({x:.12+R()*.76,y:.1+R()*.8,r:.008+R()*.012,d:.6+R()*.6}); }
  if(D.includes("卡角凹折")) G.fold={cx:R()<.5?1:0,cy:R()<.5?1:0,s:.09+R()*.07,j:R()};
  if(D.includes("輕微彎折")){ const y0=.3+R()*.4, y1=y0+(R()-.5)*.35; G.bend={x0:-.05,y0,x1:1.05,y1,w:.09+R()*.05}; }
  if(D.includes("印刷線")) G.pline={y:.18+R()*.64,col:[[0,170,220],[225,0,130],[255,255,255]][R()*3|0]};
  if(D.includes("裁切偏移")) G.cut={side:R()<.5?0:1,a:.008+R()*.008,b:.004+R()*.012,top:R()<.6};
  G.R=condRng(seed+"|fine"); return G; }
/* 平滑的亂數（白邊寬度忽寬忽窄，像紙纖維） */
function condNz(R,n){ const p=Array.from({length:n+2},()=>R()); return t=>{ const f=t*n, i=Math.floor(f), u=f-i, s=u*u*(3-2*u); return p[i]*(1-s)+p[i+1]*s; }; }
function condOverlay(c,seed,W,H){ const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d"), G=condGeo(c,seed), R=G.R, u=W/550, PAPER="250,248,243";
  /* 彎折：一條很寬的光影（一邊暗、一邊亮），lv 高時中間多一條淡淡的應力線 */
  if(G.bend){ const b=G.bend, X0=b.x0*W, Y0=b.y0*H, X1=b.x1*W, Y1=b.y1*H, dx=X1-X0, dy=Y1-Y0, L=Math.hypot(dx,dy), nx=-dy/L, ny=dx/L, bw=b.w*W, mx=(X0+X1)/2, my=(Y0+Y1)/2;
    const g=x.createLinearGradient(mx-nx*bw,my-ny*bw,mx+nx*bw,my+ny*bw); [[0,"rgba(0,0,0,0)"],[.25,"rgba(0,0,0,.03)"],[.42,"rgba(0,0,0,.075)"],[.5,"rgba(255,255,255,.02)"],[.58,"rgba(255,255,255,.085)"],[.75,"rgba(255,255,255,.035)"],[1,"rgba(255,255,255,0)"]].forEach(([o,c])=>g.addColorStop(o,c));
    x.save(); x.fillStyle=g; x.fillRect(0,0,W,H); x.restore(); }
  /* 印刷線：細細一條、帶一點顏色、濃淡不均 */
  if(G.pline){ const y=G.pline.y*H, [r,g2,b]=G.pline.col, gr=x.createLinearGradient(0,0,W,0); for(let k=0;k<=8;k++) gr.addColorStop(k/8,`rgba(${r},${g2},${b},${(.18+R()*.22).toFixed(2)})`); x.fillStyle=gr; x.fillRect(0,y,W,Math.max(1,.9*u)); }
  /* 凹痕：左上亮、右下暗的小窩，邊緣一圈淡淡的壓痕 */
  G.dents.forEach(d=>{ const X=d.x*W, Y=d.y*H, r=d.r*W*(1+G.lv*.08);
    let g=x.createRadialGradient(X+r*.35,Y+r*.35,0,X+r*.35,Y+r*.35,r*1.1); g.addColorStop(0,`rgba(0,0,0,${(.07*d.d).toFixed(3)})`); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.beginPath(); x.arc(X,Y,r*1.3,0,7); x.fill();
    g=x.createRadialGradient(X-r*.4,Y-r*.4,0,X-r*.4,Y-r*.4,r*.9); g.addColorStop(0,`rgba(255,255,255,${(.14*d.d).toFixed(3)})`); g.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=g; x.beginPath(); x.arc(X,Y,r,0,7); x.fill();
    });
  /* 刮痕：同一個方向的幾條長髮絲線（微彎、兩頭淡掉），旁邊一堆短短的細紋 */
  if(G.scr){ const one=(s)=>{ const X0=s.x0*W, Y0=s.y0*H, X1=s.x1*W, Y1=s.y1*H, nx=-(Y1-Y0), ny=X1-X0, n=Math.hypot(nx,ny)||1, cx=(X0+X1)/2+nx/n*s.bw*W, cy=(Y0+Y1)/2+ny/n*s.bw*W, N=Math.max(6,Math.round(Math.hypot(X1-X0,Y1-Y0)/(3*u)));
      x.lineWidth=s.w*u; x.lineCap="round"; let px=X0, py=Y0; for(let k=1;k<=N;k++){ const t=k/N, q=1-t, X=q*q*X0+2*q*t*cx+t*t*X1, Y=q*q*Y0+2*q*t*cy+t*t*Y1, a=s.al*Math.pow(Math.sin(Math.PI*t),.6)*(.6+R()*.4); if(R()>.06){ x.strokeStyle=`rgba(255,255,255,${a.toFixed(3)})`; x.beginPath(); x.moveTo(px,py); x.lineTo(X,Y); x.stroke(); } px=X; py=Y; } };
    x.save(); G.scr.L.forEach(one); G.scr.M.forEach(one); x.restore(); }
  /* 卡角凹折：折痕是一條斷斷續續的白色裂線（紙纖維露出來）；折起來那一角稍微亮，折痕內側一條很軟的陰影 */
  if(G.fold){ const f=G.fold, CX=f.cx*W, CY=f.cy*H, s=f.s*W, sx=f.cx?-1:1, sy=f.cy?-1:1, A=[CX+sx*s*(.9+f.j*.3),CY], B=[CX,CY+sy*s*(1.2-f.j*.3)], dx=B[0]-A[0], dy=B[1]-A[1], L=Math.hypot(dx,dy);
    let nx=-dy/L, ny=dx/L; if((CX-A[0])*nx+(CY-A[1])*ny>0){ nx=-nx; ny=-ny; }   /* n 指向卡片裡面 */
    x.save(); x.beginPath(); x.moveTo(CX,CY); x.lineTo(A[0],A[1]); x.lineTo(B[0],B[1]); x.closePath(); x.fillStyle="rgba(255,255,255,.1)"; x.fill(); x.restore();
    x.save(); x.beginPath(); x.moveTo(A[0]-dx,A[1]-dy); x.lineTo(B[0]+dx,B[1]+dy); x.lineTo(B[0]+dx+nx*W,B[1]+dy+ny*W); x.lineTo(A[0]-dx+nx*W,A[1]-dy+ny*W); x.closePath(); x.clip();
    const mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2, g=x.createLinearGradient(mx,my,mx+nx*7*u,my+ny*7*u); g.addColorStop(0,"rgba(0,0,0,.2)"); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,0,W,H); x.restore();
    x.save(); x.lineCap="round"; let on=true; for(let t=0;t<1;t+=.025){ const t2=Math.min(1,t+.025); if(R()<.12) on=!on; if(!on) continue; const j1=(R()-.5)*.9*u, j2=(R()-.5)*.9*u;
      x.strokeStyle=`rgba(${PAPER},${(.55+R()*.35).toFixed(2)})`; x.lineWidth=(.5+R()*.6)*u; x.beginPath(); x.moveTo(A[0]+dx*t+nx*j1,A[1]+dy*t+ny*j1); x.lineTo(A[0]+dx*t2+nx*j2,A[1]+dy*t2+ny*j2); x.stroke(); }
    x.strokeStyle=`rgba(${PAPER},.16)`; x.lineWidth=2.4*u; x.beginPath(); x.moveTo(A[0],A[1]); x.lineTo(B[0],B[1]); x.stroke(); x.restore(); if(!G.corners.some(k=>k[0]===f.cx&&k[1]===f.cy)) G.corners.push([f.cx,f.cy,.35]); }
  /* 白邊：真的卡是「邊上一點一點被磨白」，越靠近角越多；平常只有一條很淡的白線 */
  const RAD=.045*W, rimPt=(e,t)=>e===0?[t*W,0,0,1]:e===1?[t*W,H,0,-1]:e===2?[0,t*H,1,0]:[W,t*H,-1,0];
  if(G.edge){ x.save(); for(let e=0;e<4;e++){ const f=condNz(R,60), len=e<2?W:H;
      for(let p=0;p<len;p+=.8*u){ const t=p/len; if(Math.min(t,1-t)*len<RAD*.8) continue; const a=Math.max(0,f(t)-.45)*1.6*G.edge; if(a<.04) continue; const [X,Y,nx,ny]=rimPt(e,t); x.fillStyle=`rgba(${PAPER},${Math.min(.85,a).toFixed(2)})`; x.fillRect(X-(nx?0:.4*u)+(nx<0?-.7*u:0),Y-(ny?0:.4*u)+(ny<0?-.7*u:0),nx?.7*u:.8*u,ny?.7*u:.8*u); }
      const nc=Math.round(6+G.edge*16); for(let k=0;k<nc;k++){ let t=R(); if(R()<.6){ const z=Math.pow(R(),2)*.14; t=R()<.5?z:1-z; } if(Math.min(t,1-t)*len<RAD*.7) continue; const [X,Y,nx,ny]=rimPt(e,t), L=(1.5+R()*4.5)*u, D=(.5+R()*1.4+G.edge*.6)*u;
        x.fillStyle=`rgba(${PAPER},${(.75+R()*.25).toFixed(2)})`; x.beginPath(); const tx=ny?1:0, ty=nx?1:0; x.moveTo(X-tx*L/2,Y-ty*L/2); for(let q=0;q<=6;q++){ const s2=q/6, dd=D*Math.sin(Math.PI*s2)*(.6+R()*.5); x.lineTo(X-tx*L/2+tx*L*s2+nx*dd,Y-ty*L/2+ty*L*s2+ny*dd); } x.closePath(); x.fill(); } } x.restore(); }
  /* 角：沿著圓角那一圈磨白（圓角外面會被切掉，所以沿著圓弧畫），寬度忽寬忽窄、往兩邊的直邊慢慢變細 */
  G.corners.forEach(([cx,cy,k])=>{ const sx=cx?-1:1, sy=cy?-1:1, X0=cx?W:0, Y0=cy?H:0, OX=X0+sx*RAD, OY=Y0+sy*RAD, ext=RAD*(1+k*2.2), f=condNz(R,8), wmax=(.7+k*2.4)*u, pts=[];
    /* 外緣：直邊（垂直那條）→ 圓弧 → 直邊（水平那條） */
    for(let i=0;i<=40;i++){ const d=ext*(1-i/40); pts.push([X0,OY+sy*d,-sx,0,i/40]); }
    const aV=cx?0:Math.PI, aH=cy?Math.PI/2:-Math.PI/2; let da=aH-aV; if(da>Math.PI) da-=2*Math.PI; if(da<-Math.PI) da+=2*Math.PI;
    for(let i=1;i<40;i++){ const a=aV+da*i/40; pts.push([OX+Math.cos(a)*RAD,OY+Math.sin(a)*RAD,-Math.cos(a),-Math.sin(a),1]); }
    for(let i=0;i<=40;i++){ const d=ext*i/40; pts.push([OX+sx*d,Y0,0,-sy,1-i/40]); }
    const N=pts.length; x.save(); x.fillStyle=`rgba(${PAPER},.93)`; x.shadowColor=`rgba(${PAPER},.6)`; x.shadowBlur=.9*u; x.beginPath();
    pts.forEach((p,i)=>{ i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]); });
    for(let i=N-1;i>=0;i--){ const p=pts[i], w=wmax*Math.pow(p[4],1.4)*(.7+f(i/(N-1))*.45)+(R()-.3)*.55*u+.1*u; x.lineTo(p[0]+p[2]*w,p[1]+p[3]*w); }
    x.closePath(); x.fill(); x.restore();
    for(let i=0;i<8+18*k;i++){ const p=pts[R()*N|0], w=wmax*p[4]*(1+R()*.8); x.fillStyle=`rgba(${PAPER},${(.18+R()*.4).toFixed(2)})`; x.fillRect(p[0]+p[2]*w+(R()-.5)*u,p[1]+p[3]*w+(R()-.5)*u,(.4+R()*.6)*u,(.4+R()*.6)*u); } });
  /* 裁切偏移：一邊多出一條不等寬的白邊（上面也可能一點點） */
  if(G.cut){ const k=G.cut, a=k.a*W, b=k.b*W; x.fillStyle=`rgb(${PAPER})`; x.beginPath(); if(k.side){ x.moveTo(W,0); x.lineTo(W-a,0); x.lineTo(W-b,H); x.lineTo(W,H); } else { x.moveTo(0,0); x.lineTo(a,0); x.lineTo(b,H); x.lineTo(0,H); } x.closePath(); x.fill(); if(k.top) x.fillRect(0,0,W,Math.min(a,b)*.5); }
  return cv; }
const CONDOV={};
function condOvKey(c,seed){ return seed+"|"+(c.lv||0)+"|"+(c.d||[]).join(","); }
/* 12/16 改用 blob: 短網址（以前是很長的 data: 圖片字串塞在畫面裡，每次重畫都要重新解碼，滑起來卡） */
function condOvMake(c,seed){ const k=condOvKey(c,seed); if(CONDOV[k]!=null) return CONDOV[k]; try{ const d=condOverlay(c,seed,240,371).toDataURL("image/png"), b=atob(d.split(",")[1]), a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i); CONDOV[k]=URL.createObjectURL(new Blob([a],{type:"image/png"})); }catch(e){ CONDOV[k]=""; } return CONDOV[k]; }
function condOvUrl(c,seed){ return condOvMake(c,seed); }
const CONDQ=new Map(); let condQT=0;
function condOvQ(c,seed){ const k=condOvKey(c,seed); if(CONDOV[k]!=null) return {u:CONDOV[k]}; const h="o"+strHash(k); if(!CONDQ.has(h)) CONDQ.set(h,[c,seed]); if(!condQT) condQT=setTimeout(condQRun,16); return {u:"",h}; }
function condQRun(){ condQT=0; const t=performance.now(); for(const [h,[c,seed]] of CONDQ){ CONDQ.delete(h); const u=condOvMake(c,seed); if(u) document.querySelectorAll(`[data-ovk="${h}"]`).forEach(e=>{ e.style.backgroundImage=`url(${u})`; e.removeAttribute("data-ovk"); }); if(performance.now()-t>12) break; }
  if(CONDQ.size) condQT=setTimeout(condQRun,30); }
/* 補畫好之後又重畫的元素：如果還是空的，照快取補上 */
setInterval(()=>{ const L=document.querySelectorAll("[data-ovk]"); if(!L.length) return; L.forEach(e=>{ const h=e.getAttribute("data-ovk"); if(!CONDQ.has(h)){ for(const k in CONDOV){ if("o"+strHash(k)===h&&CONDOV[k]){ e.style.backgroundImage=`url(${CONDOV[k]})`; e.removeAttribute("data-ovk"); break; } } } }); },700);
function condNmap(c,seed,aspect){ const D=(c&&c.d)||[]; if(!D.some(x=>/凹|刮|彎|磨|白邊/.test(x))) return null;
  const W=420, H=Math.round(W/aspect), h=new Float32Array(W*H), G=condGeo(c,seed), R=condRng(seed+"|nm");
  const dot=(x,y,r,d)=>{ const q=Math.ceil(r*2.2); for(let j=-q;j<=q;j++) for(let i=-q;i<=q;i++){ const X=x+i|0, Y=y+j|0; if(X<0||Y<0||X>=W||Y>=H) continue; h[Y*W+X]-=d*Math.exp(-(i*i+j*j)/(r*r)); } };
  const groove=(x0,y0,x1,y1,bw,d)=>{ const nx=-(y1-y0), ny=x1-x0, n=Math.hypot(nx,ny)||1, cx=(x0+x1)/2+nx/n*bw, cy=(y0+y1)/2+ny/n*bw, N=Math.max(4,Math.hypot(x1-x0,y1-y0)*2|0);
    for(let k=0;k<=N;k++){ const t=k/N, q=1-t, X=Math.round(q*q*x0+2*q*t*cx+t*t*x1), Y=Math.round(q*q*y0+2*q*t*cy+t*t*y1); if(X<1||Y<1||X>=W-1||Y>=H-1) continue; h[Y*W+X]-=d*Math.sin(Math.PI*t); } };
  const ridge=(x0,y0,x1,y1,w,d)=>{ const dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy), nx=-dy/L, ny=dx/L; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const t=((x-x0)*dx+(y-y0)*dy)/(L*L); if(t<-.05||t>1.05) continue; const s=(x-x0)*nx+(y-y0)*ny; h[y*W+x]+=d*Math.exp(-s*s/(w*w)); } };
  G.dents.forEach(d=>dot(d.x*W,d.y*H,d.r*W*1.1,1.8*d.d));
  if(G.scr){ G.scr.L.forEach(s=>groove(s.x0*W,s.y0*H,s.x1*W,s.y1*H,s.bw*W,.7)); G.scr.M.forEach(s=>groove(s.x0*W,s.y0*H,s.x1*W,s.y1*H,0,.45)); }
  if(G.fold){ const f=G.fold, CX=f.cx*W, CY=f.cy*H, s=f.s*W, sx=f.cx?-1:1, sy=f.cy?-1:1, A=[CX+sx*s*(.9+f.j*.3),CY], B=[CX,CY+sy*s*(1.2-f.j*.3)]; ridge(A[0],A[1],B[0],B[1],1.1,2.6);
    for(let y=0;y<H;y++) for(let X=0;X<W;X++){ const s1=((B[0]-A[0])*(y-A[1])-(B[1]-A[1])*(X-A[0])), s0=((B[0]-A[0])*(CY-A[1])-(B[1]-A[1])*(CX-A[0])); if(s1*s0>0){ const dd=Math.abs(s1)/Math.hypot(B[0]-A[0],B[1]-A[1]); h[y*W+X]+=dd*.18; } } }
  if(G.bend){ const b=G.bend; ridge(b.x0*W,b.y0*H,b.x1*W,b.y1*H,b.w*W,3.2); }
  if(G.edge) for(let k=0;k<220;k++){ const e=R()*4|0, t=R(), x=e<2?t*W:(e===2?R()*3:W-1-R()*3), y=e<2?(e?H-1-R()*3:R()*3):t*H; dot(x,y,1,.7); }
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d"), im=x.createImageData(W,H), o=im.data, S2=1.6;
  for(let y=0;y<H;y++) for(let X=0;X<W;X++){ const i=y*W+X, l=h[X>0?i-1:i], r=h[X<W-1?i+1:i], u=h[y>0?i-W:i], d=h[y<H-1?i+W:i]; const nx=(l-r)*S2, ny=(d-u)*S2, nz=1, n=Math.hypot(nx,ny,nz), p=i*4;
    o[p]=(nx/n*.5+.5)*255; o[p+1]=(ny/n*.5+.5)*255; o[p+2]=(nz/n*.5+.5)*255; o[p+3]=255; }
  x.putImageData(im,0,0); return cv; }
/* 一直看得到的：畫在卡面圖上（3D 大圖） */
function condPaint(x,W,H,c,seed){ if(!((c&&c.d)||[]).length) return; try{ x.drawImage(condOverlay(c,seed,W,H),0,0); }catch(e){} }

/* 12/10 市場寄送：賣家沒套硬殼 → 寄送途中 35% 被壓到（多一個凹痕／卡角凹折／輕微彎折，降一級）；有套硬殼 → 買家收到卡＋那個硬殼 */
function condShip(cp,seed){ const R=condRng(seed+"|ship"); if(R()>=.35) return null; const c={lv:0,d:[],sl:0,...(cp.c||{})}; if(c.lv>=4) return null;
  const pool=["小凹痕","卡角凹折","輕微彎折"].filter(x=>!c.d.includes(x)); const w=pool[R()*pool.length|0]||"小凹痕"; c.lv++; c.d=[...c.d,w]; cp.c=c; return w; }
