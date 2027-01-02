/* =========================================================
   打歌（改版）資料層
   ・投票：記在「哪個節目」投的（daisuki_ms_votes2：{週:{節目:{歌:票}}}），每個節目各自排名
   ・MV 愛心：每一支 MV 各自算、所有人加在一起（daisuki_mv_likes2：{影片:{誰:時間}}）
   ・分數＝投票 + 這週的專輯 + 這首歌 MV 的愛心 + 播放次數（比重先固定：MS_W）
   ・每個節目照播出時間自動結束：管理員的手機時間到就自動公布一位（管理員手動改過的就不動）
   ========================================================= */
const MSV2="daisuki_ms_votes2", MVL2="daisuki_mv_likes2";
const MS_W={vote:100,album:200,like:20,view:2};
/* 每個節目的比重不一樣（照真實節目：音源／專輯／投票／SNS 的百分比），除以五個節目的平均變成倍數 → 同一週不同節目可能是不同人拿一位 */
const MS_SP={ts:{view:40,album:10,vote:15,like:20},sc:{view:35,album:15,vote:20,like:10},mcd:{view:50,album:15,vote:15,like:10},mb:{view:40,album:20,vote:20,like:10},ink:{view:55,album:10,vote:15,like:20}};
const msW=show=>{ const P=MS_SP[show]; if(!P) return MS_W; const o={}; ["vote","album","like","view"].forEach(k=>{ const avg=Object.values(MS_SP).reduce((n,x)=>n+x[k],0)/5; o[k]=MS_W[k]*P[k]/avg; }); return o; };
const SHOW_END={ts:[2,18,0],sc:[3,18,0],mcd:[4,18,0],mb:[6,16,30],ink:[0,15,20]};   /* [星期, 時, 分] 照真實節目的播出時間 */
const showEndTs=(show,wk)=>{ const [d,h,m]=SHOW_END[show]||[0,20,0], t=wkDate(wk||curWeek()); t.setDate(t.getDate()+((d+6)%7)); t.setHours(h,m,0,0); return t.getTime(); };
const showEnded=(show,wk)=>Date.now()>=showEndTs(show,wk);
const showEndTxt=show=>{ const [d,h,m]=SHOW_END[show]||[0,20,0]; return `星期${WDAY[d]} ${pad(h)}:${pad(m)}`; };
const muLeft=ms=>{ const h=Math.floor(ms/36e5), mm=Math.floor(ms%36e5/6e4); return h>=24?`剩 ${Math.floor(h/24)} 天 ${h%24} 小時`:h?`剩 ${h} 小時 ${mm} 分`:`剩 ${Math.max(1,mm)} 分`; };
/* 影片：哪些是 MV；這首歌的 MV */
const vodSecT=v=>{ const L=(S.get(K.vsec,{})||{})[v.gid]||[]; return (L.find(x=>x.id===v.sec)||{}).title||""; };
/* MV 偵測：分區叫 MV／M/V／Music Video 都算；標題有 M/V、MV 也算（預告、幕後、練習不算） */
const isMvLabel=t=>/^\s*(official\s*)?(m\s*\/?\s*v|music\s*videos?|뮤직\s*비디오|音樂錄影帶)s?\s*$/i.test(String(t||""));
const MV_NOT=/teaser|預告|티저|behind|making|幕後|花絮|reaction|practice|練習|cover|翻唱|live|直拍|fancam/i;
const vodIsMV=v=>!!v&&!MV_NOT.test(v.title||"")&&(v.cat==="MV"||isMvLabel(vodSecT(v))||/(^|[^a-z])m\s*\/\s*v([^a-z]|$)|(^|[^a-z])mv([^a-z]|$)|music\s*video/i.test(v.title||""));
/* 從 MV 標題抓歌名：「HUSSEY (핫세) - SUPA DUA LUV M/V」→ SUPA DUA LUV；有《》『』「」“”'' 就拿括號裡的 */
function mvTitleOf(t){ t=String(t||"").trim(); if(!t) return "";
  const q=/《([^》]+)》/.exec(t)||/『([^』]+)』/.exec(t)||/「([^」]+)」/.exec(t)||/“([^”]+)”/.exec(t)||/"([^"]+)"/.exec(t)||/'([^']+)'\s*(?:\(|（|official|m\s*\/?\s*v|music|$)/i.exec(t); if(q) return q[1].trim();
  let x=t.replace(/[\(（\[【][^\)）\]】]*(m\s*\/?\s*v|music\s*video|official|teaser)[^\)）\]】]*[\)）\]】]/ig," ").replace(/\s*(official\s*)?(m\s*\/?\s*v|music\s*video)(\s*teaser\s*\d*)?\s*$/i,"").trim();
  const parts=x.split(/\s+[-–—_]\s+|\s*[｜|]\s*/).filter(y=>y.replace(/[\s\-–—~]/g,"")); if(parts.length>1) x=parts[parts.length-1];
  return x.replace(/^[\s\-–—~·・]+|[\s\-–—~·・]+$/g,"").trim(); }
function songMv(s){ if(!s) return null; const V=(S.get(K.vods,[])||[]).filter(v=>v.gid===s.gid&&vodIsMV(v)); const hit=V.find(v=>String(v.title||"").includes(s.title))||V.sort((a,b)=>(b.ts||0)-(a.ts||0))[0]; if(hit) return hit;
  /* MV 沒放在影音分區、只放在出道／回歸申請裡：也算 */
  try{ const R=[...(getDebut()||[]),...(getCbr()||[])].filter(x=>x&&x.gid===s.gid&&x.mv&&x.mv.mid), t=String(s.title||"").trim(), r=R.find(x=>t&&(String(x.song||x.title||"").trim()===t))||R.sort((a,b)=>(b.day||0)-(a.day||0))[0]; if(r) return {id:"rec_"+r.id,mid:r.mv.mid,thumb:r.mv.thumb||"",au:r.au||r.mv.au||"",gid:s.gid,title:s.title}; }catch(e){}
  return null; }
const mvLikesV=vid=>Object.keys(((S.get(MVL2,{})||{})[vid])||{}).length;
const mvLikedV=vid=>!!(((S.get(MVL2,{})||{})[vid])||{})[myId()];
function mvLikeToggle(vid){ const L=S.get(MVL2,{})||{}, me=myId(); if(!vid||!me) return false; const o={...(L[vid]||{})}; if(o[me]) delete o[me]; else o[me]=Date.now(); L[vid]=o; S.set(MVL2,L); return !!o[me]; }
const songMvLikes=s=>{ const v=songMv(s); return v?mvLikesV(v.id):0; };
const songViews=s=>{ const v=songMv(s); return v?(v.views||0):0; };
/* 投票 */
const showVotes=(sid,show,wk)=>{ wk=wk||curWeek(); if(String(sid).startsWith("demo_")) return 3+strHash(sid+show)%40+(((ui.dmV2||{})[show]||{})[sid]||0); return (((((S.get(MSV2,{})||{})[wk]||{})[show]||{})[sid])||0)+(typeof camBonus==="function"?camBonus(sid,show,wk):0); };   /* 12/9 加上追鏡頭的鏡頭表現 */
const MSQ="daisuki_ms_seat";
/* 11/18：藝人自己（這首歌的團的成員帳號、綁了成員的粉絲帳號）投票不佔公放席 */
const mcSelfAcc=(em,gid)=>{ const a=ACCOUNTS[String(em||"").toLowerCase()]||{}, m=MEMBERS[a.member||""]; return !!m&&m.group===gid; };
function showSeat(sid,show,ts0){ const wk=curWeek(), me=myEmail(); if(!me) return 99; const so0=songOf(sid); if(so0&&mcSelfAcc(me,so0.gid)) return 99; const Q=S.get(MSQ,{})||{}, o={...((((Q[wk]||{})[show])||{})[sid]||{})};
  if(!o[me]){ o[me]=ts0||Date.now(); const Q2={}; Object.keys(Q).sort().slice(-1).forEach(k=>{ if(k!==wk) Q2[k]=Q[k]; }); const W={...(Q[wk]||{})}; W[show]={...(W[show]||{}),[sid]:o}; Q2[wk]=W; S.set(MSQ,Q2); }
  return Object.entries(o).filter(x=>!(so0&&mcSelfAcc(x[0],so0.gid))).sort((a,b)=>a[1]-b[1]).findIndex(x=>x[0]===me); }
function addShowVote(sid,show){ const wk=curWeek(), V=S.get(MSV2,{})||{}; V[wk]={...(V[wk]||{})}; V[wk][show]={...(V[wk][show]||{})}; V[wk][show][sid]=(V[wk][show][sid]||0)+1; S.set(MSV2,V); }
/* 這個節目這週的分數 */
function showScore(sid,show,wk){ wk=wk||curWeek(); const s=songOf(sid); if(!s) return {votes:0,album:0,likes:0,views:0,total:0};
  const votes=showVotes(sid,show,wk), album=s.demo?strHash(sid)%6:albumSales(s.gid,wkDate(wk).getTime()), likes=s.demo?strHash(sid)%30:songMvLikes(s), views=s.demo?strHash(sid)%400:songViews(s);
  const W=msW(show); return {votes,album,likes,views,total:Math.round(votes*W.vote+album*W.album+likes*W.like+views*W.view)}; }
const promoSongs=()=>{ const d=MUS_DEMO(); return d.length?d:getMShow().songs.filter(x=>groupOf(x.gid)); };
function showRank(show,wk){ wk=wk||curWeek(); return promoSongs().filter(s=>s.demo||songActIn(s,show,wk)).map(s=>({s,sc:showScore(s.id,show,wk),cr:!s.demo&&crowned(s.id,show,wk)})).sort((a,b)=>b.sc.total-a.sc.total); }
/* 有排名週以來最近一個排名週（宣傳週要顯示上一個排名週的一位） */
function lastRankedWk(){ const w=getMShow().wins, ks=Object.keys(w).filter(k=>k<curWeek()&&ranked(k)&&Object.keys(w[k]||{}).length).sort(); return ks[ks.length-1]||null; }
/* 節目結束那一刻的分數（結算時記下來）：之後按讚、觀看還會長，但這週的排行和一位就以這份為準，不會「我比較高、一位卻是別人」 */
const muFin=(show,wk)=>((getMShow().fin||{})[wk]||{})[show]||null;
function muFinSave(show,wk,RK,NR){ const m=getMShow(); m.fin={...(m.fin||{})}; m.fin[wk]={...(m.fin[wk]||{}),[show]:{r:Object.fromEntries(RK.map(x=>[x.s.id,x.sc.total])),n:NR.map(n=>({name:n.name,title:n.title,total:n.total}))}}; S.set(K.mshow,m); }
/* 畫面用：結束了就拿結算當下的分數（還沒結算就照現在的） */
function muRankShown(show,wk,ended){ const R=showRank(show,wk), F=ended&&muFin(show,wk); if(!F) return {R,N:npcRivals(show,wk)};
  return {R:R.map(x=>({...x,sc:{...x.sc,total:F.r[x.s.id]!=null?F.r[x.s.id]:x.sc.total}})).sort((a,b)=>b.sc.total-a.sc.total),N:F.n||[]}; }
/* 自動結算：管理員的手機每分鐘看一次 */
function msAutoSettle(){ try{ if(!isAdminAcct()) return; if(HB_ON&&(HB.ver[K.mshow]==null)) return; const ms=getMShow(); if(!ms.songs.length) return; let n=0;
  /* 11/23 舊資料修復：管理員手動改過、後來又把一位拿掉 → 只剩「手動」記號、沒有一位 → 拿掉記號，交回自動結算 */
  { const m=getMShow(); let fx=false; [shiftWeek(curWeek(),-1),curWeek()].forEach(wk=>{ const man=(m.manual||{})[wk]||{}, W=m.wins[wk]||{}; Object.keys(man).forEach(sh=>{ if(!W[sh]&&!((m.npcWin||{})[wk]||{})[sh]){ m.manual={...m.manual}; m.manual[wk]={...m.manual[wk]}; delete m.manual[wk][sh]; fx=true; } }); }); if(fx) S.set(K.mshow,m); }
  /* 舊版 App（節目還叫 MUSIC BANK、星期五結算）會提早開一位：節目還沒結束、也不是管理員手動定的 → 收回，等播出時間到再正式結算 */
  { const wk=curWeek(), m=getMShow(), W=m.wins[wk]||{}, man=(m.manual||{})[wk]||{}, bad=SHOWS.filter(sh=>(W[sh.id]||((m.npcWin||{})[wk]||{})[sh.id])&&!man[sh.id]&&!showEnded(sh.id,wk));
    if(bad.length){ const G={...gnGone()}; bad.forEach(sh=>{ const sid=W[sh.id], s=sid&&songOf(sid);
        if(s){ const id="gna_"+strHash(wk+"|"+`🏆 ${sh.name} 一位：${songName(s)}！`).toString(36); G[id]="pre"+Date.now(); }
        ["wins","fin","rk","npcWin"].forEach(k=>{ if(m[k]&&m[k][wk]){ m[k]={...m[k]}; m[k][wk]={...m[k][wk]}; delete m[k][wk][sh.id]; } }); });
      S.set(K.mshow,m); S.set(GN_GONE,G); } }
  [shiftWeek(curWeek(),-1),curWeek()].forEach(wk=>{ if(!ranked(wk)) return; SHOWS.forEach(sh=>{ const ws=(getMShow().wins[wk]||{}), man=((getMShow().manual||{})[wk]||{}); if(ws[sh.id]||man[sh.id]||!showEnded(sh.id,wk)) return;
    const RK=showRank(sh.id,wk), top=RK.find(x=>!x.cr&&x.sc.total>0), nw0=npcWon(sh.id,wk);
    if(nw0){ if(muFin(sh.id,wk)) return;
      /* 11/11 修：以前結算後，真歌的分數（按讚、觀看、專輯）還一直長，虛擬歌手的分數也重算 → 明明自己比較高，一位卻是別人。
         還沒有「結算當下的分數」的舊紀錄：真歌現在比虛擬歌手高 → 那次判錯了，改判給真歌；不然就把當時的結果記下來 */
      if(!top||top.sc.total<=nw0.total){ muFinSave(sh.id,wk,RK,[{name:nw0.name,title:nw0.title,total:nw0.total},...npcRivals(sh.id,wk).filter(n=>n.name!==nw0.name).map(n=>({...n,total:Math.min(n.total,nw0.total)}))]); return; }
      const m4=getMShow(); m4.npcWin={...(m4.npcWin||{})}; m4.npcWin[wk]={...(m4.npcWin[wk]||{})}; delete m4.npcWin[wk][sh.id]; S.set(K.mshow,m4); }
    const fix=nw0&&top?top.sc.total-1:Infinity;
    if(!top) return;
    const NR=npcRivals(sh.id,wk).map(n=>({...n,total:Math.min(n.total,fix)})), all=[...RK.map(x=>({id:x.s.id,t:x.sc.total})),...NR.map(n=>({id:"npc",t:n.total}))].sort((a,b)=>b.t-a.t), m3=getMShow(); m3.rk={...(m3.rk||{})}; m3.rk[wk]={...(m3.rk[wk]||{}),[sh.id]:Object.fromEntries(all.filter(x=>x.id!=="npc").map(x=>[x.id,all.indexOf(x)+1]))}; S.set(K.mshow,m3); muFinSave(sh.id,wk,RK,NR);
    const nb=NR[0]; if(nb&&nb.total>=top.sc.total){ const m2=getMShow(); m2.npcWin={...(m2.npcWin||{})}; m2.npcWin[wk]={...(m2.npcWin[wk]||{}),[sh.id]:{name:nb.name,title:nb.title,total:nb.total}}; S.set(K.mshow,m2); n++; return; }   /* 虛擬對手比較高：這週這個節目沒有人拿到一位 */
    setWinner(sh.id,top.s.id,wk); n++; }); });
  if(n) try{ render(); }catch(e){} }catch(e){} }
setInterval(msAutoSettle,60e3); setTimeout(msAutoSettle,12e3);
/* 這個月拿到的王座（五台冠軍、AK、PAK） */
function monthThrones(){ const mon=monthKey(Date.now()), inMon=wk=>monthKey(wkDate(wk).getTime()+3*864e5)===mon, out={five:[],ak:[],pak:[]}, m=getMShow();
  [...m.songs,...(m.ended||[])].forEach(s=>{ if(!groupOf(s.gid)) return; const st=songStats(s.id);
    if(st.five){ const seen=new Set(); let at=null; st.wins.slice().sort((a,b)=>a.wk<b.wk?-1:1).forEach(x=>{ seen.add(x.show); if(!at&&seen.size>=SHOWS.length) at=x.wk; }); if(at&&inMon(at)) out.five.push(s); }
    if(st.aks.some(inMon)) out.ak.push(s); if(st.pak&&inMon(st.pak)) out.pak.push(s); });
  return out; }

/* =========================================================
   粉絲：打歌頁（改版）
   ・上面：本週階段＋一句話＋規則
   ・三個王座：這個月的五台冠軍、AK、PAK
   ・五個節目各一個下拉模塊（每個長得不一樣）：收起來看目前第一名／一位，打開就能投票
   ========================================================= */
const MU_IC={
  i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 11v6"/><circle cx="12" cy="7.2" r=".6" fill="currentColor"/></svg>',
  five:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.6 9.1l5.8-.8z"/></svg>',
  ak:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z"/></svg>',
  pak:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 18 3-18"/></svg>',
  crown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 18h16l-1.5-9-4 3.5L12 6l-2.5 6.5-4-3.5z"/></svg>',
  cup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  tk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>'};
const MU_SHN={ts:["THE","SHOW"],sc:["SHOW","CHAMPION"],mcd:["M","COUNTDOWN"],mb:["SHOW!","MUSIC CORE"],ink:["INKI","GAYO"]};
const muVotedFor=show=>{ const k=myVoteKey(show); return musDemoOn()?(ui.dmMine||{})[k]:(S.get(K.msMine,{})||{})[k]; };
function viewPromo(){ setTimeout(muRevealAuto,700);
  const wk=curWeek(), dm=musDemoOn(), songs=promoSongs(), t=dm?"打歌週":weekType(wk), rk=dm||ranked(wk), lr=rk?null:lastRankedWk(), open=ui.muOpen||{}, pro=dm?[]:songs.filter(x=>songPhase(x)==="promo");
  const mod=sh=>{ const id=sh.id, ended=rk&&showEnded(id,wk), {R,N:NPCS}=muRankShown(id,wk,ended), won=songOf((getMShow().wins[wk]||{})[id]), voted=muVotedFor(id), [n1,n2]=MU_SHN[id]||[sh.name,""];
    let head="";
    if(!songs.length) head=`<span class="mu3-st muted">目前沒有打歌中的歌</span>`;
    else if(!rk){ const w=lr&&songOf((getMShow().wins[lr]||{})[id]); head=lr?(w?`<span class="mu3-lb">上週一位</span>${muWho(w,true)}`:`<span class="mu3-st muted">上週沒有一位</span>`):`<span class="mu3-st muted">本週暫停排名</span>`; }
    else if(won) head=`<span class="mu3-lb">本週一位</span>${muWho(won,true)}`;
    else if(npcWon(id,wk)){ const nw=npcWon(id,wk); head=`<span class="mu3-lb">本週一位</span><span class="mu3-who win"><span class="mu2-cv sm">${muNpcCover(nw.name,nw.title||"")}</span><span><b>${esc(nw.title||nw.name)}</b><small>${esc(nw.title?nw.name:"")}</small></span><span class="mu3-cup">${MU_IC.cup}</span></span>`; }   /* 虛擬歌手拿一位也一樣有封面和獎盃 */
    else if(!ended&&NPCS[0]&&(!R[0]||NPCS[0].total>R[0].sc.total)) head=`<span class="mu3-lb">目前第一名</span><span class="mu3-st">${esc(NPCS[0].name)}</span>`;
    else if(ended) head=`<span class="mu3-st muted">本週沒有一位</span>`;
    else head=R[0]&&R[0].sc.total>0?`<span class="mu3-lb">目前第一名</span>${muWho(R[0].s,false)}`:`<span class="mu3-st muted">還沒有人投票</span>`;
    const when=!rk?"":ended?`<em class="mu3-end">已結束</em>`:`<em class="mu3-end">${showEndTxt(id)} 結束・${muLeft(showEndTs(id,wk)-Date.now())}</em>`;
    const rows=R.map((x,i)=>{ const s=x.s, g=groupOf(s.gid), mine=voted===s.id, can=rk&&!ended&&!voted&&!x.cr&&!(won);
      const act=x.cr?`<span class="mu3-cr" aria-label="三冠王">${MU_IC.crown}</span>`:mine?`<span class="mu3-stamp ${ui.muStamp===id+s.id?"pop":""}">已投</span>`:can?`<button class="mu3-vote" data-a="muVote3" data-v="${s.id}" data-s="${id}">${MU_IC.tk}<span>投票</span></button>`:"";
      return {sc:x.sc.total,h:`<div class="mu3-r"><span class="mu3-n">#</span><button class="mu3-song" data-a="muFairy" data-v="${s.id}" data-s="${id}"><span class="mu2-cv">${songCover(s.gid,s.title)}</span><span class="mu3-t"><b>${esc(s.title)}</b><small>${esc(g?g.name:"")}</small></span></button><span class="mu3-sc">${rk?fmt(x.sc.total):fmt(x.sc.likes)+" ♡"}</span>${act}</div>`}; })
      .concat(rk&&R.length?NPCS.map(n=>({sc:n.total,h:`<div class="mu3-r npc"><span class="mu3-n">#</span><button class="mu3-song" data-a="muFairyNpc" data-n="${esc(n.name)}" data-t="${esc(n.title)}" data-s="${id}"><span class="mu2-cv npc">${esc(n.name[0])}</span><span class="mu3-t"><b>${esc(n.title)}</b><small>${esc(n.name)}</small></span></button><span class="mu3-sc">${fmt(n.total)}</span>${voted==="npc:"+n.name?`<span class="mu3-stamp ${ui.muStamp===id+"npc:"+n.name?"pop":""}">已投</span>`:rk&&!ended&&!voted&&!won&&!npcWon(id,wk)?`<button class="mu3-vote" data-a="muVote3" data-v="npc:${esc(n.name)}" data-s="${id}">${MU_IC.tk}<span>投票</span></button>`:""}</div>`})):[])
      .sort((a,b)=>b.sc-a.sc).map((r,i)=>r.h.replace('<span class="mu3-n">#</span>',`<span class="mu3-n">${i+1}</span>`)).join("");
    return `<section class="mu3-sh s-${id} ${open[id]?"open":""}"><button class="mu3-hd" data-a="muShow" data-v="${id}" aria-expanded="${open[id]?"true":"false"}">
      <span class="mu3-nm"><b>${n1}</b><b>${n2}</b></span><span class="mu3-hr">${head}${when}</span>${voted&&rk&&!ended?`<em class="mu3-ok">已投</em>`:""}<span class="mu3-chev">${MU_IC.chev}</span></button>
      <div class="mu3-bd">${won||(ended&&npcWon(id,wk))?`<button class="mu3-rv" data-a="muReveal" data-v="${id}" data-w="${wk}">▶ 看一位發表</button>`:""}${voted&&rk&&!ended?`<p class="mu3-vt">今天投給了《${esc((songOf(voted)||{}).title||"")}》</p>`:""}${songs.length?rows:`<p class="me-none">目前沒有打歌中的歌</p>`}</div></section>`; };
  const A=SHOWS.map(s=>s.id), on=rk&&songs.length?A.filter(id=>!showEnded(id,wk)&&!songOf((getMShow().wins[wk]||{})[id])&&!npcWon(id,wk)):[], todo=on.filter(id=>!muVotedFor(id)), done=A.filter(id=>!on.includes(id)), by=L=>L.map(id=>mod(SHOWS.find(s=>s.id===id))).join("");
  on.sort((a,b)=>!!muVotedFor(a)-!!muVotedFor(b)||showEndTs(a,wk)-showEndTs(b,wk));
  if(!ui.muOpen&&todo.length){ const k=on[0]; ui.muOpen={[k]:1}; open[k]=1; }   /* 1/2 一進來就看得到可以投的那一台，不用先猜要點開 */
  return coreHead("打歌")+`<main class="page mu3">
    <section class="mu2-wk mu3-wk t-${t==="宣傳週"?"p":t==="打歌週"?"f":"r"}"><span class="mu2-chip">${esc(t)}</span><span class="mu2-wt"><b>${rk?(!songs.length?"目前沒有打歌中的歌":!on.length?"這週的節目都結束了":todo.length?`今天還能投 ${todo.length} 個節目`:"今天的票都投完了"):"本週暫停排名、不開放投票"}</b>${pro.length?`<small>${pro.map(x=>`${esc(songName(x))} 宣傳週・下週一開始排名`).join("・")}</small>`:""}</span><button class="mu3-i" data-a="coreTip" aria-label="${(session()||{}).role==="fan"?"打歌週期":"規則"}">${MU_IC.i}</button></section>
    ${muThrones()}
    ${on.length?`<div class="mu2-h"><h3>投票中</h3></div><div class="mu3-list">${by(on)}</div>`:""}
    ${done.length?`<div class="mu2-h"><h3>${on.length?"這週已結束":"音樂節目"}</h3></div><div class="mu3-list">${by(done)}</div>`:""}
  </main>`; }
/* 三個王座（粉絲端、藝人端都看得到） */
function muThrones(){ const th=monthThrones(), thr=(k,l,ic)=>{ const L=th[k], s=L[0], g=s&&groupOf(s.gid); return `<div class="mu3-th ${s?"on":""}"><span class="mu3-thi">${MU_IC[ic]}</span><b>${l}</b>${s?`<span class="mu3-thw"><span class="mu2-cv sm">${songCover(s.gid,s.title)}</span><span><i>${esc(g?g.name:"")}</i><small>《${esc(s.title)}》</small></span></span>`:`<small class="mu3-empty">虛位以待</small>`}</div>`; };
  if(!["five","ak","pak"].some(k=>(th[k]||[])[0])) return `<p class="mu3-thr0">這個月的王座（五台冠軍・AK・PAK）還沒有人拿到</p>`;   /* 12/15 沒資料縮成一列 */
  return `<div class="mu3-thr">${thr("five","五台冠軍","five")}${thr("ak","AK","ak")}${thr("pak","PAK","pak")}</div>`; }
const muWho=(s,win)=>{ const g=groupOf(s.gid); return `<span class="mu3-who ${win?"win":""}"><span class="mu2-cv sm">${songCover(s.gid,s.title)}</span><span><b>${esc(s.title)}</b><small>${esc(g?g.name:"")}</small></span>${win?`<span class="mu3-cup">${MU_IC.cup}</span>`:""}</span>`; };
/* 規則：三張卡滑著看 */
function muRules(){ const fan=(session()||{}).role==="fan";
  /* 11/17 照現實：每首歌各算各的 → 說「這位藝人那首歌」現在在哪一週。
     藝人看自己的歌；粉絲看 FEST 上面選的那位藝人，選「全部」就把追蹤的、正在打歌的每一首都列出來 */
  const se=session()||{}, mid=(ACCOUNTS[se.email]||{}).member||se.member||se.home, f=fan&&typeof followed==="function"?followed():[], g=fan&&typeof festSel==="function"?festSel(f):"";
  const gs=fan?(g?[g]:f):[MEMBERS[mid]&&MEMBERS[mid].group];
  const L=getMShow().songs.filter(x=>gs.includes(x.gid)&&["promo","act"].includes(songPhase(x))).sort((a,b)=>songRel(b)-songRel(a)).filter((x,i,A)=>A.findIndex(y=>y.gid===x.gid)===i);
  const st=so=>{ const ph=songPhase(so), n=ph==="act"?Math.min(MSA.WEEKS,Math.max(1,Math.round((wkDate(curWeek())-wkDate(weekKey(songPromoEnd(songRel(so)))))/(7*MDAY))+1)):0; return {ph,n,at:ph==="promo"?0:n}; };
  const trk=at=>`<ol class="mur-trk">${["宣傳","1","2","3","4"].map((l,k)=>`<li class="${at!=null&&k<at?"mt-p":""} ${k===at?"mt-on":""}"><i></i><span>${l}</span></li>`).join("")}</ol>`;
  const head=so=>{ const x=st(so); return `<p class="mur-song">${fan?esc((groupOf(so.gid)||{}).name||"")+" ":""}《${esc(so.title)}》</p><h4>${x.ph==="promo"?"宣傳週":`打歌第 ${x.n} 週`}</h4>${trk(x.at)}`; };
  const GEN="新歌發的那一週是宣傳週，不排名、不能投票。下一週起連續 4 週打歌，每個節目每天可以投 1 票，節目播出時間一到，分數最高的拿下一位。";
  let c1;
  if(L.length===1){ const so=L[0], x=st(so), left=MSA.WEEKS-x.n;
    const txt=x.ph==="promo"?"這週是宣傳週：新歌先上台亮相，不排名、不能投票。下週一開始打歌。":`每個節目每天可以投 1 票，節目播出時間一到，分數最高的拿下一位。${left?`再 ${left} 週就下檔。`:"這是最後一週，打完就下檔。"}${!fan&&mcWeek(so)===curWeek()?"這週每個節目最先投票的 3 位粉絲，投完當下會拿到公放卡。":""}`;
    c1=`<div class="mur-c">${head(so)}<p>${txt}</p></div>`; }
  else if(L.length>1) c1=`<div class="mur-c">${L.map(so=>`<div class="mur-one">${head(so)}</div>`).join("")}<p>${GEN}</p></div>`;
  else c1=`<div class="mur-c"><h4>週期</h4>${trk(null)}<p>${GEN}</p></div>`;
  const c2=`<div class="mur-c"><h4>怎麼幫偶像</h4><ul class="mur-w"><li><b>${MU_IC.tk}</b><span>投票</span><em>1 票 ≈ ${MS_W.vote} 分</em></li><li><b>💿</b><span>買專輯</span><em>1 張 ≈ ${MS_W.album} 分</em></li><li><b>♡</b><span>MV 愛心</span><em>1 顆 ≈ ${MS_W.like} 分</em></li><li><b>▶</b><span>看 MV</span><em>1 次 ≈ ${MS_W.view} 分</em></li></ul><p>每個節目比重不一樣：Show Champion 最看投票，人氣歌謠最看 MV 觀看，音樂中心專輯和投票也很重要，THE SHOW、人氣歌謠的 MV 愛心也很重要。每個節目每天可以投 1 票。節目播出時間一到就結束，分數最高的拿下一位。</p></div>`;
  const c3=`<div class="mur-c"><h4>獎勵</h4><ul class="mur-w"><li><b>${MU_IC.cup}</b><span>一位</span><em>+${fmt(MSP.win)}</em></li><li><b>${MU_IC.five}</b><span>五台冠軍</span><em>+${fmt(MSP.five)}</em></li><li><b>${MU_IC.ak}</b><span>AK</span><em>+${fmt(MSP.ak)}</em></li><li><b>${MU_IC.pak}</b><span>PAK</span><em>+${fmt(MSP.pak)}</em></li></ul><p>同一首歌在同一個節目連續三週一位＝三冠王，之後這個節目就不再列入一位候選。</p></div>`;
  tieModal(fan?"打歌週期":"打歌規則",fan?`<div class="mur" id="murS">${c1}</div>`:`<div class="mur" id="murS">${c1}${c2}${c3}</div><div class="mur-dots"><button class="on" data-a="murGo" data-v="0" aria-label="第 1 張"></button><button data-a="murGo" data-v="1" aria-label="第 2 張"></button><button data-a="murGo" data-v="2" aria-label="第 3 張"></button></div>`,`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`,"mur-m");
  const sc=document.getElementById("murS"); if(!sc) return; const dots=()=>{ const i=Math.round(sc.scrollLeft/sc.clientWidth); document.querySelectorAll(".mur-dots button").forEach((d,j)=>d.classList.toggle("on",i===j)); };
  sc.addEventListener("scroll",dots,{passive:true});
  /* 有些 iPhone 在彈出視窗裡橫滑不動：自己判斷左右滑 */ let x0=null,y0=0; sc.addEventListener("touchstart",e=>{ x0=e.touches[0].clientX; y0=e.touches[0].clientY; },{passive:true}); sc.addEventListener("touchend",e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0; x0=null; if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){ const i=Math.round(sc.scrollLeft/sc.clientWidth)+(dx<0?1:-1); murGo(i); } },{passive:true}); }
function murGo(i){ const sc=document.getElementById("murS"); if(!sc) return; i=Math.max(0,Math.min(2,i)); sc.scrollTo({left:i*sc.clientWidth,behavior:"smooth"}); document.querySelectorAll(".mur-dots button").forEach((d,j)=>d.classList.toggle("on",i===j)); }
/* 點擊 */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="muShow"){ e.stopImmediatePropagation(); const id=t.dataset.v; ui.muOpen={...(ui.muOpen||{}),[id]:!(ui.muOpen||{})[id]}; const sec=t.closest(".mu3-sh"); if(sec){ sec.classList.toggle("open",!!ui.muOpen[id]); t.setAttribute("aria-expanded",ui.muOpen[id]?"true":"false"); } return; }
  if(a==="muVote3"){ e.stopImmediatePropagation(); if(meBlocked&&meBlocked()) return; const sid=t.dataset.v, sh=t.dataset.s, k=myVoteKey(sh);
    if(String(sid).startsWith("npc:")){ if(muVotedFor(sh)||showEnded(sh,curWeek())) return; const r=t.getBoundingClientRect();   /* 投虛擬歌手：一樣算一票，沒有公放席小卡（那是真藝人的） */
      if(musDemoOn()){ ui.dmMine={...(ui.dmMine||{}),[k]:sid}; ui.dmV2=ui.dmV2||{}; ui.dmV2[sh]={...(ui.dmV2[sh]||{}),[sid]:((ui.dmV2[sh]||{})[sid]||0)+1}; }
      else { const m=S.get(K.msMine,{}); m[k]=sid; S.set(K.msMine,m); addShowVote(sid,sh); }
      const tk=document.createElement("span"); tk.className="mu3-fly"; tk.innerHTML=MU_IC.tk; tk.style.left=r.left+"px"; tk.style.top=r.top+"px"; document.body.appendChild(tk); setTimeout(()=>tk.remove(),700);
      ui.muStamp=sh+sid; setTimeout(()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); setTimeout(()=>{ ui.muStamp=null; },900); },380); return; }
    const s=songOf(sid); if(!s) return;
    if(muVotedFor(sh)) return; if(!s.demo&&showEnded(sh,curWeek())) return;
    const r=t.getBoundingClientRect(); let card=null;
    if(s.demo){ ui.dmMine={...(ui.dmMine||{}),[k]:sid}; ui.dmV2=ui.dmV2||{}; ui.dmV2[sh]={...(ui.dmV2[sh]||{}),[sid]:((ui.dmV2[sh]||{})[sid]||0)+1}; }
    else { const m=S.get(K.msMine,{}); m[k]=sid; S.set(K.msMine,m); addShowVote(sid,sh); { const seat=showSeat(sid,sh); /* 每一票都記到大家共用的公放席紀錄（藝人、管理員的補發名單看得到誰投了） */ if(mcWeek(s)===curWeek()){ card=seat<3?giveMcCard(s.gid,sh):null; if(seat>=3&&seat<99) setTimeout(()=>toast("公放席滿了"),420); } } }
    const tk=document.createElement("span"); tk.className="mu3-fly"; tk.innerHTML=MU_IC.tk; tk.style.left=r.left+"px"; tk.style.top=r.top+"px"; document.body.appendChild(tk); setTimeout(()=>tk.remove(),700);   /* 投票券撕下來飛出去 */
    ui.muStamp=sh+sid; setTimeout(()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); setTimeout(()=>{ ui.muStamp=null; },900); if(card||s.demo) muCardPop(card,sh,s); },380); return; }
  if(a==="murGo"){ e.stopImmediatePropagation(); murGo(+t.dataset.v); return; }
  if(a==="coreTip"&&route().p==="promo"){ e.stopImmediatePropagation(); muRules(); return; }
},true);
/* 拿到打歌節目卡：卡片翻出來 */
/* 11/17 公放卡：投完當下就拿到 → 全螢幕華麗登場（光芒旋轉、卡片從背面翻過來、閃光掃過、彩帶），點一下或按按鈕收下 */
function muCardPop(cid,sh,s){ const nm=(SHOWS.find(x=>x.id===sh)||{}).name||"", gn=groupOf(s.gid)?groupOf(s.gid).name:"";
  const face=cid?itemFace(cid):`<span class="mu3-cdemo s-${sh}"><b>${esc(nm)}</b><small>${esc(gn)}</small></span>`, back=cid?itemBack(cid):`<span class="mu3-cdemo s-${sh}"><b>HAECHU</b></span>`;
  setLayer(`<div class="mcx" role="dialog" aria-label="拿到公放卡"><div class="mcx-bg"></div><div class="mcx-ray"></div><div class="mcx-glow"></div>
    <div class="mcx-stars">${Array.from({length:14},(_,i)=>`<i style="--x:${(i*37)%100}%;--y:${(i*53)%100}%;--d:${(i%7)*.18}s"></i>`).join("")}</div>
    <p class="mcx-k">${esc(nm)}・公放席</p>
    <div class="mcx-c"><div class="mcx-in"><div class="mcx-f mcx-b">${back}</div><div class="mcx-f mcx-fr">${face}<span class="mcx-sh"></span></div></div></div>
    <h2 class="mcx-t"><span class="cc-tx">拿到公放卡</span></h2><p class="mcx-s">${esc(gn)} 打歌週，每個節目最先投票的 3 位才有</p>
    <div class="mcx-a">${cid?`<button class="t-mbtn main" data-a="coreGo" data-v="cards">去卡冊看看</button>`:""}<button class="t-mbtn" data-a="tCloseLayer">收下</button></div></div>`,"mucard");
  try{ const t=layer.querySelector(".mcx-t .cc-tx"); setTimeout(()=>{ try{ AN&&AN.chars&&AN.chars(t); }catch(e){} },1250); }catch(e){}
  const W=innerWidth, H=innerHeight, cf=(x,y,o)=>{ try{ confetti(x,y,{cols:["#FFE7A8","#FFB8E0","#C9B6FF","#FFFFFF","#F9D56E"],...o}); const c=document.getElementById("confetti"); if(c) c.style.zIndex="310"; }catch(e){} }; setTimeout(()=>cf(W/2,H*.42,{n:90}),1150); setTimeout(()=>{ cf(W*.2,H*.3,{}); cf(W*.8,H*.3,{}); },1500);
  try{ navigator.vibrate&&navigator.vibrate([30,60,40]); }catch(e){} }

/* =========================================================
   藝人：FOC 最上面「我的打歌」卡＋戰況頁（取代「榮譽與職務」）
   ========================================================= */
const grpSong=gid=>{ const m=getMShow(), on=m.songs.filter(s=>s.gid===gid).sort((a,b)=>songRel(b)-songRel(a))[0]; if(on) return on; const old=(m.ended||[]).filter(s=>s.gid===gid).sort((a,b)=>songRel(b)-songRel(a))[0]; if(old) return {...old,_done:1};
  const mv=(S.get(K.vods,[])||[]).filter(v=>v.gid===gid&&vodIsMV(v)).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]; if(mv) return {id:"mv_"+mv.id,gid,title:mvTitleOf(mv.title)||"最新歌曲",_done:1};   /* 打歌開始前就出道的：放最新一支 MV 的歌名 */
  return MUS_DEMO().find(s=>s.gid===gid)||null; };
/* 這首歌在每個節目最後一次的名次（拿過一位就寫一位幾次） */
/* 11/12：一首歌在某個節目排第幾＝粉絲看到的排行榜（真的歌＋虛擬對手、結束後用結算當下的分數）。
   FOC 小卡和「本週戰況」都用這一個，不會一個說第 2 名、一個說第 1 名 */
function songRankOf(sid,show,wk){ const ended=showEnded(show,wk), {R,N}=muRankShown(show,wk,ended);
  const all=[...R.map(x=>({sid:x.s.id,t:x.sc.total,x})),...(N||[]).map(n=>({sid:null,t:n.total,name:n.name}))].sort((a,b)=>b.t-a.t), i=all.findIndex(z=>z.sid===sid);
  return {all,i,me:i>=0?all[i].x:null,ended}; }
function artPromoPage(mid){ setTimeout(muRevealAuto,700); const gid=MEMBERS[mid].group, s=grpSong(gid), wk=curWeek(), rk=musDemoOn()||ranked(wk), mcs=mcShows(mid), m=getMShow(), now=new Date(), y=String(now.getFullYear()), mon=`${y}-${pad(now.getMonth()+1)}`;
  const sec=(h,b)=>`<div class="section-h">${h}</div>${b}`;
  let battle="";
  if(s&&rk){ const rows=SHOWS.map(x=>{ const {all,i,me,ended}=songRankOf(s.id,x.id,wk); return {x,R:all,i,me,won:(m.wins[wk]||{})[x.id],ended}; }), any=rows.find(r=>r.me);
    battle=sec("本週戰況",`<section class="card mu4-bt2">${any?`<div class="mu4-sh"><span>專輯<b>${fmt(any.me.sc.album)}</b></span><span>MV 愛心<b>${fmt(any.me.sc.likes)}</b></span><span>播放<b>${fmt(any.me.sc.views)}</b></span></div>`:""}
      ${rows.map(({x,R,i,me,won,ended})=>{ const gap=!me?"":i===0?(R[1]?`領先 ${fmt(me.sc.total-R[1].t)}`:"領先"):`差 ${fmt(R[0].t-me.sc.total)}`;
        return `<div class="mu4-l"><b class="mu4-ln">${x.name}</b>${me?`<span class="mu4-lr ${i===0?"top":""}">${i+1}</span><span class="mu4-ls"><b>${fmt(me.sc.total)} 分</b><small>票 ${fmt(me.sc.votes)}${won&&won!==s.id?"":"・"+gap}</small></span>`:`<span class="mu4-ls"><small>—</small></span>`}${won||(ended&&npcWon(x.id,wk))?`<button class="mu4-rv${won===s.id?" win":""}" data-a="muReveal" data-v="${x.id}" data-w="${wk}">${won===s.id?`${MU_IC.cup}一位`:"已結束"}<i>▶</i></button>`:`<em>${won===s.id?`${MU_IC.cup}一位`:ended?"已結束":muLeft(showEndTs(x.id,wk)-Date.now())}</em>${camOn(mid)?camBtn(s.id,x.id,mid):!ended&&!won&&me&&!s.demo?camBtn(s.id,x.id,mid):""}`}</div>`;   /* 已公布的節目：點右邊就能重看一位發表 */ }).join("")}</section>`); }
  else if(s) battle=sec("本週戰況",`<section class="card"><p class="me-none">宣傳週不排名</p></section>`);
  if(!battle.includes("camGo")&&camOn(mid)) battle+=`<section class="card"><button class="cam-go" style="margin:0" data-a="camGo" data-v="${SHOWS[0].id}" data-s="test" data-m="${mid}" data-t="1">試玩・追鏡頭</button></section>`;   /* 12/9 HUSSEY：沒有打歌中的歌也能試玩（不存分數） */
  let prog="";
  if(s){ const st=songStats(s.id), ks=Object.keys(m.wins).sort(), run3=sh=>{ let n=0; for(let i=ks.length-1;i>=0;i--){ const k=ks[i]; if(!ranked(k)) continue; if((m.wins[k]||{})[sh]===s.id) n++; else break; } return Math.min(3,n); };
    const pakRun=(()=>{ let n=0; for(let i=ks.length-1;i>=0;i--){ const k=ks[i]; if(!ranked(k)) continue; if(SHOWS.some(x=>(m.wins[k]||{})[x.id]===s.id)) n++; else break; } return Math.min(4,n); })(), akN=SHOWS.filter(x=>(m.wins[wk]||{})[x.id]===s.id).length;
    const bar=(l,n,max,on)=>`<div class="mu4-p ${on?"on":""}"><span>${l}</span><i><em style="width:${Math.round(n/max*100)}%"></em></i><b>${n} / ${max}</b></div>`;
    prog=`<section class="card mu4-pg">${bar("五台冠軍",st.shows.size,SHOWS.length,st.five)}${bar("AK（本週）",akN,SHOWS.length,st.aks.length)}${bar("PAK",pakRun,4,!!st.pak)}<div class="mu4-cr">${SHOWS.map(x=>{ const n=run3(x.id); return `<span class="${st.crowns.includes(x.id)?"on":""}"><i>${(MU_SHN[x.id]||[x.name])[1]||x.name}</i><b>${MU_IC.crown}</b><small>三冠王 ${n}/3</small></span>`; }).join("")}</div>@@AW@@</section>`; }
  /* 獎項收藏 */
  const all=[...m.songs,...(m.ended||[])].filter(x=>x.gid===gid), aw=[];
  all.forEach(x=>{ const st=songStats(x.id); st.wins.forEach(w=>aw.push({ic:"cup",t:`${(SHOWS.find(z=>z.id===w.show)||{}).name} 一位`,s:x.title,wk:w.wk})); if(st.five) aw.push({ic:"five",t:"五台冠軍",s:x.title,wk:st.wins[st.wins.length-1]&&st.wins[st.wins.length-1].wk}); st.aks.forEach(k=>aw.push({ic:"ak",t:"ALL-KILL",s:x.title,wk:k})); if(st.pak) aw.push({ic:"pak",t:"PAK",s:x.title,wk:st.pak}); st.crowns.forEach(c=>aw.push({ic:"crown",t:`${(SHOWS.find(z=>z.id===c)||{}).name} 三冠王`,s:x.title,wk:""})); });
  aw.sort((a,b)=>(b.wk||"")<(a.wk||"")?-1:1);
  const locked=[["five","五台冠軍"],["ak","ALL-KILL"],["pak","PAK"]].filter(([k])=>!aw.some(x=>x.ic===k));
  const awH=aw.length?`<div class="mu4-aws"><small>拿過的獎</small>${aw.map(x=>`<span class="mu4-awc">${MU_IC[x.ic]}<b>${esc(x.t)}</b><i>《${esc(x.s)}》</i></span>`).join("")}</div>`:"";
  prog=prog?sec("成績",prog.replace("@@AW@@",awH)):(aw.length?sec("成績",`<section class="card mu4-pg">${awH}</section>`):"");
  const mc=mcs.length?sec("MC",`<section class="card mu4-mc">${mcs.map(x=>`<div class="mu4-mr"><b>${x.name}</b><small>每週${WDAY[x.day]}</small></div>`).join("")}<p class="mu4-mp">每週 +${fmt(mcWeekly(mcs.length))} 積分</p></section>`):"";
  const top=`<div class="mu4-pt">${s?`<b>《${esc(s.title)}》</b>`:""}<small>打歌積分・這個月 ${fmt(groupMusicPts(gid,{year:mon}))}・今年 ${fmt(groupMusicPts(gid,{year:y}))}</small></div>`;
  return `<main class="page foc mu4">${top}${s?"":`<section class="card"><p class="me-none">現在沒有打歌中的歌</p></section>`}${battle}${fairyArtHtml(mid)}${prog}${mc}</main>`; }

/* =========================================================
   管理員：打歌（本週總覽＋改一位、計分方式、MC 表、打歌中的歌）
   ・一位照時間自動結算；管理員只在需要時改
   ・排定回歸搬到「回歸申請」頁
   ========================================================= */
function adminMusicHtml(){
  const ms=getMShow(), wk=ui.muWk||curWeek(), t=weekType(wk), ws=ms.wins[wk]||{}, man=(ms.manual||{})[wk]||{}, mon=monthKey(wkDate(wk).getTime()+3*864e5), mc=ms.mc[mon]||{}, d=wkDate(wk), e=new Date(d), op=ui.muAdmOpen||{}; e.setDate(e.getDate()+6);
  const ov=!ranked(wk)?`<p class="reach" style="margin:4px 2px 10px">宣傳週不排名，不用公布一位。</p>`:SHOWS.map(s=>{ const R=showRank(s.id,wk), w=songOf(ws[s.id]), ended=showEnded(s.id,wk);
      const st=w?(man[s.id]?"已公布（手動）":"已公布（自動）"):ended?"已結束・沒有一位":`進行中・${muLeft(showEndTs(s.id,wk)-Date.now())}`;
      return `<div class="mu5-s"><div class="mu5-sh"><b>${s.name}</b><small>${showEndTxt(s.id)}・${st}</small></div>
        ${w?`<div class="mu5-w">${MU_IC.cup}<b>${esc(songName(w))}</b></div>`:""}
        <div class="mu5-rk">${R.slice(0,5).map((x,i)=>`<div class="mu5-r"><span>${i+1}</span><b>${esc(songName(x.s))}${x.cr?" 👑":""}</b><em>${fmt(x.sc.total)}</em><small>票 ${fmt(x.sc.votes)}・專輯 ${fmt(x.sc.album)}・♡ ${fmt(x.sc.likes)}・▶ ${fmt(x.sc.views)}</small></div>`).join("")||`<p class="me-none">沒有打歌中的歌</p>`}</div>
        <button class="mu5-fix" data-a="muAdmFix" data-v="${s.id}">${op[s.id]?"收起":"改一位"}</button>
        ${op[s.id]?`<div class="chips mu-ch"><button class="chip ${ws[s.id]?"":"on"}" data-a="muWin" data-s="${s.id}" data-v="">未公布</button>${ms.songs.map(sg=>{ const cr=crowned(sg.id,s.id,wk); return `<button class="chip ${ws[s.id]===sg.id?"on":""}" data-a="muWin" data-s="${s.id}" data-v="${sg.id}" ${cr?"disabled":""}>${esc(groupOf(sg.gid)?groupOf(sg.gid).name:"")}${cr?" 👑":""}</button>`; }).join("")}</div>`:""}</div>`; }).join("");
  const rule=`<section class="card studio mu-adm"><div class="foc-cfg-h"><h3>計分方式</h3><span class="badge">固定</span></div><div class="mu5-st">基本分（每個動作）</div><div class="mu5-rule"><span>投票 1 票 <b>${MS_W.vote}</b></span><span>專輯 1 張 <b>${MS_W.album}</b></span><span>MV 愛心 1 顆 <b>${MS_W.like}</b></span><span>MV 播放 1 次 <b>${MS_W.view}</b></span></div>
<p class="mu5-sub">每個節目再照下面的比重加減，所以同一週不同節目可能是不同人拿一位。</p>
<table class="mu5-tb"><thead><tr><th></th><th>音源<small>MV 播放</small></th><th>專輯</th><th>投票</th><th>MV 讚數</th></tr></thead><tbody>${SHOWS.map(x=>{ const P=MS_SP[x.id]||{}; return `<tr><td>${esc(x.name)}</td>${["view","album","vote","like"].map(k=>`<td>${P[k]||0}%</td>`).join("")}</tr>`; }).join("")}</tbody></table>
<ul class="mu5-ul"><li>節目播出時間一到自動結算，總分最高的拿一位。</li><li>同一首歌在同一個節目連拿三次一位（三冠王）後，不再列入那個節目的候選。</li><li>管理員手動改過的一位，自動結算不會再蓋掉。</li></ul></p></section>`;
  const mct=`<section class="card studio mu-adm"><div class="foc-cfg-h"><h3>${mon.replace("-"," 年 ")} 月 MC</h3><span class="badge">每月輪替</span></div><div class="mu5-mc">${SHOWS.map(s=>`<button class="mu5-mcr" data-a="muMcEd" data-s="${s.id}" data-mon="${mon}"><b>${s.name}</b><span>${(mc[s.id]||[]).map(id=>esc(stageNm(id))).join("、")||"還沒排"}</span><i>›</i></button>`).join("")}</div></section>`;
  const songs=`<section class="card studio mu-adm"><div class="foc-cfg-h"><h3>打歌中的歌曲</h3><span class="badge">${ms.songs.length} 首</span></div>
    ${ms.songs.map(sg=>{ const t0=idTs(sg.id,/^s/), n=t0?Math.max(1,Math.floor((Date.now()-t0)/(7*864e5))+1):0, st=songStats(sg.id); return `<div class="mu-rr row"><span><b>${esc(songName(sg))}</b><small>${sg.debut?"出道曲・":""}${sg.rtype?esc(sg.rtype)+"・":""}${n?`第 ${n} 週・`:""}一位 ×${st.wins.length}・${fmt(st.pts)} 積分</small></span><button class="del" data-a="muSongDel" data-v="${sg.id}">結束打歌</button></div>`; }).join("")||`<p class="me-none">沒有打歌中的歌</p>`}
    <button class="btn btn-soft btn-block" style="margin-top:10px" data-a="uniGo" data-v="#/admin?tab=cbreq">回歸申請・排定回歸</button></section>`;
  return `<section class="card studio mu-adm"><div class="foc-cfg-h"><h3>本週總覽</h3><span class="badge">${esc(t)}</span></div>
    <div class="mu-wk"><button data-a="muWk" data-v="-1" aria-label="上一週">‹</button><b>${d.getMonth()+1}/${d.getDate()} – ${e.getMonth()+1}/${e.getDate()}${wk===curWeek()?"（本週）":""}</b><button data-a="muWk" data-v="1" aria-label="下一週" ${wk>=curWeek()?"disabled":""}>›</button></div>${ov}</section>${rule}${mct}${songs}`; }
/* 管理員：排定回歸（從打歌頁搬過來，放在回歸申請頁下面） */
function muMcSheet(sh,mon){ const mc=(getMShow().mc[mon]||{})[sh]||[], arts=Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official), s=SHOWS.find(x=>x.id===sh);
  tieModal(`${s?s.name:""} MC`,`<div class="chips wrap mu5-mcp">${arts.map(id=>`<button class="chip ${mc.includes(id)?"on":""}" data-a="muMcT" data-s="${sh}" data-v="${id}" data-mon="${mon}">${esc(stageNm(id))}</button>`).join("")||`<p class="me-none">還沒有藝人</p>`}</div>`,`<button class="t-mbtn main" data-a="tCloseLayer">好</button>`); }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="muAdmFix"){ e.stopImmediatePropagation(); ui.muAdmOpen={...(ui.muAdmOpen||{}),[t.dataset.v]:!(ui.muAdmOpen||{})[t.dataset.v]}; lsRerender(); return; }
  if(a==="muMcEd"){ e.stopImmediatePropagation(); muMcSheet(t.dataset.s,t.dataset.mon); return; }
  if(a==="muMcT"){ e.stopImmediatePropagation(); const ms=getMShow(), mon=t.dataset.mon, sh=t.dataset.s, id=t.dataset.v; ms.mc[mon]={...(ms.mc[mon]||{})}; const l=ms.mc[mon][sh]||[]; ms.mc[mon][sh]=l.includes(id)?l.filter(x=>x!==id):[...l,id]; S.set(K.mshow,ms); t.classList.toggle("on"); lsRerender(); return; }
},true);
/* 觀看次數：實際播放滿 30 秒才算一次（影片不到 30 秒就看完才算） */
/* 自己的 MV、同團成員的 MV：看了不算觀看數（不然自己就能幫自己刷分）；粉絲重播不設上限 */
function vodSelfView(v){ try{ const g=selfGroup(); return !!(g&&g===v.gid); }catch(e){ return false; } }
function vodViewWatch(vid){ const v=document.getElementById("pvPlayer"); if(!v) return; let acc=0, last=null, done=false;
  const hit=()=>{ if(done) return; done=true; try{ const L=S.get(K.vods,[])||[], x=L.find(y=>y.id===vid); if(x&&vodSelfView(x)) return; if(x){ x.views=(x.views||0)+1; S.set(K.vods,L); } }catch(e){} };
  v.addEventListener("timeupdate",()=>{ const t=v.currentTime; if(last!=null&&t>last&&t-last<1.5&&!v.paused) acc+=t-last; last=t; if(acc>=30) hit(); });
  v.addEventListener("seeking",()=>{ last=null; });
  v.addEventListener("ended",()=>{ if(v.duration&&v.duration<30&&acc>=v.duration*.8) hit(); }); }
