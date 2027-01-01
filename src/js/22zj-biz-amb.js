/* HAECHU｜攝影棚入口、品牌大使、老藝人補邀約（1/1 她：「我希望可以有實物」「還有什麼品牌大使」「我們這些老藝人也太可憐」） */
/* ---------- 每個牌子拍什麼 ---------- */
const BZ_IT={"CU":["noodle","can","cup"],"elite":["tote","cap"],"MEGA MGC COFFEE":["cup"],"NARANGD":["can"],"YOAJEONG":["yog"],"Domino's Pizza":["pizza"],"HAITAI ICE":["ice"],"SWEETiO":["banana"],"rolarola":["bag","cap"],"EIDER":["cap","btl"],"PERIPERA":["lip"],"fino":["jar"],"꼬순내 지킴이":["tag"],"PEPERO":["stick"],"JIN RAMEN":["noodle"],"BBQ CHICKEN":["chick"],"McDonald's":["burger","can"],"A TWOSOME PLACE":["cake","cup"],"GONG CHA":["boba"],"COMPOSE COFFEE":["cup"],"Sprite":["can"],"POCARI SWEAT":["btl","can"],"Hapa Kristin":["comp"],"AMUSE":["comp","lip"],"Dr.Althea":["jar","drop"],"MEDIHEAL":["pack"],"Matin Kim":["bag","cap"],"MLB":["cap"],"GUESS":["bag","watch"],"New Balance":["shoe","cap"],"FC MOBILE":["phone","pad"],"CookieRun: Kingdom":["phone"],"Pokémon GO":["phone"],"VISIT SEOUL":["pass"],"WWF":["pin"],"SHIN RAMYUN":["noodle"],"Samsung Galaxy":["phone","buds"],"Beats":["headp","buds"],"Bose":["buds","headp"],"Dyson":["dryer"],"PUBG MOBILE":["phone","pad"],"Nike":["shoe","cap"],"Gentle Monster":["sung"],"LANVIN":["perf"],"CHANEL":["bag","perf","pearl","lip","ear"],"DIOR":["bag","perf","lip","ring"],"PRADA":["bag","sung"],"MIU MIU":["bag","sung"],"CELINE":["bag","sung"],"SAINT LAURENT":["bag","lip"],"LOUIS VUITTON":["case","bag"],"RIMOWA":["case"],"Tiffany & Co.":["ring","neck","ear","band"],"Cartier":["watch","ring","bangle","band"],"BVLGARI":["neck","tennis","bangle","ring"],"SK-II":["drop","jar"],"Sulhwasoo":["jar","drop"],"KOREAN AIR":["pass","case"],"LOTTE DUTY FREE":["tote","perf"],"VISIT KOREA":["pass"],"UNICEF":["pin"]};
/* 一開始的顏色（進攝影棚可以換）：0 白 1 黑 2 紅 3 粉 4 藍 5 綠 6 黃 7 紫 */
const BZ_COL={"CU":7,"NARANGD":5,"Sprite":5,"POCARI SWEAT":4,"McDonald's":2,"PERIPERA":2,"MEDIHEAL":4,"AMUSE":3,"Hapa Kristin":3,"Matin Kim":1,"MLB":4,"GUESS":2,"EIDER":1,"rolarola":3,"GONG CHA":2,"CHANEL":1,"PRADA":1,"CELINE":1,"SAINT LAURENT":1,"MIU MIU":3,"DIOR":4,"LOUIS VUITTON":6,"Nike":1,"New Balance":4,"Samsung Galaxy":1,"Beats":2,"Bose":1,"PUBG MOBILE":1,"Dyson":7,"LOTTE DUTY FREE":2,"WWF":5,"elite":4};
/* 自己輸入的牌子：看拍攝概念裡寫什麼 */
const BZ_ITW=[[/戒/,["ring","band"]],[/項鍊/,["neck","tennis"]],[/耳環/,["ear","hoop"]],[/珠寶|飾品|jewel/i,["ring","neck","ear","bangle"]],[/手錶|腕錶|watch/i,["watch"]],[/香水|perfume/i,["perf"]],[/墨鏡|眼鏡/,["sung"]],[/行李/,["case"]],[/包/,["bag"]],[/帽/,["cap"]],[/鞋/,["shoe"]],[/唇|口紅/,["lip"]],[/面膜/,["pack"]],[/底妝|粉餅|腮紅|氣墊/,["comp"]],[/保養|乳霜|精華/,["jar","drop"]],[/珍珠|奶茶/,["boba"]],[/咖啡|拿鐵|coffee/i,["cup"]],[/汽水|可樂|飲料/,["can"]],[/泡麵|拉麵/,["noodle"]],[/炸雞/,["chick"]],[/披薩/,["pizza"]],[/漢堡/,["burger"]],[/蛋糕/,["cake"]],[/冰/,["ice","yog"]],[/巧克力/,["stick"]],[/耳機/,["headp","buds"]],[/遊戲/,["pad","phone"]],[/手機/,["phone"]],[/吹風/,["dryer"]],[/機票|航空|觀光/,["pass","case"]]];
const bzItems=b=>{ const k=Object.keys(BZ_IT).find(x=>x.toLowerCase()===String(b.name||"").trim().toLowerCase()); if(k) return BZ_IT[k]; const t=b.name+" "+(b.concept||""), h=BZ_ITW.find(x=>x[0].test(t)); return h?h[1]:b.type==="mag"?[]:["tote"]; };
/* ---------- 攝影棚 ---------- */
let bzsB=0;
async function bzStudio(id){ if(bzsB||document.querySelector(".bzs")) return; const b=bzGet(id), d=ui.bzD; if(!b||!d||!d.img) return; bzKeep(); bzsB=1; toast("攝影棚準備中");
  try{ await loadThree(); await lazy("studio"); await BZS.need().catch(()=>{}); try{ await document.fonts.load("600 20px HcBodoni"); }catch(e){} const src=d.raw||d.img, u=await mediaSrc(src); if(!u) throw 0; const im=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=u; });
    BZS.open({img:im,name:b.type==="mag"?"":b.name,col:BZ_COL[b.name]||0,own:b.type==="mag"?[]:bzItems(b),st:d.raw&&d.pl,done:async(blob,w,h,st)=>{ const n="bzp"+Date.now(); await MDB.put(n,blob); if(ui.bzD!==d) return; Object.assign(d,{raw:src,img:n,w,h,pl:st,pr:b.type==="ad"&&st.it[0]?{k:st.it[0].k,m:st.it[0].m,g:st.it[0].g,c:st.it[0].c}:null}); render(); }}); }
  catch(e){ console.warn("studio",e); toast("攝影棚打不開，再試一次"); } finally{ bzsB=0; } }
/* 試拍：沒有邀約也能進攝影棚，拍完存到手機，不會交件（1/1 她找不到攝影棚在哪） */
document.addEventListener("change",async e=>{ if(e.target.id!=="bzFree") return; const t=e.target, f=t.files&&t.files[0]; t.value=""; if(!f||bzsB||document.querySelector(".bzs")) return; bzsB=1; toast("攝影棚準備中");
  try{ const {blob}=await prepPhoto(f); await loadThree(); await lazy("studio"); await BZS.need().catch(()=>{}); const u=URL.createObjectURL(blob), im=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=u; });
    BZS.open({img:im,name:"",own:[],col:0,done:async z=>{ ui.bzFr=z; setLayer(`<div class="bza-sh bzfr" role="dialog" aria-label="試拍"><header><button data-a="tCloseLayer" aria-label="關閉">${XSVG}</button><b>拍好了</b><span></span></header><img src="${URL.createObjectURL(z)}" alt="試拍的照片"><button class="bza-new" data-a="bzFrS">存到手機</button></div>`,"bzfr"); }}); }
  catch(x){ console.warn("studio",x); toast("攝影棚打不開，再試一次"); } finally{ bzsB=0; } });
document.addEventListener("click",async e=>{ if(!(e.target.closest&&e.target.closest('[data-a="bzFrS"]'))||!ui.bzFr) return; const f=new File([ui.bzFr],"HAECHU.jpg",{type:"image/jpeg"}); try{ if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f]}); return; } const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=f.name; a.click(); }catch(x){ if(x&&x.name!=="AbortError") toast("沒存到，長按照片也可以存"); } });
/* 廣告頁的實物展示台：可以轉 */
const bzTurnHtml=b=>{ const m=bzSubs(b)[0], a=((b.ans||{})[m]||{}), k=a.pr||{k:bzItems(b)[0],c:BZ_COL[b.name]||0}; return `<section class="bzo" data-it="${esc(JSON.stringify(k))}" data-n="${esc(b.name)}"><div class="bzo-c"></div><p>左右滑，轉著看${{shoe:"<br>3D 模型：Shopify（CC BY 4.0，改過顏色）",sung:"<br>3D 模型：Eric Chadwick／DGG（CC BY 4.0，改過顏色）"}[k.k]||""}</p></section>`; };
function bzTurnGo(){ const h=document.querySelector(".bzo"); if(!h||h.dataset.on) return; h.dataset.on="1"; loadThree().then(()=>lazy("studio")).then(()=>/"(shoe|sung)"/.test(h.dataset.it)&&BZS.need()).then(()=>{ if(h.isConnected) BZS.turn(h.querySelector(".bzo-c"),JSON.parse(h.dataset.it),h.dataset.n); }).catch(()=>h.remove()); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="bzStu"]'); if(t){ e.preventDefault(); bzStudio(t.dataset.id); } });

/* ---------- 品牌大使 ----------
   ・廣告拍完、截止後，那支廣告裡最多人喜歡的那位（至少 3 個喜歡）會收到同一個牌子的大使邀請，30 天
   ・一個牌子同時只有一位大使；一個人最多同時兩個牌子；當大使的時候，同團不會再來同一類的別家，別團也接不到這個牌子
   ・照名氣給稱號：新人＝品牌之友、有名氣＝品牌大使、當紅＝全球品牌大使 */
const AMB_T=["","品牌之友","品牌大使","全球品牌大使"], AMB_D=30*864e5;
const ambNew=gid=>({t:AMB_T[cbTier(gid)],d:30});
const ambTo=b=>b.end+AMB_D;
const ambLive=b=>!!(b.amb&&bzSubs(b).length&&Date.now()<ambTo(b)), ambAll=()=>bzAll().filter(ambLive);
const ambOf=mid=>ambAll().filter(b=>bzSubs(b).includes(mid));
/* 還在談的（邀請出去還沒截止）也先佔住 */
const ambHold=()=>bzAll().filter(b=>b.amb&&(ambLive(b)||bzOpen(b)&&b.mids.some(m=>((b.ans||{})[m]||{}).st!=="no")));
const ambTag=b=>b.amb?`<span class="amb-t">${esc(b.amb.t)}</span>`:"";
const ambBadge=(mid,own)=>{ try{ const L=ambOf(mid); return L.length?`<div class="amb-b">${L.slice(0,2).map(b=>`<button data-a="uniGo" data-v="${own?"#/artist?tab=foc&p=biz":"#/fan/core?p=biz"}&id=${b.id}"><b>${esc(b.name)}</b>${esc(b.amb.t)}</button>`).join("")}</div>`:""; }catch(e){ return ""; } };
function ambRow(art){ const L=ambAll(); if(!L.length) return ""; const base=art?"#/artist?tab=foc&p=biz":"#/fan/core?p=biz"; return `<h3>品牌大使</h3><div class="amb-r">${L.flatMap(b=>bzSubs(b).map(m=>`<button data-a="uniGo" data-v="${base}&id=${b.id}">${vsAv(m,64)}<b>${esc(vsName(m))}</b><small>${esc(b.name)}</small></button>`)).join("")}</div>`; }
function ambWho(b){ const n=m=>((b.likes||{})[m]||[]).length; const L=bzSubs(b).filter(m=>MEMBERS[m]&&n(m)>=3).sort((a,c)=>n(c)-n(a)); return L.find(m=>ambHold().filter(x=>x.mids.includes(m)).length<2)||""; }
let ambBusy=0;
async function ambTick(){ if(ambBusy) return; try{ if(!isAdminAcct()||sbxOn()||(HB_ON&&(!HB.pulled||HB.ver[BZ_KEY]==null))) return; ambBusy=1; const n=Date.now();
    for(const b of bzAll().filter(b=>b.type==="ad"&&!b.amb&&!b.ambD&&!bzOpen(b)&&n-b.end<14*864e5&&!String(b.id).startsWith("demo_"))){ const m=ambWho(b); if(!m||ambHold().some(x=>x.name===b.name)) continue; const gid=MEMBERS[m].group, id="bzam"+n.toString(36)+strHash(b.id).toString(36).slice(0,3), o={id,type:"ad",name:b.name,issue:"",concept:b.concept||"",qs:[],mids:[m],reward:1000,price:500,ts:n,end:n+7*864e5,st:"on",ans:{},likes:{},buys:{},amb:ambNew(gid)};
      const ok=await mkEdit(BZ_KEY,v=>{ if(!Array.isArray(v)) return false; const s=v.find(x=>x.id===b.id); if(!s||s.ambD) return false; return {v:[o,...v.map(x=>x.id===b.id?Object.assign({},x,{ambD:id}):x)].slice(0,200)}; }); if(ok) bzPushMid(m,`${b.name} 想找你當${o.amb.t}`); }
  }catch(e){ console.warn("amb",e); } finally{ ambBusy=0; } }
function bzPushMid(mid,text){ try{ const k=Object.keys(ACCOUNTS).find(e=>(ACCOUNTS[e]||{}).member===mid); if(k&&k!==myEmail()) feedPush({kind:"system",text,ptitle:"新的邀約",path:"#/artist?tab=foc&p=biz"},"us:"+String(k).toLowerCase()); }catch(e){} }
setTimeout(ambTick,50e3); setInterval(()=>{ if(!document.hidden) ambTick(); },9e5);

/* ---------- 老藝人：12/31 有邀約以前就出道的團 ----------
   綜藝、廣告、雜誌各補一個，只補從來沒有過的；管理員按了才發，一團一種只會發一次（記在 CB_KEY 的「團|vet」） */
const VET_T=new Date(2026,11,31).getTime(), vetCb=gid=>({id:gid+"|vet",gid,vet:1,wk:0,rel:VET_T,end:Number.MAX_SAFE_INTEGER});
function vetMiss(gid){ const M=new Set(cbMids(gid)); if(!M.size) return []; const t=ccDebutTs(gid); if(t&&t>=VET_T) return []; const R=Object.values(cbAll()).filter(r=>r&&r.gid===gid), L=bzAll().filter(b=>!String(b.id).startsWith("demo_")&&!b.amb), has=x=>(x.mids||[]).some(m=>M.has(m)); return ["show","ad","mag"].filter(k=>!R.some(r=>r[k])&&!(k==="show"?vsAll().some(x=>!String(x.id).startsWith("demo")&&has(x)):L.some(b=>b.type===k&&has(b)))); }
const vetList=()=>GROUPS.filter(g=>!g.npc&&!isNpcG(g.id)).map(g=>({g,L:vetMiss(g.id)})).filter(x=>x.L.length);
function vetHtml(){ let L=[]; try{ L=vetList(); }catch(e){ console.warn("vet",e); } if(!L.length) return ""; return `<section class="vet"><h3>還沒接過邀約的老藝人</h3>${L.map(x=>`<div><b>${esc(x.g.name)}</b><small>${x.L.map(k=>CB_N[k]).join("、")}</small></div>`).join("")}<button data-a="vetGo">全部補發</button></section>`; }
const vetInv=gid=>{ const r=cbAll()[gid+"|vet"], s=r&&r.show; return s&&s.st==="wait"&&s.k&&Date.now()<s.ts+14*864e5?{cb:vetCb(gid),r:s}:null; };
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="vetGo"],[data-a="bzAAmb"]'); if(!t||!isAdminAcct()) return; const y=window.scrollY;
  if(t.dataset.a==="bzAAmb"){ bzAKeep(); ui.bzA.amb=+t.dataset.v; render(); window.scrollTo(0,y); return; }
  const L=vetList(), n=L.reduce((k,x)=>k+x.L.length,0); if(!n) return; ask(`發 ${n} 個邀約給 ${L.length} 團？他們有 14 天可以回覆。`,async()=>{ if(t._b) return; t._b=1; let ok=0, no=0; for(const x of L) for(const k of x.L){ try{ if(await cbGive(vetCb(x.g.id),k,"vet")) ok++; }catch(z){ no++; } } render(); window.scrollTo(0,y); toast(no?`發了 ${ok} 個，${no} 個沒送出去，再按一次`:`發了 ${ok} 個邀約`); },{ok:"發出去"}); });
