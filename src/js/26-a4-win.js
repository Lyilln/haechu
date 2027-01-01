/* =========================================================
   打歌的歌的音樂：直接用 MV 轉成純音樂（不另外上傳音檔；比放整支影片省流量）
   ・回歸／出道申請放 MV 的那一刻，在藝人自己的手機上就順便轉好（song.au）
   ・以前的歌：管理員打開 App 時在背後一首一首補轉
   ・轉法：讀出 MV 的聲音 → 44.1kHz 立體聲 → MP3 128kbps（11/11 起；以前是單聲道 22kHz 64kbps，音質差）
   ========================================================= */
async function mvToAudio(blob){ try{ if(!blob||blob.size>200*1024*1024) return null; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; const c=new AC(); let buf;
    try{ try{ buf=await decodeAu(c,await blob.arrayBuffer()); }catch(e){ buf=null; } if(!(buf&&buf.duration)){ const am=await MB.audio(blob); if(am&&am.blob.size) buf=await decodeAu(c,await am.blob.arrayBuffer()); } } finally{ try{ c.close(); }catch(e){} } if(!buf) return null;   /* iPhone .MOV 直接解不出來：先用 mediabunny 取出聲音 */
    const sr=44100, len=Math.min(buf.duration,360), OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, oc=new OC(2,Math.ceil(len*sr),sr), s=oc.createBufferSource(); s.buffer=buf; s.connect(oc.destination); s.start(0,0,len);
    const out=await new Promise((res,rej)=>{ oc.oncomplete=e=>res(e.renderedBuffer); const p=oc.startRendering(); if(p&&p.then) p.then(res,rej); });
    return (await mp3Of(out))||await compactWav(out); }catch(e){ return null; } }
async function mvAudioUpload(blob){ const a=await mvToAudio(blob); if(!a) return ""; const id="mva"+Date.now().toString(36); await MDB.put(id,a,true); return (await hbUpload(id,a))?id:""; }
/* 這首歌的音樂（song.au＞演唱會音檔） */
async function songAudio(s){ if(!s) return null; if(s.au){ const b=await MDB.get(s.au); if(b) return b; } return await auGet(s.id); }
/* 歌還沒有音訊：直接從這首歌的 MV 取出聲音（誰先用到就誰轉，轉好存起來大家共用） */


/* 歌換成新音檔後：申請紀錄裡的舊代號也換掉，舊檔從 R2 刪掉（只有管理員刪得掉；其他歌還在用就不刪） */
function songAuDrop(old,id){ try{ if(!old||old===id||!/^mva[0-9a-z]+$/.test(old)) return;
    [[CBR_KEY,S.get(CBR_KEY,[])||[]],[K.debut,S.get(K.debut,[])||[]]].forEach(([k,L])=>{ let ch=false; (L||[]).forEach(x=>{ if(x&&x.au===old){ x.au=id; ch=true; } if(x&&x.mv&&x.mv.au===old){ x.mv.au=id; ch=true; } }); if(ch) S.set(k,L); });
    const m=getMShow(); if([...m.songs,...(m.ended||[]),...(m.pre||[])].some(y=>y&&y.au===old)) return;
    if(!isAdminAcct()||!HB_ON||!HB.tok||!MEDIA_URL) return; fetch(MEDIA_URL+"/media/"+encodeURIComponent(old),{method:"DELETE",headers:{Authorization:"Bearer "+HB.tok}}).catch(()=>{}); }catch(e){} }
function songAuSet(sid,id){ try{ const m=getMShow(), x=[...m.songs,...(m.ended||[])].find(y=>y.id===sid); if(x&&x.au!==id){ const old=x.au; x.au=id; x.auV=2; delete x.auNo; S.set(K.mshow,m); songAuDrop(old,id); } }catch(e){} }
/* 管理員：以前的歌補轉（一次一首；失敗的 12 小時後再試，不會永遠卡住） */
let muAuBusy=false;
async function muAudioJob(){ if(muAuBusy||!isAdminAcct()||(HB_ON&&HB.ver[K.mshow]==null)) return; const ms=getMShow(), now0=Date.now(), s=ms.songs.find(x=>(!x.au||x.auV!==2)&&(!x.auNo||(x.auNo>1e12&&now0-x.auNo>12*36e5))&&songMv(x)&&songMv(x).mid); if(!s) return; muAuBusy=true;
  try{ const v=songMv(s), b=await MDB.get(v.mid), id=b?await mvAudioUpload(b):""; const m2=getMShow(), x=m2.songs.find(y=>y.id===s.id); if(x){ const old=x.au; if(id){ x.au=id; x.auV=2; delete x.auNo; } else x.auNo=Date.now(); S.set(K.mshow,m2); if(id) songAuDrop(old,id); } }catch(e){} muAuBusy=false; }
setInterval(muAudioJob,5*60e3); setTimeout(muAudioJob,40e3);

/* =========================================================
   團體 TIE 券：SHOP 裡一個團只有一種「團體券」
   ・先選幾人券（1 人～全團人數，不會出現比成員還多的人數）和天數
   ・再選是哪幾位成員（剛好選滿人數）→ 一次買好
   ========================================================= */
function tgSheet(){ const T=ui.tg; if(!T) return; const g=groupOf(T.gid), A=tieArts(T.gid), pl=PLANS.find(x=>x.id===T.plan)||PLANS[1]; T.n=Math.min(Math.max(1,T.n),A.length);
  if(T.step!==2){
    setLayer(`<div class="scrim" data-a="tCloseLayer"><div class="sheet tg-sh" role="dialog" aria-label="購買團體 TIE 券"><div class="grab"></div>
      <div class="buy-h"><div class="av g-ico" style="background:${grad(g.g)}">${gIcoIn(g)}</div><div><h3>${WHISPER_NAME} 券・${esc(g.name)}</h3><p>${A.length} 位成員</p></div></div>
      <span class="tg-lab">幾人券</span><div class="tg-n">${A.map((_,i)=>`<button class="${T.n===i+1?"on":""}" data-a="tgN" data-v="${i+1}">${i+1} 人</button>`).join("")}</div>
      <span class="tg-lab">天數</span><div class="plans">${PLANS.map(x=>`<button class="plan ${T.plan===x.id?"on":""}" data-a="tgPlan" data-v="${x.id}"><b>${x.name}</b><span>每人 ${plPriceHtml(x)}</span></button>`).join("")}</div>
      <button class="btn btn-main btn-block" data-a="tgNext">選擇 ${T.n} 位成員</button><p class="buy-pts">目前積分 ${fmt(points())}</p></div></div>`,"buy"); return; }
  const sel=T.sel.filter(id=>A.includes(id)), tot=sel.reduce((n,id)=>n+planPts(id,pl),0), needNick=sel.some(id=>!(S.get(K.tieSet,{})[id]||{}).nickname);
  setLayer(`<div class="scrim" data-a="tCloseLayer"><div class="sheet tg-sh" role="dialog" aria-label="選擇成員"><div class="grab"></div>
    <div class="tg-hd"><button class="icon-btn" data-a="tgBack" aria-label="上一步">${I.back}</button><b>選 ${T.n} 位成員</b><span>${sel.length} / ${T.n}</span></div>
    <div class="tg-grid">${A.map(id=>{ const on=sel.includes(id), act=isActive(id); return `<button class="tg-m ${on?"on":""}" data-a="tgPick" data-v="${id}"><span class="av" style="background:${grad(MEMBERS[id].g)}">${mAvIn(id,"tie")}</span><b>${esc(stageNm(id))}</b><small>${act?"訂閱中":""}</small><i>${on?"✓":""}</i></button>`; }).join("")}</div>
    ${needNick&&sel.length?`<label class="buy-nick"><span>你的暱稱</span><input id="tgNick" maxlength="12" placeholder="輸入文字" value="${esc(T.nick||"")}"></label>`:""}
    <button class="btn btn-main btn-block" data-a="tgBuy" ${sel.length===T.n?"":"disabled"}>${sel.length===T.n?(tot?`用 ${fmt(tot)} 積分購買（${pl.name}）`:"免費訂閱"):`還要再選 ${T.n-sel.length} 位`}</button><p class="buy-pts">目前積分 ${fmt(points())}</p></div></div>`,"buy"); }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!/^tg[A-Z]/.test(t.dataset.a)) return; e.stopImmediatePropagation(); const T=ui.tg; if(!T) return; const a=t.dataset.a;
  const keepNick=()=>{ const n=document.getElementById("tgNick"); if(n) T.nick=n.value; };
  if(a==="tgN"){ T.n=+t.dataset.v; T.sel=T.sel.slice(0,T.n); tgSheet(); return; }
  if(a==="tgPlan"){ T.plan=t.dataset.v; tgSheet(); return; }
  if(a==="tgNext"){ T.step=2; tgSheet(); return; }
  if(a==="tgBack"){ keepNick(); T.step=1; tgSheet(); return; }
  if(a==="tgPick"){ keepNick(); const id=t.dataset.v, i=T.sel.indexOf(id); if(i>=0) T.sel.splice(i,1); else if(T.sel.length<T.n) T.sel.push(id); else { T.sel.shift(); T.sel.push(id); } tgSheet(); return; }
  if(a==="tgBuy"){ keepNick(); const pl=PLANS.find(x=>x.id===T.plan)||PLANS[1], sel=T.sel; if(sel.length!==T.n) return; const tot=sel.reduce((n,id)=>n+planPts(id,pl),0);
    if(points()<tot){ toast("積分不足，先補充積分吧"); return; }
    const nick=(T.nick||"").trim(); if(sel.some(id=>!(S.get(K.tieSet,{})[id]||{}).nickname)){ if(!nick){ toast("請先設定你的暱稱"); const n=document.getElementById("tgNick"); if(n) n.focus(); return; } if(nameBlock(nick)) return; }
    sel.forEach(id=>{ if(nick&&!(S.get(K.tieSet,{})[id]||{}).nickname) saveTieSet(id,{nickname:nick}); buyTie(id,pl.days,planPts(id,pl)); });
    const g=groupOf(T.gid); ui.tg=null; layer.innerHTML=""; render(); toast(`已訂閱 ${g?g.name:""} ${sel.length} 位成員的 TIE（${pl.name}）`); return; }
},true);
/* ===== 一位發表動畫：照各節目真的結算畫面（她給的影片）
   ・THE SHOW：黑底螢光綠，三組照片＋彩色名條，下面一行一行跳分數
   ・Show Champion：先 TOP 5，再「WHO'S CHAMPION」，兩組對決
   ・M COUNTDOWN：兩組照片中間大 VS，黃色名條，分數在中間
   ・Show! 音樂中心：白底三張卡，每張卡有封面、歌名、自己的細項
   ・人氣歌謠：上面三組封面，下面藍色表格，左邊寫項目和比重，最後跳「1位」
   分數照實（A）：每一項就是 App 裡真的數據照比重換算，不補、不平均 */
const MUR={ts:{n:3,max:10000,rows:[["音源＋專輯分數",[0,1]],["MV 讚數",[3]],["粉絲投票",[2]]]},
  sc:{n:2,max:10000,top5:1,rows:[["音源",[0]],["專輯",[1]],["粉絲投票",[2]],["MV 讚數",[3]]]},
  mcd:{n:2,max:11000,rows:[["音源分數",[0]],["專輯分數",[1]],["MV 讚數",[3]],["粉絲投票",[2]]]},
  mb:{n:3,max:10000,rows:[["音源＋專輯",[0,1]],["影片＋MV 讚數",[3]],["粉絲投票",[2]]]},
  ink:{n:3,max:11000,win1:1,rows:[["音源 55%",[0]],["MV 讚數 20%",[3]],["投票 15%",[2]],["專輯 10%",[1]]]}};
/* 照片格放什麼：音樂中心、人氣歌謠 → 專輯封面（沒有就 MV 縮圖）；THE SHOW、M COUNTDOWN、Show Champion → 結尾妖精（靜音循環）→ MV 縮圖 → 封面 */
function muRevealPic(s,show,wk){ const own=albCov(s.gid,s.title), mvT=(s.mv&&s.mv.thumb)||"", img=u=>`<img src="${esc(u)}" alt="">`, cov=()=>{ const h=songCover(s.gid,s.title); return /<img/.test(h)?h:""; };
  const gen=()=>muNpcCover((groupOf(s.gid)||{}).name||"",String(songName(s)).replace(/^.*《(.*)》$/,"$1"));   /* 什麼圖都還沒上傳：跟虛擬歌手一樣生成一張封面，不放字母色塊 */
  if(show==="mb"||show==="ink") return own?img(own):cov()||(mvT?img(mvT):gen());
  try{ const F=(S.get(FAIRY_KEY,{})||{})["clip|"+s.id]||{}, who=fairyWhoL(s.id,show,wk,true), k=who.find(m=>F[m]&&F[m].m)||Object.keys(F).find(m=>F[m]&&F[m].m); if(k){ const c=F[k]; return `<video class="mrv-fy" data-fy="${esc(c.m)}" ${c.th?`poster="${esc(c.th)}"`:""} muted loop playsinline webkit-playsinline autoplay></video>`; } }catch(e){}
  return mvT?img(mvT):own?img(own):cov()||gen(); }
/* 虛擬歌手的專輯封面：用名字決定固定的配色和版型，排得像真的封面（不要彩虹、不要大字母） */
const MU_NPC_PAL=[["#EDE6DA","#2A2622","#B5452F"],["#1F2A44","#E9D9B8","#E9B872"],["#F2D4D7","#4A2E36","#C26B7A"],["#D7E6DF","#1E3D36","#5E8C7D"],["#121214","#D8D6F2","#8D86E8"],["#F4EFE6","#1A1A1A","#2E5BFF"],["#2B1D2F","#F3D9E6","#E07AA8"],["#E4E9EE","#20262E","#7D93A8"]];
function muNpcCover(art,title){ const h=strHash(art+"|"+title), [bg,fg,ac]=MU_NPC_PAL[h%MU_NPC_PAL.length], v=(h>>>4)%4, t=esc(title||""), a=esc(art||"");
  return `<div class="mrv-npc v${v}" style="--bg:${bg};--fg:${fg};--ac:${ac}"><i></i><small>${a}</small><b>${t}</b></div>`; }
/* 一位感言：出道／回歸申請表裡填的（照歌名對；對不到就用這組最近一次填的） */
function muSpeech(s){ try{ const t=String(s.title||"").trim().toLowerCase(), eq=x=>String(x||"").trim().toLowerCase()===t;
  const L=[...getDebut().filter(x=>x.gid===s.gid).map(x=>({ok:eq(x.song)||eq((x.pr||{}).t2),at:x.day||0,v:(x.pr||{}).spk})),...getCbr().filter(x=>x.gid===s.gid).map(x=>({ok:eq(x.title)||eq((x.pr||{}).t2),at:x.day||0,v:(x.pr||{}).spk}))].filter(x=>String(x.v||"").trim());
  const h=L.find(x=>x.ok)||L.sort((a,b)=>b.at-a.at)[0]; return h?String(h.v).trim():""; }catch(e){ return ""; } }
function muRevealCands(show,wk){ const cf=MUR[show], {R,N}=muRankShown(show,wk,true), wid=(getMShow().wins[wk]||{})[show], W=msW(show), SP=MS_SP[show]||{view:1,album:1,vote:1,like:1};
  let C=R.map(x=>{ const s=x.s, g=groupOf(s.gid)||{}; return {name:songName(s).replace(/^.*《(.*)》$/,"$1"),art:g.name||"",cov:muRevealPic(s,show,wk),spk:muSpeech(s),gid:s.gid,total:x.sc.total,p:[x.sc.views*W.view,x.sc.album*W.album,x.sc.votes*W.vote,x.sc.likes*W.like],win:s.id===wid}; })
    .concat((N||[]).map(x=>({name:x.title,art:x.name,cov:muNpcCover(x.name,x.title),total:x.total,p:[SP.view,SP.album,SP.vote,SP.like].map((r,i)=>r*(1+((strHash(x.name+i)%30)-15)/100)),win:false})));
  C.sort((a,b)=>(b.win-a.win)||(b.total-a.total)); const pool=C.slice(0,Math.max(5,cf.n)); C=C.slice(0,cf.n); const top=Math.max(1,...C.map(c=>c.total));
  C.forEach(c=>{ const T=Math.round(c.total/top*cf.max*.9), ps=c.p.reduce((a,b)=>a+b,0)||1; c.v=c.p.map(x=>Math.round(x/ps*T)); c.rv=cf.rows.map(([,ix])=>ix.reduce((n,i)=>n+c.v[i],0)); c.T=c.rv.reduce((a,b)=>a+b,0); });
  return {C,pool}; }
function muRevealOpen(show,wk){ const cf=MUR[show]; if(!cf) return; wk=wk||curWeek(); const {C,pool}=muRevealCands(show,wk); if(!C.length) return;
  const best=Math.max(...C.map(c=>c.T)), ord=[...C].sort((a,b)=>strHash(a.name)-strHash(b.name)), hasW=C.some(c=>c.win), wn=c=>(hasW?c.win:c.T===best)?" win":"", R=cf.rows;   /* 一位照正式結算的結果（管理員手動改過也照那個），沒有紀錄才看分數 */
  const ph=c=>`<div class="mrv-ph" style="--hu:${strHash(c.art+c.name)%360}">${c.cov||`<span>${esc((c.art||"?").slice(0,1))}</span>`}</div>`;
  const em=(c,i)=>`<em data-to="${c.rv[i]}" data-r="${i}" class="${wn(c)}">&nbsp;</em>`, tot=c=>`<strong data-to="${c.T}" class="${wn(c)}">&nbsp;</strong>`, cw=`<i class="mrv-crown">👑</i>`;
  let body="";
  if(show==="ts") body=`<div class="mrv-mq"><span>${"YOUR MOMENT. SET IN MOTION ✦ ".repeat(8)}</span></div><div class="mrv-tslogo">THE<br>SHOW.</div><h2 class="mrv-tsh">THE SHOW. CHOICE</h2>
    <div class="mrv-g3">${ord.map(c=>`<div class="mrv-tl${wn(c)}">${ph(c)}<b>${esc(c.art)}</b>${cw}</div>`).join("")}</div>
    ${R.map(([l],i)=>`<div class="mrv-row"><span>${l}</span><div class="mrv-g3">${ord.map(c=>em(c,i)).join("")}</div></div>`).join("")}<div class="mrv-g3 mrv-tot">${ord.map(tot).join("")}</div>`;
  else if(show==="mcd"){ const [a,b]=ord; body=`<i class="mrv-d d1"></i><i class="mrv-d d2"></i><i class="mrv-d d3"></i><i class="mrv-d d4">✕</i><div class="mrv-mclogo">M<br>COUNT<br>DOWN</div>
    <div class="mrv-mcf"><div class="mrv-tl${wn(a)}">${ph(a)}${cw}</div><div class="mrv-tl${wn(b)}">${ph(b)}${cw}</div><b class="mrv-vsb">VS</b></div>
    <div class="mrv-mcn">${[a,b].map(c=>`<div class="${wn(c)}"><b>${esc(c.art)}</b><small>${esc(c.name)}</small></div>`).join("")}</div>
    <div class="mrv-mct">${R.map(([l],i)=>`<div class="mrv-r">${em(a,i)}<span>${l}</span>${em(b,i)}</div>`).join("")}<div class="mrv-r t">${tot(a)}<span>最終合計</span>${tot(b)}</div></div>`; }
  else if(show==="ink") body=`<div class="mrv-ik"><div class="mrv-iklogo"><b>人氣<br>歌謠</b><u>1</u></div>${ord.map(c=>`<div class="mrv-tl${wn(c)}">${ph(c)}<p><b>${esc(c.art)}</b><small>${esc(c.name)}</small></p>${cw}</div>`).join("")}
    ${R.map(([l],i)=>`<span class="mrv-pill${i?"":" f"}">${l}</span>${ord.map(c=>em(c,i)).join("")}`).join("")}<span class="mrv-pill t">總分</span>${ord.map(tot).join("")}</div>`;
  else if(show==="mb") body=`<i class="mrv-d m1">♡</i><i class="mrv-d m2">♪</i><i class="mrv-d m3">☁</i><i class="mrv-d m4">♡</i><div class="mrv-mblogo">SHOW!<b>MUSIC CORE</b></div>
    <div class="mrv-g3">${ord.map(c=>`<div class="mrv-cd${wn(c)}">${ph(c)}<div class="mrv-cdn"><i>♪</i><p><b>${esc(c.name)}</b><small>${esc(c.art)}</small></p></div><div class="mrv-cdb">${R.map(([l],i)=>`<div><span>${l}</span>${em(c,i)}</div>`).join("")}</div><div class="mrv-cdb t"><div><span>最終合計</span>${tot(c)}</div></div>${cw}</div>`).join("")}</div>`;
  else { const [a,b]=ord; body=`<div class="mrv-sclogo">SHOW<br>CHAMPION</div><div class="mrv-sc2">${[a,b].map(c=>`<div class="mrv-tl${wn(c)}">${ph(c)}<b>${esc(c.name)}</b><small>${esc(c.art)}</small>${cw}</div>`).join("")}<b class="mrv-vsb">VS</b></div>
    <div class="mrv-sct">${R.map(([l],i)=>`<div class="mrv-r">${em(a,i)}<span>${l}</span>${em(b,i)}</div>`).join("")}<div class="mrv-r t">${tot(a)}<span>TOTAL</span>${tot(b)}</div></div>`; }
  const intro=cf.top5?`<div class="mrv-top5"><div class="mrv-t5p"><h3>TOP ${Math.min(5,pool.length)}</h3><div>${pool.slice(0,5).map(c=>`<div class="mrv-tl">${ph(c)}<b>${esc(c.name)}</b><small>${esc(c.art)}</small></div>`).join("")}</div></div><b class="mrv-who">WHO'S<br>CHAMPION?</b></div>`:"";
  /* MC 字卡：本月被選上的 MC（藝人名字）；沒有就請虛擬團體的成員或 SOLOIST 主持。點字卡＝推進下一步 */
  const mon=monthKey(showEndTs(show,wk)), MCI=((getMShow().mc||{})[mon]||{})[show]||[], NPN=["Jiwoo","Hana","Yuna","Seri","Rina","Doyun","Minseo","Haeun"], h0=strHash(show+mon);
  const mcs=MCI.filter(m=>MEMBERS[m]).map(m=>artName(m,"feed")); if(!mcs.length){ const [g1]=npcSongs()[h0%npcSongs().length], [g2]=npcSongs()[(h0>>>3)%npcSongs().length]; mcs.push(`${g1} ${NPN[h0%NPN.length]}`); if(g2!==g1) mcs.push(`${g2} ${NPN[(h0>>>5)%NPN.length]}`); }
  if(mcs.length<2){ const ug=new Set(mcs.map(x=>x.split(" ")[0])), g=npcSongs().map(x=>x[0]).find((x,i)=>!ug.has(x)&&i>=h0%npcSongs().length)||npcSongs().map(x=>x[0]).find(x=>!ug.has(x)); mcs.push(`${g} ${NPN[(h0>>>7)%NPN.length]}`); }   /* 打歌節目一定是兩位 MC：只排了一位就補一位虛擬團體成員 */
  const mcMine=!!(wc0=>wc0&&MCI.some(m=>MEMBERS[m]&&MEMBERS[m].group===wc0.gid))(C.find(c=>(C.some(x=>x.win)?c.win:c.T===Math.max(...C.map(y=>y.T))))||C[0]);   /* MC 的團拿一位：流程一樣，只是獎盃從 MC 字卡傳過去 */
  const wc=C.find(c=>(C.some(x=>x.win)?c.win:c.T===best))||C[0], shn=(SHOWS.find(x=>x.id===show)||{}).name||cf.t||"";
  const rl=l=>l.replace(/\s*\d+%$/,""), wn2=c=>`${c.art}《${c.name}》`;
  const mcCard=`<button class="mrv-mc" data-a="mrvNext" aria-label="下一步"><span class="mrv-mcnm">MC ${esc(mcs[0])}</span><b class="mrv-mct2">&nbsp;</b><small class="mrv-mch">點字卡繼續 ▸</small></button>`;
  const w=document.createElement("div"); w.className=`mrv dk-keep-mrv s-${show}${cf.top5?" pre":""}`;
  w.innerHTML=`${intro}<div class="mrv-in">${body}${cf.win1?`<div class="mrv-1">1<small>位</small></div>`:""}${mcCard}</div><div class="mrv-cf"></div>`;
  document.body.appendChild(w); requestAnimationFrame(()=>w.classList.add("in")); w.querySelectorAll("video[data-fy]").forEach(v=>{ const m=v.dataset.fy, put=u=>{ if(u&&v.isConnected){ v.src=u; v.play().catch(()=>{}); } }; if(typeof memBlobs!=="undefined"&&memBlobs[m]) put(URL.createObjectURL(memBlobs[m])); else mediaSrc(m).then(put).catch(()=>{}); });
  const ok=()=>w.isConnected, set=(el,n)=>{ el.textContent=fmt(n); }, say=t=>{ const e=w.querySelector(".mrv-mct2"); if(e){ e.textContent=t; e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); } };
  const cnt=(el,ms)=>{ const to=+el.dataset.to, t0=performance.now(); el.classList.add("on"); const f=t=>{ if(el.dataset.fin){ set(el,to); return; } const k=Math.min(1,(t-t0)/ms); set(el,Math.round(to*(1-Math.pow(1-k,3)))); if(k<1&&ok()) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const finRow=i=>w.querySelectorAll(`em[data-r="${i}"]`).forEach(e=>{ e.dataset.fin=1; e.classList.add("on"); set(e,+e.dataset.to); });
  let iv=null; const S=()=>[...w.querySelectorAll("strong")];
  /* 流程：每一步有自己的停留時間；點字卡就直接跳下一步（前一步的數字立刻跑完） */
  /* 流程照真的節目：開場 → TOP5（Show Champion）→ 一組一組介紹候補 → 一項一項公布分數 → 加總 → 揭曉 → 恭喜 → 得獎感言 → 下週見
     兩位 MC 輪流講（只有一位就一個人講完） */
  const steps=[]; let sp=0; const st=(ms,line,fn)=>steps.push({ms,fn:fn||(()=>{}),line,who:mcs[(sp++)%mcs.length]});
  const hl=c=>{ w.querySelectorAll(".mrv-hl").forEach(e=>e.classList.remove("mrv-hl")); if(c==null) return; const k=ord.indexOf(c); const cols=w.querySelectorAll(".mrv-g3>.mrv-tl,.mrv-mcf>.mrv-tl,.mrv-ik>.mrv-tl,.mrv-g3>.mrv-cd,.mrv-sc2>.mrv-tl"); if(cols[k]) cols[k].classList.add("mrv-hl"); };
  if(cf.top5){ st(2400,`大家好～這裡是 ${shn}！現在公布本週一位！`); st(2600,`先來看看這週的 TOP ${Math.min(5,pool.length)}！`);   /* TOP 板總共停 5 秒 */ st(2800,`那麼…誰會是這週的 Champion 呢？`,()=>w.classList.add("who")); }
  else { st(2800,`大家好～這裡是 ${shn}！`); st(2800,`今天的舞台也全部結束了，現在是公布本週一位的時間！`); }
  st(2600,`這週的一位候補有 ${ord.length} 組！`,()=>{ w.classList.remove("pre"); });
  ord.forEach((c,k)=>st(2600,`${k===0?"第一組":k===1?"第二組":"第三組"}是 ${wn2(c)}！`,()=>hl(c)));
  st(2400,`那我們來看看分數吧！`,()=>hl(null));
  R.forEach(([l],i)=>st(2800,i?`接著是${rl(l)}！`:`首先是${rl(l)}！`,()=>{ for(let k=0;k<i;k++) finRow(k); w.querySelectorAll(`em[data-r="${i}"]`).forEach(e=>cnt(e,900)); }));
  st(2600,`加上所有分數之後…`,()=>{ R.forEach((r,k)=>finRow(k)); });
  st(3400,`本週 ${shn} 的一位是——`,()=>{ w.classList.add("sus"); S().forEach(e=>e.classList.add("on")); clearInterval(iv); iv=setInterval(()=>{ if(!ok()){ clearInterval(iv); return; } S().forEach(e=>set(e,Math.round(+e.dataset.to*(.55+Math.random()*.6)))); },70); });
  st(3200,`${wn2(wc)}！恭喜！💜`,()=>{ clearInterval(iv); S().forEach(e=>{ e.classList.add("on"); set(e,+e.dataset.to); }); w.classList.remove("sus"); w.classList.add("done"); w.querySelector(".mrv-cf").innerHTML=Array.from({length:70},(_,k)=>`<i style="left:${(k*37)%100}%;animation-delay:${(k%14)*.07}s;background:${["#FFD54A","#FF6FB1","#7C8CFF","#fff","#C6F432"][k%5]}"></i>`).join(""); });
  if(mcMine){ const f0=steps[steps.length-1].fn; steps[steps.length-1].fn=()=>{ f0(); setTimeout(()=>{ if(!ok()) return; const a=w.querySelector(".mrv-mc"), b=w.querySelector(".mrv-g3>.win,.mrv-mcf>.win,.mrv-ik>.win,.mrv-sc2>.win")||w.querySelector(".win"); if(!a||!b) return; const r1=a.getBoundingClientRect(), r2=b.getBoundingClientRect(), t=document.createElement("i"); t.className="mrv-pass"; t.textContent="🏆"; t.style.left=(r1.left+r1.width*.75)+"px"; t.style.top=(r1.top+6)+"px"; w.appendChild(t);
    const dx=r2.left+r2.width/2-(r1.left+r1.width*.75), dy=r2.top+r2.height*.35-(r1.top+6); try{ t.animate([{transform:"translate(-50%,-50%) scale(.6)",opacity:0},{transform:"translate(-50%,-50%) scale(1.25)",opacity:1,offset:.18},{transform:`translate(calc(-50% + ${dx*.5}px),calc(-50% + ${dy*.5-60}px)) scale(1.4) rotate(-12deg)`,offset:.6},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(0)`,opacity:1}],{duration:1300,easing:"cubic-bezier(.3,.7,.3,1)",fill:"forwards"}).onfinish=()=>{ b.classList.add("mrv-got"); setTimeout(()=>t.remove(),900); }; }catch(e){ t.remove(); } },900); }; }
  st(3000,`請 ${wc.art} 跟粉絲們說幾句得獎感言吧！`);
  if(wc.spk){ st(Math.min(9000,2600+wc.spk.length*90),`「${wc.spk}」`,()=>{ const n=w.querySelector(".mrv-mcnm"), c=w.querySelector(".mrv-mc"); if(n) n.textContent=`🏆 ${wc.art}`; if(c) c.classList.add("spk"); }); steps[steps.length-1].who=null;
    st(2400,`謝謝 ${wc.art}！再次恭喜！`,()=>{ const c=w.querySelector(".mrv-mc"); if(c) c.classList.remove("spk"); }); }
  st(0,`我們下週見～ 👋`,()=>{ const h=w.querySelector(".mrv-mch"); if(h) h.textContent="點任何地方關閉"; });
  let cur=-1, tm=null; const go=()=>{ clearTimeout(tm); if(!ok()||cur>=steps.length-1) return; cur++; const x=steps[cur]; x.fn(); if(x.line) say(x.line); { const n=w.querySelector(".mrv-mcnm"); if(n&&x.who) n.textContent="MC "+x.who; } if(cur<steps.length-1) tm=setTimeout(go,x.ms); };
  w._next=go; w._done=()=>cur>=steps.length-1; go();
  try{ localStorage.setItem("hc_mur_"+wk+"_"+show,"1"); }catch(e){} }
/* 一位剛公布、這支手機還沒看過 → 打開打歌頁時自動播一次 */
function muRevealAuto(){ try{ if(document.querySelector(".mrv")) return; for(const wk of [curWeek(),shiftWeek(curWeek(),-1)]){ const W=getMShow().wins[wk]||{}; for(const sh of SHOWS){ if(W[sh.id]&&showEnded(sh.id,wk)&&!localStorage.getItem("hc_mur_"+wk+"_"+sh.id)&&Date.now()-showEndTs(sh.id,wk)<3*864e5){ muRevealOpen(sh.id,wk); return; } } } }catch(e){} }
/* 發表完以後，點畫面任何地方都能關掉（還沒發表完就點字卡推進） */
document.addEventListener("click",e=>{ const w=e.target.closest&&e.target.closest(".mrv"); if(!w||e.target.closest('[data-a="mrvNext"]')) return; if(w._done&&w._done()) w.remove(); },true);
/* 跳出 App 再回來：iPhone 會把靜音循環的影片（結尾妖精等）停住，回來時重新播放 */
{ const wake=()=>{ if(document.hidden) return; [0,400,1200].forEach(ms=>setTimeout(()=>{
    document.querySelectorAll("video[autoplay][loop]:not(.sn-vid)").forEach(v=>{ if(v.paused&&v.isConnected){ v.muted=true; if(v.readyState===0&&v.src) v.load(); v.play().catch(()=>{}); } });
    const v=document.querySelector(".sn-svid"); if(v&&v.paused&&!v.ended&&v.src&&!document.querySelector(".sn-stpop")) v.play().catch(()=>{ v.muted=true; v.play().catch(()=>{}); });   /* 限時動態影片也一樣 */
  },ms)); };
  document.addEventListener("visibilitychange",wake); window.addEventListener("pageshow",wake); window.addEventListener("focus",wake); }
