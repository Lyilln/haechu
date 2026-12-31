/* =========================================================
   官方帳號（公司、團體）＋還沒開通個人 SNS 的藝人投稿
   ・公司官方帳號：帳號名稱照真實公司；全部自動發（出道／回歸宣傳、MV、一位祝賀、巡演、公告）
   ・團體官方帳號：「團名_official」；自動發同一套（只發自己團的），管理員可以用它手動發文
   ・SOLOIST 沒有團體帳號，宣傳在公司帳號
   ・還沒開通的藝人：投稿到團體官方帳號（SOLOIST 投公司帳號），後台自動審：沒有禁用字詞就隨機 1 分鐘～2 小時後發出
   ・貼文只存「是哪一則」，照片和文字畫面上再去拿（不重複存圖、宣傳改了這裡也跟著變）
   ========================================================= */
const OF_CO={YG:"yg_ent_official",SM:"smtown",JYP:"jypentertainment",HYBE:"hybe_labels",PAPERMOON:"papermoon_official","BLUE HOUR":"bluehour_official","DOLPUNG Lab.":"dolpung_labels"};
const ofCoKey=co=>String(co).toLowerCase().replace(/[^a-z]/g,"");
const ofCoOf=k=>Object.keys(OF_CO).find(co=>ofCoKey(co)===k)||"";
const ofCoId=co=>OF_CO[co]?"o:co_"+ofCoKey(co):"";
const ofGH=g=>{ try{ const r=getDebut().filter(x=>x.gid===g.id&&x.snsH).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]; if(r&&r.snsH&&r.snsH.length>=3) return r.snsH; }catch(e){} return ofGH0(g); };   /* 12/25 出道申請有填官方 SNS 帳號就用它 */
const ofGH0=g=>((typeof svHandle==="function"?svHandle(g.name):String(g.name||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g,""))||"group"+(strHash(String(g.id))%10000))+"_official";   /* 12/25 Ø 這種字轉成 o，不再整個消失 */
const snOfAccs=()=>[...Object.keys(OF_CO).map(ofCoId),...GROUPS.filter(g=>!g.solo).map(g=>"o:g_"+g.id)];
/* 還沒開通的藝人投稿到哪：有團＝團體官方帳號；SOLOIST＝公司官方帳號 */
function snSubTo(mid){ const m=MEMBERS[mid], g=m&&groupOf(m.group); if(g&&!g.solo) return "o:g_"+g.id; return ofCoId(coOfGid(m&&m.group))||""; }
let OFM={t:0,m:null};
function snOfMap(){ if(OFM.m&&Date.now()-OFM.t<4000) return OFM.m; const m={}; try{ promoSrcs(true).flatMap(promoPlan).forEach(x=>m["cp:"+x.id]=x); }catch(e){} try{ coAnnPosts().forEach(x=>m["ca:"+x.id]=x); }catch(e){} try{ coNotePosts().forEach(x=>m["cn:"+x.id]=x); }catch(e){} OFM={t:Date.now(),m}; return m; }
const ofTag=v=>"#"+String(v||"").replace(/[\s#]+/g,"");
const ofCard=(em,b,sm,g,bg)=>`<div class="snof-card" style="--c:${(GRADS[(g||0)%GRADS.length]||[])[0]||"#8b5cf6"}">${bg?`<span class="snof-bg" style="background-image:url('${esc(bg)}')"></span>`:""}<em>${esc(em)}</em><b>${esc(b)}</b>${sm?`<small>${esc(sm)}</small>`:""}</div>`;
const ofCap=c=>c?String(c.t||"").replace(/[\u0001-\u0004]/g,"")+(c.b?"\n\n"+String(c.b).replace(/[\u0001-\u0004]/g,""):""):"";
/* 一則官方貼文的照片和文字 */
function snOfFill(p){ if(p._ofT===OFM.t&&OFM.m) return; const o=p.of, M=snOfMap(), set=(k,v)=>Object.defineProperty(p,k,{value:v,writable:true,configurable:true,enumerable:false}); let media=[], cap="", gone=false;
  try{
    if(o.t==="cp"){ const x=M["cp:"+o.id]; if(!x) gone=true; else { const s0=x.src, pr=s0.pr||{}; cap=ofCap(coCap(s0.co,x.k,s0,x));
      if(x.k==="sched") media=pr.sched?[{type:"image",url:pr.sched}]:[{type:"html",h:promoSchedCard(s0),t:"SCHEDULE"}];
      else if(x.k==="trk") media=(x.imgs||[]).length?x.imgs.map(u=>({type:"image",url:u})):[{type:"html",h:promoTrkCard(s0),t:"TRACK LIST"}];
      else if(x.vid&&x.vid.mid&&x.k!=="rel") media=[{type:"video",mid:x.vid.mid,poster:x.vid.thumb||""}];   /* 完整 MV 不放 SNS：只放 MV Teaser、Highlight Medley 這些預告 */
      else if((x.imgs||[]).length) media=x.imgs.map(u=>({type:"image",url:u}));
      else media=[{type:"html",h:ofCard(x.k==="sc"?"SHOWCASE":x.nm||PR_KIND[x.k]||"NOTICE",s0.name,s0.title?`《${s0.title}》`:"",s0.g,s0.teaser),t:x.nm||PR_KIND[x.k]||""}]; } }
    else if(o.t==="ca"){ const x=M["ca:"+o.id]; if(!x) gone=true; else { const a=x.ann, src=annSrc(a), c=src?coCap(x.co,src.k==="db"?"annDb":"annCb",src,{ts:a.ts}):{t:a.text||""}; cap=ofCap(c); media=a.img?[{type:"image",url:a.img}]:[{type:"html",h:ofCard("NOTICE",coInfo(x.co).n,"",6),t:"NOTICE"}]; } }
    else if(o.t==="cn"){ const x=M["cn:"+o.id]; if(!x) gone=true; else { const n=x.note; cap=ofCap({t:n.title,b:n.body}); media=[{type:"html",h:ofCard("NOTICE",n.title||"",n.sv?(n.gname||""):coInfo(x.co).n,6),t:"NOTICE"}]; } }
    else if(o.t==="win"){ const so=songOf(o.sid), g=so&&groupOf(so.gid), sh=SHOWS.find(z=>z.id===o.sh); if(!so||!g||!sh) gone=true; else { cap=`🏆 ${g.name}《${so.title}》${sh.name} 1位\n\n謝謝大家的愛與支持，這個一位是大家一起拿下的 💜\n\n${ofTag(g.name)} ${ofTag(so.title)} ${ofTag(sh.name)}`; media=[{type:"html",h:ofCard(`${sh.name} 1位`,g.name,`《${so.title}》`,g.g,gPhoto(g.id)),t:"1位"}]; } }
    else if(o.t==="tour"){ const t=getTours().find(z=>z.id===o.id), g=t&&groupOf(t.gid); if(!t||!g) gone=true; else { const Ls=tourStops(t).filter(st=>stopState(st)!=="off"); cap=`${g.name} WORLD TOUR〈${t.title}〉\n\n${Ls.map(x=>x.city).join(" · ")}\n\n購票請到 FEST →「世巡」\n${ofTag(g.name)} ${ofTag(t.title)}`; media=[{type:"html",h:ofCard("WORLD TOUR",t.title,Ls.map(x=>x.city).join(" · "),g.g,gPhoto(g.id)),t:"WORLD TOUR"}]; } }
    else if(o.t==="pk"){ const g=groupOf(o.gid); if(!g||typeof pkPoster!=="function") gone=true; else { cap=`[NOTICE] ${g.name} PHOTOCARD COLLECTION Vol.${o.v} RANDOM PACK 販售公告\n\n・開賣：${pkD(pkStart(o.gid,o.v))} 20:00\n・價錢：1 包 ${fmt(PK_P)} 積分（隨機 ${PK_N} 張）\n・販售到：${pkD(clVolEnd(o.v)-1)}\n・購買：SHOP → ${g.name}\n\n隨機出貨，不能挑選成員、款式。HIDDEN 卡面不公開。\n\n${ofTag(g.name)} #PHOTOCARD_COLLECTION`; media=[{type:"html",h:pkPoster(o.gid,o.v),t:"NOTICE"}]; } }
  }catch(e){ gone=true; }
  set("media",media); set("cap",cap); set("_gone",gone); set("_ofT",OFM.t); }
/* 該有哪些官方貼文（每一則都有固定的編號：每支手機算出來都一樣，存到雲端會自動合併、不會重複） */
/* 12/19 她：選秀限定團出道後，成員原本的公司不會用自己的帳號發宣傳（現實是發在團自己的官方 SNS）→ 限定團的貼文不發到公司帳號；SOLO 出道的不算 */
const ofSvG=gid=>{ try{ return getDebut().some(x=>x.gid===gid&&x.sv); }catch(e){ return false; } };
function snOfWant(d){ const W=[], now=Date.now(), D=864e5, add=(id,uid,ts,of)=>{ if(uid&&ts&&ts<=now) W.push({id,uid,ts,of}); };
  Object.entries(snOfMap()).forEach(([key,x])=>{ const t=key.slice(0,2), co=coOfPost(x), s0=x.src, g=s0&&groupOf(s0.gid); if(!(g&&ofSvG(g.id)&&!g.solo&&!(s0&&s0.solo))) add(`of_c_${x.id}`,ofCoId(co),x.ts,{t,id:x.id}); if(t==="cp"&&g&&!g.solo&&!s0.solo) add(`of_g_${x.id}`,"o:g_"+g.id,x.ts,{t,id:x.id}); if(t==="cn"&&x.note&&x.note.sv&&x.note.gid&&groupOf(x.note.gid)) add(`of_g_${x.id}`,"o:g_"+x.note.gid,x.ts,{t,id:x.id}); });
  try{ const ms=getMShow(); Object.entries(ms.wins||{}).forEach(([wk,o])=>Object.entries(o||{}).forEach(([sh,sid])=>{ const S0=SHOWS.find(z=>z.id===sh), so=songOf(sid), g=so&&groupOf(so.gid); if(!S0||!g) return; const ts=wkDate(wk).getTime()+((S0.day+6)%7)*D+20*36e5, of={t:"win",wk,sh,sid};
    if(!(ofSvG(g.id)&&!g.solo)) add(`of_cw_${wk}_${sh}`,ofCoId(coOfGid(g.id)),ts,of); if(!g.solo) add(`of_gw_${wk}_${sh}`,"o:g_"+g.id,ts,of); })); }catch(e){}
  try{ getTours().filter(t=>t.status==="approved").forEach(t=>{ const g=groupOf(t.gid); if(!g) return; const ts=t.okTs||t.ts, of={t:"tour",id:t.id}; if(!(ofSvG(g.id)&&!g.solo)) add(`of_ct_${t.id}`,ofCoId(coOfGid(g.id)),ts,of); if(!g.solo) add(`of_gt_${t.id}`,"o:g_"+g.id,ts,of); }); }catch(e){}
  try{ if(typeof pkNotes==="function") pkNotes().forEach(x=>{ const g=groupOf(x.gid); if(!g) return; add(`of_gp_${x.gid}_${x.v}`,g.solo?ofCoId(coOfGid(g.id)):"o:g_"+g.id,x.ts,{t:"pk",gid:x.gid,v:x.v}); }); }catch(e){}   /* 12/19 卡包公告 */
  (d.sub||[]).forEach(x=>{ if(x.st==="ok"&&x.at<=now&&x.to) W.push({id:"of_s_"+x.id,uid:x.to,ts:x.at,media:x.media,cap:x.cap,by:"m:"+x.mid}); });
  return W; }
let OFS=0;
function snOfSync(){ if(Date.now()-OFS<20000) return; OFS=Date.now(); try{ if(HB_ON&&HB.ver[snKey("posts")]==null) { OFS=0; return; } const raw=S.get(snKey("posts"),[])||[], have=new Set(raw.map(x=>x&&x.id)), d=snDB(), W=snOfWant(d), add=W.filter(x=>!have.has(x.id));
  /* 時間改過的（例如補出道資料改回真正的出道日）：跟著改，一次存好 */
  let fix=0; const wt=new Map(W.map(x=>[x.id,x.ts])); d.posts.forEach(p=>{ if(p&&p.of&&wt.has(p.id)&&wt.get(p.id)!==p.ts){ p.ts=wt.get(p.id); fix++; } });
  if(!add.length&&!fix) return; d.posts.push(...add); snSave(d); OFM.t=0; }catch(e){} }
setInterval(()=>{ if(/\/sns(\?|$)/.test(location.hash)) snOfSync(); },60e3);
/* 還沒開通：「準備中」頁 */
/* 管理員：SNS 刪除紀錄（14 天內），看得到是誰刪的，可以救回來 */
const snDelWho=b=>{ if(!b) return "不明（舊版 App）"; if(/^[um]:/.test(b)){ const u=snUser(b); return u?(u.name||u.u)+(b.startsWith("m:")?"（藝人）":""):b; } return b; };
/* 之前按「救回來」沒反應、可能被按了好幾次 → 同一篇救回好幾份：留一份，其他刪掉；原本那筆標成已救回 */
function snRestFix(){ try{ const raw=S.get(snKey("posts"),[])||[]; let ch=false; const drop=new Set(), R=raw.map(x=>{ if(!x||!x.del||x.rest||!x.ots) return x; const live=raw.filter(y=>y&&!y.del&&y.uid===x.uid&&y.ts===x.ots&&(y.cap||"")===(x.cap||"")&&y.id!==x.id); if(!live.length) return x; live.slice(1).forEach(y=>drop.add(y.id)); ch=true; return {...x,rest:Date.now()}; });
  if(ch) S.set(snKey("posts"),R.filter(y=>!drop.has(y&&y.id))); }catch(e){} }
function viewSnDelAdm(){ snRestFix(); const raw=S.get(snKey("posts"),[])||[], L=(()=>{ const D=raw.filter(x=>x&&x.del).sort((a,b)=>a.del-b.del), seen=new Set(); return D.filter(x=>{ if(!x.ots) return true; const k=x.uid+"|"+x.ots+"|"+(x.cap||""); if(seen.has(k)) return false; seen.add(k); return true; }).sort((a,b)=>b.del-a.del); })(), tm=x=>fsWhen(x);
  return `<main class="page"><p class="muted" style="margin:0 2px 10px;font-size:12.5px">刪掉的貼文會留 14 天，可以救回來。舊版 App 刪的只剩記號，救不回來。</p>${L.length?`<section class="card sn-subl">${L.map(x=>{ const u=snUser(x.uid)||{}, has=!!((x.media||[]).length||x.cap); const m=(x.media||[])[0];
    return `<div class="sn-subr">${m?`<img class="sn-subi" data-mid="${esc(m.mid||"")}" alt="">`:""}<div><b>${esc(u.name||u.u||x.uid)}<small> @${esc(u.u||"")}</small></b><p>${has?esc(x.cap||"（只有照片）"):"（內容沒有留下來）"}</p><small>發文 ${x.ots?tm(x.ots):"?"}・刪除 ${tm(x.del)}・<em class="no">${x.by&&x.by===x.uid?"本人自己刪的":x.by?esc(snDelWho(x.by))+" 刪的":"不知道誰刪的（舊版 App）"}</em></small></div>${x.rest?`<span class="sn-rest">已救回來</span>`:has?`<button class="t-pill" data-a="snPRestore" data-v="${x.id}">救回來</button>`:""}</div>`; }).join("")}</section>`:`<p class="cmx-empty">14 天內沒有被刪的貼文</p>`}</main>`; }
/* 管理員：所有還沒開通 SNS 的藝人投稿（自動審：沒有禁用字詞就排隊 1 分鐘～2 小時後發）；排隊中或已發布的都能撤下 */
const snSubWait=()=>{ const now=Date.now(); return (snDB().sub||[]).filter(x=>x.st==="ok"&&x.at>now); };
function viewSnSubAdm(){ const d=snDB(), now=Date.now(), L=(d.sub||[]).slice().sort((a,b)=>b.ts-a.ts);
  return `<main class="page">${L.length?`<section class="card sn-subl">${L.map(x=>{ const st=x.st==="no"?["no",x.why==="管理員撤下"?"已撤下":"退回："+(x.why||"")]:x.at>now?["wait",`排隊中・${fsWhen(x.at).split(" ")[1]||""} 發布`]:["ok","已發布"], tu=snUser(x.to)||{}, m=(x.media||[])[0];
    return `<div class="sn-subr">${m?`<img class="sn-subi" data-mid="${esc(m.mid||"")}" alt="">`:""}<div><b>${esc(MEMBERS[x.mid]?artName(x.mid,"feed"):"藝人")}<small> → ${esc(tu.u||"")}</small></b><p>${esc(x.cap||"")}</p><small>${fsWhen(x.ts)}・<em class="${st[0]}">${esc(st[1])}</em></small></div>${x.st==="ok"?`<button class="t-pill" data-a="snSubPull" data-v="${x.id}">撤下</button>`:""}</div>`; }).join("")}</section>`:`<p class="cmx-empty">還沒有人投稿</p>`}</main>`; }
function snPrepPage(mid,days){ const d=snDB(), to=snSubTo(mid), tu=snUser(to), L=(d.sub||[]).filter(x=>x.mid===mid).sort((a,b)=>b.ts-a.ts), pub=new Set((d.posts||[]).map(x=>x.id)), me=snUser(snMeId());
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">SNS</div><span class="sh-sp"></span></div></header><main class="page sn-prep">
    <section class="card sn-prep-h">${snAv(me,72)}<b>${esc(me.u)}</b>${me.name?`<small>${esc(me.name)}</small>`:""}<p>公司跟你說再等 ${days} 天就可以開通了</p></section>
    <section class="card"><button class="list-btn" data-a="snsGo" data-v="edit">${I.edit||""}先設定個人檔案<span class="r">開通前只有你看得到</span></button>${tu?`<button class="list-btn" data-a="snSubNew">${I.star||""}投稿到 ${esc(tu.u)}<span class="r">${esc(tu.name)}</span></button>`:""}</section>
    ${L.length?`<div class="section-h">我的投稿</div><section class="card sn-subl">${L.map(x=>{ const st=x.st==="no"?["no","退回："+(x.why||"")]:pub.has("of_s_"+x.id)?["ok","已發布"]:["wait","審核中"]; return `<div class="sn-subr">${x.media&&x.media[0]?`<img class="sn-subth" data-mid="${esc(x.media[0].poster||x.media[0].mid)}" alt="">`:`<span class="sn-subth"></span>`}<span><b>${esc(String(x.cap||"").replace(/^\[[^\]]*\]\s*/,"")||"（沒有文字）")}</b><small>${ago(x.ts)}</small></span><em class="${st[0]}">${esc(st[1])}</em></div>`; }).join("")}</section>`:""}
  </main>`; }
/* 「和其他 N 人都說讚」→ 按讚的人（IG：搜尋、頭貼、帳號、名稱、追蹤／追蹤中；點人進個人檔案，不公開的帳號就看到鎖頭） */
function snLkBtn(d,uid){ const me=snMeId(); if(uid===me||String(uid).startsWith("o:")) return ""; const fo=snFol(d,me).includes(uid), rq=!fo&&snReqd(d,uid);
  return `<button class="snlk-b ${fo||rq?"on":""}" data-a="snLkFol" data-v="${uid}">${fo?"追蹤中":rq?"已要求":"追蹤"}</button>`; }
function snLikers(pid){ const d=snDB(), me=snMeId(), p=(d.posts||[]).find(x=>x.id===pid); if(!p) return; const fol=snFol(d,me), L=(d.likes[pid]||[]).filter(x=>snUser(x)), O=[...L.filter(x=>x===me),...L.filter(x=>x!==me&&fol.includes(x)),...L.filter(x=>x!==me&&!fol.includes(x))];
  setLayer(`<div class="snsh-w" data-a="snLkX"><div class="snsh big" data-a="snMiNo" role="dialog" aria-label="按讚的人"><i class="snsh-gr"></i><b class="snsh-t">${p.uid===me?"按讚數":"按讚的人"}</b>
    <label class="snlk-q">${si("search")}<input id="snLkQ" placeholder="搜尋" autocomplete="off"></label>
    <div class="snlk-l">${O.map(id=>{ const u=snUser(id); return `<div class="snlk-r" data-q="${esc((u.u+" "+(u.name||"")).toLowerCase())}"><button class="snlk-u" data-a="snsGo" data-v="profile" data-id="${id}">${snAv(u,48,snHasStory(d,id),snStorySeen(d,id))}<span><b>${esc(u.u)}${u.ver?SN_VER:""}</b>${u.name&&u.name!==u.u?`<small>${esc(u.name)}</small>`:""}</span></button>${snLkBtn(d,id)}</div>`; }).join("")||`<p class="snlk-none">還沒有人說讚</p>`}</div></div></div>`,"ios");
  requestAnimationFrame(()=>{ const w=layer.querySelector(".snsh-w"); if(w) w.classList.add("open"); }); }
document.addEventListener("change",e=>{ if(e.target.id==="snAs"&&ui.snDraft) ui.snDraft.as=e.target.value; });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="snAsG"]'); if(!b||!ui.snDraft) return; e.stopImmediatePropagation(); ui.snDraft.as=b.dataset.v||""; b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); const sm=b.parentNode.querySelector("small"); if(b.dataset.v&&!sm) b.parentNode.insertAdjacentHTML("beforeend","<small>會寫上是你發的・團體帳號由出道組成員一起經營</small>"); if(!b.dataset.v&&sm) sm.remove(); },true);
document.addEventListener("input",e=>{ if(e.target.id!=="snSrQ") return; const q=e.target.value.trim().toLowerCase(); document.querySelectorAll(".snsr-u").forEach(r=>{ r.hidden=!!q&&!r.dataset.q.includes(q); }); });
document.addEventListener("input",e=>{ if(e.target.id!=="snLkQ") return; const q=e.target.value.trim().toLowerCase(); document.querySelectorAll(".snlk-r").forEach(r=>{ r.hidden=!!q&&!r.dataset.q.includes(q); }); });
function snSugCard(d,id){ const u=snUser(id); if(!u) return ""; const me=snMeId(), M=snFol(d,me).filter(x=>(d.fol[x]||[]).includes(id)), mu=M.slice(0,2).map(snUser).filter(Boolean);
  return `<div class="sn-sugc"><button class="sn-hu" data-a="snsGo" data-v="profile" data-id="${id}">${snAv(u,96)}<b>${esc(u.u)}${u.ver?`${SN_VER}`:""}</b><small>${M.length?`<span class="sn-lbav">${mu.map(x=>snAv(x,16)).join("")}</span>${M.length} 位共同朋友`:esc(u.name)}</small></button><button class="pri" data-a="snFollow" data-v="${id}">追蹤</button><button class="sn-sugx" data-a="snSugX" data-v="${id}" aria-label="關掉">${si("x","sm")}</button></div>`; }
function snSugHtml(d,title){ const sg=snSuggest(d); if(!sg.length) return ""; return `<section class="sn-sug"><div class="sn-sugh"><b>${esc(title||"推薦追蹤")}</b><button data-a="snsGo" data-v="sug">查看全部</button></div><div class="sn-sugl">${sg.map(id=>snSugCard(d,id)).join("")}</div></section>`; }
/* 探索用戶（全部） */
function snSugPage(d){ const me=snMeId(), fo=snFol(d,me), U=snAllUsers().filter(u=>u.id!==me&&!u.off&&!fo.includes(u.id)).sort((a,b)=>snMutual(d,b.id)-snMutual(d,a.id)||(b.ver?1:0)-(a.ver?1:0));
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b>探索用戶</b><span class="sn-sp"></span></header>
    <main class="sn-ul">${U.map(x=>`<div class="sn-flr"><button class="sn-ur" data-a="snsGo" data-v="profile" data-id="${x.id}">${snAv(x,48)}<span><b>${esc(x.u)}${x.ver?`${SN_VER}`:""}</b><small>${snMutual(d,x.id)?`${snMutual(d,x.id)} 位共同追蹤`:esc(x.name)}</small></span></button><button class="sn-fb ${snReqd(d,x.id)?"":"pri"}" data-a="snFollow" data-v="${x.id}">${snReqd(d,x.id)?"已要求":"追蹤"}</button></div>`).join("")||`<p class="sn-none">都追蹤了</p>`}</main>`; }
/* 摯友名單 */
function snCfPage(d){ const me=snMeId(), L=(d.cf||{})[me]||[], q=nz((ui.snCfQ||"").trim()), fol=Object.keys(d.fol).filter(x=>x!==me&&(d.fol[x]||[]).includes(me)), ids=[...new Set([...L,...fol,...snFol(d,me)])].filter(x=>x!==me);
  const U=ids.map(snUser).filter(u=>u&&!u.off&&(!q||nz(u.u).includes(q)||nz(u.name).includes(q)));
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b>摯友</b><span class="sn-sp"></span></header>
    <div class="sn-cfh"><span class="sn-cfs">${si("star")}</span><small>${fmt(L.length)} 人</small></div>
    <main class="sn-tpl sn-cfl">${U.map(u=>`<button class="${L.includes(u.id)?"on":""}" data-a="snCfT" data-v="${u.id}">${snAv(u,44)}<span><b>${esc(u.u)}</b><small>${esc(u.name)}</small></span><i></i></button>`).join("")||`<p class="sn-none">還沒有可以加的人</p>`}</main>`; }
/* 收藏集（跟 IG 一樣：收藏後跳出來，可以放進某個收藏集） */
function snColSheet(pid){ const d=snDB(), me=snMeId(), p=d.posts.find(x=>x.id===pid), C=((d.col||{})[me]||[]);
  setLayer(`<div class="sn-shw open" data-a="tCloseLayer"><div class="sn-sh sn-colsh" role="dialog" aria-label="收藏"><i class="sn-grab"></i>
    <div class="sn-colh">${p?`<span class="sn-colth">${snThumb(p,snUser(p.uid))}</span>`:""}<span><b>已儲存</b><small>只有你看得到</small></span>${si("save")}</div>
    <div class="sn-colt"><b>收藏集</b><button data-a="snColNew" data-id="${pid}">新增收藏集</button></div>
    <div class="sn-coll">${C.map(c=>{ const fp=d.posts.find(x=>x.id===c.items[0]); return `<button data-a="snColT" data-v="${c.id}" data-id="${pid}"><span class="sn-colth">${fp?snThumb(fp,snUser(fp.uid)):""}</span><span><b>${esc(c.name)}</b><small>${c.items.length} 則</small></span><i class="${c.items.includes(pid)?"on":""}">${c.items.includes(pid)?si("check","sm"):si("plusP","sm")}</i></button>`; }).join("")||`<p class="sn-none">還沒有收藏集</p>`}</div></div></div>`,"sncol"); hydrateMedia(layer); }

/* =========================================================
   SNS 的按鈕（從 10-點擊互動 拆出來：SNS 自己一個檔案，改 SNS 不會動到別的地方）
   ========================================================= */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^sn/.test(a)||a==="snOpen") return;
  if(snRO()&&["snLike","snCmLk","snCmRe","snFollow","snCmEmo"].includes(a)){ toast("節目播出期間，個人帳號暫停使用"); return; }
  switch(a){
    case "snsGo": ui.snTab="grid"; if(t.dataset.v!=="new") ui.snDraft=ui.snDraft&&ui.snDraft.media.length?ui.snDraft:null; clearTimeout(ui.snStT); if(ui.snStory){ ui.snStory=null; } if(layer.innerHTML) layer.innerHTML=""; { const h="#/"+session().role+"/sns?p="+t.dataset.v+(t.dataset.id?"&id="+encodeURIComponent(t.dataset.id):""), cur=route(), tabLike=t.closest(".sn-tabs,.sn-nav,nav")&&!t.dataset.id;
      /* 下面的分頁（跟 Instagram 一樣）：從首頁切過去會留一筆，返回就回首頁；分頁之間互切不留；按首頁直接退回首頁 */
      if(tabLike&&cur.sub==="sns"){ /* 跟 App 的導覽列一樣：分頁之間直接換、不疊歷史；按目前這頁就捲回最上面 */
        const curTab=(cur.p||"home")===(t.dataset.v)&&!cur.id; if(curTab){ window.scrollTo({top:0,behavior:"smooth"}); document.querySelectorAll(".sn-reels,.sn-feed").forEach(x=>x.scrollTo&&x.scrollTo({top:0,behavior:"smooth"})); break; }
        navReplace(t.dataset.v==="home"?"#/"+session().role+"/sns":h); window.scrollTo(0,0); }
      else navTo(h); }
    window.scrollTo(0,0); break;
    case "snsPTab": ui.snTab=t.dataset.v; render(); break;
    case "snTagTg": { const md=t.closest(".sn-media"); if(md) md.classList.toggle("tg"); break; }
    case "snTap": { const id=t.dataset.id, now=Date.now(); if(now-snTapT<320&&ui.snTapId===id){ snTapT=0; snDblLike(id); } else { snTapT=now; ui.snTapId=id; const md=t.closest(".sn-media"); if(md&&md.querySelector(".sn-tagi")&&!t.querySelector("video.sn-vid")) setTimeout(()=>{ if(snTapT===now) md.classList.toggle("tg"); },330); if(t.querySelector("video.sn-vid")){ const inR=!!t.closest(".sn-reels"); setTimeout(()=>{ if(snTapT!==now) return; if(inR) snSndToggle(); else { ui.snReelOne=id; ui.snMute=false; navTo("#/"+route().role+"/sns?p=reels&id="+encodeURIComponent(id)); } },330); } } break; }
    case "snLike": { const id=t.dataset.id, d=snDB(), had=(d.likes[id]||[]).includes(snMeId()); snToggleLike(id);   /* 只改這顆按鈕，不整頁重畫（整頁重畫會跳回最上面） */
      const p=snLikeUI(id);
      if(!p){ const sc=document.querySelector(".sn-scroll,.sn-page,.sn"), y=sc?sc.scrollTop:window.scrollY; render(); if(sc&&document.querySelector(".sn-scroll,.sn-page,.sn")) document.querySelector(".sn-scroll,.sn-page,.sn").scrollTop=y; else window.scrollTo(0,y); }
      hap(had?6:12); if(!had){ document.querySelectorAll(`[data-a="snLike"][data-id="${CSS.escape(id)}"]`).forEach(b=>{ if(AN.ok()) AN.heart(b); }); if(!AN.ok()) snLikeBump(id); } else document.querySelectorAll(`[data-a="snLike"][data-id="${CSS.escape(id)}"]`).forEach(b=>AN.bounce(b)); break; }   /* 照 IG：按小愛心只有小愛心彈＋輕震，大愛心是點兩下才有 */
    case "snCm": ui.snCmCap=null; snOpenCm(t.dataset.id); break;
    case "snCmSort": { const id=t.dataset.id; if(layer.querySelector(".sn-sh.cm")){ snCmSortSheet(id); break; } snSheet([[["最新","snCmSortSet",`data-v="new" data-id="${id}"`,{on:ui.snCmSort!=="top"}],["熱門","snCmSortSet",`data-v="top" data-id="${id}"`,{on:ui.snCmSort==="top"}]]],{title:"排序方式"}); break; }
    case "snCmSortSet": { ui.snCmSort=t.dataset.v; const sub=layer.querySelector(".sn-shw.sub"); if(sub){ sub.classList.remove("open"); setTimeout(()=>{ sub.remove(); snOpenCm(t.dataset.id); },220); } else snOpenCm(t.dataset.id); break; }
    case "snCmSortX": { const sub=layer.querySelector(".sn-shw.sub"); if(sub&&e.target===sub){ sub.classList.remove("open"); setTimeout(()=>sub.remove(),220); } break; }
    case "snCmDel": { const d=snDB(), L=d.cms[t.dataset.id]||[]; d.cms[t.dataset.id]=L.filter(c=>c.id!==t.dataset.v); snSave(d); snOpenCm(t.dataset.id); toast("已刪除留言"); break; }
    case "snShare": snOpenShare(t.dataset.id); break;
    case "snShareTo": { const me=snMeId(), to=t.dataset.v; dmAppend(me,to,{text:"",post:t.dataset.id,ts:Date.now()}); layer.innerHTML=""; toast("已傳送"); snFakeReply(to); break; }
    case "snSaveP": { const d=snDB(), me=snMeId(), L=d.saved[me]=d.saved[me]||[], pid=t.dataset.id, i=L.indexOf(pid); if(i>=0){ L.splice(i,1); ((d.col||{})[me]||[]).forEach(c=>{ c.items=c.items.filter(x=>x!==pid); }); } else L.unshift(pid); snSave(d); t.classList.toggle("saved",i<0); hap(8); AN.bounce(t); document.querySelectorAll(`[data-a="snSaveP"][data-id="${CSS.escape(pid)}"]:not([data-sheet])`).forEach(b=>b.classList.toggle("saved",i<0)); if(t.dataset.sheet) layer.innerHTML="";
      /* 11/12：取消收藏不再整頁重畫（重畫會讓正在播的 Reels 從頭開始）；只有在「已儲存」清單裡才需要重畫把它拿掉 */
      if(i>=0){ toast("已從收藏移除"); if(document.querySelector(".sn-fmode")){ const y=window.scrollY; render(); window.scrollTo(0,y); } } else snColSheet(pid); break; }
    case "snMore": { const d=snDB(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; const me=snMeId(), fo=snFol(d,me).includes(p.uid), mine=p.uid===me, sv=(d.saved[me]||[]).includes(p.id), go=route().p!=="post"?[["前往這則貼文","snsGo",`data-v="post" data-id="${p.id}"`,{ic:"link"}]]:[];
      snSheet(mine?[[["編輯","snEditCap",`data-id="${p.id}"`,{ic:"pen"}],...go],[["刪除","snDelP",`data-id="${p.id}"`,{ic:"trash",red:1}]]]
        :[[[sv?"取消儲存":"儲存","snSaveP",`data-id="${p.id}" data-sheet="1"`,{ic:"save"}],...go],
          [["有興趣","snInt",`data-id="${p.id}" data-v="1"`,{ic:"eye"}],["沒興趣","snInt",`data-id="${p.id}" data-v="-1"`,{ic:"eyeOff"}]],
          [[fo?"取消追蹤":"追蹤","snFollow",`data-v="${p.uid}"`,{ic:fo?"userX":"userP"}],["為什麼會看到這則貼文","snWhy",`data-id="${p.id}"`,{ic:"info"}]],
          [...(isAdminAcct()?[["刪除這則（管理員）","snDelP",`data-id="${p.id}"`,{ic:"trash",red:1}]]:[]),["檢舉","snRepP",`data-id="${p.id}"`,{ic:"flag",red:1}]]]); break; }
    case "snInt": { const d=snDB(), me=snMeId(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; const v=+t.dataset.v, I=(d.intr=d.intr||{})[me]=d.intr[me]||{u:{},t:{},no:[]}; I.u=I.u||{}; I.t=I.t||{}; I.no=I.no||[];
      I.u[p.uid]=Math.max(-5,Math.min(5,(I.u[p.uid]||0)+v)); snTagsOf(p).forEach(x=>{ I.t[x]=Math.max(-5,Math.min(5,(I.t[x]||0)+v)); }); if(v<0&&!I.no.includes(p.id)) I.no.push(p.id); I.no=I.no.slice(-300);
      snSave(d); layer.innerHTML=""; toast(v>0?"之後會推薦更多像這樣的內容":"之後會少推薦像這樣的內容"); if(v<0) render(); break; }
    case "snWhy": { const d=snDB(), me=snMeId(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; const u=snUser(p.uid)||{}, I=(d.intr||{})[me]||{}, R=[];
      if(snFol(d,me).includes(p.uid)) R.push(`你追蹤了 ${u.u}`); if((I.u||{})[p.uid]>0) R.push(`你對 ${u.u} 的內容有興趣`); snTagsOf(p).filter(x=>((I.t||{})[x]||0)>0).slice(0,2).forEach(x=>R.push(`你對 #${x} 有興趣`)); if(snLikes(d,p)>=5) R.push("很多人喜歡這則"); if(!R.length) R.push("這是最近的新內容");
      layer.innerHTML=""; tieModal("為什麼會看到這則",R.map(x=>`・${esc(x)}`).join("<br>"),`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`); break; }
    case "snRepP": { const d=snDB(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; const u=snUser(p.uid)||{}; layer.innerHTML="";
      ask(`檢舉 ${u.u||""} 的這則貼文？管理員會審核。`,()=>{ reportItem("sns",{wid:p.id,text:p.cap||"（沒有文字）",name:u.u||"",who:p.uid}); toast("已送出檢舉"); },{title:"檢舉",ok:"檢舉"}); break; }
    case "snCmEmo": { const i=document.getElementById("snCmIn"); if(i){ i.value+=t.dataset.v; i.focus(); } break; }
    case "snCopyLink": { const h=location.href.split("#")[0]+"#/"+session().role+"/sns?p=post&id="+encodeURIComponent(t.dataset.id); try{ navigator.clipboard.writeText(h).then(()=>toast("已複製連結"),()=>toast("複製失敗")); }catch(e){ toast("複製失敗"); } layer.innerHTML=""; break; }
    case "snColT": { const d=snDB(), me=snMeId(), C=(d.col=d.col||{})[me]=d.col[me]||[], c=C.find(x=>x.id===t.dataset.v); if(!c) break; const pid=t.dataset.id, i=c.items.indexOf(pid); if(i>=0) c.items.splice(i,1); else c.items.unshift(pid); if(i<0){ const S2=d.saved[me]=d.saved[me]||[]; if(!S2.includes(pid)) S2.unshift(pid); } snSave(d); snColSheet(pid); toast(i>=0?`已從「${c.name}」移除`:`已儲存到「${c.name}」`); break; }
    case "snColNew": layer.innerHTML=""; tieModal("新增收藏集",`<input id="snColIn" class="a-nick-in" maxlength="20" placeholder="輸入文字">`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="snColNewOk" data-id="${t.dataset.id}">新增</button>`,"row"); setTimeout(()=>{ const i=document.getElementById("snColIn"); if(i) i.focus(); },200); break;
    case "snColNewOk": { const v=((document.getElementById("snColIn")||{}).value||"").trim(); if(!v){ toast("取個名字吧"); break; } if(!isAdminAcct()&&banBlock(v)) break; const d=snDB(), me=snMeId(), C=(d.col=d.col||{})[me]=d.col[me]||[], pid=t.dataset.id; C.unshift({id:"c"+Date.now().toString(36),name:v,items:pid?[pid]:[]}); if(pid){ const S2=d.saved[me]=d.saved[me]||[]; if(!S2.includes(pid)) S2.unshift(pid); } snSave(d); layer.innerHTML=""; if(pid) snColSheet(pid); else render(); toast(pid?`已儲存到「${v}」`:"已新增收藏集"); break; }
    case "snColF": ui.snColF=ui.snColF===t.dataset.v?null:t.dataset.v; render(); break;
    case "snDelP": { const id=t.dataset.id; ask("要刪除這則貼文嗎？",()=>{ const d=snDB(); snPDel(d,x=>x.id===id); delete d.likes[id]; delete d.cms[id]; Object.values(d.saved).forEach(L=>{ const i=L.indexOf(id); if(i>=0) L.splice(i,1); }); snSave(d); layer.innerHTML=""; if(route().p==="post") navBack(); else render(); toast("已刪除"); }); break; }
    case "cmSnsFol": { hap(8); const d=snDB(), me=snMeId(), v=t.dataset.v, L=snFol(d,me); if(!L.includes(v)){ if(snPriv(d,v)){ d.req=d.req||{}; const R=d.req[v]=d.req[v]||[]; if(!R.includes(me)) R.push(me); } else { L.push(v); ((d.folAt=d.folAt||{})[me]=d.folAt[me]||{})[v]=Date.now(); (d.folTs=d.folTs||{})[me]=Date.now(); } snSave(d); } toast(snPriv(d,v)?"已送出追蹤要求":"已在 SNS 追蹤"); navTo("#/"+session().role+"/sns?p=profile&id="+encodeURIComponent(v)); break; }   /* 12/23 按了要帶到他的 SNS 個人頁 */
    case "snFollow": { hap(8); const d=snDB(), me=snMeId(), L=snFol(d,me), v=t.dataset.v, i=L.indexOf(v); d.req=d.req||{};
      if(i<0&&snPriv(d,v)){ const R=d.req[v]=d.req[v]||[], j=R.indexOf(me); if(j>=0) R.splice(j,1); else R.push(me); snSave(d); const y=window.scrollY; render(); window.scrollTo(0,y); break; }
      if(i>=0) L.splice(i,1); else { L.push(v); ((d.folAt=d.folAt||{})[me]=d.folAt[me]||{})[v]=Date.now(); } (d.folTs=d.folTs||{})[me]=Date.now(); snSave(d); layer.innerHTML=""; const y=window.scrollY; render(); window.scrollTo(0,y); break; }
    case "snShareMe": { const u=snUser(snMeId()); try{ navigator.clipboard.writeText("@"+u.u).then(()=>toast("已複製你的用戶名稱"),()=>toast("@"+u.u)); }catch(e){ toast("@"+u.u); } break; }
    case "snEditOk": { const d=snDB(), me=snMeId(), pr=d.prof[me]=d.prof[me]||{}; const u=((document.getElementById("snUIn")||{}).value||"").trim().toLowerCase().replace(/[^a-z0-9._]/g,""), b=((document.getElementById("snBioIn")||{}).value||"").trim();
      if(u&&snAllUsers().some(x=>x.id!==me&&x.u===u)){ toast("這個用戶名稱有人用了"); break; } if(u&&nameBlock(u)) break; if(b&&!isAdminAcct()&&banBlock(b)) break; const sg=((document.getElementById("snSongIn")||{}).value||"").trim(); if(sg&&!isAdminAcct()&&banBlock(sg)) break; { const nI=document.getElementById("snNIn"); if(nI){ const nv=nI.value.trim().slice(0,30); if(nv&&!isAdminAcct()&&banBlock(nv)) break; pr.name=nv; } } if(u) pr.u=u; pr.bio=b; snSave(d); navBack(); toast("已更新個人檔案"); break; }
    case "snMode": { const dr=ui.snDraft||(ui.snDraft={media:[],cap:"",mode:"post"}); dr.mode=t.dataset.v; if(dr.mode==="story") dr.media=dr.media.slice(0,1); render(); break; }
    case "snNewX": ui.snDraft=null; navBack(); break;
    case "snPost": { const dr=ui.snDraft; if(!dr||(!dr.media.length&&!dr.alb)||dr.busy) break; const cap=((document.getElementById("snCap")||{}).value||dr.cap||"").trim(); if(cap&&!isAdminAcct()&&dr.mode!=="sub"&&banBlock(cap)) break;
      const vm=dr.media.find(m=>m.type==="video"); if(vm&&vm.file){ dr.cap=cap; dr.busy=1; snVidReady(vm).then(ok=>{ dr.busy=0; if(ok){ const b=document.querySelector('[data-a="snPost"]'); if(b) b.click(); else { ui.snDraft=dr; } } }); break; }
      const d=snDB(), me=snMeId();
      if(dr.mode==="sub"){ const mid=(session()||{}).member, to=snSubTo(mid), now=Date.now(), bad=!!cap&&(hasSlur(cap)||hasBanned(cap)), nm=(MEMBERS[mid]||{}).name||"";
        (d.sub=d.sub||[]).push({id:"sb"+now.toString(36),mid,to,media:dr.media.map(m=>{ const o={...m}; delete o.file; delete o.url; return o; }),cap:snSubCap(nm,cap),ts:now,st:bad?"no":"ok",why:bad?"內容有不能用的字詞":"",at:now+Math.round((60+Math.random()*7140)*1000)});
        snSave(d); toast(bad?"投稿被退回：內容有不能用的字詞":"已送出，公司審核後會發布"); ui.snDraft=null; navBack(); break; }
      if(dr.mode==="story"&&svSnLock()&&!isAdminAcct()){ toast("節目播出期間，個人限時動態暫停使用"); return; }
      if(dr.mode==="story"){ const m0=dr.media[0]; d.stories.push({id:"st"+Date.now(),uid:me,mid:m0.mid,ts:Date.now(),...(dr.mus?{mus:dr.mus}:{}),...(dr.ov?{ov:dr.ov}:{}),...((dr.stx||[]).length?{stx:dr.stx}:{}),...((dr.ment||[]).length?{ment:dr.ment}:{}),...(m0.type==="video"?{vid:{poster:m0.poster||"",dur:m0.dur||15,w:m0.w,h:m0.h}}:{}),...(dr.aud==="cf"?{cf:1}:{})}); toast(dr.aud==="cf"?"已分享給摯友":"已分享到限時動態"); }
      else { const gp0=!svSnLock()&&dr.as&&typeof svSnGrp==="function"?svSnGrp():null, gp=gp0&&gp0.as===dr.as?gp0:null, lk=svSnLock()||gp, as=isAdminAcct()&&dr.as&&snOfAccs().includes(dr.as)?dr.as:lk?lk.as:me; d.posts.push({id:"sp"+Date.now(),uid:as,...(lk&&as===lk.as?{by:me}:{}),media:dr.media.length?dr.media.map(m=>{ const o={...m}; delete o.file; delete o.url; return o; }):[],...(dr.alb&&!dr.media.length?{alb:dr.alb}:{}),cap,ts:Date.now(),...(dr.mus?{mus:dr.mus}:{}),...((dr.tags||[]).length?{tags:dr.tags.slice(),...(dr.tagPos?{tagPos:Object.fromEntries(dr.tags.filter(x=>dr.tagPos[x]).map(x=>[x,dr.tagPos[x]]))}:{})}:{})}); toast("已分享"); }
      snSave(d); try{ snMentNotify(dr.mode==="story"?(dr.ment||[]).map(x=>x.u):(dr.tags||[]),dr.mode==="story"?"在限時動態中提到你":"在貼文中標註了你"); }catch(e){} ui.snDraft=null; navBackTo("#/"+session().role+"/sns"); window.scrollTo(0,0); break; }
    case "snAlbPick": { const L=snAlbSongs(); snSheet([[...L.map(x=>[`《${x.title}》${(groupOf(x.gid)||{}).name?"・"+groupOf(x.gid).name:""}`,"snAlbSet",`data-v="${x.id}"`,{ic:"music"}]),["不用專輯（改回照片）","snAlbSet",`data-v=""`,{ic:"x"}]]]); break; }
    case "snAlbSet": { const dr=ui.snDraft; if(!dr) break; const x=t.dataset.v&&songOf(t.dataset.v); dr.alb=x?{gid:x.gid,title:x.title,sid:x.id}:null; dr.cap=((document.getElementById("snCap")||{}).value||dr.cap||""); layer.innerHTML=""; render(); break; }
    case "snStory": if(t.dataset.v) snOpenStory(t.dataset.v,t.dataset.o==="1"); break;
    case "snSnd": snSndToggle(); break;
    case "snCmRe": { ui.snRe={p:t.dataset.id,c:t.dataset.v,u:t.dataset.u}; const i0=document.getElementById("snCmIn"); if(i0) i0.value="@"+t.dataset.u+" "; } snOpenCm(t.dataset.id); setTimeout(()=>{ const i=document.getElementById("snCmIn"); if(i){ i.focus(); const n=i.value.length; try{ i.setSelectionRange(n,n); }catch(e){} } },60); break;
    case "snCmReX": ui.snRe=null; snOpenCm(t.dataset.id); break;
    case "snCmLk": { const d=snDB(), me=snMeId(), c=(d.cms[t.dataset.id]||[]).find(x=>x.id===t.dataset.v); if(!c) break; const L=c.lk=c.lk||[], i=L.indexOf(me); if(i>=0) L.splice(i,1); else L.push(me); snSave(d); t.classList.toggle("on",i<0); const sm=t.previousElementSibling&&t.previousElementSibling.querySelector("small"); snOpenCm(t.dataset.id); break; }
    case "snEditCap": { const d=snDB(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; layer.innerHTML=""; edSheet("編輯說明",{id:"snCapEd",val:p.cap||"",max:2200,multi:true,ph:"寫點說明…",ok:`data-a="snEditCapOk" data-id="${p.id}"`}); break; }
    case "snEditCapOk": { const v=((document.getElementById("snCapEd")||{}).value||"").trim(); if(v&&!isAdminAcct()&&banBlock(v)) break; const d=snDB(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; p.cap=v; p.ed=Date.now(); snSave(d); layer.innerHTML=""; render(); toast("已更新"); break; }
    case "snTagGo": layer.innerHTML=""; navTo("#/"+session().role+"/sns?p=tag&id="+encodeURIComponent(t.dataset.v)); break;
    case "snAtGo": { const u=snAllUsers().find(x=>(x.u||"").toLowerCase()===t.dataset.v); if(!u){ toast("找不到這個帳號"); break; } layer.innerHTML=""; navTo("#/"+session().role+"/sns?p=profile&id="+encodeURIComponent(u.id)); break; }
    case "snFl": ui.snFlK=t.dataset.k; ui.snFlQ=""; navTo("#/"+session().role+"/sns?p=fl&id="+encodeURIComponent(t.dataset.v)); break;
    case "snFlK": ui.snFlK=t.dataset.v; render(); break;
    case "snFlRm": { const v=t.dataset.v; ask("要移除這位粉絲嗎？對方不會收到通知。",()=>{ const d=snDB(), me=snMeId(), F=snFol(d,v), i=F.indexOf(me); if(i>=0) F.splice(i,1); snSave(d); render(); },{ok:"移除"}); break; }
    case "snRecX": try{ localStorage.removeItem(snRecKey()); }catch(e){} render(); break;
    case "snTagPick": { const dr=ui.snDraft; if(!dr) break; if((dr.media||[]).length){ snTgOpen(); break; }   /* 有照片：照 IG 點在照片上標 */ const cap=document.getElementById("snCap"); if(cap) dr.cap=cap.value; const me=snMeId(), d=snDB(), U=[...new Set([...snFol(d,me),...snAllUsers().map(x=>x.id)])].filter(x=>x!==me).map(snUser).filter(Boolean).slice(0,60);
      setLayer(`<div class="sn-shw" data-a="tCloseLayer"><div class="sn-sh" role="dialog" aria-label="標註人物"><i class="sn-grab"></i><b class="sn-sht">標註人物</b><div class="sn-tpl">${U.map(u=>`<button class="${(dr.tags||[]).includes(u.id)?"on":""}" data-a="snTagT" data-v="${u.id}">${snAv(u,40)}<span><b>${esc(u.u)}</b><small>${esc(u.name)}</small></span><i></i></button>`).join("")}</div><button class="sn-tpok" data-a="snTagDone">完成</button></div></div>`,"sntag");
      requestAnimationFrame(()=>{ const w=layer.querySelector(".sn-shw"); if(w) w.classList.add("open"); }); break; }
    case "snTagT": { const dr=ui.snDraft; if(!dr) break; const L=dr.tags=dr.tags||[], i=L.indexOf(t.dataset.v); if(i>=0) L.splice(i,1); else if(L.length>=20) toast("最多標註 20 人"); else L.push(t.dataset.v); t.classList.toggle("on",i<0); break; }
    case "snTagDone": layer.innerHTML=""; render(); break;
    case "snLikers": snLikers(t.dataset.id); break;
    case "snPRestore": { const raw=S.get(snKey("posts"),[])||[], x=raw.find(y=>y.id===t.dataset.v&&y.del); if(!x) break; const d=snDB(), now=Date.now(), c={...x,id:"p"+now.toString(36),ts:x.ots||now}; delete c.del; delete c.ots; delete c.by; delete c.rest; d.posts.push(c); snSave(d); S.set(snKey("posts"),(S.get(snKey("posts"),[])||[]).map(y=>y.id===x.id?{...y,rest:now}:y)); toast("已救回來，貼文回到原本的位置"); render(); break; }   /* 用新的編號放回去（舊編號有刪除記號） */
    case "snSubPull": ask("撤下這則投稿？已經發布的也會從官方帳號拿掉。",()=>{ const d=snDB(), x=(d.sub||[]).find(y=>y.id===t.dataset.v); if(!x) return; x.st="no"; x.why="管理員撤下"; snSave(d); toast("已撤下"); render(); }); break;
    case "snSubNew": ui.snDraft={media:[],cap:"",mode:"sub"}; navTo("#/"+session().role+"/sns?p=new&id=sub"); break;
    case "snNatShare": { const h=location.href.split("#")[0]+"#/"+session().role+"/sns?p=post&id="+encodeURIComponent(t.dataset.id); try{ navigator.share({url:h}).catch(()=>{}); }catch(e){} break; }
    case "snLkX": { layer.innerHTML=""; if(ui.snLkDirty){ ui.snLkDirty=0; render(); } break; }
    case "snLkFol": { const d=snDB(), me=snMeId(), v=t.dataset.v, L=snFol(d,me), i=L.indexOf(v); d.req=d.req||{};
      if(i<0&&snPriv(d,v)){ const R=d.req[v]=d.req[v]||[], j=R.indexOf(me); if(j>=0) R.splice(j,1); else R.push(me); }
      else if(i>=0) L.splice(i,1); else { L.push(v); ((d.folAt=d.folAt||{})[me]=d.folAt[me]||{})[v]=Date.now(); }
      (d.folTs=d.folTs||{})[me]=Date.now(); snSave(d); ui.snLkDirty=1; const n=document.createElement("div"); n.innerHTML=snLkBtn(snDB(),v); t.replaceWith(n.firstElementChild); break; }
    case "snStHeart": { const d=snDB(), me=snMeId(), id=t.dataset.id, L=(d.slk=d.slk||{})[id]=d.slk[id]||[], i=L.indexOf(me); if(i>=0) L.splice(i,1); else { L.push(me); dmAppend(me,t.dataset.u,{text:"❤️",story:id,ts:Date.now()}); snFlyHearts(t); } snSave(d); t.classList.toggle("on",i<0); break; }
    case "snStReact": { const me=snMeId(); dmAppend(me,t.dataset.u,{text:t.dataset.v,story:t.dataset.id,ts:Date.now()}); t.classList.add("pop"); toast("已傳送"); break; }
    case "snRcBar": { const R=[...document.querySelectorAll(".sn-reels.one .sn-reel1")], h=innerHeight/2; let best=null, bd=1e9; R.forEach(x=>{ const r=x.getBoundingClientRect(), dd=Math.abs((r.top+r.bottom)/2-h); if(dd<bd){ bd=dd; best=x; } }); const b=best&&best.querySelector('[data-a="snCm"]'); if(b) b.click(); break; }
    case "snDmSet": snDmSetOpen(t.dataset.id); break;
    case "snDmTh": { const o=dmSet(t.dataset.id); o.th=t.dataset.v||""; dmSetSave(t.dataset.id,o); snStPopX(); render(); snDmSetOpen(t.dataset.id); break; }
    case "snDmThPick": snStPop(`<div class="sn-dmthw"><i class="sn-grab"></i><b>主題</b><div class="sn-dmthg">${DM_TH.map(([k,n])=>`<button class="${(dmSet(t.dataset.id).th||"")===k?"on":""}" data-a="snDmTh" data-id="${t.dataset.id}" data-v="${k}"><span class="dmth-${k}"><i></i><i></i></span><small>${n}</small></button>`).join("")}</div></div>`,"stp-sh"); break;
    case "snDmNk": { const id=t.dataset.id, who=t.dataset.v, u=snUser(who)||{}; askText(`${u.u||""} 的暱稱`,dmNick(who,id)||"",{ph:"只有這個聊天室看得到，留空就清掉",max:20}).then(v=>{ if(v===null) return; if(v.trim()&&banBlock(v)) return; const o=dmSet(id); o.nk=o.nk||{}; if(v.trim()) o.nk[who]=v.trim().slice(0,20); else delete o.nk[who]; dmSetSave(id,o); snDmNkOpen(id); render(); }); break; }
    case "snDmNkList": snDmNkOpen(t.dataset.id); break;
    case "snDmTg": { const id=t.dataset.id, f=t.dataset.v, me=snMeId(), o=dmSet(id), L=o[f]=o[f]||[], i=L.indexOf(me); if(i>=0) L.splice(i,1); else L.push(me); dmSetSave(id,o); toast(f==="bl"?(i>=0?"已解除封鎖":"已封鎖"):f==="rs"?(i>=0?"已解除限制":"已限制"):(i>=0?"已開啟通知":"已關閉通知")); snStPopX(); render(); snDmSetOpen(id); break; }
    case "snDmOpt": snStPop(`<div class="sn-stmenu"><button data-a="snDmTg" data-id="${t.dataset.id}" data-v="rs">${si("lock")}${(dmSet(t.dataset.id).rs||[]).includes(snMeId())?"解除限制":"限制"}</button><button class="red" data-a="snDmTg" data-id="${t.dataset.id}" data-v="bl">${si("x")}${(dmSet(t.dataset.id).bl||[]).includes(snMeId())?"解除封鎖":"封鎖"}</button><button class="red" data-a="snDmRep" data-id="${t.dataset.id}">${si("more2")}檢舉</button><button data-a="snStPopX">取消</button></div>`,"stp-sh"); break;
    case "snDmRep": { const id=t.dataset.id; snStPopX(); ask("要向管理員檢舉這個帳號嗎？",()=>{ try{ const L=S.get(K.reports,[])||[]; L.push({id:"rp"+Date.now(),key:"dm:"+Date.now(),kind:"dm",target:id,by:snMeId(),name:(snUser(id)||{}).u||id,text:"SNS 私訊檢舉："+((snUser(id)||{}).u||id),ts:Date.now()}); S.set(K.reports,L); }catch(e){} toast("已送出檢舉"); }); break; }
    case "snStMore": { const id=t.dataset.v, d=snDB(), x=d.stories.find(y=>y.id===id), me=snMeId(); clearTimeout(ui.snStT); const bar=layer.querySelector(".sn-sbar u.run"); if(bar) bar.style.setProperty("--ps","paused"); const v=layer.querySelector(".sn-svid"); if(v) v.pause();
      snStPop(`<div class="sn-stmenu">${x&&x.uid===me?`<button data-a="snHlNew">${si("heart")}加到精選動態</button>`:""}<button class="red" data-a="snStDelAsk" data-v="${id}">${si("trash")}刪除</button><button data-a="snStPopX">取消</button></div>`); break; }
    case "snStDelAsk": { const id=t.dataset.v; snStPopX(); ask("要刪除這則限時動態嗎？",()=>{ const d=snDB(), me=snMeId(); d.stories=d.stories.map(x=>x.id===id&&!x.del?{...snStDel(x),by:me}:x); snSave(d); toast("已刪除限時動態"); clearTimeout(ui.snStT); if(ui.snStory) snShowStory(); }); break; }
    case "snStPopX": snStPopX(); if(ui.snStory) snShowStory(); break;
    case "snStViews": { snStViewers(t.dataset.v); break; }
    case "snStViewsOld": { const d=snDB(), me=snMeId(), V=Object.keys(d.seen).filter(x=>x!==me&&(d.seen[x]||{})[t.dataset.v]).map(snUser).filter(Boolean); clearTimeout(ui.snStT);
      snSheet([V.length?V.map(u=>[`${snAv(u,32)}<b>${esc(u.u)}</b>${(((d.slk||{})[t.dataset.v])||[]).includes(u.id)?`<i class="snsh-lk">${si("heart")}</i>`:""}`,"snsGo",`data-v="profile" data-id="${u.id}"`]):[["還沒有人看過","tCloseLayer",""]]],{title:V.length?`${V.length} 位看過`:""}); break; }
    case "snDmTap": { const now=Date.now(), k=t.dataset.v+":"+t.dataset.i; if(ui.snDmT&&ui.snDmT.k===k&&now-ui.snDmT.ts<320){ ui.snDmT=null; const me=snMeId(), key=dmKey(me,t.dataset.v), L=S.get(key,[])||[], x=L[+t.dataset.i]; if(!x) break; const lk=x.lk=x.lk||[], i=lk.indexOf(me); if(i>=0) lk.splice(i,1); else lk.push(me); S.set(key,L); render(); } else ui.snDmT={k,ts:now}; break; }
    case "snReqOk": case "snReqNo": { const d=snDB(), me=snMeId(), v=t.dataset.v; d.req=d.req||{}; d.req[me]=(d.req[me]||[]).filter(x=>x!==v); if(a==="snReqOk"){ const F=snFol(d,v); if(!F.includes(me)) F.push(me); } snSave(d); render(); break; }
    case "snPrivT": { const d=snDB(), me=snMeId(); if(snForcePriv(me)){ toast("你已經出道了，這個舊帳號只能維持私人帳號"); break; } const pr=d.prof[me]=d.prof[me]||{}; pr.priv=!pr.priv; if(!pr.priv&&d.req&&d.req[me]&&d.req[me].length){ d.req[me].forEach(x=>{ const F=snFol(d,x); if(!F.includes(me)) F.push(me); }); d.req[me]=[]; } snSave(d); render(); toast(pr.priv?"已改成私人帳號":"已改成公開帳號"); break; }
    case "snToStory": { if(svSnLock()&&!isAdminAcct()){ toast("節目播出期間，個人限時動態暫停使用"); break; } const d=snDB(), me=snMeId(), p=d.posts.find(x=>x.id===t.dataset.id); if(!p) break; d.stories.push({id:"st"+Date.now(),uid:me,post:p.id,ts:Date.now()}); snSave(d); layer.innerHTML=""; render(); toast("已加到你的限時動態"); break; }
    case "snStoryPost": { clearTimeout(ui.snStT); ui.snStory=null; layer.innerHTML=""; const d=snDB(), p=d.posts.find(x=>x.id===t.dataset.id); navTo("#/"+session().role+"/sns?p="+(p&&snIsVid(p)?"reels":"post")+"&id="+encodeURIComponent(t.dataset.id)); break; }
    case "snHlPick": t.classList.toggle("on"); break;
    case "snHlDel": { const id=t.dataset.v; ask("要刪除這個精選嗎？",()=>{ const d=snDB(), me=snMeId(); d.hl=d.hl||{}; d.hl[me]=(d.hl[me]||[]).filter(h=>h.id!==id); snSave(d); clearTimeout(ui.snStT); ui.snStory=null; layer.innerHTML=""; render(); toast("已刪除精選"); }); break; }
    case "snHl": { const d=snDB(), h=snHls(d,t.dataset.v).find(x=>x.id===t.dataset.id); if(!h||!h.items.length) break; ui.snStory={order:[t.dataset.v],ui:0,si:0,list:h.items,title:h.title,hid:h.id}; snShowStory(); break; }
    case "snHlNew": { snStPopX(); clearTimeout(ui.snStT); snHlPick(); break; }
    case "snHlTog": { const b=t.closest("[data-id]"); if(b){ b.classList.toggle("on"); const n=document.querySelectorAll(".sn-hlg .on").length, nx=document.querySelector('[data-a="snHlNext"]'); if(nx) nx.disabled=!n; } break; }
    case "snHlNext": { const pk=[...document.querySelectorAll(".sn-hlg .on")].map(b=>b.dataset.id); if(!pk.length) break; ui.snHlPk=pk; const d=snDB(), me=snMeId(), c=d.stories.find(x=>x.id===pk[0]);
      snStPop(`<div class="sn-hlw"><header><button data-a="snHlBack">${si("back")}</button><b>新增精選動態</b><button class="go" data-a="snHlOk">完成</button></header><div class="sn-hlcv">${c?snStThumb(d,c,(snUser(me)||{}).g):""}</div><input id="snHlIn" class="sn-hlname" maxlength="15" placeholder="精選動態名稱" autocomplete="off"><p class="sn-hln">已選 ${pk.length} 則</p></div>`,"stp-full"); setTimeout(()=>{ const i=document.getElementById("snHlIn"); if(i) i.focus(); },250); break; }
    case "snHlBack": snHlPick(ui.snHlPk); break;
    case "snHlNewOld": { const d=snDB(), me=snMeId(), S2=d.stories.filter(x=>x.uid===me&&!x.del).sort((a,b)=>a.ts-b.ts); if(!S2.length){ toast("先發一則限時動態吧"); break; }
      tieModal("新增精選",`<input id="snHlIn" class="a-nick-in" maxlength="15" placeholder="輸入文字"><span class="sn-hlpk">${S2.slice().reverse().map((s,i)=>`<button class="${i===0?"on":""}" data-a="snHlPick" data-id="${s.id}">${snStThumb(d,s,snUser(me).g)}<i></i></button>`).join("")}</span>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="snHlOk">新增</button>`,"row sn-hlm"); hydrateMedia(layer); setTimeout(()=>{ const i=document.getElementById("snHlIn"); if(i) i.focus(); },200); break; }
    case "snHlOk": { const v=((document.getElementById("snHlIn")||{}).value||"").trim()||"精選"; if(banBlock(v)) break; const d=snDB(), me=snMeId(); d.hl=d.hl||{}; const pk=ui.snHlPk||[...document.querySelectorAll(".sn-hlpk .on")].map(b=>b.dataset.id); ui.snHlPk=null; if(!pk.length){ toast("至少選一則"); break; } snStPopX(); (d.hl[me]=d.hl[me]||[]).push({id:"hl"+Date.now(),title:v,items:d.stories.filter(x=>x.uid===me&&pk.includes(x.id)).sort((a,b)=>a.ts-b.ts)}); snSave(d); layer.innerHTML=""; render(); toast("已新增精選"); break; }
    case "snCreate": snSheet([[["貼文","snNewP",'data-v="post"',{ic:"grid"}],["限時動態","snNewP",'data-v="story"',{ic:"plus"}]]],{title:"建立"}); break;
    case "snNewP": layer.innerHTML=""; ui.snDraft={media:[],cap:"",mode:t.dataset.v}; navTo("#/"+route().role+"/sns?p=new"+(t.dataset.v==="story"?"&id=story":"")); break;
    case "snFeedSw": snSheet([[["為你推薦","snFeedSet",'data-v="all"',{ic:"home",on:(ui.snFeed||"all")==="all"}],["追蹤中","snFeedSet",'data-v="following"',{ic:"user",on:ui.snFeed==="following"}]]]); break;
    case "snFeedSet": ui.snFeed=t.dataset.v; ui.snFN=15; layer.innerHTML=""; render(); window.scrollTo(0,0); break;
    case "snMenu": snSheet([[["已儲存","snSavedTab","",{ic:"save"}],["摯友","snsGo",'data-v="cf"',{ic:"star"}]],[["分享個人檔案","snShareMe","",{ic:"send"}]]]); break;
    case "snAud": if(ui.snDraft){ ui.snDraft.aud=t.dataset.v; render(); } break;
    case "snCfT": { const d=snDB(), me=snMeId(), L=(d.cf=d.cf||{})[me]=d.cf[me]||[], i=L.indexOf(t.dataset.v); if(i>=0) L.splice(i,1); else L.push(t.dataset.v); snSave(d); t.classList.toggle("on",i<0); break; }
    case "snRf": ui.snRf=t.dataset.v; render(); window.scrollTo(0,0); break;
    case "snSugX": { const me=snMeId(); try{ const k="hc_sndis_"+me, L=JSON.parse(localStorage.getItem(k)||"[]"); L.push(t.dataset.v); localStorage.setItem(k,JSON.stringify(L.slice(-200))); }catch(e){} const y=window.scrollY; render(); window.scrollTo(0,y); break; }
    case "snFlCat": ui.snFlCat=ui.snFlCat===t.dataset.v?null:t.dataset.v; render(); break;
    case "snFlSort": snSheet([[["預設","snFlSortSet",'data-v="def"',{on:!ui.snFlSort||ui.snFlSort==="def"}],["最新追蹤","snFlSortSet",'data-v="new"',{on:ui.snFlSort==="new"}],["最早追蹤","snFlSortSet",'data-v="old"',{on:ui.snFlSort==="old"}]]],{title:"排序方式"}); break;
    case "snFlSortSet": ui.snFlSort=t.dataset.v; layer.innerHTML=""; render(); break;
    case "snSavedTab": layer.innerHTML=""; ui.snTab="saved"; render(); break;
    
    case "snStoryNav": { const st=ui.snStory; if(!st) break; clearTimeout(ui.snStT); if(+t.dataset.v<0){ if(st.si>0) st.si--; else if(st.ui>0){ st.ui--; st.si=0; } } else st.si++; snShowStory(); break; }
    case "snStoryX": clearTimeout(ui.snStT); ui.snStory=null; snMusStop(); snStClose(); break;
    case "snMusAdd": snMusList(); break;
    case "snMusUp": snMusPick(); break;
    case "snMusSong": snMusSong(t.dataset.id); break;
    case "snMusInfo": e.preventDefault(); e.stopPropagation(); snMusInfo(t.dataset.k); break;
    case "snMiNo": break;
    case "snMiX": snMiClose(true); break;
    case "snMiGo": { const o=SN_MUSK[t.dataset.k]; snMiClose(false); if(!o) break; const m=o.m;
      if(m.src==="app"&&m.sid&&songOf(m.sid)){ clearTimeout(ui.snStT); if(ui.snStory){ ui.snStory=null; snMusStop(); layer.innerHTML=""; } navTo(session().role==="artist"?"#/artist?tab=foc":"#/fan/core?p=promo"); window.scrollTo(0,0); break; }   /* App 的歌 → 打歌頁 */
      const uid=m.src==="orig"&&m.uid?m.uid:o.who; if(uid){ const b=document.createElement("button"); b.dataset.a="snsGo"; b.dataset.v="profile"; b.dataset.id=uid; b.hidden=true; document.body.appendChild(b); b.click(); b.remove(); } else snMiClose(true); break; }
    case "snMiRep": { const k=t.dataset.k, o=SN_MUSK[k]; snMiClose(false); if(!o) break; const isS=k.startsWith("s:"), id=k.slice(2), u=snUser(o.who)||{};
      ask(`檢舉這則${isS?"限時動態":"貼文"}使用的音樂？管理員會審核。`,()=>{ reportItem("sns",{wid:id,text:"音樂："+snMusLabel(o.m),name:u.u||"",who:o.who}); toast("已送出檢舉"); },{title:"檢舉音樂",ok:"檢舉"});
      if(isS&&ui.snStory){ const st=ui.snStory; ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },6000); } break; }
    case "snMusDel": if(ui.snDraft){ ui.snDraft.mus=null; render(); try{ steMusTag(); }catch(e){} } break;
    case "snEdTool": { const v=t.dataset.v; if(v==="text") steTextOpen(null); else if(v==="stk") steStkOpen(); else if(v==="men") steMenOpen(); else steDrawOpen(); break; }
    case "snEdClose": { const dr=ui.snDraft; STE=null; layer.innerHTML=""; if(dr){ dr.media=[]; dr.ov=null; } render(); break; }
    case "snEdFx": { const i=STE_FX.findIndex(f=>f[0]===(STE.fx||"")); STE.fx=STE_FX[(i+1)%STE_FX.length][0]; steTextRefresh(); break; }
    case "snEdMenAdd": { STE.items.push({t:"men",uid:t.dataset.v,x:.5,y:.55,s:1,r:0}); const p=document.getElementById("stePanel"); if(p){ p.className="ste-panel"; p.innerHTML=""; } steRender(); break; }
    case "snEdFont": STE.font=(STE.font+1)%STE_FONT.length; steTextRefresh(); break;
    case "snEdBgT": STE.bg=STE.bg?0:1; steTextRefresh(); break;
    case "snEdAlign": STE.al=STE.al==="center"?"left":STE.al==="left"?"right":"center"; steTextRefresh(); break;
    case "snEdCol": STE.col=t.dataset.v; steTextRefresh(); break;
    case "snEdTextOk": steTextOk(); break;
    case "snEdStkTab": ui.stkTab=t.dataset.v; steStkOpen(); break;
    case "snEdStkAdd": { const [sp,k]=t.dataset.v.split("|"); STE.items.push({t:"stk",tok:[sp,k],x:.5,y:.45,s:1,r:0}); const p=document.getElementById("stePanel"); if(p){ p.className="ste-panel"; p.innerHTML=""; } steRender(); break; }
    case "snEdPanelX": { const p=document.getElementById("stePanel"); if(p){ p.className="ste-panel"; p.innerHTML=""; } break; }
    case "snEdUndo": STE.strokes.pop(); steDrawAll(); break;
    case "snEdPenW": STE.pen.w=+t.dataset.v; steDrawOpen(); break;
    case "snEdPenC": STE.pen.c=t.dataset.v; steDrawOpen(); break;
    case "snEdDrawOk": { STE.tool=null; const r=document.getElementById("steRoot"); if(r) r.classList.remove("drawing"); const p=document.getElementById("stePanel"); if(p){ p.className="ste-panel"; p.innerHTML=""; } break; }
    case "snEdShare": steShare(t.dataset.v); break;
    case "snMusPv": snMusPv(); break;
    case "snMusOk": snMusOk(); break;
    case "snMusX": snMusPvStop(); snMusBuf=null; ui.snMusT=null; layer.innerHTML=""; steBack(); break;
    case "snMusTg": { ui.snMusOn=!(ui.snMusOn&&snMusCur===t.dataset.k); if(ui.snMusOn) snMusPlay(t.dataset.v,t.dataset.k); else snMusStop(); break; }
    case "snStoryDel": { const id=t.dataset.v; const d=snDB(); d.stories=d.stories.map(x=>x.id===id&&!x.del?snStDel(x):x); snSave(d); toast("已刪除限時動態"); clearTimeout(ui.snStT); if(ui.snStory){ snShowStory(); } break; }
    case "snAdmUser": { const uid=t.dataset.v, av=snGrpAv(uid)||{}, ad=new Date(av.ts||0); snSheet([[...(av.by?[[`頭像是 ${esc(realName(av.by)||(ACCOUNTS[av.by]||{}).name||acctUser(av.by))} 換的・${ad.getMonth()+1}/${ad.getDate()} ${pad(ad.getHours())}:${pad(ad.getMinutes())}`,"none","",{ic:"user"}]]:[]),["限動紀錄","snStLog",`data-v="${uid}"`,{ic:"clock"}],["刪除這個帳號的所有 SNS 貼文","snAdmWipe",`data-v="${uid}"`,{ic:"trash",red:1}]]]); break; }
    case "snStLog": { snStLog(t.dataset.v); break; }
    case "snStRestore": { const d=snDB(), x=d.stories.find(y=>y.id===t.dataset.v); if(!x) break; const now=Date.now(), c={...x,id:"st"+now,ts:x.ots&&x.ots>now-864e5?x.ots:now}; delete c.del; delete c.ots; d.stories.push(c); snSave(d); toast("已救回來"); snStLog(x.uid); break; }   /* 用新的編號放回去（舊編號有刪除記號，別支手機會一直蓋掉）；已超過 24 小時就從現在重新算 */
    case "snAdmWipe": { const uid=t.dataset.v; ask("要刪除這個帳號在 SNS 的所有貼文和限時動態嗎？",()=>{ const d=snDB(); snPDel(d,p=>p.uid===uid,"管理員刪除整個帳號"); d.stories=d.stories.map(x=>x.uid===uid&&!x.del?snStDel(x):x); snSave(d); layer.innerHTML=""; render(); toast("已刪除"); }); break; }
    case "snsExit": { let f=ui.snsFrom; ui.snsFrom=null;
      /* 重新整理過不知道從哪進來：找進 SNS 之前的那一頁；找不到就回首頁（不會只退一步又停在 SNS 裡） */
      if(!f){ const cur=NAV_BASE+NAV_D; for(let i=cur-1;i>=0;i--){ if(NAV_STK[i]&&!NAV_STK[i].includes("/sns")){ f=NAV_STK[i]; break; } } }
      if(f) navBackTo(f); else navRoot("#/"+session().role); break; }
  }
});
/* 最近搜尋：從搜尋結果點進去的帳號記下來（只存在這支手機） */
document.addEventListener("click",e=>{ const t=e.target.closest('[data-rec="1"]'); if(t&&t.dataset.id) snRecAdd(t.dataset.id); },true);
/* 限時動態回覆：打字時先停住，送出變成私訊 */
document.addEventListener("focusin",e=>{ if(e.target.id==="snStReIn") clearTimeout(ui.snStT); });
document.addEventListener("submit",e=>{ if(e.target.id!=="snStReF") return; e.preventDefault(); const i=document.getElementById("snStReIn"), v=(i&&i.value||"").trim(); if(!v) return; if(!isAdminAcct()&&banBlock(v)) return;
  dmAppend(snMeId(),e.target.dataset.u,{text:v,story:e.target.dataset.id,ts:Date.now()}); i.value=""; i.blur(); toast("已傳送"); const st=ui.snStory; if(st){ clearTimeout(ui.snStT); ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },2500); } });
/* 私訊傳照片 */
document.addEventListener("change",async e=>{ if(!(e.target.id==="snDmPic"||(e.target.classList&&e.target.classList.contains("sn-dmpic2")))) return; const f=e.target.files&&e.target.files[0], to=e.target.dataset.id; if(!f||!to) return; try{ const {blob,w,h}=await prepPhoto(f), id="sdm"+Date.now(); await MDB.put(id,blob); dmAppend(snMeId(),to,{text:"",mid:id,w,h,ts:Date.now()}); render(); }catch(err){ toast("這張照片讀不出來"); } });

