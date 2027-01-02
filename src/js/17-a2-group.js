/* =========================================================
   點擊動作（社群、相簿、SHOP）：從 10-點擊互動.js 的大 switch 搬出來，內容沒改
   回傳 CLICK_NO＝這裡沒有這個動作，交給下一份
   ========================================================= */
function clickCm(a,t,e,r){ switch(a){
    case "openEvent": ui.feedTab=t.dataset.ek==="spot"?"spot":"party"; ui.focusEv=t.dataset.ev; go("fan"); break;
    case "reserve": { const on=toggleReserve(t.dataset.id); render(); toast(on?"已預約，活動前會提醒你 💜":"已取消預約"); break; }
    case "heart": if(ui.heartPtr){ ui.heartPtr=false; break; } sendHeart(t.dataset.id); break;
    case "lpPick": { const i=document.getElementById("ltitle"), cur=i?i.value:(ui.lTitle||""); ui.lpT=ui.lpT||{}; ui.lpT[ui.lPlan||""]=cur;   /* 12/15 臨時標題、各場次標題各自記住，切來切去不會互相蓋掉 */
      ui.lPlan=t.dataset.v||null; const p=ui.lPlan&&getPlans().find(x=>x.id===ui.lPlan); const k=ui.lPlan||""; ui.lTitle=k in ui.lpT?ui.lpT[k]:p?(p.title||""):""; const y=window.scrollY; render(); window.scrollTo(0,y); break; }
    case "startLive": { const title=(document.getElementById("ltitle")||{value:""}).value.trim(); ui.lTitle=title; const p=ui.lPlan&&getPlans().find(x=>x.id===ui.lPlan);
      tieModal("現在開播？",`${title?`<b>${esc(title)}</b><br>`:"沒有寫標題，會用預設標題。<br>"}${p?"排好的這一場現在開始，預告會收掉。":""}粉絲會收到開播通知。`,`<button class="t-mbtn" data-a="tCloseLayer">再等等</button><button class="t-mbtn main" data-a="startLiveGo">開播</button>`,"mrow"); break; }
    case "startLiveGo": { layer.innerHTML=""; const title=String(ui.lTitle||"").trim(); ui.hostReply=null; const pid=ui.lPlan; ui.lPlan=null; const {l:nl,reached}=startLive(session().member,title,pid); ui.lTitle=""; ui.lDraft=""; render(); window.scrollTo(0,0);
      toast(reached?"開播了！粉絲收到通知了":"開播了！"); break; }
    case "delEvent": ask("確定要刪除這個活動嗎？",()=>{ deleteEvent(t.dataset.id); render(); toast("已刪除"); }); break;
    case "shOpen": ui.srch={key:t.dataset.k,q:""}; render(); { const i=document.getElementById("shq"); if(i) i.focus(); } break;
    case "shClear": ui.srch.q=""; render(); { const i=document.getElementById("shq"); if(i) i.focus(); } break;
    case "shClose": ui.srch=null; ui.scrollChat=!!document.querySelector(".t-msgs"); render(); break;
    case "toAdmin": switchTo("admin"); break;
    case "ag": ui.adminGroup=t.dataset.v; render(); break;
    case "rpRemove": resolveReport(t.dataset.id,"remove"); render(); toast("已刪除內容"); break;
    case "mute": { const key=t.dataset.v, h=t.dataset.h, all=getMutes(); all[key]=h==="ban"?{ban:true,ts:Date.now()}:{until:Date.now()+(+h)*3600e3,ts:Date.now()}; S.set(K.mutes,all); render(); toast(h==="ban"?"已停權這個帳號":`已禁言 ${+h>=168?"7 天":"24 小時"}`); break; }
    case "unmute": { const all=getMutes(); delete all[t.dataset.v]; S.set(K.mutes,all); render(); toast("已解除"); break; }
    case "amDo": amApply(t.dataset.v); break;
    case "amC": { const c=S.get(K.comments,[]).find(x=>x.id===t.dataset.c); if(!c) break; admQuick({kind:"comment",commentId:c.id,postId:c.postId,text:c.text,name:c.name,by:c.by,who:whoBy(c.by,c.name)}); break; }
    case "amFp": { const p=S.get(K.fanPosts,[]).find(x=>x.id===t.dataset.id); if(!p) break; admQuick({kind:"fanpost",id:p.id,text:p.text,name:p.name,by:p.by,who:whoBy(p.by,p.name)}); break; }
    case "liveRep": { const l=getLive(route().id); if(!l) break; const x=l.msgs.find(m=>String(m.ts)===t.dataset.ts); if(!x) break;
      if(isAdminAcct()){ admQuick({kind:"live",ref:{liveId:l.id,ts:x.ts,by:x.by},text:x.text,name:x.name,by:x.by,who:whoBy(x.by,x.name)}); break; }
      ask(`檢舉「${x.name||"粉絲"}」的留言：「${x.text}」？管理員會審核。`,()=>{ reportItem("live",{liveId:l.id,ts:x.ts,text:x.text,name:x.name,by:x.by,who:whoBy(x.by,x.name)}); toast("已送出檢舉，謝謝你"); },{title:"檢舉留言",ok:"檢舉"}); break; }
    case "hostRep": { const l=myLive(session().member), hr=ui.hostReply; if(!l||!hr) break; const x=l.msgs[hr.i]; if(!x) break;
      if(isAdminAcct()){ ui.hostReply=null; admQuick({kind:"live",ref:{liveId:l.id,ts:x.ts,by:x.by},text:x.text,name:x.name,by:x.by,who:whoBy(x.by,x.name)}); break; }
      ask(`檢舉「${x.name||"粉絲"}」的留言：「${x.text}」？管理員會審核。`,()=>{ reportItem("live",{liveId:l.id,ts:x.ts,text:x.text,name:x.name,by:x.by,who:whoBy(x.by,x.name)}); ui.hostReply=null; render(); toast("已送出檢舉"); },{title:"檢舉留言",ok:"檢舉"}); break; }
    case "tieRep": { const w=getWhispers().find(x=>x.id===t.dataset.id); if(!w) break; const mid=session().member, sh=fanShown(w,mid);
      if(isAdminAcct()){ admQuick({kind:"tie",ref:{wid:w.id,mid,by:w.by},text:w.text,name:w.name||fanAlias(fanKey(w)),by:w.by,who:fanKey(w)}); break; }
      ask(`檢舉${sh.name?"「"+sh.name+"」":"這位粉絲"}傳來的訊息：「${w.text}」？管理員會審核。`,()=>{ reportItem("tie",{wid:w.id,mid,text:w.text,name:w.name||fanAlias(fanKey(w)),who:fanKey(w)}); toast("已送出檢舉"); },{title:"檢舉訊息",ok:"檢舉"}); break; }
    case "rpDismiss": resolveReport(t.dataset.id,"dismiss"); render(); toast("已駁回檢舉"); break;
    case "hide": { const p=S.get(K.posts,[]).find(x=>x.id===t.dataset.id); setHidden(t.dataset.id,!p.hidden); render(); toast(p.hidden?"已恢復貼文":"已隱藏，粉絲看不到這則貼文了"); break; }
    case "admDel": ask("確定要永久刪除這則貼文嗎？留言也會一起刪除。",()=>{ deletePost(t.dataset.id); render(); toast("已刪除貼文"); }); break;
    case "admEndLive": ask("確定要強制關閉這場直播嗎？",()=>{ endLive(t.dataset.id); render(); toast("已將直播間切換為休息狀態"); }); break;
    case "announce": { const text=document.getElementById("atext").value.trim(); if(!text){ toast("請輸入公告內容"); break; } ui.aDraft=text;   /* 12/21 修改清單：發公告前先看對象、時間、內容 */
      const n=Object.keys(ACCOUNTS).filter(e=>e!==DEMO_FAN).length, d=new Date();
      tieModal("確定發布公告？",`<span class="pt-cfl"><span class="pt-cf"><b>對象</b><span>全部帳號（${n} 個）</span></span><span class="pt-cf"><b>時間</b><span>現在（${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}）</span></span></span><span class="pt-cfw" style="white-space:pre-wrap">${esc(text)}</span>`,`<button class="t-mbtn" data-a="tCloseLayer">再改改</button><button class="t-mbtn main" data-a="announceOk">確定發布</button>`,"mrow"); break; }
    case "announceOk": { layer.innerHTML=""; const text=String(ui.aDraft||"").trim(); if(!text) break; publishAnnounce(text); ui.aDraft=""; render(); toast("已發布，粉絲收到通知了"); break; }
    case "pinDel": { const P={...(S.get(PIN_HIDE,{})||{})}; P[t.dataset.id]=Date.now(); S.set(PIN_HIDE,P); render(); toast("已撤下置頂"); break; }
    case "annDel": { const a=getAnns().find(x=>x.id===t.dataset.id); { const G={...annGone()}; G[t.dataset.id]=Date.now(); S.set(ANN_GONE,G); } S.set(K.anns,S.get(K.anns,[]).filter(x=>x.id!==t.dataset.id)); if(a) S.set(K.notifs,getNotifications().filter(n=>!(n.kind==="system"&&n.text===a.text.slice(0,120)))); render(); toast("已撤下公告"); break; }
    case "exCat": ui.exCat=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "exAll": ui.exAll=!ui.exAll; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "gOpen": openGroup(t.dataset.v); break;
    case "cmGo": { const r=route(); if(!r.id) break; layer.innerHTML=""; if(t.dataset.v==="meEdit") ui.meDraft=null; if(t.dataset.v==="write") ui.cwHide=false; navTo(grpHash(r.id,t.dataset.v)); window.scrollTo(0,0); break; }
    case "cmMore": openCmMore(route().id); break;
    case "cmFab": openCmFab(route().id); break;
    case "aFab": openArtFab(); break;
    case "forgotPw": openForgot(); break;
    case "artNotifs": openArtNotifs(); break;
    case "anF": ui.anF=t.dataset.v; openArtNotifs(true); break;
    
    case "meNickEd": tieModal("名稱","",`<input id="meNickIn" class="a-nick-in" maxlength="20" placeholder="輸入文字" value="${esc(ME.name)}"><button class="t-mbtn main" data-a="meNickOk">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break;
    case "meNickOk": { const v=((document.getElementById("meNickIn")||{}).value||"").trim(); if(!v){ toast("名稱不能空白"); break; } if(nameBlock(v)) break; setNick(v); layer.innerHTML=""; render(); toast("已更新名稱"); break; }
    case "fgClose": if(e.target===t||t.tagName==="BUTTON") closeForgot(); break;
    case "tReplyX": ui.tReply=null; render(); break;
    case "pollNew": openPollEd(); break;
    case "pollDel": ui.composePoll=null; render(); break;
    case "pollX": layer.innerHTML=""; break;
    case "pollAdd": ui.pollDraft.opts.push({t:""}); setLayer(pollEdHtml(),"poll"); { const ins=layer.querySelectorAll(".vt-in"); if(ins.length) ins[ins.length-1].focus(); } break;
    case "pollRm": ui.pollDraft.opts.splice(+t.dataset.i,1); setLayer(pollEdHtml(),"poll"); break;
    case "pollDur": ui.pollDraft.dur=t.dataset.v; setLayer(pollEdHtml(),"poll"); break;
    case "pollOk": { const d=ui.pollDraft; if(!pollOk()) break; let end; if(d.dur==="custom"){ end=Date.parse(d.end); if(!(end>Date.now()+60e3)){ toast("結束時間要比現在晚喔"); break; } } else end=Date.now()+PL_DUR.find(x=>x[0]===d.dur)[2];
      ui.composePoll={q:d.q.trim(),opts:d.opts.filter(o=>o.t.trim()).map(o=>({t:o.t.trim(),img:o.img||""})),end,dur:d.dur,endIn:d.end}; layer.innerHTML=""; render(); break; }
    case "pollVote": { const V=S.get(K.pollVotes,{}), p=getPosts().find(x=>x.id===t.dataset.id); if(!p||!p.poll||V[p.id]!=null) break; if(Date.now()>=p.poll.end){ toast("票選已經結束了"); break; } V[p.id]=+t.dataset.i; S.set(K.pollVotes,V); { const PL=S.get(K.posts,[]), q=PL.find(x=>x.id===p.id); if(q&&q.poll){ q.poll.base=q.poll.opts.map((o,i)=>((q.poll.base&&q.poll.base[i])||0)+(i===+t.dataset.i?1:0)); S.set(K.posts,PL); } } { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "fabClose": if(e.target===t||t.tagName==="BUTTON") closeFab(); break;
    case "awCancel": { const has=String(ui.composeText||"").trim()||(ui.composeMedia||[]).length||ui.composePoll; if(!has){ awClear(); navBack(); break; }
      tieModal("要儲存草稿嗎？","捨棄的話，文字、照片、票選都會一起清掉。",`<button class="t-mbtn" data-a="awDiscard">捨棄</button><button class="t-mbtn" data-a="tCloseLayer">繼續編輯</button><button class="t-mbtn main" data-a="awSave">儲存草稿</button>`,"mrow"); break; }
    case "awSave": ui.awDraft={text:ui.composeText||"",media:(ui.composeMedia||[]).slice(),pw:ui.composePw||"",color:ui.composeColor,poll:ui.composePoll||null,tag:ui.composeTag,vis:ui.composeVis||"all"}; awDrSet(ui.awDraft); awClear(); layer.innerHTML=""; navBack(); toast("草稿存在這支手機，下次開「"+ART_W[ui.awDraft.vis]+"」會帶入"); break;
    case "awDiscard": ui.awDraft=null; awDrSet(null); awClear(); layer.innerHTML=""; navBack(); break;
    case "dbFold": { ui.dbFold=ui.dbFold||{}; ui.dbFold[t.dataset.v]=!ui.dbFold[t.dataset.v]; dbReform(); break; }
    case "aWriteNew": { const v=ART_W[t.dataset.v]?t.dataset.v:"all"; ui.composeVis=v; awClear(); layer.innerHTML=""; navTo("#/artist/write?p="+v); window.scrollTo(0,0); break; }
    case "aWrite": { const v=ART_W[t.dataset.v]?t.dataset.v:"all", dr=ui.awDraft||(ui.awDraft=awDrGet());
      /* 12/15 草稿要跟著原本的對象：私密草稿不能直接帶進公開貼文 */ if(dr&&(dr.vis||"all")!==v){ const dv=ART_W[dr.vis]?dr.vis:"all"; tieModal("你有一篇「"+ART_W[dv]+"」草稿",`草稿是存在「${ART_W[dv]}」裡的，不會自動帶進「${ART_W[v]}」。`,`<button class="t-mbtn" data-a="aWriteNew" data-v="${v}">開新的「${ART_W[v]}」</button><button class="t-mbtn on" data-a="aWrite" data-v="${dv}">繼續寫草稿</button>`); break; }
      ui.composeVis=v; if(dr){ ui.composeText=dr.text; ui.composeMedia=dr.media; ui.composePw=dr.pw; ui.composeColor=dr.color; ui.composePoll=dr.poll; ui.composeTag=dr.tag||"日常"; ui.awDraft=null; awDrSet(null); toast("已帶入上次存的草稿"); } else { awClear(); }   /* 12/14 開新的一篇：沒有草稿就整個清乾淨（以前票選會黏著） */ layer.innerHTML=""; navTo("#/artist/write?p="+v); window.scrollTo(0,0); break; }
    case "ltAll": ui.ltAll=!!t.dataset.v; render(); break;
    case "ltAllMe": ui.ltAllMe=!!t.dataset.v; render(); break;
    case "ltArtAll": ui.ltArtAll=!!t.dataset.v; render(); break;   /* Letter 分頁預設「全部」（ui.ltAll 沒設過＝全部）；ME 裡預設「我的」 */
    case "aLtHeart": { const mid=session().member, A=S.get(K.fanLettersAll,[])||[], l=A.find(x=>x.id===t.dataset.v); if(!l||!mid) break; const h={...(l.heart||{})}; if(h[mid]) delete h[mid]; else h[mid]=Date.now(); l.heart=h; S.set(K.fanLettersAll,A); try{ const R=ltSeen(); R[l.id]=1; localStorage.setItem("hc_lt_seen",JSON.stringify(R)); }catch(e){} render(); break; }
    case "ltOpen": { ui.ltOpen={...(ui.ltOpen||{}),[t.dataset.v]:!(ui.ltOpen||{})[t.dataset.v]}; render(); break; }
    case "aLtRead": { ui.ltOpen={...(ui.ltOpen||{}),[t.dataset.v]:!(ui.ltOpen||{})[t.dataset.v]}; const R=ltSeen(); R[t.dataset.v]=1; try{ localStorage.setItem("hc_lt_seen",JSON.stringify(R)); }catch(e){} render(); break; }
    case "cmLetterTo": openLetterTo(t.dataset.v); break;
    case "cmLetter": { const r=route(); layer.innerHTML=""; ui.ltTpl=null; navTo(grpHash(r.id,"letter",t.dataset.v)); window.scrollTo(0,0); break; }
    case "ltTpl": { ui.ltTpl=+t.dataset.v; const tx=document.getElementById("ltTxt"), keep=tx?tx.value:""; render(); const n=document.getElementById("ltTxt"); if(n) n.value=keep; break; }
    case "ltX": { const tx=(document.getElementById("ltTxt")||{}).value||""; if(!tx.trim()){ navBack(); break; } ui.ltHold=tx; tieModal("確定要取消撰寫嗎？","取消時，截至目前撰寫的內容不會儲存。",`<button class="t-mbtn" data-a="ltDiscard">取消撰寫</button><button class="t-mbtn main" data-a="ltSave">臨時儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "ltDiscard": { const r=route(), D=S.get(K.ltDraft,{}); delete D[ltKey(r.id,r.m)]; S.set(K.ltDraft,D); layer.innerHTML=""; navBack(); break; }
    case "ltSave": { const r=route(), D=S.get(K.ltDraft,{}); D[ltKey(r.id,r.m)]={text:ui.ltHold||"",tpl:ui.ltTpl||0}; S.set(K.ltDraft,D); layer.innerHTML=""; toast("已臨時儲存"); navBack(); break; }
    case "ltDone": { const tx=((document.getElementById("ltTxt")||{}).value||"").trim(); if(!tx){ toast("先寫點什麼吧"); break; } if(ltMineMonth()>=LT_MAX){ toast(`這個月的 ${LT_MAX} 封已經寫完了，下個月再寫吧`); break; } const gid=t.dataset.g, to=t.dataset.v, L=S.get(K.fanLetters,[]); const lt={id:"lt"+Date.now(),gid,to,text:tx,tpl:ui.ltTpl||0,ts:Date.now(),by:myEmail()}; L.push(lt); S.set(K.fanLetters,L); S.set(K.fanLettersAll,[...(S.get(K.fanLettersAll,[])||[]),lt]);   /* 共用一份：藝人才收得到 */ const D=S.get(K.ltDraft,{}); delete D[ltKey(gid,to)]; S.set(K.ltDraft,D); toast(`粉絲信已送給 ${MEMBERS[to]?artName(to,"feed"):groupOf(gid).name}`); navBack(); break; }
    case "cwHide": t.classList.toggle("on"); ui.cwHide=t.classList.contains("on"); t.setAttribute("aria-checked",ui.cwHide); break;
    case "cwPost": { const tx=((document.getElementById("cwTxt")||{}).value||"").trim(); if(!tx&&!(ui.cwImgs||[]).length) break; const gid=t.dataset.v, L=S.get(K.fanPosts,[]); L.push({id:"fp"+Date.now(),gid,text:tx,ts:Date.now(),name:cmProf(gid).nick,g:3,mine:true,by:myEmail(),hideArt:!!ui.cwHide,...((ui.cwImgs||[]).length?{imgs:ui.cwImgs.slice()}:{})}); S.set(K.fanPosts,L); ui.cwImgs=[]; ui.cmFeed="fan"; toast("已發布"); navBack(); break; }   /* 發完回到原本的社群，不留下「撰寫貼文」那一頁 */
    case "cmMeTab": ui.cmMeTab=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "meHide": t.classList.toggle("on"); t.setAttribute("aria-checked",t.classList.contains("on")); break;
    case "meSave": { const gid=t.dataset.v, P=S.get(K.cmProf,{}), x=cmProf(gid), nk=((document.getElementById("meNick")||{}).value||"").trim(); if(!nk){ toast("暱稱不能空白"); break; } if(!isAdminAcct()&&banBlock(nk)) break; cmNkPub(gid,nk.slice(0,20)); P[gid]={...x,own:1,nick:nk.slice(0,20),intro:((document.getElementById("meIntro")||{}).value||""),hide:!!document.querySelector('[data-a="meHide"].on')}; S.set(K.cmProf,P); ui.meDraft=null; toast("已儲存"); navBack(); break; }
    case "bmTog": { const k=t.dataset.v, L=S.get(K.bm,[]), on=L.includes(k); S.set(K.bm,on?L.filter(x=>x!==k):[...L,k]); t.classList.toggle("on",!on); if(on) toast("已移除書籤"); else toast(String(k).startsWith("p:")||String(k).startsWith("f:")?"書籤已新增。<br>請在社群 > 查看更多 > 書籤中查看。":"書籤已新增"); break; }
    case "bmTab": ui.bmTab=t.dataset.v; render(); break;
    case "cnTog": { const gid=route().id, M=S.get(K.cmNotif,{}), N=cnGet(gid); N[t.dataset.v]=N[t.dataset.v]?0:1; M[gid]=N; S.set(K.cmNotif,M); t.classList.toggle("on",!!N[t.dataset.v]); t.setAttribute("aria-checked",!!N[t.dataset.v]); { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "cnAll": { const gid=route().id, M=S.get(K.cmNotif,{}), N=cnGet(gid); CN_GROUPS[+t.dataset.v][1].forEach(([k])=>N[k]=+t.dataset.on); M[gid]=N; S.set(K.cmNotif,M); { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "cmNt": ui.cmNt=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "cmNtL": ui.cmNt=t.dataset.v; openNoticeList(route().id); break;
    case "snOpen": { const n=grpShopNotices(route().id).find(x=>x.id===t.dataset.v); if(n) tieModal(n.title,esc(n.body).replace(/\n/g,"<br>"),`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`); break; }
    case "pmGal": ui.cDraft=""; openComments(t.dataset.v); break;
    case "pdView": openGallery(t.dataset.v,+t.dataset.i||0); break;
    case "galX": { const bk=ui.galBack; ui.galBack=null; if(bk&&bk.sheet){ ui.sheet=bk.sheet; renderComments(true); } else layer.innerHTML=""; break; }
    case "galGo": { const sc=document.getElementById("galS"); if(sc) sc.scrollTo({left:(+t.dataset.i)*sc.clientWidth,behavior:"smooth"}); break; }
    case "galDl": { const sc=document.getElementById("galS"); if(!sc) break; ui.galK=Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth));
      const sh=document.getElementById("galSh"); if(sh){ sh.remove(); break; }
      sc.parentElement.insertAdjacentHTML("beforeend",`<div class="gal2-sh" id="galSh"><button data-a="galSave" data-v="one">僅儲存此檔案</button>${sc.children.length>1?`<button data-a="galSave" data-v="all">儲存所有可下載的檔案</button>`:""}</div>`); break; }
    case "galSave": { const sc=document.getElementById("galS"), sh=document.getElementById("galSh"); if(sh) sh.remove(); if(!sc) break;
      const imgs=[...sc.querySelectorAll(".gal2-i img")].filter((im,i)=>t.dataset.v==="all"||i===ui.galK).filter(im=>im.src); if(!imgs.length){ toast("照片還在載入"); break; }
      (async()=>{ try{ const files=await Promise.all(imgs.map(async(im,i)=>{ const b=await (await fetch(im.src)).blob(); return new File([b],`HAECHU_${Date.now()}_${i+1}.jpg`,{type:b.type||"image/jpeg"}); }));
          if(navigator.canShare&&navigator.canShare({files})){ await navigator.share({files}); return; }
          files.forEach(f=>{ const u=URL.createObjectURL(f), a2=document.createElement("a"); a2.href=u; a2.download=f.name; document.body.appendChild(a2); a2.click(); a2.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); });
        }catch(err){ if(!(err&&err.name==="AbortError")) toast("沒有存成功，長按照片也可以儲存"); } })(); break; }
    case "pdBack": if(ui.sheet&&ui.sheet.cid){ ui.sheet.cid=null; ui.cDraft=""; renderComments(true); } else { ui.sheet=null; ui.cDraft=""; layer.innerHTML=""; const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "pdRLike": { const L=S.get(K.comments,[]), c=L.find(x=>x.id===t.dataset.c); if(!c) break; const me=myEmail(), rid=t.dataset.r; let o=null; if(rid===c.id+"_r"&&c.reply) o=c.reply; else o=(c.reps||[]).find(r=>r.id===rid); if(!o) break; const A=o.likedBy=o.likedBy||[], i=A.indexOf(me); if(i>=0) A.splice(i,1); else A.push(me); S.set(K.comments,L);
      t.classList.toggle("on",i<0); const sp=t.querySelector("span"); if(A.length){ if(sp) sp.textContent=fmt(A.length); else t.insertAdjacentHTML("beforeend",`<span>${fmt(A.length)}</span>`); } else if(sp) sp.remove(); break; }
    case "pdOpenRep": if(ui.sheet){ ui.sheet.cid=t.dataset.c; ui.cDraft=""; renderComments(true); } break;
    case "pdFold": { ui.pdFold=ui.pdFold||{}; ui.pdFold[t.dataset.v]=!ui.pdFold[t.dataset.v]; renderComments(); break; }
    case "pdGrp": { const gid=t.dataset.v; ui.sheet=null; layer.innerHTML=""; openGroup(gid); break; }
    case "pdShare": { const p0=ui.sheet&&getPosts().find(x=>x.id===ui.sheet.postId); try{ navigator.share({title:APP_NAME,text:p0?artName(p0.member,"feed")+"：「"+(p0.text||"").slice(0,60)+"」":APP_NAME,url:location.origin+location.pathname}).catch(()=>{}); }catch(err){} break; }
    case "pdCLike": { const L=S.get(K.comments,[]), c=L.find(x=>x.id===t.dataset.c); if(!c) break; const me=myId()||"me", b=new Set(c.likedBy||[]); if(b.has(me)) b.delete(me); else b.add(me); c.likedBy=[...b]; S.set(K.comments,L); renderComments(); break; }
    case "pdRep": { const c=S.get(K.comments,[]).find(x=>x.id===t.dataset.c); if(!c) break; if(reportedByMe(c.id)){ toast("已經檢舉過了"); break; } iosSheet([["檢舉這則留言","report",`data-c="${c.id}" data-post="${c.postId}"`]]); break; }
    case "cmTab": { const r=route(); navReplace(grpHash(r.id,t.dataset.v)); window.scrollTo(0,0); break; }   // 社群裡 Home／Feed／LIVE／Shop 之間切換不留紀錄
    case "cmShop": { const r=route(); ui.shopCat="all"; navTo(grpHash(r.id,"shop")); window.scrollTo(0,0); break; }
    case "cmAbout": { const r=route(); ui.abOpen=null; navTo(grpHash(r.id,"about")); window.scrollTo(0,0); break; }
    case "cmAbMem": { const r=route(), m=t.dataset.v; ui.abOpen=m; navTo(grpHash(r.id,"about")); window.scrollTo(0,0); setTimeout(()=>{ const el=document.getElementById("ab-"+m); if(el) el.scrollIntoView({block:"center"}); },80); break; }
    case "cmMem": { const r=route(); ui.mpTab="post"; navTo(grpHash(r.id,"about",t.dataset.v)); window.scrollTo(0,0); break; }
    case "cmNotices": openNoticeList(route().id); break;
    case "cmCal": ui.calMo=0; ui.calDay=null; openCal(route().id); break;
    case "calMo": ui.calMo=(ui.calMo||0)+(+t.dataset.v); ui.calDay=null; openCal(t.dataset.g); break;
    case "calDay": ui.calDay=ui.calDay===+t.dataset.v?null:+t.dataset.v; openCal(t.dataset.g); break;
    case "abTog": ui.abOpen=ui.abOpen===t.dataset.v?null:t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "mFollow": { const m=t.dataset.v, f=S.get(K.mFollow,{}); if(f[m]) delete f[m]; else f[m]=Date.now(); S.set(K.mFollow,f); toast(f[m]?`已追蹤 ${artName(m,"feed")}`:"已取消追蹤"); const y=window.scrollY; render(); window.scrollTo(0,y); break; }
    case "mpTab": { ui.mpTab=t.dataset.v; const h=document.getElementById("apHero"), y=window.scrollY, lim=h?h.offsetHeight-70:0; render(); window.scrollTo(0,Math.min(y,Math.max(lim,0)+1)); break; }
    case "mpSort": { ui.mpOld=!ui.mpOld; const y=window.scrollY; render(); window.scrollTo(0,y); break; }
    case "artProfEdit": iosSheet([["名稱","artNameEd",'data-v="feed"']]); break;
    case "cmFeed": ui.cmFeed=t.dataset.v; render(); break;
    case "cmFan": ui.cmFeed="fan"; render(); window.scrollTo(0,0); break;
    case "cmMed": ui.cmMed=t.dataset.v; render(); break;
    case "cmVc": ui.cmVc=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "cmCat": ui.shopCat=t.dataset.v; render(); break;
    case "cmMs": ui.prodTab="det"; ui.prodPlan=null; ui.pQty=1; openProd("ms:"+t.dataset.v); break;

    case "gClose": layer.innerHTML=""; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "gJoin": { const id=t.dataset.v; if(!followed().includes(id)) S.set(K.fanArtists,[...followed(),id]); ui.feedTab="feed";   /* 加入後回到 LOVE 就是「動態」，看得到剛加入的團 */ toast(`已加入 ${groupOf(id).name}`); if(layer.querySelector(".tiei.grp-old")) openGroup(id); else { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "gLeave": { const id=t.dataset.v; ask(`要退出「${groupOf(id).name}」社群嗎？`,()=>{ S.set(K.fanArtists,followed().filter(x=>x!==id)); layer.innerHTML=""; render(); toast("已退出社群"); },{title:"退出社群",ok:"退出"}); break; }
    case "shopG": ui.shopG=t.dataset.v; ui.shopCat="all"; layer.innerHTML=""; render(); window.scrollTo(0,0); break;
    case "shopBack": ui.shopG=null; render(); window.scrollTo(0,0); break;
    case "shopCat": ui.shopCat=t.dataset.v; render(); break;
    case "pOpen": ui.prodTab="det"; ui.prodPlan=null; ui.pQty=1; openProd(t.dataset.v); break;
    case "pClose": ui.prod=null; layer.innerHTML=""; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "pTab": ui.prodTab=t.dataset.v; openProd(ui.prod); break;
    case "pPlan": ui.prodPlan=t.dataset.v; openProd(ui.prod); break;
    case "pGroup": ui.prod=null; layer.innerHTML=""; ui.shopG=t.dataset.v; ui.shopCat="all"; if(route().tab!=="shop") go("fan",null,"shop"); else render(); window.scrollTo(0,0); break;
    case "pBuy": { const p=prodBy(t.dataset.v); if(!p) break; const g=groupOf(p.gid); if(isSelfGid(p.gid)){ toast(selfBuyMsg()); break; }
      if(p.kind==="tie"&&p.grp){ ui.prod=null; layer.innerHTML=""; ui.tg={gid:p.gid,n:1,plan:"d30",sel:[]}; tgSheet(); break; }
      if(p.kind==="tie"){ ui.prod=null; layer.innerHTML=""; openBuySheet(p.mid); break; }
      if(p.kind==="album"){ const fm=fsSoloMs(p.gid); if(fm.length&&ui.fsBuyMid===undefined){ fsPickMidSheet(p.id,fm); break; } const r=buyAlbumV(p.aid,p.vid,ui.pQty||1,ui.pStore); ui.fsBuyMid=undefined; if(r.err){ toast(r.err); break; } ui.prod=null; ui.pQty=1; abStart(r,0); break; }
      if(p.kind==="ms"){ const pid=ui.prodPlan||MS_PLANS[0].id; if(!buyMS(p.gid,pid)){ toast("積分不夠，先補充積分吧"); break; } toast(`已加入 ${g.name} Membership`); }
      else { const it=MERCH.find(x=>x.k===p.k); if(p.k==="pot"&&!owns(p.gid,"stick")&&!isMember(p.gid)){ toast("先有應援棒，才能買盆栽"); break; } const pk=p.k==="pot"?potPick(p.gid):""; if(pk&&potOwn(p.gid).includes(pk)){ toast("這一色已經有了"); break; } if(points()<it.pts){ toast("積分不夠，先補充積分吧"); break; } S.set(K.points,points()-it.pts); recordSale("merch",{gid:p.gid,pts:it.pts,label:`${g.name}・${it.name}${pk?`（${POTS[pk][0]}）`:""}`}); const o=S.get(K.owned,{}); o[p.gid]=pk?potGive(o[p.gid]||{},p.gid,pk):{...(o[p.gid]||{}),[it.k]:Date.now()}; S.set(K.owned,o);
        logSelf("core",null,`你買了 ${g.name} 的${it.name}`); if(it.k!=="stick"&&it.k!=="pot") toast(`已購買 ${g.name}・${it.name}`); }
      { const y=window.scrollY; render(); window.scrollTo(0,y); } /* 先拆盒，拆完再回商品頁：後面不要同時開著好幾個 3D，手機才不會撐不住跳掉 */ if(p.kind==="merch"&&(p.k==="stick"||p.k==="pot")){ layer.innerHTML=""; sbOpen(p.gid,false,p.k==="pot",()=>{ if(!layer.innerHTML) openProd(p.id); }); break; } openProd(p.id); break; }
    case "apDel": { e.preventDefault(); const key=t.dataset.v; PIMG.del(key).then(()=>{ if(layer.querySelector(".ae")) openAlbumEditor(ui.aeId); else if(layer.querySelector(".art-alb")) artAlbumsSheet(); else sbRe(); toast("已刪除照片"); }); break; }
    case "s3Flip": if(ui.s3) ui.s3.flip(); break;
    case "s3Close": { const v=document.querySelector(".s3v"); if(v) v.remove(); if(ui.s3) ui.s3.stop(); ui.s3=null; break; }
    case "abFlip": abFlip(+t.dataset.v); break;
    case "abSkip": abSkip(); break;
    case "abAgain": { const st=ui.ab; if(!st) break; if(isSelfGid((albumOf(st.r.aid)||{}).gid)){ toast(selfBuyMsg()); break; } const r=buyAlbumV(st.r.aid,st.r.vid,1,st.r.sid); if(r.err){ toast(r.err); break; } abStart(r,0); break; }
    case "abEnv": abEnv(); break;
    case "pStore": ui.pStore=t.dataset.v; { const sc=layer.querySelector(".tiei-body"), y=sc?sc.scrollTop:0; openProd(ui.prod); const b=layer.querySelector(".tiei-body"); if(b) b.scrollTop=y; } break;
    case "stAdd": { const L=getStores(); L.push({id:uid("st"),name:"新店家"}); S.set(K.stores,L); render(); break; }
    case "stDel": { const id=t.dataset.v, st=storeOf(id), hit=S.get(K.albums2,[]).map(a=>({a,n:(a.ex||[]).filter(e=>e.store===id).length})).filter(x=>x.n); ask(`要刪除「${st?st.name:""}」嗎？這家店的預購特典和 Lucky Draw 也會一起刪掉。${hit.length?"\n\n會受影響：\n"+hit.map(x=>`${esc(groupOf(x.a.gid)?groupOf(x.a.gid).name:"")}《${esc(x.a.title)}》${x.n} 項`).join("\n"):"\n\n目前沒有專輯用到這家店的特典。"}`,()=>{ S.set(K.stores,getStores().filter(x=>x.id!==id)); const L=S.get(K.albums2,[]); L.forEach(a=>a.ex=(a.ex||[]).filter(e=>e.store!==id)); S.set(K.albums2,L); render(); toast("已刪除店家"); },{title:"刪除店家",ok:"刪除"}); break; }
    case "abNext": { const st=ui.ab; if(!st) break; abStart(st.r,st.idx+1); break; }
    case "abSumV": { const w=document.getElementById("abW"); if(!w) break; const v=document.createElement("div"); v.className="s3v"; v.innerHTML=`<button class="ph-x" data-a="s3Close" aria-label="關閉">${XI}</button><div class="s3">${item3d(t.dataset.v,Math.min(260,innerWidth*.62))}</div><p class="s3-l">${esc(itemName(t.dataset.v))}</p><div class="s3-btns"><button class="btn btn-soft btn-sm" data-a="s3Flip">翻面</button></div>`; w.appendChild(v); ui.s3=spin3d(v.querySelector(".s3-obj"),v.querySelector(".s3"),{rx:-4,ry:-18}); C3.upItem(v.querySelector(".s3"),t.dataset.v,Math.min(260,innerWidth*.62)); break; }
    case "pQty": { ui.pQty=Math.max(1,Math.min(20,(ui.pQty||1)+(+t.dataset.v))); const p=prodBy(ui.prod); const q=document.getElementById("pQ"); if(q) q.textContent=ui.pQty; const b=layer.querySelector('[data-a="pBuy"]'); if(b&&p) b.textContent=`${storeOf(ui.pStore)?"在 "+storeOf(ui.pStore).name+" 買":"買"} ${ui.pQty} 張・${fmt(p.pts*ui.pQty)} 積分`; break; }
    case "aeNew": { const gid=ui.albG||GROUPS[0].id, now=Date.now(), used=new Set(S.get(K.albums2,[]).map(x=>x.rel).filter(Boolean));
      /* 12/1 照這個團最近一次（30 天內、還沒做成專輯的）出道／回歸自動帶 */
      const src=(typeof promoSrcs==="function"?promoSrcs():[]).filter(s=>s.gid===gid&&s.day>now-30*864e5&&!used.has(s.id)).sort((a,b)=>Math.abs(a.day-now)-Math.abs(b.day-now))[0];
      const a=albFromSrc(gid,src); a.draft=1; saveAlbum(a); openAlbumEditor(a.id); toast("先存成草稿：粉絲看不到，弄好再按「正式上架」"); if(a.ord==="Digital Single") toast("數位單曲：先幫你開好平台版（只有小卡）"); break; }
    case "aeOpen": openAlbumEditor(t.dataset.v); break;
    case "aeClose": { const a=aeA(); const empty=a&&a.draft&&!(a.vers||[]).some(v=>(v.inc||[]).some(it=>(it.pool||[]).some(p=>pcImg(a,p,"f"))));
      if(empty&&!t.dataset.f){ tieModal("這張專輯還是空的草稿","還沒上架、也還沒放任何小卡圖。要留著下次再弄，還是刪掉？",`<button class="t-mbtn" data-a="aeDraftDel" data-v="${a.id}">刪掉</button><button class="t-mbtn main" data-a="aeClose" data-f="1">留著</button>`); break; }
      ui.aeId=null; layer.innerHTML=""; if(aeArt()) artAlbumsSheet(); render(); break; }
    case "aeDraftDel": { S.set(K.albums2,S.get(K.albums2,[]).filter(a=>!(a.id===t.dataset.v&&a.draft))); ui.aeId=null; layer.innerHTML=""; if(aeArt()) artAlbumsSheet(); render(); toast("草稿刪掉了"); break; }
    case "aePub": { const a=aeA(); if(!a) break; const miss=[];   /* 12/15 上架前檢查：每張可抽的卡都要有正面圖 */
      (a.vers||[]).forEach(v=>(v.inc||[]).forEach(it=>{ if(it.k&&it.k!=="pc"&&it.k!=="polaroid") return; const P=it.pool||[]; if(!P.length) miss.push(`${v.name}・${it.name}：還沒放卡`); else { const n=P.filter(p=>!pcImg(a,p,"f")).length; if(n) miss.push(`${v.name}・${it.name}：${n} 張沒有正面圖`); } }));
      if(miss.length){ ask("還不能上架，還缺：\n"+miss.slice(0,8).map(esc).join("\n")+(miss.length>8?`\n…還有 ${miss.length-8} 項`:""),()=>{},{title:"還缺東西",ok:"知道了",danger:false}); break; }
      ask(`《${esc(a.title)}》要正式上架嗎？上架後粉絲就能在 SHOP 買。`,()=>{ delete a.draft; saveAlbum(a); openAlbumEditor(a.id); render(); toast("上架了"); },{title:"正式上架",ok:"上架",danger:false}); break; }
    case "artAlb": artAlbumsSheet(); break;
    case "artShop": artShopSheet(); break;
    case "pcMot": { const k=t.dataset.k; const inp=document.createElement("input"); inp.type="file"; inp.accept="video/*,image/gif"; inp.onchange=async()=>{ const file=inp.files&&inp.files[0]; if(!file) return; const cr=await motCrop(file); if(!cr) return; toast("動態上傳中…"); try{ let rec;   /* 12/15 先裁剪再上傳 */   /* 12/15 影片或 GIF 都可以 */
        if(/gif$/i.test(file.type)||/\.gif$/i.test(file.name)){ if(file.size>15e6){ toast("GIF 太大了（最多 15MB）"); return; } const id="mg"+Date.now().toString(36)+Math.random().toString(36).slice(2,4); if(!await hbUpload(id,file)){ toast("沒有上傳成功，請再試一次"); return; } memBlobs[id]=file; rec={m:id,gif:1,ts:Date.now()}; } else rec=await fairyUploadFile(file); if(!rec) return; delete rec._pv; rec.cr=cr; await mkEdit(PCMOT,v=>({v:{...(v||{}),[k]:rec},out:1})); motRe(); toast("動態放好了：粉絲按住卡片就會動"); }catch(e){ toast("上傳失敗，請再試一次"); } }; pickClick(inp); break; }
    case "pcSig": { const k=t.dataset.k; mkEdit(PCSIG,v=>{ const o={...(v||{})}; if(o[k]) delete o[k]; else o[k]=1; return {v:o,out:1}; }).then(()=>{ motRe(); }); break; }
    case "pcMotDel": { const k=t.dataset.k; ask("要拿掉這張卡的動態嗎？",async()=>{ await mkEdit(PCMOT,v=>{ const o={...(v||{})}; delete o[k]; return {v:o,out:1}; }); motRe(); },{ok:"拿掉",danger:false}); break; }
    case "xmcAdd": { const gid=t.dataset.g, mid=t.dataset.v; if(typeof ssLeft==="function"&&ssLeft(gid,mid)<=0){ toast(`這季每人最多 ${SS_MAX} 張`); break; } const nid=mid+"_xm"+Date.now().toString(36); xmPoolEdit(gid,L=>{ L.push({id:nid,mid}); }).then(()=>{ ui.cmEd=`xm_${gid}|xm26|${nid}`; artAlbumsSheet(); }); break; }
    case "xmcXmas": { const gid=t.dataset.g, id=t.dataset.v; xmPoolEdit(gid,L=>{ const p=L.find(x=>x.id===id); if(!p) return false; p.xmas=p.xmas?0:1; }).then(()=>{ artAlbumsSheet(); }); break; }   /* 12/18 冬季限定裡跟聖誕有關的卡，標起來只到 12/26 */
    case "xmcDel": { const gid=t.dataset.g, id=t.dataset.v; const a=xmAlb(gid), p=a&&a.ex[0].pool.find(x=>x.id===id); if(p&&pcImg(a,p,"f")){ toast("已經傳了圖的不能拿掉（可能已經有粉絲抽到）"); break; } xmPoolEdit(gid,L=>{ const i=L.findIndex(x=>x.id===id); if(i<0) return false; L.splice(i,1); }).then(()=>artAlbumsSheet()); break; }   /* 12/15 只能拿掉還沒傳圖的空格 */
    case "shopHc": ui.shopHc=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "artShopStick": ui.lsPg="s"; layer.innerHTML=""; navTo("#/artist?tab=foc&p=stick"); window.scrollTo(0,0); break;
    case "mcShT": { ui.mcSh=t.dataset.v; /* 12/15 只切換顯示，不整頁重畫（以前每點一次整頁圖片重新載入） */ layer.querySelectorAll('[data-a="mcShT"]').forEach(b=>b.classList.toggle("on",b===t)); layer.querySelectorAll(".mc-shp").forEach(d=>{ d.hidden=d.dataset.sh!==ui.mcSh; }); break; }
    case "mcGrantOpen": ui.mcSel=null; mcGrantSheet(); break;
    case "mcSelT": { ui.mcSel=ui.mcSel||{}; ui.mcSel[t.dataset.v]=ui.mcSel[t.dataset.v]?0:1; const sc=layer.querySelector(".tiei-body"), y=sc?sc.scrollTop:0; mcGrantSheet(); const s2=layer.querySelector(".tiei-body"); if(s2) s2.scrollTop=y; break; }
    case "mcGrantGo": mcGrantGo(); break;
    case "bdTap": { if(ui.bdShMv){ ui.bdShMv=0; break; } const i=+t.dataset.i; if(i===(ui.bdI|0)) bndOpen(i); else if(bndShelf.go) bndShelf.go(i); break; }
    case "bdOpenC": bndOpen(ui.bdI|0); break;
    case "bndClose": bndClose(); break;
    case "bndGo": bndGo(+t.dataset.v); break;
    case "bndCard": bndCard(t); break;
    case "bdCv": bndCvTg(); break;
    case "bndCf": bndCfSet(t.dataset.k,t.dataset.v); break;
    case "bndCsT": ui.bcsT=t.dataset.v; bndCvRe(); break;
    case "bndColT": ui.bcsCol=t.dataset.v; bndCvRe(); break;
    case "bndSkAdd": bndSkAct("add",t.dataset.v); break;
    case "bndSkC": bndSkAct("c",t.dataset.v); break;
    case "bndSkOp": bndSkAct("op",t.dataset.v); break;
    case "cbPrev": ui.cbPrev=!ui.cbPrev; render(); break;
    case "dbStep": dbKeep(); if(ui.dbF&&ui.dbF.tm) dbtTouch(); ui.dbStep=t.dataset.v==="-1"?-1:(+t.dataset.v||0); dbReform(); { const b=layer.querySelector(".dbx-b"); if(b) b.scrollTop=0; } break;
    case "aeVAdd": { const a=aeA(); a.vers.push({id:uid("v"),name:`${String.fromCharCode(65+a.vers.length)} Ver.`,shape:"cd",w:14.2,h:12.5,t:1,pts:1500,preEnd:0,inc:[{id:uid("i"),k:"pc",name:"隨機小卡",w:5.5,h:8.5,n:1,pool:[]}]}); saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aeVDel": { const a=aeA(); if(a.vers.length<=1){ toast("至少要留一個版本"); break; } ask("要刪除這個版本嗎？",()=>{ a.vers=a.vers.filter(v=>v.id!==t.dataset.v); saveAlbum(a); openAlbumEditor(a.id); },{title:"刪除版本",ok:"刪除"}); break; }
    case "aeShape": { const a=aeA(), v=verOf(a,t.dataset.i), sh=shapeOf(t.dataset.v); v.shape=sh.k; if(sh.k!=="custom"){ v.w=sh.w; v.h=sh.h; v.t=sh.t; } saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aeIAdd": { const a=aeA(), v=verOf(a,t.dataset.v); v.inc.push({id:uid("i"),k:"postcard",name:"明信片",w:10,h:15,n:1,pool:[]}); saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aeIK": { const a=aeA(), r=itemOf(a,t.dataset.i), d=incOf(t.dataset.v); r.it.k=d.k; r.it.name=d.n; r.it.w=d.w; r.it.h=d.h; saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aeIDel": { const a=aeA(); ask("要刪除這一項嗎？",()=>{ a.vers.forEach(v=>v.inc=v.inc.filter(x=>x.id!==t.dataset.v)); a.ex=(a.ex||[]).filter(x=>x.id!==t.dataset.v); saveAlbum(a); openAlbumEditor(a.id); },{title:"刪除",ok:"刪除"}); break; }
    case "aePAdd": { const a=aeA(), r=itemOf(a,t.dataset.v); r.it.pool=[...(r.it.pool||[]),{id:uid("p"),mid:null,sp:false}]; saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aePFx": { const a=aeA(), r=itemOf(a,t.dataset.i), ph=photoOf(r.it,t.dataset.v); if(!r.v&&aeArt()) break; ph.fx=t.dataset.f; saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aePSp": { const a=aeA(), r=itemOf(a,t.dataset.i), ph=photoOf(r.it,t.dataset.v); if(!r.v&&aeArt()) break; ph.sp=!ph.sp; if(ph.sp&&!ph.fx) ph.fx="pearl"; saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aePDel": { const a=aeA(), r=itemOf(a,t.dataset.i); r.it.pool=r.it.pool.filter(x=>x.id!==t.dataset.v); saveAlbum(a); openAlbumEditor(a.id); break; }
    case "aeXAdd": { const a=aeA(), r=t.dataset.v; a.ex=[...(a.ex||[]),{id:uid("i"),rule:r,k:"pc",name:EXR[r].n,w:5.5,h:8.5,pool:[],...(EXR[r].st?{store:t.dataset.s}:{}),...(r==="ld"?{cap:20,odds:10}:{})}]; saveAlbum(a); openAlbumEditor(a.id); break; }
    case "abClose": ui.ab=null; cancelAnimationFrame(gcRaf); layer.innerHTML=""; { const y=window.scrollY; render(); window.scrollTo(0,y); } toast("收進卡冊了 🃏"); break;
    case "goAlbums": { const f=followed(); ui.shopG=f[0]||null; ui.shopCat="album"; go("fan",null,"shop"); window.scrollTo(0,0); break; }
    case "albG": ui.albG=t.dataset.v; render(); break;
    case "albDel": ask("要下架這張專輯嗎？已經收到的小卡會保留。",()=>{ S.set(ALB_DEL,{...(S.get(ALB_DEL,{})||{}),[t.dataset.v]:Date.now()}); S.set(K.albums2,S.get(K.albums2,[]).filter(a=>a.id!==t.dataset.v)); render(); if(layer.querySelector(".art-alb")) artAlbumsSheet(); toast("已下架"); },{title:"下架專輯",ok:"下架"}); break;
    case "tieIntro": if(MEMBERS[t.dataset.m]&&isSelfGid(MEMBERS[t.dataset.m].group)){ toast(selfBuyMsg()); break; } if(MEMBERS[t.dataset.m]&&groupArtists(MEMBERS[t.dataset.m].group).length===1){ tieStore(MEMBERS[t.dataset.m].group); break; } openTieIntro(t.dataset.m); break;
    case "tieIntroGo": layer.innerHTML=""; openBuySheet(t.dataset.m); break;
    case "gnOpen": openGNotice(t.dataset.v); break;
    case "gnG": ui.gnG=t.dataset.v; render(); break;
    case "gnPost": { const ti=(document.getElementById("gnTitle")||{}).value||"", bo=(document.getElementById("gnBody")||{}).value||"", gid=ui.gnG||GROUPS[0].id; if(!ti.trim()||!bo.trim()){ toast("標題和內容都要填喔"); break; }
      S.set(K.gNotices,[{id:"gn"+Date.now(),group:gid,title:ti.trim(),body:bo.trim(),ts:Date.now()},...S.get(K.gNotices,[])]);
      const off=Object.keys(MEMBERS).find(id=>MEMBERS[id].official&&MEMBERS[id].group===gid); if(off) feedPush({kind:"post",member:off,group:gid,text:"📢 "+ti.trim()},"g:"+gid);
      render(); toast("團體公告已發布"); break; }
    case "gnDel": { const L=S.get(K.gNotices,[])||[], n=L.find(x=>x.id===t.dataset.v), G={...gnGone()}; G[t.dataset.v]=Date.now(); if(n&&n.mv) G["mv:"+n.mv]=Date.now(); S.set(GN_GONE,G); S.set(K.gNotices,L.filter(x=>x.id!==t.dataset.v)); render(); toast("已撤下"); break; }
    
    
    
    case "fpGo": { const id=t.dataset.id; if((session()||{}).role==="artist"){ fpOpen(id); break; } ui.cDraft=""; ui.sheet={postId:id}; renderComments(true); break; }
    case "cwImgX": { (ui.cwImgs||[]).splice(+t.dataset.v,1); const tx=(document.getElementById("cwTxt")||{}).value||""; render(); const ta=document.getElementById("cwTxt"); if(ta){ ta.value=tx; } const b=document.getElementById("cwOk"); if(b) b.disabled=!tx.trim()&&!(ui.cwImgs||[]).length; break; }
    case "fpRep": { const p=S.get(K.fanPosts,[]).find(x=>x.id===t.dataset.id); if(!p) break; fpOpen(p.id,true); break; }
    case "fpClose": layer.innerHTML=""; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "fpRepOk": { const tx=((document.getElementById("fpRepIn")||{}).value||"").trim(); if(!tx) break; const mid=(session()||{}).member, L=S.get(K.fanPosts,[]), p=L.find(x=>x.id===t.dataset.id); if(!p||!mid) break; if(!isAdminAcct()&&banBlock(tx)) break;
      p.rep=[...(p.rep||[]),{id:"fr"+Date.now(),mid,text:tx,ts:Date.now()}]; S.set(K.fanPosts,L); if(p.by) feedPush({kind:"core",member:mid,group:p.gid,text:`💬 ${artName(mid,"feed")}回覆了你的貼文：${tx.slice(0,60)}`,direct:true},"u:"+p.by); fpOpen(p.id,false); { const y=scrollY; render(); scrollTo(0,y); } break; }
    case "preAnn": { const x=getAnns().find(y=>y.id===t.dataset.id); if(!x) break; const pk=annPre(x); tieModal(pk?(pk.k==="cb"?"📢 即將回歸":"📢 即將出道"):"📌 公告",`${x.img?`<img class="pre-img" src="${esc(x.img)}" alt="">`:""}<p class="pre-tx">${esc(x.text)}</p><small class="pre-ts">${ymdhm(x.ts)}</small>`,`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`,"pre-m"); break; }
    
    case "notifClear": ask("要清除所有一般通知嗎？置頂公告不會被清掉。",()=>{ S.set(K.notifs,getNotifications().filter(n=>n.kind==="system")); markAllRead(); render(); toast("已清除通知"); }); break;
    case "report": ask("要檢舉這則留言嗎？管理員會審核。",()=>{ reportComment(t.dataset.c,t.dataset.post); renderComments(true); toast("已送出檢舉，謝謝你"); }); break;
    case "goCore": go("fan",null,"core"); window.scrollTo(0,0); break;
    case "goNotifs": go("fan","notifications"); break;
    case "rmPhPick": { const id=ui.rmEd; if(!id) break; const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const f=await cropImg(f0,{ratio:4/5,max:1350}); if(!f) return;
        try{ const b=await shrinkImg(f,1350); MPREV[id]=URL.createObjectURL(b); const el=document.getElementById("rmPhImg"); if(el) el.innerHTML=teaserIn(id); const bt=document.getElementById("rmPhBtn"); if(bt) bt.textContent="更換"; { const y=window.scrollY; render(); window.scrollTo(0,y); } toast("Teaser 照換好了");
          const url=(HB_ON&&await hbImgUrl("gph_m_"+id+"_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); });
          imgSwap(url,()=>{ const M={...(S.get(K.mPhoto,{})||{})}; const old=M[id]; if(old!==url) mediaDel(old); M[id]=url; try{ S.set(K.mPhoto,M); }catch(e){ toast("圖片太大，存不下來"); return; } delete MPREV[id]; if(!layer.innerHTML){ const y=window.scrollY; render(); window.scrollTo(0,y); } }); }catch(e){ toast("這張圖讀不出來"); } }; pickClick(inp); break; }
    case "rmPhDel": { const id=ui.rmEd; if(!id) break; delete MPREV[id]; const M={...(S.get(K.mPhoto,{})||{})}; mediaDel(M[id]); delete M[id]; S.set(K.mPhoto,M); const el=document.getElementById("rmPhImg"); if(el) el.innerHTML=teaserIn(id); { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "cmCrop": { const L=ui.composeMedia||[], i=+t.dataset.i, x=L[i]; if(!x||x.kind!=="photo") break; (async()=>{ const b0=await MDB.get(x.mid); if(!b0){ toast("找不到這張照片"); return; } const b=await cropImg(b0,{free:true,max:1280}); if(!b) return;
      const id="pp"+Date.now()+i, im=await new Promise(res=>{ const u=URL.createObjectURL(b), q=new Image(); q.onload=()=>{ res(q); URL.revokeObjectURL(u); }; q.src=u; }); await MDB.put(id,b); L[i]={...x,mid:id,w:im.naturalWidth,h:im.naturalHeight}; const y=window.scrollY; render(); window.scrollTo(0,y); })(); break; }
    case "tPhCrop": { const p=ui.tiePh; if(!p) break; (async()=>{ const b=await cropImg(p.blob,{free:true,max:1280}); if(!b) return; p.blob=b; tiePhPrev(); })(); break; }
    case "tPhSend": { const p=ui.tiePh; ui.tiePh=null; layer.innerHTML=""; if(!p) break; (async()=>{ try{ const {blob,w,h}=await prepPhoto(p.blob); await tqAddMedia(p.mid,"photo",blob,{w,h}); }catch(e){ toast("這張照片讀不出來，換一張試試"); } })(); break; }
    case "tPhX": ui.tiePh=null; layer.innerHTML=""; break;
    default: return CLICK_NO;
  } }
