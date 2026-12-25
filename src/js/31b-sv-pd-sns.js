/* 11/24 PRODUCE DAY 官方 SNS：
   ・播出期間，每一個交上來的舞台都自動發到 produceday.official
   ・節目片段（1 分鐘 PR、等級評價名場面）也自動擷取發文
   ・SNS 上舞台的瀏覽＋按讚，加起來佔票數的 3% */
const SV_SNSW=.1, SVPDV="daisuki_sv_pdview";
let svPdBusy=0;
function svPdPosts(){ if(svPdBusy) return []; svPdBusy=1; try{ const s=svSeason(); if(!s||s.demo||s.ph==="recruit") return []; const all=svAll(), out=[];
    const MS=k=>{ for(const ph in SV_MS) { const m=(SV_MS[ph]||[]).find(x=>x.k===k); if(m) return m.t; } return ""; };
    const med=(y,t)=>y.url?(y.kind==="v"?{type:"video",url:y.url,st:svFp(y),pu:svPu(y.url)}:{type:"html",h:`<img src="${esc(y.url)}" alt="" style="width:100%;height:100%;object-fit:cover">`}):{type:"html",h:`<div style="width:100%;height:100%;display:grid;place-items:center;background:#FFE3EF">${svPh(t)}</div>`};
    ["r1","r2","final"].flatMap(p=>svStages(p)).filter(y=>y&&!y.del&&!y.v&&y.url&&y.sid===s.id).forEach(y=>{   /* 11/24 原本拿不到任何舞台（沒給階段），官方帳號一直沒有舞台貼文 */ const t=all.find(x=>x.id===y.tid); if(!t) return; const tag=String(t.name||"").replace(/\s+/g,"");
      const P0=(s.t0s||{})[y.ph], mm=svMsList(y.ph).find(m=>m.k===y.mk), ms0=P0&&mm?(y.ph==="r1"&&s.airAt&&mm.d[0]===0?s.airAt:P0+mm.d[0]*864e5):0; out.push({id:"pd_"+y.id,uid:"o:pd",npc:1,ar:"3/4",pdStage:y.id,pdTid:t.id,pdPh:y.ph,ts:y.mk==="lv"?Math.min(y.ts||0,(s.airAt||P0||Date.now())-60e3):Math.max(y.ts||0,ms0+10*60e3+Math.floor((y.ts||0)/1e3)%6e5),base:0,
        cap:`[${MS(y.mk)}] ${t.name}（${svCoName(t)}）${y.cap?"\n"+y.cap:""}\n\n#PRODUCEDAY #${tag}`,media:[med(y,t)]}); });
    /* 開播：每位練習生的公式照＋名字（3:4，真人照片不切到臉） */
    const t1=svPhT0(s)+60*6e4; svAll().forEach((t,i)=>{ out.push({id:"pdp_"+t.id,uid:"o:pd",npc:1,ar:"3/4",ts:(s.airAt||(s.t0s||{}).r1||t1)+i*1e3,base:0,
      cap:`[PRODUCE DAY] ${t.name}\n${svCoName(t)}\n\n#PRODUCEDAY #${String(t.name||"").replace(/\s+/g,"")}`,
      media:[{type:"html",h:`<div style="width:100%;height:100%;background:#FFE3EF;display:flex;align-items:flex-start;justify-content:center;overflow:hidden">${t.photo?`<img src="${esc(t.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 20%">`:svPh(t)}</div>`}]}); });
    /* 節目片段 */
    const card=(top,big,line)=>({type:"html",h:`<div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:22px;background:#FFF5F9;font-family:inherit"><b style="align-self:flex-start;background:#F0408F;color:#fff;font-size:12px;padding:3px 10px;letter-spacing:.1em">${esc(top)}</b><b style="font-size:26px;color:#F0408F">${esc(big)}</b><p style="margin:0;background:#2B2129;color:#fff;padding:10px 12px;font-size:14px;line-height:1.6">${esc(line)}</p></div>`});
    try{ const c=s.ph==="r1"?svC1(s):null, w=c&&c.win; if(w&&w.msg) out.push({id:"pdc_pr_"+s.id,uid:"o:pd",npc:1,ts:(s.airAt||svPhT0(s))+30e3,base:0,cap:`[1 分鐘 PR] 1 號位的主人，${w.name}\n\n#PRODUCEDAY #1分鐘PR`,media:[card("1 分鐘 PR",w.name,"「"+w.msg+"」")]}); }catch(e){}
    try{ const G=s.grade||{}; Object.keys(G).filter(id=>G[id]==="A"||G[id]==="F").sort((a,b)=>svHash(a+"cl")-svHash(b+"cl")).slice(0,4).forEach((id,i)=>{ const t=all.find(x=>x.id===id); if(!t) return; const cm=svGrCm(s,t);
      out.push({id:"pdc_gr_"+id,uid:"o:pd",npc:1,ts:(s.airAt||svPhT0(s))+(2+i)*60e3,base:0,cap:`[等級評價] ${t.name}，${G[id]} 班\n\n#PRODUCEDAY #等級評價`,media:[card("等級評價・"+G[id]+" 班",t.name,cm.n+"：「"+cm.t+"」")]}); }); }catch(e){}
    /* 12/2 主題曲 C 位公布：官方帳號也發一則（C 位的公式照＋名字） */
    try{ const c=s.grCen&&all.find(x=>x.id===s.grCen), at=(s.grPub||{}).th; if(c&&at) out.push({id:"pdc_cen_"+s.id,uid:"o:pd",npc:1,ar:"3/4",ts:at+60e3,base:0,cap:`[主題曲 C 位] ${c.name}\n由練習生們投票選出，站上主題曲舞台的正中央。\n\n#PRODUCEDAY #主題曲C位 #${String(c.name||"").replace(/\s+/g,"")}`,
      media:[{type:"html",h:`<div style="width:100%;height:100%;position:relative;background:#FFE3EF;overflow:hidden">${c.photo?`<img src="${esc(c.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 20%">`:svPh(c)}<b style="position:absolute;left:14px;top:14px;background:#F0408F;color:#fff;font-size:13px;padding:4px 12px;letter-spacing:.1em">主題曲 C 位</b><b style="position:absolute;left:14px;bottom:14px;color:#fff;font-size:28px;text-shadow:0 2px 10px rgba(0,0,0,.5)">${esc(c.name||"")}</b></div>`}]}); }catch(e){}
    return out; }catch(e){ return []; } finally{ svPdBusy=0; } }
/* 瀏覽：每個帳號每則只算一次 */
function svPdSeen(pid){ try{ const k=acK("daisuki_sv_pdseen"), M=S.get(k,{})||{}; if(M[pid]) return; M[pid]=1; S.set(k,M); mkEdit(SVPDV,v=>{ const o={...(v||{})}; o[pid]=(o[pid]||0)+1; return {v:o}; }); }catch(e){} }
let svSnsC=null;
/* 11/25 參賽中的練習生不能幫官方帳號的貼文按讚（不能自肥）：管理員手機把已經按的清掉 */
let svLkDone=0;
function svLikeClean(){ if(svLkDone>Date.now()-6e5||!isAdminAcct()) return; svLkDone=Date.now(); try{ const d=snDB(); let ch=0; (d.posts||[]).filter(p=>p.uid==="o:pd").forEach(p=>{ if(p.mus&&p.mus.src==="orig"&&p.mus.uid&&p.mus.uid!=="o:pd"){ p.mus={...p.mus,uid:"o:pd",artist:(snUser("o:pd")||{}).u||p.mus.artist}; ch=1; } const L=d.likes[p.id]; if(!L) return; const L2=L.filter(id=>!(String(id).startsWith("u:")&&svInShow(String(id).slice(2)))); if(L2.length!==L.length){ d.likes[p.id]=L2; ch=1; } }); if(ch) snSave(d); }catch(e){} }
function svSnsBonus(s,ph,out){ if(svPdBusy) return out; try{ if(!s||s.demo) return out; if(svSnsC&&svSnsC.t>Date.now()-3e4&&svSnsC.ph===ph&&svSnsC.sid===s.id) return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v+(svSnsC.b[k]||0)]));
    const d=snDB(), V=S.get(SVPDV,{})||{}, E={}; (d.posts||[]).filter(p=>p.pdStage&&p.pdPh===ph).forEach(p=>{ E[p.pdTid]=(E[p.pdTid]||0)+(d.likes[p.id]||[]).length+(V[p.id]||0); });
    const tE=Object.values(E).reduce((a,b)=>a+b,0), tV=Object.values(out).reduce((a,b)=>a+b,0), b={};
    if(tE&&tV) Object.keys(out).forEach(id=>{ b[id]=Math.round(tV*SV_SNSW/(1-SV_SNSW)*(E[id]||0)/tE); });
    svSnsC={t:Date.now(),ph,sid:s.id,b}; return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v+(b[k]||0)])); }catch(e){ return out; } }
/* 參賽中的練習生點 SNS：跟藝人還沒開通時一樣的頁面（照 Veres 那時候），可以先設定個人檔案、用節目官方帳號發文 */
function svSnPrep(){ const lk=svSnLock(), d=snDB(), me=snUser(snMeId()), to=snUser(lk.as), L=(d.posts||[]).filter(p=>p.uid===lk.as&&p.by===snMeId()).sort((a,b)=>b.ts-a.ts);
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">SNS</div><span class="sh-sp"></span></div></header><main class="page sn-prep">
    <section class="card sn-prep-h">${snAv(me,72)}<b>${esc(me.u)}</b>${me.name?`<small>${esc(me.name)}</small>`:""}<p>${lk.as==="o:pd"?"節目播出期間，個人帳號暫停使用":"出道組的團體帳號開通了"}</p></section>
    <section class="card">${to?`<button class="list-btn" data-a="snsGo" data-v="new">${I.star||""}發文到 ${esc(to.u)}<span class="r">${esc(to.name)}</span></button><button class="list-btn" data-a="snsGo" data-v="profile" data-id="${lk.as}">${I.star||""}看 ${esc(to.u)}<span class="r">›</span></button>`:""}</section>
    ${L.length?`<div class="section-h">我發的貼文</div><section class="card sn-subl">${L.map(x=>`<div class="sn-subr"><span class="sn-subth"></span><span><b>${esc(String(x.cap||"").slice(0,40)||"（沒有文字）")}</b><small>${ago(x.ts)}</small></span><em class="ok">已發布</em></div>`).join("")}</section>`:""}
  </main>`; }
/* 11/24 新聞聯動（照 PD 播出時的新聞爆點）：首播、大公司登場、等級評價、C 位、排名發表、惡剪爭議、退出節目、出道組誕生。
   在管理員的手機上算，同一件事只發一則 */
function svNews(s,key,title,body,img){ const done=s.newsDone||{}; if(done[key]) return false; if(typeof svCloudOk==="function"&&!svCloudOk()) return false; const n={id:"nwpd_"+s.id+"_"+key,title,body,img:img||"",gids:[],ts:Date.now(),pd:1};
  if(getNewsM().some(x=>x&&(x.id===n.id||x.title===title))){ S.set(SVS,{...svReal(),newsDone:{...done,[key]:Date.now()}}); return false; } S.set(K.news,[n,...getNewsM()].slice(0,200)); try{ feedPush({kind:"news",group:"",text:title.slice(0,80),newsId:n.id,direct:true},"all"); }catch(e){} S.set(SVS,{...svReal(),newsDone:{...done,[key]:Date.now()}}); return true; }
const svAirTx=s=>{ const d=new Date(s.airAt&&s.ph==="r1"?s.airAt:svPhT0(s)), h=d.getHours()%12||12, m=d.getMinutes(); return ["一","二","三","四","五","六","七","八","九","十","十一","十二"][h-1]+"點"+(m===30?"半":m?m+"分":""); };
function svNewsTick(){ const s=svReal(); if(!s||s.demo||!svAdmOk()) return; const all=svAll(), N=id=>(all.find(t=>t.id===id)||{}).name||"", ph=s.ph, he=t=>s.g==="b"?t.replace(/她/g,"他"):t;
  if(ph!=="recruit"&&svVoting()){ if(svNews(s,"air","《PRODUCE DAY》今晚"+svAirTx(s)+"首播！"+all.length+" 位練習生正式登場",he(`備受期待的選秀節目《PRODUCE DAY》將在今晚${svAirTx(s)}播出第一集。本季共有 ${all.length} 位練習生參賽，來自各大經紀公司與個人練習生，將在接下來的幾週裡爭奪最後的出道席位。

首播當天，練習生們將依序入場，在金字塔形的座位上自己選擇位置。座位代表的是每個人對自己的評價，越高的位置，代表越有自信，也代表要承受更多的目光。其中最受矚目的，是金字塔頂端的 1 號位，坐上 1 號位的練習生，將獲得專屬的 1 分鐘 PR 機會。

節目方表示，入場之後練習生們會立刻在導師面前進行第一次的舞台，並依照表現分成 A 到 F 的等級。誰能在第一集就讓導師和國民製作人留下深刻印象，將是本季的第一個看點。

《PRODUCE DAY》每天晚上 6 點播出，國民製作人每天都可以為支持的練習生投下 3 票。`))) return;
    const big=[...new Set(all.map(t=>svCoName(t)).filter(c=>svCoTier(c)==="big"))]; if(big.length&&svNews(s,"big",`${big.join("、")} 練習生登場，全場一陣騷動`,he(`《PRODUCE DAY》首播的入場環節中，最受關注的莫過於大型經紀公司的練習生。當 ${big.join("、")} 的練習生走進錄影現場時，原本熱鬧的現場瞬間安靜下來，接著響起一陣竊竊私語。

有練習生在鏡頭前坦言：「看到她們進來的那一刻，壓力真的很大。」也有個人練習生表示，正因為對手強大，才更想證明自己的實力。

大型經紀公司的練習生，往往被認為擁有更完整的訓練與舞台經驗，但在選秀節目裡，這也代表她們會被用更高的標準檢視。她們在等級評價中會拿到什麼成績，已經成為觀眾最關注的焦點之一。`))) return; }
  const G=s.grade||{}, A=Object.keys(G).filter(id=>G[id]==="A"), F=Object.keys(G).filter(id=>G[id]==="F");
  if((s.grPub||{}).lv&&svNews(s,"glv",`等級評價結果出爐…A 班只有 ${A.length} 位，F 班多達 ${F.length} 位`,he(`《PRODUCE DAY》的等級評價結果正式出爐。在導師們的嚴格審視下，只有 ${A.length} 位練習生拿到最高的 A 等級，被分到 F 班的練習生則多達 ${F.length} 位，結果讓不少觀眾大感意外。

拿到 A 等級的練習生是：${A.map(N).join("、")||"—"}。她們將在主題曲任務中擔任重要的位置，也將角逐主題曲的 C 位。

另一方面，導師們這次的評語也相當直接，有導師當場對練習生說「這不是舞台，是練習」、「我看不到你想出道的理由」，毒舌的程度引發網友熱烈討論。有人認為導師說得太重，也有人認為「這才是選秀該有的樣子」。

被分到 F 班的練習生並不代表就此出局，接下來的主題曲任務結束後，還有一次重新評價的機會。誰能逆轉等級，將是下一集的看點。`))) return;
  if(s.grCen&&svNews(s,"cen",`主題曲 C 位是 ${N(s.grCen)}！由練習生們投票選出`,he(`《PRODUCE DAY》主題曲的 C 位終於揭曉！由 A 班練習生之間投票選出的結果，${N(s.grCen)} 獲得最多練習生的支持，將站在主題曲舞台的正中央。

C 位一向被視為選秀節目裡最有份量的位置，不只代表實力受到肯定，也代表能得到最多的鏡頭。${N(s.grCen)} 在得知結果後難掩激動，向其他練習生鞠躬道謝，表示「會用舞台來回報大家的信任」。

不過，也有網友認為競爭非常激烈，幾位 A 班練習生的票數相當接近。站上 C 位之後，${N(s.grCen)} 能否在接下來的排名中持續領先，國民製作人的選擇將是關鍵。`))) return;
  if((s.out||[]).length){ for(const id of s.out){ if(svNews(s,"out"+id,`${N(id)} 宣布退出《PRODUCE DAY》`,he(`選秀節目《PRODUCE DAY》節目方今天發出聲明，表示參賽練習生 ${N(id)} 因個人因素，決定退出節目。

節目方表示：「經過與練習生本人充分溝通後，尊重她的決定。往後的播出中，將不會再出現 ${N(id)} 的舞台，也請國民製作人們理解。」

消息傳出後，不少支持 ${N(id)} 的粉絲表示惋惜，也有人留言為她加油，希望她未來能以更好的狀態再站上舞台。節目方則表示，接下來的競賽將照原定的時程進行。`))) return; } }
  try{ const ep=svShSteps(s).filter(x=>x.ed==="evil"&&x.p!==1), x=ep[0]; if(x){ const tid=x.t==="stg"?((svStages().find(y=>y.id===x.id)||{}).tid):x.id; if(tid&&svNews(s,"ev"+ph+((svMsNow(s)||{}).k||"")+tid,`${N(tid)} 惡剪爭議？網友：「剪得太狠了吧」`,he(`《PRODUCE DAY》最新一集播出後，練習生 ${N(tid)} 的畫面在網路上引發熱烈討論。節目中幾段 ${N(tid)} 的反應被剪在一起播出，讓不少觀眾留下了負面的印象。

支持 ${N(tid)} 的粉絲認為，這是節目的「惡魔剪輯」，只播出了片段，並不代表她真正的樣子，也有人整理出其他練習生的鏡頭，認為「明明大家都這樣」。另一派網友則認為，鏡頭不會說謊，「態度本來就有問題」。

選秀節目的剪輯爭議並不少見，一段畫面就可能讓練習生的人氣大起大落。${N(tid)} 能否在下一次的舞台中扭轉形象，國民製作人的票數將會說明一切。`))) return; } }catch(e){}
  const K0=s.keep||{}; if(K0.r1&&K0.r1.length&&svNews(s,"rk1",`第一次排名發表！1 位是 ${N(svRank("r1")[0])}`,he(`《PRODUCE DAY》第一次排名發表正式揭曉！在國民製作人的投票下，${N(svRank("r1")[0])} 拿下第 1 名，坐上金字塔的最頂端。

這次排名發表中，前 ${K0.r1.length} 名的練習生晉級第二輪，其他練習生則在這裡結束了她們的旅程。發表現場氣氛十分緊繃，每唸出一個名次，練習生們都屏住呼吸。晉級的練習生激動落淚，被淘汰的練習生則互相擁抱，向一路支持的國民製作人道謝。

${N(svRank("r1")[0])} 在得知名次後表示：「真的沒有想到，謝謝每一位國民製作人。我會帶著大家的心意，繼續努力。」

進入第二輪後，練習生們將面對新的任務，競爭也將更加激烈。下一次排名發表時，又會有多少人留下來，令人關注。`))) return;
  if(K0.r2&&K0.r2.length&&svNews(s,"rk2",`第二次排名發表！${K0.r2.length} 位練習生進入決賽`,he(`《PRODUCE DAY》第二次排名發表結束，最後 ${K0.r2.length} 位練習生確定進入決賽。

與第一次排名發表不同，這次節目方只公開了晉級的名單，沒有公開練習生們的名次。節目方表示，為了讓決賽的結果更有懸念，決賽前最後一週的排名將全部保密。

進入決賽的練習生們，距離出道只剩最後一步。她們將在決賽的舞台上，為了最後的出道席位全力以赴。最後會是哪幾位練習生組成出道組，答案將由國民製作人們決定。`))) return;
  if(s.debut&&s.debut.length&&svNews(s,"deb",`出道組誕生！${s.debut.length} 位練習生組成限定團`,he(`歷經數週的激烈競爭，《PRODUCE DAY》在決賽中選出了最後的出道組！${s.debut.map(N).join("、")}，共 ${s.debut.length} 位練習生，將組成限定團體正式出道。

決賽當天，練習生們一個一個被唸出名字，走上出道席位時，有人當場痛哭，有人緊緊抱住身旁的練習生。最後一位出道成員被唸出的瞬間，現場響起了如雷的掌聲。

出道組接下來的活動，將由新成立的 OVERTONE Entertainment 負責。在正式出道前，成員們將自己決定出道曲、拍攝 MV、分配隊內位置，團名也將在近期公開。

成員們表示：「謝謝每一位國民製作人讓我們站在這裡，我們會用最好的舞台回報大家。」`))) return; }
