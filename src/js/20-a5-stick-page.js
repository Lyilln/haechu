/* ---------- 官方應援棒：上傳設計圖 → 做成 3D（1/2 她：上傳、變 3D 的地方要 UI、UX 優化） ----------
   還沒放：看範例圖就懂怎麼排；整張上傳或一個角度一個角度上傳都可以
   草稿：角度 → 外觀兩頁，3D 一直在上面；已經上架的可以直接「調整」，不用重新上傳
   ui.lsDraft={ds,src,samp,edit}；草稿都用第三代拆零件（ds.v3），舊的沒按就不動 */
const LSX_V=[["front","正面"],["side","側面"],["back","背面"],["top","頂面"]];
const lsGidNow=()=>ui.lsGid&&groupOf(ui.lsGid)?ui.lsGid:GROUPS[0].id;
function lsAdminHtml(){ const gid=lsGidNow(), g=groupOf(gid), cur=getSticks()[gid], dr=ui.lsDraft, ds=dr&&dr.ds;
  const dn=ui.lsAiDone&&ui.lsAiDone.gid===gid&&!ds?`<button class="lsx-ai" data-a="lsAiSee"><span><b>AI 做好了</b><small>看看要不要換成這支</small></span><em>看</em></button>`:"";
  return `<section class="card studio ls-admin lsx${ds&&(ui.lsTab||dr.samp)?" fx":""}" id="lsAdmin">${lsArt()?"":`<h3 class="lsx-t">官方應援棒</h3><div class="chips lsx-gs">${GROUPS.map(x=>`<button class="chip ${x.id===gid?"on":""}" data-a="lsGroup" data-v="${x.id}">${esc(x.name)}${getSticks()[x.id]?" ✓":""}</button>`).join("")}</div>`}
    <div class="ls-stage"><span class="ls-tag ${ds?"draft":""}">${ds?dr.samp?"範例":"預覽，還沒發布":cur?"使用中":"預設款"}</span><div class="ls-box" data-ls="${ds?"draft":gid}" data-o="ctl,big"></div></div>
    ${ds?lsAiHtml(dr)+lsDraftHtml(dr,ds,g):dn+(cur?lsHasHtml(gid,cur):lsNoneHtml(gid))}</section>`; }
const lsGlbRow=()=>`<div class="lsx-ln"><span><b>想要最像真的</b><small>用免費 AI 做 3D 模型檔，再放進來</small></span><button data-a="lsGlbHelp"><em>教我做</em></button><label><em class="on">選檔</em><input type="file" class="lsx-glb" hidden></label></div>`;
function lsNoneHtml(gid){ const db=lsFromDb(gid);
  return `<h3 class="lsx-h">一張圖，變成 3D 應援棒</h3><ol class="lsx-st"><li><i>1</i>放設計圖</li><li><i>2</i>轉轉看像不像</li><li><i>3</i>發布到 SHOP</li></ol>
    ${db?`<div class="lsx-db"><img src="${esc(db)}" alt="出道申請的設計圖"><div><b>出道申請時放的圖</b><button class="btn btn-main btn-sm" data-a="lsUseDb" data-v="${gid}">用這張做</button></div></div>`:""}
    <label class="lsx-slot">${stkEg()}<strong>${db?"換別張設計圖":"上傳設計圖"}</strong><input type="file" class="lsx-f" data-k="sheet" accept="image/*" hidden></label>
    <p class="lsx-p">照上面這樣排在同一張圖。用白底，手燈如果是白的，改用有顏色的底。</p>
    ${lsGlbRow()}
    <label class="lsx-ln"><span><b>只有一個角度的圖</b><small>先放正面，側面、背面等一下再補</small></span><em>放正面</em><input type="file" class="lsx-f" data-k="front" accept="image/*" hidden></label>
    ${stkMore()}
    <p class="lsx-sm">還沒有圖？先玩範例${[["round","圓球"],["heart","愛心"],["star","星星"]].map(([k,l])=>`<button data-a="lsSample" data-v="${k}">${l}</button>`).join("")}</p>`; }
function lsHasHtml(gid,cur){ return `<p class="lsx-p">粉絲在 SHOP 和演唱會看到的就是這支。</p><div class="lsx-ls"><button class="lsx-ln" data-a="lsEdit"><span><b>調整外觀</b><small>哪裡不像就改哪裡，不用重新上傳</small></span><em>調整</em></button>
    <label class="lsx-ln"><span><b>換一張設計圖</b><small>發布之前，粉絲看到的還是現在這支</small></span><em>選圖</em><input type="file" class="lsx-f" data-k="sheet" accept="image/*" hidden></label>
    ${lsGlbRow()}
    <label class="lsx-ln">${cur.photo?`<img src="${cur.photo}" alt="">`:""}<span><b>商品照</b><small>${cur.photo?"SHOP 用這張":"選填。沒放的話，SHOP 用設計圖"}</small></span><em>${cur.photo?"換":"放圖"}</em><input type="file" id="lsPhoto" accept="image/*" hidden></label></div>
    <button class="lsx-rm" data-a="lsRemove">恢復預設款</button>`; }
function lsDraftHtml(dr,ds,g){ const sm=dr.samp&&!ds.v2, tab=sm?1:ui.lsTab||0, c=GRADS[g.g%GRADS.length], sw=[...new Set([...(ds.glows||[]),ds.detGlow,c[0],c[1],"#F472B6","#60A5FA","#34D399","#FBBF24","#FFFFFF"].filter(Boolean).map(h=>h.toUpperCase()))].slice(0,11), gl=(ds.glow||"").toUpperCase(), n=LSX_V.filter(([k])=>k==="front"||ds[k]).length;
  const T=`<nav class="tmk-tabs lsx-tabs">${["看角度","調外觀"].map((l,i)=>`<button class="${tab===i?"on":""}" data-a="lsTab" data-v="${i}"><i>${i+1}</i>${l}</button>`).join("")}</nav>`;
  const A=`<h3 class="lsx-h">這幾個角度對嗎？</h3><div class="lsx-vs">${LSX_V.map(([k,l])=>{ const u=k==="front"?ds.front||ds.cut:ds[k]; return `<label class="${u?"has":""}"><span>${u?`<img src="${u}" alt="">`:"＋"}</span><b>${l}</b><input type="file" class="lsx-f" data-k="${k}" accept="image/*" hidden></label>`; }).join("")}</div>
    <p class="lsx-p">${n===1?"現在只有正面，厚度是猜的。有側面圖就點「側面」補上。":"切到旁邊的手燈、少一塊，就點那一格換圖。"}</p>${dr.fr?`<button class="lsx-rf" data-a="lsReFr">框得不準？重新框</button>`:""}${ds.v2&&!ds.v3?`<button class="lsx-rf" data-a="lsV3">用新版 3D 重做<small>圓球更圓、材質更準，舊的材質設定會重來</small></button>`:""}`;
  const row=(l,h)=>`<div class="lsx-rw"><b>${l}</b>${h}</div>`, seg=(f,L)=>`<div class="lsx-ms">${L.map(([k,l])=>`<button class="${String(ds[f]||"")===k?"on":""}" data-a="lsOpt" data-f="${f}" data-v="${k}">${l}</button>`).join("")}</div>`;
  const light=row("顏色",`<div class="lsx-sw">${sw.map(h=>`<button class="${gl===h?"on":""}" style="background:${h}" data-a="lsGlow" data-v="${h}" aria-label="燈光色 ${h}"></button>`).join("")}<label class="${sw.includes(gl)?"":"on"}" aria-label="自己選顏色"><input type="color" id="lsGlowC" value="${(ds.glow||"#8843FB").toLowerCase()}"></label></div>`)+(sm?"":`<label class="lsx-rw"><b>亮到哪裡</b><input type="range" id="lsSplit" min="10" max="85" value="${Math.round(ds.split*100)}" aria-label="從上面算起，亮到哪裡"><output id="lsSplitV" hidden></output></label><p class="lsx-p">拉到燈頭和握把的交界。</p>`);
  const shape=ds.v3?`<div class="lsx-sh">${[["","自動","系統判斷",`<path d="M24 9l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="currentColor"/>`],["round","圓的","球、燈籠、鈴鐺",`<circle cx="24" cy="21" r="13" fill="currentColor" opacity=".3"/><ellipse cx="24" cy="21" rx="13" ry="4.500" fill="none" stroke="currentColor" stroke-width="2"/>`],["flat","照輪廓","星星、皇冠、方塊",`<path d="M24 7l4.300 9 9.700 1.300-7.100 6.800 1.800 9.700L24 29l-8.700 4.800 1.800-9.700-7.100-6.800 9.700-1.300z" fill="currentColor" opacity=".3" stroke="currentColor" stroke-width="2"/>`]].map(([k,l,d,g])=>`<button class="${(ds.hs||"")===k?"on":""}" data-a="lsOpt" data-f="hs" data-v="${k}"><svg viewBox="0 0 48 42" aria-hidden="true">${g}</svg><b>${l}</b><small>${d}</small></button>`).join("")}</div>${ds.hol?row("中間白的",seg("hole",[["","本來就白"],["1","是空的洞"]])):""}${ds.side?"":`<p class="lsx-p">太扁或太厚？回「看角度」補側面圖。</p>`}`:!ds.v2&&!ds.side&&!sm?row("造型",`<div class="lsx-ms"><button class="${ds.mode==="lathe"?"on":""}" data-a="lsMode" data-v="lathe">圓的</button><button class="${ds.mode==="plate"?"on":""}" data-a="lsMode" data-v="plate">扁的</button></div>`):"";
  const mats=ds.v2?`<p class="lsx-p">點一個，上面那一塊會閃一下</p><div id="lsParts">${lsPartsUI(ds)}</div>`:"", sec=ui.lsSec==null?"light":ui.lsSec;
  const B=sm?light:`<h3 class="lsx-h">哪裡不像，就點哪裡調</h3>${[["light","燈光","顏色、亮到哪裡",light],["shape","形狀","該圓的變扁、該有洞沒有洞",shape],["mat","材質和零件","透明、金屬，或把多的藏起來",mats]].filter(x=>x[3]).map(([k,l,d,h])=>`<div class="lsx-ac ${sec===k?"o":""}"><button data-a="lsSec" data-v="${k}" aria-expanded="${sec===k}"><span><b>${l}</b><small>${d}</small></span><i></i></button>${sec===k?`<div class="lsx-ab">${h}</div>`:""}</div>`).join("")}<button class="lsx-rf" data-a="lsTab" data-v="0">少一塊、切到別的東西？回去看角度</button>`;
  if(ds.glb){ const A2=`<h3 class="lsx-h">站得直、面向前面嗎？</h3><div class="lsx-sh rot">${[["0","往前倒","躺著或趴著"],["2","往旁邊倒","歪一邊、橫的"],["1","轉個面","背面朝前"]].map(([k,l,s])=>`<button data-a="lsRot" data-v="${k}"><b>${l}</b><small>${s}</small></button>`).join("")}</div><p class="lsx-p">按一下轉 90 度，已經正的就直接下一步。</p>`, B2=`<h3 class="lsx-h">調燈光</h3>${light}`;
    return `${T.replace("看角度","擺正").replace("調外觀","調燈光")}${tab?B2:A2}<div class="lsx-ft"><button class="btn btn-soft" data-a="lsCancel">取消</button>${tab?`<button class="btn btn-main" data-a="lsPublish">${getSticks()[lsGidNow()]?"更新":"發布"}</button>`:`<button class="btn btn-main" data-a="lsTab" data-v="1">下一步</button>`}</div>`; }
  return `${sm?"":T}${tab?B:A}<div class="lsx-ft"><button class="btn btn-soft" data-a="lsCancel">${dr.samp?"關掉範例":"取消"}</button>${dr.samp?"":tab?`<button class="btn btn-main" data-a="lsPublish">${getSticks()[lsGidNow()]?"更新":"發布"}</button>`:`<button class="btn btn-main" data-a="lsTab" data-v="1">下一步</button>`}</div>`; }
/* 燈頭裡有沒有「跟底色一樣」的一大塊（可能是洞，也可能是白色）→ 有才問 */
function lsHasHole(c,sp){ try{ const q=c.getContext("2d").getImageData(0,0,c.width,Math.max(1,Math.round(c.height*sp))).data; let h=0,n=0; for(let i=3;i<q.length;i+=4){ if(q[i]>128) n++; if(q[i]===254) h++; } return h>n*.05?1:0; }catch(e){ return 0; } }
/* 一個角度一個角度放：圖裡只有一支就直接用，有很多支才開框選 */
function lsPutView(k,c){ let d=ui.lsDraft; if(k==="front"){ const o=d&&!d.samp?d.ds:null; if(!lsLoad(c)) return; d=ui.lsDraft; const n=d.ds; n.v2=1; n.v3=1; n.front=n.turned||n.flipped?n.cut:lsViewURL(c); n.split=lsSplitGuess(c)||n.split; n.hol=lsHasHole(c,n.split); if(o) ["side","back","top","embImg","topImg","glows","photo","glow"].forEach(x=>{ if(o[x]!=null) n[x]=o[x]; }); ui.lsTab=0; ui.lsPk=""; }
  else { if(!d) return; d.ds[k]=lsViewURL(c); d.ds.v2=1; if(!d.ds.front) d.ds.front=d.ds.cut; d.ds._k=null; }
  lsRerender(); toast("放好了，轉轉看"); }
function lsPick(k,file){ const r=new FileReader(); r.onerror=()=>toast("這張圖讀不出來"); r.onload=()=>{ const im=new Image(); im.onerror=()=>toast("這張圖打不開，換一張試試"); im.onload=()=>{ if(k==="sheet"){ if(ui.lsDraft&&ui.lsDraft.samp) ui.lsDraft=null; lsFrameOpen(im); return; }
      let V=[]; try{ V=lsSplitSheet(im); }catch(e){} if(V.length===1&&V[0].height>V[0].width*(k==="top"?0:.9)){ lsPutView(k,V[0]); return; } lsFrameOpen(im,k); }; im.src=r.result; }; r.readAsDataURL(file); }
document.addEventListener("change",e=>{ const t=e.target; if(t.classList&&t.classList.contains("lsx-f")){ const f=t.files&&t.files[0]; t.value=""; if(f) lsPick(t.dataset.k,f); } });
document.addEventListener("input",e=>{ if(e.target.id!=="lsGlowC"||!ui.lsDraft) return; ui.lsDraft.ds.glow=e.target.value; document.querySelectorAll('[data-a="lsGlow"]').forEach(b=>b.classList.remove("on")); e.target.parentNode.classList.add("on"); const el=document.querySelector('.ls-box[data-ls="draft"]'); if(el&&el._ls) el._ls.set("glow",e.target.value); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  const F={lsSec:()=>{ ui.lsSec=ui.lsSec===t.dataset.v||ui.lsSec==null&&t.dataset.v==="light"?"":t.dataset.v; ui.lsPk=""; lsRerender(); },
    lsOpt:()=>{ const d=ui.lsDraft; if(!d) return; d.ds[t.dataset.f]=t.dataset.f==="hole"?(t.dataset.v?1:0):t.dataset.v; d.ds.pm=null; d.ds._k=null; ui.lsPk=""; lsRerender(); },
    lsTab:()=>{ ui.lsTab=+t.dataset.v; lsRerender(); },
    lsEdit:()=>{ const c=getSticks()[lsGidNow()]; if(!c) return; const ds=JSON.parse(JSON.stringify(c)); ds._k=null; ui.lsDraft={src:null,thr:40,ds,edit:1}; ui.lsTab=c.v2||c.glb?1:0; ui.lsPk=""; lsRerender(); },
    lsV3:()=>{ const d=ui.lsDraft; if(!d) return; lsImg(d.ds.front||d.ds.cut).then(im=>{ if(!im||ui.lsDraft!==d) return; d.ds.v3=1; d.ds.pm=null; d.ds._k=null; try{ d.ds.split=lsSplitGuess(toCanvas(im))||d.ds.split; d.ds.hol=lsHasHole(toCanvas(im),d.ds.split); }catch(x){} lsRerender(); toast("重做好了，按「更新」才會換"); }); },
    lsReFr:()=>{ const d=ui.lsDraft; if(d&&d.fr){ ui.lsFr=d.fr; d.fr.pv=null; d.fr.jump=1; lsFrameDraw(); } }}[a]; if(!F) return; e.stopImmediatePropagation(); e.preventDefault(); F(); },true);
function lsPubGo(d,gid,g){ d.busy=1; const nw={...d.ds,updatedAt:Date.now()}; lsSave(gid,old=>old&&old.photo&&!nw.photo?{...nw,photo:old.photo}:nw).then(ok=>{ d.busy=0; if(!ok){ lsRerender(); return; } ui.lsDraft=null;
        if(followed().includes(gid)){ const list=S.get(K.notifs,[]); list.unshift({id:"n"+Date.now(),kind:"core",direct:true,group:gid,text:`${g.name} 的 3D 官方應援棒上線了！到 FEST 舉起來看看 ✨`,ts:Date.now()}); S.set(K.notifs,list.slice(0,100)); S.set(K.unread,"1"); }
        lsRerender(); toast(`已發布 ${g.name} 的 3D 應援棒`); }); }
