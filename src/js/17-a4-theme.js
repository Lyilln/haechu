/* =========================================================
   點擊動作（教學、主題、藝人頁、簽售）：從 10-點擊互動.js 的大 switch 搬出來，內容沒改
   回傳 CLICK_NO＝這裡沒有這個動作，交給下一份
   ========================================================= */
function clickTheme(a,t,e,r){ switch(a){
    case "theme": navTo("#/"+session().role+"/look"); break;
    case "thStore": navTo("#/"+session().role+"/tint"); break;
    case "thOpen": ui.thPvDark=document.documentElement.getAttribute("data-theme")==="dark"; navTo("#/"+session().role+"/tint?id="+t.dataset.v); break;
    case "thPv": ui.thPvDark=t.dataset.v==="1"; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "thLook": navTo("#/"+session().role+"/look"); break;
    case "thBuy": { const x=thById(t.dataset.v); if(!x) break; if(!x.price){ thBuy(x.id); break; } iosAlert("購買主題",`用 ${fmt(x.price)} 積分購買「${esc(x.name)}」？`,`<button data-a="tCloseLayer">取消</button><button data-a="thBuyOk" data-v="${x.id}">購買</button>`); break; }
    case "thBuyOk": thBuy(t.dataset.v); break;
    case "thUse": thUse(t.dataset.v); break;
    case "thDel": { const id=t.dataset.v, x=thById(id); iosAlert("刪除主題",`要刪除「${esc(x?x.name:"")}」嗎？刪除後要重新到 ${TH_STORE} 下載。`,`<button data-a="tCloseLayer">取消</button><button data-a="thDelOk" data-v="${id}" class="danger">刪除</button>`); break; }
    case "thDelOk": { const id=t.dataset.v; S.set(acK(K.thOwned),S.get(acK(K.thOwned),[]).filter(x=>x!==id)); { const R0=thRot(); S.set(acK(K.thRot),{...R0,sel:R0.sel.filter(x=>x!==id)}); } if(S.get(acK(K.thCur),"")===id) S.set(acK(K.thCur),""); layer.innerHTML=""; applyTheme(); render(); break; }
    case "thRotSw": { const R0=thRot(); const sel=R0.sel.length?R0.sel:[thCurId()]; S.set(acK(K.thRot),{...R0,on:!R0.on,sel,last:R0.on?R0.last:Date.now()}); { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "thRotPick": { const R0=thRot(), id=t.dataset.v, sel=R0.sel.includes(id)?R0.sel.filter(x=>x!==id):[...R0.sel,id]; S.set(acK(K.thRot),{...R0,sel}); { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "thEveryOpen": iosSheet(TH_EVERY.map(([h,l])=>[l+(thRot().every===h?"  ✓":""),"thEvery",`data-v="${h}"`])); break;
    case "thEditMode": ui.thEditMode=!ui.thEditMode; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "thEdV": ui.thEdV=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "thEvery": { S.set(acK(K.thRot),{...thRot(),every:+t.dataset.v}); layer.innerHTML=""; { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    
    
    
    case "thMine": navTo("#/artist/thmine"); break;
    case "thNew": ui.thDraft=null; ui.thImportRep=null; navTo("#/"+session().role+"/thedit"); break;
    case "thEdit": ui.thDraft=null; ui.thImportRep=null; navTo("#/"+session().role+"/thedit?id="+t.dataset.v); break;
    case "thScope": { const d=thDraft(r.id); d.scope=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "thWho": { const d=thDraft(r.id); if(d.scope==="group") d.gid=t.dataset.v; else { d.mid=t.dataset.v; d.gid=MEMBERS[d.mid]?MEMBERS[d.mid].group:d.gid; } { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "thModes": { const d=thDraft(r.id); d.modes=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "thImgX": { const d=thDraft(r.id); thSetF(d,t.dataset.f,""); if(d.meta) delete d.meta[t.dataset.f]; if(t.dataset.f.startsWith("icons.")) delete d.icons[t.dataset.f.slice(6)]; { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "thSave": thSave(t.dataset.v||null); break;
    case "artTieOn": { const mid=ui.tieDrw||session().member; if(!MEMBERS[mid]) break; const go=v=>{ setArtProf(mid,{tieOff:v?1:0}); toast(v?`${WHISPER_NAME} 關起來了`:`${WHISPER_NAME} 開了，粉絲可以訂閱你`); openTieArtDrawer(mid,true); };
      if(tieOff(mid)){ go(false); break; }
      tieModal(`關掉 ${WHISPER_NAME}？`,`關掉之後，粉絲沒辦法再訂閱你。<br>已經訂閱的粉絲不受影響，到期前還是收得到你的訊息、也能回覆。<br>之後隨時可以再打開。`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="artTieOff">關掉</button>`); break; }
    case "artTieOff": { const mid=ui.tieDrw||session().member; if(!MEMBERS[mid]) break; setArtProf(mid,{tieOff:1}); toast(`${WHISPER_NAME} 關起來了`); openTieArtDrawer(mid,true); break; }
    case "tArtDrawer": openTieArtDrawer(t.dataset.m||session().member); break;
    case "artBioEd": { const mid=session().member||uniMe(); ui.artPl=t.dataset.v==="tie"?"tie":""; ui.artFromDrawer=!!t.closest(".t-drawer-w"); tieModal("個人簡介",ui.artPl?"粉絲在 TIE 點你的頭貼時會看到。":"",`<textarea id="artBioIn" class="t-wel-ta" placeholder="輸入文字">${esc(ui.artPl?tieProf(mid).bio:(artProf(mid).bio||""))}</textarea><button class="t-mbtn main" data-a="artBioOk">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "artColorEd": { const mid=session().member||uniMe(), cur=artColor(mid); tieModal("我的顏色",`<span class="ac-pick">${ART_COLORS.map(([c,n])=>`<button class="${c===cur?"on":""}" data-a="artColorSet" data-v="${c}"><i style="background:${c}"></i><span class="t-badge" style="background:${c}">ARTIST</span><small>${n}</small></button>`).join("")}</span>`,`<button class="t-mbtn" data-a="tCloseLayer">完成</button>`); break; }
    case "artColorSet": { const mid=session().member||uniMe(); setArtProf(mid,{color:t.dataset.v}); layer.innerHTML=""; openTieArtDrawer(mid); { const y=window.scrollY; render(); window.scrollTo(0,y); } toast("已換成"+ART_COLORS.find(x=>x[0]===t.dataset.v)[1]); break; }
    case "artBioOk": { const mid=session().member||uniMe(); if(banBlock((document.getElementById("artBioIn")||{value:""}).value)) break; setArtProf(mid,{[ui.artPl==="tie"?"bio_tie":"bio"]:(document.getElementById("artBioIn")||{value:""}).value.trim()}); layer.innerHTML=""; render(); if(ui.artFromDrawer&&ui.artPl==="tie") openTieArtDrawer(mid,true); toast("已更新簡介"); break; }
    case "artProfOpen": openArtistProfile(t.dataset.m); break;
    case "apfAdd": { const m0=MEMBERS[t.dataset.m]; layer.innerHTML=""; if(m0) tieStore(m0.group); break; }   /* 12/11 照 Bubble：過期時點藝人頭像 → 「添加好友」→ 購買頁 */
    case "apfClose": { const el=layer.querySelector(".apf"); if(el){ el.classList.add("out"); setTimeout(()=>{ if(layer.querySelector(".apf.out")) layer.innerHTML=""; },240); } break; }
    case "banSave": { const L=(document.getElementById("banTa")||{value:""}).value.split("\n").map(x=>x.trim()).filter(Boolean); S.set(K.banned,L); toast("已儲存 "+L.length+" 個禁用字詞"); break; }
    case "artNameEd": { const mid=session().member||uniMe(), k=ART_NK[t.dataset.v]?t.dataset.v:"tie"; ui.artFromDrawer=!!t.closest(".t-drawer-w"); tieModal(ART_NK[k],"",`<input id="artNameIn" class="a-nick-in" data-k="${k}" maxlength="16" placeholder="輸入文字" value="${esc(artName(mid,k==="tie"?"tie":"cm"))}"><button class="t-mbtn main" data-a="artNameOk">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "artNameOk": { const mid=session().member||uniMe(), el=document.getElementById("artNameIn")||{value:"",dataset:{}}, k=ART_NK[el.dataset.k]?el.dataset.k:"tie", v=el.value.trim(); if(!v){ toast("名稱不能空白"); break; } if(nameBlock(v)) break;
      setArtProf(mid,{[artNKey(k)]:v===MEMBERS[mid].name?"":v}); layer.innerHTML=""; render(); if(ui.artFromDrawer&&k==="tie") openTieArtDrawer(mid,true); toast("已更新"+ART_NK[k]); break; }
    case "artCoverEd": case "artAvEd": { const mid=session().member||uniMe(), cov=a==="artCoverEd"; ui.artPl=t.dataset.v==="tie"?"tie":""; ui.artFromDrawer=!!t.closest(".t-drawer-w"); const p=artProf(mid), has=ui.artPl?(cov?p.cover_tie:p.av_tie):(cov?p.cover:p.avatar); if(has){ iosSheet([[cov?"換一張背景":"換一張頭貼",cov?"artPickCover":"artPickAv"],["恢復預設",cov?"artResetCover":"artResetAv"]],{stack:ui.artFromDrawer}); break; } }   /* 11/30 從 TIE 選單點：選單疊在側邊欄上面，側邊欄不會先關掉再跳回來 */   // 還沒換過：直接打開相簿，不用多一層選單
    case "artPickCover": case "artPickAv": { layer.querySelectorAll(".ios-w.stk").forEach(x=>x.remove()); const mid=session().member||uniMe(), cov=a==="artPickCover"||a==="artCoverEd"; const back=()=>{ if(ui.artFromDrawer&&ui.artPl==="tie") openTieArtDrawer(mid,true); }; if(!(ui.artFromDrawer&&layer.querySelector(".t-drawer-w"))) layer.innerHTML=""; const inp=document.createElement("input"); inp.oncancel=()=>{ if(!layer.querySelector(".t-drawer-w")) back(); }; inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const f=await cropImg(f0,cov?{ratio:CROP_PROF}:{ratio:1,round:true,max:1080}); if(!f){ back(); return; } try{ let b=await shrinkImg(f,cov?1400:1080); if(!cov) b=await squareImg(b,1080); const tie=ui.artPl==="tie", fld=cov?(tie?"cover_tie":"cover"):(tie?"av_tie":"avatar");
        PREV[mid]={...(PREV[mid]||{}),[fld]:URL.createObjectURL(b)}; { const y=window.scrollY; render(); window.scrollTo(0,y); } back(); toast(cov?"已換上新背景":"已換上新頭貼");
        const url=(HB_ON&&await hbImgUrl("prof_"+mid+"_"+(cov?"c":"a")+"_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); });
        imgSwap(url,()=>{ if(PREV[mid]) delete PREV[mid][fld]; const old=((S.get(K.artProf,{})||{})[mid]||{})[fld]; if(setArtProf(mid,{[fld]:url})&&old!==url) mediaDel(old); const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName); if(!typing){ const y=window.scrollY; render(); window.scrollTo(0,y); } }); }catch(e){ toast("這張圖讀不出來"); } }; pickClick(inp); break; }
    case "artResetCover": case "artResetAv": { const mid=session().member||uniMe(), tie=ui.artPl==="tie"; delete PREV[mid]; mediaDel(((S.get(K.artProf,{})||{})[mid]||{})[a==="artResetCover"?(tie?"cover_tie":"cover"):(tie?"av_tie":"avatar")]); setArtProf(mid,a==="artResetCover"?{[tie?"cover_tie":"cover"]:""}:{[tie?"av_tie":"avatar"]:""}); layer.innerHTML=""; render(); if(ui.artFromDrawer&&tie) openTieArtDrawer(mid,true); break; }
    case "uniSec": { const r0=route(); ui.secLast=ui.secLast||{}; ui.secLast[r0.role]=location.hash; ui.secStk=ui.secStk||{}; ui.secStk[r0.role]=NAV_STK.slice(0,NAV_BASE+NAV_D+1); const h=ui.secLast[t.dataset.v]||UNI_SEC[t.dataset.v]; layer.innerHTML=""; ui.secSw=true; navRoot(h); { const k=ui.secStk[t.dataset.v]; if(k&&k.length>1&&!NAV_D&&k[k.length-1]===location.hash){ NAV_STK=k.slice(); NAV_BASE=k.length-1; navSave(); } }   /* 切回來停在內頁時，一路點進來的紀錄也接回來，返回才會回上一頁 */ window.scrollTo(0,0); break; }
    case "tLeave": openLeaveRoom(t.dataset.m); break;
    case "tLeaveOk": { const m0=t.dataset.m, L=tieLeft(); L[m0]=tiePeriod(m0); S.set(K.tieLeft,L); layer.innerHTML=""; go("fan",null,"whisper"); toast("已離開聊天室"); break; }
    case "tExpired": tieTip("訂閱 ARTIST 後可以給 ARTIST 發送訊息"); break;
    
    case "cdxTap": t.classList.toggle("out"); break;
    case "muReveal": muRevealOpen(t.dataset.v,t.dataset.w); break;
    case "mrvNext": { const w=t.closest(".mrv"); if(w&&w._done&&w._done()) w.remove(); else if(w&&w._next) w._next(); break; }
    case "uniGo": layer.innerHTML=""; ui.sheet=null; navTo(t.dataset.v); break;
    case "uniSeg": navRoot(t.dataset.v); break;
    case "uniAnn": uniAnnOpen(); break;
    case "uniAnnTo": uniAnnKeep(); ui.annDraft.to=t.dataset.v; uniAnnOpen(); break;
    case "uniAnnGo": { uniAnnKeep(); const d=ui.annDraft; if(!d.body.trim()||(d.to!=="all"&&!d.title.trim())){ toast(d.to==="all"?"請輸入公告內容":"標題和內容都要填"); break; }
      iosAlert("確定用HAECHU官方發布嗎？",`發給：${d.to==="all"?"全部粉絲":esc(groupOf(d.to).name)+" 的粉絲"}<br><br>${esc(d.to==="all"?d.body:d.title)}`,`<button data-a="uniAnnBack">再改一下</button><button data-a="uniAnnOk">發布</button>`); break; }
    case "uniAnnBack": uniAnnOpen(); break;
    case "uniAnnOk": { const d=ui.annDraft; if(d.to==="all") publishAnnounce(d.body.trim()); else S.set(K.gNotices,[{id:"gn"+Date.now(),group:d.to,title:d.title.trim(),body:d.body.trim(),ts:Date.now()},...S.get(K.gNotices,[])]);
      ui.annDraft=null; layer.innerHTML=""; render(); toast("已用HAECHU官方發布"); break; }
    case "thPx": { const b=t.closest(".th-pxs"), i=b&&b.querySelector("input"); if(!i) break; i.value=t.dataset.v; b.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===t)); i.dispatchEvent(new Event("input",{bubbles:true})); break; }
    case "ptFold": ui.ptOpen=!ui.ptOpen; hap(8); lsRerender(); break;
    case "uniLives": { const L=getLives().filter(l=>!l.endTs&&l.member!==uniMe()); if(!L.length){ toast("現在沒有人在直播"); break; } iosSheet(L.map(l=>[`強制結束・${esc(artName(l.member,"feed"))}「${esc(l.title)}」`,"admEndLive",`data-id="${l.id}"`])); break; }
    case "ptP": ui.ptP=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "ptShare": iosAlert("藝人分得比例","藝人收到的積分裡，有幾 % 歸藝人（其餘是扣除的部分）",`<button data-a="tCloseLayer">取消</button><button data-a="ptShareOk">儲存</button>`,`<label class="pt-in"><input id="ptShareIn" type="number" inputmode="numeric" min="0" max="100" value="${revShare()}"><span>%</span></label>`); break;
    case "ptShareOk": { const raw=String((document.getElementById("ptShareIn")||{}).value||"").trim(); if(!/^\d{1,3}$/.test(raw)||+raw>100){ toast("請填 0～100 的整數（不能空白、不能有小數點）"); break; } const old=revShare(), v=+raw; S.set(K.revShare,v); layer.innerHTML=""; render(); toast(`藝人分得比例 ${old}% → ${v}%`); break; }
    case "postMod": { const p=getPosts().find(x=>x.id===t.dataset.id); if(!p||!canModerate()) break; iosSheet([[p.hidden?"恢復顯示":"隱藏這則","hide",`data-id="${p.id}"`],["刪除","admDel",`data-id="${p.id}"`]]); break; }
    case "thGuide": openThGuide(); break;
    case "thAutoCol": { const d=thDraft(r.id); thAutoColor(d).then(()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); }); break; }
    case "thDarkGen": { const d=thDraft(r.id); thDarkFrom(d); ui.thEdV="dark"; { const y=window.scrollY; render(); window.scrollTo(0,y); } toast("已產生深色版，可以再微調"); break; }
    case "thUpOk": case "thUpNo": { if(session().role!=="admin"&&!isAdminAcct()) break; const L=getThemes(), i=L.findIndex(z=>z.id===t.dataset.v); if(i<0||!L[i].upd) break; const u={...L[i].upd}; delete u.ts; L[i]=a==="thUpOk"?{...L[i],...u,ver:(L[i].ver||1)+1}:{...L[i]}; delete L[i].upd; saveThemes(L); applyTheme(); { const y=window.scrollY; render(); window.scrollTo(0,y); } toast(a==="thUpOk"?"已更新，有這套主題的人會收到通知":"已退回更新，舊版照樣上架"); break; }
    case "thOk": case "thNo": case "thOnOff": { if(session().role!=="admin"&&!isAdminAcct()) break; const L=getThemes(), x=L.find(z=>z.id===t.dataset.v); if(!x) break; x.status=a==="thOk"?"on":a==="thNo"?"rejected":x.status==="on"?"off":"on"; saveThemes(L); applyTheme(); { const y=window.scrollY; render(); window.scrollTo(0,y); } toast(a==="thOk"?"已通過，上架到 "+TH_STORE:a==="thNo"?"已退回":x.status==="on"?"已上架":"已下架"); break; }
    case "themeSet": S.set(K.theme,t.dataset.v); applyTheme(); layer.innerHTML=""; render(); break;
    case "fsDemoFan": fsDemoLive(false); navTo("#/fan/core?p=fansign&id=fsshow"); window.scrollTo(0,0); break;
    case "fsDemoSkip": fsDemoSkip(t.dataset.v); break;
    case "fsDemoDesk": fsDemoLive(true); navTo("#/artist?tab=foc&p=fansign&id=fsshow"); window.scrollTo(0,0); break;
    case "fsJoin": { const ev=fsGet(t.dataset.v); if(!ev) break; const go=()=>{ if(fsJoin(t.dataset.v,t.dataset.m)){ const y=window.scrollY; render(); window.scrollTo(0,y); toast(`報名成功${t.dataset.m?"（"+artName(t.dataset.m,"feed")+"）":""}！抽籤結果出來會通知你`); } };
      ask(`${esc(ev.title)}${t.dataset.m?"・"+esc(artName(t.dataset.m,"feed")):""}\n免費報名 1 次機會，報名後不能取消。\n${fsWhen(ev.closeTs)} 截止抽籤，抽中、候補都會通知你；${fsWhen(ev.startTs)} 開場。`,go,{title:"報名簽售",ok:"免費報名",danger:false}); break; }
    case "fsBuy": { const ev=fsGet(t.dataset.v), mid=t.dataset.m; if(!ev) break; const al=fsShopAlb(ev.group), v=al&&al.vers[0];
      if(!al){ ask(`${esc(fsName(ev))} 還沒有在 SHOP 上架專輯，這次只買「簽售抽籤機會」：${fmt(FS_CH)} 積分，${mid?esc(artName(mid,"feed"))+" 的":""}抽籤機會多 1 次。\n不會拿到專輯或小卡。`,()=>{ if(fsBuy(ev.id,mid)){ const y=window.scrollY; render(); window.scrollTo(0,y); toast(`目前 ${fsEntries(fsGet(ev.id),mid)[FS_ME]} 次機會`); } },{title:"買抽籤機會",ok:"買機會",danger:false}); break; }
      ask(`買一張《${esc(al.title)}》${esc(vNm(al,v))}（${fmt(v.pts)} 積分）。跟在 SHOP 買的一樣會收進你的專輯、拿到小卡，${mid?esc(artName(mid,"feed"))+" 的":""}簽售抽籤機會也多 1 次。`,()=>{ ui.fsBuyMid=mid||null; const r=buyAlbumV(al.id,v.id,1); ui.fsBuyMid=undefined; if(r.err){ toast(r.err); return; } abStart(r,0); },{title:"買專輯增加機會",ok:"買專輯",danger:false}); break; }
    case "fsNote": { const ev=t.dataset.v==="_prof"?{id:"_prof",toSign:true}:fsGet(t.dataset.v); if(!ev) break; const pf=fsToProf(), x0=ev.id==="_prof"?{}:(fsMySlots(ev)[0]||{}).s||{}, x=x0.toName?x0:{...x0,toName:pf.toName,greet:x0.greet&&x0.greet.length?x0.greet:pf.greet}; ui.fsGreet=[...(x.greet||[])];
      tieModal("To 簽資料",`${ev.toSign?`<span class="fs-f-lab">To 簽的名字（只能用韓文或英文，不能有符號）</span><input id="fsToIn" class="a-nick-in" maxlength="12" placeholder="輸入文字" value="${esc(x.toName||"")}">
        <span class="fs-f-lab">想要的祝福語（最多選 2 個，不選就交給成員發揮）</span><span class="fs-greets">${FS_GREETS.map(g=>`<button class="chip ${ui.fsGreet.includes(g)?"on":""}" data-a="fsGreet" data-v="${g}">${g}</button>`).join("")}</span>`:""}
        `,`<button class="t-mbtn main" data-a="fsNoteSave" data-v="${ev.id}">儲存</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "fsGreet": { const g=t.dataset.v, l=ui.fsGreet||(ui.fsGreet=[]); if(l.includes(g)) l.splice(l.indexOf(g),1); else { if(l.length>=2){ toast("最多選 2 個"); break; } l.push(g); } t.classList.toggle("on",l.includes(g)); break; }
    case "fsNoteSave": { const ti=document.getElementById("fsToIn"), to=ti?ti.value.trim():""; if(ti&&!fsToOk(to)){ toast("To 名字只能用韓文或英文，1～12 個字"); break; } if(ti) fsToProfSet({toName:to,greet:[...(ui.fsGreet||[])]});   /* 12/14 也存成自己的 To 簽資料，下次抽中自動帶入 */
      if(t.dataset.v==="_prof"){ layer.innerHTML=""; const y=window.scrollY; render(); window.scrollTo(0,y); toast("存好了，抽中 To 簽場次會自動帶入，還可以改"); break; }
      const ev=fsGet(t.dataset.v); if(!ev) break;
      ev.slots.forEach(x=>{ if(x.fk===FS_ME){ if(ti){ x.toName=to; x.greet=[...(ui.fsGreet||[])]; } } }); fsSave(ev); layer.innerHTML=""; const y=window.scrollY; render(); window.scrollTo(0,y); toast("存好了"); break; }
    case "fsRoom": layer.innerHTML=""; navTo("#/fan/core?p=fansign&id="+t.dataset.v); window.scrollTo(0,0); break;
    case "fsDesk": navTo("#/artist?tab=foc&p=fansign&id="+t.dataset.v); break;
    case "fsTo": ui.fsCreate={...(ui.fsCreate||{}),title:(document.getElementById("fsTitle")||{}).value||"",start:(document.getElementById("fsStartAt")||{}).value,toSign:t.dataset.v==="1"}; lsRerender(); break;
    case "fsType": case "fsGid": case "fsQuota": case "fsSpecials": { const k={fsType:"type",fsGid:"gid",fsQuota:"quota",fsSpecials:"specials"}[a]; ui.fsCreate={...(ui.fsCreate||{}),title:(document.getElementById("fsTitle")||{}).value||"",start:(document.getElementById("fsStartAt")||{}).value,[k]:/^\d+$/.test(t.dataset.v)?+t.dataset.v:t.dataset.v}; if(k==="quota"&&(ui.fsCreate.specials??3)>ui.fsCreate.quota) ui.fsCreate.specials=[0,1,3,5].filter(n=>n<=ui.fsCreate.quota).pop(); lsRerender(); break; }
    case "fsCreate": { const cr=ui.fsCreate||{}, gid=cr.gid||(GROUPS.find(g=>fsActiveGroup(g.id))||{}).id, ti=document.getElementById("fsTitle").value.trim(), st=new Date(document.getElementById("fsStartAt").value).getTime();
      { const miss=[...(!gid||!fsActiveGroup(gid)?["哪一團（要在歌曲活動期）"]:[]),...(!ti?["簽售名稱"]:[]),...(!(st-5*864e5>Date.now())?["簽售開始（要在 5 天以後）"]:[])]; if(miss.length){ toast("還沒填好："+miss.join("、")); break; } }   /* 12/21 修改清單：一次列出缺哪幾項 */
      ui.fsCreate={...cr,gid,title:ti,start:document.getElementById("fsStartAt").value}; const ty=cr.type||"all", q=cr.quota||10; if((cr.specials??3)>q){ toast(`特別粉絲 ${cr.specials??3} 位比名額 ${q} 名多，請調少一點（特別粉絲也算在名額裡）`); break; }   /* 12/14 開放報名前一次列清楚 */
      tieModal("確定開放報名？",`<span class="pt-cfl"><span class="pt-cf"><b>團</b><span>${esc(groupOf(gid).name)}</span></span><span class="pt-cf"><b>名稱</b><span>${esc(ti)}</span></span><span class="pt-cf"><b>模式</b><span>${ty==="solo"?"個人簽售":"全體簽售"}・${cr.toSign!==false?"To 簽":"盲簽"}</span></span><span class="pt-cf"><b>開場</b><span>${fsWhen(st)}</span></span><span class="pt-cf"><b>截止抽籤</b><span>${fsWhen(st-5*864e5)}</span></span><span class="pt-cf"><b>名額</b><span>${ty==="solo"?"每位成員 ":""}${q} 名・特別粉絲 ${cr.specials??3} 位</span></span></span><span class="pt-cfw">按下去粉絲會收到通知</span>`,`<button class="t-mbtn" data-a="tCloseLayer">再改改</button><button class="t-mbtn main" data-a="fsCreateOk">開放報名</button>`,"mrow"); break; }
    case "fsCreateOk": { layer.innerHTML=""; const cr=ui.fsCreate||{}, st=new Date(cr.start).getTime(); if(!cr.gid||!cr.title||!(st-5*864e5>Date.now())) break;
      fsCreate({gid:cr.gid,type:cr.type||"all",title:cr.title,startTs:st,quota:cr.quota||10,specials:cr.specials??3,toSign:cr.toSign!==false}); ui.fsCreate=null; lsRerender(); toast("簽售開放報名，粉絲收到通知"); break; }
    case "fsDraw": { const e0=fsGet(t.dataset.v); if(!e0) break; const nIn=e0.type==="solo"?e0.members.map(m=>`${artName(m,"feed")} ${Object.keys(fsEntries(e0,m)).length} 人`).join("・"):Object.keys(e0.entries||{}).length+" 人"; ask(`現在就截止報名並抽籤嗎？\n${fsName(e0)}・${e0.title}\n目前報名：${nIn}・名額 ${e0.quota} 名`,()=>{ const ev=fsDraw(fsGet(t.dataset.v)); lsRerender(); toast(ev.slots.length?`抽出 ${ev.slots.length} 位 🎉`:"沒有人報名，這場不能開場"); },{ok:"抽籤",danger:false}); break; }
    case "fsStartAdm": { const ev=fsGet(t.dataset.v); if(!ev) break; if(!(ev.slots||[]).length){ toast("沒有人中籤，這場不能開場"); break; } ask(`現在正式開場？\n${fsName(ev)}・${ev.title}\n抽中 ${ev.slots.length} 位・粉絲和藝人會收到開場通知`,()=>{ fsStart(t.dataset.v); lsRerender(); const e1=fsGet(t.dataset.v); toast(e1&&e1.status==="live"?"簽售開始了":"沒有開成功，重新整理再試一次"); },{ok:"開場",danger:false}); break; }
    case "fsAdmEnd": ask("要提早結束這場簽售嗎？還沒輪到的粉絲就聊不到了。",()=>{ const ev=fsGet(t.dataset.v); if(ev){ ev.status="done"; ev.endTs=Date.now(); fsSave(ev); } lsRerender(); },{ok:"結束簽售"}); break;
    case "fsDel": ask("確定要刪除這場簽售嗎？",()=>{ S.set(K.fs,fsAll().filter(e=>e.id!==t.dataset.v)); lsRerender(); }); break;
    case "fsMv": case "fsRq": fsMvSheet(t.dataset.v,a==="fsRq"); break;
    case "fsMvPick": fsMvSend(t.dataset.v,t.dataset.m,t.dataset.r==="1"); break;
    case "fsSwap": fsSwap(t.dataset.v); break;
    case "fsLeave": { ui.fsSwap=null; const art=(session()||{}).role==="artist"&&route().role==="artist"; navBackTo(art?"#/artist?tab=foc&p=sign":"#/fan/core?p=fsl"); window.scrollTo(0,0); break; }   /* 12/1 離開簽售室／簽售台：一律回簽售列表，不會在紀錄裡繞回簽售室 */
    case "fsPickMid": { ui.fsBuyMid=t.dataset.v||null; const b=document.createElement("button"); b.dataset.a="pBuy"; b.dataset.v=t.dataset.p; b.hidden=true; document.body.appendChild(b); b.click(); b.remove(); break; }
    case "fsPhotos": fsPhotoSheet(); break;
    case "fsPen": ui.fsPen=t.dataset.v; layer.querySelectorAll('[data-a="fsPen"]').forEach(b=>b.classList.toggle("on",b===t)); break;
    case "fsPadDone": { const cv=document.getElementById("fsCanvas"), ev=fsGet(t.dataset.v), fk=t.dataset.fk, me=session().member; if(!cv||!ev) break; if(ui.kp&&ui.kp.alive()){ ui.fsInk=ui.kp.has(); if(ui.fsInk) ui.kp.exportTo(cv); } if(!ui.fsInk){ toast("還沒有簽名喔"); break; }
      const s2=fsSlotOf(ev,fk,me); if(!s2) break; const o=document.createElement("canvas"); o.width=480; o.height=480; o.getContext("2d").drawImage(cv,0,0,480,480);   /* 打開時是誰就簽給誰 */
      fsSign(ev.id,fsSignKey(ev,s2),me,{sig:o.toDataURL("image/png"),msg:((document.getElementById("fsPadMsg")||{}).value||"").trim()}); layer.innerHTML=""; const y=window.scrollY; render(); window.scrollTo(0,y); toast(`簽好了，已經通知 ${s2.name}`); break; }
    default: return CLICK_NO;
  } }
