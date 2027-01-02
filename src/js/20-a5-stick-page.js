/* ---------- 官方應援棒：上傳設計圖 → 做成 3D（1/2 她：上傳、變 3D 的地方要 UI、UX 優化） ----------
   還沒放：看範例圖就懂怎麼排；整張上傳或一個角度一個角度上傳都可以
   草稿：角度 → 外觀兩頁，3D 一直在上面；已經上架的可以直接「調整」，不用重新上傳
   ui.lsDraft={ds,src,samp,edit}；草稿都用第三代拆零件（ds.v3），舊的沒按就不動 */
const LSX_V=[["front","正面"],["side","側面"],["back","背面"],["top","頂面"]];
const lsGidNow=()=>ui.lsGid&&groupOf(ui.lsGid)?ui.lsGid:GROUPS[0].id;
function lsAdminHtml(){ const gid=lsGidNow(), g=groupOf(gid), cur=getSticks()[gid], dr=ui.lsDraft, ds=dr&&dr.ds;
  return `<section class="card studio ls-admin lsx${ds&&(ui.lsTab||dr.samp)?" fx":""}" id="lsAdmin">${lsArt()?"":`<h3 class="lsx-t">官方應援棒</h3><div class="chips lsx-gs">${GROUPS.map(x=>`<button class="chip ${x.id===gid?"on":""}" data-a="lsGroup" data-v="${x.id}">${esc(x.name)}${getSticks()[x.id]?" ✓":""}</button>`).join("")}</div>`}
    <div class="ls-stage"><span class="ls-tag ${ds?"draft":""}">${ds?dr.samp?"範例":"預覽，還沒發布":cur?"使用中":"預設款"}</span><div class="ls-box" data-ls="${ds?"draft":gid}" data-o="ctl,big"></div></div>
    ${ds?lsDraftHtml(dr,ds,g):cur?lsHasHtml(gid,cur):lsNoneHtml(gid)}</section>`; }
function lsNoneHtml(gid){ const db=lsFromDb(gid);
  return `${db?`<div class="lsx-db"><img src="${esc(db)}" alt="出道申請的設計圖"><div><b>出道申請時放的圖</b><button class="btn btn-main btn-sm" data-a="lsUseDb" data-v="${gid}">用這張做</button></div></div>`:""}
    <label class="lsx-slot">${stkEg()}<strong>${db?"換別張設計圖":"上傳設計圖"}</strong><input type="file" class="lsx-f" data-k="sheet" accept="image/*" hidden></label>
    <p class="lsx-p">三個角度排在同一張圖，白底。會自動去背、做成 3D。</p>
    <label class="lsx-ln"><span><b>只有一個角度的圖</b><small>先放正面，側面、背面等一下再補</small></span><em>放正面</em><input type="file" class="lsx-f" data-k="front" accept="image/*" hidden></label>
    ${stkMore()}
    <p class="lsx-sm">還沒有圖？先玩範例${[["round","圓球"],["heart","愛心"],["star","星星"]].map(([k,l])=>`<button data-a="lsSample" data-v="${k}">${l}</button>`).join("")}</p>`; }
function lsHasHtml(gid,cur){ return `<div class="lsx-ls"><button class="lsx-ln" data-a="lsEdit"><span><b>調整外觀</b><small>燈光色、材質、補角度，不用重新上傳</small></span><em>調整</em></button>
    <label class="lsx-ln"><span><b>換一張設計圖</b><small>發布之前，粉絲看到的還是現在這支</small></span><em>選圖</em><input type="file" class="lsx-f" data-k="sheet" accept="image/*" hidden></label>
    <label class="lsx-ln">${cur.photo?`<img src="${cur.photo}" alt="">`:""}<span><b>商品照</b><small>${cur.photo?"SHOP 用這張":"選填。沒放的話，SHOP 用設計圖"}</small></span><em>${cur.photo?"換":"放圖"}</em><input type="file" id="lsPhoto" accept="image/*" hidden></label></div>
    <button class="lsx-rm" data-a="lsRemove">恢復預設款</button>`; }
function lsDraftHtml(dr,ds,g){ const sm=dr.samp&&!ds.v2, tab=sm?1:ui.lsTab||0, c=GRADS[g.g%GRADS.length], sw=[...new Set([...(ds.glows||[]),ds.detGlow,c[0],c[1],"#F472B6","#60A5FA","#34D399","#FBBF24","#FFFFFF"].filter(Boolean).map(h=>h.toUpperCase()))].slice(0,11), gl=(ds.glow||"").toUpperCase(), n=LSX_V.filter(([k])=>k==="front"||ds[k]).length;
  const T=`<nav class="tmk-tabs lsx-tabs">${["角度","外觀"].map((l,i)=>`<button class="${tab===i?"on":""}" data-a="lsTab" data-v="${i}"><i>${i+1}</i>${l}</button>`).join("")}</nav>`;
  const A=`<div class="lsx-vs">${LSX_V.map(([k,l])=>{ const u=k==="front"?ds.front||ds.cut:ds[k]; return `<label class="${u?"has":""}"><span>${u?`<img src="${u}" alt="">`:"＋"}</span><b>${l}</b><input type="file" class="lsx-f" data-k="${k}" accept="image/*" hidden></label>`; }).join("")}</div>
    <p class="lsx-p">${n===1?"只有正面也能做，補上側面厚度才會對。":"點一格可以換那個角度的圖。"}</p>${dr.fr?`<button class="lsx-rf" data-a="lsReFr">框得不準？重新框</button>`:""}${ds.v2&&!ds.v3?`<button class="lsx-rf" data-a="lsV3">用新版 3D 重做<small>圓球更圓、材質更準，舊的材質設定會重來</small></button>`:""}`;
  const B=`<div class="lsx-rw"><b>燈光色</b><div class="lsx-sw">${sw.map(h=>`<button class="${gl===h?"on":""}" style="background:${h}" data-a="lsGlow" data-v="${h}" aria-label="燈光色 ${h}"></button>`).join("")}<label class="${sw.includes(gl)?"":"on"}" aria-label="自己選顏色"><input type="color" id="lsGlowC" value="${(ds.glow||"#8843FB").toLowerCase()}"></label></div></div>
    ${sm?"":`<label class="lsx-rw"><b>發光到哪裡</b><input type="range" id="lsSplit" min="10" max="85" value="${Math.round(ds.split*100)}"><output id="lsSplitV" hidden></output></label>`}
    ${!ds.v2&&!ds.side&&!sm?`<div class="lsx-rw"><b>造型</b><div class="lsx-ms"><button class="${ds.mode==="lathe"?"on":""}" data-a="lsMode" data-v="lathe">圓的</button><button class="${ds.mode==="plate"?"on":""}" data-a="lsMode" data-v="plate">扁的</button></div></div>`:""}
    ${ds.v2?`<h4>零件材質</h4><p class="lsx-p">點一個，上面那一塊會閃一下</p><div id="lsParts">${lsPartsUI(ds)}</div>`:""}`;
  return `${sm?"":T}${tab?B:A}<div class="lsx-ft"><button class="btn btn-soft" data-a="lsCancel">${dr.samp?"關掉範例":"取消"}</button>${dr.samp?"":tab?`<button class="btn btn-main" data-a="lsPublish">${getSticks()[lsGidNow()]?"更新":"發布"}</button>`:`<button class="btn btn-main" data-a="lsTab" data-v="1">下一步</button>`}</div>`; }
/* 一個角度一個角度放：圖裡只有一支就直接用，有很多支才開框選 */
function lsPutView(k,c){ let d=ui.lsDraft; if(k==="front"){ const o=d&&!d.samp?d.ds:null; if(!lsLoad(c)) return; d=ui.lsDraft; const n=d.ds; n.v2=1; n.v3=1; n.front=n.turned||n.flipped?n.cut:lsViewURL(c); n.split=lsSplitGuess(c)||n.split; if(o) ["side","back","top","embImg","topImg","glows","photo","glow"].forEach(x=>{ if(o[x]!=null) n[x]=o[x]; }); ui.lsTab=0; ui.lsPk=""; }
  else { if(!d) return; d.ds[k]=lsViewURL(c); d.ds.v2=1; if(!d.ds.front) d.ds.front=d.ds.cut; d.ds._k=null; }
  lsRerender(); toast("放好了，轉轉看"); }
function lsPick(k,file){ const r=new FileReader(); r.onerror=()=>toast("這張圖讀不出來"); r.onload=()=>{ const im=new Image(); im.onerror=()=>toast("這張圖打不開，換一張試試"); im.onload=()=>{ if(k==="sheet"){ if(ui.lsDraft&&ui.lsDraft.samp) ui.lsDraft=null; lsFrameOpen(im); return; }
      let V=[]; try{ V=lsSplitSheet(im); }catch(e){} if(V.length===1&&V[0].height>V[0].width*(k==="top"?0:.9)){ lsPutView(k,V[0]); return; } lsFrameOpen(im,k); }; im.src=r.result; }; r.readAsDataURL(file); }
document.addEventListener("change",e=>{ const t=e.target; if(t.classList&&t.classList.contains("lsx-f")){ const f=t.files&&t.files[0]; t.value=""; if(f) lsPick(t.dataset.k,f); } });
document.addEventListener("input",e=>{ if(e.target.id!=="lsGlowC"||!ui.lsDraft) return; ui.lsDraft.ds.glow=e.target.value; document.querySelectorAll('[data-a="lsGlow"]').forEach(b=>b.classList.remove("on")); e.target.parentNode.classList.add("on"); const el=document.querySelector('.ls-box[data-ls="draft"]'); if(el&&el._ls) el._ls.set("glow",e.target.value); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  const F={lsTab:()=>{ ui.lsTab=+t.dataset.v; lsRerender(); },
    lsEdit:()=>{ const c=getSticks()[lsGidNow()]; if(!c) return; const ds=JSON.parse(JSON.stringify(c)); ds._k=null; ui.lsDraft={src:null,thr:40,ds,edit:1}; ui.lsTab=c.v2?1:0; ui.lsPk=""; lsRerender(); },
    lsV3:()=>{ const d=ui.lsDraft; if(!d) return; lsImg(d.ds.front||d.ds.cut).then(im=>{ if(!im||ui.lsDraft!==d) return; d.ds.v3=1; d.ds.pm=null; d.ds._k=null; try{ d.ds.split=lsSplitGuess(toCanvas(im))||d.ds.split; }catch(x){} lsRerender(); toast("重做好了，按「更新」才會換"); }); },
    lsReFr:()=>{ const d=ui.lsDraft; if(d&&d.fr){ ui.lsFr=d.fr; d.fr.pv=null; d.fr.jump=1; lsFrameDraw(); } }}[a]; if(!F) return; e.stopImmediatePropagation(); e.preventDefault(); F(); },true);
