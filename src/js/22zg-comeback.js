/* HAECHU｜回歸行程和熱度邀約（12/31 她同意）
   ・一次回歸 = 發歌那週（宣傳週）＋接下來 4 個打歌週
   ・綜藝、廣告、雜誌不再是想到才發：這週熱度是平常的幾倍（ccHeat），到了就自動來邀約；每種一次回歸最多一個
   ・打到第 2 週還一個都沒有，就保底給一個；後台隨時可以直接給
   ・紀錄：CB_KEY = { "團|發歌那週": { gid, show:{ts,why,k,st,ep,by}, ad:{ts,why,id}, mag:{…} } }，管理員的手機負責發，不會重複 */
const CB_KEY="daisuki_comeback", CB_TH={show:1.5,ad:2,mag:3}, CB_N={show:"綜藝",ad:"廣告",mag:"雜誌"};
/* 12/31 她：品牌、雜誌都要用真的。挑韓國偶像真的在代言的牌子和真的會拍偶像封面的雜誌；不放酒類（有未成年的成員） */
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
/* 來賓是製作單位找的，藝人只決定接不接（1/1 她：為什麼是我們選來賓）。團體全員上；單人藝人再找 3 位別團的，最近比較少上節目、現在沒在錄影的優先 */
const cbCand=(cb,skip)=>{ const acc=new Set(Object.values(ACCOUNTS||{}).map(a=>a&&a.member).filter(Boolean)), ok=m=>MEMBERS[m]&&!MEMBERS[m].official&&!MEMBERS[m].npc&&MEMBERS[m].group!==cb.gid&&!!groupOf(MEMBERS[m].group)&&!skip.has(m)&&(!acc.size||acc.has(m)), n=Date.now(), A=vsAll(), busy=Object.values(cbAll()).filter(r=>r&&r.show&&r.show.st==="cast").flatMap(r=>Object.keys(r.show.cg||{}).filter(m=>r.show.cg[m].st!=="no")), c=m=>A.filter(x=>(x.mids||[]).includes(m)&&n-x.ts<30*864e5).length+(A.some(x=>(x.mids||[]).includes(m)&&x.end>n)?50:0)+(busy.includes(m)?20:0); return Object.keys(MEMBERS).filter(ok).map(m=>[m,c(m),strHash(cb.id+m)]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]); };
function cbGuests(cb,g){ const own=cbMids(cb.gid), ok=m=>MEMBERS[m]&&!MEMBERS[m].official&&!MEMBERS[m].npc&&MEMBERS[m].group!==cb.gid&&!!groupOf(MEMBERS[m].group); if(own.length>1) return own.slice(0,8); const old=(g||[]).filter(ok); if(old.length) return [...own,...old]; return [...own,...cbCand(cb,new Set(own)).slice(0,3)]; }
/* 發一個邀約。先在共用紀錄佔位，佔到的那支手機才發 */
async function cbGive(cb,k,why){ const mids=cbMids(cb.gid); if(!mids.length) return false; const n=Date.now(), id="bz"+n.toString(36)+strHash(cb.id+k).toString(36).slice(0,3), kind=cbPick(CB_SHOWS,cb,new Set());
  const ok=await mkEdit(CB_KEY,v=>{ v=Object.assign({},v||{}); const r=Object.assign({},v[cb.id]||{gid:cb.gid,ts:n}); if(r[k]) return false; r[k]=k==="show"?{ts:n,why,k:kind,st:"wait",g:cbGuests(cb).filter(m=>!mids.includes(m))}:{ts:n,why,id}; v[cb.id]=r; const ks=Object.keys(v); if(ks.length>120) ks.sort((a,b)=>(v[a].ts||0)-(v[b].ts||0)).slice(0,ks.length-120).forEach(x=>delete v[x]); return {v}; }); if(!ok) return false;
  if(k!=="show"){ const ym=new Date(n), base={id,type:k,name:"",issue:"",concept:"",qs:[],mids,reward:500,price:500,ts:n,end:n+(cb.vet?14:5)*864e5,st:"on",ans:{},likes:{},buys:{},cb:cb.id}; if(k==="ad"){ const x=cbAdPick(cb.gid); base.name=x[0]; base.concept=x[1]; } else { const used=new Set(bzAll().filter(b=>b.type==="mag").slice(0,6).map(b=>b.name)), x=bzMagOf(cbPick(CB_MAGT,cb,used)[0],mids); Object.assign(base,x); base.issue=`${ym.getFullYear()}.${pad(ym.getMonth()+1)}`; } bzPut(base); }
  cbPush(cb.gid,k==="show"?`《${VSHOW[kind].name}》想找${cbYou(cb.gid)}上節目`:k==="ad"?`有品牌想找${cbYou(cb.gid)}拍廣告`:`有雜誌想找${cbYou(cb.gid)}拍封面`,k==="show"?"show":"biz"); return true; }
/* 管理員的手機每 10 分鐘看一次 */
let cbBusy=0;
async function cbTick(){ if(cbBusy) return; try{ if(!isAdminAcct()||sbxOn()||(HB_ON&&(!HB.pulled||HB.ver[K.mshow]==null))) return; cbBusy=1;
    for(const id of Object.keys(cbAll())) if(cbVal((cbAll()[id]||{}).show)) await cbStep(id);
    for(const g of GROUPS.filter(g=>!g.npc&&!isNpcG(g.id))){ const cb=cbNow(g.id); if(!cb||!cbMids(g.id).length) continue; const got=cbGot(cb), x=ccHeat(g.id).x; let any=!!(got.show||got.ad||got.mag);
      if(x!=null) for(const k of ["show","ad","mag"]) if(!got[k]&&x>=CB_TH[k]&&await cbGive(cb,k,"heat")) any=true;
      if(!any&&cb.wk>=2) await cbGive(cb,cbMids(g.id).length>1?"show":"ad","base"); }
  }catch(e){ console.warn("cb",e); } finally{ cbBusy=0; } }
setTimeout(cbTick,35e3); setInterval(()=>{ if(!document.hidden) cbTick(); },6e5);

/* ---------- 綜藝邀約：藝人接 ---------- */
function cbInv(gid){ const cb=cbNow(gid), r=cb&&cbRec(cb).show; return r&&r.st==="wait"&&r.k&&Date.now()<cb.end?{cb,r}:vetInv(gid); }
/* 一個人的團說「你」，兩人以上說「你們」 */
const cbYou=gid=>cbMids(gid).length>1?"你們":"你";
/* 來賓自己決定接不接（1/1）：藝人接下以後，被找的人各自收到邀約；有人婉拒就找下一位；都回覆了、或等滿 24 小時且至少 1 位答應，就開錄 */
const CB_WAIT=864e5, cbVal=s=>s&&s.st==="cast"&&s.k&&VSHOW[s.k];
const cbGInv=mid=>{ const o=cbAll(), id=Object.keys(o).find(k=>{ const s=o[k]&&o[k].show; return cbVal(s)&&s.cg&&s.cg[mid]&&s.cg[mid].st==="wait"; }); return id?{id,gid:o[id].gid,r:o[id].show}:null; };
const cbCastOf=mid=>{ const g=(MEMBERS[mid]||{}).group, o=cbAll(), id=Object.keys(o).find(k=>o[k]&&o[k].gid===g&&cbVal(o[k].show)); return id?{id,r:o[id].show}:null; };
const cbTodo=mid=>{ const m=MEMBERS[mid]; return !!(m&&(cbInv(m.group)||cbGInv(mid))); };
const cbNm=L=>L.map(m=>esc(artName(m,"feed"))).join("、"), cbCard=(k,lv,mid,btn)=>`<div class="vsh-s" style="background-image:url(co/vs/${k}.webp?v=1228)"><div class="vsh-in"><span class="vsh-lv">${lv}</span><h1>${esc(VSHOW[k].name)}</h1><p>${esc(VSHOW[k].tip)}</p>${mid}${btn}</div></div>`, cbOn=s=>Object.keys(s.cg||{}).filter(m=>MEMBERS[m]&&s.cg[m].st!=="no");
function cbInvHtml(mid){ if(!MEMBERS[mid]) return ""; const v=cbInv(MEMBERS[mid].group), G=cbGInv(mid), C=cbCastOf(mid);
  if(v){ const L=cbGuests(v.cb,v.r.g).filter(m=>MEMBERS[m].group!==v.cb.gid); return cbCard(v.r.k,`● 找${cbYou(MEMBERS[mid].group)}上節目`,L.length?`<p class="cbi-w">製作單位也想找 ${cbNm(L)}</p>`:"",`<button class="vsh-go" data-a="cbYes">接下</button><button class="cbi-no" data-a="cbNo">這次先不要</button>`); }
  if(G){ const L=[...cbMids(G.gid),...cbOn(G.r).filter(m=>m!==mid&&G.r.cg[m].st==="ok")]; return cbCard(G.r.k,"● 找你上節目",`<p class="cbi-w">${cbNm(L)} 已經答應了</p>`,`<button class="vsh-go" data-a="cbGYes">接下</button><button class="cbi-no" data-a="cbGNo">這次先不要</button>`); }
  if(C) return cbCard(C.r.k,"● 正在找來賓",`<div class="cbi-g">${cbOn(C.r).map(m=>`<span class="${C.r.cg[m].st}">${vsAv(m,52)}<b>${esc(artName(m,"feed"))}</b><small>${C.r.cg[m].st==="ok"?"答應了":"等回覆"}</small></span>`).join("")}</div>`,`<p class="cbi-w">${cbOn(C.r).length?"人齊了就開錄":"還在找人，找到會通知你"}</p>`);
  return ""; }
/* 每次有人回覆、管理員的手機巡一次，都走這裡：補人、時間到就開錄 */
async function cbStep(id,mid,ok){ let ep=null, add=[], hit=0, none=0; const n=Date.now(), r=await mkEdit(CB_KEY,o=>{ ep=null; add=[]; hit=0; none=0; o=Object.assign({},o||{}); const c=o[id]; if(!c||!cbVal(c.show)) return false; const s=Object.assign({},c.show,{cg:Object.assign({},c.show.cg)}), own=cbMids(c.gid); if(!own.length) return false;
      if(mid){ if(!s.cg[mid]||s.cg[mid].st!=="wait") return false; s.cg[mid]={st:ok?"ok":"no",ts:n}; hit=1; }
      const by=x=>Object.keys(s.cg).filter(m=>MEMBERS[m]&&s.cg[m].st===x), late=n-(s.cts||n)>CB_WAIT; if(late&&!by("ok").length) by("wait").filter(m=>n-s.cg[m].ts>CB_WAIT).forEach(m=>{ s.cg[m]={st:"no",ts:n,late:1}; hit=1; });
      const miss=3-by("ok").length-by("wait").length; if(miss>0&&!(late&&by("ok").length)){ add=cbCand({id,gid:c.gid},new Set([...own,...Object.keys(s.cg)])).slice(0,miss); add.forEach(m=>{ s.cg[m]={st:"wait",ts:n}; hit=1; }); }
      if(by("ok").length&&(!by("wait").length||late)){ ep=cbEp(s.k,[...own,...by("ok")]); s.st="ok"; s.ep=ep.id; hit=1; }
      if(!ep&&!by("ok").length&&!by("wait").length){ s.st="no"; s.none=1; none=1; hit=1; }
      if(!hit) return false; o[id]=Object.assign({},c,{show:s}); return {v:o}; });
  if(!r) return null; if(ep){ vsPut(ep); ep.mids.filter(m=>m!==mid).forEach(m=>vsPushMid(ep,m,`《${VSHOW[ep.show].name}》來賓到齊，開錄了`)); } const k=(cbAll()[id]||{}).show; if(none&&k) cbMids((cbAll()[id]||{}).gid).forEach(m=>bzPushMid(m,`《${VSHOW[k.k].name}》這次沒找到來賓，先不錄了`,"show")); if(!ep&&k) add.forEach(m=>bzPushMid(m,`《${VSHOW[k.k].name}》想找你上節目`,"show")); return {ep}; }
function cbEp(kind,mids){ const n=Date.now(), id="vs"+n.toString(36), ep={id,show:kind,title:"EP",mids,ts:n,end:n+3*864e5,st:"on",a:{},bets:{},cm:[]}; if(kind==="shout") ep.rd=shNew(id,mids); if(kind==="rm") ep.rm2=rm2New(id,mids); if(kind==="earth"){ ep.ea=eaNew(id,mids); ep.ea.tm=eaTmOf(mids.length,ep.end-ep.ts); } return ep; }
async function cbAns(ok){ const mid=(session()||{}).member, v=cbInv((MEMBERS[mid]||{}).group); if(!v){ lsRerender(); return; } const own=cbMids(v.cb.gid), solo=own.length<2, g=solo?cbGuests(v.cb,v.r.g).filter(m=>!own.includes(m)):[], ep=ok&&!solo?cbEp(v.r.k,own.slice(0,8)):null, n=Date.now(); let r=false; if(ok&&solo&&!g.length){ toast("現在還沒有別的藝人可以一起錄"); return; }
  try{ r=await mkEdit(CB_KEY,o=>{ o=Object.assign({},o||{}); const c=o[v.cb.id]; if(!c||!c.show||c.show.st!=="wait") return false; o[v.cb.id]=Object.assign({},c,{show:Object.assign({},c.show,{st:!ok?"no":solo?"cast":"ok",by:mid},ep?{ep:ep.id}:{},ok&&solo?{cts:n,cg:Object.fromEntries(g.map(m=>[m,{st:"wait",ts:n}]))}:{})}); return {v:o}; }); }catch(e){ toast("沒送出去，再試一次"); return; }
  if(!r) toast("團員已經回覆過了"); else if(ep){ vsPut(ep); ep.mids.filter(m=>m!==mid).forEach(m=>vsPushMid(ep,m,`${artName(mid,"feed")} 接了《${VSHOW[ep.show].name}》，全員一起上`)); navTo("#/artist?tab=foc&p=show&id="+ep.id); } else if(ok){ g.forEach(m=>bzPushMid(m,`《${VSHOW[v.r.k].name}》想找你上節目`,"show")); toast("接下了，製作單位去問來賓"); } lsRerender(); }
async function cbGAns(ok){ const mid=(session()||{}).member, G=cbGInv(mid); if(!G){ lsRerender(); return; } let r=null; try{ r=await cbStep(G.id,mid,ok); }catch(e){ toast("沒送出去，再試一次"); return; } if(!r) toast("這個邀約已經結束了"); else if(r.ep&&ok){ navTo("#/artist?tab=foc&p=show&id="+r.ep.id); } else if(ok) toast("接下了，人齊就開錄"); lsRerender(); }

/* ---------- 回歸行程的畫面在 22zi-cb-link.js ---------- */
const cbD=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}`; };
const cbWkN=w=>w?`打歌第 ${w} 週`:"宣傳週";
const cbSub=mid=>{ const cb=cbNow((MEMBERS[mid]||{}).group); return cb?cbWkN(cb.wk):"等下一首新歌"; };
/* ---------- 後台 → 賽程：每團的回歸、熱度、直接給 ---------- */
function cbAdminHtml(){ const L=GROUPS.filter(g=>!g.npc&&!isNpcG(g.id)).map(g=>cbNow(g.id)).filter(Boolean); if(!L.length) return "";
  return `<section class="card studio cb-a"><div class="foc-cfg-h"><h3>回歸行程</h3></div>${L.map(cb=>{ const got=cbGot(cb), h=ccHeat(cb.gid); return `<div class="cb-ar"><b>${esc(groupOf(cb.gid).name)}</b><small>${cbWkN(cb.wk)}・${h.x==null?"熱度記錄中":`熱度 ${h.x.toFixed(1)} 倍`}</small><nav>${["show","ad","mag"].map(k=>got[k]?`<span>${CB_N[k]}${got[k].st==="wait"?"等回覆":got[k].st==="cast"?"找來賓中":got[k].st==="no"?"婉拒":"有了"}</span>`:`<button data-a="cbA" data-id="${esc(cb.gid)}" data-v="${k}">給${CB_N[k]}</button>`).join("")}</nav></div>`; }).join("")}<p class="reach">熱度到 ${CB_TH.show} 倍來綜藝、${CB_TH.ad} 倍來廣告、${CB_TH.mag} 倍來雜誌，一次回歸各一個。打歌第 2 週還沒有就保底給一個。</p></section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="cbYes"||a==="cbGYes"){ if(t._b) return; t._b=1; (a==="cbYes"?cbAns(true):cbGAns(true)).finally(()=>{ t._b=0; }); }
  else if(a==="cbGNo") ask("婉拒後製作單位會找別人，確定？",()=>cbGAns(false),{ok:"婉拒"});
  else if(a==="cbNo") ask("這個綜藝邀約婉拒後就不會再來了，確定？",()=>cbAns(false),{ok:"婉拒"});
  else if(a==="cbA"&&isAdminAcct()){ const cb=cbNow(t.dataset.id), k=t.dataset.v; if(!cb||t._b) return; t._b=1; cbGive(cb,k,"adm").then(ok=>{ toast(ok?`${CB_N[k]}邀約發出去了`:"已經有了"); lsRerender(); }).catch(()=>{ t._b=0; toast("沒送出去，再試一次"); }); } });
