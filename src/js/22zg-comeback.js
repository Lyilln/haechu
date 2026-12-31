/* HAECHU｜回歸行程和熱度邀約（12/31 她同意）
   ・一次回歸 = 發歌那週（宣傳週）＋接下來 4 個打歌週
   ・綜藝、廣告、雜誌不再是想到才發：這週熱度是平常的幾倍（ccHeat），到了就自動來邀約；每種一次回歸最多一個
   ・打到第 2 週還一個都沒有，就保底給一個；後台隨時可以直接給
   ・紀錄：CB_KEY = { "團|發歌那週": { gid, show:{ts,why,k,st,ep,by}, ad:{ts,why,id}, mag:{…} } }，管理員的手機負責發，不會重複 */
const CB_KEY="daisuki_comeback", CB_TH={show:1.5,ad:2,mag:3}, CB_N={show:"綜藝",ad:"廣告",mag:"雜誌"};
/* 12/31 她：品牌、雜誌都要用真的。挑韓國偶像真的在代言的牌子和真的會拍偶像封面的雜誌；不放酒類（有未成年的成員） */
const CB_AD=[["New Balance","球鞋廣告：下雨也要跑完的那一圈"],["PERIPERA","唇釉廣告：出門前照鏡子的最後一眼"],["COMPOSE COFFEE","咖啡廣告：練習到半夜，外帶一杯走回宿舍"],["Hapa Kristin","隱形眼鏡廣告：眼睛先說話"],["Matin Kim","服飾廣告：下班路上最想穿的那一件"],["Sprite","汽水廣告：夏天、頂樓、第一口"],["AMUSE","腮紅廣告：剛跑完步的臉"],["POCARI SWEAT","運動飲料廣告：跳到最後一遍"],["Gentle Monster","眼鏡廣告：不笑也很有戲"],["Dr.Althea","保養品廣告：卸完妝的樣子"],["MLB","帽子廣告：素顏出門的那天"],["MEGA MGC COFFEE","咖啡廣告：一人一杯，誰的最大杯"],["A TWOSOME PLACE","蛋糕廣告：只剩最後一塊"],["LANVIN","香水廣告：聞到這個味道會想起誰"],["Nike","運動服廣告：第一百次練習"],["CU","便利商店廣告：凌晨兩點的宵夜"],["rolarola","服飾廣告：放學後的約會"],["EIDER","羽絨外套廣告：等車的十分鐘"],["elite","校服廣告：開學第一天"],["Dyson","吹風機廣告：上台前五分鐘"]];
const CB_MAG=[["DAZED KOREA","一個人的房間",["回歸前一晚你在做什麼？","這張專輯裡你最捨不得哪一段？","團員不知道的你是什麼樣子？"]],["W KOREA","深夜的首爾",["半夜睡不著會去哪裡？","最近哭是因為什麼？","五年後想在哪裡醒來？"]],["ELLE KOREA","學生時代",["以前上課都在想什麼？","當練習生最想放棄的是哪一天？","想對那時候的自己說什麼？"]],["VOGUE KOREA","歌詞裡的人",["這首歌是唱給誰聽的？","哪一句最像你自己？","如果可以重錄一句，會是哪句？"]],["Harper's BAZAAR KOREA","後台",["上台前最後一件事是什麼？","誰最會照顧大家？舉一個例子。","最近收到最喜歡的一封信寫了什麼？"]],["COSMOPOLITAN KOREA","放假的一天",["突然多一天假，你會怎麼過？","手機裡最後一張照片是什麼？","最近花錢買了什麼不後悔？"]],["marie claire KOREA","第一次",["第一次站上舞台，記得什麼？","第一筆收入拿去做什麼？","還有什麼第一次想試？"]],["Singles","現在的我",["最近學會拒絕什麼？","現在的你，最喜歡自己哪一點？","一個人的時候都聽誰的歌？"]]];
/* 今天稍早那版編的名字：已經發出去的換成同一種商品的真牌子，其他都不動（管理員的手機改，到 1/14） */
const CB_OLD={"MILKDAY":"서울우유 SEOUL MILK","LUMÉA":"PERIPERA","RUNDER":"New Balance","모카하루 MOCHA HARU":"COMPOSE COFFEE","CLEARLY":"Dr.Althea","ONDO":"EIDER","PING! SODA":"Sprite","NUIT 27":"LANVIN","ELSEWHERE":"DAZED KOREA","MOOD SEOUL":"W KOREA","PAPER BOY":"ELLE KOREA","VERSE":"VOGUE KOREA","GLOSSE KOREA":"Harper's BAZAAR KOREA"};
async function cbRename(){ try{ if(Date.now()>new Date(2027,0,14).getTime()||!isAdminAcct()||sbxOn()||(HB_ON&&(!HB.pulled||HB.ver[BZ_KEY]==null))) return; const hit=b=>b&&b.cb&&CB_OLD[b.name]; if(!(S.get(BZ_KEY,[])||[]).some(hit)) return; await mkEdit(BZ_KEY,v=>{ if(!Array.isArray(v)||!v.some(hit)) return false; return {v:v.map(b=>hit(b)?Object.assign({},b,{name:CB_OLD[b.name]}):b)}; }); }catch(e){} }
setTimeout(cbRename,30e3);
const CB_SHOWS=["shout","rm","earth"];
const cbAll=()=>S.get(CB_KEY,{})||{};
const cbMids=gid=>Object.keys(MEMBERS).filter(m=>MEMBERS[m].group===gid&&!MEMBERS[m].official&&!MEMBERS[m].npc);
/* 這團現在的回歸（沒有就 null）；同一週發兩首也只算一次回歸，拿最後公開的那首當主打 */
function cbNow(gid){ const n=Date.now(), L=getMShow().songs.filter(s=>s.gid===gid&&songRel(s)).filter(s=>{ const p=songPhase(s); return p==="promo"||p==="act"; }).sort((a,b)=>songRel(b)-songRel(a)), s=L[0]; if(!s) return null; const r=songRel(s), pe=songPromoEnd(r);
  return {id:gid+"|"+weekKey(r),gid,s,rel:r,pe,end:songEndTs(r),wk:n<pe?0:Math.min(MSA.WEEKS,Math.floor((n-pe)/6048e5)+1)}; }
const cbRec=cb=>cbAll()[cb.id]||{};
/* 後台自己給過的也算這次回歸的邀約 */
function cbGot(cb){ const r=cbRec(cb), M=new Set(cbMids(cb.gid)), o={}, hit=x=>x.ts>=cb.rel-864e5&&x.ts<=cb.end&&(x.mids||[]).some(m=>M.has(m))&&!String(x.id).startsWith("demo_");
  o.show=r.show||null; o.ad=r.ad||null; o.mag=r.mag||null;
  if(!o.show){ const e=vsAll().find(hit); if(e) o.show={ts:e.ts,why:"adm",st:"ok",ep:e.id}; }
  for(const k of ["ad","mag"]) if(!o[k]){ const b=bzAll().find(x=>x.type===k&&hit(x)); if(b) o[k]={ts:b.ts,why:"adm",id:b.id}; } return o; }
function cbPush(gid,text,p){ cbMids(gid).forEach(mid=>{ try{ const k=Object.keys(ACCOUNTS).find(e=>(ACCOUNTS[e]||{}).member===mid); if(k&&k!==myEmail()) feedPush({kind:"system",text,ptitle:"新的邀約",path:"#/artist?tab=foc&p="+p},"us:"+String(k).toLowerCase()); }catch(e){} }); }
const cbPick=(L,cb,used)=>{ const h=strHash(cb.id+"|"+L.length); for(let i=0;i<L.length;i++){ const x=L[(h+i)%L.length]; if(!used.has(x[0]||x)) return x; } return L[h%L.length]; };
/* 發一個邀約。先在共用紀錄佔位，佔到的那支手機才發 */
async function cbGive(cb,k,why){ const mids=cbMids(cb.gid); if(!mids.length) return false; const n=Date.now(), id="bz"+n.toString(36)+strHash(cb.id+k).toString(36).slice(0,3), kind=cbPick(CB_SHOWS,cb,new Set());
  const ok=await mkEdit(CB_KEY,v=>{ v=Object.assign({},v||{}); const r=Object.assign({},v[cb.id]||{gid:cb.gid,ts:n}); if(r[k]) return false; r[k]=k==="show"?{ts:n,why,k:kind,st:"wait"}:{ts:n,why,id}; v[cb.id]=r; const ks=Object.keys(v); if(ks.length>120) ks.sort((a,b)=>(v[a].ts||0)-(v[b].ts||0)).slice(0,ks.length-120).forEach(x=>delete v[x]); return {v}; }); if(!ok) return false;
  if(k!=="show"){ const used=new Set(bzAll().slice(0,12).map(b=>b.name)), x=cbPick(k==="ad"?CB_AD:CB_MAG,cb,used), base={id,type:k,name:x[0],issue:"",concept:x[1],qs:[],mids,reward:500,price:300,ts:n,end:n+5*864e5,st:"on",ans:{},likes:{},buys:{},cb:cb.id}; if(k==="mag"){ const d=new Date(n); base.issue=`${d.getFullYear()}.${pad(d.getMonth()+1)}`; base.qs=x[2].slice(); } bzPut(base); }
  cbPush(cb.gid,k==="show"?`《${VSHOW[kind].name}》想找你們上節目`:k==="ad"?"有品牌想找你們拍廣告":"有雜誌想找你們拍封面",k==="show"?"show":"biz"); return true; }
/* 管理員的手機每 10 分鐘看一次 */
let cbBusy=0;
async function cbTick(){ if(cbBusy) return; try{ if(!isAdminAcct()||sbxOn()||(HB_ON&&(!HB.pulled||HB.ver[K.mshow]==null))) return; cbBusy=1;
    for(const g of GROUPS.filter(g=>!g.npc&&!isNpcG(g.id))){ const cb=cbNow(g.id); if(!cb||!cbMids(g.id).length) continue; const got=cbGot(cb), x=ccHeat(g.id).x; let any=!!(got.show||got.ad||got.mag);
      if(x!=null) for(const k of ["show","ad","mag"]) if(!got[k]&&x>=CB_TH[k]&&await cbGive(cb,k,"heat")) any=true;
      if(!any&&cb.wk>=2) await cbGive(cb,cbMids(g.id).length>1?"show":"ad","base"); }
  }catch(e){ console.warn("cb",e); } finally{ cbBusy=0; } }
setTimeout(cbTick,35e3); setInterval(()=>{ if(!document.hidden) cbTick(); },6e5);

/* ---------- 綜藝邀約：藝人接 ---------- */
function cbInv(gid){ const cb=cbNow(gid), r=cb&&cbRec(cb).show; return r&&r.st==="wait"&&r.k&&Date.now()<cb.end?{cb,r}:null; }
const cbTodo=mid=>{ const m=MEMBERS[mid]; return !!(m&&cbInv(m.group)); };
function cbInvHtml(mid){ const v=MEMBERS[mid]&&cbInv(MEMBERS[mid].group); if(!v) return ""; const S0=VSHOW[v.r.k]; return `<div class="vsh-s" style="background-image:url(co/vs/${v.r.k}.webp?v=1228)"><div class="vsh-in"><span class="vsh-lv">● 找你們上節目</span><h1>${esc(S0.name)}</h1><p>${esc(S0.tip)}</p><button class="vsh-go" data-a="cbYes">接下，選誰上節目</button><button class="cbi-no" data-a="cbNo">這次先不要</button></div></div>`; }
function cbCast(){ const mid=(session()||{}).member, gid=(MEMBERS[mid]||{}).group, v=cbInv(gid); if(!v) return; const own=cbMids(gid), L=ui.cbC||(ui.cbC=own.slice(0,8)), oth=own.length>1?[]:Object.keys(MEMBERS).filter(m=>!MEMBERS[m].official&&!MEMBERS[m].npc&&MEMBERS[m].group!==gid&&groupOf(MEMBERS[m].group));
  layer.innerHTML=`<div class="t-modal-w btsh" data-a="tCloseLayer"><div class="t-modal at-m cbc" role="dialog" aria-label="誰上節目" data-a="noop"><header class="at-h"><button data-a="tCloseLayer">取消</button><b>誰上節目</b><button class="ok" data-a="cbGo">開錄</button></header><p>${oth.length?"至少找 1 個人一起上":"至少 2 位，最多 8 位"}</p><div class="cbc-l">${[...own,...oth].map(m=>`<button class="${L.includes(m)?"on":""}" data-a="cbM" data-v="${m}"><span class="av" style="background:${grad(MEMBERS[m].g)}">${mAvIn(m)}</span><b>${esc(artName(m,"feed"))}</b><i></i></button>`).join("")}</div></div></div>`; }
function cbEp(kind,mids){ const n=Date.now(), id="vs"+n.toString(36), ep={id,show:kind,title:"EP",mids,ts:n,end:n+3*864e5,st:"on",a:{},bets:{},cm:[]}; if(kind==="shout") ep.rd=shNew(id,mids); if(kind==="rm") ep.rm2=rm2New(id,mids); if(kind==="earth"){ ep.ea=eaNew(id,mids); ep.ea.tm=eaTmOf(mids.length,ep.end-ep.ts); } return ep; }
async function cbAns(ok){ const mid=(session()||{}).member, v=cbInv((MEMBERS[mid]||{}).group); if(!v){ layer.innerHTML=""; lsRerender(); return; } const mids=(ui.cbC||[]).slice(0,8), ep=ok?cbEp(v.r.k,mids):null; let r=false;
  try{ r=await mkEdit(CB_KEY,o=>{ o=Object.assign({},o||{}); const c=o[v.cb.id]; if(!c||!c.show||c.show.st!=="wait") return false; o[v.cb.id]=Object.assign({},c,{show:Object.assign({},c.show,{st:ok?"ok":"no",by:mid},ep?{ep:ep.id}:{})}); return {v:o}; }); }catch(e){ toast("沒送出去，再試一次"); return; }
  if(r&&ep){ vsPut(ep); mids.filter(m=>m!==mid).forEach(m=>vsPushMid(ep,m,`${artName(mid,"feed")} 接了「${VSHOW[ep.show].name}」，你也在來賓名單裡`)); } ui.cbC=null; layer.innerHTML=""; if(!r) toast("團員已經回覆過了"); else if(ep) navTo("#/artist?tab=foc&p=show&id="+ep.id); lsRerender(); }

/* ---------- 藝人：回歸行程 ---------- */
const cbD=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}`; };
const cbWkN=w=>w?`打歌第 ${w} 週`:"宣傳週";
const cbSub=mid=>{ const cb=cbNow((MEMBERS[mid]||{}).group); return cb?cbWkN(cb.wk):"等下一首新歌"; };
function cbHeatHtml(gid,got){ const h=ccHeat(gid), x=h.x, MX=3.4, p=v=>Math.min(100,v/MX*100);
  return `<section class="cbh"><h3>這週熱度${x!=null?`<b>${x.toFixed(1)} 倍</b>`:""}</h3><div class="cbh-b"><i style="width:${x==null?0:p(x)}%"></i>${["show","ad","mag"].map(k=>`<span class="${got&&got[k]?"on":""}" style="left:${p(CB_TH[k])}%"><em></em>${CB_N[k]}</span>`).join("")}</div><p>${x==null?"還在記錄平常的熱度，滿兩週才比得出來。":"跟你們前四週的平均比。碰到線就會有邀約找上門。"}投票、買專輯、播 MV、按愛心、追蹤都算。</p></section>`; }
function viewComeback(mid){ const gid=MEMBERS[mid].group, cb=cbNow(gid); if(!cb) return focHead("回歸行程")+`<main class="page foc cb"><section class="cb-top"><small>沒有打歌中的歌</small><h2>下一次回歸</h2><p>新歌的 MV 公開那天開始算，宣傳一週、打歌四週。</p></section>${cbHeatHtml(gid,null)}</main>`;
  const got=cbGot(cb), n=Date.now(), wks=[0,1,2,3,4].map(i=>{ const a=i?cb.pe+(i-1)*6048e5:cb.rel; return `<li class="${i<cb.wk?"ok":i===cb.wk?"on":""}"><b>${i?i:"宣"}</b><span>${cbD(a)}</span></li>`; }).join("");
  const fs=fsAll().filter(e=>e.group===gid&&(e.startTs||e.ts||0)>=cb.rel&&(e.startTs||e.ts||0)<=cb.end), cc=getConcerts().filter(c=>c.gid===gid&&c.startTs>=cb.rel&&c.startTs<=cb.end), wins=SHOWS.reduce((a,x)=>{ const W=getMShow().wins||{}; for(const w in W) if(W[w]&&W[w][x.id]===cb.s.id) a++; return a; },0);
  const inv=k=>{ const g=got[k]; if(!g) return ["還沒有邀約",0]; if(k==="show") return g.st==="wait"?["等你們回覆",1]:g.st==="no"?["這次婉拒了",0]:[(vsGet(g.ep)||{}).st==="on"?"錄影中":"播出了",0]; const b=bzGet(g.id); if(!b) return ["已結束",0]; const s=bzSubs(b).length; return bzOpen(b)?[s?`${s} 位交件了`:"等你們回覆",bzArtTodo(mid)?1:0]:[s?"上架了":"沒有交件",0]; };
  const R=[["honor","打歌",cb.wk?(wins?`拿了 ${wins} 個一位`:"還沒拿到一位"):`${cbD(cb.pe)} 開始排名`,0],["sign","簽售",fs.length?`${fs.length} 場`:"還沒有場次",0],["show","綜藝",...inv("show")],["biz","廣告",...inv("ad")],["biz","雜誌",...inv("mag")],["concert","演唱會",cc.length?(cc.some(c=>!c.ended&&c.endTs>n)?`${cbD(cc.find(c=>!c.ended&&c.endTs>n).startTs)} 開演`:`開了 ${cc.length} 場`):"可以開一場",0]];
  return focHead("回歸行程")+`<main class="page foc cb"><section class="cb-top"><small>${cbWkN(cb.wk)}　到 ${cbD(cb.end-1)}</small><h2>${esc(cb.s.title||songName(cb.s))}</h2><ol>${wks}</ol></section>
    ${cbHeatHtml(gid,got)}<section class="cb-l">${R.map(([p,t,s,on])=>`<button data-a="focGo" data-v="${p}"><b>${t}</b><span class="${on?"on":""}">${esc(s)}</span></button>`).join("")}</section>${got.show||got.ad||got.mag?"":`<p class="cb-n">打歌第 2 週開始，如果還沒有任何邀約，公司會先幫你們談一個。</p>`}</main>`; }

/* ---------- 後台 → 賽程：每團的回歸、熱度、直接給 ---------- */
function cbAdminHtml(){ const L=GROUPS.filter(g=>!g.npc&&!isNpcG(g.id)).map(g=>cbNow(g.id)).filter(Boolean); if(!L.length) return "";
  return `<section class="card studio cb-a"><div class="foc-cfg-h"><h3>回歸行程</h3></div>${L.map(cb=>{ const got=cbGot(cb), h=ccHeat(cb.gid); return `<div class="cb-ar"><b>${esc(groupOf(cb.gid).name)}</b><small>${cbWkN(cb.wk)}・${h.x==null?"熱度記錄中":`熱度 ${h.x.toFixed(1)} 倍`}</small><nav>${["show","ad","mag"].map(k=>got[k]?`<span>${CB_N[k]}${got[k].st==="wait"?"等回覆":got[k].st==="no"?"婉拒":"有了"}</span>`:`<button data-a="cbA" data-id="${esc(cb.gid)}" data-v="${k}">給${CB_N[k]}</button>`).join("")}</nav></div>`; }).join("")}<p class="reach">熱度到 ${CB_TH.show} 倍來綜藝、${CB_TH.ad} 倍來廣告、${CB_TH.mag} 倍來雜誌，一次回歸各一個。打歌第 2 週還沒有就保底給一個。</p></section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="cbYes"){ ui.cbC=null; cbCast(); }
  else if(a==="cbNo") ask("這次回歸就不會再有綜藝邀約了，確定婉拒？",()=>cbAns(false),{ok:"婉拒"});
  else if(a==="cbM"){ const L=ui.cbC||[], i=L.indexOf(t.dataset.v); if(i>=0) L.splice(i,1); else if(L.length>=8){ toast("最多 8 位"); return; } else L.push(t.dataset.v); t.classList.toggle("on",i<0); }
  else if(a==="cbGo"){ const me=(session()||{}).member; if((ui.cbC||[]).length<2){ toast("至少要 2 位"); return; } if(!t._b){ t._b=1; cbAns(true).finally(()=>{ t._b=0; }); } }
  else if(a==="cbA"&&isAdminAcct()){ const cb=cbNow(t.dataset.id), k=t.dataset.v; if(!cb||t._b) return; t._b=1; cbGive(cb,k,"adm").then(ok=>{ toast(ok?`${CB_N[k]}邀約發出去了`:"已經有了"); lsRerender(); }).catch(()=>{ t._b=0; toast("沒送出去，再試一次"); }); } });
