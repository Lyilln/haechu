/* =========================================================
   點擊動作（直播間與演唱會）：從 10-點擊互動.js 的大 switch 搬出來，內容沒改
   回傳 CLICK_NO＝這裡沒有這個動作，交給下一份
   ========================================================= */
function clickLive(a,t,e,r){ switch(a){
    case "coreTip": tieModal("打歌規則",MUSIC_RULES()+`<br>本週：${esc(weekType())}・結算 ${esc(getSched().deadline)}`,`<button class="t-mbtn main" data-a="tCloseLayer">我知道了</button>`); break;
    case "concertOn": concertOn(); break;
    case "dlTap": { const ev=window.event, tg=ev&&ev.target; if(tg&&tg.closest&&tg.closest("form,input,.cm-tick .tk,.host-feed,.sp-card,.dl-ask,button:not(.dl)")) break; t.classList.toggle("ui-on"); ui.dlUi=t.classList.contains("ui-on"); break; }
    case "bgmTap": bgmTap(t.dataset.id); break;
    case "bgmAdd": ui.bgmPick=true; bgmRefresh(); break;   /* 先選：檔案或照片圖庫（iPhone 一個按鈕只能開其中一種） */
    case "bgmAddF": ui.bgmPick=false; bgmAdd(); break;
    case "bgmAddV": ui.bgmPick=false; bgmAdd(true); break;
    case "rpBgm": rpBgm(t.dataset.v); break;
    case "bgmUp": { const mid=session().member, A=S.get(K.bgm,{}), L=(A[mid]||[]).slice(), i=+t.dataset.i; if(i<1) break; [L[i-1],L[i]]=[L[i],L[i-1]]; A[mid]=L; S.set(K.bgm,A);   /* 藝人自己排播放順序 */
      const lv=myLive(mid); if(lv&&!lv.endTs&&(lv.bgm||[]).length){ const B=lv.bgm.slice(), j=B.findIndex(x=>x.mid===L[i-1].mid), k=B.findIndex(x=>x.mid===L[i].mid); if(j>=0&&k>=0){ [B[j],B[k]]=[B[k],B[j]]; bgmKeep(lv,()=>{ lv.bgm=B; }); saveLive(lv); } }
      bgmRefresh(); break; }
    case "bgmDel": { const mid=session().member, A=S.get(K.bgm,{}), L=(A[mid]||[]).slice(); L.splice(+t.dataset.i,1); A[mid]=L; S.set(K.bgm,A); bgmRefresh(); break; }
    case "bgmOpen": openBgmSheet(); break;
    case "dlChat": { ui.dlChatOff=!ui.dlChatOff; const r0=document.querySelector(".dl"); if(r0) r0.classList.toggle("chat-off",ui.dlChatOff); break; }
    case "dlLeave": { const host=!!document.querySelector(".dl.host"), r0=document.querySelector(".dl"); if(!r0) break; r0.querySelector(".dl-ask")?.remove(); const l0=getLive(t.dataset.id), gst=host&&l0&&l0.member!==session().member;
      const w=document.createElement("div"); w.className="dl-ask"; w.innerHTML=`<div class="dl-ask-c"><b>${gst?"離開連線":host?"結束直播":"離開直播"}</b><p>${gst?"要離開這場連線嗎？":host?"要結束直播嗎？":"要離開直播嗎？"}</p><div><button data-a="dlAskX">取消</button><button class="on" data-a="${gst?"coLeave":host?"dlEnd":"dlOut"}" data-id="${t.dataset.id}">${gst?"離開":host?"結束":"離開"}</button></div></div>`; r0.appendChild(w); break; }
    case "coLeave": { const l=getLive(t.dataset.id); if(l&&l.co){ l.co.st="left"; saveLive(l); } ui.hostReply=null; ui.dlUi=false; render(); toast("已離開連線"); break; }
    case "coMenu": { const l=getLive(t.dataset.id); if(!l) break; if(l.co&&(l.co.st==="inv"||l.co.st==="on")){ iosSheet([[l.co.st==="on"?`結束和 ${MEMBERS[l.co.mid]?MEMBERS[l.co.mid].name:""} 的連線`:"取消邀請","coStop",`data-id="${l.id}"`]]); break; }
      const me=session().member, L=Object.keys(MEMBERS).filter(id=>id!==me&&MEMBERS[id]&&!MEMBERS[id].official&&groupOf(MEMBERS[id].group)&&Object.values(ACCOUNTS).some(a=>a&&a.member===id));
      if(!L.length){ toast("還沒有其他藝人可以連線"); break; }
      const myG=MEMBERS[me]&&MEMBERS[me].group, busy=id=>liveNow(id)?"直播中":liveGuestOf(id)?"連線中":"", tag=id=>{ const g=groupOf(MEMBERS[id].group); return g.id===myG?"同團":g.solo?"SOLOIST":g.name; };
      L.sort((a,b)=>(MEMBERS[b].group===myG)-(MEMBERS[a].group===myG)||!!busy(a)-!!busy(b));
      tieModal("邀請連線","",`<div class="co-l">${L.map(id=>{ const bz=busy(id); return `<button class="co-r ${bz?"off":""}" ${bz?"disabled":`data-a="coPick" data-id="${l.id}" data-v="${id}"`}><i class="dl-av" style="background:${grad(MEMBERS[id].g)}">${mAvIn(id)}</i><b>${esc(MEMBERS[id].name)}</b><small>${bz?`<em class="co-bz">${bz}</em>`:esc(tag(id))}</small></button>`; }).join("")}</div><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "coPick": { const l=getLive(t.dataset.id); if(!l||l.endTs) break; l.co={mid:t.dataset.v,st:"inv",ts:Date.now()}; saveLive(l); layer.innerHTML=""; toast(`已邀請 ${MEMBERS[t.dataset.v].name}，等對方接受`); render(); break; }
    case "coStop": { const l=getLive(t.dataset.id); if(l&&l.co){ l.co.st="left"; saveLive(l); } layer.innerHTML=""; render(); break; }
    case "coYes": { const me=session().member, l=getLive(t.dataset.id); if(!l||l.endTs||!l.co||l.co.mid!==me){ toast("這場直播已經結束了"); render(); break; } if(liveNow(me)){ toast("你正在直播，先結束自己的直播"); break; }
      l.co.st="on"; l.co.was=1; l.co.at=Date.now(); saveLive(l); const gm=MEMBERS[me]; try{ feedPush({kind:"live",member:l.member,guest:me,group:gm.group,text:l.title,liveId:l.id,color:null},"g:"+gm.group); }catch(e){} go("artist",null,"live"); break; }
    case "coNo": { const l=getLive(t.dataset.id); if(l&&l.co&&l.co.mid===session().member){ l.co.st="no"; saveLive(l); } render(); break; }
    case "dlAskX": document.querySelector(".dl-ask")?.remove(); break;
    case "dlOut": ui.dlUi=false; navBack(); break;
    case "dlEnd": endLive(t.dataset.id); ui.hostReply=null; ui.dlUi=false; render(); window.scrollTo(0,0); toast("直播已結束，可以在重播裡回顧"); break;
    case "dlMini": { ui.lvMini=t.dataset.id; ui.dlUi=false; const ss=session(); if(ss.role==="artist"&&!isUni()) go("artist",null,"home"); else if(document.querySelector(".dl.host")) navTo("#/artist?tab=home"); else { history.length>1?navBack():go(ss.role); } setTimeout(lvMiniMount,60); break; }
    case "lvMiniOpen": { const l=getLive(ui.lvMini); const ss=session(); if(!l){ ui.lvMini=null; lvMiniMount(); break; } const host=ss.role==="artist"||(isUni()&&route().role==="artist"); ui.lvMini=null; lvMiniMount(); if(host&&l.member===(ss.member||uniMe())) navTo("#/artist?tab=live"); else navTo("#/"+(isUni()?"fan":ss.role)+"/live?id="+l.id); break; }
    case "lvMiniX": ui.lvMini=null; lvMiniMount(); break;
    case "rpSort": ui.rpSort=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "stOff": stOff(); break;
    case "stMenu": stMenu(); break;
    case "stNoop": break;
    case "stShX": { const w=layer.querySelector(".st-shw"); if(w){ w.classList.remove("open"); setTimeout(()=>w.remove(),220); } break; }
    case "stColor": lsCtl({color:t.dataset.v||null}); stRefresh(); break;
    case "stFx": lsCtl({fx:t.dataset.v}); stRefresh(); break;
    case "stCmd": { const v=t.dataset.v; if(v==="mission"&&!(curConcert()||{}).demo&&ccWho()<2){ toast("現在還沒有粉絲進場"); break; } if(v==="mission") lsCmd("mission",{target:Math.max(40,40*Math.max(1,ccWho()-1))}); else lsCmd(v); stRefresh(); break; }
    case "stBd": { const id=t.dataset.v, x=bdAll().find(y=>y.id===id); if(!x||x.ans) break; const a=BD_ACTS.find(y=>y[0]===x.act); if(a){ stReply(id,a[2]); break; }
      askText(`回應「${x.text||"板子"}」`,"",{max:30,ok:"送出"}).then(v=>{ v=(v||"").trim(); if(!v||(!isAdminAcct()&&banBlock(v))) return; stReply(id,v); }); break; }
    case "stCo": { const c=curConcert(); if(!c||c.demo) break; const L=S.get(K.concerts,[]), x=L.find(y=>y.id===c.id); if(!x) break; x.co=x.co===t.dataset.v?null:t.dataset.v; saveConcerts(L); layer.querySelector(".st-shw")?.remove(); toast(x.co?`${artName(x.co,"feed")} 會跟你一起控燈`:"已取消"); break; }
    case "stPlay": { const sid=t.dataset.v; if(!sid){ lsCtl({play:null}); } else { if(sid==="demo"){ ui.rgDemoG=MEMBERS[ui.stMid].group; trackBuffer("demo"); } lsCtl({play:{sid,at:Date.now()+3000}}); } layer.querySelector(".st-shw")?.remove(); toast(sid?"3 秒後開始":"已停止"); break; }
    case "stEnd": { const c=curConcert(); layer.querySelector(".st-shw")?.remove(); if(!c) break; if(c.demo){ ui.lsDemo=null; stOff(); break; } const L=S.get(K.concerts,[]), x=L.find(y=>y.id===c.id); if(x){ x.ended=true; x.endTs=Math.min(x.endTs,Date.now()); saveConcerts(L); } stOff(); toast("演唱會結束了，辛苦了"); break; }
    case "stOn": artStageOn(); break;

    case "bdMake": bdMake(t.dataset.v); break;
    case "bdOpen": { if(!ccOn()){ bdMake(t.dataset.v); break; } const c=bdConcert(); if(!c){ toast("演唱會開始後才能舉"); break; } ui.bdC=c.id; ui.bdV=1; bdShow(); break; }
    case "bdClose": bdClose(); break;
    case "bdE": bdEdit(t.dataset.k,t.dataset.v); break;
    case "bdSet": bdSet(t.dataset.k,t.dataset.v); break;
    case "bdSlot": bdSlot(t.dataset.v); bdRender(); break;
    case "bdSave": bdSaveGo(); break;
    case "bdHold": bdHoldGo(t.dataset.v); break;
    case "bdDel": bdDelGo(t.dataset.v); break;
    case "bdPick": { ui.bdSel=t.dataset.v; const c=curConcert(), ss=session(), w=document.getElementById("bdWall"), r=document.getElementById("bdRep"); if(c&&w&&r){ w.innerHTML=bdWallHtml(c,ss.member); r.innerHTML=bdRepHtml(c,ss.member); } break; }
    case "bdReply": { const L=bdAll(), x=L.find(y=>y.id===ui.bdSel), ss=session(); if(!x) break; let txt; if(x.act){ txt=BD_ACTS.find(a=>a[0]===x.act)[2]; } else { const el=document.getElementById("bdRepText"); txt=((el&&el.value)||"").trim(); if(!txt){ toast("先打字再送出"); break; } } x.ans={by:ss.member,text:txt,ts:Date.now()}; x.up=false; bdSave(L); ui.bdSel=null; const c=curConcert(), w=document.getElementById("bdWall"), r=document.getElementById("bdRep"); if(c&&w&&r){ w.innerHTML=bdWallHtml(c,ss.member); r.innerHTML=""; } toast("已回應"); break; }
    case "ccMenu": { const c=layer.querySelector(".concert2"); if(c) c.classList.toggle("menu-on"); break; }
    case "rgJoin": { const v=ui.rgInv; const iv=document.getElementById("ccInv"); if(iv) iv.hidden=true; if(v){ audioUnlock(); rgStart({sid:v.sid,at:v.at,mode:"concert"}); } break; }
    
    case "rgLv": { S.set(K.rgLv,rgLv()==="easy"?"normal":"easy"); t.textContent="音樂難度："+(rgLv()==="easy"?"輕鬆":"普通"); toast(rgLv()==="easy"?"輕鬆：兩拍揮一次，下一首開始生效":"普通：每一拍都揮，下一首開始生效"); break; }
    case "rgQuit": { const st=ui.rg; if(st&&!st.ended&&st.mode==="concert"){ rgFinish(true); } else rgClose(); break; }
    case "rgClose": rgClose(); break;
    case "rgAgain": { const sid=t.dataset.v; rgClose(); audioUnlock(); rgStart({sid,at:Date.now()+2000,mode:"preview"}); break; }
    case "cmGroup": ui.cmGid=t.dataset.v; lsRerender(); break;
    case "cmTry": { const sid=t.dataset.v; if(sid!=="demo"&&getTracks()[sid]&&!getTracks()[sid].bpm){ tpOpen(sid); toast("先對好拍子才能試玩"); break; } const sg=sid!=="demo"&&songOf(sid); layer.innerHTML=""; ccDemoSet(sg?sg.gid:ui.cmGid||GROUPS[0].id,sid); ui.ccDemoSeat=ui.ccDemoSeat||"floor"; concertOn(); break; }
    case "cmChant": rcOpen(t.dataset.v); break;
    case "rcStart": rcStart(); break;
    case "rcKick": rcKick(); break;
    case "sndTest": sndTest(t.dataset.v); break;
    case "stRun": stRun(); break;
    case "stClose": { const w=document.getElementById("stW"); if(w) w.remove(); if(ui.st&&ui.st.url) URL.revokeObjectURL(ui.st.url); ui.st=null; break; }
    case "cmTap": layer.innerHTML=""; tpOpen(t.dataset.v); break;
    case "tpClose": tpClose(); break;
    case "tpSave": tpSave(); break;
    case "tpRedo": { const sid=ui.tp&&ui.tp.sid; tpClose(); if(sid) tpOpen(sid); break; }
    case "rcUndo": { const rc=ui.rc; if(rc&&rc.times.length){ rc.times.pop(); rcPaint(); } break; }
    case "rcEnd": rcEnd(); break;
    case "rcRedo": { const rc=ui.rc; if(!rc) break; const sid=rc.sid, txt=rc.lines.join("\n"); rcClose(); rcOpen(sid); const ta=document.getElementById("rcTxt"); if(ta) ta.value=txt; break; }
    case "rcSave": rcSave(); break;
    case "rcClose": rcClose(); break;
    case "lsDemo": { if(MEMBERS[demoMid()]){ ccDemoSet(MEMBERS[demoMid()].group); setTimeout(artStageOn,120); break; }
      const T=getTracks(), ids=Object.keys(T).filter(id=>songOf(id));
      if(!ids.length){ demoConcert("demo"); break; }
      tieModal("選一首歌試玩",`這支手機上已經上傳的歌：`,ids.map(id=>`<button class="t-mbtn" data-a="lsDemoPlay" data-v="${id}">《${esc(songOf(id).title)}》<small style="display:block;font-size:11px;opacity:.7">${esc(groupOf(songOf(id).gid).name)}</small></button>`).join("")+`<button class="t-mbtn" data-a="lsDemoPlay" data-v="demo">示範曲</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "lsDemoPlay": layer.innerHTML=""; demoConcert(t.dataset.v); break;
    case "cmTryM": { const sid=t.dataset.v; layer.innerHTML=""; if(getTracks()[sid]&&!getTracks()[sid].bpm){ tpOpen(sid); break; } const sg=songOf(sid); if(!sg) break; ccDemoSet(sg.gid,sid); ui.ccDemoSeat=ui.ccDemoSeat||"floor"; concertOn(); break; }
    case "ccNow": { const list=S.get(K.concerts,[]), c=list.find(x=>x.id===t.dataset.id); if(!c) break; const len=c.endTs-c.startTs, n=Date.now();
      if(list.some(x=>x.id!==c.id&&!x.ended&&x.startTs<n+len&&x.endTs>n)){ toast("跟另一場演唱會時間重疊了"); break; }
      c.startTs=n; c.endTs=n+len; saveConcerts(list); concertTick(); lsRerender(); toast("演唱會開始了"); break; }
    case "ccDel": ask("要刪除這場演唱會嗎？還沒開演的話，買過票的人會全部退積分。",()=>{ ccCancelMark(t.dataset.id); saveConcerts(S.get(K.concerts,[]).filter(x=>x.id!==t.dataset.id)); lsRerender(); toast("已刪除"); },{title:"刪除演唱會",ok:"刪除"}); break;
    case "concertOff": concertOff(); break;
    case "goSubs": layer.innerHTML=""; ui.srch=null; go("fan",null,"shop"); window.scrollTo(0,0); break;
    case "buyPlan": { ui.buyPlan=t.dataset.v; const pl=tiePlans(t.dataset.m).find(x=>x.id===ui.buyPlan)||PLANS[1];
      layer.querySelectorAll(".plan").forEach(b=>{ const on=b.dataset.v===ui.buyPlan; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
      const ok=layer.querySelector('[data-a="buyOk"]'); if(ok) ok.textContent=(pl.id==="grp"?!pl.pts:tieFree(t.dataset.m))?"免費訂閱":`用 ${fmt(pl.pts)} 積分購買`; break; }
    case "buyOk": { const mid=t.dataset.m, m=MEMBERS[mid], pl=tiePlans(mid).find(x=>x.id===(ui.buyPlan||"d30"))||PLANS[1]; if(m&&isSelfGid(m.group)){ layer.innerHTML=""; toast(selfBuyMsg()); break; }
      const ni=document.getElementById("buyNick"); if(ni){ const v=ni.value.trim(); if(!v){ toast("請先設定你的暱稱"); ni.focus(); break; } if(nameBlock(v)) break; saveTieSet(mid,{nickname:v}); } ui.buyNick=null;
      if(pl.id==="grp"){ if(points()<pl.pts){ layer.innerHTML=""; toast("積分不足，先補充積分吧"); break; } const nick=(S.get(K.tieSet,{})[mid]||{}).nickname;
        pl.ids.forEach(id=>{ if(nick&&!(S.get(K.tieSet,{})[id]||{}).nickname) saveTieSet(id,{nickname:nick}); buyTie(id,30,tieFree(id)?0:TIE_GRP); });
        layer.innerHTML=""; render(); toast(`已訂閱 ${groupOf(m.group).name} 全團 TIE（30 天）`); break; }
      const res=buyTie(mid,pl.days,planPts(mid,pl)); layer.innerHTML="";
      if(res.type==="nopts"){ toast("積分不足，先補充積分吧"); break; }
      render();
      if(res.type==="renew") toast(`已續訂 ${artName(mid,"tie")}，愛心天數保留 +${res.days}`);
      break; }
    default: return CLICK_NO;
  } }
