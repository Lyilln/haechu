/* ---------- 節目流程（照 PRODUCE）：主持人宣布任務 → 練習生交舞台 → 粉絲看舞台、投現場票 → 每個任務現場票前三名拿加分票
   導師給等級、寫評語；主持人、導師的名字在後台設定 ---------- */
const SV_MS={
  r1:[{k:"lv",t:"等級評價",d:[0,0],how:"報名選好座位後，在導師面前表演：唱、跳、才藝都可以，30 秒～1 分鐘的影片（或照片＋介紹）。節目開播當天，導師直接公布 A～F 等級。",host:"練習生們好！選好座位，就輪到你們在導師面前表演了。節目開播那天，導師會當場給 A 到 F 的等級。"},
      {k:"th",t:"主題曲",d:[0,8],how:"照等級分班練主題曲，交一段主題曲練習影片。表現最好的人有機會站 C 位。",host:"等級出來了！接下來大家照班級練主題曲，主題曲 C 位就從你們之中選出來。"},
      {k:"gb",t:"組別對決",d:[8,14],team:1,fc:1,how:"App 自動把大家分成 A、B 兩組，兩組翻唱同一首歌對決。每個人交自己的舞台，現場票合起來算整組。",host:"第一輪的最後一關是「組別對決」！兩組唱同一首歌，現場票高的那組拿加分票。"}],
  r2:[{k:"po",t:"Position 評價",d:[0,7],pos:1,how:"每個人交自己的個人舞台，從 Vocal／Dance／Rap 選一個位置（每個位置有人數上限，滿了就選別的）。同一個位置的人互相比，現場票最高的那一位拿這個位置的第 1 名加分票。",host:"第二輪開始！這次是「Position 評價」，Vocal、Dance、Rap，選一個最能讓你發光的位置。同一個位置的人互相較量，各位置第 1 名的人拿加分票。"}],
  final:[{k:"de",t:"出道評價",d:[0,7],song:1,how:"決賽曲由管理員公布。每個人用這首歌交自己的個人舞台，拚盡全力展現自己。現場票投給個人。",host:"終於到決賽了。這是最後一個舞台「出道評價」，國民製作人，請選出你們的出道組。"}]};
const SV_BEN=[50,30,20], SVST="daisuki_sv_stage", SVLV="daisuki_sv_live";
const svMsList0=ph=>{ const L=SV_MS[ph]||[]; if(ph!=="r1") return L; let s=null; try{ s=svSeason(); }catch(e){} return s&&svRgOn(s)?L.map(m=>m.k==="lv"?{...m,how:"報名選好座位後，在導師面前玩一次音遊：跟著歌的節奏點掉下來的音符。只有一次機會。節目開播當天，導師照分數公布 A～F 等級。",host:"練習生們好！選好座位，就輪到你們在導師面前表演了。這一季用音遊，只有一次機會。節目開播那天，導師照分數給 A 到 F 的等級。"}:m):L; };
/* 12/21 第 2 季起：第二輪多一個「學姐合作舞台」（Position 評價 4 天＋合作舞台 3 天）。學姐＝上一季所有練習生（淘汰的也可以），每位學姐最多帶 2 位學妹；現場票前三名照樣拿加分票 */
const svSbOn=s=>!!s&&(s.demo||svRgOn(s));
const SV_SB={k:"sb",t:"學姐合作舞台",d:[4,7],sb:1,how:"找一位第 1 季的學姐一起完成一個舞台（影片或照片＋說明）。交的時候選合作的學姐；每位學姐最多帶 2 位學妹，先交先選。現場票投給這個合作舞台，前三名的學妹拿加分票。",host:"第二輪的特別任務來了！這次請到上一季的學姐們，跟學妹一起站上同一個舞台。"};
const svMsList=ph=>{ const L=svMsList0(ph); if(ph!=="r2") return L; let s=null; try{ s=svSeason(); }catch(e){} return s&&svSbOn(s)?[...L.map(m=>m.k==="po"?{...m,d:[0,4]}:m),SV_SB]:L; };
function svSbList(s){ if(!s) return []; if(s.demo) return ["Haeun","Yuri","Sora","Mina","Jiwoo"].map((n,i)=>({id:"sbd"+i,name:n})); const P=s.prev; if(!P) return [];
  return (S.get(SVE,[])||[]).filter(e=>e&&e.sid===P&&e.name).map(e=>({id:e.id,name:e.name})); }
const svSbCnt=(s,ph,sid,me)=>svStages(ph,"sb").filter(x=>x.sb===sid&&x.tid!==me).length;
const svMsNow=s=>{ const L=svMsList(s.ph); if(!L.length) return null; if(s.demo&&ui.svMk) return L.find(m=>m.k===ui.svMk)||L[0]; const d=(Date.now()-((s.t0s||{})[s.ph]||s.t0||Date.now()))/864e5; return L.find(m=>d<m.d[1])||L[L.length-1]; };
const svHostN=s=>(s&&s.host)||"國民製作人代表";
const svMentors=s=>(s&&s.mentors&&s.mentors.length?s.mentors:[{n:"Vocal 導師",r:"Vocal"},{n:"Dance 導師",r:"Dance"},{n:"Rap 導師",r:"Rap"}]);
/* 12/2 分組任務由 App 自動分兩組：真人、虛擬各自輪流分 A／B（固定，不會每天變） */
function svTeam(s,ph,mk,id){ const m=svMsList(ph).find(x=>x.k===mk); if(!m||!m.team||!s) return ""; const all=svAll(), Q=new Set((S.get(SVE,[])||[]).filter(e=>e&&e.sid===s.id&&e.out).map(e=>e.id)), live=[...new Set([...svAlive(ph),...(ph==="r1"?Q:[])])], isR=x=>Q.has(x)||(all.find(t=>t.id===x)||{}).real;   /* 12/2 修：有人退出不會讓其他人換組 */
  const ord=L=>L.slice().sort((a,b)=>svHash(s.id+ph+mk+a)-svHash(s.id+ph+mk+b)), R0=ord(live.filter(isR)), V0=ord(live.filter(x=>!isR(x)));
  const i=R0.indexOf(id), j=V0.indexOf(id); return i>=0?["A 組","B 組"][i%2]:j>=0?["A 組","B 組"][(j+R0.length)%2]:""; }
const svTeamMates=(s,ph,mk,id)=>{ const t=svTeam(s,ph,mk,id); return t?svAll().filter(x=>x.real&&x.id!==id&&svAlive(ph).has(x.id)&&svTeam(s,ph,mk,x.id)===t):[]; };
/* 12/2 隊伍直拍（概念評價起）：每輪一首主題曲（管理員上傳），隊員各自交卡點直拍；粉絲只看到兩隊對決，點進一隊看每位隊員的直拍，現場票投整隊 */
const svFcAv=t=>t&&t.photo?`<img src="${esc(t.photo)}" alt="">`:`<em class="svfc-ini">${esc(((t&&t.name)||"?")[0])}</em>`;
const svTmId=(s,ph,mk,tm)=>`tm|${s.id}|${ph}|${mk}|${tm}`;
/* 12/2 組名自動取（每一季每一個任務固定一對，管理員可以改） */
const SV_TMP=[["SUNRISE","MOONLIGHT"],["BLAZE","WAVE"],["NOVA","ECLIPSE"],["SPARK","STORM"],["BLOOM","FROST"],["ORBIT","COMET"],["VELVET","NEON"],["DAWN","DUSK"]];
const svTmAuto=(s,ph,mk,tm)=>{ const P=SV_TMP[strHash(String(s&&s.id||"")+ph+mk)%SV_TMP.length]; return tm==="B 組"?P[1]:P[0]; };
const svTmLab=x=>x.sbn?`與學姐 ${x.sbn}`:x.team&&/^[AB] 組$/.test(x.team)?svTmName(svSeason()||{},x.ph,x.mk,x.team):(x.team||x.pos||"");
const svTmName=(s,ph,mk,tm)=>(((s.tn||{})[ph+mk]||{})[tm])||svTmAuto(s,ph,mk,tm);
const svFcW=mk=>mk==="co"?{u:"隊",v:"直拍"}:{u:"組",v:"舞台"};
const svSong=(s,ph,mk)=>(s.song||{})[ph+mk]||null;
/* 後台要設定的是哪一個對決任務：現在進行中的，沒有的話就是這一輪接下來的，再沒有就是第二輪的概念評價 */
/* 12/8 管理員可以先設好之後的對決任務（例如決賽曲），不用等到那一輪 */
function svFcList(s){ const P=["r1","r2","final"], i=Math.max(0,P.indexOf(s.ph)); return P.slice(i).flatMap(ph=>svMsList(ph).filter(m=>m.fc||m.song).map(m=>({ph,m}))); }
function svFcAdm(s){ if(ui.svFcK){ const x=svFcList(s).find(y=>y.ph+y.m.k===ui.svFcK); if(x) return x; } const now=svMsNow(s); if(now&&(now.fc||now.song)) return {ph:s.ph,m:now}; const d=(Date.now()-svPhT0(s))/864e5, nx=svMsList(s.ph).find(m=>(m.fc||m.song)&&m.d[0]>=d); if(nx) return {ph:s.ph,m:nx}; const L=svFcList(s); return L[0]||null; }   /* 12/10 概念評價拿掉了：改成找下一個要設定主題曲的任務（決賽），沒有就不顯示 */
function svTmScore(s,ph,mk){ const T={"A 組":0,"B 組":0}, LV=S.get(SVLV,{})||{}; Object.keys(T).forEach(k=>T[k]=(LV[svTmId(s,ph,mk,k)]||0)+((ui.svDL||{})[svTmId(s,ph,mk,k)]||0)); svStages(ph,mk).forEach(x=>{ if(x.team in T) T[x.team]+=svLive(x); }); return T; }
function svFcVs(s,ph,m,tr){ const T=svTmScore(s,ph,m.k), tot=T["A 組"]+T["B 組"], all=svAll(), alive=svAlive(ph), sg=svSong(s,ph,m.k), my=svMyLv()[s.id+m.k];
  const side=(tm,c)=>{ const mem=all.filter(t=>alive.has(t.id)&&svTeam(s,ph,m.k,t.id)===tm); return `<button class="svfc-t ${c}" data-a="uniGo" data-v="#/fan/core?p=survival&v=tm&t=${encodeURIComponent(tm)}"><small>${c==="a"?"A":"B"} ${svFcW(m.k).u}</small><h4>${esc(svTmName(s,ph,m.k,tm))}</h4><div class="svfc-st">${mem.slice(0,5).map(t=>`<i>${svFcAv(t)}</i>`).join("")}</div><small>${mem.length} 位</small><span class="svfc-pl">▶ 看${svFcW(m.k).v}</span></button>`; };
  const pa=tot?Math.round(T["A 組"]/tot*100):50;
  return `<section class="svfc"><div class="svfc-h"><small>${esc(m.t)}</small>${sg?`<b>${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"主題曲")}〉</b>`:""}</div><div class="svfc-r">${side("A 組","a")}<span class="svfc-x">VS</span>${side("B 組","b")}</div>
    <div class="svfc-bar"><i style="width:${pa}%">${pa}%</i><i style="width:${100-pa}%">${100-pa}%</i></div>${tr?"":`<p class="svfc-tip">${my?"這個任務的現場票投了 ✓":`點進一${svFcW(m.k).u}看${svFcW(m.k).v}，現場票投給整${svFcW(m.k).u}`}</p>`}</section>`; }
function svTmHtml(s){ const tm=new URLSearchParams(location.hash.split("?")[1]||"").get("t")||"A 組", m=svMsNow(s); if(!m||!m.fc) return `<p class="sv2-note">現在沒有隊伍對決</p>`;
  const ph=s.ph, all=svAll(), alive=svAlive(ph), mem=all.filter(t=>alive.has(t.id)&&svTeam(s,ph,m.k,t.id)===tm), St=svStages(ph,m.k), T=svTmScore(s,ph,m.k), ot=tm==="A 組"?"B 組":"A 組", tot=T[tm]+T[ot], tr=svTrainee(s), my=svMyLv()[s.id+m.k], sg=svSong(s,ph,m.k);
  return `<section class="svfc-p"><span class="svfc-lab">${esc(m.t)}・${tm==="A 組"?"A":"B"} ${svFcW(m.k).u}</span><h3>${esc(svTmName(s,ph,m.k,tm))}</h3><p>${sg?`${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"主題曲")}〉・`:""}${mem.length} 位練習生的${svFcW(m.k).v}</p><span class="svfc-vs">VS ${esc(svTmName(s,ph,m.k,ot))}　<b>${tot?Math.round(T[tm]/tot*100):50}%</b> : ${tot?Math.round(T[ot]/tot*100):50}%</span>
    <div class="svfc-g">${mem.map(t=>{ const x=St.find(y=>y.tid===t.id); return x?`<button data-a="svStage" data-v="${x.id}">${x.url?svCov(x,t):svFcAv(t)}<small>${svFcW(m.k).v}</small><b>${esc(t.name||"")}</b>${x.url&&x.kind==="v"?"<i>▶</i>":""}</button>`:`<div class="no">${svFcAv(t)}<b>${esc(t.name||"")}</b><em>還沒交</em></div>`; }).join("")}</div>
    ${tr?`<p class="sv2-note">練習生不能投現場票</p>`:my?`<p class="sv2-note">這個任務的現場票投了 ✓</p>`:`<button class="sv2-cta" data-a="svTmVote" data-v="${esc(tm)}">投 ${esc(svTmName(s,ph,m.k,tm))}</button>`}</section>`; }
function svStages(ph,mk){ const s=svSeason(); if(!s) return []; if(s.demo){ if(!mk) return svMsList(ph).reduce((o,m)=>o.concat(svStages(ph,m.k)),[]); const E=svEntries(); const D=(ui.svDemoSt||{})[mk]; return E.slice(0,8).map((e,i)=>({id:"ds"+mk+i,sid:"demo",ph,mk,tid:e.id,email:e.email,cap:"示範舞台",team:["A 組","B 組"][i%2],pos:SV_SK[i%3],live:40-i*4,...(i===0&&D?D:{})})).filter(x=>(svAlive(ph)).has(x.tid)&&!(ui.svDemoT&&x.tid===E[0].id&&!D&&mk===(svMsNow(s)||{}).k)); }   /* 示範練習生（第一位）這個任務一開始還沒交，可以自己試交 */
  const real=(S.get(SVST,[])||[]).filter(x=>x.sid===s.id&&x.ph===ph&&(!mk||x.mk===mk)&&!x.del).map(x=>{ const tm=svTeam(s,ph,x.mk,x.tid); return tm?{...x,team:tm}:x; });
  return real.concat(svVStages(s,ph,mk)); }
/* 11/24 虛擬練習生也有舞台（放公式照），任務開始就有；不搶現場票前三名的加分 */
function svLvOpen(s,mk){ return {ok:true,n:0,N:0};   /* 11/24 「真人過半才開放」取消，改回原本隨時可以投 */
  if(!s||s.demo) return {ok:true,n:0,N:0}; const A=svAlive(s.ph), R=svAll().filter(t=>t.real&&A.has(t.id)), sub=new Set(svStages(s.ph,mk).filter(x=>!x.v).map(x=>x.tid)), n=R.filter(t=>sub.has(t.id)).length; return {ok:n*2>R.length,n,N:R.length}; }
/* 12/8 Position 評價：真人先選；截止或真人全部交完後，虛擬練習生才照剩下的空位補進去（先補人少的位置） */
function svVPos(s,ph,m,P0,alive,V){ const all=svAll(), R=(S.get(SVST,[])||[]).filter(x=>x.sid===s.id&&x.ph===ph&&x.mk===m.k&&!x.del), realLive=[...alive].filter(id=>(all.find(t=>t.id===id)||{}).real);
  const done=Date.now()>=P0+m.d[1]*864e5||realLive.every(id=>R.some(x=>x.tid===id)); if(!done) return {};
  const cap=Math.max(1,Math.ceil(alive.size/3)), n={Vocal:0,Dance:0,Rap:0}; R.forEach(x=>{ if(n[x.pos]!=null) n[x.pos]++; }); const out={};
  V.slice().sort((a,b)=>svHash(s.id+ph+m.k+a.id)-svHash(s.id+ph+m.k+b.id)).forEach(t=>{ const k=["Vocal","Dance","Rap"].filter(k=>n[k]<cap).sort((a,b)=>n[a]-n[b])[0]||["Vocal","Dance","Rap"].sort((a,b)=>n[a]-n[b])[0]; n[k]++; out[t.id]=k; }); return out; }
function svVStages(s,ph,mk){ try{ if(!s||s.demo||s.ph==="recruit"||ph==="recruit") return []; const P0=(s.t0s||{})[ph]; if(!P0) return []; const now=Date.now(), key=[s.id,ph,mk||"",Math.floor(now/6e4)].join("|"); if(svVStages.c&&svVStages.c.k===key) return svVStages.c.v;
  const alive=svAlive(ph), V=svAll().filter(t=>!t.real&&alive.has(t.id)), out=[];
  svMsList(ph).filter(m=>(!mk||m.k===mk)&&m.k!=="lv"&&P0+m.d[0]*864e5<=now).forEach(m=>{ const VP=m.pos?svVPos(s,ph,m,P0,alive,V):{}; V.forEach(t=>{ const h=svHash(s.id+ph+m.k+t.id); out.push({id:"vs_"+ph+m.k+"_"+t.id,sid:s.id,ph,mk:m.k,tid:t.id,v:1,url:t.photo||"",kind:"i",ts:P0+m.d[0]*864e5+(h%600)*6e4,team:m.team?svTeam(s,ph,m.k,t.id):"",pos:m.pos?(VP[t.id]||""):"",...(m.sb?(()=>{ const SB=svSbList(s); return {sbn:SB.length?SB[h%SB.length].name:"第 1 季學姐"}; })():{})}); }); });
  svVStages.c={k:key,v:out}; return out; }catch(e){ return []; } }
const svLive=x=>(x.live||0)+(((S.get(SVLV,{})||{})[x.id])||0)+((ui.svDL||{})[x.id]||0);
const svMyLv=()=>{ const s=svSeason(); try{ if(s&&!s.demo) svTmRstMe(); }catch(e){} return s&&s.demo?(ui.svDLm||{}):(S.get(acK("daisuki_sv_lv"),{})||{}); };
/* 現場票前三名的加分票（這一輪每個任務各算一次） */
/* 11/25 舞台加分：現場票前三名拿「真人平均票數」的 30%／20%／10%（票少加少、票多加多）；等這個任務的現場票截止才加進排名 */
const SV_BENR=[.45,.3,.15];   /* 12/8 加分加大：差距小的名次在發表時才可能被翻過去 */
function svBenefit(ph,avg){ const out={}, s=svSeason(), t0=s&&((s.t0s||{})[ph]||s.t0)||0, amt=i=>s&&s.demo?SV_BEN[i]:Math.max(1,Math.round((avg||0)*SV_BENR[i])); svMsList(ph).forEach(m=>{ if(s&&!s.demo&&Date.now()<t0+m.d[1]*864e5) return; const L=svStages(ph,m.k).filter(x=>!x.v);
  if(m.team){ const T={}; L.forEach(x=>{ const k=String(x.team||"").trim().toLowerCase()||x.id; (T[k]=T[k]||{v:0,m:[]}).v+=svLive(x); T[k].m.push(x.tid); }); if(m.fc&&s&&!s.demo){ const LV=S.get(SVLV,{})||{}; ["A 組","B 組"].forEach(tm=>{ const k=tm.toLowerCase(); if(T[k]) T[k].v+=LV[svTmId(s,ph,m.k,tm)]||0; }); } const R=Object.values(T).filter(t=>t.v>0).sort((a,b)=>b.v-a.v);   /* 分組任務：整組一起加；只有兩組時只有贏的那組加 */
    R.slice(0,R.length<=2?1:3).forEach((t,i)=>{ if(i&&t.v===R[i-1].v) return; t.m.forEach(id=>{ out[id]=(out[id]||0)+amt(i); }); }); return; }
  if(m.pos){ ["Vocal","Dance","Rap"].forEach(k=>{ const top=L.filter(x=>x.pos===k).sort((a,b)=>svLive(b)-svLive(a))[0]; if(top&&svLive(top)>0) out[top.tid]=(out[top.tid]||0)+amt(0); }); return; }   /* 12/8 照真的 PRODUCE：Position 評價是 Vocal／Dance／Rap 各自的第 1 名拿加分 */
  L.slice().sort((a,b)=>svLive(b)-svLive(a)).slice(0,3).forEach((x,i)=>{ if(svLive(x)>0) out[x.tid]=(out[x.tid]||0)+amt(i); }); }); return out; }
const SV_MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const svHost=(s,txt)=>`<section class="sv3-host"><span class="sv3-hav">${SV_MIC}</span><div><small>${esc(svHostN(s))}</small><p>${txt}</p></div></section>`;
function svHostTxt(s){ if(s.ph==="recruit") return "國民製作人們好！新一季的練習生正在報名中，招募結束後，就請大家幫喜歡的練習生投下寶貴的一票。";
  if(s.ph==="prep") return "恭喜出道組！謝謝國民製作人一路陪伴，出道那天，我們舞台上見！";
  if(s.ph==="done") return "謝謝國民製作人一路陪伴，限定團體活動中，請繼續支持她們！".replace(/她/g,s.g==="b"?"他":"她"); const m=svMsNow(s); return m?m.host+"舞台上傳後，國民製作人記得來看、投現場票！":""; }
/* 舞台：粉絲看、投現場票（每個任務一人一票） */
function svStageHtml(s){ const dN=(Date.now()-svPhT0(s))/864e5, L=svMsList(s.ph).filter(x=>s.demo||x.d[0]<=dN); if(!L.length) return "";   /* 12/9 還沒開始的任務不列出來（練習生會以為要一次交兩個） */ const now=svMsNow(s), mk=ui.svMk&&L.some(m=>m.k===ui.svMk)?ui.svMk:now.k, m=L.find(x=>x.k===mk), all=svAll(), lv=svMyLv()[s.id+mk], St=svStages(s.ph,mk).slice().sort((a,b)=>svLive(b)-svLive(a)||svHash(a.id)-svHash(b.id));
  const tr=svTrainee(s), mine=tr&&mk===now.k?svStages(s.ph,mk).find(x=>x.tid===tr.id):null;
  const myCard=tr&&mk===now.k?`<section class="sv5-mys">${mine?`<button class="sv5-myt" data-a="svStage" data-v="${mine.id}">${mine.url?(mine.kind==="v"?`<video src="${esc(mine.url)}#t=0.1" muted playsinline preload="metadata"></video>`:`<img src="${esc(mine.url)}" alt="">`):svPh(tr)}</button><div><small>我的舞台</small><b>「${esc(m.t)}」已經交了 ✓</b><button class="gh" data-a="svUp">換掉重交</button></div>`:`<div><small>我的舞台</small><b>還沒交「${esc(m.t)}」</b><p>${esc(m.how)}</p><button data-a="svUp">交舞台</button></div>`}</section>`:"";
  return myCard+`<div class="sv3-mt">${L.map(x=>`<button class="${x.k===mk?"on":""}" data-a="svMk" data-v="${x.k}">${x.t}${x.k===now.k?"<i>進行中</i>":""}</button>`).join("")}</div>
    <p class="sv4-stx">${tr?`這是大家交的「${esc(m.t)}」舞台。練習生不能投現場票。`:`練習生交的「${esc(m.t)}」舞台。點進去看，這個任務你可以投 <b>1 張現場票</b>${lv?"（已經投了）":""}。前三名拿加分票。`}</p>
    ${m.fc?svFcVs(s,s.ph,m,tr):St.length?`<div class="sv3-sg">${St.map((x,i)=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<button class="sv3-st ${lv===x.id?"me":""}" data-a="svStage" data-v="${x.id}"><span class="sv3-sp">${svCov(x,t)}${x.url&&x.kind==="v"?`<i class="sv3-play"></i>`:""}${i<3&&svLive(x)?`<em>${i+1}</em>`:""}</span><b>${esc(t.name||"")}</b><small>${esc(svTmLab(x))}${x.team||x.pos?"・":""}♥ ${fmt(svLive(x))}</small></button>`; }).join("")}</div>`:`<p class="sv2-note">${esc(m.t)}的舞台還沒上傳</p>`}`; }
/* 練習生：我的任務 */
/* 參賽者本人：示範裡切到「練習生畫面」才算 */
const svTrainee=s=>{ if(!s.demo&&ui.svRehFan&&svRehOn()) return null; const me=s.demo?(ui.svDemoT?svEntries()[0]:null):svMyEntry(); return me&&svVoting()&&svAlive().has(me.id)?me:null; };
function svStageView(id){ const s=svSeason(), x=svStages(s.ph).find(y=>y.id===id)||["r1","r2","final"].map(p=>svStages(p).find(y=>y.id===id)).find(Boolean); if(!x) return; const t=svById(x.tid)||{}, m=svMsList(s.ph).find(y=>y.k===x.mk)||{}, lv=svMyLv()[s.id+x.mk];
  tieModal(`${esc(t.name||"")}・${esc(m.t||"")}`,`${x.url?`<div class="sv3-fr">${x.kind==="v"?`<video class="sv3-vid" style="${svFp(x)}" src="${esc(x.url)}" controls playsinline></video>`:`<img class="sv3-vid" style="${svFp(x)}" src="${esc(x.url)}" alt="">`}</div>`:x.mk==="po"&&(x.kind==="pos"||x.v&&poOn(s))?`<div class="sv3-vid sv5-nov sbv">${poCov(x,t)}</div>`:x.mk==="sb"?`<div class="sv3-vid sv5-nov sbv">${sbCov(x,t)}<button class="sv2-cta" data-a="sbRp" data-v="${esc(x.id)}">看兩人舞步回放</button></div>`:x.kind==="rg"?`<div class="sv3-vid sv5-nov">音遊・等級評價<br><b style="font-size:26px">${String(x.score||0).replace(/\B(?=(\d{3})+$)/g,",")}</b><br><small>PERFECT ${(x.cnt||{}).PERFECT||0}・最高連擊 ${x.mc||0}</small></div>`:`<div class="sv3-vid sv5-nov">${s.demo?"示範舞台沒有影片<br><small>真的練習生交的影片、照片會在這裡播放</small>":"這個舞台沒有影片"}</div>`}${x.team||x.pos?`<p class="sv3-tag">${esc(svTmLab(x))}</p>`:""}${x.cap?`<p class="fy-info">${esc(x.cap)}</p>`:""}
    ${(x.cm||[]).map(c=>`<div class="sv3-cm"><b>${esc(c.n)}</b><span>${esc(c.t)}</span></div>`).join("")}<p class="sv3-lv">♥ 現場票 ${fmt(svLive(x))}</p>`,
    `${isAdminAcct()&&!s.demo?`<button class="t-mbtn" data-a="svCm" data-v="${x.id}">導師評語</button>`:""}<button class="t-mbtn" data-a="tCloseLayer">關閉</button>${svVoting()&&!svTrainee(s)&&x.ph===s.ph&&x.mk===((svMsNow(s)||{}).k)&&!svLvOpen(s,x.mk).ok?`<p class="fy-info">超過一半的練習生交了舞台，才開放現場票（現在 ${svLvOpen(s,x.mk).n}／${svLvOpen(s,x.mk).N}）</p>`:""}${svVoting()&&!svTrainee(s)&&!m.fc&&x.ph===s.ph&&x.mk===((svMsNow(s)||{}).k)&&svLvOpen(s,x.mk).ok?`<button class="t-mbtn main" data-a="svLv" data-v="${x.id}" ${lv?"disabled":""}>${lv===x.id?"已投這個舞台":lv?"這個任務投過了":"投現場票"}</button>`:""}`,"sv3-tm"); }
/* 11/24 招募期交的是「等級評價」舞台（算在第一輪） */
const svUpMs=s=>s.ph==="recruit"?{ph:"r1",m:SV_MS.r1[0]}:{ph:s.ph,m:svMsNow(s)};
/* 11/24 舞台上傳：影片原檔直接傳（超過 45MB 分段傳，沒有上限），有進度 %；登入過期會自動換 token 再傳 */
/* 傳完確認雲端真的有這個檔（大小對得上），不對就當失敗重傳 */
/* 11/24 舞台畫面一律 3:4：照片上傳時就裁成 3:4；影片不重新轉檔，記下練習生挑的取景（位置＋放大），播的時候照這個裁 */
/* 11/24 舞台影片播不出來（直接串流失敗）→ 自動改成整支下載到手機再播（SNS 一直都是這樣播的） */
const SV_VB={};
/* 有些剪輯 App 會把影片標成 iPhone 不支援的「等級」（例如 6.0）：先看開頭，標錯的話整支下載後把標籤改成 5.1 再播 */
/* 11/25 影片「標籤」自動修：剪輯 App 常把影片標成 iPhone 不收的樣子（H.264 等級太高、HEVC 標成 hev1），先讀開頭／結尾看一下，需要的話整支下載、改好標籤再播；能修的都修，修不了的照原本的方式播 */
const svVFind=(t,w,a,b)=>{ const c=[w.charCodeAt(0),w.charCodeAt(1),w.charCodeAt(2),w.charCodeAt(3)]; for(let i=a||0,n=Math.min(t.length-4,b==null?t.length:b);i<n;i++) if(t[i]===c[0]&&t[i+1]===c[1]&&t[i+2]===c[2]&&t[i+3]===c[3]) return i; return -1; };
const svVBad=t=>{ for(let i=0;(i=svVFind(t,"avcC",i))>=0;i+=4) if(t[i+4]===1&&t[i+7]>52) return true; for(let i=0;(i=svVFind(t,"stsd",i))>=0;i+=4){ if(svVFind(t,"hev1",i,i+40)>=0) return true; } return false; };
const svVPatch=t=>{ for(let i=0;(i=svVFind(t,"avcC",i))>=0;i+=4){ if(t[i+4]!==1||t[i+7]<=52) continue; t[i+7]=51; if((t[i+9]&31)>=1&&(t[i+12]&31)===7&&t[i+13]===t[i+5]) t[i+15]=51; } for(let i=0;(i=svVFind(t,"stsd",i))>=0;i+=4){ const h=svVFind(t,"hev1",i,i+40); if(h>=0){ t[h+2]=118; t[h+3]=99; } } return t; };   /* hev1→hvc1 */
const svVLv=async u=>{ try{ const g=async(a,b)=>new Uint8Array(await (await fetch(u,{headers:{Range:`bytes=${a}-${b}`}})).arrayBuffer()); const h=await g(0,524287); if(svVFind(h,"stsd")>=0) return svVBad(h); const n=+((await fetch(u,{method:"HEAD"})).headers.get("Content-Length"))||0; return n>524288?svVBad(await g(Math.max(0,n-8388608),n-1)):false; }catch(e){ return false; } };
const svVFull=u=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(a=>a?URL.createObjectURL(new Blob([svVPatch(new Uint8Array(a))],{type:/\.mov$/i.test(u)?"video/quicktime":"video/mp4"})):null).catch(()=>null);
const svVBlob=(u,force)=>{ u=String(u||"").split("#")[0]; if(!u) return Promise.resolve(null); const k=force?u+"|f":u; if(!SV_VB[k]) SV_VB[k]=force?svVFull(u):svVLv(u).then(bad=>bad?svVFull(u):fetch(u,{method:"HEAD"}).then(h=>(+h.headers.get("Content-Length")||0)>8*1048576?u:null).catch(()=>null).then(d=>d||svVFull(u))); SV_VB[k].then(r=>{ if(r&&r!==u) vurlUse("v",k,r); },()=>{}); return SV_VB[k]; };
document.addEventListener("error",async e=>{ const v=e.target; if(!(v instanceof HTMLVideoElement)) return; const src=v.currentSrc||v.getAttribute("src")||""; if(!/\/media\/svs_|^blob:/.test(src)) return; if(v.dataset.svb){ return; } if(!/\/media\/svs_/.test(src)) return; v.dataset.svb="1";
  const u=src.split("#")[0], frag=src.includes("#")?"#"+src.split("#")[1]:"";
  try{ let ob=await svVBlob(u); if(ob===u) ob=await svVBlob(u,1); if(ob&&ob!==u&&v.isConnected){ v.dataset.su=u; v.src=ob+frag; v.load(); } else if(v.isConnected){ const w=v.parentElement; if(w&&!w.querySelector(".svv-err")){ const p=document.createElement("p"); p.className="svv-err"; p.textContent="影片讀不到，請練習生重新上傳"; w.appendChild(p); } } }catch(er){} },true);
/* 12/5 選秀的舞台影片（節目上集回顧、投票、交舞台預覽）：iPhone 拍的 HEVC／高 level 影片在 iPhone 上常常不報錯、只是播不出來，
   所以不等 error：影片一出現在畫面上就先檢查開頭，有問題就換成修好的版本（跟 SNS 用同一套） */
const svFp=y=>{ const p=y&&y.fp; return p?`object-fit:cover;object-position:${p.x}% ${p.y}%;transform:scale(${p.z||1});transform-origin:${p.x}% ${p.y}%;`:""; };
/* 12/5 伺服器已經說收到（2xx）就算成功；只有確定檔案大小不對（傳一半）才算失敗。以前查不到（網路慢、還沒同步）也算失敗，會整支重傳三次、最後說上傳失敗 */
async function svMediaOk(u,n){ for(let i=0;i<4;i++){ try{ const r=await fetch(u,{method:"HEAD",cache:"no-store"}); if(r.ok){ const L=+(r.headers.get("Content-Length")||0); if(!L||!n||Math.abs(L-n)<16) return true; return false; } }catch(e){} await new Promise(r=>setTimeout(r,1500)); } return true; }
/* 11/25 影片封面：從影片截一張圖當封面（上傳時、播放時都會截），格子和貼文先秀封面，不用等影片載入 */
const SVPU="hc_vpu";
const svPuL=()=>{ try{ return JSON.parse(localStorage.getItem(SVPU)||"{}")||{}; }catch(e){ return {}; } };
const svPu=u=>{ u=String(u||"").split("#")[0]; if(!u) return ""; const st=(S.get(SVST,[])||[]).find(x=>x.url===u&&x.pu); return st?st.pu:(svPuL()[u]||""); };
function svPuGrab(v){ try{ const w=v.videoWidth, h=v.videoHeight; if(!w||!h) return null; const W=360, H=Math.round(h*W/w), c=document.createElement("canvas"); c.width=W; c.height=H; c.getContext("2d").drawImage(v,0,0,W,H); c.toDataURL("image/jpeg",.1); return c; }catch(e){ return null; } }
function svPuSave(u,c,up){ try{ const L=svPuL(); L[u]=c.toDataURL("image/jpeg",.7); const ks=Object.keys(L); while(ks.length>40) delete L[ks.shift()]; localStorage.setItem(SVPU,JSON.stringify(L)); }catch(e){}
  if(!HB_ON||!(up||isAdminAcct())||(S.get(SVST,[])||[]).some(x=>x.url===u&&x.pu)) return; c.toBlob(async b=>{ try{ const pu=b&&await hbImgUrl("svpu_"+Date.now().toString(36)+".jpg",b); if(!pu) return; if(ui.svU&&ui.svU.url===u) ui.svU.pu=pu; mkEdit(SVST,v=>({v:(Array.isArray(v)?v:[]).map(x=>x.url===u&&!x.pu?{...x,pu}:x)})).catch(()=>{}); }catch(e){} },"image/jpeg",.75); }
function svPuFromBlob(u,b){ try{ const v=document.createElement("video"); v.muted=true; v.playsInline=true; v.preload="auto"; v.src=URL.createObjectURL(b); v.onloadedmetadata=()=>{ try{ v.currentTime=Math.min(Math.max(.8,v.duration*.4),v.duration-.2); }catch(e){} }; v.onseeked=()=>{ const c=svPuGrab(v); if(c) svPuSave(u,c,1); URL.revokeObjectURL(v.src); }; v.load(); }catch(e){} }
document.addEventListener("timeupdate",e=>{ const v=e.target; if(!v||v.tagName!=="VIDEO"||v.dataset.pug||v.currentTime<1||!/^blob:/.test(v.currentSrc||v.src)) return; const u=String(v.dataset.vurl||v.dataset.su||String(v.dataset.vmid||"").replace(/^U\|/,"")).split("#")[0]; if(!/\/media\/svs_/.test(u)) return; v.dataset.pug=1; if(svPuL()[u]&&!isAdminAcct()) return; const c=svPuGrab(v); if(c) svPuSave(u,c); },true);
/* 12/5 看檔案內容判斷是影片還是照片（不靠檔名、不靠手機給的類型；安卓／LINE 常常兩個都沒有） */
async function svSniff(f){ try{ const b=new Uint8Array(await f.slice(0,16).arrayBuffer()), t=String.fromCharCode(...b.slice(4,12));
  if(b[0]===0xFF&&b[1]===0xD8) return "i"; if(b[0]===0x89&&b[1]===0x50) return "i"; if(b[0]===0x47&&b[1]===0x49) return "i"; if(t.startsWith("WEBP")||String.fromCharCode(...b.slice(8,12))==="WEBP") return "i";
  if(b[0]===0x1A&&b[1]===0x45&&b[2]===0xDF&&b[3]===0xA3) return "v";
  if(t.startsWith("ftyp")){ const br=t.slice(4); return /^(heic|heix|hevc|heim|heis|mif1|msf1|avif)/.test(br)?"i":"v"; }
  if(String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,11))==="AVI") return "v"; }catch(e){} return ""; }
async function svSniffWebm(f){ try{ const b=new Uint8Array(await f.slice(0,4).arrayBuffer()); return b[0]===0x1A&&b[1]===0x45; }catch(e){ return false; } }
async function svMediaUp(id,blob,on){ svMediaUp.err=""; if(!HB_ON) return URL.createObjectURL(blob);
  const ct=blob.type||(/\.mov$/.test(id)?"video/quicktime":/\.mp4$/.test(id)?"video/mp4":/\.webm$/.test(id)?"video/webm":"image/jpeg"), pub=MEDIA_URL+"/media/"+encodeURIComponent(id);
  if(MEDIA_URL&&blob.size>45*1024*1024){ hbUploadBig.on=p=>on&&on(p); try{ const ok=await hbUploadBig(id,blob.type?blob:new Blob([blob],{type:ct})); if(!ok){ svMediaUp.err=hbUploadBig.err||"分段上傳失敗"; return null; } if(!(await svMediaOk(pub,blob.size))){ svMediaUp.err="傳完了但伺服器查不到檔案"; return null; } if(on) on(100); return pub; } finally{ hbUploadBig.on=null; } }
  /* 12/5 LINE 內建瀏覽器（安卓）：XHR 上傳有時候整個卡住、進度一直 0%。
     ① 照片（小檔）直接用 fetch 傳，不靠進度；② 影片用 XHR，但 40 秒都沒有進度就中斷重來；③ 第二次起改用 fetch 傳 */
  const fput=()=>{ const ac=typeof AbortController==="function"?new AbortController():null, tm=setTimeout(()=>{ try{ ac&&ac.abort(); }catch(e){} },Math.max(120e3,blob.size/100)); return fetch(pub,{method:"PUT",headers:{Authorization:"Bearer "+HB.tok,"Content-Type":ct},body:blob,...(ac?{signal:ac.signal}:{})}).then(r=>r.status).catch(()=>0).finally(()=>clearTimeout(tm)); };
  if(MEDIA_URL){ for(let i=0;i<3;i++){ let st=(blob.size<6*1048576||i>0)?(on&&on(i>0?1:0),await fput()):await new Promise(res=>{ try{ const x=new XMLHttpRequest(); let lp=Date.now(), pc=0, dog=setInterval(()=>{ if(pc<99&&Date.now()-lp>40e3){ clearInterval(dog); try{ x.abort(); }catch(e){} res(0); } },5e3); const fin=v=>{ clearInterval(dog); res(v); };
        x.open("PUT",pub); x.setRequestHeader("Authorization","Bearer "+HB.tok); x.setRequestHeader("Content-Type",ct);
        x.upload.onprogress=e=>{ lp=Date.now(); if(e.lengthComputable){ pc=Math.round(e.loaded/e.total*100); on&&on(Math.min(99,pc)); } }; x.onload=()=>fin(x.status); x.onerror=()=>fin(0); x.ontimeout=()=>fin(0); x.onabort=()=>fin(0); x.timeout=10*60e3; x.send(blob); }catch(e){ res(0); } });
      svMediaUp.err=st?`伺服器回 ${st}`:"網路斷了／逾時";
      if(st>=200&&st<300||st===409){ if(await svMediaOk(pub,blob.size)){ on&&on(100); return pub; } svMediaUp.err="傳完了但伺服器查不到檔案"; st=0; } if(st===401){ try{ await hbRefresh(); }catch(e){} } else await new Promise(r=>setTimeout(r,1500*(i+1))); } }
  if(MEDIA_URL&&/\.(mp4|mov|webm)$/.test(id)) return null;   /* 12/9 修：影片三次都傳不上去就直接說失敗（以前會再丟給沒有時間限制的備用上傳，卡在「上傳中」一直轉） */
  return await hbImgUrl(id,blob); }
/* 12/8 Position 評價的名額：每個位置最多「這輪練習生人數 ÷ 3」（無條件進位）；只算真人交的舞台，不算自己 */
function svPosInfo(s,ph,mk,myId){ const live=[...svAlive(ph)], cap=Math.max(1,Math.ceil(live.length/3)), n={Vocal:0,Dance:0,Rap:0};
  svStages(ph,mk).filter(x=>!x.v&&x.pos&&x.tid!==myId).forEach(x=>{ if(n[x.pos]!=null) n[x.pos]++; }); return {cap,n,all:live.length}; }
function svUpForm(){ if(ui.svU&&ui.svU.kind==="v"&&!ui.svU.fp) ui.svU.fp={x:50,y:50,z:1}; const s=svSeason(), {ph:uph,m}=svUpMs(s), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(), my=svStages(uph,m.k).find(x=>x.tid===me.id)||{}, f=ui.svU||(ui.svU={url:my.url||"",kind:my.kind||"",fp:my.fp||(my.kind==="v"?{x:50,y:50,z:1}:null),cap:my.cap||"",team:my.team||"",pos:my.pos||"",iv:my.iv||"",sb:my.sb||""});
  setLayer(`<div class="tiei svf sv2 ${svTheme()}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>交舞台・${esc(m.t)}</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="sv3-how">${esc(m.how)}</p>
    <button class="sv3-upm ${f.url&&!f.busy&&f.kind==="v"?"hid":""}" data-a="svUpPick">${f.busy?`<b>${f.busy}</b><span class="sv3-upx" data-a="svUpCancel">取消上傳</span>`:f.url?(f.kind==="v"?"":`<img src="${esc(f.pv||f.url)}" alt="">`):`<b>＋ 影片或照片（3:4）</b>`}</button>${f.url&&!f.busy&&f.kind==="v"?`<div class="svfr" id="svFr"><video style="${svFp(f)}" src="${esc(f.pv||f.url)}#t=0.5" muted playsinline webkit-playsinline loop autoplay preload="auto"></video><i class="svfr-g"></i></div><p class="svfr-h">用手指拖曳挑要的畫面（3:4），下面可以放大</p><input type="range" id="svFz" class="svfr-z" min="1" max="2.5" step="0.05" value="${(f.fp&&f.fp.z)||1}"><button class="sv5-sub" data-a="svUpPick">換一支影片</button>`:""}
    ${m.team?(()=>{ const tm=svTeam(s,uph,m.k,me.id), mt=svAll().filter(x=>x.id!==me.id&&svAlive(uph).has(x.id)&&svTeam(s,uph,m.k,x.id)===tm), u=m.fc?svFcW(m.k).u:"組"; return `<label class="svf-l">你的${u}</label><p class="svf-team"><b>${esc(tm?(m.fc?svTmName(s,uph,m.k,tm):tm):"—")}${m.fc&&tm?" "+u:""}</b>${mt.length?`同${u}有：${mt.map(x=>esc(x.name)).join("、")}`:""}</p>`; })():""}
    ${m.pos?(()=>{ const P=svPosInfo(s,uph,m.k,me.id); return `<label class="svf-l">位置</label><div class="chips wrap co-chips svf-pos">${["Vocal","Dance","Rap"].map(k=>{ const full=P.n[k]>=P.cap&&f.pos!==k; return `<button class="chip ${f.pos===k?"on":""} ${full?"full":""}" data-a="svUpPos" data-v="${k}" ${full?"disabled":""}>${k}<small>${full?"已滿":`${P.n[k]+(f.pos===k?1:0)}／${P.cap}`}</small></button>`; }).join("")}</div><p class="svf-pt">每個位置最多 <b>${P.cap}</b> 人（這輪 ${P.all} 位練習生平均分成三組）。先交先選，滿了就只能選別的位置。交出去之後還能改位置，但要那個位置還有空。</p>`; })():""}
    ${m.sb?(()=>{ const SB=svSbList(s); return `<label class="svf-l">合作的學姐</label>${SB.length?`<div class="chips wrap co-chips svf-pos">${SB.map(x=>{ const n=svSbCnt(s,uph,x.id,me.id), full=n>=2&&f.sb!==x.id; return `<button class="chip ${f.sb===x.id?"on":""} ${full?"full":""}" data-a="svUpSb" data-v="${esc(x.id)}" ${full?"disabled":""}>${esc(x.name)}<small>${full?"已滿":`${n+(f.sb===x.id?1:0)}／2`}</small></button>`; }).join("")}</div><p class="svf-pt">先在社群跟學姐約好，再在這裡選她。每位學姐最多帶 2 位學妹，先交先選。</p>`:`<p class="svf-pt">上一季沒有練習生資料，請找管理員。</p>`}`; })():""}
    <label class="svf-l">舞台說明</label><textarea id="svUc" class="svf-in" rows="3" maxlength="200" placeholder="唱了什麼歌、想讓大家看到什麼">${esc(f.cap||"")}</textarea><label class="svf-l">後採訪 <em>選填・節目裡會放這段，像在後台受訪</em></label><textarea id="svUi" class="svf-in" rows="2" maxlength="80" placeholder="例：上台前手一直在抖">${esc(f.iv||"")}</textarea>
    <button class="sv2-cta" data-a="svUpOk">${my.id?"換掉舞台":"送出舞台"}</button>${my.id?`<button class="sv5-sub" data-a="svUpDel">刪除這個舞台（誤上傳的話）</button>`:""}</div></div>`); }
const svUKeep=()=>{ const f=ui.svU; if(!f) return; const g=id=>(document.getElementById(id)||{}).value; if(g("svUt")!=null) f.team=g("svUt").trim(); if(g("svUc")!=null) f.cap=g("svUc").trim(); if(g("svUi")!=null) f.iv=g("svUi").trim(); };
