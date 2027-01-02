/* =========================================================
   專輯 v2：照真實的韓團專輯建出來
   ・一張專輯有好幾個版本；每個版本有自己的外型、長寬高（公分）、封面、封底、價格、預購期間
   ・每個版本有自己的「內容物」：隨機小卡、自拍卡、明信片…，每一項有尺寸、一張專輯放幾張、照片池（每張照片可以有背面、可以標成珠光）
   ・專輯外（不在專輯裡）：店家的預購特典、店家的 Lucky Draw 抽獎、簽售卡、打歌節目卡
   ・粉絲在 SHOP 選版本、選要買幾張 → 一張一張拆開；每一樣東西照真實比例拿出來，可以自由轉看正面和背面
   ・照片 key：封面 vc|專輯|版本、封底 vb|專輯|版本、照片正面 ph|專輯|照片|f、背面 ph|專輯|照片|b、某項內容物共用背面 ib|專輯|內容物
   ・粉絲擁有的東西 id：it|專輯|內容物|照片
   ========================================================= */
const SHAPES=[{k:"book",n:"大本寫真書",d:"像一本書，最常見",w:19,h:25,t:2.2},{k:"cd",n:"CD 盒",d:"方形盒子，CD 大小",w:14.2,h:12.5,t:1},{k:"small",n:"小本",d:"比手掌小一點的小書",w:12,h:17,t:1.2},
  {k:"cardbox",n:"卡片盒",d:"小小一盒，裡面主要是小卡",w:7.5,h:11,t:2},{k:"platform",n:"平台版",d:"沒有 CD，只有小卡和下載卡（數位單曲用）",w:6,h:9.2,t:.6},{k:"lp",n:"黑膠",d:"很大的正方形",w:31.5,h:31.5,t:.6},{k:"custom",n:"自己填",d:"照實際量的長寬高",w:15,h:20,t:1.5}];
const INC=[{k:"pc",n:"隨機小卡",w:5.5,h:8.5},{k:"selfie",n:"自拍卡",w:5.5,h:8.5},{k:"unit",n:"小分隊卡",w:5.5,h:8.5},{k:"polaroid",n:"拍立得",w:5.4,h:8.6},{k:"postcard",n:"明信片",w:10,h:15},{k:"id",n:"身分證卡",w:8.6,h:5.4},
  {k:"bookmark",n:"書籤",w:5,h:15},{k:"sticker",n:"貼紙",w:9,h:12},{k:"poster",n:"折疊海報",w:14.8,h:21},{k:"lyric",n:"歌詞紙",w:12,h:12},{k:"other",n:"其他",w:10,h:10}];
const EXR={fc:{n:"應援小卡",d:"粉絲自己做的生日咖啡廳特典（FAN MADE），不是官方卡"},ch:{n:"CHAPTER",d:"回歸限定：這次回歸期間用小卡單抽券抽到，回歸結束就抽不到了"},ss:{n:"SEASON",d:"季節限定：這一季（三個月）用小卡單抽券抽到，過了這季就沒有"},sk:{n:"LIGHT STICK CARD",d:"官方應援棒的盒子裡附的小卡：SOLO 是本人，團體是隨機一位成員；不能抽"},lk:{n:"LUCKY CARD",d:"藝人生日當天到生日咖啡廳打卡送的卡，不能抽"},cl:{n:"PHOTOCARD COLLECTION",d:"藝人每個月出一期的小卡，用小卡單抽券抽到；那個月結束就抽不到了"},xm:{n:"冬季限定小卡",d:"2026 冬天（到 2/28）用小卡單抽券抽到，錯過就沒有；標「聖誕」的只到 12/26"},pob:{n:"預購特典",d:"店家附送：預購期間在這家店買，一次購買只附 1 張（買再多張專輯也一樣），裝在店家的信封裡，不在專輯內；可以設定限量，送完為止",st:true},ld:{n:"Lucky Draw",d:"店家抽獎：在這家店買專輯（預購期間）就能抽，一次購買抽 1 次，抽中的人拿這張卡、代替預購特典；張數有限，抽完就沒了",st:true},fs:{n:"簽售卡",d:"參加簽售、簽好專輯時拿到，不在專輯內"},mc:{n:"公放卡",d:"打歌期間，每個節目每週最早幫這首歌投票的前三位（就像搶到公放席去節目現場）各拿 1 張，第四位之後沒有，不在專輯內"}};
/* 店家：每家店的預購特典、Lucky Draw 都不一樣（管理員可以新增、改名、刪除） */
const getStores=()=>S.get(K.stores,[]);
const storeOf=id=>getStores().find(x=>x.id===id);
const exName=it=>it&&it.rule&&EXR[it.rule]&&EXR[it.rule].st&&storeOf(it.store)?`${it.name}・${storeOf(it.store).name}`:(it?it.name:"");
const ldLeft=it=>Math.max(0,(it.cap||0)-((S.get(K.ldGiven,{}))[it.id]||0));
const storeEx=(a,sid)=>(a.ex||[]).filter(e=>e.store===sid&&storeOf(sid));
/* 三家店的個性：官方（穩定、沒有抽獎）／CLOVER（Lucky Draw 抽獎）／SIDE B（獨家特典、數量有限） */
function seedArtFan(){ if(S.get(K.seedArtFan,false)) return; S.set(K.seedArtFan,true); const e="artist@stardream.app";
  try{ localStorage.setItem(K.fanArtists+"@"+e,JSON.stringify(["muse"])); const d=S.get(K.selDone,{}); d[e]=true; S.set(K.selDone,d); }catch(err){} }
function seedPriv2(){ if(S.get(K.seedPriv2,false)) return; S.set(K.seedPriv2,true); const L=S.get(K.posts,[]);
  if(!L.some(p=>p.vis==="ms"&&p.media&&p.media.length)){ const t=L.find(p=>!p.vis&&p.member!=="luna"&&p.media&&p.media.length&&p.media[0].kind!=="video"); if(t){ t.vis="ms"; S.set(K.posts,L); } } }
function seedPriv(){ if(S.get(K.seedPriv,false)) return; S.set(K.seedPriv,true); const L=S.get(K.posts,[]); let a=0;
  L.forEach(p=>{ if(p.vis) return; if(a<2&&p.member!=="luna"&&p.color!=null){ p.vis="ms"; a++; } });
  const q=L.find(p=>p.member==="luna"&&!p.vis); if(q){ q.vis="pw"; q.pw="0321"; }
  const t=L.find(p=>p.member==="meng"&&!p.vis); if(t){ t.vis="ms"; }
  S.set(K.posts,L); }
function seedPhotos(){ if(S.get(K.seedPhotos2,false)) return; S.set(K.seedPhotos2,true); const L=S.get(K.posts,[]);
  L.forEach((p,i)=>{ if(p.media&&p.media.some(x=>String(x.mid).startsWith("demo_"))){ p.media=undefined; p.color=i%6; } }); S.set(K.posts,L); }
function seedStores2(){ if(S.get(K.seedStores2,false)) return; S.set(K.seedStores2,true);
  const L0=getStores(); L0.forEach(x=>{ if(x.id==="st_plat"&&x.name==="月台唱片") x.name="CLOVER"; if(x.id==="st_pocket"&&x.name==="口袋音樂") x.name="SIDE B"; }); S.set(K.stores,L0);
  const L=S.get(K.albums2,[]); L.forEach(a=>{ a.ex=(a.ex||[]).filter(e=>!(e.rule==="ld"&&e.store==="st_off")).map(e=>e.rule==="pob"&&e.store==="st_pocket"&&!e.cap?{...e,name:"獨家特典",cap:50}:e); }); S.set(K.albums2,L); }
function seedStores(){ if(S.get(K.seedStores,false)) return; S.set(K.seedStores,true);
  if(!getStores().length) S.set(K.stores,[{id:"st_off",name:"HAECHU SHOP"},{id:"st_plat",name:"CLOVER"},{id:"st_pocket",name:"SIDE B"}]);
  const L=S.get(K.albums2,[]); L.forEach(a=>{ const pool=(each,sp)=>groupArtists(a.gid).flatMap(mid=>Array.from({length:each},(_,i)=>({id:uid("p"),mid,sp:sp&&i===each-1})));
    a.ex=(a.ex||[]).map(e=>EXR[e.rule]&&EXR[e.rule].st&&!e.store?{...e,store:"st_off",...(e.rule==="ld"?{cap:30,odds:15}:{})}:e);
    const has=(r,st)=>a.ex.some(e=>e.rule===r&&e.store===st);
    if(!has("pob","st_plat")) a.ex.push({id:uid("i"),rule:"pob",store:"st_plat",k:"pc",name:"預購特典",w:5.5,h:8.5,pool:pool(1)});
    if(!has("ld","st_plat")) a.ex.push({id:uid("i"),rule:"ld",store:"st_plat",k:"pc",name:"Lucky Draw",w:5.5,h:8.5,cap:20,odds:10,pool:pool(1,true)});
    if(!has("pob","st_pocket")) a.ex.push({id:uid("i"),rule:"pob",store:"st_pocket",k:"pc",name:"預購特典",w:5.5,h:8.5,pool:pool(1)});
    if(!a.ex.some(e=>e.rule==="mc")) a.ex.push({id:uid("i"),rule:"mc",k:"pc",name:"公放卡",w:5.5,h:8.5,pool:pool(1)}); });
  S.set(K.albums2,L); }
const shapeOf=k=>SHAPES.find(x=>x.k===k)||SHAPES[5], incOf=k=>INC.find(x=>x.k===k)||INC[10];
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
/* 11/18：下架的專輯記在 daisuki_alb_del（大家共用），同步回來的舊資料也不會再冒出來 */
const ALB_DEL="daisuki_alb_del", albGone=a=>!!((S.get(ALB_DEL,{})||{})[a.id]);
const getAlbums=()=>getAlbums0().map(albPxFit);
const getAlbums0=()=>cbDemo()?[...cbDemoAlbs(),...S.get(K.albums2,[]).filter(a=>groupOf(a.gid)&&!albGone(a))]:S.get(K.albums2,[]).filter(a=>groupOf(a.gid)&&!albGone(a)&&(route().role!=="fan"||!a.draft)&&(typeof albumOn!=="function"||route().role==="admin"||albumOn(a))).map(   /* 12/15 還沒「正式上架」的草稿專輯粉絲看不到 */a=>{ (a.ex||[]).forEach(e=>{ if(e.rule==="mc"&&e.name==="打歌節目卡") e.name="公放卡"; }); return a; }).sort((a,b)=>b.ts-a.ts);
const albumOf=id=>String(id).startsWith("demo_")?cbDemoAlbs().find(a=>a.id===id):String(id).startsWith("mc_")?mcAlb(String(id).slice(3)):String(id).startsWith("xm_")?xmAlb(String(id).slice(3)):String(id).startsWith("cl_")?clAlb(String(id).slice(3)):String(id).startsWith("ch_")?chAlb(String(id).slice(3)):String(id).startsWith("ss_")?ssAlb(String(id).slice(3)):String(id).startsWith("lk_")?lkAlb(String(id).slice(3)):String(id).startsWith("sk_")?skAlb(String(id).slice(3)):String(id).startsWith("fc_")?fcAlb(String(id).slice(3)):String(id).startsWith("bd_")?bdAlb(String(id).slice(3)):S.get(K.albums2,[]).find(a=>a.id===id);
/* 11/17 預設公放卡：這個團的專輯裡沒有設定「公放卡」時，投票照樣拿得到一張（每位成員一款，卡面用成員的照片或顏色）。
   不是商品：不會出現在 SHOP、後台專輯清單；只在卡冊裡（有拿到才出現） */
/* 公放卡是必放：每位成員的正面都傳了才算好（雲端有、或這支手機剛傳） */
function mcDone(gid,sh){ const a=mcAlb(gid); if(!a) return true; const M=S.get(ALBU,{})||{}; return a.ex.filter(e=>e.show&&(!sh||e.show===sh)).every(e=>e.pool.every(p=>{ const k=`ph|mc_${gid}|${p.id}|f`; return !!(M[k]||PCI[k]); })); }
/* 12/15 聖誕限定小卡：每位成員一款，藝人自己上傳（專輯・小卡 → 聖誕限定）；只有聖誕活動期間（到 12/26）抽得到，錯過就沒有；抽到的卡永遠留著 */
const XM_CARD_END=+new Date(2027,2,1);   /* 12/18 她：聖誕限定改叫「2026 冬季限定」（WINTER SEASON），開到 2/28；只改顯示名稱，卡的編號（xm_、xm26）不動，大家抽到的卡不會亂 */
const XM_XMAS_END=+new Date(2026,11,27);   /* 藝人加註「聖誕」的那幾張只到 12/26 */
const xmCardOn=()=>Date.now()<XM_CARD_END;
/* 12/15 張數由藝人自己決定：每位成員預設 1 張，可以按「＋ 再加一張」；共用 daisuki_xm_cards = {gid:[{id,mid}]} */
const XMC="daisuki_xm_cards";
const xmPool=gid=>{ const L=(S.get(XMC,{})||{})[gid]; if(Array.isArray(L)) return L; const ms=(grpMembers(gid)||[]).filter(m=>MEMBERS[m]); return (ms.length?ms:[""]).map(m=>({id:(m||"g")+"_xm26",mid:m})); };
function xmAlb(gid){ const g=groupOf(gid); if(!g) return null;
  return {id:"xm_"+gid,gid,title:"2026 WINTER SEASON",ord:"冬季限定",sys:1,ts:0,vers:[],ex:[{id:"xm26",rule:"xm",name:"冬季限定小卡",w:5.5,h:8.5,pool:xmPool(gid)}]}; }
function xmPoolEdit(gid,fn){ const run=v=>{ const o={...(v||{})}; const L=(Array.isArray(o[gid])?o[gid]:xmPool(gid)).map(x=>({...x})); const r=fn(L); if(r===false) return false; o[gid]=L; return {v:o,out:1}; };
  return (typeof mkEdit==="function"?mkEdit(XMC,run):Promise.resolve((()=>{ const r=run(S.get(XMC,{})); if(r) S.set(XMC,r.v); return r; })())); }
function mcAlb(gid){ const g=groupOf(gid); if(!g) return null; const ms=(grpMembers(gid)||[]).filter(m=>MEMBERS[m]), M=ms.length?ms:[""];
  /* 11/18 每個打歌節目各一款（藝人每個節目都要傳）；舊的「公放卡」（id mc）留給之前已經發出去的卡 */
  return {id:"mc_"+gid,gid,title:"公放卡",ord:"打歌節目",sys:1,ts:0,vers:[],ex:[{id:"mc",rule:"mc",name:"公放卡",old:1,w:5.5,h:8.5,pool:M.map(m=>({id:m||"g",mid:m}))},
    ...SHOWS.map(sh=>({id:"mc_"+sh.id,rule:"mc",show:sh.id,name:sh.name+" 公放卡",w:5.5,h:8.5,pool:M.map(m=>({id:(m||"g")+"_"+sh.id,mid:m,base:m||"g"}))}))]}; }
/* 卡面：這個節目沒傳就先用舊的那張（藝人補傳後自動換） */
const pcImg=(a,p,sd)=>PCI[`ph|${a.id}|${p.id}|${sd}`]||(p.base?PCI[`ph|${a.id}|${p.base}|${sd}`]:"")||(sd==="b"&&typeof bdBack==="function"?String(a.id).startsWith("bd_")?bdBack(a,p):String(a.id).startsWith("lk_")?lkBack(a,p):"":"")||"";   /* 生日限定小卡、LUCKY CARD 沒有上傳背面：自動畫一張 */
/* 11/17 卡冊預覽用的假資料（只有 HUSSEY 打開「預覽全部卡片」時才有）：每個團一張示範專輯，卡面、卡背、封面都是當場用畫布畫的，不存、不上傳 */
const cbDemo=()=>!!ui.cbPrev&&admSee();
let CB_DEMO=null;
function cbDemoAlbs(){ if(CB_DEMO) return CB_DEMO; const out=[];
  GROUPS.slice(0,3).forEach((g,gi)=>{ const ms=(grpMembers(g.id)||[]).filter(m=>MEMBERS[m]).slice(0,5), who=ms.length?ms:[""], aid="demo_"+g.id, pool=[], pob=[];
    who.forEach((m,mi)=>{ for(let k=0;k<3;k++){ const pid=`p${mi}_${k}`; pool.push({id:pid,mid:m,sp:k===2?1:0}); cbDemoArt(aid,pid,m?artName(m,"feed"):g.name,MEMBERS[m]?MEMBERS[m].g:g.g,k,g.name); } pob.push({id:`b${mi}`,mid:m}); cbDemoArt(aid,`b${mi}`,m?artName(m,"feed"):g.name,MEMBERS[m]?MEMBERS[m].g:g.g,3,g.name); });
    out.push({id:aid,gid:g.id,title:"示範專輯",ord:"Preview",ts:Date.now()-gi,demo:1,vers:[{id:"v1",name:"Photobook Ver.",shape:"book",w:19,h:25,t:2.2,pts:0,preEnd:0,inc:[{id:"i1",k:"pc",name:"隨機小卡",w:5.5,h:8.5,n:1,pool}]}],ex:[{id:"x1",rule:"pob",name:"預購特典",w:5.5,h:8.5,pool:pob}]});
    cbDemoCover(aid,g.name,g.g); });
  return CB_DEMO=out; }
function cbDemoArt(aid,pid,name,gi,kind,gname){ const C=GRADS[(gi||0)%GRADS.length], W=440, H=680;
  const draw=back=>{ const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"), gr=x.createLinearGradient(0,0,W,H); gr.addColorStop(0,back?"#2A1B4A":C[0]); gr.addColorStop(1,back?"#5B3FA0":C[1]); x.fillStyle=gr; x.fillRect(0,0,W,H);
    if(back){ x.fillStyle="rgba(255,255,255,.08)"; for(let yy=40;yy<H;yy+=70) for(let xx=(yy/70%2)*45;xx<W;xx+=90){ x.font="600 18px sans-serif"; x.fillText("HAECHU",xx,yy); } x.fillStyle="#fff"; x.font="700 34px sans-serif"; x.textAlign="center"; x.fillText(gname,W/2,H/2-6); x.font="500 20px sans-serif"; x.fillStyle="rgba(255,255,255,.75)"; x.fillText(name,W/2,H/2+30); return c.toDataURL("image/jpeg",.85); }
    for(let i=0;i<14;i++){ x.fillStyle=`rgba(255,255,255,${.05+.1*((i*37)%7)/7})`; x.beginPath(); x.arc((i*97)%W,(i*151)%H,18+(i*13)%46,0,7); x.fill(); }
    const cx=W/2, cy=H*.42+(kind===1?20:0);   /* 剪影：頭＋肩，三種姿勢稍微不一樣 */
    x.fillStyle="rgba(255,255,255,.32)"; x.beginPath(); x.arc(cx+(kind-1)*18,cy-70,70,0,7); x.fill(); x.beginPath(); x.ellipse(cx,cy+130,150,120,0,Math.PI,0); x.fill();
    const sh=x.createLinearGradient(0,H*.6,0,H); sh.addColorStop(0,"rgba(0,0,0,0)"); sh.addColorStop(1,"rgba(0,0,0,.35)"); x.fillStyle=sh; x.fillRect(0,H*.6,W,H*.4);
    x.fillStyle="#fff"; x.textAlign="left"; x.font="800 44px sans-serif"; x.fillText(name,28,H-64); x.font="500 18px sans-serif"; x.fillStyle="rgba(255,255,255,.8)"; x.fillText(["DAILY","STAGE","SHINE","POB"][kind]+" · 示範卡",30,H-34);
    x.font="600 16px sans-serif"; x.fillText("HAECHU",28,40); return c.toDataURL("image/jpeg",.85); };
  PCI[`ph|${aid}|${pid}|f`]=draw(false); PCI[`ph|${aid}|${pid}|b`]=draw(true); }
function cbDemoCover(aid,gname,gi){ const C=GRADS[(gi||0)%GRADS.length], c=document.createElement("canvas"); c.width=760; c.height=1000; const x=c.getContext("2d"), gr=x.createLinearGradient(0,0,760,1000); gr.addColorStop(0,C[0]); gr.addColorStop(1,C[1]); x.fillStyle=gr; x.fillRect(0,0,760,1000);
  x.fillStyle="rgba(255,255,255,.9)"; x.font="800 96px sans-serif"; x.textAlign="center"; x.fillText(gname,380,520); x.font="500 34px sans-serif"; x.fillText("The Preview Album",380,580); PCI[`vc|${aid}|v1`]=c.toDataURL("image/jpeg",.85); }
const saveAlbum=a=>{ const L=S.get(K.albums2,[]), i=L.findIndex(x=>x.id===a.id); if(i>=0) L[i]=a; else L.push(a); S.set(K.albums2,L); };
/* 12/1 出道／回歸申請 → 專輯：發行型態是「數位單曲」→ 只開平台版（沒有 CD、只有小卡），其他照一般寫真書；申請表放的封面、小卡直接帶進來；跟著發行上架（OUT NOW 前粉絲看不到） */
const PC_MAX=4;
function albFromSrc(gid,src,id){ const now=Date.now(), dg=!!src&&src.rtype==="數位單曲", pf=SHAPES.find(x=>x.k==="platform");
  const v=dg?{id:uid("v"),name:"Platform Ver.",shape:"platform",w:pf.w,h:pf.h,t:pf.t,pts:1000,preEnd:0,inc:[{id:uid("i"),k:"pc",name:"隨機小卡",w:5.5,h:8.5,n:2,pool:[]}]}:{id:uid("v"),name:"A Ver.",shape:"book",w:19,h:25,t:2.2,pts:1500,preEnd:0,inc:[{id:uid("i"),k:"pc",name:"隨機小卡",w:5.5,h:8.5,n:1,pool:[]}]};
  /* 12/8 表格裡的「專輯版本」：每個版本自己取名、自己的封面；沒取名的照 A、B、C 排，只有一個版本時 SHOP 不寫版本名 */
  const AV=((src&&src.pr&&src.pr.av)||[]).filter((x,i)=>i===0||String(x.n||"").trim()||x.cov), VS=(AV.length?AV:[{}]).map((x,i)=>{ const n=String(x.n||"").trim(); const o=i?JSON.parse(JSON.stringify(v)):v; return Object.assign(o,{id:i?uid("v"):v.id,name:n||(dg?"Platform Ver.":`${String.fromCharCode(65+i)} Ver.`),...(n?{}:{auto:1}),...(x.cov?{_cov:x.cov}:{})}); });
  const a={id:id||uid("ab"),gid,title:src?(((src.pr||{}).album)||src.title||"新專輯"):"新專輯",ord:src&&src.rtype?(dg?"Digital Single":src.rtype):"The 1st Mini Album",ts:now,vers:VS,ex:[],...(src?{rel:src.id}:{})};
  try{ const pr=(src&&src.pr)||{}, M={...(S.get(ALBU,{})||{})}, put=(k,u)=>{ if(!u||/^blob:/.test(u)) return; M[k]=u; PCI[k]=u; };
    put(`vc|${a.id}|${v.id}`,pr.cov); a.vers.forEach(x=>{ if(x._cov){ put(`vc|${a.id}|${x.id}`,x._cov); } delete x._cov; });
    const pcs=pr.pc||{}, ms=groupArtists(gid), me=(session()||{}).member, nm=s=>String(s||"").trim().toLowerCase(), meMid=src&&src.k==="db"?((getDebut().find(d=>d.id===src.id)||{}).mid):null;
    Object.keys(pcs).forEach(k0=>{ const u=pcs[k0], k=k0.split("#")[0]; if(!u||/^blob:/.test(u)) return; let mid=MEMBERS[k]?k:k==="me"?(meMid&&ms.includes(meMid)?meMid:ms.includes(me)?me:ms[0]||null):null;
      if(!mid&&/^m\d+$/.test(k)){ const lab=(((src.mems||[])[+k.slice(1)])||{}).name; mid=ms.find(x=>nm(stageNm(x))===nm(lab)||nm((MEMBERS[x]||{}).name)===nm(lab))||null; }
      const pid=uid("p"); v.inc[0].pool.push({id:pid,mid,sp:false}); put(`ph|${a.id}|${pid}|f`,u); put(`ph|${a.id}|${pid}|b`,(pr.pcbs||{})[k0]||pr.pcb); });
    S.set(ALBU,M); }catch(e){}
  a.vers.slice(1).forEach(x=>{ x.inc=v.inc.map(it=>({...it,id:uid("i"),pool:(it.pool||[]).map(q=>({...q}))})); });   /* 每個版本放同一批小卡 */
  return a; }
/* 管理員端每分鐘：核准的出道／回歸還沒有專輯 → 自動建好（同一筆申請只會有一張，id 固定） */
/* 12/2 申請表上傳的公放卡：放進這個團五個打歌節目的公放卡（那一格已經有卡就不蓋） */
function mcFromSrc(s){ const pr=s.pr||{}, F=pr.mcf||{}, B=pr.mcb||{}; if(!s.gid||!Object.keys(F).length) return 0; const ms=groupArtists(s.gid)||[], nm=x=>String(x||"").trim().toLowerCase(), D=s.k==="db"?(getDebut().find(d=>d.id===s.id)||{}):{};
  const M={...(S.get(ALBU,{})||{})}; let n=0; const put=(k,u)=>{ if(!u||/^blob:/.test(u)||M[k]) return; M[k]=u; PCI[k]=u; n++; };
  Object.keys(F).forEach(kf=>{ const [k,sh]=kf.split("|"); let mid=MEMBERS[k]?k:k==="me"?(D.mid&&ms.includes(D.mid)?D.mid:ms.length===1?ms[0]:null):null;
    if(!mid&&/^m\d+$/.test(k)){ const lab=(((D.mems||[])[+k.slice(1)])||{}).name; mid=ms.find(x=>nm(stageNm(x))===nm(lab)||nm((MEMBERS[x]||{}).name)===nm(lab))||null; } if(!mid) return;
    (sh?[mid+"_"+sh]:[mid,...SHOWS.map(x=>mid+"_"+x.id)]).forEach(pid=>{ put(`ph|mc_${s.gid}|${pid}|f`,F[kf]); put(`ph|mc_${s.gid}|${pid}|b`,B[kf]); }); });
  if(n) S.set(ALBU,M); return n; }
/* 12/5 專輯降價：寫真書版 9,000→4,500、平台版 3,000→1,500（已經上架的一起改，只改還是舊預設價的） */
function albPriceFix(){ return; /* 12/15 停用：這個一次性修正的「做過了」記號只存在這支手機，換手機／清快取／更新後會再跑一次，把已經用掉的東西又改回去。修正早就跑完了，不再執行 */ try{ if(!isAdminAcct()||localStorage.getItem("hc_albp1208")) return; if(typeof HB_ON!=="undefined"&&HB_ON&&HB.ver[K.albums2]==null) return;   /* 12/8 修：以前雲端還沒載完就跑、記號先存了，價格一直沒改到 */ const L=S.get(K.albums2,[]); let ch=0; L.forEach(a=>(a.vers||[]).forEach(v=>{ if(v.pts===9000&&v.shape!=="platform"){ v.pts=4500; ch=1; } else if(v.pts===3000&&v.shape==="platform"){ v.pts=1500; ch=1; } })); if(ch) S.set(K.albums2,L); localStorage.setItem("hc_albp1208","1"); }catch(e){} }
function albAuto(){ albPriceFix(); try{ if(isAdminAcct()&&typeof promoSrcs==="function") promoSrcs().forEach(s=>{ try{ mcFromSrc(s); }catch(e){} }); }catch(e){} try{ if(!isAdminAcct()||typeof promoSrcs!=="function") return; const now=Date.now(), L=S.get(K.albums2,[]), used=new Set(L.map(x=>x.rel).filter(Boolean)), nm=t=>String(t||"").trim().toLowerCase(); let n=0;
  promoSrcs().forEach(s=>{ if(!s.gid||!groupOf(s.gid)||s.auto||!s.title||s.day<now-3*864e5||used.has(s.id)) return; const id="ab_"+String(s.id).replace(/[^\w]/g,""); if(L.some(x=>x.id===id||(x.gid===s.gid&&nm(x.title)===nm(((s.pr||{}).album)||s.title)))) return;
    saveAlbum(albFromSrc(s.gid,s,id)); used.add(s.id); n++; });
  if(n) render(); }catch(e){} }
setInterval(albAuto,60e3); setTimeout(albAuto,12e3);
const verOf=(a,vid)=>(a.vers||[]).find(v=>v.id===vid);
const itemOf=(a,iid)=>{ for(const v of a.vers||[]){ const it=v.inc.find(x=>x.id===iid); if(it) return {it,v}; } const e=(a.ex||[]).find(x=>x.id===iid); return e?{it:e,v:null}:null; };
const photoOf=(it,pid)=>(it.pool||[]).find(p=>p.id===pid);
const vPre=v=>Date.now()<(v.preEnd||0);

/* 抽：珠光照片比較難抽到（權重 1/4）；照片夠多時一張專輯裡不重複 */
/* 12/14 沒上傳正面的卡不放進可抽池（以前會抽到空白卡） */
const drawOk=(it,a)=>(it.pool||[]).filter(p=>!a||pcImg(a,p,"f"));
function drawFrom(it,n,a){ const P=[...drawOk(it,a)], out=[]; for(let k=0;k<n&&P.length;k++){ const tot=P.reduce((s,p)=>s+(p.sp?.25:1),0); let r=Math.random()*tot, i=0; for(;i<P.length;i++){ r-=P[i].sp?.25:1; if(r<=0) break; } i=Math.min(i,P.length-1); out.push(P[i]); if(P.length>1) P.splice(i,1); } return out; }
function giveItem(ids){ const own=getCards(), meta=cardMeta(), fresh=[]; ids.forEach((c,i)=>{ if(!own[c]){ fresh.push(i); meta[c]={ts:Date.now(),no:1+(Math.random()*9999|0)}; } own[c]=(own[c]||0)+1; }); S.set(K.cards,own); S.set(K.cardMeta,meta); setTimeout(serialSync,300); return fresh; }
function buyAlbumV(aid,vid,qty,sid){ const a=albumOf(aid), v=a&&verOf(a,vid); if(!v) return {err:"找不到這個版本"}; if((v.inc||[]).some(it=>(it.pool||[]).length&&!drawOk(it,a).length)) return {err:"這個版本的小卡還沒上傳正面，暫時不能買"}; qty=Math.max(1,Math.min(20,qty|0)); const cost=v.pts*qty; if(points()<cost) return {err:`積分不夠，${qty} 張要 ${fmt(cost)} 積分`};
  if(!storeOf(sid)) sid=(getStores()[0]||{}).id;
  const g=groupOf(a.gid), stn=storeOf(sid)?storeOf(sid).name:""; S.set(K.points,points()-cost); recordSale("album",{gid:a.gid,pts:cost,label:`${g.name}《${a.title}》${v.name} ×${qty}${stn?"（"+stn+"）":""}`});
  const cnt=S.get(K.albBuy,{}), opens=[], ldG=S.get(K.ldGiven,{}), exs=storeEx(a,sid), pob=exs.filter(e=>e.rule==="pob"), ld=exs.filter(e=>e.rule==="ld");
  for(let q=0;q<qty;q++){ const got=[], extra=[]; let ldTry=false, ldWin=false; v.inc.forEach(it=>drawFrom(it,it.n||1,a).forEach(p=>got.push(`it|${aid}|${it.id}|${p.id}`)));
    // 專輯外：店家附送（預購特典），或抽中 Lucky Draw（代替預購特典）
    if(vPre(v)&&q===0){ ld.forEach(e=>{ if((e.cap||0)-(ldG[e.id]||0)<=0||ldWin) return; ldTry=true; if(Math.random()*100<(e.odds||10)){ const p=drawFrom(e,1,a)[0]; if(p){ ldWin=true; ldG[e.id]=(ldG[e.id]||0)+1; extra.push(`it|${aid}|${e.id}|${p.id}`); } } });
      if(!ldWin) pob.forEach(e=>{ if(e.cap&&(e.cap-(ldG[e.id]||0))<=0) return; drawFrom(e,1,a).forEach(p=>{ extra.push(`it|${aid}|${e.id}|${p.id}`); if(e.cap) ldG[e.id]=(ldG[e.id]||0)+1; }); }); }
    cnt[aid]=(cnt[aid]||0)+1; opens.push({got,extra,fresh:giveItem(got),xfresh:giveItem(extra),n:cnt[aid],ldTry,ldWin}); }
  S.set(K.albBuy,cnt); S.set(K.ldGiven,ldG); try{ if(ui.fsBuyMid!==undefined) ui.fsLastMid=ui.fsBuyMid; fsAlbEntry(a.gid,qty,ui.fsBuyMid===undefined?ui.fsLastMid:ui.fsBuyMid,cost); }catch(e){} const o=S.get(K.owned,{}); o[a.gid]={...(o[a.gid]||{}),album:Date.now()}; S.set(K.owned,o);
  const log=S.get(K.gachaLog,[]); opens.forEach(x=>log.unshift({ts:Date.now(),aid,vid,sid,cards:x.got,extra:x.extra})); S.set(K.gachaLog,log.slice(0,50));
  logSelf("core",null,`你在${stn||"SHOP"}買了 ${g.name}《${a.title}》${vNm(a,v)} ${qty} 張`);
  return {aid,vid,sid,opens}; }
/* 打歌節目卡：在某個節目幫某團的歌投票，那週那個節目拿 1 張 */
function giveMcCard(gid,showId,k0){ const wk=curWeek(), key=k0||`${wk}|${showId}|${gid}`, got=S.get(K.mcGot,{}); if(got[key]) return null;
  const a=mcAlb(gid); if(!a) return null; const e=a.ex.find(x=>x.show===showId)||a.ex.find(x=>x.show), p=drawFrom(e,1,a)[0]; if(!p) return null;
  got[key]=Date.now(); S.set(K.mcGot,got); const cid=`it|${a.id}|${e.id}|${p.id}`; giveItem([cid]); return cid; }
function giveFsCard(gid,mid){ const a=getAlbums().find(x=>x.gid===gid&&(x.ex||[]).some(e=>e.rule==="fs")); if(!a) return; const e=a.ex.find(x=>x.rule==="fs"); const ps=e.pool.filter(p=>p.mid===mid); const p=(ps.length?ps:e.pool)[0]; if(p) giveItem([`it|${a.id}|${e.id}|${p.id}`]); }
/* 公放卡：舊款（之前發的）、專輯裡的舊公放卡欄位，有拿到才顯示／才算 */
const mcShowIt=(a,it,own)=>it.rule!=="mc"||String(a.id).startsWith("mc_")&&!it.old||(it.pool||[]).some(p=>own[`it|${a.id}|${it.id}|${p.id}`]);
const myCardN=()=>{ const own=getCards()||{}; return Object.keys(own).filter(k=>own[k]&&k.startsWith("it|")).length; };   /* 12/9 我有幾張卡（含公放卡、簽售卡），不寫 N/N */
const alCount=()=>{ const f=followed(), own=getCards(); let have=0, total=0; [...getAlbums().filter(a=>f.includes(a.gid)),...GROUPS.map(g=>Object.keys(own).some(c=>c.startsWith(`it|mc_${g.id}|`))?mcAlb(g.id):null).filter(Boolean)].forEach(a=>[...a.vers.flatMap(v=>v.inc),...(a.ex||[]).filter(it=>mcShowIt(a,it,own))].forEach(it=>(it.pool||[]).forEach(p=>{ total++; if(own[`it|${a.id}|${it.id}|${p.id}`]) have++; }))); return {have,total}; };
const parseIt=cid=>{ const [,aid,iid,pid]=String(cid).split("|"), a=albumOf(aid); if(!a) return null; const r=itemOf(a,iid); if(!r) return null; const p=photoOf(r.it,pid); return p?{a,it:r.it,v:r.v,p}:null; };
/* 一樣東西的正面／背面（沒上傳照片時用成員的顏色做示意） */
function itemFace(cid,{big=false}={}){ const o=parseIt(cid); if(!o) return ""; const {a,it,p}=o, g=groupOf(a.gid)||{g:0,name:""}, m=MEMBERS[p.mid], C=GRADS[(m?m.g:g.g)%GRADS.length], img=pcImg(a,p,"f");   /* 1/2 修：藝人被刪掉的舊卡沒有團了，不能讓整頁壞掉 */
  return `<div class="itf ${p.sp?"sp":""} ${big?"big":""} k-${it.k}" style="--c1:${C[0]};--c2:${C[1]}">${img?`<img src="${img}" alt="">`:`<div class="itf-ph"><i>${esc(m?ini(m.name):ini(g.name))}</i><b>${esc(m?m.name:g.name)}</b><small>${esc(it.name)}</small></div>`}<span class="apc-gl"></span>${fxSpan(p)}${a.fm?`<i class="fm-badge">FAN MADE</i>`:""}</div>`; }
/* 11/18 貴卡：藝人決定專輯小卡哪幾張是貴卡（比較難抽到）、要不要特效；特典卡（店家）由管理員決定。特效：珠光（pearl）／流光（holo）／無 */
const fxOf=p=>p&&p.sp?(p.fx||"pearl"):"";
const fxSpan=p=>{ const f=fxOf(p); return f==="pearl"?'<span class="apc-rim"></span>':f==="holo"?'<span class="apc-holo"></span>':""; };
const FX_N={pearl:"珠光",holo:"流光",none:"無特效"};
function itemBack(cid){ const o=parseIt(cid); if(!o) return ""; const {a,it,p}=o, g=groupOf(a.gid)||{g:0,name:""}, img=pcImg(a,p,"b")||PCI[`ib|${a.id}|${it.id}`];
  return img?`<div class="itb img ${p.sp?"sp":""}"><img src="${img}" alt="">${fxSpan(p)}</div>`:`<div class="itb ${p.sp?"sp":""}" style="background:${grad(g.g)}"><b>${esc(g.name)}</b><small>${esc(a.title)}</small>${fxSpan(p)}</div>`; }
const itemDims=(it,scale)=>`width:${(it.w*scale).toFixed(1)}px;height:${(it.h*scale).toFixed(1)}px;--rad:${Math.max(3,.35*scale).toFixed(1)}px`;
function item3d(cid,maxPx){ const o=parseIt(cid); if(!o) return ""; const sc=Math.min(maxPx/o.it.w,maxPx*1.45/o.it.h); return `<div class="s3-obj s3-it" style="${itemDims(o.it,sc)}"><div class="s3-f">${itemFace(cid,{big:true})}</div><div class="s3-b">${itemBack(cid)}</div><div class="s3-edge"></div></div>`; }
const itemName=cid=>{ const o=parseIt(cid); if(!o) return ""; const m=MEMBERS[o.p.mid]; return `${m?m.name+"・":""}${exName(o.it)}${o.p.sp?" ✦":""}`; };
/* 專輯盒：照長寬高（公分）做成立體盒；封面、封底用管理員的圖 */
function albumBox(a,v,{id="",maxPx=200}={}){ const g=groupOf(a.gid), C=GRADS[g.g%GRADS.length], sc=maxPx/Math.max(v.w,v.h), W=v.w*sc, H=v.h*sc, Dp=Math.max(4,v.t*sc), cov=PCI[`vc|${a.id}|${v.id}`], bk=PCI[`vb|${a.id}|${v.id}`], sp=v.spine||C[0];
  const cover=cov?`<div class="ab-cov img"><img src="${cov}" alt=""></div>`:`<div class="ab-cov" style="background:linear-gradient(135deg,${C[0]},${C[1]})"><small>${esc(a.ord)}</small><b>${esc(g.name)}</b><em>${esc(a.title)}</em>${vNm(a,v)?`<span>${esc(v.name)}</span>`:""}</div>`;
  let trk=[], s0=null; try{ s0=a.rel&&typeof promoSrcs==="function"?promoSrcs().find(x=>x.id===a.rel):null; trk=String(((s0||{}).pr||{}).trk||"").split(/\n+/).map(t=>t.replace(/^\s*\d+[.)、．]?\s*/,"").trim()).filter(Boolean); if(!trk.length&&s0&&s0.title) trk=[s0.title]; }catch(e){}   /* 12/5 封底曲目用申請時填的曲目表（以前是假的） */
  const back=bk?`<img src="${bk}" alt="">`:`<div class="ab-bkc" style="background:linear-gradient(135deg,${C[1]},${C[0]})"><b>${esc(g.name)}</b><small>${esc(a.ord)}${vNm(a,v)?"・"+esc(v.name):""}</small><ol>${trk.map(t=>`<li>${s0&&typeof trkIsTitle==="function"&&trkIsTitle(t,s0)?"<em>TITLE</em> ":""}${esc(t)}</li>`).join("")}</ol><span class="ab-bar"></span></div>`;
  return `<div class="ab-box" ${id?`id="${id}"`:""} style="--w:${W.toFixed(1)}px;--h:${H.toFixed(1)}px;--d:${Dp.toFixed(1)}px;--c1:${C[0]};--c2:${C[1]};--sp:${sp}">
    <div class="ab-f ab-in"><div class="ab-tray"></div></div>
    <div class="ab-f ab-cover"><div class="ab-cf">${cover}<span class="ab-wrap"></span></div><div class="ab-cb"></div></div>
    <div class="ab-f ab-bk">${back}</div><div class="ab-f ab-r"></div><div class="ab-f ab-l"><b>${esc(g.name)}・${esc(a.title)}${vNm(a,v)?"・"+esc(v.name):""}</b></div><div class="ab-f ab-t"></div><div class="ab-f ab-b"></div></div>`; }
