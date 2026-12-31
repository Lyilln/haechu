/* HAECHU｜打歌、翻譯、簽售、開播音樂 */
/* =========================================================
   音樂節目（打歌）：照群組規則
   ・五個節目：THE SHOW（二）、Show Champion（三）、M COUNTDOWN（四）、Show! Music Core（六）、INKIGAYO（日）
   ・每首歌各算各的（跟現實一樣）：發歌那一週＝宣傳週（不排名、不投票），下一週起連續 4 個打歌週，打完下檔
     → 管理員可以在 FOC 把本週手動改成宣傳週（全部暫停排名）
   ・打歌週開放投票；粉絲應援方式：SHOP 買專輯、MV 按愛心、投票
   ・一位得主由管理員在 FOC 公布
   ・同一首歌在同一個節目連續三週一位＝三冠王，之後不再列入那個節目的一位候選
   ・積分：一位 +2000／5台冠軍（同一首歌拿過五個節目的一位）+5000／
          AK（同一週五個節目全拿）+10000／PAK（4 個打歌週都有一位）+15000
   ・MC：每月輪替，主持一個節目每週 +500（照積分表 MC 一次 +500）
   ========================================================= */
const SHOWS=[{id:"ts",name:"THE SHOW",day:2},{id:"sc",name:"Show Champion",day:3},{id:"mcd",name:"M COUNTDOWN",day:4},{id:"mb",name:"Show! Music Core",day:6},{id:"ink",name:"INKIGAYO",day:0}];
const WDAY=["日","一","二","三","四","五","六"];
/* ===== 打歌：全群同一個月曆（每月第一週宣傳、中間排名、最後一週打歌）＋虛擬對手 =====
   ・新歌 MV 一公開就加入打歌，打滿 4 個能排名的週自動下檔（碰到宣傳週往後延）；同一團有新歌（回歸）時，舊歌直接下檔換新的
   ・同一個節目的參賽歌不到 3 首：自動補虛擬對手，分數要超過它們才拿得到一位，一個人也不會白拿 */
const MSA={WEEKS:4,MIN:3}, MDAY=864e5;
function songRel(s){ if(!s) return 0; if(s.rel) return s.rel; const m=/^s(\d{12,13})$/.exec(String(s.id)); return m?+m[1]:0; }
/* 11/17 照現實打歌節目：每首歌各算各的——發歌那一週是它的宣傳週（不排名），下一週起連續 4 個打歌週，打完下檔 */
const MS_NEW=new Date(2026,10,17,11).getTime();   /* 新規則上路：這週已經在排名的歌不會突然被踢掉 */
const songPromoEnd=r=>r<MS_NEW&&weekKey(r)===weekKey(MS_NEW)?r:wkDate(shiftWeek(weekKey(r),1)).getTime();
const songEndTs=r=>wkDate(shiftWeek(weekKey(r),1+MSA.WEEKS)).getTime();
function songPhase(s,at){ if(!s||s.demo) return "act"; const r=songRel(s); if(!r) return "act"; const t=at||Date.now(); return t<r?"pre":t<songPromoEnd(r)?"promo":t<songEndTs(r)?"act":"end"; }
const songWeekNo=(s,at)=>{ const r=songRel(s); return r?Math.floor(((at||Date.now())-r)/MDAY/7)+1:0; };
const songActIn=(s,show,wk)=>songPhase(s,showEndTs(show,wk))==="act";
const NPC_SONGS=[["AURAVEIL","Glass Garden"],["ODDLINE","Midnight Bus"],["PRISMA9","Sugar Rush"],["KIRAZ","Moonwalk"],["MELLOWMOON","Paper Hearts"],["NOVELLE","Blue Signal"],["ROSÉVA","Last Train"],["HYUNE","Daydream"]];
const npcSongs=()=>NPC_SONGS.map(([g,t])=>[npcN(g),t]);   /* 撞名的換成備用名字 */
/* 虛擬對手：分數照這週已經過了多少慢慢長上去，節目播出時到最終分數 */
function npcRivals(show,wk){ wk=wk||curWeek(); const n=showRank(show,wk).length; if(!n||n>=MSA.MIN) return [];
  const h=strHash(wk+"|"+show), start=wkDate(wk).getTime(), end=showEndTs(show,wk), prog=Math.max(0,Math.min(1,(Date.now()-start)/Math.max(1,end-start)));
  /* 虛擬歌手的分數跟著真的歌走（社群人數少，分數不能高到追不上）：預估本週真歌的最高分，虛擬歌手落在它的 55%～125% */
  const R=showRank(show,wk), cur=Math.max(0,...R.map(x=>(x.sc&&x.sc.total)||0)), proj=Math.max(300,cur/Math.max(.5,prog));   /* 11/23 一週剛開始時不要高估（以前最多估成 4 倍） */
  return Array.from({length:MSA.MIN-n},(_,k)=>{ const [g,t]=npcSongs()[(h+k*3)%npcSongs().length], r=((h>>>(k*4+1))%1000)/1000, fin=proj*(.4+.55*r);   /* 11/23 她說虛擬歌手太難超過：改成真歌最高分的 40%～95%，真歌跟上進度就贏得過；要贏還是得投票、按讚 */ return {npc:1,name:g,title:t,total:Math.round(fin*(.12+.88*prog))+npcVotePts(g,show,wk)}; }).sort((a,b)=>b.total-a.total); }
/* 11/17 粉絲也可以投虛擬歌手：票跟真的歌記在同一本帳（"npc:團名"），一票的分數也一樣 */
function npcVotePts(name,show,wk){ try{ const sid="npc:"+name, v=musDemoOn()?(((ui.dmV2||{})[show]||{})[sid]||0):showVotes(sid,show,wk); return Math.round(v*msW(show).vote); }catch(e){ return 0; } }
const npcTop=(show,wk)=>npcRivals(show,wk)[0]||null;
const npcWon=(show,wk)=>{ const o=((getMShow().npcWin||{})[wk||curWeek()]||{})[show]||null; return o&&o.name?{...o,name:npcN(o.name)}:o; };
const MSP={win:2000,five:5000,ak:10000,pak:15000};
function wkDate(wk){ const [y,m,d]=wk.split("-").map(Number); return new Date(y,m-1,d); }
function weekKey(ts){ const d=new Date(ts); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
const curWeek=()=>weekKey(Date.now());
const shiftWeek=(wk,n)=>{ const d=wkDate(wk); d.setDate(d.getDate()+7*n); return weekKey(d.getTime()); };
const monthKey=ts=>{ const d=new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; };
function autoWeekType(wk){ return "打歌週"; }   /* 11/17 不再有全群共用的宣傳週／排名週；每首歌自己的宣傳週看 songPhase */
const parseType=s=>/宣傳/.test(s)?"宣傳週":/打歌/.test(s)?"打歌週":/排名/.test(s)?"打歌週":null;
const getMShow=()=>({songs:[],ended:[],wins:{},wtype:{},mc:{},...S.get(K.mshow,{})});
function weekType(wk){ wk=wk||curWeek(); if(wk===curWeek()) return parseType(getSched().stage)||autoWeekType(wk); return getMShow().wtype[wk]||autoWeekType(wk); }
const ranked=wk=>weekType(wk)!=="宣傳週";
/* 11/17 公放卡只在「出道／回歸後遇到的第一個打歌週」發（通常是那個月最後一週）；過了那週就不發 */
function mcWeek(s){ if(!s||!s.rel) return null; const w=shiftWeek(weekKey(s.rel),1); if(s.rel<MS_NEW&&w<"2026-11-23"){ const g=groupOf(s.gid); return g&&String(g.name).toUpperCase()==="HUSSEY"?"2026-11-16":"2026-11-23"; } return w; }   /* 新規則前發的歌：照原本說好的 11/23 那週發。只有 HUSSEY 這首例外：已經打到第 4 週，這週（11/16～11/22）直接發（11/18 她定） */
/* 11/17 提醒藝人補公放卡：新規則前發的歌、還在打歌、公放卡沒放 → 打開 App 時跳一次（一天最多一次，放好就不再跳） */
function mcRemind(){ try{ const s=session(); if(!s||s.role!=="artist"||layer.innerHTML) return; const a=ACCOUNTS[s.email]||{}, m=MEMBERS[a.member||s.home||""]; if(!m) return;
  const so=getMShow().songs.find(x=>x.gid===m.group&&songRel(x)<MS_NEW&&songPhase(x)!=="end"); if(!so||mcDone(m.group)) return;
  const k="hc_mcrem_"+m.group, d=new Date().toDateString(); if(localStorage.getItem(k)===d) return; localStorage.setItem(k,d);
  tieModal("請補上公放卡",`《${esc(so.title)}》的公放卡會在<b>${mcWeek(so)==="2026-11-16"?"這一週（11/16～11/22）":"11/23 那一週"}</b>發給投票的粉絲。<br><br>在那之前，請到 ME → 專輯・小卡，幫每位成員上傳公放卡的正面（必放）。`,`<button class="t-mbtn main" data-a="artAlb">去上傳</button><button class="t-mbtn" data-a="tCloseLayer">晚點</button>`); }catch(e){} }   /* 公放卡：發歌後的第一個打歌週 */
const songOf=id=>{ if(String(id).startsWith("demo_")) return MUS_DEMO().find(s=>s.id===id); const m=getMShow(); return m.songs.find(s=>s.id===id)||(m.ended||[]).find(s=>s.id===id)||ccXSong(id); };
/* 示範（只有 HUSSEY 的粉絲身分看得到）：沒有打歌中的歌時，放 3 首示範歌，投票只記在這支手機的這次打開，不存、不上雲端 */
const musDemo=()=>{ try{ if(ui.tourDemo) return true; const s=session(); if(s&&s.role==="artist") return typeof demoOn==="function"&&demoOn(); if(!s||s.role!=="fan") return false; const a=ACCOUNTS[s.email]||{}, m=MEMBERS[a.member||s.home||""], g=m&&groupOf(m.group), U=x=>String(x||"").toUpperCase()==="HUSSEY"; return U(a.name)||U(m&&m.name)||!!(g&&U(g.name)); }catch(e){ return false; } };
const mvSongTitle=gid=>{ const mv=(S.get(K.vods,[])||[]).filter(v=>v.gid===gid&&typeof vodIsMV==="function"&&vodIsMV(v)).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]; return mv?mvTitleOf(mv.title):""; };
const grpKnownSong=gid=>{ try{ const ms=getMShow(), e=[...(ms.ended||[])].filter(x=>x.gid===gid).sort((a,b)=>(b.endTs||0)-(a.endTs||0))[0]; if(e) return e.title; const c=(typeof getCbr==="function"?getCbr():[]).filter(x=>x.gid===gid&&x.status==="ok"&&x.day<=Date.now()).sort((a,b)=>b.day-a.day)[0]; if(c) return c.title; const d=getDebut().find(x=>x.gid===gid&&x.song); return d?d.song:""; }catch(e){ return ""; } };
/* 示範：只放自己的團（歌名用最新一支 MV），其他名次由虛擬歌手補上 */
const MUS_DEMO=()=>{ if(!musDemo()||getMShow().songs.length) return []; const s=session()||{}, a=ACCOUNTS[s.email]||{}, mid=s.member||a.member||s.home||"", own=MEMBERS[mid]?MEMBERS[mid].group:"", g=groupOf(own)||GROUPS.find(x=>x.id!=="tdm_g")||GROUPS[0]; return g?[{id:"demo_"+g.id,gid:g.id,title:mvSongTitle(g.id)||grpKnownSong(g.id)||"出道曲",demo:1}]:[]; };
const musDemoOn=()=>MUS_DEMO().length>0;
const songName=s=>s?`${groupOf(s.gid)?groupOf(s.gid).name:""}《${s.title}》`:"";
/* 三冠王：這首歌在這個節目、在 wk 之前已經連續三週一位 */
function crowned(sid,show,wk){ const w=getMShow().wins, ks=Object.keys(w).sort(); if(!ks.length||ks[0]>=wk) return false;
  let k=ks[0], run=0;
  while(k<wk){ if((w[k]||{})[show]===sid){ if(++run>=3) return true; } else if(ranked(k)) run=0; k=shiftWeek(k,1); }
  return false; }
/* 這首歌的戰績與積分 */
function songStats(sid){
  const w=getMShow().wins, weeks=Object.keys(w).sort(), wins=[], shows=new Set(), aks=[];
  weeks.forEach(k=>{ const ws=w[k]||{}; let n=0; SHOWS.forEach(s=>{ if(ws[s.id]===sid){ wins.push({wk:k,show:s.id}); shows.add(s.id); n++; } }); if(n===SHOWS.length) aks.push(k); });
  // PAK：連續 4 個打歌週（宣傳週略過）都至少拿到一個一位
  let run=0, pak=null; if(weeks.length){ let k=weeks[0]; const end=weeks[weeks.length-1];
    while(k<=end){ const has=SHOWS.some(s=>(w[k]||{})[s.id]===sid); if(has){ run++; if(run>=4&&!pak) pak=k; } else if(ranked(k)) run=0; k=shiftWeek(k,1); } }
  const crowns=SHOWS.filter(s=>crowned(sid,s.id,shiftWeek(curWeek(),1))).map(s=>s.id);
  const five=shows.size>=SHOWS.length;
  const pts=wins.length*MSP.win+(five?MSP.five:0)+aks.length*MSP.ak+(pak?MSP.pak:0);
  return {wins,shows,aks,pak,five,crowns,pts};
}
function groupMusicPts(gid,{year=null}={}){ const m=getMShow(); return [...m.songs,...(m.ended||[])].filter(s=>s.gid===gid).reduce((n,s)=>{ const st=songStats(s.id); if(year==null) return n+st.pts;
  return n+st.wins.filter(x=>x.wk.startsWith(year)).length*MSP.win+(st.five?MSP.five:0)+st.aks.filter(k=>k.startsWith(year)).length*MSP.ak+(st.pak&&st.pak.startsWith(year)?MSP.pak:0); },0); }
function mcShows(mid,mon){ const m=getMShow().mc[mon||monthKey(Date.now())]||{}; return SHOWS.filter(s=>(m[s.id]||[]).includes(mid)); }
const mcWeekly=n=>n*500; /* 積分表：MC 一次 +500（一週主持幾個節目就幾次） */
/* 粉絲應援：投票（打歌週，每個節目每天 1 票）、MV 愛心、專輯 */
   // 只算真的票

const myVoteKey=show=>new Date().toDateString()+":"+show;
const votedToday=show=>!!S.get(K.msMine,{})[myVoteKey(show)];
const mvLikes=gid=>(S.get(K.mvLike,{})[gid]?1:0);

const albumSales=(gid,since=0)=>S.get(K.sales,[]).filter(x=>x.type==="merch"&&x.gid===gid&&x.ts>=since&&/專輯/.test(x.label)).length;

const MUSIC_RULES=()=>`<div style="text-align:left">• 節目：${SHOWS.map(s=>s.name).join("、")}<br>• 新歌發的那一週是宣傳週（不排名），下一週起連續 4 個打歌週<br>• 打歌週開放投票；買專輯、幫 MV 按愛心、投票都能幫藝人<br>• 同一首歌在同一個節目連續三週一位＝三冠王，之後不再列入那個節目的一位候選<br>• 一位 +2,000／5台冠軍 +5,000／AK（同一週五台全拿）+10,000／PAK（4 個打歌週都有一位）+15,000</div>`;
/* 粉絲：CORE 打歌戰場頁 */


/* 打歌：像排行榜一樣一首一列，點了再從下面拉出應援選單（買專輯、MV 愛心、投票、My Pick） */
/* 專輯封面（出道／回歸／補出道資料裡上傳的）：有歌名就找那一張，沒有就用最新一張 */
function albCov(gid,title){ try{ const L=promoSrcs(true).filter(s=>s.gid===gid&&s.pr&&s.pr.cov).sort((a,b)=>b.day-a.day); const t=String(title||"").trim().toLowerCase(), hit=t&&L.find(s=>String(s.title||"").trim().toLowerCase()===t||String((s.pr||{}).t2||"").trim().toLowerCase()===t); return ((t?hit:L[0])||{pr:{}}).pr.cov||""; }catch(e){ return ""; } }
const songCover=(gid,title)=>{ const own=title&&albCov(gid,title); if(own) return `<img src="${esc(own)}" alt="">`; const a=getAlbums().find(x=>x.gid===gid), c=(a&&a.vers[0]&&PCI[`vc|${a.id}|${a.vers[0].id}`])||albCov(gid), g=groupOf(gid); return c?`<img src="${c}" alt="">`:`<i style="background:${grad(g?g.g:0)}">${esc(g?ini(g.name):"")}</i>`; };


function openVote(sid){
  const s=songOf(sid); if(!s) return; const dm=!!s.demo; if(!dm&&!ranked(curWeek())){ toast("宣傳週不開放投票"); return; }
  const wk=curWeek();
  tieModal("投票給"+songName(s),`<p class="mu-vp">每個節目每天可以投 1 票</p><div class="mu-vl">${SHOWS.map(x=>{ const done=dm?!!(ui.dmMine||{})[myVoteKey(x.id)]:votedToday(x.id), cr=crowned(sid,x.id,wk), won=(getMShow().wins[wk]||{})[x.id];
    return `<button class="mu-vb ${done?"done":""}" data-a="muVoteGo" data-v="${sid}" data-s="${x.id}" ${done||cr||won?"disabled":""}><b>${x.name}</b><small>${cr?"已是三冠王":won?"本週已公布":done?"今天投過了":"投 1 票"}</small></button>`; }).join("")}</div>`,`<button class="t-mbtn" data-a="tCloseLayer">關閉</button>`);
}
/* 管理員：FOC 的音樂節目管理 */

/* 藝人工作上的事（一位、回歸、演唱會、世巡、簽售、綜藝、代言、運動會…）一律自動發社群公告。
   編號用事件本身決定（同一件事在每支管理員手機上都是同一個編號），所以不會重複發 */
function gnAuto(gid,title,body,key,ts){ try{ if(!gid||!groupOf(gid)) return; let id="gna_"+strHash(String(key||title)).toString(36); const GN=S.get(K.gNotices,[])||[], g0=typeof gnGone==="function"&&gnGone()[id]; if(g0){ if(String(g0).startsWith("pre")) id+="r"; else return; }   /* pre＝太早發被收回的，真的結算時可以再發一次 */
  if(GN.some(n=>n.id===id)||(typeof gnGone==="function"&&gnGone()[id])) return;
  GN.push({id,group:gid,auto:1,title:String(title).replace(/^\s+/,""),body:body||String(title),ts:ts||Date.now()}); GN.sort((a,b)=>(b.ts||0)-(a.ts||0)); S.set(K.gNotices,GN.slice(0,400)); }catch(e){} }
const gnOfMid=mid=>(MEMBERS[mid]||{}).group||"";
function muNotify(text,gid){ gnAuto(gid,text,"",(ui.gnWk||weekKey(Date.now()))+"|"+text,ui.gnTs);   /* 同一週同一句只發一次 */ const list=S.get(K.notifs,[]); list.unshift({id:"n"+Date.now()+Math.random().toString(36).slice(2,5),kind:"core",direct:true,group:gid,text,ts:Date.now()}); S.set(K.notifs,list.slice(0,100)); if(!gid||followed().includes(gid)) S.set(K.unread,"1"); }
function setWinner(show,sid,wk0,manual){
  const ms=getMShow(), wk=wk0||ui.muWk||curWeek(); const before=sid?songStats(sid):null; if(manual&&sid){ ms.manual={...(ms.manual||{})}; ms.manual[wk]={...(ms.manual[wk]||{}),[show]:1}; }   /* 管理員手動改過：自動結算不再動它 */
  if(!sid){ ["manual","fin","rk","npcWin"].forEach(k=>{ if(ms[k]&&ms[k][wk]&&ms[k][wk][show]!=null){ ms[k]={...ms[k]}; ms[k][wk]={...ms[k][wk]}; delete ms[k][wk][show]; } }); setTimeout(()=>{ try{ msAutoSettle(); }catch(e){} },300); }   /* 11/23 管理員把一位拿掉＝交回自動結算，照分數重新算（之前留著「手動」記號，粉絲端就一直顯示沒有一位） */
  ms.wins[wk]={...(ms.wins[wk]||{})}; if(sid) ms.wins[wk][show]=sid; else delete ms.wins[wk][show]; ms.wtype[wk]=weekType(wk); S.set(K.mshow,ms);
  if(!sid) return; const s=songOf(sid), sh=SHOWS.find(x=>x.id===show), after=songStats(sid); ui.gnWk=wk; ui.gnTs=Math.min(Date.now(),showEndTs(show,wk)); try{
  muNotify(`🏆 ${sh.name} 一位：${songName(s)}！`,s.gid);
  if(!before.five&&after.five) muNotify(`✨ ${songName(s)} 拿下 5台冠軍！`,s.gid);
  if(after.aks.length>before.aks.length) muNotify(`👑 ${songName(s)} ALL-KILL！五個節目全拿！`,s.gid);
  if(!before.pak&&after.pak) muNotify(`💎 ${songName(s)} 達成 PAK！`,s.gid);
  if(after.crowns.length>before.crowns.length) muNotify(`👑 ${songName(s)} 成為 ${sh.name} 三冠王`,s.gid); }finally{ ui.gnWk=null; ui.gnTs=null; }
}

/* 翻譯用的 Claude 連線（AI 粉絲 11/11 整段刪掉，只留翻譯會用到的這幾行） */
let SAMPLE=null, aiOff=false;
(async()=>{ try{ if(window.claude&&claude.use){ SAMPLE=await claude.use("sample"); if(SAMPLE) render(); } }catch(e){} })();
const aiClean=t=>String(t||"").replace(/\s+/g," ").trim().slice(0,200);
/* 藝人端：粉絲的留言、TIE 不是中文的，打開時一次翻成中文（存在 zh；中文的不翻） */
const isZhText=t=>{ const x=String(t||"").replace(/@@@/g,""); if(/[\u3040-\u30ff\uAC00-\uD7A3]/.test(x)) return false; const han=(x.match(/\p{Script=Han}/gu)||[]).length, oth=(x.match(/\p{L}/gu)||[]).length-han; if(han>0&&!/[^\p{Script=Han}\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}\p{M}\s]/u.test(x)) return true;   /* 12/4 中文夾英文名字（安妞呀HUSSEY）也算中文，不要翻 */
  return han>0?han>=oth:oth===0; };
const trAsked=new Set();
async function aiTranslateFor(mid){
  if(!useDeepL()&&(!SAMPLE||aiOff)) return; const ids=new Set(getPosts().filter(p=>p.member===mid).map(p=>p.id));
  const ws=getWhispers().filter(w=>w.member===mid&&w.from!=="artist"&&!w.zh&&!w.kind&&!trAsked.has(w.id)&&!isZhText(w.text)).slice(-20).map(w=>({id:w.id,text:w.text}));
  const cs=S.get(K.comments,[]).filter(c=>ids.has(c.postId)&&!c.zh&&!trAsked.has(c.id)&&!isZhText(c.text)).slice(-20).map(c=>({id:c.id,text:c.text}));
  const items=[...ws,...cs]; if(!items.length) return; items.forEach(x=>trAsked.add(x.id));
  const out=await translateMany(items.map(x=>x.text),"zh"); if(!out) return;
  const map={}; items.forEach((x,k)=>{ if(out[k]) map[x.id]=aiClean(out[k]); }); if(!Object.keys(map).length) return;
  const W=S.get(K.whispers,[]); W.forEach(w=>{ if(map[w.id]) w.zh=map[w.id]; }); S.set(K.whispers,W);
  const C=S.get(K.comments,[]); C.forEach(c=>{ if(map[c.id]) c.zh=map[c.id]; }); S.set(K.comments,C);
  const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName); if(!typing&&!layer.innerHTML){ const y=window.scrollY; render(); window.scrollTo(0,y); }
}
/* TIE 翻譯（照 Bubble）：藝人訊息顯示原文（韓文），粉絲按 A 看翻譯
   ・藝人打中文 → 自動產生韓文原文；藝人打韓文 → 自動產生中文翻譯
   ・粉絲可以選翻譯成 中文(繁體)／English／日本語 */
const TR_LANGS={zh:"中文(繁體)",en:"English",ja:"日本語"};
const DL_CODE={zh:"ZH-HANT",en:"EN-US",ja:"JA",ko:"KO"};
/* 翻譯服務：有設定 DeepL 中繼站（搬到自己的網站後）就用 DeepL；在 claude.ai 裡或沒設定時用 Claude */
const trCfg=()=>({url:"",...S.get(K.trCfg,{})});
const useDeepL=()=>HB_ON?!!HB.tok:!!trCfg().url;   // 正式網站：用 Supabase 裡的 DeepL（key 放在後台）
const trEngine=()=>useDeepL()?"DeepL":"Claude";
const xmlEsc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").split("@@@").join("<x>@@@</x>");
const xmlUn=t=>String(t).replace(/<x>@@@<\/x>/g,"@@@").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
async function deeplTr(texts,lang){
  let d;
  if(HB_ON) d=await hbFetch("/functions/v1/deepl",{method:"POST",body:{text:texts.map(xmlEsc),target_lang:DL_CODE[lang]}});
  else { const r=await fetch(trCfg().url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:texts.map(xmlEsc),target_lang:DL_CODE[lang]})}); if(!r.ok) throw new Error("deepl "+r.status); d=await r.json(); } return (d.translations||[]).map(x=>xmlUn(x.text||""));
}
async function claudeTr(texts,lang,style){
  if(!SAMPLE||aiOff) return null;
  const name={zh:"台灣繁體中文",en:"English",ja:"日本語",ko:"韓文"}[lang];
  try{ const r=await SAMPLE.json(`${style||"把下面的訊息翻成自然的"+name}。保留表情符號，@@@ 原樣保留不要翻。照順序只回 JSON：{"t":["…"]}\n\n${JSON.stringify(texts)}`,{modelTier:"quick"}); return Array.isArray(r&&r.t)?r.t.map(aiClean):null; }
  catch(e){ if(["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"].includes(e&&e.code)) aiOff=true; return null; }
}
/* 把一批句子翻成 lang（zh／en／ja／ko），回傳同樣順序的陣列；失敗回傳 null */
async function translateMany(texts,lang,style){
  if(!texts.length) return [];
  if(useDeepL()){ try{ const out=await deeplTr(texts,lang); if(out.length===texts.length) return out; }catch(e){} }
  return await claudeTr(texts,lang,style);
}
/* 韓文判斷：連 ㅋㅋ、ㅠㅠ 這種字母也算；韓文字比漢字多就當韓文 */
const hasHangul=t=>{ const x=String(t), h=(x.match(/[ᄀ-ᇿㄱ-ㆎ가-힣]/g)||[]).length, han=(x.match(/\p{Script=Han}/gu)||[]).length; return h>=1&&h>han; };
const stillKo=r=>/[가-힣ㄱ-ㆎ]/.test(String(r||""));
/* ㅋㅋ、ㅎㅎ、ㅠㅠ 翻譯常常翻不動，先換成中文再丟去翻 */
const koPre=t=>String(t).replace(/ㅋ{2,}/g,m=>"哈".repeat(Math.min(4,m.length))).replace(/ㅎ{2,}/g,"嘿嘿").replace(/[ㅠㅜ]{2,}/g,"嗚嗚");
async function koToZh(t){ const pre=koPre(t); let out=await translateMany([pre],"zh"), r=out&&aiClean(out[0]);
  if(!r||stillKo(r)){ const m=/^([\s\S]*?)([~～!！?？.。\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u.exec(pre), core=m?m[1]:pre, tail=m?m[2]:"";   // 太短的句子（像「안녕~~」）會被原樣丟回來：去掉尾巴、補句號再翻一次
    if(core.trim()){ const o2=await translateMany([core+"。"],"zh"), r2=o2&&aiClean(o2[0]); if(r2&&!stillKo(r2)) r=r2.replace(/[。.]$/,"")+tail; } }
  return r&&!stillKo(r)?r:null; }
/* 藝人回覆時引用的粉絲訊息不是中文：在藝人手機翻一次，存進那則訊息（w.reply.zh），所有粉絲共用，不會每個人各翻一次 */
async function tieRqShare(wid){ const w0=getWhispers().find(x=>x.id===wid), r=w0&&w0.reply&&w0.reply.text; if(!r||w0.reply.zh||isZhText(r)) return;
  const t=hasHangul(r)?await koToZh(r):await translateMany([r],"zh").then(o=>o&&aiClean(o[0])).catch(()=>null); if(!t) return;
  const list=S.get(K.whispers,[]), w=list.find(x=>x.id===wid); if(!w||!w.reply||w.reply.zh) return; w.reply={...w.reply,zh:t}; S.set(K.whispers,list); }
async function tieOriginal(wid){
  const w0=getWhispers().find(x=>x.id===wid); if(!w0||w0.ko||!w0.text||stkOf(w0.text)) return;
  const ko=hasHangul(w0.text); if(!ko) return;   /* 12/14 藝人打中文就維持中文，不再自動改寫成韓文 */
  const t=ko?await koToZh(w0.text):(()=>null)();
  let t2=null; if(!ko){ const out=await translateMany([w0.text],"ko","把這則偶像傳給粉絲的訊息，改寫成這位韓國偶像會親手打的自然韓文（語氣親切、像 Bubble 私訊）"); t2=out&&aiClean(out[0]); }
  if(ko?!t:!t2) return;
  const list=S.get(K.whispers,[]), w=list.find(x=>x.id===wid); if(!w||w.ko||w.kt||w.text!==w0.text) return;   /* 翻譯期間已經被別的流程翻好了：不要再翻第二次（會把原文蓋成中文） */
  if(ko){ w.ko=w.text; w.text=t; w.kt=1; } else w.ko=t2; S.set(K.whispers,list);
  const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName); if(!typing&&!layer.innerHTML){ const y=window.scrollY; render(); window.scrollTo(0,y); }
}
/* 之前翻失敗的（翻譯和原文一樣、或翻出來還是韓文）：還原後再翻一次 */
const tieFixed=new Set();
function tieRepair(){ try{ if(!session()||!(useDeepL()||(SAMPLE&&!aiOff))) return; const list=S.get(K.whispers,[]); let ch=0; const redo=[], rqFix=[];
  list.slice(-300).forEach(w=>{ if(w.from!=="artist"||w.kind||w.welcome||tieFixed.has(w.id)) return;
    const bad=(w.ko&&w.ko===w.text&&hasHangul(w.ko))||(w.kt&&w.ko&&stillKo(w.text)&&!/\p{Script=Han}/u.test(w.text));
    if(!bad){ const s=session(), mine=s&&s.role==="artist"&&(s.member===w.member||uniMe&&uniMe()===w.member)&&Date.now()-w.ts<7*864e5; if(mine&&w.reply&&w.reply.text&&!w.reply.zh&&!isZhText(w.reply.text)) rqFix.push(w.id); if(!w.ko&&!w.kt&&Date.now()-w.ts>3*60e3&&hasHangul(w.text)&&s&&s.role==="artist"&&(s.member===w.member||uniMe&&uniMe()===w.member)&&Date.now()-w.ts<7*864e5){ tieFixed.add(w.id); redo.push(w.id); } return; } tieFixed.add(w.id); w.text=w.ko; delete w.ko; delete w.kt; ch++; redo.push(w.id); });
  rqFix.slice(0,10).forEach((id,i)=>{ if(tieFixed.has("rq"+id)) return; tieFixed.add("rq"+id); setTimeout(()=>tieRqShare(id),2000+i*500); });
  if(ch) S.set(K.whispers,list); if(redo.length){ redo.slice(0,15).forEach((id,i)=>setTimeout(()=>tieOriginal(id),i*400)); } }catch(e){} }
setTimeout(tieRepair,4000); setInterval(tieRepair,60e3);
const welTr=(w,lang)=>(S.get(K.tieTrX,{})||{})[w.id+":w"+lang]||"";
const welAsked=new Set();
async function welTranslate(wid,lang){ const k=wid+":"+lang; if(welAsked.has(k)) return; welAsked.add(k); const w=getWhispers().find(x=>x.id===wid); if(!w){ welAsked.delete(k); return; }
  const out=await translateMany([w.text],lang); const t=out&&aiClean(out[0]); welAsked.delete(k); if(!t) return;
  const all=S.get(K.tieTrX,{})||{}; all[wid+":w"+lang]=t; S.set(K.tieTrX,all); }
/* 中文翻譯：送出時翻好的就用 w.text；送出那一刻沒翻成功（網路斷、App 被關）就在看的人手機上按 A 再翻，存在自己這邊 */
const trText=(w,lang)=>lang==="zh"?(w.ko||isZhText(w.text)?w.text:((S.get(K.tieTrX,{})||{})[w.id+":zh"]||"")):(S.get(K.tieTrX,{})[w.id+":"+lang]||"");
/* 之前已經按過 A 的訊息：引用的那句自動補翻（每則只試一次） */
const rqAutoTried=new Set();
function tieRqAuto(wid,lang){ const k=wid+":"+lang; if(rqAutoTried.has(k)) return; rqAutoTried.add(k);
  setTimeout(()=>tieTrBoth(wid,lang).then(ok=>{ if(!ok||!rqTrGet(wid,lang)) return; const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName); if(!typing&&!layer.innerHTML){ const y=window.scrollY; render(); window.scrollTo(0,y); } }),300); }
const rqTrGet=(wid,lang)=>{ if(lang==="zh"){ const w=getWhispers().find(x=>x.id===wid); if(w&&w.reply&&w.reply.zh) return w.reply.zh; } return (S.get(K.tieTrX,{})||{})[wid+":rq:"+lang]||""; };
/* 按 A：訊息本身＋引用的粉絲訊息，需要翻的都翻 */
async function tieTrBoth(wid,lang){ const w=getWhispers().find(x=>x.id===wid); if(!w) return false; let ok=true;
  const mainN=w.ko||(!w.kind&&!isZhText(w.text)); if(mainN&&!trText(w,lang)) ok=await tieTranslateX(wid,lang);
  const r=w.reply&&w.reply.text; if(r&&!isZhText(r)&&!rqTrGet(wid,lang)){ const t=lang==="zh"&&hasHangul(r)?await koToZh(r):await translateMany([r],lang).then(o=>o&&aiClean(o[0])).catch(()=>null);
    if(t){ const all=S.get(K.tieTrX,{})||{}; all[wid+":rq:"+lang]=t; S.set(K.tieTrX,all); } else if(!mainN){ toast("翻譯失敗，等一下再試試"); ok=false; } }
  return ok; }
async function tieTranslateX(wid,lang){
  const w=getWhispers().find(x=>x.id===wid); if(!w) return false; if(trText(w,lang)) return true;
  if(!useDeepL()&&(!SAMPLE||aiOff)){ toast("翻譯服務還沒連上，等一下再試試"); return false; }
  const src=w.ko||w.text, t=lang==="zh"&&hasHangul(src)?await koToZh(src):(await translateMany([src],lang).then(o=>o&&aiClean(o[0])).catch(()=>null)); if(!t){ toast("翻譯失敗，等一下再試試"); return false; }
  const all=S.get(K.tieTrX,{}); all[wid+":"+lang]=t; S.set(K.tieTrX,all); return true;
}
/* 管理員：翻譯服務（以前夾在 AI 粉絲那頁裡） */
function viewTranslate(){ return `<main class="page">
    <section class="card studio"><div class="foc-cfg-h"><h3>翻譯服務</h3><span class="badge">目前：${trEngine()}</span></div>
      
      ${HB_ON?`<div class="ls-btns"><button class="btn btn-soft" data-a="trTest">測試翻譯</button></div>`:`<span class="fld-lab">DeepL 中繼站網址</span><label class="field"><input id="trUrl" type="url" inputmode="url" autocomplete="off" placeholder="輸入文字" value="${esc(trCfg().url)}"></label>
      <div class="ls-btns"><button class="btn btn-main" data-a="trSave">儲存</button><button class="btn btn-soft" data-a="trTest">測試翻譯</button></div>`}</section>
  </main>`; }

/* =========================================================
   簽售（藝人端 FOC「簽售現場」＋ 粉絲端 CORE「90s MEET & GREET」，照韓國視訊簽售）
   兩種模式（管理員建立時選）：
   ・全體簽售：報名就是抽整團；輪到你時成員一個一個輪流跟你通話，每位成員 60 秒，全員聊完才換下一位粉絲
   ・個人簽售：報名時選成員；名額是「每位成員抽 X 名」，各成員各自抽籤；同一個人可以報名多位成員，
     同時抽中的話，他的通話會排在一起；一次 90 秒
   共同規則：只有歌曲活動期能開、由管理員（公司方）建立和控場、免費報名＝1 次機會、買專輯每張再多 1 次、
   開始前 5 天截止抽籤、先抽特別粉絲排最前面、沒抽中的變候補、輪到後 20 秒沒進簽售室自動算缺席並遞補
   ========================================================= */
let FS_ME="fan:me"; const FS_ALL_SEC=60, FS_SOLO_SEC=90;
const fsAll=()=>S.get(K.fs,[]);
const fsGet=id=>fsAll().find(e=>e.id===id);
function fsSave(ev){ const l=fsAll(), i=l.findIndex(e=>e.id===ev.id); if(i>=0) l[i]=ev; else l.push(ev); S.set(K.fs,l); }
const fsActiveGroup=gid=>(typeof sbxOn==="function"&&sbxOn())||getMShow().songs.some(s=>s.gid===gid);   /* 12/1 試玩中：任何團都能開簽售（HUSSEY 自己測） */
const fsMembersOf=gid=>Object.keys(MEMBERS).filter(id=>MEMBERS[id].group===gid&&!MEMBERS[id].official);
const fsMyName=gid=>{ const sub=fsMembersOf(gid).find(id=>subs()[id]); return sub?tieSet(sub).nickname||ME.name:ME.name; };
const fsColor=ev=>{ const g=groupOf(ev.group); return GRADS[(g?g.g:0)%GRADS.length]; };
const fsName=ev=>{ const g=groupOf(ev.group); return g?g.name:""; };
const fsTypeName=ev=>(ev.type==="solo"?"個人簽售":"全體簽售");
/* 12/14 先存一份自己的 To 簽資料（名字、祝福語），抽中 To 簽場次時自動帶進去，還可以改 */
const fsToProf=()=>{ try{ return JSON.parse(localStorage.getItem(acK("hc_fsto"))||"{}")||{}; }catch(e){ return {}; } };
const fsToProfSet=o=>{ try{ localStorage.setItem(acK("hc_fsto"),JSON.stringify(o)); }catch(e){} };
function fsToAuto(){ try{ const p=fsToProf(); if(!p.toName) return; fsAll().forEach(ev=>{ if(!ev||!ev.toSign||!ev.slots||ev.demo) return; let ch=0; ev.slots.forEach(x=>{ if(x.fk===FS_ME&&!x.toName){ x.toName=p.toName; x.greet=[...(p.greet||[])]; ch=1; } }); if(ch) fsSave(ev); }); }catch(e){} }
setInterval(fsToAuto,30e3); setTimeout(fsToAuto,8e3);
const fsMySlots=ev=>(ev.slots||[]).map((s,i)=>({s,i})).filter(x=>x.s.fk===FS_ME);
const fsSignKey=(ev,slot)=>ev.type==="solo"?slot.fk+"|"+slot.mid:slot.fk;
const fsEntries=(ev,mid)=>ev.type==="solo"?((ev.entries||{})[mid]||{}):(ev.entries||{});
function fsNotify(text,gid){ const list=S.get(K.notifs,[]); list.unshift({id:"n"+Date.now()+Math.random().toString(36).slice(2,5),kind:"core",direct:true,group:gid,text,ts:Date.now()}); S.set(K.notifs,list.slice(0,100)); S.set(K.unread,"1"); }
function fsCreate({gid,type,title,startTs,quota,specials,toSign,loc}){
  const members=fsMembersOf(gid), ev={id:"fs"+Date.now(),group:gid,type,toSign:!!toSign,title,startTs,closeTs:startTs-5*864e5,quota,specials,members,cvk:fsCvk(gid),entries:type==="solo"?Object.fromEntries(members.map(m=>[m,{}])):{},names:{},notes:{},
    status:"open",slots:[],wait:{},cur:-1,mi:0,curStart:0,chats:{},signed:{},seen:{}}; ev.specials=Math.min(ev.specials||0,ev.quota||0);
  fsSave(ev); fsNotify(`✍️ ${fsName(ev)} ${fsTypeName(ev)}開放報名：${title}`,gid); gnAuto(gid,`✍️ ${fsName(ev)} ${fsTypeName(ev)}開放報名：${title}`,"","fs:"+ev.id); return ev;
}
function fsPick(pool){ const tot=pool.reduce((a,x)=>a+x.n,0); let r=Math.random()*tot; for(let i=0;i<pool.length;i++){ r-=pool[i].n; if(r<=0) return pool.splice(i,1)[0]; } return pool.pop(); }
function fsLottery(ev,ent,mid){   // 一個名單：特別粉絲 → 其他中籤 → 候補
  const pool=Object.entries(ent).filter(([,n])=>n>0).map(([fk,n])=>({fk,n}));
  const who=fk=>({fk,mid,name:fk===FS_ME?fsMyName(ev.group):(ev.names[fk]||"粉絲"),note:fk===FS_ME?((ev.myNote||{})[mid||"all"]||""):(ev.notes[fk]||"")});
  const sp=[]; for(let i=0;i<Math.min(ev.specials||0,ev.quota||0)&&pool.length;i++)   /* 12/15 特別粉絲也算在總名額裡，不能抽超過 */ sp.push({...who(fsPick(pool).fk),special:true});
  const rest=[]; { const pi=(ev.pri||{})[mid||"all"]?pool.findIndex(x=>x.fk===FS_ME):-1; if(pi>=0&&!sp.some(x=>x.fk===FS_ME)) rest.push(who(pool.splice(pi,1)[0].fk)); }   /* 12/8 簽售優先籤：一定中 */ while(pool.length&&sp.length+rest.length<ev.quota) rest.push(who(fsPick(pool).fk));
  const wait=[]; while(pool.length) wait.push(who(fsPick(pool).fk));
  return {win:[...sp,...rest],wait};
}
function fsDraw(ev){
  if(ev.status!=="open") return ev;
  if(ev.type==="solo"){ let slots=[]; ev.wait={};
    ev.members.forEach(mid=>{ const r=fsLottery(ev,fsEntries(ev,mid),mid); slots=slots.concat(r.win); ev.wait[mid]=r.wait; });
    const out=[], used=new Set();   // 同一個人抽中多位成員：排在一起
    slots.forEach((s,i)=>{ if(used.has(i)) return; out.push(s); used.add(i); slots.forEach((t,j)=>{ if(!used.has(j)&&t.fk===s.fk){ out.push(t); used.add(j); } }); });
    ev.slots=out;
  } else { const r=fsLottery(ev,ev.entries,null); ev.slots=r.win; ev.wait={all:r.wait}; }
  ev.status="drawn"; fsSave(ev);
  const mine=fsMySlots(ev), entered=ev.type==="solo"?ev.members.some(m=>fsEntries(ev,m)[FS_ME]):!!ev.entries[FS_ME];
  if(entered) fsNotify(mine.length?`🎉 你抽中了 ${fsName(ev)} 的${fsTypeName(ev)}！${mine.map(x=>(x.s.mid?artName(x.s.mid,"feed")+" ":"")+`第 ${x.i+1} 位`+(x.s.special?"⭐":"")).join("、")}，記得準備好要問的話`:`${ev.title} 抽籤結果出爐，這次沒有抽中 💜`,ev.group);
  return ev;
}
function fsJoin(id,mid){ const ev=fsGet(id); if(!ev||ev.status!=="open") return false; const ent=ev.type==="solo"?ev.entries[mid]:ev.entries; if(!ent||ent[FS_ME]) return false; ent[FS_ME]=1; fsSave(ev);
  logSelf("core",null,`你報名了「${ev.title}」${mid?"（"+artName(mid,"feed")+"）":""}`); return true; }
/* 12/15 這團沒上架專輯時，只買抽籤機會＝平台版專輯的價錢（不是寫真書版 4,500） */
const FS_CH=1500;
function fsBuy(id,mid){
  const ev=fsGet(id); if(!ev||ev.status!=="open") return false; const it={pts:FS_CH}, g=groupOf(ev.group), ent=ev.type==="solo"?ev.entries[mid]:ev.entries; if(!ent) return false;
  if(points()<it.pts){ toast("積分不夠，先補充積分吧"); return false; }
  S.set(K.points,points()-it.pts); recordSale("merch",{gid:g.id,pts:it.pts,label:`${g.name}・簽售抽籤機會（${ev.title}${mid?"・"+MEMBERS[mid].name:""}）`});   /* 12/15 這團沒上架專輯時只賣抽籤機會：不再塞一張「最新專輯」進周邊 */
  ent[FS_ME]=(ent[FS_ME]||0)+1; fsPaidAdd(ev,mid,it.pts); fsSave(ev); return true;
}
/* 12/14 修：藝人在自己手機上簽，以前「收進粉絲 ME」那段只在藝人手機跑，粉絲永遠收不到。
   改成粉絲的手機自己看：這場有簽給我的（簽名 key 是我）就收進「簽名專輯」；同一場同一個 key 只收一次，重整不會重複發 */
function fsSignSync(){ try{ const s=session(); if(!s||s.role!=="fan") return; const l=S.get(K.signedAlbums,[])||[]; let ch=0;
  fsAll().forEach(ev=>{ if(!ev||ev.demo||!ev.signed) return; Object.keys(ev.signed).forEach(key=>{ if(key.split("|")[0]!==FS_ME) return; const sg=ev.signed[key]||{}, mids=Object.keys(sg.sigs||{}).filter(m=>sg.sigs[m]); if(!mids.length) return;
    const old=l.find(x=>x.ev===ev.id&&x.key===key), solo=key.split("|")[1];
    const rec={id:old?old.id:"sa"+Date.now()+Math.random().toString(36).slice(2,4),ev:ev.id,key,title:ev.title+(solo&&MEMBERS[solo]?`・${artName(solo,"feed")}`:""),group:ev.group,type:ev.type,members:ev.members,toSign:ev.toSign,to:fsMyTo(ev),startTs:ev.startTs,sigs:sg.sigs,msgs:sg.msgs||{},full:sg.full||{},cvk:ev.cvk||"",chat:(ev.chats||{})[FS_ME]||[],ts:old?old.ts:Date.now()};
    if(old){ if(JSON.stringify(old.sigs)!==JSON.stringify(rec.sigs)||JSON.stringify(old.msgs||{})!==JSON.stringify(rec.msgs)){ Object.assign(old,rec); ch=1; } return; }
    l.unshift(rec); ch=1; try{ giveFsCard(ev.group,mids[0]); }catch(e){} }); });
  if(ch){ S.set(K.signedAlbums,l); } }catch(e){} }
setInterval(fsSignSync,20e3); setTimeout(fsSignSync,5e3);
const fsGotAlb=(ev,x)=>(S.get(K.signedAlbums,[])||[]).some(r=>r.ev===ev.id&&r.key===fsSignKey(ev,x.s));
/* fsSay 搬到 13b（多了翻譯、動作） */
function fsSign(id,key,mid,{sig,msg}){ const ev=fsGet(id); if(!ev) return; const s=ev.signed[key]||(ev.signed[key]={sigs:{},msgs:{}}), first=!(s.sigs||{})[mid];
  if(sig!=null){ s.sigs[mid]=sig; (s.full=s.full||{})[mid]=1; } if(msg!=null) s.msgs[mid]=msg; s.ts=Date.now(); fsSave(ev);
  if(first&&!ev.demo) fsFeed(ev,`sg_${key}_${mid}`,`${MEMBERS[mid]?artName(mid,"feed"):fsName(ev)} 幫你簽好專輯了，收在 ME 的「簽名專輯」`,[key.split("|")[0]]); if(!ev.demo&&key.split("|")[0]===FS_ME) fsSignSync(); }

/* 示範：直接看簽售進行中的樣子（測試期間大家都看得到，正式給成員玩之前，管理員可以在 ME 關掉） */
/* 正式版：示範按鈕全部不顯示。只有 HUSSEY 這個藝人帳號在藝人端（FOC）時打開，讓她看每一個模塊長怎樣 */
const demoMid=()=>{ try{ const s=session(); if(!s) return ""; return s.member||uniMe()||""; }catch(e){ return ""; } };
const demoOn=()=>{ try{ if(sbxOn()) return true; const r=route(), m=MEMBERS[demoMid()]; if(r.role!=="artist"||!m) return false; const g=groupOf(m.group); return String(m.name).toUpperCase()==="HUSSEY"||!!(g&&String(g.name).toUpperCase()==="HUSSEY"); }catch(e){ return false; } };
function fsDemoSig(seed){ const c=document.createElement("canvas"); c.width=480; c.height=480; const x=c.getContext("2d"), y=250+seed*68; x.strokeStyle="#fff"; x.lineWidth=7; x.lineCap="round"; x.lineJoin="round"; x.shadowColor="rgba(0,0,0,.35)"; x.shadowBlur=4;
  x.beginPath(); x.moveTo(70+seed*70,y); x.bezierCurveTo(100+seed*70,y-90,130+seed*70,y-80,125+seed*70,y-10); x.bezierCurveTo(125+seed*70,y+40,165+seed*70,y-60,185+seed*70,y-30); x.bezierCurveTo(205+seed*70,y,205+seed*70,y+30,235+seed*70,y-20); x.bezierCurveTo(250+seed*70,y-50,270+seed*70,y-30,275+seed*70,y); x.stroke();
  x.beginPath(); x.moveTo(100+seed*70,y+40); x.quadraticCurveTo(180+seed*70,y+22,275+seed*70,y+30); x.stroke(); return c.toDataURL("image/png"); }
function fsDemoLive(asArtist){
  const now=Date.now(), me=FS_ME, mm=MEMBERS[demoMid()], f=(typeof followed==="function"?followed():[])||[];
  const gid=(mm&&mm.group)||f.find(g=>groupOf(g)&&fsMembersOf(g).length)||(GROUPS.find(g=>fsMembersOf(g.id).length)||{}).id||"", members=fsMembersOf(gid), to={special:true,toName:"Mallow",greet:["加油 화이팅"]};
  const ev={id:"fsshow",group:gid,type:"all",toSign:true,title:"示範全體簽售",startTs:now,closeTs:now-5*864e5,quota:5,specials:2,members,cvk:fsCvk(gid),entries:{},names:{},notes:{},status:"live",wait:{},curStart:now,signed:{},seen:{},mseen:{},now:{},ack:{},here:{},late:{},
    ...(asArtist?{slots:[{fk:"demo:s0",name:"小湯圓",...to},{fk:"demo:s1",name:"晴天娃娃"},{fk:"demo:s2",name:"布丁"}],chats:{}}
      :{demo:1,slots:[{fk:"demo:s1",name:"晴天娃娃"},{fk:"demo:s2",name:"布丁"},{fk:"demo:s3",name:"月亮汽水"},{fk:me,name:fsMyName(gid),...to},{fk:"demo:s4",name:"果凍"}],here:{[me]:now},chats:{[me]:[]},dt:{}})};
  S.set(K.signedAlbums,(S.get(K.signedAlbums,[])||[]).filter(x=>x.ev!=="fsshow")); fsSave(ev); return ev;
}
/* 示範通話：成員自己會打招呼、回話、簽名 */
function fsDemoTalk(ev,t,mid){ const j=Math.max(0,ev.members.indexOf(mid))%3, k=mid+":", d=ev.dt||(ev.dt={}), nm=fsMyName(ev.group), say=(n,ms,txt,zh,x)=>{ if(t>=ms&&!d[k+n]){ d[k+n]=1; fsSave(ev); fsSay(ev.id,FS_ME,"artist",txt,mid,{...(zh?{zh}:{}),...(x||{})}); } };
  const A=[[`${nm}～ 와줬구나! 기다렸어 💜`,`${nm}～你來了！我等你好久了 💜`],[`${nm} 안녕! 오늘 너무 귀엽다 🥹`,`嗨 ${nm}！今天好可愛 🥹`],[`${nm} 반가워～ 와줘서 고마워!`,`${nm} 很高興見到你～謝謝你來！`]],
    B=[["이번 타이틀곡 연습할 때 제일 행복했어! 좋아해?","練這次主打的時候最開心了！你喜歡嗎？"],["네 댓글 다 보고 있어, 고마워 💜","你的留言我都有看，謝謝你 💜"],["활동 기간 동안 물 많이 마셔～","打歌期間要多喝水喔～"]];
  say("a",800,A[j][0],A[j][1]); say("m",3600,`${fsMvOf(["ear","heart","v"][j])[1]} ${fsMvOf(["ear","heart","v"][j])[2]}`,"",{kind:"mv",mv:["ear","heart","v"][j]}); say("b",6500,B[j][0],B[j][1]); }
/* ---------- 共用畫面 ---------- */
/* 專輯上的簽名：每位成員一個位置，簽名縮小排開，不會疊在一起；To 簽的場次在簽名下寫「To. 粉絲名字」 */
const FS_GREETS=["加油 화이팅","天天開心 행복해","保重身體 건강해","謝謝你 고마워","愛你 사랑해","生日快樂 생일 축하해"];
const fsToOk=t=>/^[A-Za-z\uAC00-\uD7A3\u3131-\u318E ]{1,12}$/.test(t||"");   // To 名字只能用韓文或英文
const fsToOf=slot=>slot&&(slot.toName||slot.name)||"";
const fsMyTo=ev=>{ const x=fsMySlots(ev)[0]; return x?fsToOf(x.s):fsMyName(ev.group); };
const fsDateOf=ev=>{ const d=new Date(ev.startTs); return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`; };
function fsSigCells(n){
  const rows=n<=1?[1]:n===2?[2]:n===3?[1,2]:n===4?[2,2]:n===5?[2,1,2]:n===6?[3,3]:n===7?[3,1,3]:[3,3,3].slice(0,Math.ceil(n/3));
  const out=[]; const H=rows.length; rows.forEach((cnt,r)=>{ for(let k=0;k<cnt&&out.length<n;k++) out.push({x:(k+.5)/cnt,y:.16+(.66*(r+.5)/H),w:Math.min(.86/Math.max(...rows),.62/H*1.25)}); }); return out;
}
const fsWhen=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fsMav=(mid,cls="")=>{ const m=MEMBERS[mid]; return `<span class="fs-mav ${cls}" style="background:${grad(m?m.g:0)}">${esc(m?ini(m.name):"?")}</span>`; };
/* ---------- 粉絲端：CORE ---------- */
const fsFace=mid=>{ try{ return (artProf(mid)||{}).avatar||mPhoto(mid)||""; }catch(e){ return ""; } };
function viewSigned(){
  const l=S.get(K.signedAlbums,[]);
  return coreHead("簽名專輯")+`<main class="page fs-shelf fs-shelf2">${l.length?`<p class="fs-shelf-h">${l.length} 張簽名專輯・點開看那天的通話</p>`+l.map(x=>{ const g=groupOf(x.group); return `<button class="fs-shelf-i" data-a="fsView" data-v="${x.id}">${fsAlbum({group:x.group,title:x.title,type:x.type,members:x.members,toSign:x.toSign,startTs:x.startTs,cvk:x.cvk},x,{to:x.to})}<b>${esc(g?g.name:"")}</b><small>${esc(x.title)}・${ymd(x.ts)}</small></button>`; }).join(""):emptyBox("✍️","還沒有簽名專輯","抽中簽售後，簽好的專輯會收在這裡")}</main>`;
}
function openSignedView(id){
  const x=S.get(K.signedAlbums,[]).find(a=>a.id===id); if(!x) return;
  setLayer(`<div class="ph-view fs-v dk-keep-pop" data-a="tCloseLayer" role="dialog" aria-label="簽名專輯"><button class="ph-x" data-a="tCloseLayer" aria-label="關閉">${XI}</button>
    <div class="fs-v-in">${fsAlbum({group:x.group,title:x.title,type:x.type,members:x.members,toSign:x.toSign,startTs:x.startTs,cvk:x.cvk},x,{big:true,to:x.to})}
      ${Object.entries(x.msgs||{}).filter(([,v])=>v).length?`<div class="fs-v-msgs">${Object.entries(x.msgs).filter(([,v])=>v).map(([mid,t])=>`<p><em>${esc(MEMBERS[mid]?artName(mid,"feed"):"")}</em>${esc(t).split(NICK_TK).join(esc(x.to||""))}</p>`).join("")}</div>`:""}
      <div class="fs-v-chat"><b>那天的通話</b>${(x.chat||[]).map(c=>`<p class="${c.from==="fan"?"me":""} ${c.kind?"mv":""}"><em>${c.from==="fan"?"我":esc(MEMBERS[c.mid]?artName(c.mid,"feed"):"")}</em>${esc(c.text)}${c.zh&&!isZhText(c.text)?`<span class="fs-v-tr">${esc(c.zh)}</span>`:""}</p>`).join("")||"<p>（沒有對話）</p>"}</div></div></div>`,"signed");
}
function adminFsHtml(){
  const cr=ui.fsCreate||{}, gsel=cr.gid||(GROUPS.find(g=>fsActiveGroup(g.id))||GROUPS[0]).id, type=cr.type||"all", list=fsAll().filter(e=>e.id!=="fsshow"&&(e.status!=="done"||Date.now()-e.startTs<30*864e5)).sort((a,b)=>a.startTs-b.startTs);
  const d=x=>{ const t=new Date(x); return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}T${pad(t.getHours())}:00`; };
  const stx=ev=>({open:`報名 ${ev.type==="solo"?ev.members.map(m=>`${artName(m,"feed")} ${Object.keys(fsEntries(ev,m)).length}`).join("・"):Object.keys(ev.entries).length+" 人"}・${fsWhen(ev.closeTs)} 抽籤`,drawn:`已抽籤 ${ev.slots.length} 位`,live:`簽售中・聊完 ${fsPairs(ev).filter(p=>fsAckT(ev,p.fk,p.mid)).length}／${fsPairs(ev).length}`,done:"已結束"})[ev.status];
  const O=list.filter(e=>e.status==="open"), W=list.filter(e=>e.status==="drawn"||e.status==="live"), D=list.filter(e=>e.status==="done"), cur=xvSegCur("fs",W.some(e=>e.status==="live")?"wait":O.length?"open":W.length?"wait":"open"), L=cur==="open"?O:cur==="wait"?W:D;
  const rows=L.map(ev=>{ const owe=fsOwe(ev), st=ev.status==="drawn"&&!(ev.slots||[]).length?["無人報名",""]:FS_ST[ev.status]||["",""];   /* 12/15 0 人不給開場 */
    return `<section class="tr2-c">${xvRow({...xvGAv(ev.group),title:`${esc(fsName(ev))}・${esc(ev.title)}`,sub:`${fsTypeName(ev)}・${fsWhen(ev.startTs)}・${stx(ev)}`,right:xvChip(st[0],st[1])})}
      ${ev.status==="live"?`<p class="fs-adm-now">${ev.members.map(m=>{ const c=fsCallOf(ev,m); return `${esc(artName(m,"feed"))}：${c?esc((fsSlotOf(ev,c.fk,m)||{}).name||""):fsIn(ev.mseen,m)?"等粉絲":"還沒進來"}`; }).join("・")}</p>`:""}${owe.length?`<p class="fs-adm-now">還沒簽名：${owe.map(([m,n])=>`${esc(artName(m,"feed"))} ${n} 張`).join("・")}${fsSignBy(ev)&&Date.now()>fsSignBy(ev)?"（超過 48 小時了）":""}</p>`:""}${(no=>no.length?`<p class="fs-adm-now">沒來：${no.map(m=>esc(artName(m,"feed"))).join("、")}（自動罰、自動退粉絲）</p>`:"")([...new Set(fsNoShow(ev).map(p=>p.mid))])}
      <div class="tr2-b">${ev.status==="open"?`<button class="xv-bt g" data-a="fsDraw" data-v="${ev.id}">立即抽籤</button>`:""}${ev.status==="drawn"&&(ev.slots||[]).length?`<button class="xv-bt" data-a="fsStartAdm" data-v="${ev.id}">現在開場</button>`:""}${ev.status==="live"?`<button class="xv-bt g" data-a="fsAdmEnd" data-v="${ev.id}">結束</button>`:""}${ev.status!=="live"?`<button class="xv-bt g" data-a="fsDel" data-v="${ev.id}">刪除</button>`:""}</div></section>`; }).join("");
  /* 12/15 統計卡跟分頁重複 → 拿掉；「開一場簽售」打開時整頁只放表單，填完按底部的預覽 */
  return `${ui.fsAddOpen?"":`<div class="xv fs2">
    <div>${xvSeg("fs",[["open",`報名中 ${O.length}`],["wait",`等開始 ${W.length}`],["done",`已結束 ${D.length}`]],cur)}</div>
    <div style="margin-top:12px">${rows||xvEmpty(cur==="open"?"沒有報名中的簽售":cur==="wait"?"沒有等開始的簽售":"30 天內沒有結束的簽售")}</div>
    ${xvAdd("開一場簽售",`data-a="fsAddOpen"`)}</div>`}
  ${ui.fsAddOpen?`<section class="card studio fs-adm"><div class="foc-cfg-h"><h3>開一場簽售</h3><button class="xv-bt g" data-a="fsAddOpen">返回列表</button></div>
    <label class="foc-lab">哪一團（只有歌曲活動期的團能開）</label>
    <div class="chips wrap">${GROUPS.filter(g=>!g.npc).map(g=>{ const ok=fsActiveGroup(g.id); return `<button class="chip ${gsel===g.id?"on":""}" data-a="fsGid" data-v="${g.id}" ${ok?"":"disabled"}>${esc(g.name)}${ok?"":"・非活動期"}</button>`; }).join("")}</div>
    <span class="fld-lab">簽售名稱</span><label class="field"><input id="fsTitle" placeholder="輸入文字" value="${esc(cr.title||"")}"></label>
    <label class="foc-lab">簽售開始</label><label class="field"><input id="fsStartAt" type="datetime-local" value="${cr.start||d(Date.now()+6*864e5)}"></label><p class="fs-close" id="fsCloseTxt">${(()=>{ const t=new Date(cr.start||d(Date.now()+6*864e5)).getTime(); return t?`報名截止並抽籤：<b>${fsWhen(t-5*864e5)}</b>（開始前 5 天）`:""; })()}</p>
    <label class="foc-lab">${type==="solo"?"每位成員抽幾名":"總共抽幾名"}</label><div class="chips">${[3,5,10,20].map(n=>`<button class="chip ${(cr.quota||10)===n?"on":""}" data-a="fsQuota" data-v="${n}">${n} 名</button>`).join("")}</div>
    <label class="foc-lab">特別粉絲（先進場${type==="solo"?"・每位成員":""}・算在名額裡）</label><div class="chips">${[0,1,3,5].map(n=>`<button class="chip ${(cr.specials??3)===n?"on":""}" data-a="fsSpecials" data-v="${n}" ${n>(cr.quota||10)?"disabled":""}>${n?n+" 位":"不抽"}</button>`).join("")}</div>
    <label class="foc-lab">模式</label>
    <div class="chips"><button class="chip ${type==="all"?"on":""}" data-a="fsType" data-v="all">全體簽售</button><button class="chip ${type==="solo"?"on":""}" data-a="fsType" data-v="solo">個人簽售</button></div>
    <label class="foc-lab">簽名福利</label>
    <div class="chips"><button class="chip ${cr.toSign!==false?"on":""}" data-a="fsTo" data-v="1">To 簽（附粉絲名字）</button><button class="chip ${cr.toSign===false?"on":""}" data-a="fsTo" data-v="0">盲簽（只簽名）</button></div>
    <div class="fs-adm-go"><button class="btn btn-main btn-block" data-a="fsCreate" ${fsActiveGroup(gsel)?"":"disabled"}>預覽，再開放報名</button>${fsActiveGroup(gsel)?"":`<small>這團現在不是歌曲活動期，不能開簽售</small>`}</div></section>`:""}`;
}
/* ===== 直播背景音樂 =====
   藝人開播前先放幾首歌（MP3／M4A／AAC／WAV，每支手機都能播）；開播後藝人按 ♪ 開始放
   每個人的手機照「開始放的時間」自己算現在播到哪一首、第幾秒，大家聽到的是同一段
   手機規定要使用者自己點一下才能出聲，所以粉絲要按一次 ♪ */
const BGM_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
const BGM_MAX=8, BGM_OK=/\.(mp3|m4a|aac|wav)$/i;
function bgmRefresh(){ if(layer.querySelector(".bgm-sh")) openBgmSheet(); else render(); }
function openBgmSheet(){ const mid=session().member;
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet bgm-sh" role="dialog" aria-label="背景音樂"><div class="grab"></div>
    <div class="cs-h"><h3>背景音樂</h3><div class="spacer"></div><button class="icon-btn sm" data-a="closeSheet" aria-label="關閉">${XI}</button></div>${bgmPrepHtml(mid)}</div></div>`,"bgm"); }
function bgmPrepHtml(mid){ const L=S.get(K.bgm,{})[mid]||[];
  return `<div class="bgm-prep">${L.map((x,i)=>`<div class="bgm-row"><i>${BGM_IC}</i><b>${esc(x.name)}</b><small>${fmtDur(x.dur)}</small>${i>0?`<button class="bgm-up" data-a="bgmUp" data-i="${i}" aria-label="往前移"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>`:`<span class="bgm-up"></span>`}<button data-a="bgmDel" data-i="${i}" aria-label="移除">${XI}</button></div>`).join("")}
    ${ui.bgmBusy?`<div class="bgm-row busy"><b>${esc(ui.bgmBusy)}</b></div>`:L.length<BGM_MAX?`${ui.bgmPick?`<div class="bgm-pick"><button class="bgm-add" data-a="bgmAddF">從檔案選音樂</button><button class="bgm-add" data-a="bgmAddV">從照片圖庫選影片</button></div>`:`<button class="bgm-add" data-a="bgmAdd">＋ 加入音樂</button>`}`:""}</div>`; }
function bgmAdd(vid){ if(ui.bgmBusy) return; const inp=document.createElement("input"); inp.type="file"; inp.multiple=true; inp.accept=vid?"video/*":".mp3,.m4a,.aac,.wav,audio/mpeg,audio/mp4,audio/aac,audio/x-m4a,audio/wav";   /* vid：iPhone 只有 accept 純影片才會開照片圖庫（螢幕錄影） */
  inp.onchange=async()=>{ const fs=[...(inp.files||[])]; if(!fs.length) return; const mid=session().member; let bad=0, big=0;
    for(const f of fs){ const A=S.get(K.bgm,{}), L=A[mid]||[]; if(L.length>=BGM_MAX) break;
      if(!vid&&!BGM_OK.test(f.name||"")){ bad++; continue; } if(f.size>(vid?150:20)*1024*1024){ big++; continue; }
      ui.bgmBusy=vid?"從影片取出聲音…":"上傳中…"; bgmRefresh();
      try{ let blob=f, dur;
        if(vid){ let buf=null; try{ const c=audioCtx(); buf=await Promise.race([decodeAu(c,await f.arrayBuffer()),new Promise((_,rj)=>setTimeout(()=>rj(new Error("timeout")),20000))]); }catch(e){}
          if(buf){ blob=await compactWav(buf); dur=buf.duration; }
          else { const am=await MB.audio(f); if(am&&am.blob.size){ blob=am.blob; dur=am.dur; }   /* 讀不出聲音：用 mediabunny 取出聲音（M4A，小很多） */
            else { if(f.size>45*1024*1024){ big++; continue; } dur=await mediaDur(f); } }   /* iPhone 的 .MOV 常常讀不出聲音：改存影片本身，播放時一樣只出聲音 */
        } else dur=await audioDur(f);   /* 影片只留聲音（單聲道，小很多） */
        if(!dur){ bad++; continue; } const id="bg"+Date.now().toString(36)+Math.random().toString(36).slice(2,5); await MDB.put(id,blob);
        const A2=S.get(K.bgm,{}); A2[mid]=[...(A2[mid]||[]),{mid:id,name:(f.name||"").replace(/\.[^.]+$/,"").slice(0,40)||"音樂",dur}]; S.set(K.bgm,A2); }catch(e){ bad++; } }
    ui.bgmBusy=null; bgmRefresh(); if(bad) toast(vid?"這支影片的聲音讀不出來":"請換成 MP3 或 M4A 檔"); else if(big) toast(vid?"這支影片太大了，請先在「照片」把前後剪短（45MB 以下）":"檔案太大了，請小於 20MB"); };
  pickClick(inp); }
const BG={a:null,on:false,lid:null,idx:-1,url:{}};
function bgmIsOn(l,host){ return host?(!l.bgmOff&&BG.on&&BG.lid===l.id):(BG.on&&BG.lid===l.id); }   /* 藝人：自己手機真的在放才亮 */
function bgmPos(l){ const L=l.bgm||[], tot=L.reduce((s,x)=>s+(x.dur||0),0); if(!tot) return null;
  let p=(l.bgmOff?(l.bgmAt||0):((Date.now()-(l.bgmT0||l.startTs))/1000))%tot; if(p<0) p=0;
  for(let i=0;i<L.length;i++){ if(p<L[i].dur) return {i,off:p}; p-=L[i].dur; } return {i:0,off:0}; }
async function bgmPrep(l){ for(const x of l.bgm||[]){ if(!BG.url[x.mid]){ try{ BG.url[x.mid]=await mediaSrc(x.mid); }catch(e){} } } }
function bgmEl(){ if(!BG.a){ const a=new Audio(); a.preload="auto"; a.setAttribute("playsinline",""); a.setAttribute("webkit-playsinline",""); a.onended=()=>{ BG.idx=-1; bgmSync(); }; BG.a=a; } return BG.a; }
function bgmSeek(a,l){ const go=()=>{ const p=bgmPos(l); if(p) try{ a.currentTime=Math.min(p.off,Math.max(0,(a.duration||p.off+1)-.3)); }catch(e){} };
  if(a.readyState>=1) go(); else a.addEventListener("loadedmetadata",go,{once:true}); }
/* 改順序或修正長度時：正在放的那首、放到第幾秒不變（大家一起跟著） */
function bgmKeep(l,fn){ const p=bgmPos(l), cur=p&&l.bgm[p.i]&&l.bgm[p.i].mid, off=p?p.off:0; fn(); if(!cur) return; const i=l.bgm.findIndex(x=>x.mid===cur); if(i<0) return; let st=off; for(let j=0;j<i;j++) st+=l.bgm[j].dur||0;
  if(l.bgmOff) l.bgmAt=st; else l.bgmT0=Date.now()-st*1000; }
function bgmSync(){ const a=BG.a, room=document.querySelector(".mr.dl"), l=BG.lid?getLive(BG.lid):null;
  if(BG.on&&(!room||!l||l.endTs)){ BG.on=false; BG.idx=-1; }
  if(!a){ bgmUI(); return; }
  if(!BG.on||!l||l.bgmOff){ if(!a.paused) a.pause(); bgmUI(); return; }
  const p=bgmPos(l); if(!p){ bgmUI(); return; } const x=l.bgm[p.i], u=BG.url[x.mid];
  if(!u){ bgmPrep(l).then(()=>{ if(BG.url[x.mid]) bgmSync(); }); bgmUI(); return; }
  if(BG.idx!==p.i){ BG.idx=p.i; a.src=u; a.play().catch(()=>{}); bgmSeek(a,l); bgmUI(); return; }
  if(room.classList.contains("host")&&a.readyState>=1&&isFinite(a.duration)&&a.duration>1&&Math.abs(a.duration-(x.dur||0))>1){ const d=a.duration;   /* 檔案標的長度不準：用實際長度，才不會砍掉歌尾、亂跳 */
    bgmKeep(l,()=>{ x.dur=d; }); saveLive(l); try{ const A=S.get(K.bgm,{}), L=A[l.member]||[], q=L.find(y=>y.mid===x.mid); if(q){ q.dur=d; S.set(K.bgm,A); } }catch(e){} }
  if(a.readyState>=1&&!a.seeking&&Math.abs(a.currentTime-p.off)>2.5) bgmSeek(a,l);
  if(a.paused) a.play().catch(()=>{});
  bgmUI(); }
function bgmUI(){ const room=document.querySelector(".mr.dl"); if(!room) return; const host=room.classList.contains("host"), b=room.querySelector(".dl-bgm"), s=document.getElementById("dlSong");
  const l=b?getLive(b.dataset.id):null; if(!l) return; const on=bgmIsOn(l,host); b.classList.toggle("on",on);
  if(s){ const p=bgmPos(l), playing=!l.bgmOff&&(host||BG.on); s.textContent=playing&&p?"♪ "+l.bgm[p.i].name:""; } }
function bgmTap(id){ const l=getLive(id); if(!l||!(l.bgm||[]).length) return; const a=bgmEl(), host=!!document.querySelector(".mr.dl.host");
  if(host&&!l.bgmOff&&!(BG.on&&BG.lid===id)){ BG.on=true; }   /* 開播後音樂已經在放（粉絲聽得到），但藝人手機還沒出聲：第一下是「我也要聽」，不是關掉 */
  else if(host){ if(l.bgmOff){ l.bgmT0=Date.now()-(l.bgmAt||0)*1000; l.bgmOff=false; BG.on=true; } else { const p=bgmPos(l); let at=0; for(let i=0;i<(p?p.i:0);i++) at+=l.bgm[i].dur; l.bgmAt=at+(p?p.off:0); l.bgmOff=true; BG.on=false; } saveLive(l); }
  else BG.on=!(BG.on&&BG.lid===id);
  BG.lid=id;
  if(BG.on){ const p=bgmPos(l), u=p&&!l.bgmOff&&BG.url[l.bgm[p.i].mid];
    if(u){ BG.idx=p.i; a.src=u; a.muted=false; a.play().catch(()=>{}); bgmSeek(a,l); }
    else { BG.idx=-1; a.muted=true; a.src=toneWav(); const pr=a.play(); const fin=()=>{ a.pause(); a.muted=false; bgmPrep(l).then(bgmSync); }; if(pr&&pr.then) pr.then(fin,fin); else fin(); } }
  else a.pause();
  bgmUI(); }
setInterval(()=>{ if(BG.on||(BG.a&&!BG.a.paused)) bgmSync(); else bgmUI(); },2000);

/* 重播：按 ♪ 從頭依序放這場直播的背景音樂（音樂在 R2，第一次會下載到手機） */
const RPB={a:null,id:null,on:false,i:0};
async function rpBgmPlay(){ const l=getLive(RPB.id); if(!l||!RPB.on) return; const L=l.bgm||[]; if(!L.length) return;
  if(!RPB.urls||RPB.urlsId!==l.id){ RPB.urlsId=l.id; RPB.urls=await Promise.all(L.map(x=>mediaSrc(x.mid).catch(()=>null))); if(!RPB.on) return; }   /* 先全部準備好，換歌時不用等、不會跳過 */
  for(let n=0;n<L.length;n++){ if(RPB.i>=L.length) RPB.i=0; if(RPB.urls[RPB.i]) break; RPB.i++; }
  const u=RPB.urls[RPB.i]; if(!u) return; RPB.a.src=u; RPB.a.play().catch(()=>{}); }
function rpBgm(id){ if(!RPB.a){ const a=new Audio(); a.setAttribute("playsinline",""); a.onended=()=>{ RPB.i++; rpBgmPlay(); }; RPB.a=a; }
  if(RPB.on&&RPB.id===id){ RPB.on=false; RPB.a.pause(); } else { if(RPB.id!==id) RPB.i=0; RPB.id=id; RPB.on=true; RPB.a.play().catch(()=>{}); rpBgmPlay(); }
  document.querySelectorAll(".rp-bgm").forEach(b=>b.classList.toggle("on",RPB.on)); }
const rpBgmStop=()=>{ RPB.on=false; if(RPB.a) RPB.a.pause(); document.querySelectorAll(".rp-bgm").forEach(b=>b.classList.remove("on")); };
window.addEventListener("hashchange",()=>{ if(RPB.on&&!/\/replay/.test(location.hash)) rpBgmStop(); });   /* 離開重播就停 */
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ if(RPB.on) rpBgmStop(); if(BG.a&&!BG.a.paused) BG.a.pause(); } else if(BG.on) setTimeout(bgmSync,300); });   /* 跳出 App 就停；回來直播音樂再對時間 */
/* 補發：功能上線前就拿到的一位也要有公告（時間照當週節目結束的時間，排在對的位置，不會變成「新公告」） */
function gnBackfill(){ try{ if(!isAdminAcct()) return; if(HB_ON&&(HB.ver[K.mshow]==null||HB.ver[K.gNotices]==null)) return; const W=getMShow().wins||{};
  Object.keys(W).forEach(wk=>Object.keys(W[wk]||{}).forEach(show=>{ const sid=W[wk][show], s=songOf(sid), sh=SHOWS.find(x=>x.id===show); if(!s||!sh) return; const text=`🏆 ${sh.name} 一位：${songName(s)}！`; gnAuto(s.gid,text,"",wk+"|"+text,Math.min(Date.now(),showEndTs(show,wk))); })); }catch(e){} }
setTimeout(gnBackfill,16e3); setInterval(gnBackfill,5*60e3);

/* 抽中簽售：粉絲第一次看到結果時撒愛心紙花（每場只撒一次） */
function fsCelOnce(ev){ const k="fscel_"+ev.id; try{ if(localStorage.getItem(k)) return; localStorage.setItem(k,"1"); }catch(e){ return; }
  setTimeout(()=>{ let col="#F472B6"; try{ const m=Object.keys(MEMBERS).find(x=>MEMBERS[x].group===ev.gid)||ev.mid; col=cfxCol(ev.mid||m); }catch(e){} confetti(innerWidth/2,innerHeight*.42,{cols:[col,"#FFFFFF",col,"#FFD3DF"],shape:"heart",n:80}); },450); }
