/* =========================================================
   SKpedia：照 Namuwiki 的樣子做的藝人百科（她 10/28 定）
   ・個人頁 m:<藝人id>、團體頁 g:<團id>；粉絲只能看，藝人改自己的頁（團體頁由成員改），管理員都能改
   ・自動填：照片、所屬團、出道日、應援色、作品、打歌一位、演唱會、世巡、成員
   ・藝人寫：資料框欄位、概要、經歷、趣事（여담）；[*註腳] 變成註腳、[[名字]] 變成連結（照 Namuwiki 寫法）
   ・修改紀錄每頁留最近 20 筆（只記誰、什麼時候、多了幾個字，不存舊內容，雲端才不會越來越大）
   資料：daisuki_wiki（只有文字）
   ========================================================= */
const WK_KEY="daisuki_wiki";


const wkAll=()=>S.get(WK_KEY,{})||{};
const wkPage=id=>wkAll()[id]||{};
const wkOk=id=>{ if(String(id||"").startsWith("n:")) return typeof NPC_INFO!=="undefined"&&!!NPC_INFO[id.slice(2).split("/")[0]]; if(!groupOf((id||"").startsWith("g:")?id.slice(2):(MEMBERS[id.slice(2)]||{}).group)) return false; return true; };
const wkFanView=()=>!["artist","admin"].includes(route().role)||((session()||{}).role==="fan");   /* 粉絲端只能看：不顯示編輯、修改時間、還沒寫的段落 */
function wkCanEdit(id){ try{ if(wkFanView()) return false; if(isAdminAcct()) return true; const s=session(); if(!s||s.role!=="artist") return false; const me=s.member||uniMe();
    if(id.startsWith("m:")) return id.slice(2)===me; if(id.startsWith("g:")) return !!MEMBERS[me]&&(MEMBERS[me].group===id.slice(2)||grpMembers(id.slice(2)).includes(me)); }catch(e){} return false; }
const wkName=id=>id.startsWith("n:")?npcWkName(id):id.startsWith("g:")?(groupOf(id.slice(2))||{}).name||"":(MEMBERS[id.slice(2)]||{}).name||"";
const wkHash=id=>(route().role==="artist"?"#/artist?tab=foc&p=wiki":route().role==="admin"?"#/admin?tab=wiki":"#/fan/core?p=wiki")+"&id="+(id?encodeURIComponent(id):"home");   /* 首頁用 id=home（藝人端沒 id 會直接開自己的頁） */
/* 名字找頁：[[名字]] 用 */

/* 不用任何特殊寫法（她 10/28：藝人不會用 wiki 語法）：文字裡出現其他藝人或團的名字，自動變成藍色連結 */
function wkTxt(t,notes,self){ let h=esc(t||""); const names=[...GROUPS.map(g=>[g.name,"g:"+g.id]),...Object.keys(MEMBERS).filter(k=>!MEMBERS[k].official&&k!=="tdm_m").map(k=>[MEMBERS[k].name,"m:"+k]),...GROUPS.filter(g=>g.npc&&typeof NPC_CHEM!=="undefined"&&NPC_CHEM[g.npc]).map(g=>[g.name+"/成員間的化學反應","n:"+g.npc+"/chem"])].filter(([n,id])=>n&&n.length>=2&&id!==self).sort((a,b)=>b[0].length-a[0].length);
  /* 英文名字前後不能接英文字母（Sol 不會把 Solo 連起來） */
  if(names.length){ const re=new RegExp("(^|[^A-Za-z0-9])("+names.map(([n])=>esc(n).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![A-Za-z0-9])","g"), map=new Map(names.map(([n,id])=>[esc(n),id])); h=h.replace(re,(m,pre,n)=>`${pre}<a class="wk-ln" data-a="wkGo" data-v="${map.get(n)}">${n}</a>`); }
  return h.replace(/\n/g,"<br>"); }
/* 自動資料 */
function wkAuto(gid){ const ms=getMShow(); let songs=[...(ms.songs||[]),...(ms.ended||[])].filter(s=>s.gid===gid); const wins={};
  Object.values(ms.wins||{}).forEach(w=>Object.values(w||{}).forEach(sid=>{ if(sid) wins[sid]=(wins[sid]||0)+1; }));
  const now=Date.now(), cc=getConcerts().filter(c=>c.gid===gid&&!c.tour&&(c.ended||c.endTs<=now)), tours=(typeof getTours==="function"?getTours():[]).filter(t=>t.gid===gid&&t.status==="approved");
  { const ph=x=>!String(x.title||"").trim()||/^出道$/.test(String(x.title).trim()), dbs=songs.filter(x=>x.debut), keep=dbs.find(x=>x.mv&&!ph(x))||dbs.find(x=>!ph(x));
    const drop=new Set(songs.filter(x=>(songs.length>1&&ph(x))||(keep&&x.debut&&x!==keep)).map(x=>x.id)); if(keep) drop.delete(keep.id);
    drop.forEach(id=>{ if(keep&&wins[id]){ wins[keep.id]=(wins[keep.id]||0)+wins[id]; } }); songs=songs.filter(x=>!drop.has(x.id)).sort((a,b)=>songRel(a)-songRel(b)); }
  return {debut:idTs(gid,/^g/), songs, wins, cc, tours}; }
/* 12/7 歌是哪張專輯、什麼發行型態：照出道／回歸申請（以前一律寫「單曲」） */
const wkSongRel=s=>{ try{ const n=t=>String(t||"").toLowerCase().replace(/[\s'"「」《》『』<>()（）\[\]]/g,""), x=promoSrcs().find(y=>y.gid===s.gid&&n(y.title)===n(s.title)); return x?{album:String((x.pr||{}).album||"").trim(),rtype:x.rtype||""}:{}; }catch(e){ return {}; } };
const wkYmd=ts=>{ const d=new Date(ts); return `${d.getFullYear()}年 ${d.getMonth()+1}月 ${d.getDate()}日`; };
/* ===== 團體頁、SOLOIST 頁：照 Namuwiki 手機版（她 10/28 給 ifeye、BIBI、dodree 截圖；TW-IN 是兩人團） ===== */
const WKG_F=[["genre","曲風"],["leader","隊長"],["co","公司"],["dist","發行商"],["fan","粉絲名"]];
const WKS_FM=()=>{ const L=WKS_F.filter(x=>x[0]!=="fan"), i=L.findIndex(x=>x[0]==="co"); L.splice(i+1,0,["pos","隊內位置"]); return L; };   /* 12/7 隊內位置放在所屬後面、出道前面（照樹木維基）；資料表在「公司」那列一起畫 */
const WKS_F=[["real","本名"],["birth","出生日期","date"],["bplace","出生地"],["from","出身"],["nat","國籍"],["clan","本貫"],["body","身體資料"],["family","家人"],["rel","宗教"],["edu","學歷"],["co","公司"],["fan","粉絲名"],["motto","座右銘"],["nick","綽號"],["hobby","興趣"],["mbti","MBTI"]];
/* 段落：[key, 標題, 小段[[key,標題]], 自動內容] */
const WKG_S=[["ov","概要"],["mem","成員",[["chem","成員間的化學反應"]]],["feat","特色"],["act","活動",[["perf","公演"],["cont","內容"],["show","綜藝"]]],["disc","作品"],["award","得獎紀錄"],["tr","趣事",[["pre","出道前"]]],["pics","歷代宣傳照"],["nav","周邊導覽"]];
const WKS_S=[["ov","概要"],["life","生平",[["pre","出道前"],["career","出道後"]]],["person","人物",[["look","外貌"],["trait","性格"],["skill","實力"],["fandom","粉絲"]]],["music","音樂活動",[["disc","作品"],["award","音樂節目"],["perf","公演"],["ost","OST・合作"]]],["acting","演技活動"],["other","其他活動",[["show","綜藝"],["radio","廣播"],["web","網路節目"],["ad","廣告"],["mag","畫報"]]],["prize","得獎紀錄"],["rel2","人際關係"],["ctrv","爭議"],["tr","趣事"],["nav","周邊導覽"]];   /* 12/7 段落照樹木維基藝人條目補齊 */
const wkT=P=>P.s||{ov:P.ov||"",life:P.hi||"",tr:P.tr||""};   /* v330 以前的個人頁資料 */
const WK_ED=new Set(["perf","ov","mem","pics"]);   // 自動段裡可以手動編輯的
const WK_AUTO=new Set(["ov","mem","disc","award","perf","show","ad","pics","nav","prize"]);   // 這些段自動填（perf 自動＋可補寫）
const wkDays=ts=>Math.floor((dayStart(Date.now())-dayStart(ts))/864e5);
const wkAge=s=>{ const t=ymdTs(s); if(!t) return ""; const d=new Date(t), n=new Date(); let a=n.getFullYear()-d.getFullYear(); if(n.getMonth()<d.getMonth()||n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()) a--; return a; };
const wkDot=s=>{ const t=ymdTs(s); if(!t) return esc(s||""); const d=new Date(t); return `${d.getFullYear()}. ${pad(d.getMonth()+1)}. ${pad(d.getDate())}.`; };
function wkAutoSec(k,ctx){ const {gid,A,isSolo,key,isM}=ctx, mem=isM?[key]:ctx.mem, empty="";
  if(isM&&["mem","disc","award","prize","pics"].includes(k)) return "";
  if(k==="ov"){ if((wkT(wkPage(ctx.id)).ov||"").trim()) return ""; const F=(wkPage(ctx.id).f)||{}, GF=(wkPage("g:"+gid).f)||{}, co=F.co||GF.co, n=ctx.mem.length;   /* 沒寫概要：用現有資料自動一句（像 Namuwiki 開頭） */
    return `<p>${isM?`${co?wkTxt(co,[],ctx.id)+" 旗下":""}${n}人組 ${wkTxt(ctx.g.name,[],ctx.id)} 的成員${F.pos?`，擔任${esc(F.pos)}`:""}。`:isSolo?`${co?esc(co)+" 旗下的":""}SOLOIST。`:`${co?esc(co)+" 旗下的":""}${n===2?"二人組":n+"人組"}，成員是 ${ctx.mem.map(x=>wkTxt(MEMBERS[x].name,[],ctx.id)).join("、")}。`}${A.debut?` ${wkYmd(A.debut)} 出道。`:""}</p>`; }
  if(k==="mem"){ const MI=wkPage("g:"+gid).mi||{}, FM=x=>{ const a=(wkPage("m:"+x).f)||{}, b=MI[x]||{}; return {bday:a.birth||a.bday||b.birth, nat:a.nat||b.nat, pos:a.pos||b.pos}; }, has=k=>mem.some(x=>FM(x)[k]), n=mem.length, cols=n<=2?2:n%4===0||n===7?4:3; return `<div class="wkm-grid" style="--cols:${cols};${wkWc(ctx.col)}">${mem.map(x=>{ const Fm=FM(x); return `<div class="wkm-c">${(()=>{ const u=(wkPage("g:"+gid).mph||{})[x]||(typeof mPhoto==="function"?mPhoto(x):""); return u&&!/^data:image\/svg/.test(u)?`<a class="wkm-ph" data-a="wkGo" data-v="m:${x}" style="background:center/cover url('${esc(u)}')"></a>`:`<a class="wkm-ph" data-a="wkGo" data-v="m:${x}" style="background:${grad(MEMBERS[x].g||0)}">${teaserIn?teaserIn(x):mAvIn(x)}</a>`; })()}<b data-a="wkGo" data-v="m:${x}">${esc(wkKn(x))}</b>${has("bday")?`<span>${Fm.bday?`${wkDot(Fm.bday)}${wkAge(Fm.bday)!==""?` (${wkAge(Fm.bday)}歲)`:""}`:"—"}</span>`:""}${has("nat")?`<span>${esc(Fm.nat||"—")}</span>`:""}${has("pos")?`<span>${esc(Fm.pos||"—")}</span>`:""}</div>`; }).join("")}</div>`; }
  if(k==="disc") return A.songs.length?`<table class="wk-tb"><tr><th>歌名</th><th>專輯</th><th>發行</th><th>一位</th></tr>${A.songs.map(s=>{ const t=songRel(s), sm=wkSongRel(s); return `<tr><td>${esc(s.title)}</td><td>${esc(sm.album||"")}${sm.rtype?`<br><small>${esc(sm.rtype)}</small>`:""}</td><td>${t?wkYmd(t):""}</td><td>${A.wins[s.id]||0}</td></tr>`; }).join("")}</table>`:empty;
  if(k==="award"||k==="prize"){ const L=A.songs.filter(s=>A.wins[s.id]); return L.length?`<ul>${L.map(s=>`<li>音樂節目一位：《${esc(s.title)}》${A.wins[s.id]} 次</li>`).join("")}</ul>`:empty; }
  if(k==="perf") return A.cc.length||A.tours.length?`<ul>${A.cc.map(c=>`<li>${wkYmd(c.startTs)}　${esc(c.title)}</li>`).join("")}${A.tours.map(t=>`<li>世界巡演「${esc(t.title)}」：${tourStops(t).map(s=>esc(s.city)).join("・")}</li>`).join("")}</ul>`:"";
  if(k==="show"){ const eps=(S.get(VS_KEY,[])||[]).filter(e=>e&&VSHOW[e.show]&&(e.mids||[]).some(x=>mem.includes(x))); return eps.length?`<table class="wk-tb"><tr><th>節目</th><th>結果</th></tr>${eps.map(e=>`<tr><td>${esc(VSHOW[e.show].name)}</td><td>${e.st!=="done"?"播出中":(e.mids||[]).filter(x=>mem.includes(x)).some(x=>((e.res||{}).win||[]).includes(x))?"🏆 冠軍":"出演"}</td></tr>`).join("")}</table>`:empty; }
  if(k==="ad"){ const L=(typeof bzAll==="function"?bzAll():[]).filter(b=>b&&mem.includes(b.mid)); return L.length?`<ul>${L.map(b=>`<li>${esc(b.brand||b.title||"代言")}</li>`).join("")}</ul>`:empty; }
  if(k==="pics"&&wkPicsOf(ctx.id).length) { const cs=wkCols(gid,gTheme(gid)), hv=u=>WKHC[u]?`--hc:${WKHC[u][0]};--hct:${WKHC[u][1]}`:"";   /* 像 Namuwiki：標題列用代表色，每張下面一條字（哪一次回歸），底色抓那張照片的顏色 */
    return `<div class="wk-pics3${isSolo?"":" wide"}"><b class="wkp-h" style="background:${cs.length>1?`linear-gradient(90deg,${cs.join(",")})`:cs[0]};color:${wkInk(cs[0])}">${isSolo?"歷代宣傳照":"歷代團體宣傳照"}</b><div class="wkp-g">${wkPicsOf(ctx.id).map(p=>`<figure data-src="${esc(p.u)}" style="${hv(p.u)}"><span style="background-image:url('${esc(p.u)}')"></span><figcaption>${esc(p.t||"")}</figcaption></figure>`).join("")}</div></div>`; }
  if(k==="pics"){ const ph=(isSolo?[mPhoto(key)]:[gPhoto(gid)]).filter(Boolean);   /* 團體頁只放團體照，不放成員個人照 */ return ph.length?`<div class="wk-pics${isSolo?"":" wide"}">${ph.map(u=>`<span style="background-image:url('${u}')"></span>`).join("")}</div>`:empty; }
  if(k==="nav") return `<table class="wk-nav" style="--wc:${ctx.col}"><tr><th><a class="wk-ln" data-a="wkGo" data-v="g:${gid}">${esc(ctx.g.name)}</a></th></tr><tr><td>${mem.map(x=>`<a class="wk-ln" data-a="wkGo" data-v="m:${x}">${esc(wkKn(x))}</a>`).join(" · ")}</td></tr></table>`;
  return ""; }
/* 宣傳照：有存過就用存的（刪光也算），沒存過就先放現在的大照片，讓人可以直接加說明、換掉 */
/* 編輯中換的照片先暫放（按儲存才寫進去，取消就不算）；重畫時保留已經打的字 */
const wkStg=id=>{ if(!ui.wkStg||ui.wkStg.id!==id) ui.wkStg={id,o:{}}; return ui.wkStg.o; };
const wkFKey=el=>el.dataset.k||el.dataset.mi||(el.dataset.pc!=null?"pc"+el.dataset.pc:"")||(el.dataset.nk?el.dataset.nk+"|"+el.dataset.i:"");
const wkDrK=()=>"wk_draft_"+ui.wkEd;
function wkDraftSave(){ if(!ui.wkEd||!document.querySelector(".wk-ed")) return; const V={}; document.querySelectorAll(".wk-ed input:not([type=file]),.wk-ed textarea").forEach(el=>{ const k=wkFKey(el); if(k) V[k]=el.value; });
  try{ localStorage.setItem(wkDrK(),JSON.stringify({v:V,stg:ui.wkStg&&ui.wkStg.o,ts:Date.now()})); localStorage.setItem("wk_open",JSON.stringify({h:location.hash,ed:ui.wkEd,y:scrollY,ts:Date.now()})); }catch(e){} }
function wkDraftDrop(){ try{ if(ui.wkEd) localStorage.removeItem(wkDrK()); localStorage.removeItem("wk_open"); }catch(e){} }
function wkDraftApply(){ if(!ui.wkEd||!document.querySelector(".wk-ed")) return; let D=null; try{ D=JSON.parse(localStorage.getItem(wkDrK())||"null"); }catch(e){} if(!D) return wkGrowAll();
  const id=ui.wkEd.split("#")[0]; if(D.stg&&Object.keys(D.stg).length&&!(ui.wkStg&&ui.wkStg.id===id&&Object.keys(ui.wkStg.o).length)){ ui.wkStg={id,o:D.stg}; const snap=ui.wkSnap; render(); ui.wkSnap=snap; }
  let n=0; document.querySelectorAll(".wk-ed input:not([type=file]),.wk-ed textarea").forEach(el=>{ const k=wkFKey(el); if(k&&D.v[k]!=null&&el.value!==D.v[k]){ el.value=D.v[k]; n++; } });
  document.querySelectorAll(".wk-nts").forEach(b=>{ const el=document.querySelector(`.wk-ed [data-k="${b.dataset.for}"]`); if(el&&typeof wkNtSync==="function"){ const V={}; Object.keys(D.v).filter(k=>k.startsWith(b.dataset.for+"|")).forEach(k=>V[k.split("|").pop()]=D.v[k]); WKNC[b.dataset.for]={...V}; wkNtSync(el,false); b.querySelectorAll("[data-nk]").forEach(x=>{ if(V[x.dataset.i]!=null) x.value=V[x.dataset.i]; }); } });
  wkGrowAll(); }
const wkGrow=el=>{ el.style.height="auto"; el.style.height=el.scrollHeight+2+"px"; };
const wkGrowAll=()=>document.querySelectorAll(".wk-ed .wk-ta").forEach(wkGrow);
document.addEventListener("input",e=>{ if(!e.target.closest||!e.target.closest(".wk-ed")) return; if(e.target.classList.contains("wk-ta")) wkGrow(e.target); clearTimeout(ui.wkDrS); ui.wkDrS=setTimeout(wkDraftSave,400); });
function wkKeepRender(){ const key=wkFKey, V={};
  document.querySelectorAll(".wk-ed input:not([type=file]),.wk-ed textarea").forEach(el=>{ const k=key(el); if(k) V[k]=el.value; }); const y=window.scrollY, snap=ui.wkSnap; render();
  document.querySelectorAll(".wk-ed input:not([type=file]),.wk-ed textarea").forEach(el=>{ const k=key(el); if(k&&V[k]!=null) el.value=V[k]; }); ui.wkSnap=snap; window.scrollTo(0,y); }
function wkPicsOf(id){ const P={...wkPage(id),...(ui.wkStg&&ui.wkStg.id===id&&ui.wkEd?ui.wkStg.o:{})}; if(Array.isArray(P.pics)) return P.pics; const isM=id.startsWith("m:"); if(isM) return []; const gid=id.slice(2), g=groupOf(gid)||{}, u=g.solo?(P.photo||mPhoto(grpMembers(gid)[0])):(P.photo||gPhoto(gid)); return u?[{u,t:""}]:[]; }
/* 資料框的字：漢字(かな) → 假名小字浮在漢字上；一行最後面的 (…) 變小字（本名、韓文名除外） */
function wkFmtL(L,small){ L=L.replace(/([\u3400-\u9FFF々〆]+)[(（]([\u3040-\u30FFー・ ]+)[)）]/g,"<ruby>$1<rt>$2</rt></ruby>");
  return small?L.replace(/(\([^()<>]*\))((?:\u0002[^\u0003]*\u0003)*)\s*$/,'<small class="wk-sm">$1</small>$2'):L; }
const wkCapHtml=(P,ls)=>{ const t=wkFnStrip((P.f||{}).capt)||(ls?`《${ls.title}》`:""); return t||P.alogo?`<small class="wkg-cap2">${esc(t)}${P.alogo?`<img src="${esc(wkLg(P.alogo))}" alt="">`:""}</small>`:""; };   /* 照片下面那行：說明＋專輯 Logo */
const wkKn=x=>(wkPage("m:"+x).f||{}).kname||MEMBERS[x].name;   /* 成員顯示韓文藝名（沒填用英文） */
/* 頁面的共同資料（團體頁 g:、SOLOIST 頁 g:(solo)、成員頁 m:） */
function wkCtx(id){ const isM=id.startsWith("m:"), key0=id.slice(2), gid=isM?(MEMBERS[key0]||{}).group:key0, g=groupOf(gid), isSolo=!isM&&!!g.solo, mem=grpMembers(gid), key=isM?key0:isSolo?mem[0]:null;
  return {id,isM,isSolo,person:isM||isSolo,gid,g,mem,key,A:wkAuto(gid),col:gTheme(gid)}; }
const wkSecs=ctx=>ctx.person?WKS_S:WKG_S;
/* 這一段有沒有內容（沒內容的段落和連結都不出現，她：沒有的不要寫） */
function wkHas(ctx,P,k){ const T=wkT(P); return !!((T[k]||"").trim()||(k==="ov"&&T.ovq)||(WK_AUTO.has(k)&&wkAutoSec(k,ctx))); }
function wkSecOn(ctx,P,[k,t,sub]){ return wkHas(ctx,P,k)||(sub||[]).some(([k2])=>wkHas(ctx,P,k2)); }
/* 團的名片（團體頁、成員頁共用）：Logo／團名點了回團體頁；[音樂作品][出演作品][相關文件] 點了在卡片裡展開 */
function wkNavbox(ctx){ const {gid,g,mem,isSolo}=ctx, col=wkCols(gid,gTheme(gid))[0],   /* 12/7 用藝人在 SKpedia 選的代表色（不是社群主題色） */ GP=wkPage("g:"+gid), GF=GP.f||{}, gctx=wkCtx("g:"+gid), open=ui.wkNb&&ui.wkNb.startsWith(gid+"|")?ui.wkNb.split("|")[1]:"";
  const logo=GP.logo?`<img class="wkg-logo" src="${esc(wkLg(GP.logo))}" alt=""><i></i>`:"";
  const eps=(S.get(VS_KEY,[])||[]).filter(e=>e&&VSHOW[e.show]&&(e.mids||[]).some(x=>mem.includes(x)));
  const rel=wkSecs(gctx).flatMap(([k,t,sub])=>[[k,t],...(sub||[])]).filter(([k])=>!["ov","nav","mem"].includes(k)&&wkHas(gctx,GP,k));
  const GT=wkT(GP), lines=ks=>ks.flatMap(k=>(GT[k]||"").split("\n")).map(x=>x.replace(/^[-・*]\s*/,"").replace(/\[\d+\]/g,"").trim()).filter(Boolean), part=isSolo?lines(["music"]):[], acts=isSolo?lines(["acting","show","radio","ad"]):[];
  const tabs=[gctx.A.songs.length?["disc","音樂作品"]:null,part.length?["part","參與作品"]:null,isSolo&&(eps.length||acts.length)?["show","出演作品"]:null,rel.length?["rel","相關文件"]:null].filter(Boolean);
  const li=a=>a.length?`<ul class="wkn-li">${a.map(x=>`<li>${wkTxt(x,[],"g:"+gid)}</li>`).join("")}</ul>`:"";
  const cover=s=>{ const ph=gPhoto(gid); return ph?`style="background-image:url('${esc(ph)}')"`:`style="background:${grad(g.g||0)}"`; };
  const panel=open==="disc"?`<div class="wkn-grid">${gctx.A.songs.map(s=>{ const t=songRel(s), sm=wkSongRel(s); return `<div class="wkn-t"><span class="wkn-cv" ${cover(s)}></span><b>${esc(sm.album||s.title)}</b>${sm.album?`<small>主打《${esc(s.title)}》</small>`:""}<em>${gctx.A.wins[s.id]?`一位 ${gctx.A.wins[s.id]} 次`:esc(sm.rtype||"單曲")}</em><small>${t?wkDot(ymdIn(t)):""}</small></div>`; }).join("")}</div>`
    :open==="show"?`<div class="wkn-grid">${eps.map(e=>`<div class="wkn-t"><span class="wkn-cv" style="background:${grad((e.show||"").length)}"></span><b>${esc(VSHOW[e.show].name)}</b><em>${(e.mids||[]).some(x=>((e.res||{}).win||[]).includes(x))?"🏆 冠軍":"出演"}</em></div>`).join("")}</div>${li(acts)}`
    :open==="part"?li(part)
    :open==="rel"?`<div class="wkn-rel">${rel.map(([k,t])=>`<a data-a="wkJump" data-v="${gid}|${k}">${t}</a>`).join("")}</div>`:"";
  return `<div class="wkg-card" style="${wkWc(col)}"><div class="wkg-top" data-a="wkGo" data-v="g:${gid}">${logo}<span>${isSolo&&GF.kname?`<b>${esc(GF.kname)}</b><small>${esc(g.name.toUpperCase())}</small>`:`<b>${esc(g.name)}</b><small>${esc(GF.kname||"")}</small>`}</span></div>
    ${!isSolo&&mem.length?`<div class="wkg-mem">${mem.map(x=>`<a data-a="wkGo" data-v="m:${x}" class="${ctx.key===x?"me":""}">${esc(wkKn(x))}</a>`).join("")}</div>`:""}
    ${tabs.length?`<div class="wkg-links">${tabs.map(([k,l])=>`<a data-a="wkNb" data-v="${gid}|${k}" class="${open===k?"on":""}">[ ${l} ]</a>`).join("")}</div>`:""}${panel}</div>`; }
/* 註解：文字裡的 [1] [2]（不用 wiki 語法，編輯時按「＋ 註解」自動放），內容存在 P.n["f.欄位"/"s.段落"] */
const wkFnTok=(o,b)=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,typeof v==="string"?v.replace(/\[(\d+)\]/g,(m,i)=>`\u0002${b}.${k}|${i}\u0003`):v]));
const wkFnStrip=v=>String(v||"").replace(/\u0002[^\u0003]*\u0003/g,"");
let WKFN=[];
function wkFnDone(html,P){ WKFN=[]; const N=P.n||{}; html=html.replace(/\u0002([^|\u0003]+)\|(\d+)\u0003/g,(m,k,i)=>{ const t=(N[k]||[])[i-1]; if(!t) return ""; WKFN.push(t); const n=WKFN.length; return `<sup class="wk-fn" data-a="wkFn" data-v="${n}">[${n}]</sup>`; });
  return WKFN.length?html.replace(/<\/article>$/,`<div class="wk-fns">${WKFN.map((t,i)=>`<p><a data-a="wkFn" data-v="${i+1}">[${i+1}]</a> ${wkTxt(t,[],"")}</p>`).join("")}</div></article>`):html; }
function wkViewG(id){ const ctx=wkCtx(id); if(ctx.isM){ const mc=wkMCols(id); if(mc) ctx.col=mc[0]; }   /* 成員頁：成員自己選的顏色（沒選＝團代表色）；名片仍用團代表色 */ const {gid,g,mem,key,A,col,isM,isSolo,person}=ctx, P=wkPage(id), can=wkCanEdit(id);
  if(ui.wkEd&&ui.wkEd.startsWith(id+"#")&&can) return wkSecEditor(id,ui.wkEd.slice(id.length+1),person,{...P,...wkStg(id)},isM);
  return wkFnDone(wkViewG2(id,ctx,P,can),P); }
function wkViewG2(id,ctx,P,can){ const {gid,g,mem,key,A,col,isM,isSolo,person}=ctx, F=wkFnTok(P.f,"f"), T=wkFnTok(wkT(P),"s");
  const mc=isM?wkMCols(id):null, cs=mc||wkCols(gid,gTheme(gid)), sol=isSolo||mc?`;--wth:${cs[0]};--wtt:${cs[1]&&wkCr(cs[0],cs[1])>=3?cs[1]:wkInk(cs[0])};--wc:${cs[1]||cs[0]}`:"";
  const name=isM?MEMBERS[key].name:g.name, lastSong=A.songs[A.songs.length-1], firstSong=A.songs[0];
  const photo=P.photo||(person?mPhoto(key):gPhoto(gid));
  const hero=!person&&photo?`<figure class="wkg-hero" data-src="${esc(photo)}" style="${wkWc(col)}${WKHC[photo]?`;--hc:${WKHC[photo][0]};--hct:${WKHC[photo][1]}`:""}"><span style="background-image:url('${esc(photo)}')"></span><figcaption><span>${mem.map(x=>`<a data-a="wkGo" data-v="m:${x}">${esc((wkPage("m:"+x).f||{}).kname||MEMBERS[x].name)}</a>`).join(" · ")}</span>${(()=>{ return wkCapHtml(P,lastSong); })()}</figcaption></figure>`:"";
  const sm=l=>!/本名|韓文/.test(l), row=(l,v)=>{ if(!v) return ""; const B=String(v).trim().split(/\n\s*\n/).map(b=>b.split("\n").map(x=>wkFmtL(x,sm(l))).join("\n")); return `<tr><th>${l}</th><td${B.length>1?` class="wk-tdm"`:""}>${B.map(b=>B.length>1?`<div>${b.split("\n").join("<br>")}</div>`:b.split("\n").join("<br>")).join("")}</td></tr>`; }, d=A.debut, dd=d?wkDays(d):0;
  /* 12/7 出道日用核准的出道申請上的出道日（以前用的是團體建立的日子）；旁邊放出道專輯名，沒有專輯才放出道曲 */
  let dx=null; try{ dx=getDebut().filter(x=>x.gid===gid&&x.status==="ok"&&x.day).sort((a,b)=>a.day-b.day)[0]||null; }catch(e){} const dTs=dx?dx.day:d, dd2=dTs?wkDays(dTs):0, dAlb=dx&&((dx.pr||{}).album||"").trim();
  const debutRow=dTs?`${wkYmd(dTs)}${dAlb||firstSong?` <span class="wk-chip f">${esc(dAlb||firstSong.title)}</span>`:""}<br><small>${dd2<0?`（出道前 D-${-dd2}）`:`（出道第 +${dd2} 天，${Math.floor(dd2/365)} 週年）`}</small>`:"";
  const debutRow0=d?`${wkYmd(d)}${firstSong?` <span class="wk-chip f">${esc(firstSong.title)}</span>`:""}<br><small>（出道第 +${dd} 天，${Math.floor(dd/365)} 週年）</small>`:"";
  const linkRow=ui.wkLk===id?`<a class="wk-ln" data-a="wkCm" data-v="${gid}">社群頁</a> · <a class="wk-ln" data-a="wkLinks" data-v="${id}">[ 收合 ]</a>`:`<a class="wk-ln" data-a="wkLinks" data-v="${id}">[ 展開・收合 ]</a>`;
  const birth=F.birth||F.bday;
  const infoRows=person?(isM?WKS_FM():WKS_F).map(([k,l])=>{ if(k==="birth") return row("出生",birth||F.bplace?`${birth?`${wkDot(birth)}${wkAge(birth)!==""?`（${wkAge(birth)}歲）`:""}`:""}${birth&&F.bplace?"\n\n":""}${F.bplace?esc(F.bplace):""}`:""); if(k==="bplace") return ""; if(k==="pos") return ""; if(k==="co") return row(l,esc(F[k]||(isM?(wkPage("g:"+gid).f||{}).co||"":"")))+(isM?row("所屬",`<a class="wk-ln" data-a="wkGo" data-v="g:${gid}">${esc(g.name)}</a>`)+row("隊內位置",F.pos?esc(F.pos):"")+row("出道",debutRow):row("出道",debutRow)); if(k==="fan") return row(l,F.fan?`<span class="wk-pill" style="${wkPillCss(cs)}">${esc(F.fan)}</span>`:""); return row(l,esc(F[k]||"")); }).join("")+row("簽名",(()=>{ const sig=Object.values(S.get("daisuki_cafe",{})||{}).filter(c=>c&&c.mid===key&&c.art&&c.art.sig).map(c=>c.art.sig).pop(); return sig&&typeof cfImg==="function"?`<span class="wk-sig">${cfImg(sig,"sig")}</span>`:""; })())
    :row("出道日",debutRow)+row("出道作品",firstSong?`<span class="wk-chip f">${esc(firstSong.title)}</span>`:"")+WKG_F.map(([k,l])=>row(l,k==="fan"&&F.fan?`<span class="wk-pill" style="${wkPillCss(cs)}">${esc(F.fan)}</span>`:k==="leader"&&F.leader?wkTxt(F.leader,[],id):esc(F[k]||""))).join("");
  const head=isM?`<b>${esc(F.kname||name)}</b><small>${esc(F.kname?name.toUpperCase():"")}</small>`:isSolo?`<b>${esc(name)}</b><small>${esc(F.kname||"")}</small>`:`<div class="wkg-top">${P.logo?`<img class="wkg-logo" src="${esc(wkLg(P.logo))}" alt=""><i></i>`:""}<span><b>${esc(g.name)}</b><small>${esc(F.kname||"")}</small></span></div>`;
  const wcF=isSolo||mc?(cs[1]||cs[0]):col, wci=/^#[0-9a-f]{6}$/i.test(wcF||"")?wkInk(wcF):"#fff";   /* 12/15 出道作品的小標籤：字色照底色自動黑／白，淺色不會看不到 */
  const info=`<table class="wk-info2${isSolo||mc?" solo":""}" style="${wkWc(col)}${sol};--wci:${wci}"><tr><td colspan="2" class="wk-ih2">${head}</td></tr>${person&&photo?`<tr><td colspan="2" class="wk-iph2"><span style="background-image:url('${esc(photo)}')"></span></td></tr>`:""}${infoRows}${row("連結",linkRow)}</table>${can?`<p class="wk-ie"><a data-a="wkEditS" data-v="${id}#info">[編輯]</a></p>`:""}`;
  const SS=wkSecs(ctx), fold=ui.wkFold||{}, toc=[], body=[], empty=[];
  const txt=k=>{ const v=(T[k]||"").trim(); if(!v) return ""; if(k==="tr"||k==="pre") return `<ul>${v.split("\n").filter(x=>x.trim()).map(x=>`<li>${wkTxt(x.replace(/^[-・*]\s*/,""),[],id)}</li>`).join("")}</ul>`; return `<p>${wkTxt(v,[],id)}</p>`; };
  const secHtml=(n,k,t,lv,kids="")=>{ const own=txt(k), auto=WK_AUTO.has(k)&&!(k==="ov"&&(own||T.ovq))?wkAutoSec(k,ctx):"",   /* 12/7 概要自己寫了（引言或內容）就不要再放自動那段，不然會重複 */ q=k==="ov"&&T.ovq?`<blockquote class="wk-q">${esc(T.ovq)}</blockquote>`:"", ed=can&&(!WK_AUTO.has(k)||WK_ED.has(k))?`<a class="wk-ed1" data-a="wkEditS" data-v="${id}#${k}">[編輯]</a>`:"";
    /* 11/23 子標題（2.1）放進主標題（2.）的內容裡：收合主標題時子標題一起收；子標題自己也能單獨收合。藍色編號點了回到目錄 */
    return `<section class="wk-s lv${lv} ${fold[id+k]?"fold":""}" data-k="${k}" data-fk="${esc(id+k)}"><h2><i class="wk-ar" data-a="wkFold" data-v="${id+k}">⌄</i><span class="wk-no" data-a="wkTocBack">${n}.</span> ${t}${ed}</h2><div class="wk-sc">${q}${auto}${own}${kids}</div></section>`; };
  const tocA=(n,k,t,lv)=>toc.push(`<a data-a="wkToK" data-v="${k}" class="lv${lv}"><span class="wk-no">${n}.</span> ${t}</a>`);
  let n=0; SS.forEach(([k,t,sub])=>{ if(!wkSecOn(ctx,P,[k,t,sub])){ if(can&&(!WK_AUTO.has(k)||WK_ED.has(k))) empty.push([k,t]); (sub||[]).forEach(([k2,t2])=>{ if(can&&(!WK_AUTO.has(k2)||WK_ED.has(k2))) empty.push([k2,t2]); }); return; }
    n++; tocA(n,k,t,1); let j=0; const kids=[]; (sub||[]).forEach(([k2,t2])=>{ if(wkHas(ctx,P,k2)){ j++; tocA(`${n}.${j}`,k2,t2,2); kids.push(secHtml(`${n}.${j}`,k2,t2,2)); } else if(can&&(!WK_AUTO.has(k2)||WK_ED.has(k2))) empty.push([k2,t2]); });
    body.push(secHtml(n,k,t,1,kids.join(""))); });
  const cats=[g.name,d?new Date(d).getFullYear()+"年出道":"",isM?wkFnStrip(F.pos):isSolo?"SOLOIST":mem.length===2?"二人組":`${mem.length}人組`,wkFnStrip(F.co)].filter(Boolean);
  const H=P.hist||[];
  if(ui.wkJ&&ui.wkJ.id===id){ const k=ui.wkJ.k; ui.wkJ=null; setTimeout(()=>{ const s=document.querySelector(`.wk-s[data-k="${k}"]`); if(s) s.scrollIntoView({block:"start"}); },60); }
  return `<article class="wk-doc wk-g"${ctx.hsrc?` data-hsrc="${esc(ctx.hsrc)}"`:""}>
    <h1 class="wk-t">${esc(name)}</h1>${wkFanView()?"":`<p class="wk-upd2">最近修改時間：${P.ts?`${ymd(P.ts)} ${timeHM(P.ts)}`:"—"}<a data-a="wkHist" data-v="${id}">歷史</a></p>`}
    <div class="wk-cat2 ${ui.wkCat===id?"open":""}"><span>分類：${cats.map(c=>`<a class="wk-ln">${esc(c)}</a>`).join(" | ")}</span><button data-a="wkCat" data-v="${id}">${ui.wkCat===id?"收合":"更多"}</button></div>
    ${ui.wkH===id&&!wkFanView()?`<div class="wk-hist"><b>修改紀錄</b>${H.length?H.slice().reverse().map(h=>`<p><span>${ymd(h.ts)} ${timeHM(h.ts)}</span> ${esc(h.n||"")} <em class="${h.d>=0?"p":"m"}">(${h.d>=0?"+":""}${h.d})</em></p>`).join(""):`<p>還沒有修改紀錄</p>`}</div>`:""}
    ${wkNavbox(ctx)}${hero}${info}
    ${toc.length?`<div class="wk-toc2 ${ui.wkTocC?"fold":""}" id="wkToc"><b data-a="wkTocT">目錄<i>⌄</i></b>${toc.join("")}</div>`:""}
    ${body.join("")}
    ${empty.length?`<div class="wk-add"><b>還沒寫的段落</b>${empty.map(([k,t])=>`<a data-a="wkEditS" data-v="${id}#${k}">＋ ${t}</a>`).join("")}</div>`:""}</article>`; }
function wkNtRows(key,txt,N){ const nums=[...new Set([...String(txt||"").matchAll(/\[(\d+)\]/g)].map(m=>+m[1]))].sort((a,b)=>a-b);
  return nums.map(i=>`<label class="wk-nt"><span>註解 ${i}</span><input data-nk="${key}" data-i="${i}" maxlength="300" value="${esc((N[i]!=null?N[i]:"")||"")}" placeholder="輸入文字"></label>`).join(""); }
const wkNtUI=(key,txt,P)=>`<div class="wk-nts" data-for="${key}">${wkNtRows(key,txt,Object.fromEntries(((P.n||{})[key]||[]).map((t,i)=>[i+1,t])))}</div><button type="button" class="wk-fnadd" data-a="wkFnAdd" data-v="${key}">＋ 註解</button>`;
function wkSecEditor(id,k,isSolo,P,isM){ const F={...(P.f||{})}, T=wkT(P), nm=k==="info"?"資料框":((isSolo?WKS_S:WKG_S).flatMap(([a,b,s])=>[[a,b],...(s||[])]).find(x=>x[0]===k)||[k,k])[1];
  if(F.bday&&!F.birth&&/^\d{4}-\d{2}-\d{2}$/.test(F.bday)) F.birth=F.bday;
  const fields=isSolo?(isM?WKS_FM():[...WKS_F,["capt","照片說明"]]):[...WKG_F,["capt","團體照說明"]];
  const body=k==="mem"?`<div class="wk-upl">${grpMembers(id.slice(2)).map(x=>{ const u=(P.mph||{})[x]; return `<div class="wk-upi"><span style="${u?`background-image:url('${esc(u)}')`:`background:${grad(MEMBERS[x].g||0)}`}"></span><b>${esc(MEMBERS[x].name)}</b><label class="btn btn-soft">${u?"換照片":"上傳照片"}<input type="file" accept="image/*" class="wk-up" data-v="${id}" data-m="${x}" hidden></label><button type="button" class="wk-mia" data-a="wkMiT" aria-label="展開"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="wk-mi" hidden><label><span>生日</span><input type="date" data-mi="${x}|birth" value="${esc(((P.mi||{})[x]||{}).birth||"")}"></label><label><span>國籍</span><input data-mi="${x}|nat" maxlength="20" value="${esc(((P.mi||{})[x]||{}).nat||"")}" placeholder="輸入文字"></label><label><span>隊內位置</span><input data-mi="${x}|pos" maxlength="30" value="${esc(((P.mi||{})[x]||{}).pos||"")}" placeholder="輸入文字"></label></div></div>`; }).join("")}</div>`
    :k==="pics"?`<div class="wk-upl">${wkPicsOf(id).map((p,i)=>`<div class="wk-upi"><span style="background-image:url('${esc(p.u)}')"></span><label class="field"><input data-pc="${i}" maxlength="40" value="${esc(p.t||"")}" placeholder="輸入文字"></label><button class="wk-del" data-a="wkPicDel" data-v="${id}|${i}" aria-label="刪除">${XI}</button></div>`).join("")}</div><label class="btn btn-soft btn-block">＋ 加照片<input type="file" accept="image/*" class="wk-up" data-v="${id}" data-m="" hidden></label>`
    :k==="info"?`<p class="wk-tip">這裡寫的是角色的設定，不是玩家本人。</p><div class="wk-ef">${[["kname",id.startsWith("g:")&&!(groupOf(id.slice(2))||{}).solo?"韓文團名":"韓文藝名"],...fields].map(([f,l,ty])=>`<div class="wk-fld"><label><span>${l}</span>${ty==="date"?`<input data-k="f.${f}" type="date" value="${esc(F[f]||"")}">`:`<textarea class="wk-ta" data-k="f.${f}" rows="1" maxlength="600" placeholder="輸入文字">${esc(F[f]||"")}</textarea>`}</label>${ty==="date"?"":wkNtUI("f."+f,F[f],P)}</div>`).join("")}</div>
      ${`<div class="wk-cols"><span>代表色</span>${[1,2,3].map(i=>{ const v=F["c"+i]||(i===1?gTheme(isM?(MEMBERS[id.slice(2)]||{}).group:id.slice(2)):""); return v?`<span class="wk-col"><input type="color" data-k="f.c${i}" value="${esc(v)}">${i>1?`<button type="button" data-a="wkColX" aria-label="拿掉">${XI}</button>`:""}</span>`:""; }).join("")}${F.c3?"":`<button type="button" class="wk-fnadd" data-a="wkColAdd">＋ 加顏色</button>`}</div>`}
      <div class="wk-up3">${[isM?null:["logo","團名旁邊的 Logo",`id="wkLogo" data-v="${id}"`],["photo",id.startsWith("g:")&&!isSolo?"團體照（資料框上面）":"資料框的大照片",`id="wkPhoto" data-v="${id}"`],id.startsWith("g:")?["alogo","照片下面的專輯 Logo",`class="wk-up" data-v="${id}" data-m="" data-al="1"`]:null].filter(Boolean).map(([k,l,att])=>`<div class="wk-u3"><span class="wk-u3p${k!=="photo"?" lg":""}">${P[k]?`<img src="${esc(P[k])}" alt="">`:""}</span><b>${l}</b><label class="btn btn-soft btn-sm">${P[k]?"換":"上傳"}<input type="file" accept="image/*" ${att} hidden></label></div>`).join("")}</div>`
    :`${k==="ov"?`<label class="wk-ea"><span>引言（可不填）</span><input data-k="s.ovq" maxlength="80" value="${esc(T.ovq||"")}" placeholder="輸入文字"></label>`:""}<label class="wk-ea"><span>${k==="tr"||k==="pre"?"一行一條":"內容"}</span><textarea data-k="s.${k}" rows="8" maxlength="4000" placeholder="輸入文字">${esc(T[k]||"")}</textarea></label>${wkNtUI("s."+k,T[k],P)}`;
  return `<article class="wk-doc wk-ed"><div class="wk-th"><h1>${esc(wkName(id))} <small>(編輯：${nm})</small></h1></div><p class="wk-tip">直接打字就好，提到其他藝人的名字會自動變成連結。</p>${body}
    <div class="ls-btns"><button class="btn btn-soft" data-a="wkCancel">取消</button><button class="btn btn-main" data-a="wkSaveS" data-v="${id}">儲存</button></div></article>`; }
function wkSaveS(id){ if(!wkCanEdit(id)) return; const all=wkAll(), P={...(all[id]||{}),...(ui.wkStg&&ui.wkStg.id===id?ui.wkStg.o:{})}, F={...(P.f||{})}, T={...wkT(P)}, vals=[];
  document.querySelectorAll(".wk-ed [data-k]").forEach(el=>{ const [b,k]=el.dataset.k.split("."), v=el.value.trim(); vals.push(v); (b==="f"?F:T)[k]=v; if(!v) delete (b==="f"?F:T)[k]; });
  const Nn={...(P.n||{})}; document.querySelectorAll(".wk-ed .wk-nts").forEach(b=>{ const key=b.dataset.for, arr=[]; b.querySelectorAll("[data-nk]").forEach(x=>{ arr[+x.dataset.i-1]=x.value.trim(); vals.push(x.value.trim()); }); if(arr.some(Boolean)) Nn[key]=[...arr].map(x=>x||""); else delete Nn[key]; });
  if(Object.keys(Nn).length) P.n=Nn; else delete P.n;
  if(document.querySelector(".wk-ed .wk-cols")){ const cv=[...document.querySelectorAll(".wk-ed .wk-cols input")].map(x=>x.value); ["c1","c2","c3"].forEach((k,i)=>{ if(cv[i]) F[k]=cv[i]; else delete F[k]; }); }
  if(document.querySelector(".wk-ed [data-mi]")){ const mi={...(P.mi||{})}; document.querySelectorAll(".wk-ed [data-mi]").forEach(el=>{ const [x,k]=el.dataset.mi.split("|"); mi[x]={...(mi[x]||{})}; if(el.value.trim()) mi[x][k]=el.value.trim(); else delete mi[x][k]; }); P.mi=mi; }
  if(document.querySelector(".wk-ed [data-pc]")||Array.isArray(P.pics)){ P.pics=wkPicsOf(id).map((x,i)=>{ const el=document.querySelector(`.wk-ed [data-pc="${i}"]`); return el?{...x,t:el.value.trim()}:x; }); }
  if(!isAdminAcct()&&vals.some(x=>x&&banBlock(x))) return;
  const len=o=>JSON.stringify([o.f||{},o.s||{}]).length, dl=len({f:F,s:T})-len(P); delete P.ov; delete P.hi; delete P.tr; if(F.birth) delete F.bday;
  Object.assign(P,{f:F,s:T,ts:Date.now(),by:myEmail()}); P.hist=[...(P.hist||[]),{ts:Date.now(),n:ME.name||myEmail(),d:dl}].slice(-20);
  all[id]=P; S.set(WK_KEY,all); wkDraftDrop(); ui.wkEd=null; ui.wkSnap=null; ui.wkStg=null; render(); toast("已儲存"); }
document.addEventListener("change",async e=>{ const t=e.target; if(t.id!=="wkLogo"&&t.id!=="wkPhoto") return; const f=t.files&&t.files[0], id=t.dataset.v; t.value=""; if(!f||!wkCanEdit(id)) return;
  try{ const isLogo=t.id==="wkLogo", pg=wkPage(id), cr=await cropImg(f,isLogo?{free:true,png:true,max:800}:{ratio:id.startsWith("m:")||(groupOf(id.slice(2))||{}).solo?3/4:4/3}); if(!cr) return;   /* 放圖都先裁切 */
    const {blob}=isLogo?{blob:await logoCutBlob(cr)}:await prepPhoto(cr), mid="wk_"+(t.id==="wkLogo"?"logo_":"ph_")+Date.now().toString(36); let url=await hbImgUrl(mid,blob); if(!url) url=await new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(blob); });
    wkStg(id)[t.id==="wkLogo"?"logo":"photo"]=url; wkKeepRender(); wkDraftSave(); toast("放好了，按「儲存」才會更新到頁面"); }catch(err){ toast("這張圖片讀不出來"); } });
/* 浮動列（取代 App 導覽列）、右邊的目錄／上下按鈕、往下滑時底部的頁名膠囊 */
const wkFloat=id=>`<div class="wk-fbar"><button data-a="wkRand" aria-label="隨機文件">⤮</button><label><span>🔍</span><input id="wkQ2" placeholder="SKpedia 搜尋" autocomplete="off"></label><button data-a="wkMenu" aria-label="選單">☰</button></div>
  ${id?`<div class="wk-side"><button data-a="wkTocGo" aria-label="目錄">☰</button><span><button data-a="wkTop" aria-label="最上面">↑</button><button data-a="wkBot" aria-label="最下面">↓</button></span></div><div class="wk-pillname">${esc(wkName(id))}</div>`:""}`;
function wkIds(){ return [...GROUPS.map(g=>"g:"+g.id),...Object.keys(MEMBERS).filter(k=>!MEMBERS[k].official&&k!=="tdm_m"&&groupOf(MEMBERS[k].group)).map(k=>"m:"+k)]; }
addEventListener("scroll",()=>{ const p=document.querySelector(".wk-pillname"); if(p) p.classList.toggle("on",window.scrollY>320); },{passive:true});
/* 首頁：大搜尋框＋最近修改＋全部藝人 */
function wkHome(){ const q=nz(ui.wkQ||""), all=wkAll();
  const ids=[...GROUPS.map(g=>"g:"+g.id),...Object.keys(MEMBERS).filter(k=>!MEMBERS[k].official&&k!=="tdm_m"&&groupOf(MEMBERS[k].group)).map(k=>"m:"+k)];
  const hit=q?ids.filter(id=>nz(wkName(id)).includes(q)):[];
  const recent=Object.keys(all).filter(id=>all[id].ts&&ids.includes(id)).sort((a,b)=>all[b].ts-all[a].ts).slice(0,10);
  return `<div class="wk-home"><div class="wk-logo">SK<b>pedia</b></div>
    <label class="wk-search"><input id="wkQ" value="${esc(ui.wkQ||"")}" placeholder="輸入文字" autocomplete="off"></label>
    ${q?`<div class="wk-box"><b>搜尋結果</b>${hit.length?hit.map(id=>`<a class="wk-ln" data-a="wkGo" data-v="${id}">${esc(wkName(id))}</a>`).join(""):`<p class="wk-empty">找不到</p>`}</div>`:""}
    ${wkFanView()?"":`<div class="wk-box"><b>最近修改</b>${recent.length?recent.map(id=>`<a class="wk-ln" data-a="wkGo" data-v="${id}">${esc(wkName(id))}<small>${ago(all[id].ts)}</small></a>`).join(""):`<p class="wk-empty">還沒有人修改</p>`}</div>`}
    <div class="wk-box"><b>全部文件</b>${GROUPS.map(g=>`<p class="wk-gl"><a class="wk-ln" data-a="wkGo" data-v="g:${g.id}">${esc(g.name)}</a>${g.solo?"":`：${grpMembers(g.id).map(x=>`<a class="wk-ln" data-a="wkGo" data-v="m:${x}">${esc(MEMBERS[x].name)}</a>`).join("・")}`}</p>`).join("")}</div></div>`; }
/* 代表色（1～3 個，資料框編輯裡選；沒選用團代表色）：粉絲名 1 色實色、多色漸層；SOLOIST 頁第一色當底、第二色當字 */
const wkMCols=id=>{ const F=wkPage(id).f||{}, c=[F.c1,F.c2,F.c3].filter(x=>/^#[0-9a-f]{6}$/i.test(x||"")); return c.length?c:null; };
const wkCols=(gid,col)=>{ const F=wkPage("g:"+gid).f||{}, c=[F.c1,F.c2,F.c3].filter(x=>/^#[0-9a-f]{6}$/i.test(x||"")); return c.length?c:[col]; };
/* 1/2 她：淺色模式的字看不到（米黃的字放在白底上）→ 代表色拿來「寫字」時，淺色、深色模式各算一個看得清楚的；太淺的黃色、灰白壓深會變土，直接用黑（深色模式用白） */
const wkLum=h=>{ const n=parseInt(h.slice(1),16); return [n>>16,n>>8&255,n&255].map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0); };
const wkCr=(a,b)=>{ const x=wkLum(a), y=wkLum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
function wkRead(h,bg,ink){ if(!/^#[0-9a-f]{6}$/i.test(h||"")) return ink; if(wkCr(h,bg)>=4.5) return h; const n=parseInt(h.slice(1),16), c=[n>>16,n>>8&255,n&255], mx=Math.max(...c), mn=Math.min(...c), lt=wkLum(bg)>.5, hx=a=>"#"+a.map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
  if(lt&&(mx-mn<28||c[2]===mn&&c[1]>c[0]*.8)) return ink;   /* 灰白、黃、黃綠 */
  for(let t=.05;t<=1;t+=.05){ const q=hx(c.map(v=>lt?Math.max(0,mx-(mx-v)*(1+t*2.6))*(1-t*.7):v+(255-v)*t)); if(wkCr(q,bg)>=4.5) return q; } return ink; }
const wkWc=c=>`--wc:${c};--wcl:${wkRead(c,"#F5F5F5","#26242C")};--wcd:${wkRead(c,"#2A2B30","#F1EFF6")};--wci:${/^#[0-9a-f]{6}$/i.test(c||"")?wkInk(c):"#fff"}`;
const wkInk=h=>{ const n=parseInt(h.slice(1),16), L=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255; return L>.6?"#1D1A24":"#fff"; };
/* 12/15 改：原本 RGB 直接乘 .72，淺色（米黃、淺粉）會變成灰灰土土的 → 改成保留色相和飽和度，只把亮度降一點 */
const wkDark=h=>{ const n=parseInt(h.slice(1),16); let r=(n>>16)/255, g=(n>>8&255)/255, b=(n&255)/255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn; let H=0, L=(mx+mn)/2, S=d?d/(1-Math.abs(2*L-1)):0;
  if(d){ H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; H*=60; if(H<0) H+=360; }
  L=L>.85?L-.14:L>.5?L-.1:Math.max(.12,L-.06); S=Math.min(1,S*(L>.6?1.15:1));
  const C=(1-Math.abs(2*L-1))*S, X=C*(1-Math.abs(H/60%2-1)), m=L-C/2, q=[[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][Math.floor(H/60)%6];
  return "#"+q.map(v=>Math.round((v+m)*255).toString(16).padStart(2,"0")).join(""); };   /* 單色：比欄位色深一點（Namuwiki 的粉絲名） */
const wkPillCss=c=>{ const bg=c.length>1?c:[wkDark(c[0])]; return `background:${bg.length>1?`linear-gradient(90deg,${bg.join(",")})`:bg[0]};color:${wkInk(bg[Math.floor(bg.length/2)])}`; };
/* 團體照那一欄：從照片抓主色（像 Namuwiki 用回歸封面的顏色）；抓不到就用團代表色 */
const WKHC={};
function wkHeroCol(){ const us=new Set([...document.querySelectorAll("[data-src],[data-hsrc]")].map(el=>el.dataset.src||el.dataset.hsrc)); us.forEach(wkHc1); }   /* 每張照片各自抓主色 */
function wkHc1(u){ if(!u||WKHC[u]!==undefined) return;
  WKHC[u]=null; const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>{ try{ const c=document.createElement("canvas"); c.width=c.height=24; const x=c.getContext("2d"); x.drawImage(im,0,0,24,24); const d=x.getImageData(0,0,24,24).data; let r=0,g=0,b=0,n=0;
    for(let i=0;i<d.length;i+=4){ const R=d[i],G=d[i+1],B=d[i+2], mx=Math.max(R,G,B), mn=Math.min(R,G,B); const w=1+(mx-mn)/32; r+=R*w; g+=G*w; b+=B*w; n+=w; }   /* 鮮豔的像素比重高 */
    r/=n; g/=n; b/=n; const L=(.299*r+.587*g+.114*b)/255; WKHC[u]=[`rgb(${r|0},${g|0},${b|0})`,L>.6?"#1D1A24":"#fff"];
    document.querySelectorAll(`[data-src="${CSS.escape(u)}"]`).forEach(el=>{ el.style.setProperty("--hc",WKHC[u][0]); el.style.setProperty("--hct",WKHC[u][1]); });
    document.querySelectorAll(`[data-hsrc="${CSS.escape(u)}"]`).forEach(el=>el.style.setProperty("--hc",WKHC[u][0])); }catch(e){} }; im.src=u; }   /* 成員頁：抓到團體照顏色後換框線色 */
function viewWiki(id){ setTimeout(wkHeroCol,0); setTimeout(wkDraftApply,0); if(id&&id.startsWith("m:")){ const m=MEMBERS[id.slice(2)]; if(m&&groupOf(m.group).solo) id="g:"+m.group; } if(id&&id.startsWith("n:")&&id.indexOf("/")<0&&typeof npcGid==="function") id="g:"+npcGid(id.slice(2));   /* 虛擬歌手的團體頁＝真的團體頁 */
  const ok=id&&wkOk(id); return `<main class="page wk">${ok?(id.startsWith("n:")?npcWkView(id):wkViewG(id)):wkHome()}${wkFloat(ok?id:null)}</main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!/^wk[A-Z]/.test(t.dataset.a)) return; const a=t.dataset.a, v=t.dataset.v;
  if(a==="wkGo"){ ui.wkEd=null; ui.wkH=null; ui.wkNb=null; navTo(wkHash(v)); window.scrollTo(0,0); }
  else if(a==="wkEdit"){ ui.wkEd=v; render(); ui.wkSnap=wkFormVal(); window.scrollTo(0,0); }
  else if(a==="wkCancel") wkLeave();
  else if(a==="wkSave") wkSaveS(v);
  else if(a==="wkHist"){ ui.wkH=ui.wkH===v?null:v; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="wkFold"){ ui.wkFold=ui.wkFold||{}; ui.wkFold[v]=!ui.wkFold[v]; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="wkEditS"){ ui.wkEd=v; ui.wkStg=null; render(); ui.wkSnap=wkFormVal(); window.scrollTo(0,0); }
  else if(a==="wkSaveS") wkSaveS(v);
  else if(a==="wkNb"){ ui.wkNb=ui.wkNb===v?null:v; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="wkJump"){ const [g2,k]=v.split("|"), to="g:"+g2; ui.wkNb=null; if(route().id===to){ const s=document.querySelector(`.wk-s[data-k="${k}"]`); if(s) s.scrollIntoView({behavior:"smooth",block:"start"}); } else { ui.wkJ={id:to,k}; navTo(wkHash(to)); } }
  else if(a==="wkCat"){ ui.wkCat=ui.wkCat===v?null:v; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="wkLinks"){ ui.wkLk=ui.wkLk===v?null:v; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="wkCm"){ navTo(route().role==="artist"?"#/artist?tab=foc":"#/fan/grp?id="+encodeURIComponent(v)); }
  else if(a==="wkTocT"){ ui.wkTocC=!ui.wkTocC; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="wkToK"){ let s=document.querySelector(`.wk-s[data-k="${v}"]`); if(!s) return; const F=[...document.querySelectorAll(".wk-s.fold")].filter(x=>x===s||x.contains(s));   /* 收起來的主標題裡的子標題：先展開再跳 */
    if(F.length){ ui.wkFold=ui.wkFold||{}; F.forEach(x=>{ ui.wkFold[x.dataset.fk]=false; }); const y=window.scrollY; render(); window.scrollTo(0,y); s=document.querySelector(`.wk-s[data-k="${v}"]`); }
    if(s) s.scrollIntoView({behavior:"smooth",block:"start"}); }
  else if(a==="wkTocBack"){ if(ui.wkTocC){ ui.wkTocC=false; const y=window.scrollY; render(); window.scrollTo(0,y); } const t=document.getElementById("wkToc"); if(t) t.scrollIntoView({behavior:"smooth",block:"start"}); }
  else if(a==="wkFn"){ document.querySelectorAll(".wk-fnpop").forEach(x=>x.remove()); const t=WKFN[+v-1]; if(!t) return; const r=e.target.getBoundingClientRect(), d=document.createElement("div"); d.className="wk-fnpop";
    d.innerHTML=`<p><b>[${v}]</b> ${wkTxt(t,[],"")}</p><button data-a="wkFnX">關閉</button>`; document.querySelector("main.wk").appendChild(d);   /* 跟 Namuwiki 一樣：從被點的字上方跳出 */
    const h=d.offsetHeight, gap=Math.min(110,Math.max(16,r.top-h-70)); if(r.top-h-gap>60) d.style.bottom=(innerHeight-r.top+gap)+"px"; else d.style.top=(r.bottom+16)+"px"; }
  else if(a==="wkFnX"){ document.querySelectorAll(".wk-fnpop").forEach(x=>x.remove()); }
  else if(a==="wkFnAdd") wkFnAdd(v);
  else if(a==="wkColAdd"){ const b=document.querySelector(".wk-cols"), n=b.querySelectorAll("input").length; if(n>=3) return; const sp=document.createElement("span"); sp.className="wk-col"; sp.innerHTML=`<input type="color" value="#1D1A24"><button type="button" data-a="wkColX" aria-label="拿掉">${XI}</button>`; e.target.before(sp); if(n+1>=3) e.target.remove(); }
  else if(a==="wkMiT"){ const r=e.target.closest(".wk-upi"), m=r.querySelector(".wk-mi"); m.hidden=!m.hidden; r.querySelector(".wk-mia").classList.toggle("on",!m.hidden); }
  else if(a==="wkColX"){ e.target.closest(".wk-col").remove(); }
  else if(a==="wkPicDel"){ const [id,i]=v.split("|"); { const pics=wkPicsOf(id).map((x,j)=>{ const el=document.querySelector(`.wk-ed [data-pc="${j}"]`); return el?{...x,t:el.value.trim()}:x; }); wkStg(id).pics=pics.filter((x,j)=>j!==+i);
    const y=window.scrollY, snap=ui.wkSnap; render(); ui.wkSnap=snap; window.scrollTo(0,y); } }
  else if(a==="wkShX"){ const sh=document.querySelector(".wk-sheet"); if(sh) sh.remove(); }
  else if(a==="wkShare"){ const u=location.href; (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("連結複製好了")).catch(()=>toast("複製不了")); }
  else if(a==="wkTocGo"){ const old=document.querySelector(".wk-tocpop"); if(old){ old.remove(); return; } const t=document.getElementById("wkToc"); if(!t) return;   /* 像 Namuwiki：浮出目錄，點一項就跳過去 */
    const d=document.createElement("div"); d.className="wk-tocpop"; d.innerHTML=`<b>目錄</b>${[...t.querySelectorAll("a")].map(x=>x.outerHTML).join("")}`; document.querySelector("main.wk").appendChild(d);
    const r=(e&&e.target&&e.target.closest('[data-a="wkTocGo"]')||document.querySelector('[data-a="wkTocGo"]')).getBoundingClientRect(); d.style.right=(innerWidth-r.left+8)+"px"; d.style.bottom=(innerHeight-r.top+8)+"px"; }
  else if(a==="wkTop") window.scrollTo({top:0,behavior:"smooth"});
  else if(a==="wkBot") window.scrollTo({top:document.documentElement.scrollHeight,behavior:"smooth"});
  else if(a==="wkRand"){ const L=wkIds(); if(L.length){ ui.wkEd=null; navTo(wkHash(L[Math.floor(Math.random()*L.length)])); window.scrollTo(0,0); } }
  else if(a==="wkMenu"){ const old=document.querySelector(".wk-sheet"); if(old){ old.remove(); return; } const id=route().id, ok=id&&wkOk(id), d=document.createElement("div"); d.className="wk-sheet";
    d.innerHTML=`<div class="wk-shb"><i></i><div class="wk-shtop"><button data-a="wkRand" aria-label="隨機文件">⤮</button><label><input id="wkQ2" placeholder="SKpedia 搜尋" autocomplete="off"></label><button data-a="wkShX" aria-label="收起">⌄</button></div>
      <div class="wk-shchips"><a data-a="wkGo" data-v="">首頁・最近修改</a><a data-a="wkExit">回到 ${route().role==="artist"?"FOC":"FEST"}</a></div>
      ${ok?`<div class="wk-shcard"><b>${esc(wkName(id))}</b><div>${wkCanEdit(id)?`<a data-a="wkEditS" data-v="${id}#info">編輯</a>`:""}${wkFanView()?"":`<a data-a="wkHist" data-v="${id}">歷史</a>`}<a data-a="wkShare">複製連結</a></div></div>`:""}</div>`;
    document.querySelector("main.wk").appendChild(d); }
  else if(a==="wkExit"){ layer.innerHTML=""; navTo(route().role==="artist"?"#/artist?tab=foc":"#/fan?tab=core"); }
  else if(a==="wkTo"){ const s=document.querySelectorAll(".wk-s")[+v]; if(s) s.scrollIntoView({behavior:"smooth",block:"start"}); } });
/* 下方搜尋：打字就跳出符合的藝人／團，點了直接去；按 Enter 去第一個，沒有就到首頁看結果 */
const wkHits=q=>{ q=nz(q||""); return q?wkIds().filter(id=>nz(wkName(id)).includes(q)||nz(((wkPage(id).f||{}).kname)||"").includes(q)).slice(0,8):[]; };
function wkSug(inp){ document.querySelectorAll(".wk-sug").forEach(x=>x.remove()); const L=wkHits(inp.value); if(!inp.value.trim()) return; const d=document.createElement("div"); d.className="wk-sug";
  d.innerHTML=L.length?L.map(id=>`<a data-a="wkGo" data-v="${id}">${esc(wkName(id))}${(wkPage(id).f||{}).kname?`<small>${esc(wkPage(id).f.kname)}</small>`:""}</a>`).join(""):`<p>找不到「${esc(inp.value)}」</p>`;
  const r=inp.getBoundingClientRect(); d.style.bottom=(innerHeight-r.top+14)+"px"; document.querySelector("main.wk").appendChild(d); }
document.addEventListener("input",e=>{ if(e.target.id==="wkQ2") wkSug(e.target); });
document.addEventListener("click",e=>{ const g=document.querySelector(".wk-sug"); if(g&&!e.target.closest("#wkQ2")) setTimeout(()=>g.remove(),0); },true);
document.addEventListener("keydown",e=>{ if(e.target.id!=="wkQ2"||e.key!=="Enter") return; e.preventDefault(); const v=e.target.value, L=wkHits(v); document.querySelectorAll(".wk-sug,.wk-sheet").forEach(x=>x.remove()); e.target.blur();
  ui.wkEd=null; if(L.length){ navTo(wkHash(L[0])); window.scrollTo(0,0); return; } ui.wkQ=v; const h=wkHash(""); if(location.hash===h) render(); else navTo(h); });
document.addEventListener("input",e=>{ if(e.target.id!=="wkQ") return; ui.wkQ=e.target.value; clearTimeout(ui.wkQT); ui.wkQT=setTimeout(()=>{ const p=e.target.selectionStart; render(); const i=document.getElementById("wkQ"); caretBack(i,e.target,p); },250); });

/* 編輯中：取消、返回鍵、左邊緣滑回去，都是回到百科頁；有改東西沒存才問一下 */
const wkFormVal=()=>[...document.querySelectorAll(".wk-ed input,.wk-ed textarea")].map(x=>x.value).join("\u0001");
function wkLeave(){ const go=()=>{ wkDraftDrop(); ui.wkEd=null; ui.wkSnap=null; ui.wkStg=null; render(); window.scrollTo(0,0); };
  if((ui.wkSnap!=null&&wkFormVal()!==ui.wkSnap)||(ui.wkStg&&Object.keys(ui.wkStg.o).length)) ask("還沒儲存，確定要離開嗎？",go,{title:"還沒儲存",ok:"離開"}); else go(); }
document.addEventListener("click",e=>{ if(!ui.wkEd||!document.querySelector(".wk-ed")) return; const b=e.target.closest('[data-a="back"]'); if(!b||layer.contains(b)) return; e.stopPropagation(); e.preventDefault(); wkLeave(); },true);

document.addEventListener("click",e=>{ const sh=document.querySelector(".wk-sheet"); if(sh&&(!e.target.closest(".wk-shb")||e.target.closest(".wk-shchips a,.wk-shcard a,[data-a=wkRand]"))&&!e.target.closest('[data-a="wkMenu"]')) setTimeout(()=>sh.remove(),0); },true);
document.addEventListener("click",e=>{ const f=document.querySelector(".wk-fnpop"); if(f&&!e.target.closest(".wk-fnpop")&&!e.target.closest('[data-a="wkFn"]')) f.remove(); },true);
document.addEventListener("click",e=>{ const p=document.querySelector(".wk-tocpop"); if(p&&!e.target.closest('[data-a="wkTocGo"]')) setTimeout(()=>p.remove(),0); },true);

/* 編輯：＋ 註解 → 在游標位置放 [n]，下面多一格；刪掉 [n] 那格也消失，離開輸入框時號碼重排 */
document.addEventListener("focusout",e=>{ const t=e.target; if(t.matches&&t.matches(".wk-ed [data-k]")) t._s=t.selectionEnd; });
const WKNC={};   /* 暫存：整段刪掉再打回來，註解還在 */
function wkNtVals(key){ const o={...(WKNC[key]||{})}; document.querySelectorAll(`.wk-nts[data-for="${key}"] [data-nk]`).forEach(x=>o[x.dataset.i]=x.value); return o; }
function wkNtSync(el,renum){ const key=el.dataset.k, box=document.querySelector(`.wk-nts[data-for="${key}"]`); if(!box) return; let o=wkNtVals(key);
  if(renum){ const map={}, o2={}; let n=0; const nv=el.value.replace(/\[(\d+)\]/g,(m,i)=>{ n++; o2[n]=o[i]!=null?o[i]:""; return `[${n}]`; }); if(nv!==el.value){ el.value=nv; } o=o2; }
  WKNC[key]=o; const want=[...new Set([...el.value.matchAll(/\[(\d+)\]/g)].map(m=>m[1]))].sort((a,b)=>a-b).join(), have=[...box.querySelectorAll("[data-nk]")].map(x=>x.dataset.i).join();
  if(want===have&&!renum) return; if(want===have&&renum&&[...box.querySelectorAll("[data-nk]")].every(x=>x.value===(o[x.dataset.i]||""))) return;   /* 沒變就不要重畫（不然正在打的註解格會被換掉） */
  box.innerHTML=wkNtRows(key,el.value,o); }
function wkFnAdd(key){ const el=document.querySelector(`.wk-ed [data-k="${key}"]`); if(!el) return; const nums=[...el.value.matchAll(/\[(\d+)\]/g)].map(m=>+m[1]), n=(nums.length?Math.max(...nums):0)+1;
  const pos=el._s!=null?el._s:el.value.length, mark=`[${n}]`; el.value=el.value.slice(0,pos)+mark+el.value.slice(pos); const before=[...el.value.slice(0,pos).matchAll(/\[(\d+)\]/g)].length+1;
  el._s=pos+mark.length; wkNtSync(el,true); const inp=document.querySelector(`.wk-nts[data-for="${key}"] [data-i="${before}"]`); if(inp) inp.focus(); }
document.addEventListener("input",e=>{ const t=e.target; if(t.matches&&t.matches(".wk-ed [data-k]")&&document.querySelector(`.wk-nts[data-for="${t.dataset.k}"]`)) wkNtSync(t,false); });
document.addEventListener("change",e=>{ const t=e.target; if(t.matches&&t.matches(".wk-ed [data-k]")&&document.querySelector(`.wk-nts[data-for="${t.dataset.k}"]`)) wkNtSync(t,true); });

/* 成員照、宣傳照：選了就上傳（R2），說明字先暫存 */
document.addEventListener("change",async e=>{ const t=e.target; if(!t.classList||!t.classList.contains("wk-up")) return; const f=t.files&&t.files[0], id=t.dataset.v, m=t.dataset.m; t.value=""; if(!f||!wkCanEdit(id)) return;
  try{ const al=!!t.dataset.al, cr=await cropImg(f,al?{free:true,png:true,max:800}:{ratio:m||(groupOf(id.slice(2))||{}).solo?3/4:4/3}); if(!cr) return; const {blob}=al?{blob:await logoCutBlob(cr)}:await prepPhoto(cr); let url=await hbImgUrl("wk_p_"+Date.now().toString(36),blob); if(!url) url=await new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(blob); });
    const st=wkStg(id), P0={...wkPage(id),...st}; if(t.dataset.al) st.alogo=url; else if(m) st.mph={...(P0.mph||{}),[m]:url}; else { const pics=wkPicsOf(id).map((x,i)=>{ const el=document.querySelector(`.wk-ed [data-pc="${i}"]`); return el?{...x,t:el.value.trim()}:x; }); st.pics=[...pics,{u:url,t:""}]; }
    wkKeepRender(); wkDraftSave(); toast("放好了，按「儲存」才會更新到頁面"); }catch(err){ toast("這張圖片讀不出來"); } });

/* 切去別的 App 抄資料，iPhone 把 HAECHU 關掉重開：回到剛剛在編輯的地方，打的字原封不動（30 分鐘內） */
setTimeout(function wkReopen(){ let o=null; try{ o=JSON.parse(localStorage.getItem("wk_open")||"null"); }catch(e){} if(!o||Date.now()-o.ts>30*60e3) return;
  if(typeof ME==="undefined"||!ME||!myEmail()){ if(!wkReopen.n||wkReopen.n<10){ wkReopen.n=(wkReopen.n||0)+1; setTimeout(wkReopen,500); } return; }
  if(location.hash!==o.h) navTo(o.h); setTimeout(()=>{ ui.wkEd=o.ed; ui.wkStg=null; render(); ui.wkSnap=""; setTimeout(()=>window.scrollTo(0,o.y||0),80); },150); },700);


/* 12/27 她：Logo 要自動去背。只處理四邊都是同一種白或黑的圖（白底、黑底）；本來就透明、有顏色的底、照片都不動。
   黑白 Logo：照深淺換算透明度（細線不會斷、字中間的洞也會透）；有顏色的 Logo：只拿掉外圍連在一起的底，裡面的白色留著 */
function logoCut(im){ const k=Math.min(1,900/Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height)), w=Math.max(1,Math.round((im.naturalWidth||im.width)*k)), h=Math.max(1,Math.round((im.naturalHeight||im.height)*k)), c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(im,0,0,w,h);
  const I=x.getImageData(0,0,w,h), D=I.data, n=w*h, E=[]; for(let i=0;i<w;i++) E.push(i,(h-1)*w+i); for(let j=1;j<h-1;j++) E.push(j*w,j*w+w-1);
  if(E.filter(i=>D[i*4+3]>240).length<E.length*.98) return null; const md=o=>{ const a=E.map(i=>D[i*4+o]).sort((p,q)=>p-q); return a[a.length>>1]; }, B=[md(0),md(1),md(2)], mx=Math.max(...B), mn=Math.min(...B); if(!(mn>=232||mx<=24)) return null;
  const ds=i=>Math.max(Math.abs(D[i*4]-B[0]),Math.abs(D[i*4+1]-B[1]),Math.abs(D[i*4+2]-B[2])); if(E.filter(i=>ds(i)<=26).length<E.length*.94) return null;
  let sa=0, m=0, far=0; for(let i=0;i<n;i++){ const d=ds(i); if(d<60) continue; m++; if(d>far) far=d; sa+=Math.max(D[i*4],D[i*4+1],D[i*4+2])-Math.min(D[i*4],D[i*4+1],D[i*4+2]); } if(m<n*.002||m>n*.9) return null;
  const mono=sa/m<28, A=new Uint8ClampedArray(n).fill(255), put=(i,a)=>{ A[i]=a; if(a>0&&a<255) for(let o=0;o<3;o++) D[i*4+o]=(D[i*4+o]-(1-a/255)*B[o])/(a/255); D[i*4+3]=a; };
  if(mono){ for(let i=0;i<n;i++) put(i,Math.max(0,Math.min(1,(ds(i)-10)/(far*.92-10)))*255); }
  else { const seen=new Uint8Array(n), st=[]; E.forEach(i=>{ if(!seen[i]&&ds(i)<70){ seen[i]=1; st.push(i); } }); while(st.length){ const i=st.pop(), px=i%w, d=ds(i); if(px>0) nx(i-1); if(px<w-1) nx(i+1); if(i>=w) nx(i-w); if(i<n-w) nx(i+w); A[i]=0; seen[i]=2; } function nx(j){ if(!seen[j]&&ds(j)<70){ seen[j]=1; st.push(j); } } const Q=[]; for(let i=0;i<n;i++){ if(ds(i)<=14&&seen[i]) continue; const px=i%w, py=(i/w)|0; let near=!!seen[i], lm=0; for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){ const X=px+dx, Y=py+dy; if(X<0||Y<0||X>=w||Y>=h) continue; const j=Y*w+X; if(seen[j]&&ds(j)<=14) near=true; const d=ds(j); if(d>lm) lm=d; } if(near) Q.push([i,Math.min(1,ds(i)/Math.max(60,lm*.95))]); }   /* 邊緣兩格：照旁邊最深的顏色換算透明度，不留白邊 */
    for(let i=0;i<n;i++) if(seen[i]) A[i]=0; Q.forEach(([i,t])=>{ A[i]=-1; put(i,t*255); }); for(let i=0;i<n;i++) if(seen[i]&&!Q.length||A[i]===0) D[i*4+3]=0; }
  x.putImageData(I,0,0); let x0=w,x1=0,y0=h,y1=0; for(let i=0;i<n;i++) if(A[i]>24){ const px=i%w, py=(i/w)|0; if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py; } if(x1<=x0||y1<=y0) return null;
  const pd=4; x0=Math.max(0,x0-pd); y0=Math.max(0,y0-pd); x1=Math.min(w-1,x1+pd); y1=Math.min(h-1,y1+pd); const o=document.createElement("canvas"); o.width=x1-x0+1; o.height=y1-y0+1; o.getContext("2d").drawImage(c,-x0,-y0); return o; }
/* 上傳時：直接存去背好的圖 */
async function logoCutBlob(b){ try{ const im=new Image(), u=URL.createObjectURL(b); await new Promise((r,j)=>{ im.onload=r; im.onerror=j; im.src=u; }); const c=logoCut(im); URL.revokeObjectURL(u); if(!c) return b; return await new Promise(r=>c.toBlob(z=>r(z||b),"image/png")); }catch(e){ return b; } }
/* 以前上傳的：顯示時去背（不改存好的圖） */
const WK_CUT={}, wkLg=u=>WK_CUT[u]||u;
function wkLogoCut(img){ const src=img.getAttribute("src")||""; if(!src||WK_CUT[src]!==undefined) return; WK_CUT[src]=""; img.style.opacity="0"; let fin=0;
  const done=c=>{ if(fin) return; fin=1; if(c){ WK_CUT[src]=c.toDataURL("image/png"); WK_CUT[WK_CUT[src]]=""; } document.querySelectorAll(".wkg-logo,.wkg-cap2 img").forEach(e=>{ if(e.getAttribute("src")===src&&c) e.src=WK_CUT[src]; e.style.opacity=""; }); img.style.opacity=""; };
  const run=(u,cr,bad)=>{ const im=new Image(); if(cr) im.crossOrigin="anonymous"; im.onload=()=>{ let c=null; try{ c=logoCut(im); }catch(e){ bad(); return; } done(c); }; im.onerror=bad; im.src=u; };
  setTimeout(()=>{ if(!fin) img.style.opacity=""; },2500); run(src,1,()=>fetch(src,{cache:"reload"}).then(z=>z.blob()).then(b=>run(URL.createObjectURL(b),0,()=>done(null))).catch(()=>done(null))); }

/* 團名 Logo 自動配合深淺色：只有黑白（沒什麼顏色）的 Logo 才處理——白色 Logo 在淺色模式反成黑色、黑色 Logo 在深色模式反成白色；有顏色的 Logo 不動 */
const WK_LT={};
function wkLogoTone(img){ const src=img.getAttribute("src")||""; if(!src) return; const ap=t=>{ img.classList.toggle("lg-lt",t==="lt"); img.classList.toggle("lg-dk",t==="dk"); };
  if(WK_LT[src]!==undefined){ ap(WK_LT[src]); return; } WK_LT[src]="";
  const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>{ try{ const c=document.createElement("canvas"), w=c.width=48, h=c.height=Math.max(1,Math.round(48*im.naturalHeight/Math.max(1,im.naturalWidth))), x=c.getContext("2d"); x.drawImage(im,0,0,w,h); const D=x.getImageData(0,0,w,h).data; let n=0,L=0,Sa=0;
      for(let i=0;i<D.length;i+=4){ if(D[i+3]<60) continue; const r=D[i]/255,g=D[i+1]/255,b=D[i+2]/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b); n++; L+=(r*.3+g*.59+b*.11); Sa+=mx-mn; }
      if(n<20||n>D.length/4*.92){ WK_LT[src]=""; return; }   /* 幾乎沒有透明背景的（整張圖）就不處理 */
      const lum=L/n, sat=Sa/n, t=sat>.18?"":lum>.62?"lt":lum<.38?"dk":""; WK_LT[src]=t; document.querySelectorAll(".wkg-logo,.wkg-cap2 img").forEach(e=>{ if(e.getAttribute("src")===src) ap(t); }); }catch(e){} };
  im.src=src; }
document.addEventListener("load",e=>{ const t=e.target; if(t&&t.tagName==="IMG"&&(t.classList.contains("wkg-logo")||(t.parentElement&&t.parentElement.classList.contains("wkg-cap2")))){ wkLogoCut(t); wkLogoTone(t); } },true);
