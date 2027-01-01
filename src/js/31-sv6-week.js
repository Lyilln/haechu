/* ===== 11/23 投票期的頁面：像追一集節目，上面四個分頁（本週／舞台／排名／練習生），PICK 固定在最下面 ===== */
const SV_TABS=[["wk","本週"],["rk","排名"]];   /* 11/24 舞台、練習生分頁拿掉：舞台在節目裡看，PICK 從「今天要做的事」進去 */
function svTabsHtml(s,v){ const tr=svTrainee(s);
  const nav=`<nav class="sv6-tabs">${SV_TABS.map(([k,n])=>`<button class="${k===v?"on":""}" data-a="uniGo" data-v="#/fan/core?p=survival${k==="wk"?"":"&v="+k}">${n}</button>`).join("")}</nav>`;
  const rk=svRank(), all=svAll(), my=svMine(), T=id=>all.find(x=>x.id===id)||{id}, fin=s.ph==="final", hid=svHid(s);
  const body=v==="st"?svStageHtml(s):v==="rk"?(hid?svHidPyr(s,my,tr):svPyr5(fin?"出道組在誰手上？":"現在的排名",rk.slice(0,fin?svDeb():6),(id,i)=>svTile(T(id),`${i+1}位`,null,!tr&&my[id]||tr&&tr.id===id)))+svRkList(s,false):v==="pick"?svRkList(s,!tr):svWeekHtml(s);
  return nav+`<div class="sv6-body">${body}</div>`; }
/* 11/24 補救：上傳影片時打的後採訪被清掉 → 今晚 23:59 前，練習生可以補寫「等級評價」那支的舞台說明和後採訪（只改文字、不改交的時間）。補完由管理員按「重新計算等級評價」 */
const SV_IVFIX_END=new Date(2026,10,24,23,59,59).getTime();
const svIvFixSt=(s,tr)=>s&&!s.demo&&s.ph==="r1"&&Date.now()<SV_IVFIX_END&&tr?svStages("r1","lv").find(x=>x.tid===tr.id):null;
function svIvFixBn(s,tr){ const st=svIvFixSt(s,tr); if(!st) return ""; return `<button class="sv5-bn" data-a="svIvFix"><i>🎤</i><div><b>補寫等級評價的後採訪</b><small>${st.iv?"已經寫了，可以再改":"今晚 23:59 前可以補寫"}・只改文字，不影響交的時間</small></div><em>›</em></button>`; }
function svIvFixForm(){ const s=svSeason(), tr=svTrainee(s), st=svIvFixSt(s,tr); if(!st){ toast("現在不能補寫了"); return; }
  tieModal("補寫後採訪",`<label class="svf-l">舞台說明</label><textarea id="svFxC" class="svf-in" rows="3" maxlength="200">${esc(st.cap||"")}</textarea><label class="svf-l">後採訪</label><textarea id="svFxI" class="svf-in" rows="2" maxlength="80" placeholder="例：上台前手一直在抖">${esc(st.iv||"")}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svIvFixOk">儲存</button>`,"sv3-tm"); }
function svWeekHtml(s){ const m=svMsNow(s), tr=svTrainee(s), rk=svRank(), all=svAll(), hid=svHid(s), t0=svPhT0(s), end=m?t0+m.d[1]*864e5:0;
  const ep=m?`<section class="sv6-ep"><small>${SV_PH[s.ph]}・第 ${svDayN(s)} 天</small><h2>${esc(m.t)}</h2>${m.fc&&!tr?"":`<p>${esc(m.how)}</p>`}<div class="sv6-chips"><span class="on">${tr?"交舞台":"現場票"}到 ${svMd(end)} 18:00</span><span>${SV_ANN[s.ph]} 還有 ${svCd(s)}</span></div></section>`:"";
  const me=tr?svTrio([[hid?"保密":`${rk.indexOf(tr.id)+1} 位`,"我現在的排名"],[svGrade(tr)||"－","我的等級"],[`${svDaysL(s)} 天`,SV_ANN[s.ph]]])+svTodoTr(s,tr):"";
  /* 12/2 換任務後，之前交的舞台（例如主題曲）一樣看得到：上面切換這一輪的每個任務 */
  const dN=(Date.now()-svPhT0(s))/864e5, ML=svMsList(s.ph).filter(x=>x.d[0]<=dN&&(x.k!=="lv"||svStages(s.ph,"lv").some(y=>!y.v))), mk0=m&&ui.svMk&&ML.some(x=>x.k===ui.svMk)?ML.find(x=>x.k===ui.svMk):m;
  const St=mk0?svStages(s.ph,mk0.k).slice().sort((a,b)=>svLive(b)-svLive(a)||svHash(a.id)-svHash(b.id)):[], lv=mk0&&svMyLv()[s.id+mk0.k];
  const tabs=ML.length>1?`<div class="sv3-mt">${ML.map(x=>`<button class="${x.k===mk0.k?"on":""}" data-a="svMk" data-v="${x.k}">${x.t}${x.k===m.k?"<i>進行中</i>":""}</button>`).join("")}</div>`:"";
  const stg=m?`<section class="sv6-sec"><div class="sv6-sh"><b>${mk0.k===m.k?"這週的舞台":esc(mk0.t)+"的舞台"}</b><button data-a="uniGo" data-v="#/fan/core?p=survival&v=st">${St.filter(x=>!x.v).length?`${St.filter(x=>!x.v).length} 位已交 ›`:"看舞台 ›"}</button></div>${tabs}${mk0.fc?svFcVs(s,s.ph,mk0,tr):St.length?`<div class="sv3-sg sv6-sg">${St.slice(0,6).map((x,i)=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<button class="sv3-st ${lv===x.id?"me":""}" data-a="svStage" data-v="${x.id}"><span class="sv3-sp">${svCov(x,t)}${x.url&&x.kind==="v"?`<i class="sv3-play"></i>`:""}${i<3&&svLive(x)?`<em>${i+1}</em>`:""}</span><b>${esc(t.name||"")}</b><small>${esc(svTmLab(x))}${x.team||x.pos?"・":""}♥ ${fmt(svLive(x))}</small></button>`; }).join("")}</div>${tr||mk0.k!==m.k||mk0.fc?"":`<p class="sv6-tip">${lv?"這個任務的現場票投了 ✓":m&&!svLvOpen(s,m.k).ok?`超過一半的練習生交了舞台才開放現場票（現在 ${svLvOpen(s,m.k).n}／${svLvOpen(s,m.k).N}）`:"點舞台進去，這個任務可以投 1 張現場票"}</p>`}`:`<p class="sv6-none">練習生還在準備，交了就會出現在這裡</p>`}</section>`:"";
  const fsg=mk0&&mk0.song?svSong(s,s.ph,mk0.k):null, songSec=mk0&&mk0.song?`<div class="svfc-song sv6-song"><i class="svfc-mi">♪</i><div><b>${fsg?`${fsg.art?`${esc(fsg.art)} `:""}〈${esc(fsg.name||"決賽曲")}〉`:"決賽曲還沒公布"}</b><small>決賽曲・每位練習生用這首歌交個人舞台</small></div></div>`:"";
  /* 12/8 Position 評價：照交舞台時選的位置分成 Vocal／Dance／Rap 三組 */
  const posSec=mk0&&mk0.pos?(()=>{ const real=St.filter(x=>!x.v||x.url), G=["Vocal","Dance","Rap"].map(k=>[k,real.filter(x=>x.pos===k)]), none=St.filter(x=>!x.v&&!x.pos).length;
    return `<section class="sv6-sec"><div class="sv6-sh"><b>位置組</b><span class="sv6-pn">${real.some(x=>x.pos)?`${real.filter(x=>x.pos).length} 位選好位置`:"還沒有人選位置"}</span></div><div class="sv6-pos">${G.map(([k,L])=>`<div class="sv6-pc"><div class="sv6-ph"><b>${k}</b><small>${L.length} 位</small></div>${L.length?L.map((x,i)=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<button class="sv6-pm ${lv===x.id?"me":""}" data-a="svStage" data-v="${x.id}"><span class="sv2-p">${svPh(t)}</span><b>${esc(t.name||"")}</b>${i===0&&svLive(x)&&!x.v?`<i>1 位・加分</i>`:""}</button>`; }).join(""):`<p class="sv6-pe">還沒有人</p>`}</div>`).join("")}</div><p class="sv6-tip">每組照現場票排，Vocal、Dance、Rap 各自的第 1 名拿加分票（排名發表時加進去）。${none?`還有 ${none} 位沒選位置。`:""}</p></section>`; })():"";
  const play=`<button class="sv6-play" data-a="svSh"><span>▶</span><div><b>看本週節目</b><small>主持人帶你看這週的任務和每一位的舞台</small></div><i>›</i></button>`;
  if(!tr&&m&&m.fc&&mk0.k===m.k) return ep+stg+svTodoFan(s)+svHost(s,svHostTxt(s))+svHow5();   /* 12/2 對決週：兩組對決放在大卡正下面 */
  return ep+(tr?svIvFixBn(s,tr)+play+me+svGrBn(s)+svC1Bn(s):svTodoFan(s))+songSec+stg+posSec+svHost(s,svHostTxt(s))+svHow5(); }
/* 11/24 粉絲「今天要做的事」：一次只叫你做一件，做完自動換下一件（看節目 → 看舞台投現場票 → PICK） */
const svShK=s=>{ const m=svMsNow(s); return (svRehOn()?"reh":"")+s.id+(s.airN||"")+s.ph+(m?m.k:""); };
const svFanNext=s=>{ const m=svMsNow(s); if(!s.demo&&S.get(acK("daisuki_sv_shw"),"")!==svShK(s)) return "sh"; if(m&&!svMyLv()[s.id+m.k]&&svStages(s.ph,m.k).some(x=>!x.v)) return "st";   /* 12/2 修：真人還沒人交就不叫粉絲去看舞台 */ return svLeft()?"pick":"done"; };
function svTodoFan(s){ const m=svMsNow(s), L=svLeft(), lv=m&&svMyLv()[s.id+m.k], sh=s.demo||S.get(acK("daisuki_sv_shw"),"")===svShK(s), nx=svFanNext(s), fin=s.ph==="final", rk=svRank();
  const st=[["看本週節目",sh],...(m?[["看舞台投票",!!lv]]:[]),[fin?"PICK 出道組":"PICK",!L]];
  const chk=`<div class="sv5-chk">${st.map(([l,ok],i)=>`<span class="${ok?"ok":""}">${"①②③"[i]} ${l}${ok?" ✓":""}</span>`).join("")}</div>`;
  const pk=fin?`選出 ${svDeb()} 位出道組`:s.ph==="r2"?`剩 ${rk.length} 位，${svK2(s)} 位晉級`:`${rk.length} 位練習生，${SV_KEEP.r1} 位晉級`;
  if(nx==="sh") return svCard5("今天要做的事","先看本週節目","主持人帶你看這週的任務和每一位練習生的舞台，看完就知道想投誰。",`<button data-a="svSh">▶ 看本週節目</button>`,chk);
  if(nx==="st") return svCard5("今天要做的事",`看「${esc(m.t)}」舞台`,"一位一位看，把你的現場票投給最喜歡的舞台（這個任務只有一張）。",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=st">看舞台</button>`,chk);
  if(nx==="pick") return svCard5("今天要做的事",`還能 PICK ${L} 票`,(m&&!svStages(s.ph,m.k).some(x=>!x.v)?`「${esc(m.t)}」剛開始，練習生正在交舞台。`:"")+pk+"，每天都能再 PICK。",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=pick">去 PICK</button>`,chk);
  return svCard5("今天都完成了","明天再來 PICK",`${SV_ANN[s.ph]||"下一次發表"}還有 ${svCd(s)}。`,`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=rk">看排名</button>`,chk); }   /* PICK 放在頁面裡（不再浮在下面擋舞台）；練習生看不到 */

/* ===== 11/18 等級評價：自動算，管理員不能改（粉絲現場票 60%＋練習生互評 40%）；第二輪排名保密 ===== */
const SVPR="daisuki_sv_peer", SV_GRK=["lv","th"];   /* lv＝等級評價、th＝主題曲（重新評價） */
const SV_GRQ=[.1,.2,.25,.25];                        /* A 10%、B 20%、C 25%、D 25%、其他 F */
const svPeerAll=(s,mk)=>s.demo?((ui.svPrD||{})[mk]||{}):(((S.get(SVPR,{})||{})[s.id+"|"+mk])||{});
const svPeerMine=(s,mk,me)=>svPeerAll(s,mk)[me.id];
const SV_PEERG=false;
function svGrCalc(s,mk){ const ids=[...svAlive("r1")], St=svStages("r1",mk), P=svPeerAll(s,mk), mx=Math.max(0,...St.map(svLive));
  const sc={}; ids.forEach(id=>{ const st=St.find(x=>x.tid===id), t=svById(id)||{}, real=t.real||s.demo&&st;
    const taste=(svHash(s.id+mk+"mt"+id)%1000)/1000;   /* 導師口味 */
    if(mk==="lv"&&t.real&&!s.demo&&svRgOn(s)){ const r=st&&st.kind==="rg"?st:null; sc[id]=r?.02+.98*Math.min(1,(r.score||0)/1e6)+taste*1e-4:taste*.01; return; }   /* 12/21 音遊：等級完全照分數 */
    if(mk==="lv"){ if(!t.real||s.demo&&!st){ sc[id]=.1+taste*.75; return; }   /* 11/24 虛擬練習生平均壓到中間，認真交的真人才有機會拿 A */
      /* 11/24 真人＝積極度＋導師口味：影片 > 照片、越早交越高、有寫說明／後採加分 */
      const t1=svPhT0(s), t0=t1-SV_DUR.recruit*864e5, fr=st&&st.ts?(st.ts>t1?.5:Math.min(1,Math.max(0,(st.ts-t0)/Math.max(1,t1-t0)))):1;   /* 11/24 原定開播之後（延播期間）才換的表演算中間，不算遲交 */
      sc[id]=st?(st.kind==="v"?.45:.25)+(1-fr)*.2+(st.cap?.08:0)+(st.iv?.07:0)+taste*.2:taste*.1; return; }   /* 11/24 看得出來的努力占大部分，導師口味只占兩成，不會莫名其妙 */
    /* 11/24 現場票換成 0～1：真人照真人之間的票數比（有交就有底分 .3；大家都 0 票就算中間 .5）；虛擬練習生平均也落在 .5，不會因為真人票少就被虛擬的壓過去 */
    const lvN=st?(mx>0?.3+.7*svLive(st)/mx:.5):real?0:.15+.7*(svHash(mk+"lv"+id)%100)/100;
    const R=Object.entries(P).filter(([r])=>r!==id).map(([,v])=>v[id]).filter(Boolean), avg=R.length?R.reduce((a,b)=>a+b,0)/R.length:real?(st?3:1):2.5+(svHash(mk+"pr"+id)%200)/100;
    sc[id]=.6*lvN+.4*(SV_PEERG?(avg-1)/4:taste); });   /* 11/24 重新評價不再用練習生互評：現場票 6 成＋導師 4 成 */
  if(mk!=="lv"&&s.grade&&Object.keys(s.grade).length){ /* 11/24 重新評價照 PD：從第一次的等級最多上下一級。現場票前段的升一級、後段的降一級，沒交舞台的降一級；大家都沒票就不動 */
    const G0=s.grade, G={}, sub=ids.filter(id=>St.some(x=>x.tid===id)), lvv=id=>{ const st=St.find(x=>x.tid===id); return st?svLive(st):0; }, tot=sub.reduce((a,id)=>a+lvv(id),0);
    const rk=sub.slice().sort((a,b)=>lvv(b)-lvv(a)||sc[b]-sc[a]), q=Math.max(1,Math.round(rk.length/4));
    const q30=Math.max(1,Math.round(rk.length*.3)), mid=rk.slice(q30,rk.length-q30).filter(id=>(svById(id)||{}).real), ef=id=>{ const x=St.find(y=>y.tid===id)||{}, m0=svMsList("r1").find(m=>m.k===mk)||{d:[0,8]}, T0=svPhT0(s)+m0.d[0]*864e5, T1=svPhT0(s)+m0.d[1]*864e5, fr=x.ts?Math.min(1,Math.max(0,(x.ts-T0)/Math.max(1,T1-T0))):1; return (x.kind==="v"?.45:.25)+(1-fr)*.2+(x.cap?.08:0)+(x.iv?.07:0); },
      pick=mid.length?mid.slice().sort((a,b)=>ef(b)-ef(a)||svHash(s.id+mk+"pick"+a)-svHash(s.id+mk+"pick"+b))[0]:null;   /* 導師推薦：中間那群裡「這次最用心」的一位（影片>照片、越早交、有說明、有後採訪） */
    ids.forEach(id=>{ const g0=G0[id]||"C", i0=SV_GR.indexOf(g0), t=svById(id)||{}; let d=0;
      if(t.real&&!s.demo){ if(!sub.includes(id)) d=1; else if(tot>0){ const r=rk.indexOf(id), q3=Math.max(1,Math.round(rk.length*.3)); if(r<q3&&lvv(id)>0) d=-1; else if(r>=rk.length-q3&&lvv(id)<lvv(rk[rk.length-q3-1]||rk[0])) d=1; if(d===0&&id===pick) d=-1; } }   /* 11/24 照現場票：前三成升一級、後三成降一級、中間不變、沒交降一級；中間的人裡有一位「導師特別推薦」升一級（意外感） */
      else { const r=svHash(s.id+mk+"mv"+id)%100; d=r<22?-1:r>80?1:0; }
      G[id]=SV_GR[Math.max(0,Math.min(4,i0+d))]; });
    return {G,ord:Object.keys(G).sort((a,b)=>SV_GR.indexOf(G[a])-SV_GR.indexOf(G[b])),sc}; }
  const ord=ids.slice().sort((a,b)=>sc[b]-sc[a]||svHash(a)-svHash(b)), n=ord.length, cnt=SV_GRQ.map((q,i)=>i?Math.round(n*q):Math.max(1,Math.round(n*q))), G={};
  let k=0; ord.forEach((id,i)=>{ while(k<4&&i>=cnt.slice(0,k+1).reduce((a,b)=>a+b,0)) k++; G[id]=SV_GR[k]; });
  return {G,ord,sc}; }
/* 11/24 主題曲 C 位照 PD 第二季：A 班的人裡，由練習生投出來（虛擬練習生照導師口味投） */
function svCenVote(s,G){ const A=Object.keys(G).filter(id=>G[id]==="A"); if(!A.length) return null; const P=svPeerAll(s,"cv"), cnt={};
  [...svAlive("r1")].forEach(v=>{ const mine=P[v], pick=mine?Object.keys(mine)[0]:(svById(v)||{}).real?null:A.filter(x=>x!==v)[svHash(s.id+"cv"+v)%Math.max(1,A.filter(x=>x!==v).length)]; if(pick&&A.includes(pick)) cnt[pick]=(cnt[pick]||0)+1; });
  return A.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0)||svHash(a)-svHash(b))[0]; }
function svGrPub(s,k){ const {G,ord}=svGrCalc(s,k); const cen=k==="th"?svCenVote(s,s.grade||G):s.grCen;   /* 主題曲那週投完才知道 C 位 */
  return {...s,grade0:k==="th"?{...(s.grade||{})}:s.grade0||null,grade:G,grPub:{...(s.grPub||{}),[k]:Date.now()},grCen:cen}; }
/* 等級：只有公布後才看得到（示範：直接用算出來的） */
const svGrDemo=s=>{ if(s.ph==="r1"&&(svMsNow(s)||{}).k==="lv") return {};   /* 11/23 示範也照真的：等級評價任務還在進行，等級就還沒公布 */ if(!ui.svGrD) ui.svGrD=svGrCalc(s,"lv").G; return ui.svGrD; };
const svGrCm=(s,t,k)=>{ const st=svStages("r1",k||"lv").find(x=>x.tid===t.id), c=st&&(st.cm||[])[0]; if(c) return {n:c.n,t:c.t};
  const M=svMentors(s), g=svGrade(t), g0=(s.grade0||{})[t.id], up=g0&&g0!==g?(SV_GR.indexOf(g)<SV_GR.indexOf(g0)?"這幾天進步很多！":"這幾天狀態掉了，要調整回來。"):"";
  const sk=String(((t.sk||[])[0])||""), mm=M.find(x=>sk&&String(x.r||"").toLowerCase()===sk.toLowerCase())||M[svHash("m"+t.id)%M.length]; if(up) return {n:mm.n,t:up}; return {n:mm.n,t:svGrLine(s,t,g,mm)}; };
/* 11/24 導師評語：看導師專長（Vocal／Dance／Rap）挑「指出問題」＋「判決」兩段拼，同一班不會有兩個人拿到一樣的話；A 班中立不兇 */
const SV_CMO={Vocal:["高音一上去就破了。","氣息撐不住，每一句尾音都在掉。","音準飄了至少三次，你自己有聽到嗎？","咬字含糊，我聽不出你在唱什麼。","你一直在用喉嚨硬擠。","副歌那段完全沒有力氣。","低音還可以，一到高音就在閃躲。","你在唱，可是沒有在表達。","呼吸的位置全部錯了。","情緒是假的，我感受不到。"],
  Dance:["動作全部慢半拍。","腳步是亂的，重心一直在晃。","手的線條根本沒有延伸出去。","你在做動作，不是在跳舞。","表情管理整個放掉了。","力量只撐到前八拍，後面就沒了。","走位錯了兩次，你自己知道嗎？","動作很大，可是一點都不乾淨。","跟音樂完全沒有對上。","定點沒停住，整段看起來很散。"],
  Rap:["Flow 一直在搶拍。","咬字太黏，沒有一句聽得清楚。","氣勢有，內容是空的。","你在念稿，不是在 Rap。","節奏感是有的，可是太保守了。","詞是自己寫的嗎？我聽不出你的故事。","聲音太小，舞台上沒有存在感。","中間直接忘詞，後面全亂了。","呼吸換得太明顯，每一句都斷掉。","態度有了，實力還沒跟上。"]};
const SV_CMV={B:["有底子，但還不夠。","離 A 差一步，自己想想差在哪。","這次先給 B。","你可以更好，我知道。","B，主題曲要給我看到更多。"],
  C:["給 C，是因為還看得到一點可能性。","不上不下，是最危險的位置。","C。下次要讓我看到改變。","這個程度只能給 C。","C，自己回去看一次影片。"],
  D:["D。回去從基本功開始。","我看不到準備的痕跡，D。","D，你需要的是時間。","說實話，D 都是客氣了。","D。這樣是出不了道的。"],
  F:["F。你今天回去好好想，為什麼站在這裡。","這不是舞台，F。","我沒辦法給你更高的分數，F。","F 班不是終點，但再這樣就是了。","F。不想從頭來，現在就可以放棄。"]};
const SV_CMA=["準備得很充分。","高音很穩，表情也沒有放掉。","整體完成度很高。","台風很穩，看得出練習量。","選曲很適合自己。","動作乾淨，節奏也抓得很準。","聲音的質感很好。","自己的特色很清楚。"],
  SV_CMAV=["A。主題曲也保持這個水準。","給 A，繼續保持。","A。","這次是 A，別鬆懈。","A，期待主題曲。"];
function svGrLine(s,t,g,mm){ const G=s.demo?svGrDemo(s):s.grade||{}, same=Object.keys(G).filter(id=>G[id]===g).sort((a,b)=>svHash(a+"cm")-svHash(b+"cm")), i=Math.max(0,same.indexOf(t.id)), h=svHash(s.id+g);
  const O=g==="A"?SV_CMA:(SV_CMO[(mm.r||mm.n||"").includes("Dance")?"Dance":(mm.r||mm.n||"").includes("Rap")?"Rap":"Vocal"]), V=g==="A"?SV_CMAV:(SV_CMV[g]||SV_CMV.C);
  return O[(i+h)%O.length]+V[(Math.floor(i/O.length)+i+(h>>>4))%V.length]; }
const svGrSeenK=s=>"sv_grSeen_"+(s.demo?"demo":s.id)+"_"+(s.grade0?"th":"lv");
function svGrBn(s){ if(s.ph==="recruit"||!Object.keys(s.demo?svGrDemo(s):s.grade||{}).length) return ""; const seen=localStorage.getItem(svGrSeenK(s)), re=!!s.grade0;
  if(seen&&!s.demo) return ""; return `<button class="sv5-bn" data-a="uniGo" data-v="#/fan/core?p=survival&v=gr"><i>🎖</i><div><b>${re?"主題曲重新評價公布了":"等級評價公布了"}</b><small>導師給的 A～F 等級和評語</small></div><em>›</em></button>`; }
function svGrHtml(s){ try{ localStorage.setItem(svGrSeenK(s),"1"); }catch(e){} const G=s.demo?svGrDemo(s):s.grade||{}, all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, tr=svTrainee(s), re=!!s.grade0, my=svMine();
  const mine=tr&&G[tr.id]?(()=>{ const c=svGrCm(s,tr,re?"th":"lv"), g0=(s.grade0||{})[tr.id]; return `<section class="sv5-grme"><small>${re?"重新評價":"等級評價"}・你的等級</small><div>${g0&&g0!==G[tr.id]?`<i class="sv3-gr big g${g0}">${g0}</i><em>→</em>`:""}<i class="sv3-gr big g${G[tr.id]}">${G[tr.id]}</i></div><p><b>${esc(c.n)}</b>「${esc(c.t)}」</p></section>`; })():"";
  const cen=s.demo?svCenVote(s,G):s.grCen;
  return svHost(s,re?"主題曲重新評價的結果出來了！有人往上，也有人往下。":"等級評價的結果出來了！A 班的練習生，主題曲的歌詞最多。")+mine
    +(cen?`<section class="sv5-cen">${svTile(T(cen),"主題曲 C 位",null,!tr&&my[cen],"div")}<p>A 班的練習生裡，大家投出來的主題曲 C 位。</p></section>`:"")
    +SV_GR.map(g=>{ const L=Object.keys(G).filter(id=>G[id]===g&&svAlive().has(id)); if(!L.length) return ""; return `<div class="sv5-grh"><i class="sv3-gr g${g}">${g}</i><b>${g} 班</b><small>${L.length} 位</small></div><div class="sv5-grg">${L.map(id=>{ const t=T(id), g0=(s.grade0||{})[id], c=svGrCm(s,t,re?"th":"lv"); return `<button class="sv5-gri ${!tr&&my[id]||tr&&tr.id===id?"me":""}" data-a="uniGo" data-v="#/fan/core?p=survival&id=${id}"><span class="sv2-p">${svPh(t)}</span><b>${esc(t.name)}${g0&&g0!==g?`<em>${g0}→${g}</em>`:""}</b><small>${esc(c.n)}：${esc(c.t)}</small></button>`; }).join("")}</div>`; }).join(""); }

/* 練習生互評：匿名幫別人的舞台打 1～5 顆星，不能評自己 */
function svPeerHtml(s){ const me=svTrainee(s), m=svMsNow(s); if(!me||!m||m.k!=="th") return `<p class="sv2-note">現在沒有要投票的任務</p>`;
  const G=s.demo?svGrDemo(s):s.grade||{}, A=Object.keys(G).filter(id=>G[id]==="A"&&id!==me.id), all=svAll(), done=svPeerMine(s,"cv",me), cur=ui.svCv||(done?Object.keys(done)[0]:"");
  return `<p class="sv5-tip">A 班的練習生裡，誰最適合站<b>主題曲 C 位</b>？匿名，一人一票，不能投自己。${done?"已經投了，還可以改。":""}</p><div class="sv5-prl">${A.map(id=>{ const t=all.find(y=>y.id===id)||{}; return `<button class="sv5-pr sv5-cv ${cur===id?"on":""}" data-a="svCvPick" data-v="${id}"><span class="sv2-p">${svPh(t)}</span><div><b>${esc(t.name||"")}</b><small>${esc(svCoName(t))}</small></div><em>${cur===id?"✓":""}</em></button>`; }).join("")||`<p class="sv2-note">A 班還沒有人</p>`}</div><button class="sv2-cta" data-a="svCvOk" ${cur?"":"disabled"}>${done?"更新":"投票"}</button>`; }

/* 第二輪：排名保密，只公開晉級線下一位（第 11 名） */
const svHid=s=>!!s&&(s.ph==="r2"||s.ph==="final"||(s.ph==="r1"&&svDaysL(s)<=3)||svX2(s));   /* 12/8 第一輪最後 3 天也保密，發表才有懸念 */   /* 照 PD101 第二季：第二輪起排名保密，只公開出道邊緣那一位；決賽前最後一週也全部保密，留到發表現場 */
const svHidN=()=>{ const s=svSeason(); return s&&s.ph==="final"?svDeb():svK2(s)+1; };
/* 12/11 照 PD101：保密期間「只公開」的那一位一公布就固定，不會跟著票數一直換。管理員打開時記下來（每一輪一次），大家都看記下來的那位 */
function svH11Fix(){ try{ const s=svReal(); if(!s||s.demo||svRehOn()||!isAdminAcct()||!svHid(s)||!["r1","r2","final"].includes(s.ph)) return; const H=s.h11||{}; if(H[s.ph]) return; const pin=({r2:"루나"})[s.ph], pt=pin&&svAll().find(t=>String(t.name||"").trim()===pin&&svAlive().has(t.id));   /* 12/11 第二輪已經公開過的是 루나：固定成她 */ const id=pt?pt.id:svRank()[svHidN()-1]; if(!id) return; S.set(SVS,{...s,h11:{...H,[s.ph]:id}}); }catch(e){} }
const svH11Id=s=>{ const H=(s&&s.h11)||{}; if(H[s.ph]) return H[s.ph]; const pin=({r2:"루나"})[s.ph], pt=pin&&svAll().find(t=>String(t.name||"").trim()===pin); return pt?pt.id:svRank()[svHidN()-1]; };
function svHidPyr(s,my,tr){ const all=svAll(), x=all.find(t=>t.id===svH11Id(s));
  const q=(id,i)=>`<div class="sv2-t"><span class="sv3-av"><span class="sv2-p"><i class="sv2-sil"></i></span></span><b>？</b><span>？</span></div>`;
  return `<section class="sv5-pyr"><h4>排名保密中・${s.ph==="final"?"出道發表":"第二次排名發表"}才揭曉</h4>${svPyr(Array.from({length:s.ph==="final"?svDeb():svK2(s)},(v,i)=>i),q)}${x?`<div class="sv5-h11"><small>只公開</small>${svTile(x,`${svHidN()}位`,null,!tr&&my[x.id]||tr&&tr.id===x.id)}<small>${s.ph==="final"?`出道是前 ${svDeb()} 位`:`晉級是前 ${svK2(s)} 位`}</small></div>`:""}</section>`; }

/* 點進去的頁面 */
function svRkList(s,pick){ const sc=svScores(), rk=svRank(), all=svAll(), B=ui.svB||{}, tr=svTrainee(s), cut=s.ph==="r1"?SV_KEEP.r1:s.ph==="r2"?svK2(s):svDeb(), T=id=>all.find(x=>x.id===id)||{id};
  const hid=svHid(s), h11=svH11Id(s), row=(id,i)=>{ const x=T(id), c=B[id]||0; if(hid) i=id===h11?svHidN()-1:-1; return `<div class="sv2-row ${tr&&tr.id===id?"me":""}" data-a="uniGo" data-v="#/fan/core?p=survival&id=${id}"><span class="sv2-rk">${i<0?"？":i+1+"位"}</span><span class="sv2-av">${svPh(x)}</span><div class="sv2-nm"><b>${esc(x.name)}${svGrB(x,"ln")}</b><small>${esc(x.co||"個人練習生")}${i<0?"":`・${fmt(sc[id]||0)} 票`}</small></div>${tr||!pick?"":`<button class="sv2-pk ${c?"on":svLeft()<=0?"off":""}" data-a="svPick" data-v="${id}">${c?`已選 ${c}`:"PICK"}</button>`}</div>`; };
  return (pick&&!tr?`<p class="sv5-tip">今天還能投 <b>${svLeft()}</b> 票。按 PICK 選人，選好按下面的「送出」才算。</p>`:"")
    +(hid?`<p class="sv5-tip">${s.ph==="final"?"決賽排名保密":"第二輪排名保密"}，照名字排。只公開第 ${svHidN()} 名，${s.ph==="final"?"出道發表":"第二次排名發表"}才揭曉。</p><div class="sv3-rl">${rk.slice().sort((a,b)=>String(T(a).name).localeCompare(String(T(b).name))).map(row).join("")}</div>`:"")
    +(hid?"":`<div class="sv3-rl">${rk.slice(0,cut).map(row).join("")}</div>`
    +(rk.length>cut?`<div class="sv2-sh out"><b>${s.ph==="final"?"出道組以外":"淘汰邊緣"}</b><i>${cut+1} 位以下</i></div><div class="sv3-rl">${rk.slice(cut).map((id,i)=>row(id,i+cut)).join("")}</div>`:"")); }

/* 11/24 「怎麼玩」照每一輪、每個任務換內容（練習生／國民製作人各一版；規則只用暗示，不寫後台算法） */
function svHowInfo(s,tr){ const ph=s.ph, m=svMsNow(s), k=m&&m.k, P=t=>`<p>${t}</p>`, B=(b,t)=>P(`<b>${b}</b>：${t}`), keep=ph==="r1"?SV_KEEP.r1:svK2(s), out=[];
  if(tr){
    if(ph==="recruit"&&svRgOn(svSeason())) out.push(P("歡迎來到《PRODUCE DAY》！先選好座位，接著在導師面前玩一次音遊。"),B("等級評價（音遊）","跟著歌的節奏，音符掉到線上時點那一軌，長的音符要按住。開播當天，導師照分數公布 A～F 的等級。"),B("只有一次","按開始後就算用掉了，中途離開也照離開前的分數算。報名資料截止前都可以改。"));
    else if(ph==="recruit") out.push(P("歡迎來到《PRODUCE DAY》！先選好座位，接著在導師面前表演。"),B("等級評價","開播當天，導師會給你 A～F 的等級。導師看的不只是表演，也看你準備得多用心。"),B("換表演","截止前表演和報名資料都可以換。"));
    else if(ph==="r1"&&(k==="th"||k==="lv")) out.push(P("等級出來了！這週照班級練主題曲。"),B("交舞台","期限內交出主題曲練習（影片或照片＋說明），期限內都能換。沒交的人，就等於離開這個舞台。"),B("主題曲 C 位","A 班的練習生裡，大家一起投出誰最適合站 C 位。"),B("主題曲重新評價","只要這次特別用心，還是有機會被導師拉上去。"),B("後採訪","交舞台時寫下想說的話，節目裡會播出來。"));
    else if(ph==="r1") out.push(P("第一輪的最後一關：組別對決。"),B("交舞台","App 已經幫大家分好 A、B 兩組，交舞台時會自動帶入。兩組唱同一首歌，國民製作人的現場票決定哪一組贏。"),B("第一次排名發表",`這一輪結束時發表，前 ${SV_KEEP.r1} 位才能繼續。先把被叫到名字時要說的感言寫好。`));
    else if(ph==="r2"&&k==="po") out.push(P("第二輪開始！這週是 Position 評價。"),B("選位置","交舞台時，從 Vocal、Dance、Rap 選一個最能讓你發光的位置。每個位置有人數上限，滿了就選別的。"),B("跟誰比","同一個位置的人互相比。Vocal 的現場票第 1 名、Dance 的第 1 名、Rap 的第 1 名，各拿一份加分票。其他人沒有加分，但 PICK 票照樣算。"),B("排名保密","從這一輪開始，排名不再全部公開。結果，留到發表那天。"),B("第二次排名發表",`這一週結束時發表，前 ${svK2(s)} 位才能進決賽。感言先寫好。`));
    else if(ph==="r2"&&0) out.push(P("這週是概念評價，每一組都要表演一首全新的歌。"),B("交舞台","App 已經分好 A、B 兩組，交舞台時會自動帶入，讓國民製作人看到不一樣的你。"),B("第二次排名發表",`這一輪結束時發表，前 ${svK2(s)} 位才能進決賽。感言先寫好。`));
    else if(ph==="final") out.push(P("最後的舞台：出道評價。"),B("交舞台","App 把剩下的人分成 A、B 兩組，各表演一首決賽曲，組別自動帶入。"),B("出道組發表",`前 ${svDeb()} 位出道。被叫到名字時要說的話，先寫好。`));
    else out.push(P("恭喜出道組誕生！接下來準備出道：一起決定團名、隊長和出道曲。"));
    if(ph!=="recruit"&&ph!=="prep") out.push(B("SNS","節目播出期間，個人帳號暫停使用，想發文就用節目的官方帳號。"),P("比賽期間不能 PICK、也不能投現場票，專心準備就好！"));
    return out.join(""); }
  if(ph==="recruit") out.push(P("《PRODUCE DAY》練習生招募中！開播後，你就是決定出道組的國民製作人。"),B("開播","每集晚上六點首播。準時守著首播，就能看到 LIVE。"));
  else if(ph==="r1"&&(k==="th"||k==="lv")) out.push(P("第一集播完了！等級出來了，這週是主題曲。"),B("PICK",`每天可以 PICK ${svCap()} 票，選好按「送出」才算。`),B("現場票","看完主題曲舞台，投一張現場票給最喜歡的。你的現場票，也會影響她們的重新評價。"));
  else if(ph==="r1") out.push(P("這週是組別對決：兩組唱同一首歌。"),B("PICK",`每天可以 PICK ${svCap()} 票。`),B("現場票","投給最喜歡的舞台，現場票高的那組會拿到加分。"),B("第一次排名發表",`這一輪結束時發表，前 ${SV_KEEP.r1} 位晉級。`));
  else if(ph==="r2") out.push(P(k==="po"?"第二輪開始！這週是 Position 評價：Vocal、Dance、Rap。":"這週是概念評價：每組一首全新的歌。"),B("PICK",`每天可以 PICK ${svCap()} 票。`),B("現場票",k==="po"?"投一張給最喜歡的舞台。Vocal、Dance、Rap 分開比，各自現場票第 1 名的人拿加分票。":"每個任務投一張給最喜歡的舞台，前三名會拿到加分票。"),B("排名保密",`從這一輪開始，排名不再全部公開，只公開第 ${svK2(s)+1} 名。誰會留下來，發表那天才知道。`));
  else if(ph==="final") out.push(P("終於到決賽了。"),B("PICK",`每天 ${svCap()} 票，請慎重。`),B("出道組發表",`前 ${svDeb()} 位出道。最後一個位置，就交給國民製作人了。`));
  else out.push(P("出道組誕生了！謝謝國民製作人一路陪到最後。"));
  if(ph!=="recruit"&&ph!=="prep") out.push(B("看節目","每集晚上六點首播，準時守著就能看到 LIVE。"),B("官方 SNS","produceday.official 會放上每一位的舞台，多去看看、按個讚，也會變成她們的票。"));
  return out.join(""); }
function svHowHtml(s){ const li=L=>`<ol class="sv5-rule">${L.map(x=>`<li>${x}</li>`).join("")}</ol>`, tr=svVoting()&&svTrainee(s);
  if(s.ph==="recruit") return li(["想當練習生的人按「報名」：填名字、生日、照片，選一個座位。1 號在最頂端，先選先贏；1 號有人坐了也可以挑戰（要另外選一個備用座位）。",
    "招募結束就開播，誰報名了要等開播才公開。",
    `開播後分三輪：第一輪留 ${SV_KEEP.r1} 位、第二次排名發表後進入決賽、決賽選出 ${svDeb()} 位出道組。`,
    "國民製作人每天可以 PICK（第一、二輪每天 3 票，決賽每天 1 票）。",
    `出道組會以限定團體活動一年半。`]);
  const M=svMsList(s.ph);
  return `<div class="pg-info sv5-howi">${svHowInfo(s,tr)}</div>`
    +`<div class="sv5-sh">這一輪的任務</div><div class="sv4-ml">${M.map(x=>`<span class="${svMsSt(s,x)==="進行中"?"on":svMsSt(s,x)==="已結束"?"end":""}"><b>${esc(x.t)}</b><small>${svMsWhen(s,x)}・${svMsSt(s,x)}</small></span>`).join("")}</div>`; }
function svSubHtml(s,v){ const t={pick:"PICK 練習生",rk:"全部排名",st:"任務舞台",tm:"兩隊對決",how:"怎麼玩？",gr:s.grade0?"主題曲重新評價":"等級評價",peer:"投主題曲 C 位",c1:s.ph==="r1"&&svC1(s).done?"1 分鐘 PR":"1 號位對決"}[v];
  if(!t) return ""; if(v==="c1"&&s.ph!=="r1") return ""; if(["pick","rk","st","c1","gr","peer","tm"].includes(v)&&!svVoting()) return "";
  return svBack5(t)+(v==="gr"?svGrHtml(s):v==="peer"?svPeerHtml(s):v==="pick"||v==="rk"?svRkList(s,v==="pick"):v==="st"?svStageHtml(s):v==="tm"?svTmHtml(s):v==="c1"?svC1Html(s):svHowHtml(s)); }

/* 節目結束（粉絲、落選的人） */
function svEndHtml(s){ const all=svAll(), D=s.debut||[], T=id=>all.find(x=>x.id===id)||{id,name:"?"};
  return `<div class="sv5-end"><small>${s.g==="b"?"男團":"女團"}第 ${s.no||1} 季</small><h2>節目結束</h2></div>`
    +svPyr5(`出道組 ${D.length} 位`,D,(id,i)=>svTile(T(id),i?`${i+1}位`:"C位",null,0,"div"))
    +svHost(s,"謝謝國民製作人一路陪伴！這一季的節目到這裡結束了，出道那天，我們舞台上見！"); }
/* 出道組：一次只說一件事 */
/* 12/25 她：出道組被邀請上綜藝 → 出道準備頁最上面直接有入口（他們還是粉絲帳號、沒有 FOC，不放這裡會找不到） */
function svVsInvite(){ try{ if(typeof vsSvId!=="function") return ""; const m=vsSvId(myEmail()), L=vsAll().map(vsCheck).filter(e=>e&&e.st==="on"&&e.mids.includes(m)); if(!L.length) return "";
  const e=L.find(x=>vsNeed(x,m))||L[0], need=vsNeed(e,m), more=L.length>1?`（還有 ${L.length-1} 集）`:"";
  return svCard5("綜藝邀請",`${esc(VSHOW[e.show].name)}・${need?"輪到你":"錄影中"}${more}`,need?"你被邀請上綜藝了！輪到你了，點進去開始錄影。":"你被邀請上綜藝了！現在輪到別人，輪到你會通知你。",`<button data-a="uniGo" data-v="#/fan/core?p=show&id=${e.id}">${need?"進入錄影":"去看看"}</button>`); }catch(er){ return ""; } }
function svPrepTodo(s){ const sr=svSentRec(s), le=svIsLeader(s)||svPrepAll(s); if(sr) return svCard5("已經送出","等管理員核准",`${le?"核准之前還可以改，改完按儲存，管理員會看到最新的。":"核准之前，隊長還可以改內容。"}${sr.edited&&sr.edBy?`<br>${esc(sr.edBy)} ${ago(sr.edited)}改過`:""}`,`<button data-a="svDebutApply">${le?"修改出道申請":"看出道申請"}</button>`);
  const me=svMe(s), P=svPrep(), ld=P.leader, lead=ld===me.id, f=P.draft||{}, ck=P.draft?dbCheck(f):[], miss=ck.find(x=>!x[1]), openLead=(P.polls||[]).some(p=>p.lead&&!p.closed);
  if(!ld) return svCard5("你們現在要做的事","選隊長",openLead?"隊長選舉投票中。大家都投完，由開投票的人按「結束投票」，票最多的人當隊長。":"開一個「隊長選舉」匿名投票，票最多的人當隊長。隊長負責填出道申請。",openLead?"":`<button data-a="svPvNew" data-v="lead">開隊長選舉</button>`);
  if(!P.draft) return svCard5("你們現在要做的事","打開出道申請",lead?"你是隊長！打開出道申請開始填：出道曲、MV、宣傳排程…都在裡面。":"等隊長打開出道申請。有想法就在下面聊天室說，或開匿名投票。",`<button data-a="svDebutApply">${lead?"打開出道申請":"看出道申請"}</button>`);
  if(miss) return svCard5("你們現在要做的事",`填「${esc(miss[0])}」`,lead?"填好按儲存，大家都看得到進度。意見不一樣就先開匿名投票。":"請隊長填。想先討論就在聊天室說，或開匿名投票。",`<div class="sv5-2b"><button data-a="svDebutApply">${lead?"去填":"看出道申請"}</button><button class="gh" data-a="svPvNew">開投票</button></div>`);
  return svCard5("你們現在要做的事","正式送出出道申請",lead?"全部都填好了！確認沒問題就按「正式送出」，送出後到核准前，你還可以改。":"全部都填好了，等隊長按「正式送出」。",`<button data-a="svDebutApply">${lead?"去送出":"看出道申請"}</button>`); }
function svAfterHtml(s){ const D=s.debut||[], me=svMyEntry(), win=s.demo||me&&D.includes(me.id), db=s.demo?null:getDebut().find(x=>x.sv===s.id&&x.status!=="gone");
  const adm=!svIsPrepMember(s)&&!s.demo&&s.ph==="prep"&&isAdminAcct();   /* 12/22 管理員也要看得到出道組的討論（用主持人身分回） */
  if(!svIsPrepMember(s)&&!adm) return svEndHtml(s);   /* 粉絲、落選的人、已經送出出道申請的出道組：節目結束了 */
  const P=svPrep(), all=svAll(), ck=P.draft?dbCheck(P.draft):[], ld=P.leader&&svMemOf(P.leader,id=>all.find(x=>x.id===id)||{id,name:"?"});
  if(adm) return svSt5("管理員・出道組的準備",`出道 <b>還有 ${svDaysL(s)} 天</b>`)
    +`<div class="sv-adms"><span>隊長 <b>${ld?esc(ld.name):"未定"}</b></span><span>出道申請 <b>${ck.length?`${ck.filter(x=>x[1]).length}／${ck.length}`:"未開始"}</b></span></div>`
    +svChatHtml(s,true)
    +`<details class="sv-admd" data-k="ws"${(ui.svAdmO||{}).ws?" open":""}><summary>出道組工作區（成員・申請內容・投票）</summary>${svPrepAdmHtml(s)}</details>`
    +`<details class="sv-admd" data-k="end"${(ui.svAdmO||{}).end?" open":""}><summary>粉絲看到的「節目結束」畫面</summary>${svEndHtml(s)}</details>`;
  /* 12/22 版面整理：倒數一行＋三步驟＋現在要做的事＋成員一排＋大聊天室＋申請進度／投票 */
  const stp=svSentRec(s)?3:!P.leader?0:!P.draft||ck.some(x=>!x[1])?1:2, nOk=ck.filter(x=>x[1]).length;
  return svSt5("出道準備・只有出道組看得到",`出道 <b>還有 ${svCd(s)}</b>`)
    +`<ol class="sv7-stp">${[["選隊長",ld?esc(ld.name):""],["填出道申請",ck.length?`${nOk}／${ck.length}`:""],["正式送出",svSentRec(s)?"等核准":""]].map(([t,v],i)=>`<li class="${i<stp?"s-ok":i===stp?"s-cur":""}"><i>${i<stp?"✓":i+1}</i><b>${t}</b>${v?`<small>${v}</small>`:""}</li>`).join("")}</ol>`
    +(db&&db.status==="no"?`<p class="sv2-note">出道申請沒有通過，可以修改後重新送出</p>`:"")
    +(win?svVsInvite():"")+svPrepTodo(s)+(win?svMemRow(s):"")+svChatHtml(s)+(win?svPrepHtml(s):""); }
/* 出道組成員：一排頭像，隊長有皇冠，自己的可以編輯（隊長可以編輯大家） */
function svMemRow(s){ const me=svMe(s), D=s.debut||[], P=svPrep(), all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, lead=me&&P.leader===me.id;
  return `<section class="sv7-mr"><div class="sv7-mh"><b>出道組 ${D.length} 位</b><small>點自己可以改定位</small></div><div class="sv7-ml">${D.map(id=>{ const x=svMemOf(id,T), mine=me&&id===me.id, ed=mine||lead; return `<${ed?`button data-a="svMemEd" data-v="${id}"`:"div"} class="sv7-m ${mine?"me":""}"><span class="sv2-p">${svPh(x)}${id===P.leader?`<em>隊長</em>`:""}</span><b>${esc(x.name)}</b><small>${esc(x.pos||"定位未定")}</small>${ed?`<u>編輯</u>`:""}</${ed?"button":"div"}>`; }).join("")}</div></section>`; }
function svProfile(id){ const s=svSeason(), x=svById(id); if(!x) return `<main class="page"><p class="me-none">找不到這位練習生</p></main>`;
  const sc=svScores(), rk=svRank(), r=rk.indexOf(id)+1, my=svMine()[id]||0, alive=svAlive().has(id), c=(ui.svB||{})[id]||0;
  return `<main class="page sv2 ${svTheme()}"><section class="sv2-prof"><div class="sv2-pp">${svPh(x)}</div>${r&&svVoting()&&!svHid(s)?`<span class="sv2-no">${pad(r)}</span>`:""}<div class="sv2-pn">${svGrade(x)?`<i class="sv3-gr big g${svGrade(x)}">${svGrade(x)}</i>`:""}<small>${esc(x.co||"個人練習生")}</small><b>${esc(x.name)}</b></div></section>
    ${svVoting()?svBar([[alive?(svHid(s)?"？":fmt(sc[id]||0)):"—","這一輪票數"],[alive&&r?(svHid(s)?"保密":r+"位"):"淘汰","目前順位"],[my,"我的 PICK"]]):""}
    ${x.seat?`<p class="sv2-note">選秀第一天坐在 ${x.seat} 號位</p>`:""}
    ${x.ps||x.intro?`<div class="sv2-sh"><b>個性</b></div><p class="sv3-intro">${esc(x.ps||x.intro)}</p>`:""}${(x.sk||[]).length?`<div class="sv2-sh"><b>擅長</b></div><div class="sv3-sk">${x.sk.map(k=>`<span>${esc(k)}</span>`).join("")}</div>`:""}
    ${x.msg?`<div class="sv2-sh"><b>想對國民製作人說的話</b></div><p class="sv3-intro">${esc(x.msg)}</p>`:""}
    ${[["r1","第一次排名發表"],["r2","第二次排名發表"],["final","出道感言"]].filter(([k])=>(s.ann||{})[k]&&((s.keep||{})[k]||[]).concat(k==="final"?s.debut||[]:[]).includes(id)&&svSpeech(x,k)).map(([k,l])=>`<div class="sv2-sh"><b>${l}</b></div><p class="sv3-intro">「${esc(svSpeech(x,k))}」</p>`).join("")}
    ${svVoting()&&alive?`${svTrainee(svSeason())?"":`<button class="sv2-cta" data-a="svPick" data-v="${id}" ${svLeft()-Object.values(ui.svB||{}).reduce((a,b)=>a+b,0)>0?"":"disabled"}>${c?`已選 ${c} 票・再 PICK 一次`:`PICK ${esc(x.name)}`}</button>`}`:""}</main>${svVoting()?svBasketHtml():""}`; }

/* ---------- 報名表（名字、生日、公司、照片、自我介紹） ---------- */
/* 報名頁：點座位、挑戰、擅長只換那一塊，不整頁重畫 */
const svfSeatHtml=f=>`${f.ch1?`<p class="svf-ch1">你要挑戰 1 號位！開播後前 2 天由國民製作人投票，決定誰坐 1 號位，坐上的人有 1 分鐘 PR 時間。請再選一個<b>備用座位</b>，沒搶到就坐那裡。</p>`:""}${svSeatHtml(svSeats(),myEmail(),f.seat)}`;
const svfSeatUp=()=>{ const el=document.getElementById("svfSeat"); if(el) el.innerHTML=svfSeatHtml(ui.svF); else svApplyForm(); };
function svApplyForm(){ const e=(svPreOn(svReal())?svMyPre():svMyEntry())||{}, f=ui.svF||(ui.svF={name:e.name||"",bd:e.bd||"",photo:e.photo||"",seat:e.seat||0,ch1:e.ch1||0,ps:e.ps||e.intro||"",sk:[...(e.sk||[])],msg:e.msg||""}), s=svSeason()||{}, co=s.demo?"":svCoOf(myEmail());
  setLayer(`<div class="tiei svf sv2 ${svTheme()}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>${e.id?"修改報名資料":"練習生報名"}</b><span class="sh-sp"></span></header><div class="tiei-body">
    <section class="sv2-pyr svf-hd"><div class="sv2-rib"><span>PRODUCE DAY</span><span>${s.g==="b"?"男團":"女團"}第 ${s.no||1} 季・練習生報名</span></div>
      <div class="sv2-rows"><div class="sv2-r"><button class="sv2-t svf-ph ${f.photo?"me":""}" data-a="svPhoto" aria-label="大頭照"><span class="sv2-p">${f.photo?`<img src="${esc(f.photo)}" alt="">`:`<i class="sv2-sil"></i>`}</span><b>${f.photo?"換照片":"＋ 大頭照"}</b><span>${esc(f.name)||"？"}</span></button></div></div><div class="sv2-foot">《PICK ME》</div></section>
    <label class="svf-l">名字</label><input id="svName" class="svf-in" maxlength="16" placeholder="選上就用這個名字出道" value="${esc(f.name)}">
    <label class="svf-l">生日 <em>2013 年（含）以前出生才能報名</em></label><input id="svBd" class="svf-in" type="date" max="2013-12-31" value="${esc(f.bd)}">
    <label class="svf-l">公司</label><p class="svf-co">${esc(co||"個人練習生")}</p>
    <label class="svf-l">選座位 <em>1 號在最頂端，先選先贏</em></label><div id="svfSeat">${svfSeatHtml(f)}</div>
    <label class="svf-l">個性</label><textarea id="svPs" class="svf-in" rows="3" maxlength="200" placeholder="例：慢熟，熟了之後很吵">${esc(f.ps)}</textarea>
    <label class="svf-l">擅長 <em>可以選很多個</em></label><div class="chips wrap co-chips">${SV_SK.map(k=>`<button class="chip ${f.sk.includes(k)?"on":""}" data-a="svSk" data-v="${k}">${k}</button>`).join("")}</div>
    <label class="svf-l">想對國民製作人說的話</label><textarea id="svMsg" class="svf-in" rows="3" maxlength="200" placeholder="輸入文字">${esc(f.msg)}</textarea>
    <button class="sv2-cta" data-a="svApplyOk">${e.id?"儲存":"送出報名"}</button>${e.id?`<button class="svf-quit" data-a="svQuit">取消報名</button>`:""}</div></div>`); }
const svKeep=()=>{ const f=ui.svF; if(!f) return; const v=id=>(document.getElementById(id)||{}).value; [["name","svName"],["bd","svBd"],["ps","svPs"],["msg","svMsg"]].forEach(([k,id])=>{ const x=v(id); if(x!=null) f[k]=x.trim(); }); };
/* 感言：每一輪發表前寫好，被叫到名字時顯示 */
function svSpeakForm(){ const s=svSeason(), me=svMyEntry(); if(!s||!me) return; const l=s.ph==="final"?"出道感言":s.ph==="r1"?"第一次排名發表的感言":"第二次排名發表的感言";
  tieModal(l,`<p class="fy-info">發表時叫到你的名字，就會出現這段話${s.ph==="final"?"（沒出道的話不會公開）":""}。</p><textarea id="svSp" class="a-nick-in dbx-ta" rows="4" maxlength="120" placeholder="輸入文字">${esc((me.sp||{})[s.ph]||"")}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svSpeakOk">儲存</button>`); }
