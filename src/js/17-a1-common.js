/* HAECHU｜點擊動作 */
/* =========================================================
   點擊動作（一般、出道、抽卡）：從 10-點擊互動.js 的大 switch 搬出來，內容沒改
   回傳 CLICK_NO＝這裡沒有這個動作，交給下一份
   ========================================================= */
function clickGen(a,t,e,r){ switch(a){
    case "tryGo": tryOpen(t.dataset.v); break;
    case "tryX": tryClose(); break;
    case "tryCol": { TRY.col=t.dataset.v; SEA.color=TRY.col; try{ TRY.ls&&TRY.ls.set("glow",TRY.col); }catch(e){} document.querySelectorAll(".try-cols button").forEach(b=>b.classList.toggle("on",b===t)); const st=layer.querySelector(".try-stage"); if(st){ st.dataset.glow=TRY.col; st.querySelector(".cc-sky").style.background=`radial-gradient(120% 70% at 50% 105%,${TRY.col}66,transparent 60%),radial-gradient(80% 50% at 50% -10%,${TRY.col}33,transparent 70%),linear-gradient(#0B0820,#140B2E 55%,#1E0F3A)`; st.querySelector(".b1").style.background=`linear-gradient(${TRY.col}aa,transparent 75%)`; } break; }
    case "tryFlip": tryFlip(); break;
    case "tryPal": TRY.pal=+t.dataset.v; document.querySelectorAll(".try-pal button").forEach(b=>b.classList.toggle("on",b===t)); TRUCK3D.set(tryDeco()); break;
    case "trySend": TRUCK3D.drive&&TRUCK3D.drive(); clearTimeout(TRY.tm); TRY.tm=setTimeout(()=>{ if(TRY.k==="truck") tryOpen("end"); },2600); t.disabled=true; break;
    case "tryJoin": tryJoin(); break;
    case "authMode": ui.authMode=t.dataset.v; ui.auIn=1; ui.loginErr=""; render(); break;
    case "fill": if(ui.authMode==="reg"){ ui.authMode="login"; render(); } document.getElementById("em").value=t.dataset.e; document.getElementById("pw").value=t.dataset.p; break;
    case "back": navBack(); break;
    case "tab": if(isUni()&&t.classList.contains("nav-btn")&&session().role==="admin"){ const h=UNI_ATABGO[t.dataset.v]||"#/admin"; navRoot(h); window.scrollTo(0,0); break; }
      if(isUni()&&t.classList.contains("nav-btn")&&session().role==="fan"){ ui.feedTab="feed"; ui.meSec=null; ui.shopG=null; ui.srch=null; const h=UNI_ROUTE[t.dataset.v]||"#/fan"; navRoot(h); window.scrollTo(0,0); break; }
      if(t.dataset.v==="sns"){ ui.srch=null; navTo("#/"+(session().role==="artist"?"artist":"fan")+"/sns"); window.scrollTo(0,0); break; }   /* SNS：自己一頁（自己的分頁列），從導覽列直接跳過去 */
      ui.feedTab="feed"; ui.meSec=null; ui.shopG=null; ui.srch=null; if((t.dataset.v==="whisper"||t.dataset.v==="live")&&session().role==="artist") ui.scrollChat=true; go(session().role,null,t.dataset.v==="home"?null:t.dataset.v); window.scrollTo(0,0); break;
    case "ft": ui.feedTab=t.dataset.v; render(); window.scrollTo(0,0); break;
    case "sf": ui.selectFilter=t.dataset.v; render(); break;
    case "sqClear": ui.selectQuery=""; render(); { const i=document.getElementById("sq"); if(i) i.focus(); } break;
    case "pick": { const id=t.dataset.id; ui.selectDraft.has(id)?ui.selectDraft.delete(id):ui.selectDraft.add(id); render(); break; }
    case "saveSelect": {
      const first=!followed().length||!selDoneFor(); { const d=S.get(K.selDone,{}); d[(session()||{}).email||""]=true; S.set(K.selDone,d); }
      S.set(K.fanArtists,[...ui.selectDraft]); ui.selectDraft=null; ui.selectQuery="";
      if(first){ go("fan"); toast(`已加入 ${followed().length} 個社群`); } else { navBack(); toast("已更新追蹤"); }
      break; }
    case "openNotifs": {
      markAllRead(); ui.notifFilter="all"; ui.pinIdx=0; go("fan","notifications"); window.scrollTo(0,0); break; }
    case "nf": ui.notifFilter=t.dataset.v; render(); break;
    case "settings": openSettings(); break;
    case "toggleSet": { const s=getSettings(); s[t.dataset.k]=!s[t.dataset.k]; S.set(K.settings,s); t.setAttribute("aria-checked",s[t.dataset.k]); e.stopPropagation(); return; }
    case "closeLayer": if(e.target===t||t.tagName==="BUTTON") layer.innerHTML=""; break;
    case "openPost": if(t.dataset.id){
      if(t.dataset.c){ ui.feedTab="feed"; go("fan"); const c0=S.get(K.comments,[]).find(x=>x.id===t.dataset.c); if(c0&&c0.author!=="artist"){ ui.sheet={postId:t.dataset.id,focusC:t.dataset.c,cid:t.dataset.c}; renderComments(true); } else openComments(t.dataset.id,{focusC:t.dataset.c}); }
      else { ui.feedTab="feed"; ui.focusPost=t.dataset.id; ui.expanded.add(t.dataset.id); go("fan"); } } break;
    case "comments": ui.cDraft=""; openComments(t.dataset.id); break;
    case "ptOrig": { ui.ptOrig=ui.ptOrig||new Set(); const id=t.dataset.id; if(ui.ptOrig.has(id)) ui.ptOrig.delete(id); else ui.ptOrig.add(id); const p=getPosts().find(x=>x.id===id); const el=document.querySelector(`[data-ptx="${id}"]`); if(p&&el){ const cl=el.classList.contains("clamp"); t.remove(); el.outerHTML=postTextHtml(p,false,cl); } break; }
    case "replyTo": ui.cDraft=""; ui.sheet.replyTo=t.dataset.c; renderComments(true); break;
    
    case "openLive": { const id=t.dataset.lv||t.dataset.id; const l=getLive(id); if(l){ ui.lDraft=""; ui.endFor=null; if(!l.endTs){ logSelf("live",l.member,`你加入了 ${artName(l.member,"live")} 的文字直播間 🎥`,{liveId:l.id}); } navTo((l.endTs?"#/fan/replay?id=":"#/fan/live?id=")+id); } else toast("這場直播已不存在"); break; }
    case "openReplay": case "openReplayArt": ui.rpArt=a==="openReplayArt"; layer.innerHTML=""; navTo("#/"+session().role+"/replay?id="+t.dataset.id); window.scrollTo(0,0); break;
    case "tkDown": { const b=document.getElementById("cmTick"); if(b) b.scrollTo({top:b.scrollHeight,behavior:"smooth"}); t.hidden=true; ui.tkUnseen=0; break; }
    case "rpMode": { const to=t.dataset.v==="art"; if(to===!!ui.rpArt) break; segSwitch(t,()=>{ ui.rpArt=to; },to?1:-1); break; }
    case "remind": { const on=toggleRemind(t.dataset.id); if(on===null) break; const y=window.scrollY; render(); window.scrollTo(0,y); toast(on?"開播時會提醒你 ⏰":"已取消提醒"); break; }
    case "addPlan": { const ti=document.getElementById("ptitle").value.trim(), wh=document.getElementById("pwhen").value; if(!ti){ toast("請先輸入直播標題"); break; }
      const ts=new Date(wh).getTime(); if(!ts||ts<Date.now()){ toast("請選一個之後的時間"); break; }
      /* 12/15 跟開播一樣，公布前先確認 */ const m=MEMBERS[session().member], g=m&&groupOf(m.group); ui.planPend={ti,ts};
      tieModal("確定公布預告？",`<span class="pt-cfl"><span class="pt-cf"><b>標題</b><span>${esc(ti)}</span></span><span class="pt-cf"><b>時間</b><span>${fsWhen(ts)}</span></span><span class="pt-cf"><b>誰會看到</b><span>追蹤 ${esc(g?g.name:"你")} 的粉絲（MEET「即將開播」）</span></span></span>`,`<button class="t-mbtn" data-a="planOpen">再改改</button><button class="t-mbtn main" data-a="addPlanOk">公布</button>`); break; }
    case "addPlanOk": { const pp=ui.planPend; ui.planPend=null; layer.innerHTML=""; if(!pp) break; addPlan(session().member,pp.ti,pp.ts); render(); openPlanSheet(); toast("已公布預告，粉絲可以按提醒我了"); break; }
    case "cfBdSave": { const v=String((document.getElementById("cfBdIn")||{}).value||"").trim().replace(/[\/月.]/g,"-").replace(/日$/,""), m=/^(\d{1,2})-(\d{1,2})$/.exec(v); if(!m||+m[1]<1||+m[1]>12||+m[2]<1||+m[2]>31){ toast("照「月-日」填，例：3-31"); break; } const all=S.get(K.bdays,{}); all[t.dataset.v]=`${+m[1]}-${+m[2]}`; S.set(K.bdays,all); render(); toast("生日存好了"); break; }
    case "planOpen": openPlanSheet(); break;
    case "delPlan": ask("要刪除這個直播預告嗎？",()=>{ delPlan(t.dataset.id); render(); openPlanSheet(); toast("已刪除預告"); }); break;
    case "hostReplyTo": { const l=myLive(session().member); if(!l) break; const i=+t.dataset.i, x=l.msgs[i]; if(!x) break;
      ui.hostReply=ui.hostReply&&ui.hostReply.i===i?null:{i,name:x.name||"粉絲",text:x.text,from:x.from,by:x.by,ts:x.ts};
      { const hs=document.getElementById("hostFeed"), hy=hs?hs.scrollTop:0; render(); const h2=document.getElementById("hostFeed"); if(h2) h2.scrollTop=hy; }
      if(ui.hostReply){ const n=document.getElementById("lin"); if(n) n.focus({preventScroll:true}); } break; }
    case "hostReplyX": { ui.hostReply=null; const hs=document.getElementById("hostFeed"), hy=hs?hs.scrollTop:0; render(); const h2=document.getElementById("hostFeed"); if(h2) h2.scrollTop=hy; break; }
    case "meetBack": ui.justEnded=t.dataset.id; ui.endFor=null; go("fan",null,"live"); window.scrollTo(0,0); break;
    case "justClose": ui.justEnded=null; render(); break;
    case "focInfo": { const sc=getSched(); tieModal("資訊面板",`<span class="info-row"><em>本週階段</em>${esc(sc.stage)}</span>${SHOWS.map(x=>`<span class="info-row"><em>${x.name}</em>${showEndTxt(x.id)} 結束</span>`).join("")}`,`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`); break; }
    
    case "askOk": { const f=ui.askFn; ui.askFn=null; askClose(); if(f) f(); break; }
    case "askX": if(e.target===t||t.tagName==="BUTTON"){ ui.askFn=null; askClose(); } break;
    case "a2h": openA2H(); break;
    case "tAttach": openAttach(); break;
    case "tQuota": quotaBar(); break;
    case "rsColor": ui.rsColor=+t.dataset.v; { const y=window.scrollY; const n=(document.getElementById("rgName")||{}).value; render(); window.scrollTo(0,y); const i=document.getElementById("rgName"); if(i&&n) i.value=n; } break;
    case "rsGroup": ui.rsGroup=t.dataset.v; { const y=window.scrollY, keep=["rmName","rmEmail"].map(id=>(document.getElementById(id)||{}).value||""); render(); window.scrollTo(0,y); ["rmName","rmEmail"].forEach((id,i)=>{ const el=document.getElementById(id); if(el) el.value=keep[i]; }); } break;
    case "rmEdit": { const id=t.dataset.v, m=MEMBERS[id]; if(!m) break; ui.rmEd=id; const cur=Object.keys(ACCOUNTS).find(e=>ACCOUNTS[e].member===id)||"", bd=(S.get(K.bdays,{})[id])||"";
      const opts=`<option value="">${cur?"解除綁定":"之後再選"}</option>`+(cur?`<option value="${esc(cur)}" selected>${esc(acctUser(cur))}・${esc(realName(cur)||ACCOUNTS[cur].name||"")}</option>`:"")+Object.entries(ACCOUNTS).filter(([e,a])=>e!==cur&&((a.role==="fan")||(a.role==="admin"&&!(a.member&&MEMBERS[a.member])))).map(([e,a])=>`<option value="${esc(e)}">${esc(acctUser(e))}・${esc(realName(e)||a.name||e)}</option>`).join("");
      tieModal(`編輯 ${esc(m.name)}`,"",`<span class="fs-f-lab">Teaser 照</span><div class="rg-ph"><span class="rg-ph-img tz" id="rmPhImg" style="background:${grad(m.g)}">${teaserIn(id)}</span><span class="rg-ph-r"><span class="rg-ph-b"><button class="btn btn-soft btn-sm" data-a="rmPhPick" id="rmPhBtn">${mPhoto(id)?"更換":"上傳"}</button><button class="btn btn-soft btn-sm" data-a="rmPhDel">移除</button></span></span></div><span class="fs-f-lab">藝名</span><input id="rmEdName" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(m.name)}"><span class="fs-f-lab">生日（月-日）</span><input id="rmEdBday" class="a-nick-in" maxlength="5" placeholder="輸入文字" value="${esc(bd)}"><span class="fs-f-lab">用哪個帳號登入</span><select id="rmEdAcc" class="a-nick-in">${opts}</select><button class="t-mbtn main" data-a="rmEditOk">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "rmEditOk": { const id=ui.rmEd, m=MEMBERS[id]; if(!m) break; const nm=((document.getElementById("rmEdName")||{}).value||"").trim(), bd=((document.getElementById("rmEdBday")||{}).value||"").trim(), acc=((document.getElementById("rmEdAcc")||{}).value||"").trim().toLowerCase();
      if(!nm){ toast("請輸入藝名"); break; } if(nameBlock(nm)) break; if(bd&&!/^\d{1,2}-\d{1,2}$/.test(bd)){ toast("生日請用 月-日，例如 3-21"); break; }
      const g=groupOf(m.group); saveRoster(r=>{ if(r.members[id]) r.members[id].name=nm; if(g&&g.solo){ const x=(r.groups||[]).find(y=>y.id===g.id); if(x) x.name=nm; } }); m.name=nm; if(g&&g.solo) g.name=nm;
      { const all=S.get(K.bdays,{}); if(bd) all[id]=bd; else delete all[id]; S.set(K.bdays,all); }
      const cur=Object.keys(ACCOUNTS).find(e=>ACCOUNTS[e].member===id)||""; if(acc!==cur){ if(cur) unbindArtist(cur); if(acc) bindArtist(acc,id); }
      layer.innerHTML=""; lsRerender(); toast("已儲存"); break; }
    case "rgEdit": { const g=groupOf(t.dataset.v); if(!g) break; ui.rgEd=g.id; ui.rgEdC=g.g; ui.rgEdCo=g.co||""; rgEditOpen(); break; }
    case "rgEdCo": { const n=(document.getElementById("rgEdName")||{}).value, it=(document.getElementById("rgEdIntro")||{}).value; ui.rgEdCo=ui.rgEdCo===t.dataset.v?"":t.dataset.v; rgEditOpen(n,it); break; }
    case "rgEdColor": { const n=(document.getElementById("rgEdName")||{}).value, it=(document.getElementById("rgEdIntro")||{}).value; ui.rgEdC=+t.dataset.v; rgEditOpen(n,it); break; }
    case "rgPhPick": { const gid=ui.rgEd, n=(document.getElementById("rgEdName")||{}).value, it=(document.getElementById("rgEdIntro")||{}).value; const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const f=await cropImg(f0,{ratio:CROP_COVER}); if(!f) return; try{ const b=await shrinkImg(f,1440); GPREV[gid]=URL.createObjectURL(b); rgEditOpen(n,it); { const y=window.scrollY; render(); window.scrollTo(0,y); } toast("出道／回歸照換好了");
        const url=(HB_ON&&await hbImgUrl("gph_"+gid+"_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); });
        imgSwap(url,()=>{ const M={...(S.get(K.gPhoto,{})||{})}; const old=M[gid]; if(old!==url) mediaDel(old); M[gid]=url; try{ S.set(K.gPhoto,M); }catch(e){ toast("圖片太大，存不下來"); return; } delete GPREV[gid]; if(!layer.innerHTML){ const y=window.scrollY; render(); window.scrollTo(0,y); } }); }catch(e){ toast("這張圖讀不出來"); } }; pickClick(inp); break; }
    case "rgPhDel": { const gid=ui.rgEd, n=(document.getElementById("rgEdName")||{}).value, it=(document.getElementById("rgEdIntro")||{}).value; delete GPREV[gid]; const M={...(S.get(K.gPhoto,{})||{})}; mediaDel(M[gid]); delete M[gid]; S.set(K.gPhoto,M); rgEditOpen(n,it); break; }
    case "rgEditOk": { const g=groupOf(ui.rgEd); if(!g) break; const nm=((document.getElementById("rgEdName")||{}).value||"").trim(); if(!nm){ toast(g.solo?"請輸入藝名":"請輸入團名"); break; } if(nameBlock(nm)) break;
      if(GROUPS.some(x=>x.id!==g.id&&x.name===nm)){ toast("已經有這個名字了"); break; } const c=ui.rgEdC??g.g, itr=((document.getElementById("rgEdIntro")||{}).value||"").trim();
      const co=ui.rgEdCo??(g.co||""); saveRoster(r=>{ const x=(r.groups||[]).find(y=>y.id===g.id); if(x){ x.name=nm; x.g=c; if(co) x.co=co; else delete x.co; if(itr) x.intro=itr; else delete x.intro; } if(r.members[g.id+"_o"]) r.members[g.id+"_o"].name=nm+" 官方"; if(g.solo) Object.keys(r.members).forEach(k=>{ if(r.members[k].group===g.id&&!r.members[k].official) r.members[k].name=nm; }); });
      g.name=nm; g.g=c; if(co) g.co=co; else delete g.co; if(itr) g.intro=itr; else delete g.intro; if(MEMBERS[g.id+"_o"]) MEMBERS[g.id+"_o"].name=nm+" 官方"; if(g.solo) Object.keys(MEMBERS).forEach(k=>{ if(MEMBERS[k].group===g.id&&!MEMBERS[k].official) MEMBERS[k].name=nm; });
      layer.innerHTML=""; lsRerender(); toast("已儲存"); break; }
    case "debutAsk": { if(svDbLock()){ tieModal("選秀參賽中",`<p class="fy-info">你正在參加《PRODUCE DAY》，選秀期間不能另外申請出道。<br>選上出道組會跟著選秀一起出道；這一季沒晉級的話，就可以自己申請。</p>`,`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`); break; } const d=myDebut();
      { const T=dbtMine(); if(T&&!(d&&d.tm!==T.id&&/^(wait|pre)$/.test(d.status))){ location.hash=DBT_PATH; break; } }   /* 12/23 有團隊（或收到邀請）→ 團隊頁 */
      if(d&&d.status==="pre"){ tieModal("出道預告",`<span class="info-row"><em>藝名</em>${esc(d.name)}</span><span class="info-row"><em>出道日</em>${mdTxt(d.day)}（D-${dLeft(d.day)}）</span><span class="fs-f-lab">延期到</span><input id="dbLaterIn" class="a-nick-in" type="date" min="${ymdIn(d.day+864e5)}" value="${ymdIn(d.day+864e5)}">`,`<button class="t-mbtn" data-a="dbLater" data-v="${d.id}">延期</button><button class="t-mbtn main" data-a="tCloseLayer">好</button>`); break; }
      if(d&&d.status==="wait"){ tieModal("申請出道",`<span class="info-row"><em>${d.kind==="group"?"團名":"藝名"}</em>${esc(d.name)}</span>${d.co?`<span class="info-row"><em>公司</em>${esc(d.co)}</span>`:""}<span class="info-row"><em>狀態</em>審核中</span>${dbMedia(d)}`,`${d.email===myEmail()?`<button class="t-mbtn" data-a="debutCancel" data-v="${d.id}">撤回申請</button>`:""}<button class="t-mbtn main" data-a="tCloseLayer">好</button>`); hydrateMedia(layer); break; }
      { const need=LV_TBL[1][1][0]-points(); if((!d||d.status==="no")&&need>0){ tieModal("還不能申請出道",`<p class="fy-info">等級到 <b>R1</b>（${fmt(LV_TBL[1][1][0])} 積分）才能申請出道。<br>現在還差 <b>${fmt(need)}</b> 積分，繼續加油 💜</p>`,`<button class="t-mbtn main" data-a="tCloseLayer">好</button>`); break; } }   /* 沒到 R1 不能申請 */
      if(d&&d.status==="no"){ debutForm(); break; }
      tieModal("申請出道",`<p class="fy-info">要自己出道，還是跟朋友組團？<br>組團的話先建立團隊、邀請團員，大家一起填申請，最後由你送出。</p>`,`<button class="t-mbtn" data-a="dbtSolo">SOLO 出道</button><button class="t-mbtn main" data-a="dbtNew">組團出道（邀請團員）</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "npcPh": { if(!isAdminAcct()) break; const [k,id]=String(t.dataset.v).split("|"), inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const c=await cropImg(f0,{ratio:k==="g"?1.5:k==="o"?.75:1,max:1200}); if(!c) return; toast("上傳中…");
        try{ const b=await shrinkImg(c,k==="g"?1200:800), url=HB_ON?await hbImgUrl("npc_"+Date.now().toString(36)+".jpg",b):null; if(!url){ toast("上傳失敗，再試一次"); return; }
          if(k==="g"){ const G={...(S.get(K.gPhoto,{})||{})}; G[id]=url; S.set(K.gPhoto,G); } else { const M={...(S.get(K.mPhoto,{})||{})}; M[k==="l"?id+"|l":id]=url; S.set(K.mPhoto,M); } toast("換好了 ✓"); render(); }catch(e){ toast("上傳失敗，再試一次"); } }; inp.click(); break; }
    case "dbLogo": { dbKeep(); const f=ui.dbF; if(!f||f.busy) break; const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const c=await cropImg(f0,{ratio:1,max:800}); if(!c) return;
        try{ const b=await shrinkImg(c,800); f.logoP=URL.createObjectURL(b); f.busy="上傳中…"; dbReform(); f.logo=(HB_ON&&await hbImgUrl("logo_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); }); }catch(e){ toast("上傳失敗，再試一次"); } f.busy=""; dbReform(); }; inp.click(); break; }
    case "dbTeaser": { dbKeep(); const f=ui.dbF; if(!f||f.busy) break; const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const c=await cropImg(f0,{ratio:4/5,max:1350}); if(!c) return;
        try{ const b=await shrinkImg(c,1350); f.tPrev=URL.createObjectURL(b); f.busy="上傳中…"; dbReform();
          const url=(HB_ON&&await hbImgUrl("debut_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); });
          const ti=+(t.dataset.i||0); if(ti>0){ f.tx[ti-1]=url; f.txP[ti-1]=f.tPrev; f.tPrev=f.tPrev0||""; } else { if(f.teaser&&f.teaser!==url) mediaDel(f.teaser); f.teaser=url; f.tPrev0=f.tPrev; } f.busy=""; dbReform(); }catch(e){ f.busy=""; dbReform(); toast("這張圖讀不出來"); } }; pickClick(inp); break; }
    case "dbFy": { dbKeep(); const f=ui.dbF; if(!f||f.busy) break; const k=t.dataset.k; fairyPickFile(async file=>{ f.busy="結尾妖精上傳中…"; dbReform(); try{ const rec=await fairyUploadFile(file); if(rec){ const pr=prOf(f); pr.fy={...(pr.fy||{}),[k]:rec}; } }catch(e){ toast("上傳失敗，請再試一次"); } f.busy=""; dbReform(); }); break; }
    case "dbMvt": case "dbMv": case "dbMv2": { dbKeep(); const f=ui.dbF; if(!f||f.busy) break; const isT=a==="dbMvt", is2=a==="dbMv2"; const inp=document.createElement("input"); inp.type="file"; inp.accept="video/*";
      inp.onchange=async()=>{ const file=inp.files&&inp.files[0]; if(!file) return; 
        f.busy="影片處理中…"; dbReform();
        try{ const id="vv"+Date.now().toString(36), th=await videoThumb(file); let thumb=null;
          /* 先真的傳上雲端才算放好（大影片不存進手機的資料庫：iPhone 會因為記憶體不夠重新整理，檔案就不見了） */
          if(th&&th.blob){ thumb=id+"_t"; await MDB.put(thumb,th.blob,true); if(!await hbUpload(thumb,th.blob)) thumb=null; }
          const pr=document.querySelector(".db-busy"); hbUploadBig.on=p=>{ f.busy=`影片上傳中… ${p}%`; const e=document.querySelector(".db-busy"); if(e) e.textContent=f.busy; }; f.busy="影片上傳中…"; if(pr) pr.textContent=f.busy;
          const ok=await hbUpload(id,file); hbUploadBig.on=null; if(!ok){ f.busy=""; dbReform(); return; }
          memBlobs[id]=file;
          const v={mid:id,thumb,dur:th&&th.dur||0}, pv=th&&th.blob?URL.createObjectURL(th.blob):""; if(is2){ const pr=prOf(f); pr.mv2=v; pr.mv2P=pv; } else if(isT){ f.mvt=v; f.mtPrev=pv; } else { f.mv=v; f.mPrev=pv; f.au=""; mvAudioUpload(file).then(a=>{ if(ui.dbF===f&&f.mv===v) f.au=a; }); } f.busy=""; dbReform(); }catch(e){ f.busy=""; dbReform(); toast("這部影片讀不出來，換一部試試"); } }; pickClick(inp); break; }
    case "dbTsr": { const x=getDebut().find(y=>y.id===t.dataset.v); if(!x||!x.teaser) break; setLayer(`<div class="ph-view" data-a="tCloseLayer" role="dialog" aria-label="Teaser 照片"><button class="ph-x" data-a="tCloseLayer" aria-label="關閉">${XI}</button><img src="${esc(x.teaser)}" alt=""></div>`,"photo"); break; }
    case "dbMvPlay": playVideo(t.dataset.v); break;
    case "dbKind": { dbKeep(); const f=ui.dbF; if(!f) break; f.kind=t.dataset.v==="group"?"group":"solo"; debutForm(); break; }
    case "dbRel": { dbKeep(); const f=ui.dbF; if(!f) break; f.rtype=f.rtype===t.dataset.v?"":t.dataset.v; debutForm(); break; }
    case "dbCo": { dbKeep(); const f=ui.dbF; if(!f) break; f.co=f.co===t.dataset.v?"":t.dataset.v; debutForm(); break; }
    case "dbMemAdd": { dbKeep(); const f=ui.dbF; if(!f||(f.mems||[]).length>=DB_MAXM) break; f.mems.push({name:"",acc:""}); debutForm(); setTimeout(()=>{ const e=document.getElementById("dbMn"+(f.mems.length-1)); if(e) e.focus(); },60); break; }
    case "dbMemDel": { dbKeep(); const f=ui.dbF; if(!f) break; f.mems.splice(+t.dataset.i,1); if(!f.mems.length) f.mems.push({name:"",acc:""}); debutForm(); break; }
    /* 已核准（預告中）：團已經建好了，只能改公司、生日、出道日 */
    case "dbPreEdit": { const x=getDebut().find(y=>y.id===t.dataset.v); if(!x||x.status!=="pre") break; const grp=x.kind==="group";   /* 預告中：跳進同一個申請頁（填好的資料都帶進去） */
      ui.dbF={editId:x.id,pre:true,kind:grp?"group":"solo",name:grp?(x.me||""):x.name,gname:grp?x.name:"",bd:x.bd||"",song:x.song||"",rtype:x.rtype||"",co:x.co||"",date:ymdIn(x.day),mems:grp?(x.mems||[]).map(m=>({name:m.name,acc:m.email,bd:m.bd||""})):[{name:"",acc:""}],teaser:x.teaser||"",tx:[...(x.teasers||[])],txP:[],mv:x.mv,mvt:x.mvt,pr:promoLoad(x.pr),busy:""}; debutForm(); break; }
    
    
    
    case "dbRecDel": { if(!isAdminAcct()) break; const x=getDebut().find(y=>y.id===t.dataset.v); if(!x) break; ask(`只刪掉 ${esc(x.name)} 這筆出道申請紀錄。她的藝人帳號、團、歌、專輯都不會動。`,()=>{ S.set(K.debut,getDebut().filter(y=>y.id!==x.id)); render(); toast("紀錄刪掉了"); },{title:"刪除紀錄",ok:"刪除",danger:true}); break; }
    case "dbAdmEdit": { const x=getDebut().find(y=>y.id===t.dataset.v); if(!x) break; const grp=x.kind==="group";   /* 管理員修改申請 */
      ui.dbF={editId:x.id,kind:grp?"group":"solo",name:grp?(x.me||""):x.name,gname:grp?x.name:"",bd:x.bd||"",song:x.song||"",rtype:x.rtype||"",co:x.co||"",date:ymdIn(x.day),mems:grp?(x.mems||[]).map(m=>({name:m.name,acc:m.email,bd:m.bd||"",pos:m.pos||"",intro:m.intro||""})):[{name:"",acc:""}],...(grp&&x.gx?x.gx:{}),...(x.snsH?{snsH:x.snsH}:{}),teaser:x.teaser||"",tx:[...(x.teasers||[])],txP:[],mv:x.mv,mvt:x.mvt,pr:promoLoad(x.pr),busy:""}; debutForm(); break; }   /* 1/1 修：以前管理員一改，Logo、問候語、定位、介紹會被清掉 */
    case "debutOk": { dbKeep(); if(ui.dbF&&ui.dbF.tm){ dbtTouch(); const T=dbtAll()[ui.dbF.tm]; if(!T||T.by!==myEmail()){ toast("只有團長可以送出"); break; } if(ui.dbF.svRo) break; const w=dbtAct(T).filter(e=>T.mems[e].st!=="ok"); if(w.length){ toast(`還要等 ${w.map(e=>dbtName(T,e)).join("、")} 加入`); break; } const r0=dbtRec(T); if(r0&&/^(wait|pre|ok)$/.test(r0.status)){ toast("已經送出了"); break; } }
      /* 1/1 選秀送出後隊長還能改：先把別人剛存的合進來，只蓋自己改過的欄位 */
      if(ui.dbF&&ui.dbF.sent){ const f0=ui.dbF, s0=svReal(), r0=s0&&svSentRec(s0); if(!r0||r0.id!==f0.editId){ ui.dbF=null; layer.innerHTML=""; render(); toast("管理員已經處理了，現在不能改"); break; } const me0=svMe(s0); if(!me0||!(s0.debut||[]).includes(me0.id)||f0.svRo||!(svIsLeader(s0)||svPrepAll(s0))) break; if(!f0.busy){ const c0=svDbClean(f0), lat=svPrep().draft; Object.assign(f0,svDbClean(svDbMg(lat,c0,f0._o||{}))); f0._o=svDbClean(lat||{}); } }
      const f=ui.dbF||{}, ed=f.editId?getDebut().find(y=>y.id===f.editId):null, em=ed?ed.email:(f.sv&&f.sv!=="demo"&&f.svEm)||myEmail(), grp=f.kind==="group"; if(!em) break; if(f.busy){ toast(f.busy); break; }
      if(f.pre){ const L=getDebut(), x=L.find(y=>y.id===f.editId); if(!x||x.status!=="pre"){ toast("這筆已經不是預告中了"); break; }
        { const x0=getDebut().find(y=>y.id===f.editId)||{}, mn=dayStart(Math.min(Date.now()+PRE_MIN,x0.day||Infinity)), d0=ymdTs(f.date); if(!d0||d0<mn) f.date=ymdIn(mn); }
        const sg=(f.song||"").trim(), day=ymdTs(f.date); if(!sg){ toast("請輸入出道曲"); break; } if(!f.rtype){ toast("請選擇發行型態"); break; }  
        if(!f.teaser&&(f.tx||[]).some(Boolean)){ const k=f.tx.findIndex(Boolean); f.teaser=f.tx[k]; f.tx[k]=null; } if(!f.teaser){ toast("請至少放一張 Teaser 照片"); break; } if(!f.mv){ toast("請放上 MV"); break; } if(!f.mvt){ toast("請放上 MV Teaser"); break; } { const pe=promoCheck(f); if(pe){ toast(pe); break; } }
        const oldMv=x.mv&&x.mv.mid, oldMvt=x.mvt&&x.mvt.mid, oldT=x.teaser, moved=day!==x.day;
        Object.assign(x,{song:sg,rtype:f.rtype,co:f.co,bd:f.bd||x.bd||"",teaser:f.teaser,teasers:(f.tx||[]).filter(Boolean),mv:f.mv,mvt:f.mvt,day,pr:promoClean(f.pr),edited:Date.now()}); if(grp) (x.mems||[]).forEach((m,k)=>{ const b=((f.mems||[])[k]||{}).bd; if(b) m.bd=b; });
        S.set(K.debut,L);
        if(x.gid){ saveRoster(r=>{ const g=(r.groups||[]).find(y=>y.id===x.gid); if(g){ g.co=f.co; if((x.pr||{}).intro) g.intro=x.pr.intro; } }); const g=groupOf(x.gid)||GROUPS.find(y=>y.id===x.gid); if(g){ g.co=f.co; if((x.pr||{}).intro) g.intro=x.pr.intro; }
          if(oldT!==x.teaser){ const G={...(S.get(K.gPhoto,{})||{})}; if(G[x.gid]===oldT){ G[x.gid]=x.teaser; S.set(K.gPhoto,G); } if(x.mid){ const M={...(S.get(K.mPhoto,{})||{})}; if(M[x.mid]===oldT){ M[x.mid]=x.teaser; S.set(K.mPhoto,M); } } }
          const swap=(o,n)=>{ if(!o||!n||o===n.mid) return; S.set(K.vods,(S.get(K.vods,[])||[]).map(v=>v.mid===o?{...v,mid:n.mid,thumb:n.thumb,dur:n.dur||v.dur}:v)); }; swap(oldMv,x.mv); swap(oldMvt,x.mvt);
          if((x.pr||{}).fan){ const FD={...(S.get(K.fandom,{})||{})}; FD[x.gid]=x.pr.fan; S.set(K.fandom,FD); } }
        { const md=v=>{ const m=/^\d{4}-(\d{2})-(\d{2})$/.exec(v||""); return m?`${+m[1]}-${+m[2]}`:""; }, B={...(S.get(K.bdays,{})||{})}; let ch=false; dbEms(x).forEach(e=>{ const mid=(x.mids||{})[e]||(e===x.email?x.mid:""), b=md(e===x.email?x.bd:((x.mems||[]).find(m=>m.email===e)||{}).bd); if(mid&&b){ B[mid]=b; ch=true; } }); if(ch) S.set(K.bdays,B); }
        if(moved&&x.annId) feedPush({kind:"core",text:`📢 「${x.name}」出道日改到 ${mdTxt(day)}`},"all");
        ui.dbF=null; applyRoster(); layer.innerHTML=""; render(); toast("已儲存"); break; }
      const n=(f.name||"").trim(), gn=(f.gname||"").trim(), nm=grp?gn:n; if(grp&&!gn){ toast("請輸入團名"); break; } if(!n){ toast(grp?"請輸入你的藝名":"請輸入藝名"); break; } if(nameBlock(nm)||(grp&&nameBlock(n))) break;
      if(!f.bd){ toast("請填生日"); break; } const song=(f.song||"").trim(); if(!song){ toast("請輸入出道曲"); break; } if(!f.rtype){ toast("請選擇發行型態"); break; } 
      let mems=[]; if(grp){ const rows=(f.mems||[]).map(x=>({name:(x.name||"").trim(),acc:normAcct(x.acc),bd:x.bd||"",pos:(x.pos||"").trim(),intro:(x.intro||"").trim()})).filter(x=>x.name||x.acc); if(!rows.length){ toast("團體至少要再加一位成員"); break; }
        const bad=rows.find(x=>!x.name||!x.acc); if(bad){ toast(bad.name?`請填「${bad.name}」的帳號`:"請填成員的藝名"); break; }
        const nb=rows.find(x=>!x.bd); if(nb){ toast(`請填「${nb.name}」的生日`); break; }
        const nf=rows.find(x=>!ACCOUNTS[x.acc]); if(nf){ toast(`找不到帳號「${nf.acc}」`); break; }
        const self=rows.find(x=>x.acc===em); if(self){ toast("自己不用再加一次"); break; }
        const art=rows.find(x=>ACCOUNTS[x.acc].member||ACCOUNTS[x.acc].role==="artist"); if(art){ toast(`「${art.acc}」已經是藝人了`); break; }
        const busy=rows.find(x=>getDebut().some(y=>y.id!==f.editId&&(y.status==="wait"||y.status==="pre")&&dbEms(y).includes(x.acc))); if(busy){ toast(`「${busy.acc}」已經在別的出道申請裡`); break; }
        const accs=rows.map(x=>x.acc), names=[n,...rows.map(x=>x.name)].map(x=>x.toLowerCase()); if(new Set(accs).size!==accs.length){ toast("有重複的帳號"); break; } if(new Set(names).size!==names.length){ toast("成員的藝名不能重複"); break; }
        mems=rows.map(x=>({name:x.name,email:x.acc,bd:x.bd,...(x.pos?{pos:x.pos}:{}),...(x.intro?{intro:x.intro}:{})})); }
      if(!f.teaser&&(f.tx||[]).some(Boolean)){ const i=f.tx.findIndex(Boolean); f.teaser=f.tx[i]; f.tPrev0=(f.txP||[])[i]||""; f.tx[i]=null; if(f.txP) f.txP[i]=""; } if(!f.teaser){ toast("請至少放一張 Teaser 照片"); break; } if(!f.mv){ toast("請放上 MV"); break; } if(!f.mvt){ toast("請放上 MV Teaser"); break; } { const pe=promoCheck(f); if(pe){ toast(pe); break; } }
      { const mn=dayStart(Date.now()+PRE_MIN), d0=ymdTs(f.date); if(!d0||d0<mn) f.date=ymdIn(mn); } const dday=ymdTs(f.date);
      const taken=x=>{ const low=x.toLowerCase(); return GROUPS.some(g=>g.name.toLowerCase()===low)||Object.values(MEMBERS).some(m=>!m.official&&String(m.name).toLowerCase()===low)||getDebut().some(y=>y.id!==f.editId&&(y.status==="wait"||y.status==="pre")&&(y.name.toLowerCase()===low||String(y.me||"").toLowerCase()===low||(y.mems||[]).some(m=>m.name.toLowerCase()===low))); };
      const tk=[nm,...(grp?[n,...mems.map(x=>x.name)]:[])].find(taken); if(tk){ toast(`已經有「${tk}」這個名字了`); break; }
      if(ed&&ed.status==="ok"){ const L=getDebut(), x=L.find(y=>y.id===ed.id); if(!x) break; const old=String(x.song||"").trim();   /* 12/7 已出道：管理員只改歌名、發行型態、作品資料（團、名字、出道日都不動）；打歌節目的歌名一起改 */
        Object.assign(x,{song,rtype:f.rtype,pr:promoClean(f.pr),edited:Date.now()}); S.set(K.debut,L);
        if(old&&song&&old!==song){ try{ const ms=getMShow(); let ch=0; (ms.songs||[]).forEach(s0=>{ if(s0.gid===x.gid&&String(s0.title||"").trim()===old){ s0.title=song; ch=1; } }); if(ch) S.set(K.mshow,ms); }catch(e){} }
        ui.dbF=null; layer.innerHTML=""; render(); toast("已修改"); break; }
      if(ed){ const L=getDebut(), x=L.find(y=>y.id===ed.id); if(!x) break; Object.assign(x,{...(f.snsH!=null?{snsH:f.snsH}:{}),kind:grp?"group":"solo",name:nm,bd:f.bd,song,rtype:f.rtype,co:f.co,teaser:f.teaser,teasers:(f.tx||[]).filter(Boolean),mv:f.mv,mvt:f.mvt,day:dday,pr:promoClean(f.pr),edited:Date.now(),edBy:f.sent?svMemOf(svMe(svReal()).id,id=>svById(id)||{}).name||"":""}); if(x.sv&&(svReal()||{}).id===x.sv) try{ const fD=svDbClean(f); svPrepSet(P=>{ P.draft=svDbClean(svDbMg(P.draft,fD,f.sent?f._o||{}:{})); if(f.sent){ P.savedAt=Date.now(); P.savedBy=x.edBy; } }); }catch(e){} if(grp){ x.me=n; x.mems=mems; x.gx={logo:f.logo||"",greet:f.greet||"",pos:f.pos||"",intro:f.intro||""}; } else { delete x.me; delete x.mems; } S.set(K.debut,L); const sn=f.sent; ui.dbF=null; layer.innerHTML=""; render(); toast(sn?"已儲存，管理員會看到最新的":"已修改"); break; }
      if(f.sv==="demo"){ toast("示範：正式送出後交給管理員審核"); break; } if(f.sv) try{ const fD=svDbClean(f); svPrepSet(P=>{ P.sent=Date.now(); P.draft=svDbClean(svDbMg(P.draft,fD,f._o||{})); }); }catch(e){}   /* 1/1 送出時把最後的內容也存回草稿：沒核准退回來改的時候，送出的內容都還在 */
      const nid="db"+Date.now(), tmO=f.tm?{...f}:null;
      S.set(K.debut,[...getDebut(),{id:nid,...(f.tm?{tm:f.tm}:{}),email:em,kind:grp?"group":"solo",name:nm,bd:f.bd,song,rtype:f.rtype,...(f.au?{au:f.au}:{}),...(f.sv?{sv:f.sv,ltd:f.ltd}:{}),...(f.snsH?{snsH:f.snsH}:{}),...(grp?{me:n,mems}:{}),co:f.co,g:Math.floor(Math.random()*8),ts:Date.now(),status:"wait",teaser:f.teaser,teasers:(f.tx||[]).filter(Boolean),mv:f.mv,mvt:f.mvt,day:dday,pr:promoClean(f.pr),...(grp?{gx:{logo:f.logo||"",greet:f.greet||"",pos:f.pos||"",intro:f.intro||""}}:{})}]); if(tmO){ dbtEd(tmO.tm,T=>{ dbtMerge(T,tmO); T.sent=nid; T.sentAt=Date.now(); }).then(r=>{ if(r!==false){ const T=dbtAll()[tmO.tm]; if(T) dbtPush(T,dbtAct(T),`📨 ${dbtGn(T)?`《${dbtGn(T)}》`:""}出道申請送出了，等管理員審核`,"組團出道"); } render(); }); }
      ui.dbF=null; layer.innerHTML=""; render(); toast("已送出，等管理員核准"); break; }
    case "debutCancel": { const x0=getDebut().find(x=>x.id===t.dataset.v); if(x0&&x0.teaser&&!x0.sv&&!x0.tm) mediaDel(x0.teaser);   /* 1/1 選秀、組團的草稿還在用這張照片，撤回時不能刪 */ S.set(K.debut,getDebut().filter(x=>x.id!==t.dataset.v)); layer.innerHTML=""; render(); toast("已撤回申請"); break; }
    case "dbOk": { const L=getDebut(), x=L.find(y=>y.id===t.dataset.v); if(!x||x.status!=="wait") break; const n=x.name;
      const bad=dbBlock(x); if(bad.length){ ask(bad.map(b=>b.join("\n")).join("\n\n"),()=>{ const b=document.querySelector(`[data-a="dbAdmEdit"][data-v="${x.id}"]`); if(b) b.click(); },{title:"現在還不能核准",ok:"去修改申請",danger:false}); break; }
      if(!dbApprove(x)){ ask("團沒有建成，這筆申請還留在等審核。重新整理再按一次核准。",()=>{},{title:"沒有核准成功",ok:"知道了",danger:false,one:true}); break; }
      const un=dbEms(x).filter(e=>(ACCOUNTS[e]||{}).member!==((x.mids||{})[e]||(e===x.email?x.mid:""))).map(e=>e===x.email?(x.me||n):((x.mems||[]).find(m=>m.email===e)||{}).name||acctUser(e)); S.set(K.debut,L); applyRoster(); render();
      if(un.length) ask(`${un.join("、")}\n帳號沒有綁上，等出道後到「藝人」點進「${n}」補綁。`,()=>{},{title:`「${n}」核准了，但少了 ${un.length} 人`,ok:"知道了",danger:false,one:true}); else toast(`已核准「${n}」，${mdTxt(x.day)} 出道`); break; }   /* 核准＝進入出道預告，出道日到了才變成藝人（js/25） */
    case "dbLater": { const L=getDebut(), x=L.find(y=>y.id===t.dataset.v), v=ymdTs((document.getElementById("dbLaterIn")||{}).value); if(!x||x.status!=="pre") break; if(!v||v<=x.day){ toast("只能延到更晚的日期"); break; }
      x.day=v; S.set(K.debut,L); applyRoster(); feedPush({kind:"core",text:`📢 「${x.name}」出道延期到 ${mdTxt(v)}`},"all"); layer.innerHTML=""; render(); toast(`延到 ${mdTxt(v)} 了`); break; }
    case "dbWipe": { const L=getDebut(), x=L.find(y=>y.id===t.dataset.v); if(!x) break; ask(`刪除「${x.name}」的出道申請？\n預告公告、通知都會一起收回，當作沒發生過，本人可以重新申請。`,()=>{ dbWipe(x); S.set(K.debut,L); applyRoster(); render(); toast("已刪除"); }); break; }
    case "dbNo": { const L=getDebut(), x=L.find(y=>y.id===t.dataset.v); if(!x) break; ask(`不核准「${x.name}」的出道申請嗎？`,()=>{ x.status="no"; x.done=Date.now(); S.set(K.debut,L); feedPush({kind:"core",self:true,text:`「${x.name}」的出道申請這次沒有通過`},"u:"+x.email); render(); }); break; }
    case "rsType": ui.rsType=t.dataset.v; { const y=window.scrollY, n=(document.getElementById("rgName")||{}).value; render(); window.scrollTo(0,y); const i=document.getElementById("rgName"); if(i&&n) i.value=n; } break;
    case "rgAdd": { const solo=ui.rsType==="solo", n=document.getElementById("rgName").value.trim(); if(!n){ toast(solo?"請輸入藝名":"請輸入團名"); break; } if(GROUPS.some(g=>g.name===n)){ toast("已經有這個名字了"); break; }
      const id="g"+Date.now(), gc=ui.rsColor??0, g={id,name:n,g:gc,isNew:true,...(solo?{solo:true}:{})}, off={name:n+" 官方",group:id,g:gc,official:true};
      if(solo){ const mid="m"+Date.now(), m={name:n,group:id,g:gc}, em=((document.getElementById("rsAcc")||{}).value||"").trim().toLowerCase(), bd=((document.getElementById("rsBday")||{}).value||"").trim();
        if(bd&&/^\d{1,2}-\d{1,2}$/.test(bd)){ const all=S.get(K.bdays,{}); all[mid]=bd; S.set(K.bdays,all); }
        saveRoster(r=>{ r.groups.push(g); r.members[id+"_o"]=off; r.members[mid]=m; }); GROUPS.push(g); MEMBERS[id+"_o"]=off; MEMBERS[mid]=m; if(em) bindArtist(em,mid);
        ui.rsType="group"; ui.adN={}; navReplace("#/admin?tab=roster&id="+id); toast(`已新增 SOLOIST「${n}」`); break; }
      saveRoster(r=>{ r.groups.push(g); r.members[id+"_o"]=off; }); GROUPS.push(g); MEMBERS[id+"_o"]=off; ui.rsGroup=id; ui.rsType="mem"; ui.adN={}; render(); scrollTo(0,0); toast(`已建立「${n}」，接著加成員`); break; }
    case "rmAdd": { const n=document.getElementById("rmName").value.trim(), em=(document.getElementById("rmEmail").value||"").trim().toLowerCase(), gid=groupOf(ui.rsGroup)?ui.rsGroup:(GROUPS[0]||{}).id;
      if(!gid) break; if(!n){ toast("請輸入藝人名稱"); break; }
      const bd=((document.getElementById("rmBday")||{}).value||"").trim(), id="m"+Date.now(), m={name:n,group:gid,g:groupOf(gid).g};
      if(bd&&/^\d{1,2}-\d{1,2}$/.test(bd)){ const all=S.get(K.bdays,{}); all[id]=bd; S.set(K.bdays,all); }
      saveRoster(r=>{ r.members[id]=m; }); MEMBERS[id]=m; if(em) bindArtist(em,id); ui.adN={}; render(); toast(`已把 ${n} 加進 ${groupOf(gid).name}`); break; }
    case "rmDel": { const id=t.dataset.v; ask(`要刪除 ${MEMBERS[id].name} 嗎？他的帳號會變回一般粉絲帳號。`,()=>{ saveRoster(r=>{ delete r.members[id]; Object.keys(r.accounts).forEach(e=>{ if(r.accounts[e].member===id){ const x={...r.accounts[e],role:"fan"}; delete x.member; r.accounts[e]=x; } }); }); delete MEMBERS[id]; Object.keys(ACCOUNTS).forEach(e=>{ if(ACCOUNTS[e].member===id){ const x={...ACCOUNTS[e],role:ACCOUNTS[e].role==="admin"?"admin":"fan"}; delete x.member; ACCOUNTS[e]=x; if(HB_ON) hbSetProfile(e,{role:x.role,member:null}); } }); render(); toast("已刪除"); }); break; }
    case "rgDel": { const id=t.dataset.v; if(Object.entries(MEMBERS).some(([k,m])=>m.group===id&&!m.official)){ toast("請先刪除這個團的成員"); break; }
      ask(`要刪除「${groupOf(id).name}」嗎？`,()=>{ saveRoster(r=>{ r.groups=r.groups.filter(g=>g.id!==id); delete r.members[id+"_o"]; }); const i=GROUPS.findIndex(g=>g.id===id); if(i>=0) GROUPS.splice(i,1); delete MEMBERS[id+"_o"]; S.set(K.fanArtists,followed().filter(x=>x!==id)); render(); toast("已刪除"); }); break; }
    case "acctInfo": { const s2=session()||{}; const ac2=ACCOUNTS[s2.email]||{}, rl=ac2.role||s2.role; tieModal("帳號設定",`<span class="info-row"><em>登入帳號</em>${esc(acctUser(s2.email))}</span><span class="info-row"><em>身分</em>${rl==="admin"?"管理員":rl==="artist"?"藝人":"粉絲"}</span><span class="info-row"><em>密碼</em>${rl==="admin"?"到 管理 → 人員 → 帳號 可以重設":"忘記密碼請找管理員"}</span>`,`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`); break; }
    case "cmDel": { (ui.composeMedia||[]).splice(+t.dataset.i,1); const y=window.scrollY; render(); window.scrollTo(0,y); break; }
    case "playVideo": if(t.classList.contains("pm-video")) pmInline(t,true); else playVideo(t.dataset.mid); break;
    case "wish": { const id=t.dataset.m, all=S.get(K.bdayWish,{}), k=wishKey(id), w=all[k]||{n:0}; if(w.mine) break; w.n++; w.mine=true; all[k]=w; S.set(K.bdayWish,all);
      logSelf("core",id,`你送了生日祝福給 ${artName(id,"feed")} 🎂`); const b=t.getBoundingClientRect(); confetti(b.left+b.width/2,b.top); const y=window.scrollY; render(); window.scrollTo(0,y); if(layer.querySelector(".mf-sh")) openSched(); toast("祝福送出了"); break; }
    case "gacha": { const n=+t.dataset.v; ask(`${n===1?"單抽":"十連抽"} PHOTOCARD，使用 ${fmt(GC_COST(n))} 積分。`,()=>{ const r=drawCards(n); if(r.err){ toast(r.err); return; } gcStart(r); },{title:"抽卡",ok:"抽！",danger:false}); break; }
    case "gcTap": gcTap(); break;
    case "gcLaunch": gcLaunch(); break;
    case "gcSkip": gcSum(); break;
    case "gcAgain": { const r=drawCards(+t.dataset.v); if(r.err){ toast(r.err); break; } gcStart(r); break; }
    case "gdSnd": { S.set(K.gachaSnd,!sfxOn()); t.textContent=sfxOn()?"🔊":"🔈"; if(sfxOn()) sfx("flip"); break; }
    case "poolMiss": ui.poolMiss=t.dataset.v==="1"; openPool(); break;
    case "cbTab": segSwitch(t,()=>{ ui.cbTab=t.dataset.v; },(ui.cbTab||"book")==="book"&&t.dataset.v==="log"?1:-1); break;
    case "cardGyro": cardGyro(); break;
    case "gdDone": { const got=ui.drawGot||[], nw=ui.drawFresh?ui.drawFresh.size:0; layer.innerHTML=""; lsRerender(); const r3=got.filter(c=>c.endsWith(":3")).length; toast(r3?`收進卡冊了，有 ${r3} 張流光卡 ✨`:nw?`收進卡冊了，新卡 ${nw} 張 🃏`:"收進卡冊了 🃏"); break; }
    case "cardView": ui.cvSid=t.dataset.s||""; openCardView(t.dataset.v); break;
    case "openCards": navTo("#/fan/core?p=cards"); window.scrollTo(0,0); break;
    case "svToggle": S.set(K.svOpen,!S.get(K.svOpen,false)); { const y=window.scrollY; render(); window.scrollTo(0,y); } toast(S.get(K.svOpen,false)?"選秀宇宙已開放，粉絲在 FEST 看得到了":"選秀宇宙已關閉"); break;
    case "svPreview": SS.set({...session(),role:"fan",member:null}); navTo("#/fan/core?p=survival"); break;
    case "chantStart": chantStart(); break;
    case "chantClose": { chantStop(); const b=document.getElementById("chant"); if(b){ b.hidden=true; b.innerHTML=""; } break; }
    case "focSeg": ui.focSeg=t.dataset.v; render(); window.scrollTo(0,0); break;
    case "focSegBack": if(ui.focSeg==="biz"&&ui.bzAddOpen){ bzAKeep(); ui.bzAddOpen=0; render(); window.scrollTo(0,0); break; } ui.focSeg=null; render(); window.scrollTo(0,0); break;
    case "msGate": msGate(t.dataset.g); break;
    case "msiClose": { const el=layer.querySelector(".msi"); if(el){ el.classList.add("out"); setTimeout(()=>{ if(layer.querySelector(".msi.out")) layer.innerHTML=""; },260); } break; }
    case "msIntro": { const g=t.dataset.g; layer.innerHTML=""; setTimeout(()=>openMsIntro(g),160); break; }
    case "msJoin": { const g=t.dataset.g; layer.innerHTML=""; ui.prodTab="det"; ui.prodPlan=null; ui.pQty=1; openProd("ms:"+g); break; }
    case "pwOpen": openPwSheet(t.dataset.id); break;
    case "pwEye": { const i=document.getElementById("pwIn"); if(i){ i.type=i.type==="password"?"text":"password"; t.classList.toggle("on",i.type==="text"); } break; }
    case "pwGo": pwTry(t.dataset.id); break;
    case "spoil": ui.spoil=ui.spoil||new Set(); ui.spoil.add(t.dataset.id); { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "aNick": { const mid=session().member||uniMe();
      tieModal("Membership 粉絲的愛稱",`買了 ${esc(groupOf(MEMBERS[mid].group).name)} Membership 的粉絲，在你這裡會顯示這個愛稱。<span class="fs-f-lab">愛稱</span><input id="aNickIn" class="a-nick-in" maxlength="12" placeholder="輸入文字" value="${esc(artistNick(mid))}">`,`<button class="t-mbtn main" data-a="aNickSave">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "aNickSave": { const v=(document.getElementById("aNickIn")||{value:""}).value.trim(); const all=S.get(K.artistNick,{}); all[session().member||uniMe()]=v; S.set(K.artistNick,all); layer.innerHTML=""; render(); toast(v?`愛稱設定為「${v}」`:"已清除愛稱"); break; }
    case "tNickTk": { const i=document.getElementById("win"); if(!i) break; const a=i.selectionStart??i.value.length, b=i.selectionEnd??a; i.value=i.value.slice(0,a)+NICK_TK+i.value.slice(b); ui.wDraft=i.value; i.focus(); const p=a+NICK_TK.length; i.setSelectionRange(p,p); const sb=document.getElementById("wsend"); if(sb) sb.classList.add("on"); break; }
    case "tPhoto": openPhoto(t.dataset.mid,t.dataset.ts); break;
    case "tVoice": playVoice(t.dataset.mid); break;
    
    case "lsGroup": ui.lsGid=t.dataset.v; lsRerender(); break;
    case "lsSample": { const g=groupOf(ui.lsGid||GROUPS[0].id), c=GRADS[g.g%GRADS.length]; if(lsLoad(LS3D.sample(t.dataset.v,c[0],c[1],ini(g.name)))){ lsRerender(); toast("辨識完成，可以旋轉看看"); } break; }
    case "lsMode": { const d=ui.lsDraft; if(!d) break; d.ds.mode=t.dataset.v; lsRerender(); break; }
    case "lsGlow": { const d=ui.lsDraft; if(!d) break; d.ds.glow=t.dataset.v; document.querySelectorAll('[data-a="lsGlow"]').forEach(b=>b.classList.toggle("on",b===t)); const el=document.querySelector('.ls-box[data-ls="draft"]'); if(el&&el._ls) el._ls.set("glow",t.dataset.v); break; }
    case "lsCancel": ui.lsDraft=null; lsRerender(); break;
    case "lsPublish": { const d=ui.lsDraft; if(!d||d.busy) break; const gid=ui.lsGid||GROUPS[0].id, g=groupOf(gid); d.busy=1; t.textContent="發布中…"; const nw={...d.ds,updatedAt:Date.now()};
      lsSave(gid,old=>old&&old.photo&&!nw.photo?{...nw,photo:old.photo}:nw).then(ok=>{ d.busy=0; if(!ok){ lsRerender(); return; } ui.lsDraft=null;
        if(followed().includes(gid)){ const list=S.get(K.notifs,[]); list.unshift({id:"n"+Date.now(),kind:"core",direct:true,group:gid,text:`${g.name} 的 3D 官方應援棒上線了！到 FEST 舉起來看看 ✨`,ts:Date.now()}); S.set(K.notifs,list.slice(0,100)); S.set(K.unread,"1"); }
        lsRerender(); toast(`已發布 ${g.name} 的 3D 應援棒`); }); break; }
    case "lsRemove": ask("要把這團的應援棒恢復成預設款嗎？",async()=>{ if(await lsSave(ui.lsGid||GROUPS[0].id,()=>null)){ lsRerender(); toast("已恢復預設款"); } }); break;
    case "coreStick": ui.coreStick=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "focPreset": ui.focStage=t.dataset.v; { const i=document.getElementById("focStage"); if(i) i.value=t.dataset.v; } layer.innerHTML=""; document.querySelectorAll('[data-a="focPreset"]').forEach(b=>b.classList.toggle("on",b.dataset.v===t.dataset.v)); break;
    case "focSave": { const st=document.getElementById("focStage").value.trim(), dl=((document.getElementById("focDl")||{}).value||getSched().deadline||"").trim(), nt=((document.getElementById("focNotice")||{}).value||getSched().notice||"").trim();
      if(!st||!dl){ toast("請填寫階段名稱和結算時間"); break; }
      S.set(K.sched,{stage:st,deadline:dl,notice:nt,updatedAt:Date.now(),wk:curWeek()}); ui.focStage=null;
      const list=S.get(K.notifs,[]); list.unshift({id:"n"+Date.now(),kind:"core",direct:true,text:`全站賽程更新為【${st}】，結算時間 ${dl}`,ts:Date.now()}); S.set(K.notifs,list.slice(0,100)); S.set(K.unread,"1");
      render(); toast("賽程已同步到藝人端與粉絲端"); break; }
    default: return CLICK_NO;
  } }
