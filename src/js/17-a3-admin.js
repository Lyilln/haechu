/* =========================================================
   點擊動作（世巡、影音、帳號管理）：從 10-點擊互動.js 的大 switch 搬出來，內容沒改
   回傳 CLICK_NO＝這裡沒有這個動作，交給下一份
   ========================================================= */
function clickAdm(a,t,e,r){ switch(a){
    case "tourOpen": navTo("#/fan/core?p=tour&id="+encodeURIComponent(t.dataset.v)); window.scrollTo(0,0); break;
    case "openTour": navTo("#/fan/core?p=tour"+(t.dataset.id?"&id="+encodeURIComponent(t.dataset.id):"")); window.scrollTo(0,0); break;
    case "tourBuy": tourBuyAsk(t.dataset.v,t.dataset.s); break;
    case "tourBuyOk": { const tr=tourOf(t.dataset.v), st=tr&&tr.stops.find(x=>x.id===t.dataset.s); layer.innerHTML=""; if(!st) break; const tx=myTix(); if(tx[st.id]){ toast("已經有這一站的票了"); break; }
      if(points()<TOUR_TIX){ toast("積分不夠，先補充積分吧"); break; } S.set(K.points,points()-TOUR_TIX); tx[st.id]=Date.now(); S.set(K.tourTix,tx); recordSale("tour",{gid:tr.gid,pts:TOUR_TIX,label:`${tr.title}・${st.city}站門票`});
      toast(`買到${st.city}站的票了，時間到就能進場`); lsRerender(); break; }
    case "tourBuyAll": { const tr=tourOf(t.dataset.v); layer.innerHTML=""; if(!tr) break; if(isSelfGid(tr.gid)){ toast(selfBuyMsg()); break; } const rest=tourRest(tr); if(rest.length<2) break; const cost=Math.round(rest.length*TOUR_TIX*.9);
      if(points()<cost){ toast("積分不夠，先補充積分吧"); break; } S.set(K.points,points()-cost); const tx=myTix(); rest.forEach(s=>tx[s.id]=Date.now()); S.set(K.tourTix,tx); recordSale("tour",{gid:tr.gid,pts:cost,label:`${tr.title}・全部站門票（${rest.length} 站）`});
      toast(`買到 ${rest.length} 站的票了，時間到就能進場`); lsRerender(); break; }
    case "trNew": ui.trDraft={title:"",stops:[],city:TOUR_CITIES[0][0],when:""}; lsRerender(); break;
    case "trCancel": ui.trDraft=null; lsRerender(); break;
    case "trStopAdd": { trKeep(); const d=ui.trDraft; if(!d) break; const ts=d.when?new Date(d.when).getTime():NaN; if(!ts||isNaN(ts)){ toast("請選日期和時間"); break; } if(ts<Date.now()+36e5){ const m=new Date(Date.now()+36e5); toast(`要選 ${m.getMonth()+1}/${m.getDate()} ${pad(m.getHours())}:${pad(m.getMinutes())} 以後`); break; }
      if(d.stops.length>=TOUR_MAX_STOPS){ toast(`一次世巡最多 ${TOUR_MAX_STOPS} 站`); break; } if(d.stops.some(x=>Math.abs(x.startTs-ts)<TOUR_MINS*60e3)){ toast("跟另一站的時間太近了"); break; } d.stops.push({id:"ts"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),city:d.city,startTs:ts}); d.when=""; lsRerender(); break; }
    case "trStopDel": { trKeep(); const d=ui.trDraft; if(d) d.stops=d.stops.filter(x=>x.id!==t.dataset.v); lsRerender(); break; }
    case "trSubmit": { trKeep(); const d=ui.trDraft, mid=session().member||uniMe(); if(!d||!mid) break; if(!d.title.trim()){ toast("請輸入巡演名稱"); break; } if(!d.stops.length){ toast("至少要有一站"); break; } { const gid=MEMBERS[mid].group, y=new Date(d.stops.slice().sort((a,b)=>a.startTs-b.startTs)[0].startTs).getFullYear(); if(tourYearTaken(gid,y)){ toast(`${y} 年已經有一個世巡了，一年一次`); break; } }
      const tr={id:"tr"+Date.now(),gid:MEMBERS[mid].group,by:mid,title:d.title.trim(),stops:d.stops.slice().sort((a,b)=>a.startTs-b.startTs),status:"pending",ts:Date.now()};
      S.set(K.wtours,[...(S.get(K.wtours,[])||[]),tr]); ui.trDraft=null; lsRerender(); toast("已送出，等管理員核准"); break; }
    case "trApprove": tourApprove(t.dataset.v); lsRerender(); break;
    case "trReject": { const all=S.get(K.wtours,[])||[], tr=all.find(x=>x.id===t.dataset.v); if(!tr) break; tr.status="rejected"; S.set(K.wtours,all); lsRerender(); toast("已退回"); break; }
    case "trStopRm": { const all=S.get(K.wtours,[])||[], tr=all.find(x=>x.id===t.dataset.v); if(!tr) break; const st=tr.stops.find(x=>x.id===t.dataset.s); if(!st) break;
      if(st.cid) saveConcerts(S.get(K.concerts,[]).filter(c=>c.id!==st.cid)); tr.stops=tr.stops.filter(x=>x.id!==st.id); if(!tr.stops.length) tr.status="rejected"; S.set(K.wtours,all); lsRerender(); toast(`${st.city}站已刪除`); break; }
    case "trEnd": { const all=S.get(K.wtours,[])||[], tr=all.find(x=>x.id===t.dataset.v); if(!tr) break; const ids=new Set(tr.stops.map(x=>x.cid).filter(Boolean)), n=Date.now();
      saveConcerts(S.get(K.concerts,[]).filter(c=>!ids.has(c.id)||c.startTs<=n)); tr.stops=tr.stops.filter(x=>{ const c=stopCC(x); return c&&c.startTs<=n; }); tr.status=tr.stops.length?"approved":"rejected"; S.set(K.wtours,all); lsRerender(); toast("剩下的站已取消"); break; }
    case "trSay": { const tr=tourOf(t.dataset.v), st=tr&&tr.stops.find(x=>x.id===t.dataset.s); if(!st) break;
      iosAlert(`${esc(st.city)}站・開場前說一句話`,"買票的粉絲會收到通知",`<button data-a="tCloseLayer">取消</button><button data-a="trSayOk" data-v="${tr.id}" data-s="${st.id}">送出</button>`,`<label class="field tr-say"><input id="trSayIn" maxlength="60" placeholder="輸入文字"></label>`); setTimeout(()=>{ const i=document.getElementById("trSayIn"); if(i) i.focus(); },50); break; }
    case "trSayOk": { const txt=((document.getElementById("trSayIn")||{}).value||"").trim(); if(!txt){ toast("請輸入文字"); break; } const all=S.get(K.wtours,[])||[], tr=all.find(x=>x.id===t.dataset.v), st=tr&&tr.stops.find(x=>x.id===t.dataset.s); layer.innerHTML=""; if(!st) break;
      const mid=session().member||uniMe(); st.msg=txt; st.msgBy=mid; st.msgTs=Date.now(); S.set(K.wtours,all); feedPush({kind:"tour",member:mid,group:tr.gid,text:`${st.city}站・${txt}`,tourId:tr.id,direct:true},"tix:"+st.id); lsRerender(); toast("已送出"); break; }
    case "abLink": { const k=t.dataset.k, gid=t.dataset.g, mm=t.dataset.m; layer.innerHTML="";
      if(k==="sns"){ ui.snsFrom=location.hash; const gg=groupOf(gid); navTo(mm?"#/fan/sns?p=profile&id="+encodeURIComponent("m:"+mm):gg&&!gg.solo?"#/fan/sns?p=profile&id="+encodeURIComponent("o:g_"+gid):"#/fan/sns"); }   /* 12/21 修改清單：團體 About 的 SNS 直達團的官方帳號（例如 TWIN_OFFICIAL） */
      else if(k==="tie"){ if(mm&&tieGate(mm)){} else if(mm){ ui.srch=null; ui.tieEmoji=false; ui.scrollChat=true; navTo("#/fan/chat?m="+mm); } else go("fan",null,"whisper"); }
      else { ui.shopG=gid; ui.shopCat="all"; go("fan",null,"shop"); }
      window.scrollTo(0,0); break; }
    case "goArtist": { const mm=MEMBERS[t.dataset.v]; if(!mm) break; layer.innerHTML=""; ui.sheet=null; ui.mpTab="post"; navTo(grpHash(mm.group,"about",t.dataset.v)); window.scrollTo(0,0); break; }
    case "newsF": ui.newsF=t.dataset.v; lsRerender(); break;
    case "newsOpen": navTo(t.dataset.b+"&id="+encodeURIComponent(t.dataset.v)); window.scrollTo(0,0); break;
    case "openNews": navTo("#/fan/core?p=news"+(t.dataset.id?"&id="+encodeURIComponent(t.dataset.id):"")); window.scrollTo(0,0); break;
    case "nwG": { nwKeep(); const d=ui.nwDraft, v=t.dataset.v; d.gids=d.gids.includes(v)?d.gids.filter(x=>x!==v):[...d.gids,v]; lsRerender(); break; }
    case "nwOutS": nwKeep(); ui.nwDraft.out=t.dataset.v; lsRerender(); break;
    case "nwImg": { nwKeep(); const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
      inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const f=await cropImg(f0,{ratio:16/9}); if(!f) return; ui.nwBusy=true; lsRerender();
        try{ const b=await shrinkImg(f,1600); const url=(HB_ON&&await hbImgUrl("gph_news_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); }); if(ui.nwDraft) ui.nwDraft.img=url; }catch(e){ toast("這張圖讀不出來"); }
        ui.nwBusy=false; lsRerender(); }; pickClick(inp); break; }
    case "nwEd": { const n=newsOf(t.dataset.v); if(!n) break; ui.nwDraft={title:n.title||"",body:n.body||"",gids:(n.gids||[]).filter(groupOf),img:n.img||"",editId:n.id,auto:!!n.auto,out:n.outSet&&NW_P[n.out]?n.out:"",img0:n.img||""}; lsRerender(); setTimeout(()=>{ const f=document.getElementById("nwForm"); if(f) f.scrollIntoView({behavior:"smooth",block:"start"}); },30); break; }
    case "nwEdX": { const d=ui.nwDraft; if(d&&d.img&&d.img!==d.img0) mediaDel(d.img); ui.nwDraft=null; lsRerender(); break; }
    case "nwImgDel": { nwKeep(); const d=ui.nwDraft; if(d){ if(!d.editId||d.img!==d.img0) mediaDel(d.img); d.img=""; } lsRerender(); break; }
    case "nwPost": { nwKeep(); const d=ui.nwDraft; if(!d||!d.title.trim()||!d.body.trim()){ toast("標題和內容都要填"); break; }
      if(d.editId){ const up={title:d.title.trim(),body:d.body.trim(),img:d.img||"",gids:d.gids.filter(groupOf),out:d.out||"",outSet:d.out?1:0};
        if(d.auto){ if(up.img===d.img0) delete up.img; const E={...(S.get(K.newsEd,{})||{})}; E[d.editId]=up; S.set(K.newsEd,E); }
        else { S.set(K.news,getNewsM().map(x=>x.id===d.editId?{...x,...up}:x)); if(d.img0&&d.img0!==up.img) mediaDel(d.img0); }
        ui.nwDraft=null; lsRerender(); toast("已更新"); break; }
      const n={id:"nw"+Date.now(),title:d.title.trim(),body:d.body.trim(),img:d.img||"",gids:d.gids.filter(groupOf),out:d.out||"",outSet:d.out?1:0,ts:Date.now()};
      S.set(K.news,[n,...getNewsM()].slice(0,200)); feedPush({kind:"news",group:n.gids[0]||"",text:n.title.slice(0,80),newsId:n.id,direct:true},n.gids.length?"gs:"+n.gids.join(","):"all");
      ui.nwDraft=null; lsRerender(); toast("已發布"); break; }
    case "nwDel": { const id=t.dataset.v, n=getNewsM().find(x=>x.id===id); if(n&&n.img) mediaDel(n.img); S.set(K.news,getNewsM().filter(x=>x.id!==id)); S.set(K.notifs,S.get(K.notifs,[]).filter(x=>x.newsId!==id)); lsRerender(); toast("已刪除"); break; }
    case "nwHide": { const id=t.dataset.v, H={...(S.get(K.newsHide,{})||{})}; if(H[id]) delete H[id]; else H[id]=1; S.set(K.newsHide,H); lsRerender(); toast(H[id]?"已撤下":"已恢復"); break; }
    case "meSec": ui.meSec=t.dataset.v; render(); window.scrollTo(0,0); break;
    case "meSecBack": ui.meSec=null; render(); window.scrollTo(0,0); break;
    case "goExplore": ui.feedTab="discover"; go("fan",null,"home"); window.scrollTo(0,0); break;
    case "coreLocked": toast("選秀暫未開啟，請隨時關注社群公告"); break;
    case "coreGo": ui.srch=null; if(t.dataset.v==="signed"){ navTo("#/fan/core?p=signed"); window.scrollTo(0,0); break; } navTo(t.dataset.v==="sns"?"#/fan/sns":"#/fan/core?p="+t.dataset.v); window.scrollTo(0,0); break;
    case "festG": ui.festG=t.dataset.v||""; try{ localStorage.setItem("hc_festG",ui.festG); }catch(e){} render(); break;
    case "watchTab": navReplace("#/fan/core?p="+t.dataset.v); window.scrollTo(0,0); break;
    case "festDr": navTo("#/fan/core?p=dr&id="+t.dataset.v); window.scrollTo(0,0); break;
    case "openSns": ui.snsFrom=location.hash; navTo("#/"+(route().role||session().role)+"/sns"); window.scrollTo(0,0); break;
    case "focGo": navTo("#/artist?tab=foc&p="+t.dataset.v); window.scrollTo(0,0); break;
    case "vPlay": { setTimeout(()=>{ try{ const v1=vodOf(t.dataset.v), pv=layer.querySelector(".ph-view"); if(v1&&v1.mid&&vodIsMV(v1)&&pv&&!pv.querySelector(".pv-like")){ const on=mvLikedV(v1.id); pv.insertAdjacentHTML("beforeend",`<button class="pv-like ${on?"on":""}" data-a="mvLikeV" data-v="${v1.id}">${on?"♥":"♡"} ${fmt(mvLikesV(v1.id))}</button>`); } }catch(e){} },30); const v0=vodOf(t.dataset.v); if(v0&&v0.mid){ playVideo(v0.mid); vodViewWatch(v0.id); break; } openVodPlayer(t.dataset.v,t.dataset.pl); break; }
    case "vsAdd": case "vsEd": { const gid=t.dataset.g, sid=t.dataset.v||"", cur=sid?(getSecs(gid).find(x=>x.id===sid)||{}).title||"":""; ui.vsFor={gid,sid};
      edSheet(sid?"分區名稱":"新增分區",{id:"vsTi",val:cur,max:20,ph:"例：M/V",ok:`data-a="vsSave"`,del:sid?`data-a="vsSecDel"`:""}); break; }
    case "vsSave": { const f=ui.vsFor, v=((document.getElementById("vsTi")||{}).value||"").trim(); if(!f) break; if(!v){ toast("名稱不能空白"); break; } if(nameBlock&&nameBlock(v)) break;
      const M=S.get(K.vsec,{})||{}, L=[...(M[f.gid]||[])]; if(f.sid){ const x=L.find(y=>y.id===f.sid); if(x) x.title=v; } else L.push({id:uid("s"),title:v}); M[f.gid]=L; S.set(K.vsec,M); layer.innerHTML=""; lsRerender(); break; }
    case "vsSecDel": { const f=ui.vsFor; if(!f||!f.sid) break; const has=getVods(f.gid).some(v=>v.sec===f.sid); if(has){ toast("先把這個分區裡的影片刪掉"); break; } const M=S.get(K.vsec,{})||{}; M[f.gid]=(M[f.gid]||[]).filter(x=>x.id!==f.sid); S.set(K.vsec,M); layer.innerHTML=""; lsRerender(); break; }
    case "vsUp": { ui.vsFor={gid:t.dataset.g,sid:t.dataset.v}; ui.vsUp={ti:"",file:null,pv:"",dur:0,th:null,busy:""}; vsUpPage(); break; }
    case "vsSec": { const u=ui.vsUp, f=ui.vsFor; if(!u||!f) break; u.ti=((document.getElementById("vsVt")||{}).value||u.ti); f.sid=t.dataset.v; vsUpPage(); break; }
    case "vsFy": { const u=ui.vsUp; if(!u||u.busy) break; u.ti=((document.getElementById("vsVt")||{}).value||u.ti); const k=t.dataset.k; fairyPickFile(async file=>{ u.busy="結尾妖精上傳中…"; vsUpPage(); try{ const rec=await fairyUploadFile(file); if(rec) u.fy={...(u.fy||{}),[k]:rec}; }catch(e){ toast("上傳失敗，請再試一次"); } u.busy=""; vsUpPage(); }); break; }
    case "vsPick": { const u=ui.vsUp; if(!u||u.busy) break; u.ti=((document.getElementById("vsVt")||{}).value||u.ti); const inp=document.createElement("input"); inp.type="file"; inp.accept="video/*";
      inp.onchange=async()=>{ const file=inp.files&&inp.files[0]; if(!file) return; u.busy="讀取影片中…"; vsUpPage(); try{ const th=await videoThumb(file); u.file=file; u.th=th&&th.blob||null; u.pv=u.th?URL.createObjectURL(u.th):""; u.dur=th&&th.dur||0; }catch(e){ toast("這部影片讀不出來，換一部試試"); } u.busy=""; vsUpPage(); }; pickClick(inp); break; }
    case "vsUpOk": { const f=ui.vsFor, u=ui.vsUp; if(!f||!u||u.busy) break; const ti=((document.getElementById("vsVt")||{}).value||"").trim(); if(!u.file){ toast("先選一部影片"); break; } if(!ti){ toast("請輸入影片標題"); break; }
      u.ti=ti; u.busy="上傳中…"; vsUpPage();
      (async()=>{ try{ const id="vv"+Date.now().toString(36); let thumb=null;
          if(u.th){ thumb=id+"_t"; await MDB.put(thumb,u.th,true); if(!await hbUpload(thumb,u.th)) thumb=null; }
          hbUploadBig.on=pc=>{ u.busy=`上傳中… ${pc}%`; const e=document.querySelector(".db-busy"); if(e) e.textContent=u.busy; };
          const ok=(HB_ON&&!sbxOn())?await hbUpload(id,u.file):(await MDB.put(id,u.file),true); hbUploadBig.on=null; if(!ok){ u.busy=""; vsUpPage(); toast("上傳失敗，再試一次"); return; }
          memBlobs[id]=u.file; const L=S.get(K.vods,[]); L.push({id:uid("v"),gid:f.gid,sec:f.sid,title:ti,mid:id,thumb,dur:u.dur||0,ts:Date.now(),views:0,by:session().member||uniMe(),...(u.fy&&Object.keys(u.fy).length?{fy:Object.fromEntries(Object.entries(u.fy).map(([k,r])=>{ const o={...r}; delete o._pv; return [k,o]; }))}:{})}); S.set(K.vods,L);
          ui.vsUp=null; layer.innerHTML=""; try{ mvSongTick(); }catch(e){} lsRerender(); toast("影片上傳好了");
          { const vf=u.file, vid0=L[L.length-1].id; if(isMvLabel((getSecs(f.gid).find(x=>x.id===f.sid)||{}).title)||vodIsMV(L[L.length-1])) mvAudioUpload(vf).then(aid=>{ if(!aid) return; const V=S.get(K.vods,[])||[], v=V.find(y=>y.id===vid0); if(v){ v.au=aid; S.set(K.vods,V); } const m=getMShow(), so=[...m.songs,...(m.ended||[])].find(y=>y.mv===vid0); if(so) songAuSet(so.id,aid); }).catch(()=>{}); } }catch(e){ hbUploadBig.on=null; u.busy=""; vsUpPage(); toast("這部影片讀不出來，換一部試試"); } })(); break; }
    case "vsVEd": { const v=(S.get(K.vods,[])||[]).find(x=>x.id===t.dataset.v); if(!v) break; edSheet("影片標題",{id:"vsVEt",val:v.title||"",max:60,ok:`data-a="vsVEdOk" data-v="${v.id}"`}); break; }
    case "vsVEdOk": { const id=t.dataset.v, V=S.get(K.vods,[])||[], v=V.find(x=>x.id===id); if(!v) break; const tt=((document.getElementById("vsVEt")||{}).value||"").trim(); if(!tt){ toast("標題不能空白"); break; } layer.innerHTML=""; if(tt===v.title) break;
      /* 只改文字、影片不動；打歌、通知、新聞這些用到這支 MV 的地方一起換成新歌名 */
      const oldSong=mvTitleOf(v.title), newSong=mvTitleOf(tt); S.set(K.vods,V.map(x=>x.id===id?{...x,title:tt}:x));
      if(newSong){ const m=getMShow(), olds=new Set([oldSong].filter(Boolean)); let ch=false; [...m.songs,...(m.ended||[])].forEach(x=>{ if(x.mv===id||(x.gid===v.gid&&x.title===oldSong)){ if(x.title&&x.title!==newSong) olds.add(x.title); if(x.title!==newSong){ x.title=newSong; ch=true; } } }); if(ch) S.set(K.mshow,m); olds.delete(newSong);
        const rp=o=>{ let c=false; const f=x=>{ if(x&&typeof x==="object"){ ["title","body","text"].forEach(k=>{ olds.forEach(od=>{ if(typeof x[k]==="string"&&x[k].includes("《"+od+"》")){ x[k]=x[k].split("《"+od+"》").join("《"+newSong+"》"); c=true; } }); }); } }; (o||[]).forEach(f); return c; };
        [K.gNotices,K.notifs,K.news].forEach(k=>{ if(!k) return; const L=S.get(k,[]); if(Array.isArray(L)&&rp(L)) S.set(k,L); }); }
      render(); toast("已改標題"); break; }
    case "vsVDel": { const id=t.dataset.v; ask("要刪除這部影片嗎？",()=>{ S.set(K.vods,S.get(K.vods,[]).filter(v=>v.id!==id)); lsRerender(); toast("已刪除"); },{title:"刪除影片",ok:"刪除"}); break; }
    case "vodG": ui.vodG=t.dataset.v; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "vodNewCat": ui.vodNewCat=t.dataset.v; { const y=window.scrollY, ti=(document.getElementById("vdTitle")||{}).value, li=(document.getElementById("vdLink")||{}).value; render(); window.scrollTo(0,y); const a=document.getElementById("vdTitle"), b=document.getElementById("vdLink"); if(a&&ti) a.value=ti; if(b&&li) b.value=li; } break;
    case "vodAdd": { const ti=(document.getElementById("vdTitle").value||"").trim(), li=(document.getElementById("vdLink").value||"").trim(); if(!ti){ toast("請輸入影片標題"); break; } if(li&&!/^https:\/\//.test(li)){ toast("網址要用 https:// 開頭"); break; }
      const L=S.get(K.vods,[]), gid=ui.vodG||GROUPS[0].id, cat=ui.vodNewCat||"MV"; L.push({id:uid("v"),gid,cat,title:ti,album:document.getElementById("vdAlbum").value,ts:Date.now(),views:0,dur:cat==="SHOW"?1200:cat==="BEHIND"?480:200,link:li}); S.set(K.vods,L); toast("已新增影片，記得上傳縮圖"); { const y=window.scrollY; render(); window.scrollTo(0,y); } break; }
    case "vodDel": { const id=t.dataset.v; ask("要刪除這部影片嗎？",()=>{ S.set(K.vods,S.get(K.vods,[]).filter(v=>v.id!==id)); render(); toast("已刪除"); },{title:"刪除影片",ok:"刪除"}); break; }

    case "appReload": { try{ navSave&&navSave(); }catch(e){} location.replace(location.pathname+"?v="+encodeURIComponent(ui.verNew||Date.now().toString(36))+location.hash); break; }   /* 帶新版本號重新載入，才不會拿到瀏覽器暫存的舊版 */
    case "pushToggle": if(ui.pushOn) pushDisable(); else pushEnable(); break;
    case "maintToggle": { const on=maintOn(); ask(on?"要結束維修，讓大家可以登入嗎？":"要開始維修嗎？除了管理員，大家都不能登入，正在用的人也會被登出。",()=>{ S.set(K.maint,{on:!on,ts:Date.now()}); lsRerender(); toast(on?"維修結束":"維修中"); },{title:on?"結束維修":"開始維修",ok:on?"結束":"開始",danger:!on}); break; }
    case "acCreate": { const un=(document.getElementById("acUser").value||"").trim(), rn=((document.getElementById("acReal")||{}).value||"").trim(), nm=acNumNext(), pw=(document.getElementById("acPw").value||"").trim(), co=((document.getElementById("acCo")||{}).value||""), wl=!!((document.getElementById("acWl")||{}).value);
      if(!un||/[\s@\/\\]/.test(un)||un.length>20){ toast("帳號不能有空白、@、/，最多 20 個字"); break; } if(!rn){ toast("請輸入本名"); break; } if(nameBlock(un)) break; if(pw.length<4){ toast("密碼至少要 4 個字"); break; }
      const key=un.toLowerCase(); if(acctKey(un)){ toast("這個帳號已經有人用了"); break; }
      const sx=((document.getElementById("acSex")||{}).value||""); ui.acBusy=true; ui.acDraft={un,rn,nm,pw,co,wl,sx}; lsRerender();
      const role="fan";   // 只建一般帳號（不再從這裡新增管理員）
      acCall({action:"create",username:key,name:nm,password:pw,role}).then(async r=>{ ui.acBusy=false;
        if(r.error){ lsRerender(); toast(r.error); return; }
        if(r.local){ ACCOUNTS[key]={user:un,pw,role,name:nm}; saveRoster(x=>{ x.accounts=x.accounts||{}; x.accounts[key]=ACCOUNTS[key]; }); }
        else { try{ await hbLoadProfiles(); }catch(e){} }
        try{ mkEdit(ACTS,v=>{ const c=Object.assign({},v||{}); if(!c[key]) c[key]=Date.now(); return {v:c}; }).catch(()=>{}); }catch(e){} await setNote(key,{real_name:rn,pw}); if(co) S.set("daisuki_acc_co",{...(S.get("daisuki_acc_co",{})||{}),[key]:co}); if(sx) S.set(ACSX,{...(S.get(ACSX,{})||{}),[key]:sx}); if(wl) S.set(WLK,{...(S.get(WLK,{})||{}),[key]:1}); ui.acDraft=null; render(); toast(`已建立 ${un}`); }); break; }
    
    case "acNickFix": { const P=acNickPlan(); if(!P.length){ toast("暱稱都是照順序的"); break; }
      ask(`照加入的先後重新編號（共 ${P.length} 個）：\n\n${P.map(x=>`${acctUser(x.k)}：${x.o} → ${x.n}`).join("\n")}`,async()=>{ let ok=0;
        for(const x of P){ if(await hbSetProfile(x.k,{name:x.n})){ ACCOUNTS[x.k]={...ACCOUNTS[x.k],name:x.n}; ok++; } }
        saveRoster(r=>{ r.accounts=r.accounts||{}; P.forEach(x=>{ if(r.accounts[x.k]) r.accounts[x.k].name=x.n; }); });
        try{ await hbLoadProfiles(); }catch(e){} const bad=P.filter(x=>String((ACCOUNTS[x.k]||{}).name)!==x.n).length; render(); toast(bad?`有 ${bad} 個沒改成功，請再按一次`:`整理好了，改了 ${ok} 個`); },{title:"暱稱整理",ok:"改",danger:false}); break; }
    case "calClr": { const c={...(ui.calF||{})}; delete c[t.dataset.v]; ui.calF=c; const y=scrollY; render(); scrollTo(0,y); break; }
    case "calAll": { ui.calAll={...(ui.calAll||{}),[t.dataset.v]:!(ui.calAll||{})[t.dataset.v]}; const y=scrollY; render(); scrollTo(0,y); break; }
    case "acEdit": { const k=t.dataset.v, a=ACCOUNTS[k]||{}; ui.acFor=k; const pw=knownPw(k)||(a.pw||""), self=k===String((session()||{}).email||"").toLowerCase();
      const row=(l,v)=>`<div class="acm-r"><em>${l}</em><b>${v}</b></div>`;
      tieModal(esc(acctUser(k)),"",`<div class="acm-info">${row("帳號",esc(acctUser(k)))}${row("密碼",pw?`<span class="ac-pw">${esc(pw)}</span>`:`<span class="acm-mute">下次登入後顯示</span>`)}${row("身分",ROLE_ZH[a.role]||"粉絲")}${row("暱稱",esc(a.name||""))}${row("建立時間",acCtTx(k,a).replace(" 建立",""))}</div>
        <label class="acm-f"><span>本名</span><input id="acRealIn" maxlength="20" autocomplete="off" placeholder="只有管理員看得到" value="${esc(realName(k))}"></label>
        <label class="acm-f"><span>公司</span><select id="acCoIn" class="svco-sel"><option value="">沒有（個人練習生）</option>${SK_COS.map(c=>`<option ${((S.get("daisuki_acc_co",{})||{})[k]||"")===c?"selected":""}>${esc(c)}</option>`).join("")}</select></label>
        ${a.member?"":`<label class="acm-f"><span>等級表</span><select id="acWlIn" class="svco-sel"><option value="">練習生</option><option value="1" ${(S.get(WLK,{})||{})[k]?"selected":""}>財富榜（粉絲）</option></select></label>`}
        <label class="acm-f"><span>性別</span><select id="acSexIn" class="svco-sel"><option value="">未設定</option><option value="f" ${acSex(k)==="f"?"selected":""}>女</option><option value="m" ${acSex(k)==="m"?"selected":""}>男</option></select></label>
        <label class="acm-f"><span>重設密碼</span><input id="acNewPw" maxlength="40" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="不改就留空"></label>
        <div class="acm-btns"><button class="t-mbtn main" data-a="acEditOk">儲存</button>${self?"":`<button class="t-mbtn danger" data-a="acDel" data-v="${esc(k)}">刪除帳號</button>`}<button class="t-mbtn" data-a="tCloseLayer">取消</button></div>`,"acm"); break; }
    case "acDel": { const k=t.dataset.v; ui.acFor=k; tieModal(`刪除 ${esc(acctUser(k))}？`,"刪掉之後這個帳號就不能登入了，他的個人資料也會一起刪掉，不能復原。",`<button class="t-mbtn danger" data-a="acDelOk">刪除</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "acDelOk": { const k=ui.acFor; if(!k||k===String((session()||{}).email||"").toLowerCase()) break; layer.innerHTML="";
      acCall({action:"delete",username:k}).then(async r=>{ if(r.error){ toast(r.error); return; } const a=ACCOUNTS[k]; if(a&&a.member&&!HB_ON) unbindArtist(k); delete ACCOUNTS[k]; if(r.local) saveRoster(x=>{ if(x.accounts) delete x.accounts[k]; }); try{ delete REAL[k]; delete PWS[k]; }catch(e){} if(!HB_ON) await setNote(k,{real_name:"",pw:""}); lsRerender(); toast(`已刪除 ${acctUser(k)}`); }); break; }
    case "acEditOk": { const k=ui.acFor, rn=((document.getElementById("acRealIn")||{}).value||"").trim(), np=((document.getElementById("acNewPw")||{}).value||"").trim();
      if(np&&np.length<4){ toast("密碼至少要 4 個字"); break; } const wlIn=document.getElementById("acWlIn"); if(wlIn){ const W={...(S.get(WLK,{})||{})}; if(wlIn.value) W[k]=1; else delete W[k]; S.set(WLK,W); } const sxIn=document.getElementById("acSexIn"); if(sxIn){ const X={...(S.get(ACSX,{})||{})}; if(sxIn.value) X[k]=sxIn.value; else delete X[k]; S.set(ACSX,X); } const coIn=document.getElementById("acCoIn"); if(coIn){ const M={...(S.get("daisuki_acc_co",{})||{})}; if(coIn.value) M[k]=coIn.value; else delete M[k]; S.set("daisuki_acc_co",M); } layer.innerHTML="";
      (async()=>{ if(np){ const r=await acCall({action:"reset",username:k,password:np}); if(r.error){ toast(r.error); return; } if(r.local&&ACCOUNTS[k]) ACCOUNTS[k].pw=np; }
        const ok=await setNote(k,np?{real_name:rn,pw:np}:{real_name:rn}); lsRerender(); toast(np?(ok?"已儲存，新密碼是「"+np+"」":"新密碼「"+np+"」設好了，但後台沒記下來（請跑第六段 SQL）"):(ok?"已儲存":"沒存到後台（請跑第五、六段 SQL）")); })(); break; }
    
    case "trSave": { const v=(document.getElementById("trUrl").value||"").trim(); if(v&&!/^https:\/\//.test(v)){ toast("網址要用 https:// 開頭"); break; } S.set(K.trCfg,{url:v}); lsRerender(); toast(v?"已改用 DeepL 翻譯":"已改回 Claude 翻譯"); break; }
    case "trTest": { toast("翻譯中…"); translateMany(["今天的舞台好棒！@@@ 辛苦了 💜"],"ko").then(o=>{ toast(o&&o[0]?`${trEngine()}：${o[0]}`:(HB_ON?"DeepL 還沒接好（後台的 deepl 和 DEEPL_KEY）":useDeepL()?"連不到 DeepL 中繼站（在 claude.ai 裡會被擋，搬到自己的網站後才會通）":"翻譯服務還沒連上")); }); break; }
    case "muWk": { const n=+t.dataset.v, k=shiftWeek(ui.muWk||curWeek(),n); if(k>curWeek()) break; ui.muWk=k; lsRerender(); break; }
    case "muWin": { if(t.disabled) break; const sid=t.dataset.v||null, sh=t.dataset.s; setWinner(sh,sid,null,true); lsRerender(); if(sid) toast(`已公布 ${SHOWS.find(x=>x.id===sh).name} 一位，粉絲會收到通知`); break; }
    
    case "muPreDel": { const ms=getMShow(); ms.pre=(ms.pre||[]).filter(p=>p.id!==t.dataset.v); S.set(K.mshow,ms); lsRerender(); break; }
    
    case "muSongDel": { const sg=songOf(t.dataset.v); if(!sg) break; ask(`${songName(sg)} 要結束打歌嗎？過去的一位紀錄會保留在積分裡。`,()=>{ const ms=getMShow(); ms.ended=[...(ms.ended||[]),sg]; ms.songs=ms.songs.filter(x=>x.id!==sg.id); S.set(K.mshow,ms); lsRerender(); toast("已結束打歌"); },{ok:"結束打歌"}); break; }
    case "mvLikeV": { const on=mvLikeToggle(t.dataset.v); document.querySelectorAll(`[data-a="mvLikeV"][data-v="${t.dataset.v}"]`).forEach(b=>{ b.classList.toggle("on",on); b.innerHTML=b.classList.contains("yv-lk")?`${si("heart")}<span>${fmt(mvLikesV(t.dataset.v))}</span>`:`${on?"♥":"♡"} ${fmt(mvLikesV(t.dataset.v))}`; }); break; }
    case "mvLike": { const l=S.get(K.mvLike,{}), g=t.dataset.v; if(l[g]) delete l[g]; else l[g]=Date.now(); S.set(K.mvLike,l);
      if(t.closest(".player,.yv-pw")){ t.classList.toggle("on",!!l[g]); t.innerHTML=`${l[g]?"♥":"♡"} ${fmt(mvLikes(g))}`; } else lsRerender(); break; }
    case "muVoteGo": { if(t.disabled) break; if(String(t.dataset.v).startsWith("demo_")){ const sid=t.dataset.v, sh=t.dataset.s, k=myVoteKey(sh); ui.dmMine=ui.dmMine||{}; if(ui.dmMine[k]) break; ui.dmMine[k]=sid; ui.dmV=ui.dmV||{}; ui.dmV[sid]=(ui.dmV[sid]||0)+1; ui.dmV2=ui.dmV2||{}; ui.dmV2[sh]={...(ui.dmV2[sh]||{}),[sid]:((ui.dmV2[sh]||{})[sid]||0)+1};   /* 示範：只記在這次打開 */
        const r0=t.getBoundingClientRect(); confetti(r0.left+r0.width/2,r0.top+r0.height/2); openVote(sid); { const y=window.scrollY; render(); window.scrollTo(0,y); } const so=songOf(sid); toast(`已在 ${SHOWS.find(x=>x.id===sh).name} 投給${songName(so)}`); break; }
      if(meBlocked()) break; const sid=t.dataset.v, sh=t.dataset.s, wk=curWeek(), v=S.get(K.msVotes,{}), m=S.get(K.msMine,{});
      if(m[myVoteKey(sh)]) break; if(showEnded(sh,wk)){ toast("這個節目這週已經結束了"); break; } addShowVote(sid,sh); m[myVoteKey(sh)]=sid; S.set(K.msMine,m);
      const r0=t.getBoundingClientRect(); confetti(r0.left+r0.width/2,r0.top+r0.height/2); openVote(sid); { const y=window.scrollY; render(); window.scrollTo(0,y); } { const so=songOf(sid), mc=so&&mcWeek(so)===curWeek()&&showSeat(sid,sh)<3?giveMcCard(so.gid,sh):null; toast(`已在 ${SHOWS.find(x=>x.id===sh).name} 投給${songName(so)}`); if(mc) setTimeout(()=>muCardPop(mc,sh,so),420); } break; }
    case "openSigned": layer.innerHTML=""; navTo("#/fan/core?p=signed"); window.scrollTo(0,0); break;
    default: return CLICK_NO;
  } }
