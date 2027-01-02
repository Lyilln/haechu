/* =========================================================
   點擊動作（TIE、餐車、貼文）：從 10-點擊互動.js 的大 switch 搬出來，內容沒改
   回傳 CLICK_NO＝這裡沒有這個動作，交給下一份
   ========================================================= */
function clickTie(a,t,e,r){ switch(a){
    case "wsPlus": ui.banF="all"; openAllBan(); break;
    case "banF": ui.banF=t.dataset.v; openAllBan(); break;
    case "banGo": layer.innerHTML=""; openProd(t.dataset.v); break;
    case "addPts": S.set(K.points,points()+3000); render(); toast("示範：已補充 3,000 積分"); break;
    case "tWelcome": { const cur=welcomeOf(session().member||uniMe());
      tieModal("TIE歡迎語","粉絲新訂閱你的 TIE 時，系統會立刻用你的名義送出這句話。打 @@@ 的地方，每位粉絲看到的會是自己的暱稱。",`<textarea id="welTxt" class="t-wel-ta" maxlength="200" placeholder="輸入文字">${esc(cur)}</textarea><button type="button" class="t-nick wel-nick" data-a="welNick">@@@ 插入粉絲暱稱</button><button class="t-mbtn main" data-a="tWelcomeSave">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "welNick": { const ta=document.getElementById("welTxt"); if(!ta) break; const a0=ta.selectionStart??ta.value.length, b0=ta.selectionEnd??a0; ta.value=ta.value.slice(0,a0)+"@@@"+ta.value.slice(b0); ta.focus(); ta.selectionStart=ta.selectionEnd=a0+3; break; }
    case "tWelcomeSave": { const v=document.getElementById("welTxt").value.trim(); if(!v){ toast("歡迎語不能空白"); break; }
      const w2=S.get(K.tieWelcome,{}); w2[session().member||uniMe()]=v; S.set(K.tieWelcome,w2); layer.innerHTML=""; toast("已儲存歡迎語"); break; }
    case "openChat": if(tieGate(t.dataset.m)) break; ui.srch=null; ui.tieEmoji=false; ui.scrollChat=true; layer.innerHTML="";
      navTo("#/fan/chat?m="+t.dataset.m);
      { const m1=t.dataset.m; if(!S.get(K.tieNotice,false)||(isActive(m1)&&!tieAgreed(m1))) setTimeout(()=>openTieAgree(m1,true),250); }
      break;
    
    case "tCloseLayer": if(e.target===t||t.tagName==="BUTTON"){ const d=layer.querySelector(".t-drawer-w"); if(d){ ui.tieDrw=null; d.classList.remove("open"); setTimeout(()=>layer.innerHTML="",280); } else layer.innerHTML=""; } break;
    case "tListClear": tieModal("清除對話列表","清除後，聊天室裡的舊訊息會先隱藏。之後可以到聊天室設定的「載入歷史對話」找回來。",`<button class="t-mbtn danger" data-a="tListClearOk">確定清除</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break;
    case "tListClearOk": clearRooms(); layer.innerHTML=""; render(); toast("已清除對話列表"); break;
    case "tDrawer": openTieDrawer(route().m); break;
    case "tMute": { const st=tieSet(t.dataset.m); saveTieSet(t.dataset.m,{muted:!st.muted}); openTieDrawer(t.dataset.m); toast(!st.muted?"已關閉這個聊天室的通知":"已開啟通知"); break; }
    case "tFav": { const st=tieSet(t.dataset.m); saveTieSet(t.dataset.m,{fav:!st.fav}); openTieDrawer(t.dataset.m); toast(!st.fav?"已加入我的最愛 ⭐":"已移出我的最愛"); break; }
    case "tTrToggle": { const st=tieSet(t.dataset.m); saveTieSet(t.dataset.m,{translate:!st.translate}); const inDrawer=!!t.closest(".t-drawer"); render(); if(inDrawer){ openTieDrawer(t.dataset.m); } break; }
    case "tBox": { const m2=route().m; layer.innerHTML=""; ui.boxEdit=false; if(m2) navTo("#/fan/chat?m="+m2+"&p=box"); break; }
    case "tGallery": layer.innerHTML=""; navTo("#/fan/chat?m="+t.dataset.m+"&p=gallery"); window.scrollTo(0,0); break;
    case "tToSettings": layer.innerHTML=""; navTo("#/fan/chat?m="+t.dataset.m+"&p=settings"); break;
    case "tTranslate": { const id=t.dataset.id, lang=tieSet(route().m).trLang||"zh"; const done=()=>{ const s2=new Set(S.get(K.tieTr,[])); s2.add(id); S.set(K.tieTr,[...s2]); const y=window.scrollY; render(); window.scrollTo(0,y); };
      const wl=getWhispers().find(x=>x.id===id); if(wl&&wl.welcome){ if(welTr(wl,lang)) done(); else { t.classList.add("busy"); welTranslate(id,lang).then(()=>{ t.classList.remove("busy"); if(welTr(wl,lang)) done(); else toast("翻譯失敗，等一下再試試"); }); } break; }
      t.classList.add("busy"); tieTrBoth(id,lang).then(ok=>{ t.classList.remove("busy"); if(ok) done(); }); break; }
    case "tLang": { const m2=t.dataset.m, cur=tieSet(m2).trLang||"zh"; tieModal("翻譯結果語言",`<span class="t-langs">${Object.entries(TR_LANGS).map(([k,v])=>`<button class="t-lang ${cur===k?"on":""}" data-a="tLangSet" data-m="${m2}" data-v="${k}">${v}${cur===k?" ✓":""}</button>`).join("")}</span>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "tLangSet": { saveTieSet(t.dataset.m,{trLang:t.dataset.v}); S.set(K.tieTr,[]); layer.innerHTML=""; render(); toast("翻譯會改成 "+TR_LANGS[t.dataset.v]); break; }
    case "tRecall": recallWhisper(t.dataset.id); { const y=window.scrollY; render(); window.scrollTo(0,y); } toast("已收回訊息"); break;
    case "stkTab": { ui.stkTab=t.dataset.v; const pn=document.querySelector("#stkDock .stk-pan"); if(pn) pn.outerHTML=stkPanel(); break; }
    case "stkSend": { const tok=t.dataset.v; if(!stkOf(tok)) break; const s=session();
      if(s.role==="artist"){ const mid=s.member, Q=tieQ(mid); if(Q.length>=TQ_MAX){ toast(`一次最多 ${TQ_MAX} 則，先把待發訊息送出去吧`); break; } Q.push({text:tok,rid:ui.tReply||null}); tieQSet(mid,Q); ui.tReply=null; ui.scrollChat=true; const y=window.scrollY; render(); window.scrollTo(0,y); break; }
      const m2=route().m; if(!m2||meBlocked()) break; if(fanQuota(m2).left<=0){ quotaBar(); break; } ui.scrollChat=true; fanReply(m2,tok); render(); if(fanQuota(m2).left===0) quotaBar(); break; }
    case "tEmojiToggle": { const i=document.getElementById("win"); if(i) ui.wDraft=i.value; if(stkDockOn()){ stkDock(false); if(i) i.focus(); } else { if(i) i.blur(); stkDock(true); } break; }
    
    
    case "tEditName": ui.tieEditVal=null; navTo("#/fan/chat?m="+t.dataset.m+"&p=name"); break;
    case "tEditNick": ui.tieEditVal=null; navTo("#/fan/chat?m="+t.dataset.m+"&p=nick"); break;
    case "tEditBack": { const st=tieSet(t.dataset.m), val=t.dataset.w==="name"?st.chatName:st.nickname;
      if(ui.tieEditVal!=null&&ui.tieEditVal!==val) tieModal("不保存更改？","",`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="tEditDiscard">確認</button>`,"row");
      else { ui.tieEditVal=null; navBack(); } break; }
    case "tEditDiscard": layer.innerHTML=""; ui.tieEditVal=null; navBack(); break;
    case "tEditSave": { const v=(ui.tieEditVal||"").trim(); if(!v){ toast("名稱不能空白"); break; } if(nameBlock(v)) break;
      saveTieSet(t.dataset.m,t.dataset.w==="name"?{chatName:v}:{nickname:v}); ui.tieEditVal=null; navBack(); toast("已儲存"); break; }
    case "tBgMenu": { const m2=t.dataset.m; if(!document.getElementById("tbgAlbum")){ const d=document.createElement("div"); d.innerHTML=`<input type="file" id="tbgAlbum" accept="image/*" hidden data-m="${m2}"><input type="file" id="tbgCam" accept="image/*" capture="environment" hidden data-m="${m2}">`; root.querySelector(".app").appendChild(d); }
      iosSheet([["選擇照片","tPickAlbum"],["變更背景顏色","tBgColor",`data-m="${m2}"`],["改回預設背景","tBgDef",`data-m="${m2}"`]]); break; }
    case "tBgDef": { const m2=t.dataset.m; layer.innerHTML=""; saveTieSet(m2,{bgMode:"default"}); render(); toast("已改回預設背景"); break; }
    case "tBgColor": layer.innerHTML=""; ui.bgPick=null; ui.bgcTab="color"; navTo("#/fan/chat?m="+t.dataset.m+"&p=bgc"); break;
    case "bgcTab": ui.bgcTab=t.dataset.v; render(); break;
    case "bgcPick": ui.bgPick={mode:t.dataset.mode,v:t.dataset.v}; render(); break;
    case "tBgcOk": { const pk=ui.bgPick; if(!pk) break; const u={bgMode:pk.mode}; if(pk.mode==="color") u.bgColor=pk.v; else u.bgPattern=+pk.v; saveTieSet(t.dataset.m,u); ui.bgPick=null; toast("已變更背景"); navBack(); break; }
    case "tAgree": { const m2=t.dataset.m, A=S.get(K.tieAgree,{}); if(isActive(m2)) A[m2]=tiePeriod(m2); S.set(K.tieAgree,A); S.set(K.tieNotice,true); layer.innerHTML="";
      if(t.dataset.v==="enter") setTimeout(()=>tieCeleCheck(m2),250); else setTimeout(()=>{ const i=document.getElementById("win"); if(i) i.focus(); },50); break; }
    case "celeClose": clearTimeout(ui.celeT); layer.innerHTML=""; break;
    case "tPickSel": { const id=t.dataset.v, gid=t.dataset.g, mode=t.dataset.mode, k=mode==="new"?tpkK(gid):groupArtists(gid).filter(isActive).length, L=Array.isArray(ui.pickSet)?ui.pickSet:[];
      if(mode==="new"&&!tpkRenew(gid)&&L.includes(id)&&isActive(id)){ toast("這位已經在訂閱中"); break; }
      if(L.includes(id)) ui.pickSet=L.filter(x=>x!==id); else if(L.length<k) ui.pickSet=[...L,id]; else { toast(`最多選 ${k} 位，先取消一位再選`); break; } render(); break; }
    case "pickClose": { const c=document.getElementById("pickNo"); if(c&&c.checked) S.set(K.pickNoShow,true); layer.innerHTML=""; const go=ui.pickGo; ui.pickGo=null; if(go) go(); break; }
    case "pickMore": { const c=document.getElementById("pickNo"); if(c&&c.checked) S.set(K.pickNoShow,true); layer.innerHTML=""; tieModal("更改藝人",`一張 ${WHISPER_NAME} 券在使用期間，可以把收訊息的成員換成同一團的另一位，只能換 1 次。<br>換過去之後，聊天室會變成新成員的；券到期、重新購買後，可以再換 1 次。`,`<button class="t-mbtn main" data-a="pickMoreOk">知道了</button>`); break; }
    case "pickMoreOk": { layer.innerHTML=""; const go=ui.pickGo; ui.pickGo=null; if(go) go(); break; }
    case "tPickSave": { const gid=t.dataset.g, mode=t.dataset.mode, own=groupArtists(gid).filter(isActive), sel=Array.isArray(ui.pickSet)?ui.pickSet:own, k=mode==="new"?tpkK(gid):own.length;
      if(sel.length<k){ toast(`還要再選 ${k-sel.length} 位`); break; }
      if(mode==="new"){ tpkBuyDone(gid,tpkRenew(gid)?sel:sel.filter(x=>!own.includes(x))); break; }
      const out=own.filter(x=>!sel.includes(x)), inn=sel.filter(x=>!own.includes(x)); if(!out.length){ navBack(); break; }
      const L=subs(), used=out.filter(x=>(L[x]||{}).swapPer===tiePeriod(x)); if(used.length){ toast(`${used.map(x=>MEMBERS[x].name).join("、")} 的券這段期間已經換過 1 次了`); break; }
      const from=t.dataset.m; openPickNotice(()=>{ out.forEach((x,i)=>{ const rec=L[x], to=inn[i]; if(!rec||!to) return; L[to]={...rec,since:Date.now(),periods:[{start:Date.now(),end:null}],swapPer:Date.now()}; delete L[x]; }); S.set(K.tieSubs,L);
        /* 12/10 換過去的藝人也要有歡迎語（跟新訂閱一樣） */
        { const now=Date.now(); inn.forEach((to,i)=>{ if(!to||!out[i]) return; const c=S.get(K.tieCleared,{}); c[to]=now-1; S.set(K.tieCleared,c); const W=S.get(K.whispers,[]);
          if(MEMBERS[to]&&MEMBERS[to].npc&&typeof npcWelcomeMsgs==="function") S.set(K.whispers,[...W,...npcWelcomeMsgs(to,now)]);
          else S.set(K.whispers,[...W,{id:"wel"+now+Math.random().toString(36).slice(2,5),member:to,from:"artist",welcome:true,to:myEmail(),text:welcomeOf(to),ts:now+1}]); }); } ui.pickSet=null; toast("已更改藝人"); navTo("#/fan/chat?m="+(sel.includes(from)?from:inn[0])); }); break; }
    case "tPickGo": ui.pickSet=null; layer.innerHTML=""; navTo("#/fan/chat?m="+t.dataset.m+"&p=pick"); break;
    case "tKeep": { const L=S.get(K.boxKeep,[])||[], id=t.dataset.id, m0=route().m, room=m0?fanRoom(m0):[]; layer.innerHTML="";
      if(L.includes(id)){ toast(`已經在 ${WHISPER_NAME} BOX 裡了`); break; }
      if(L.filter(x=>room.some(w=>w.id===x)).length>=BOX_MAX){ toast(`${WHISPER_NAME} BOX 最多收藏 ${BOX_MAX} 則，先移除一些再收藏`); break; }
      L.push(id); S.set(K.boxKeep,L); toast(`已收藏到 ${WHISPER_NAME} BOX`); break; }
    case "ptTo": { const d=ui.ptD; if(!d) break; const v=t.dataset.v; d.to=d.to.includes(v)?d.to.filter(x=>x!==v):[...d.to,v]; lsRerender(); break; }
    case "ptSign": if(ui.ptD){ ui.ptD.sign=+t.dataset.v; lsRerender(); } break;
    case "ptGo": { const d=ui.ptD; if(!d) break; const raw=String(d.n).trim().replace(/,/g,""); if(!d.to.length){ toast("先選要給誰"); break; }
      if(!/^\d+$/.test(raw)||(!+raw&&d.sign!==0)){ toast(/[.]/.test(raw)?"積分只能填整數，不能有小數點":d.sign===0?"積分要填 0 或正整數":"積分要填正整數"); break; }   /* 12/15「設定為」可以設 0，加減還是要正整數 */ if(!String(d.why||"").trim()){ toast("原因要填（粉絲會看到）"); break; }
      /* 12/14 送出前先列出「給誰｜原本 → 改後｜原因」，確認了才寫入 */
      const n0=+raw, set0=d.sign===0, rows=d.to.map(e=>{ const a=ACCOUNTS[e]||{}, m=a.member&&MEMBERS[a.member]?a.member:"", cur=ptTraceNow(e,m), nx=cur==null?null:set0?n0:Math.max(0,cur+n0*d.sign); return `<div class="pt-cf"><b>${esc(acctUser(e))}</b><span>${cur==null?"—":fmt(cur)} → <em class="${nx!=null&&cur!=null&&nx<cur?"neg":""}">${nx==null?(set0?fmt(n0):(d.sign>0?"+":"−")+fmt(n0)):fmt(nx)}</em></span></div>`; }).join("");
      tieModal(set0?"確定要把積分設定為這個數字？":d.sign>0?"確定要加積分？":"確定要扣積分？",`<span class="pt-cfl">${rows}</span><span class="pt-cfw">原因：${esc(d.why.trim())}</span>`,`<button class="t-mbtn" data-a="tCloseLayer">再改改</button><button class="t-mbtn main" data-a="ptGoOk">確定送出</button>`,"mrow"); break; }
    case "ptGoOk": { layer.innerHTML=""; const d=ui.ptD; if(!d) break; const n=+String(d.n).trim().replace(/,/g,""); if(!d.to.length||!(n>0||(n===0&&d.sign===0))||!Number.isInteger(n)) break;
      const set=d.sign===0, amt=set?n:n*d.sign, by=myEmail(), now=Date.now(), L=S.get(K.ptGrants,[])||[];
      d.to.forEach((e,i)=>L.push({id:"g"+now.toString(36)+i+Math.random().toString(36).slice(2,5),to:e,n:amt,why:d.why.trim(),by,ts:now,...(set?{set:true}:{})}));
      S.set(K.ptGrants,ptGrKeep(L)); toast(set?`已把 ${d.to.length} 個帳號的積分設定為 ${fmt(n)}`:`已${amt>=0?"加":"扣"} ${fmt(n)} 積分給 ${d.to.length} 個帳號`); ui.ptD={to:[],n:"",why:"",q:"",sign:1}; lsRerender(); break; }
    case "apFold": { const y=scrollY; ui.apOpen={...(ui.apOpen||{}),[t.dataset.v]:!(ui.apOpen||{})[t.dataset.v]}; render(); scrollTo(0,y); break; }
    case "apMore": { const y=scrollY; ui.apMore={...(ui.apMore||{}),[t.dataset.v]:!(ui.apMore||{})[t.dataset.v]}; render(); scrollTo(0,y); break; }
    case "snRpTg": { const d=snDB(), me=snMeId(), id=t.dataset.id; d.rp=d.rp||{}; const L=d.rp[me]||[], on=L.some(x=>x.id===id); d.rp[me]=on?L.filter(x=>x.id!==id):[{id,ts:Date.now()},...L]; snSave(d); toast(on?"已取消轉發":"已轉發到你的個人檔案"); hap(on?6:10);
      /* 只改這顆按鈕和數字（不整頁重畫，畫面不會跳） */
      const P=d.posts.find(x=>x.id===id), btns=document.querySelectorAll(`[data-a="snRpTg"][data-id="${CSS.escape(id)}"]`);
      if(btns.length&&P){ const n=snRpN(d,P); btns.forEach(b=>{ b.classList.toggle("rpd",!on); b.classList.toggle("on",!on); let c=b.querySelector("b"); if(n){ if(!c){ c=document.createElement("b"); b.appendChild(c); } c.textContent=snN(n); } else if(c&&b.closest(".sn-acts")) c.remove(); AN.bounce(b); }); }
      else { const sc=document.querySelector(".sn"), y=sc?sc.scrollTop:scrollY; render(); const s2=document.querySelector(".sn"); if(s2) s2.scrollTop=y; else scrollTo(0,y); } break; }
    case "snSugTg": ui.snSugOpen=ui.snSugOpen===t.dataset.v?null:t.dataset.v; { const y=scrollY; render(); scrollTo(0,y); } break;
    case "iosStkX": { if(e.target===t||t.tagName==="BUTTON"){ const w=t.closest(".ios-w.stk"); if(w){ w.classList.add("bye"); setTimeout(()=>w.remove(),200); } ui.amItem=null; } break; }
    case "snDmNew": { const i=document.getElementById("snDmQ"); if(i){ i.focus(); } break; }
    case "snCallX": toast("SNS 的通話和語音訊息還沒開放"); break;
    case "snDmStk": { const i=document.getElementById("snDmIn"); if(i){ i.value+=["💜","🥹","✨","😆","🫶"][Math.floor(Math.random()*5)]; i.dispatchEvent(new Event("input",{bubbles:true})); i.focus(); } break; }
    case "snDmPlus": { const f=document.querySelector(".sn-dmpic2"); if(f) f.click(); break; }
    case "boxEdit": ui.boxEdit=!ui.boxEdit; render(); break;
    case "boxDel": { if(t.closest(".ph-view,.ios-w")) layer.innerHTML=""; S.set(K.boxKeep,(S.get(K.boxKeep,[])||[]).filter(x=>x!==t.dataset.id)); if(!(S.get(K.boxKeep,[])||[]).length) ui.boxEdit=false; render(); break; }
    case "tTrSheet": { layer.innerHTML=""; const b=document.querySelector(`[data-a="tTranslate"][data-id="${t.dataset.id}"]`); if(b) b.click(); else { const s2=new Set(S.get(K.tieTr,[])); s2.add(t.dataset.id); S.set(K.tieTr,[...s2]); const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "tBgTab": ui.tieBgTab=t.dataset.v; openTieBgMenu(t.dataset.m); break;
    case "tBgSet": { const mode=t.dataset.mode, u={bgMode:mode};
      if(mode==="color") u.bgColor=t.dataset.v; if(mode==="pattern") u.bgPattern=Number(t.dataset.v);
      saveTieSet(t.dataset.m,u); layer.innerHTML=""; render(); break; }
    case "aTieBg": openArtTieBg(); break;
    case "trAsk": { ui.trAsk=ui.trAsk||new Set(); const k=t.dataset.k; ui.trAsk.add(k); const s=ui.trSrc[k]; t.textContent="翻譯中…"; if(cmTrGet(k)) trPaint(k); else if(s) trNeedT(k,s.text); break; }
    case "pdJump": { const l=document.getElementById("csl"); if(l) l.scrollTo({top:l.scrollHeight,behavior:"smooth"}); break; }
    case "plOrig": { e&&e.stopPropagation&&e.stopPropagation(); ui.ptOrig=ui.ptOrig||new Set(); const k="pl:"+t.dataset.id; if(ui.ptOrig.has(k)) ui.ptOrig.delete(k); else ui.ptOrig.add(k); const pv=t.closest(".pv"), po=getPosts().find(x=>x.id===t.dataset.id); if(pv&&po) pv.outerHTML=pollCard(po); break; }   /* 12/11 投票：跟一般貼文一樣可以切換原文／翻譯 */
    case "trOrig": { ui.ptOrig=ui.ptOrig||new Set(); const k=t.dataset.k; if(ui.ptOrig.has(k)) ui.ptOrig.delete(k); else ui.ptOrig.add(k); trPaint(k); break; }
    case "tieArw": { ui.tReply=t.dataset.id; render(); const i=document.getElementById("win"); if(i) i.focus(); break; }
    
    case "tqDel": { const mid=session().member, Q=tieQ(mid); Q.splice(+t.dataset.i,1); tieQSet(mid,Q); layer.innerHTML=""; render(); break; }
    case "tqPreview": openTieQPreview(); break;
    case "tqBack": layer.innerHTML=""; break;
    case "tqSend": iosAlert(`要傳送 ${WHISPER_NAME} 嗎？`,"確認後，訊息會一起傳送。",`<button data-a="tCloseLayer">取消</button><button data-a="tqSendOk">確認</button>`); break;
    case "tqSendOk": { const mid=session().member, Q=tieQ(mid); layer.innerHTML=""; if(!Q.length||ui.tqBusy) break; ui.tqBusy=mid; ui.scrollChat=true; render();
      (async()=>{ const up={}; await Promise.all(Q.filter(q=>q.kind).map(async q=>{ try{ const b=await MDB.get(q.mid); up[q.mid]=!!b&&await hbUpload(q.mid,b); }catch(_){} }));   /* 照片、語音先一起上傳完，訊息再照順序一次送出 */
        const fail=Q.filter(q=>q.kind&&!up[q.mid]);   /* 12/23 送完整批才解鎖（之前上傳完就解鎖，中途再按一次會整批重送） */   /* 12/14 上傳失敗的照片、語音留在待傳區，按傳送只重試它們（文字已經送出，不會再發一遍） */
        /* 12/15 每一則都要確認真的寫進聊天室；寫不進去的那則也留在待傳區，成功的不會重送 */
        const same=(x,q)=>x.member===mid&&x.from==="artist"&&!x.recalled&&(q.kind?x.mid===q.mid:(x.text===q.text||x.ko===q.text));
        const has=(q,t0)=>{ try{ return getWhispers().some(x=>same(x,q)&&x.ts>=t0); }catch(_){ return false; } };
        /* 12/23 重試時：聊天室裡 30 分鐘內已經有一樣的那則（其實上次有送出去）就不再送，不會變成兩則 */
        const sentBefore=q=>{ try{ return !!q.fail&&getWhispers().some(x=>same(x,q)&&x.ts>Date.now()-30*60e3); }catch(_){ return false; } };
        for(const q of Q){ if(q.kind&&!up[q.mid]) continue; if(sentBefore(q)) continue; const t0=Date.now(); try{ if(q.kind) sendWhisperMedia(mid,q.kind,q.mid,q.kind==="photo"?{w:q.w,h:q.h}:{dur:q.dur}); else sendWhisper(mid,q.text,q.rid); }catch(_){} if(!has(q,t0)) fail.push(q); await new Promise(r=>setTimeout(r,8)); }
        ui.tqBusy=null; tieQSet(mid,Q.filter(q=>fail.includes(q)).map(q=>({...q,fail:1})));   /* 12/21 沒傳出去的標記起來，聊天室裡寫「有 N 則未送出・重試」 */
        ui.scrollChat=true; render(); if(fail.length) toast(`${fail.length} 則沒傳出去，留在待傳區，再按傳送重試（傳成功的不會重送）`); else tieToast("已傳送"); })(); break; }
    case "tkNew": { const ms=tkTargets(); ui.tkD={mid:ms[0]||null,shares:1,deco:{...TRUCK_DECO0(),from:tkNm()||""}}; render(); window.scrollTo(0,0); break; }
    case "tkMid": tkKeep(); ui.tkD.mid=t.dataset.v; render(); break;
    case "tkPal": tkKeep(); ui.tkD.deco.pal=+t.dataset.v; render(); break;
    case "tkTog": tkKeep(); ui.tkD.deco[t.dataset.v]=ui.tkD.deco[t.dataset.v]===false||(!ui.tkD.deco[t.dataset.v]&&t.dataset.v!=="stand"); render(); break;
    case "tkShares": tkKeep(); ui.tkD.shares=Math.max(1,Math.min(5,ui.tkD.shares+(+t.dataset.v))); render(); break;
    case "tkCancel": ui.tkD=null; render(); break;
    case "tkImg": { tkKeep(); const k=t.dataset.v, inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0||!ui.tkD) return; const f=await cropImg(f0,{ratio:TK_IMG_R[k]||1,max:1200}); if(!f) return; const b=await shrinkImg(f,560), du=b&&await blobDU(b); if(du&&ui.tkD){ ui.tkD.deco[k]=du; render(); } };
      pickClick(inp); break; }
    case "tkGo": { tkKeep(); const d=ui.tkD; if(!d||!d.mid){ toast("先選要送給誰"); break; } const share=Math.ceil(TRUCK_PRICE/d.shares), m=tkM(d.mid);
      ask(d.shares>1?`發起 ${d.shares} 人分攤，送餐車給 ${m.name}？你先付 ${fmt(share)} 積分，其他人可以在「一起出錢」加入。`:`送一台應援餐車給 ${m.name}？要 ${fmt(share)} 積分。`,()=>{ const tk=tkBuy(d.deco,d.mid,d.shares); if(!tk) return; ui.tkD=null; ui.tkView=tk.id; render(); window.scrollTo(0,0);
        toast(tkFunded(tk)?(tkState(tk)==="done"?"餐車送到了！":`餐車準備好了，等${tkKind(tk)}那天送到`):"發起分攤了，等大家一起出錢"); },{title:"應援餐車",ok:"確定",danger:false}); break; }
    case "tkTab": { const v=t.dataset.v; segSwitch(t,()=>{ ui.tkTab=v; ui.tkView=null; },v==="out"?1:-1); break; }
    case "tkView": { if(e.target.closest('[data-a="tkJoin"]')) break; ui.tkView=t.dataset.v; render(); window.scrollTo({top:0,behavior:"smooth"}); break; }
    case "tkJoin": { const tk=getTrucks().find(x=>x.id===t.dataset.v); if(!tk) break; ask(`一起出錢送餐車給 ${MEMBERS[tk.mid].name}？要 ${fmt(tkShare(tk))} 積分。`,()=>{ if(tkJoin(tk.id)){ ui.tkView=tk.id; render(); toast(tkFunded(getTrucks().find(x=>x.id===tk.id))?"湊齊了！":"出錢成功"); } },{title:"應援餐車",ok:"確定",danger:false}); break; }
    case "tkDel": ask("要刪除這台餐車嗎？",()=>{ S.set(K.trucks,(S.get(K.trucks,[])||[]).filter(x=>x.id!==t.dataset.v)); render(); toast("已刪除"); }); break;
    case "tieQuietList": { const L=tieQuiet(); tieModal("TIE 3 天沒傳訊息","",`${L.map(x=>`<span class="info-row"><em>${esc(MEMBERS[x.mid].name)}</em>${x.days} 天${x.last?"・最後一則 "+ymd(x.last):"・還沒傳過"}</span>`).join("")}<button class="t-mbtn" data-a="tCloseLayer">關閉</button>`); break; }
    case "aBgTab": ui.tieBgTab=t.dataset.v; openArtTieBg(); break;
    case "aBgSet": { const mid=session().member, A=S.get(K.tieArtBg,{})||{}, mode=t.dataset.mode;
      if(mode==="default") delete A[mid]; else A[mid]={bgMode:mode,...(mode==="color"?{bgColor:t.dataset.v}:{bgPattern:Number(t.dataset.v)})};
      S.set(K.tieArtBg,A); layer.innerHTML=""; render(); toast("已變更聊天室背景"); break; }
    case "aBgAlbum": { const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const f=await cropImg(f0,{ratio:cropPhone(),max:1400}); if(!f) return;
        const rd=new FileReader(); rd.onload=()=>{ const img=new Image(); img.onload=()=>{ const k=Math.min(1,900/Math.max(img.width,img.height)), c=document.createElement("canvas");
          c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext("2d").drawImage(img,0,0,c.width,c.height);
          openBgPreview(c.toDataURL("image/jpeg",.78),"aBgPvOk"); }; img.src=rd.result; }; rd.readAsDataURL(f); };
      pickClick(inp); break; }
    case "tPickAlbum": document.getElementById("tbgAlbum").click(); break;
    case "tBgPvOk": { if(ui.bgPv) saveTieSet(t.dataset.m,{bgMode:"photo",bgImage:ui.bgPv}); ui.bgPv=null; layer.innerHTML=""; render(); toast("已換上新背景"); break; }
    case "aBgPvOk": { if(ui.bgPv){ const A=S.get(K.tieArtBg,{})||{}; A[session().member]={bgMode:"photo",bgImage:ui.bgPv}; S.set(K.tieArtBg,A); } ui.bgPv=null; layer.innerHTML=""; render(); toast("已變更聊天室背景"); break; }
    
    case "tBadge": { const m2=t.dataset.m, st=tieSet(m2);
      iosAlert(`ARTIST 徽章設置為 OFF 時，${WHISPER_NAME} 對話窗內不顯示 ARTIST 徽章。`,"",`<button data-a="tBadgeSet" data-m="${m2}" data-v="0">OFF</button><button data-a="tBadgeSet" data-m="${m2}" data-v="1">ON</button>`); break; }
    case "tBadgeSet": saveTieSet(t.dataset.m,{badge:t.dataset.v==="1"}); layer.innerHTML=""; render(); break;
    case "tHistory": { const m2=t.dataset.m;
      tieModal("載入歷史對話","會重新下載這個聊天室的全部對話，建議在 Wi-Fi 環境下進行。要載入嗎？",`<button class="t-mbtn main" data-a="tHistoryOk" data-m="${m2}">確認載入</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "tHistoryOk": { const m2=t.dataset.m; tieModal("載入歷史對話","正在載入…",`<span class="t-spin"></span>`);
      setTimeout(()=>{ restoreRoom(m2); layer.innerHTML=""; render(); toast("已載入所有歷史對話"); },1200); break; }
    case "closeSheet": if(e.target===t||t.tagName==="BUTTON"){ ui.sheet=null; layer.innerHTML=""; render(); } break;
    case "expand": ui.expanded.add(t.dataset.id); render(); break;
    case "like": {
      const res=toggleLike(t.dataset.id); if(!res) break;
      t.classList.toggle("liked",res.liked); t.setAttribute("aria-pressed",res.liked); t.querySelector("span").textContent=fmt(res.likes);
      t.classList.remove("pop"); void t.offsetWidth; if(res.liked){ t.classList.add("pop"); AN.heart(t); } break; }
    case "publish": {
      const text=ui.composeText.trim(); if(!text&&!(ui.composeMedia||[]).length&&!ui.composePoll) break;
      if(ui.composeVis==="pw"&&!String(ui.composePw||"").trim()){ toast("私密貼文要設定密碼"); break; }
      /* 12/15 票選時間：固定時長從「發布這一刻」才開始算；自訂截止時間發布前再檢查一次（草稿放久了可能已經過了） */
      if(ui.composePoll){ const cp=ui.composePoll; if(cp.dur==="custom"){ const end=Date.parse(cp.endIn); if(!(end>Date.now()+60e3)){ toast("票選的結束時間已經過了，點票選改一下再發布"); break; } cp.end=end; } else { const d=PL_DUR.find(x=>x[0]===cp.dur); if(d) cp.end=Date.now()+d[2]; } }
      const {post:np,reached}=createPost(session().member,text,ui.composeColor,ui.composeTag,ui.composeMedia,ui.composeVis,String(ui.composePw||"").trim(),ui.composePoll); ui.composePoll=null; ui.composeTag="日常"; ui.composeMedia=[]; ui.composeVis="all"; ui.composePw="";
      ui.composeText=""; ui.composeColor=null; if(route().sub==="write") navBack(); else render();
      toast(reached?"已發布，粉絲收到通知了":"已發布"); break; }
    case "del": ask("確定要刪除這則動態嗎？",()=>{ deletePost(t.dataset.id); render(); toast("已刪除"); }); break;
    case "swapRole": swapRole(); break;
    case "reset": ask("要清除所有示範資料、回到初始狀態嗎？",()=>{ ui.sheet=null; layer.innerHTML=""; Object.values(K).forEach(k=>S.del(k)); SS.del(); try{ Object.keys(localStorage).filter(k=>k.startsWith("daisuki_")&&k.includes("@")).forEach(k=>localStorage.removeItem(k)); }catch(err){} ui.expanded=new Set(); 
seedStores(); seedStores2(); seedMascots(); ui.feedTab="feed"; go("auth"); }); break;
    case "logout": if(document.getElementById("coach")) tutClose(); SS.del(); if(HB_ON) hbLogout(); VP.a&&VP.a.pause(); ui.sheet=null; layer.innerHTML=""; window.scrollTo(0,0); go("auth"); window.scrollTo(0,0); break;
    default: return CLICK_NO;
  } }
