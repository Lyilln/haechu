/* ---------- 做主題：四步畫面（1/2 她：申請主題 UI、UX 更新；安娜問「主角插圖要怎麼去背」） ----------
   圖片 → 圖示 → 顏色 → 資料；每一步只放那一步的東西，預覽固定在上面
   圖有底色就直接開去背畫面（自動去背＋點掉、擦掉、補回、貼上），不用另外找 App */
const TMK_ST=["圖片","圖示","顏色","資料"];
const TMK_IM=[["art","主角插圖","站在聊天室右下角",1],["cover","封面","商店和我的主題看到的那張，直的 3:4",1],["pattern","背景圖案","鋪滿整個背景，會一直重複"],["strip","花邊","輸入列上面那一條，左右會重複"],["deco","對話框裝飾（上）","每個對話框上面的角"],["deco2","對話框裝飾（下）","每個對話框下面的角"]];
const TMK_IC=[["home","LOVE"],["whisper","TIE"],["core","FEST"],["sns","SNS"],["shop","SHOP"],["me","ME"],["live","MEET"],["foc","FOC"],...TH_TABS_ADM];
const tmkGet=(d,f)=>f.startsWith("icons.")?(d.icons||{})[f.slice(6)]:d[f];
const tmkNm=f=>{ const x=TMK_IM.find(y=>y[0]===f); if(x) return x[1]; const k=f.slice(6), on=k.endsWith("_on"), t=TMK_IC.find(y=>y[0]===k.replace("_on","")); return `${t?t[1]:""} 圖示${on?"（選中）":""}`; };
const tmkBg=(d,f)=>{ const m=(d.meta||{})[f]; return f!=="cover"&&m&&!m.alpha; };
const tmkRe=top=>{ const y=window.scrollY; render(); window.scrollTo(0,top?0:y); };
function tmkStep(n){ ui.thStep=Math.max(0,Math.min(3,n)); tmkRe(1); }
function tmkView(id){ const s=session(), adm=s.role==="admin", d=thDraft(id), me=s.member&&MEMBERS[s.member], ev=thEdVar(d), W=thCheck(d), miss=W.filter(w=>w.hard); let st=ui.thStep||0;
  tmkLoad(id); tmkKeep();
  if(ui.tmkJump){ const J=ui.tmkJump; ui.tmkJump=null; st=ui.thStep=J.s; if(J.f) setTimeout(()=>{ if(ui.thDraft===d&&route().sub==="thedit") tmkSlot(J.f); },480); }
  const tab=i=>{ const w=W.filter(x=>x.s===i), ok=i===0?!miss.length&&!w.length:i===1?Object.keys(d.icons||{}).some(k=>d.icons[k])&&!w.length:i===2?!thIsDefault(d)&&!w.length:!!d.name.trim(); return `<button class="${i===st?"on":""}" data-a="tmkStep" data-v="${i}" aria-current="${i===st?"step":"false"}"><i>${ok?"✓":i+1}</i>${TMK_ST[i]}</button>`; };
  const seg=d.modes==="both"?`<div class="seg2 th-seg sm" style="--i:${ev==="dark"?1:0}"><i class="seg2-ind"></i><button class="${ev==="dark"?"":"on"}" data-a="thEdV" data-v="light">淺色</button><button class="${ev==="dark"?"on":""}" data-a="thEdV" data-v="dark">深色</button></div>`:"";
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">${adm?(id?"編輯主題":"新增主題"):"申請主題"}</div><button class="tmk-hp" data-a="thGuide">說明</button></div></header><main class="page th-ed tmk">
    ${ui.tmkRest&&!id?`<div class="tmk-rest"><span>接著上次做到一半的</span><button data-a="tmkNew">重新開始</button></div>`:""}
    <section class="tmk-stage"><div class="th-ed-pv">${thEdPv(d)}</div>${seg}</section>
    <nav class="tmk-tabs" aria-label="步驟">${TMK_ST.map((_,i)=>tab(i)).join("")}</nav>
    ${st===0?tmkImgs(d,W):st===1?tmkIcons(d,W):st===2?tmkCols(d,ev):tmkInfo(d,adm,s,me,W)}
    <div class="tmk-ft">${st?`<button class="btn btn-soft" data-a="tmkStep" data-v="${st-1}">上一步</button>`:""}${st<3?`<button class="btn btn-main" data-a="tmkStep" data-v="${st+1}">下一步</button>`:`<button class="btn btn-main" data-a="thSave" data-v="${id||""}">${adm?"儲存並上架":"送出申請"}</button>`}</div>
  </main>`; }
/* ① 圖片 */
function tmkImgs(d,W){ const row=([f,n,tip,req])=>{ const c=tmkGet(d,f), w=W.find(x=>x.f===f&&!x.hard), t=w?`<small class="w">${w.bg?"還有底色，按「修改」去背":w.t}</small>`:`<small>${tip}</small>`;
    return c?`<div class="tmk-r"><button class="tmk-im dk-keep k-${f}" data-a="tmkSl" data-f="${f}" aria-label="修改${n}"><img src="${c}" alt=""></button><div><b>${n}</b>${t}</div><button class="tmk-b" data-a="tmkSl" data-f="${f}">修改</button></div>`
      :`<label class="tmk-r"><span class="tmk-im dk-keep k-${f} no"></span><div><b>${n}${req?"<em>必要</em>":""}</b>${t}</div><span class="tmk-b on">放圖</span><input type="file" accept="image/*" class="tmk-up" data-f="${f}" hidden></label>${f==="cover"&&thArtOf(d)?`<button class="tmk-auto" data-a="tmkCover">沒有封面？用主角自動做一張</button>`:""}`; };
  return `<section class="tmk-sec"><p class="tmk-p">不用先去背，放原圖就好，這裡可以去</p>${TMK_IM.slice(0,2).map(row).join("")}<h3>想做得更完整</h3>${TMK_IM.slice(2).map(row).join("")}
    <h3>主角大小</h3><div class="chips wrap">${[["","大"],["m","中"],["s","小"],["0","不放主角"]].map(([k,l])=>`<button class="chip ${thArtZ(d)===k?"on":""}" data-a="tmkOpt" data-f="artS" data-v="${k}">${l}</button>`).join("")}</div>
    <h3>對話框的邊</h3><div class="chips wrap">${[["","圓滑"],["1","像素邊"]].map(([k,l])=>`<button class="chip ${!!d.px===!!k?"on":""}" data-a="tmkOpt" data-f="px" data-v="${k}">${l}</button>`).join("")}</div>
    <label class="tmk-r zip"><div><b>一次放一整包</b><small>圖照「說明」裡的檔名命名，會自動放到對的位置</small></div><span class="tmk-b">選檔案</span><input type="file" accept=".zip,application/zip,image/*" multiple class="th-zip" hidden></label>
    ${ui.thImportRep&&ui.thImportRep.skip.length?`<p class="th-rep">這些檔名對不上，沒有放進去：${ui.thImportRep.skip.map(esc).join("、")}</p>`:""}</section>`; }
/* ② 圖示：粉絲端、藝人端共用同一張，以前列兩次（24 格），其實只有 8 個 */
function tmkIcons(d,W){ const cell=(f,sub)=>{ const c=tmkGet(d,f), bad=W.some(x=>x.f===f); return c?`<button class="tmk-ic has${bad?" w":""}" data-a="tmkSl" data-f="${f}" aria-label="修改 ${tmkNm(f)}"><img src="${c}" alt=""></button>`:`<label class="tmk-ic" aria-label="放 ${tmkNm(f)}"><i>＋</i><input type="file" accept="image/*" class="tmk-up" data-f="${f}" hidden></label>`; };
  const row=([k,l])=>`<div class="tmk-ir"><b>${l}</b>${cell("icons."+k)}${cell("icons."+k+"_on")}</div>`, H=`<div class="tmk-ir h"><b></b><span>平常</span><span>選中時</span></div>`, w=W.filter(x=>x.s===1);
  return `<section class="tmk-sec"><p class="tmk-p">可以跳過，沒放的用原本的圖示。「選中時」可以換一個動作，沒放就用平常那張</p>${H}${TMK_IC.slice(0,6).map(row).join("")}<h3>藝人端才有的</h3>${TMK_IC.slice(6,8).map(row).join("")}${thAdmTh(d)?`<h3>管理端導覽列</h3><p class="tmk-p">只有管理員帳號看得到，買這套主題的會員不會有</p>${H}${TMK_IC.slice(8).map(row).join("")}`:""}${w.length?`<div class="tmk-cw">${w.map(x=>`<p>${x.t}</p>`).join("")}</div>`:""}</section>`; }
/* ③ 顏色 */
function tmkCols(d,ev){ const v=d[ev], c=(k,l)=>`<label class="tmk-c"><input type="color" class="th-in" data-f="${ev}.${k}" value="${v[k]}"><span>${l}</span></label>`, N=Object.fromEntries(TH_COLS);
  return `<section class="tmk-sec"><div class="tmk-pal">${thArtOf(d)||d.cover?`<button class="tmk-pk im" data-a="thAutoCol"><img src="${d.cover||thArtOf(d)}" alt=""><span>照我的圖</span></button>`:""}${[["粉紅",338],["珊瑚",12],["橘",28],["黃",46],["綠",145],["湖水",178],["藍",215],["紫",266],["桃紫",300]].map(([n,h])=>`<button class="tmk-pk" data-a="tmkPal" data-v="${h}"><i style="background:${hsl(h,.72,.66)}"></i><span>${n}</span></button>`).join("")}</div>
    ${thCheckHtml(d)}
    <h3>整個 App</h3><div class="tmk-cs">${["ac","bg","ink","sub"].map(k=>c(k,N[k])).join("")}</div>
    <h3>聊天室</h3><div class="tmk-cs">${[["bubA","藝人"],["bubAB","藝人的框"],["bubM","我"],["bubMB","我的框"],["bar","輸入列"]].map(([k,l])=>c(k,l)).join("")}</div>
    ${d.modes==="both"?`<button class="tmk-auto" data-a="thDarkGen">用淺色版產生深色版</button>`:""}</section>`; }
/* ④ 資料＋送出前看一下 */
function tmkInfo(d,adm,s,me,W){ const lab=t=>`<span class="fld-lab">${t}</span>`, groups=adm?GROUPS:GROUPS.filter(g=>me&&g.id===me.group), members=adm?Object.entries(MEMBERS).filter(([,m])=>!m.official):me?[[s.member,me]]:[];
  return `<section class="tmk-sec">${lab("主題名稱")}<label class="field"><input class="th-in" data-f="name" maxlength="20" placeholder="最多 20 個字" value="${esc(d.name)}"></label>
    ${lab("介紹")}<label class="field th-ta"><textarea class="th-in" data-f="desc" maxlength="200" rows="3" placeholder="商店裡會看到">${esc(d.desc||"")}</textarea></label>
    ${lab("這是誰的主題")}<div class="chips wrap">${adm?`<button class="chip ${d.scope==="app"?"on":""}" data-a="thScope" data-v="app">HAECHU官方</button><button class="chip ${d.scope==="group"?"on":""}" data-a="thScope" data-v="group">團</button><button class="chip ${d.scope==="member"?"on":""}" data-a="thScope" data-v="member">藝人</button>`:`${groups.map(g=>`<button class="chip ${d.scope==="group"?"on":""}" data-a="thScope" data-v="group">${esc(g.name)}（全團）</button>`).join("")}<button class="chip ${d.scope==="member"?"on":""}" data-a="thScope" data-v="member">${esc(me?me.name:"藝人")}</button>`}</div>
    ${adm&&d.scope!=="app"?`<div class="chips wrap">${d.scope==="group"?groups.map(g=>`<button class="chip ${d.gid===g.id?"on":""}" data-a="thWho" data-v="${g.id}">${esc(g.name)}</button>`).join(""):members.map(([mid,m])=>`<button class="chip ${d.mid===mid?"on":""}" data-a="thWho" data-v="${mid}">${esc(m.name)}</button>`).join("")}</div>`:""}
    ${lab("價格")}<div class="chips wrap th-pxs">${[0,...PX3].map(n=>`<button type="button" class="chip ${pxFit(d.price)===n?"on":""}" data-a="thPx" data-v="${n}">${n?fmt(n)+" 積分":"免費"}</button>`).join("")}<input class="th-in" data-f="price" type="hidden" value="${pxFit(d.price)}"></div>
    <p class="tmk-n">${d.scope==="group"?"賣出的積分全團平分":d.scope==="member"?"賣出的積分全部給藝人":"官方主題"}</p>
    ${lab("做哪幾版")}<div class="chips wrap">${[["both","淺色＋深色"],["light","只有淺色"],["dark","只有深色"]].map(([k,l])=>`<button class="chip ${d.modes===k?"on":""}" data-a="thModes" data-v="${k}">${l}</button>`).join("")}</div>
    <h3>送出前看一下</h3>${W.length?`<div class="tmk-todo">${W.map(w=>`<button class="${w.hard?"hard":""}" data-a="tmkGo" data-v="${w.s}" data-f="${w.bg?w.f:""}"><span>${w.t}</span><i>${w.hard?"去放":w.bg?"去背":"去看"}</i></button>`).join("")}</div>`:`<p class="tmk-ok">✓ 都準備好了</p>`}</section>`; }

/* 放圖：已經透明的直接放；有底色的先開去背 */
async function tmkPick(f,file){ const d=ui.thDraft; if(!d||!file) return; if(f==="cover"){ await tmkPut(f,file); return; }
  let o; try{ o=await tmkRead(file); }catch(e){ toast("這張圖讀不出來"); return; }
  if(o.al>.02){ await tmkPut(f,file); toast("這張已經去背，放好了"); return; } tmkCut(f,o,file); }
async function tmkPut(f,blob){ const d=ui.thDraft; if(!d) return; try{ await thPut(d,f,blob); if(thIsDefault(d)&&(f==="cover"||f==="art")) await thAutoColor(d,true); layer.innerHTML=""; tmkRe(); }catch(e){ toast("這張圖讀不出來"); } }
function tmkSlot(f){ const d=ui.thDraft, c=d&&tmkGet(d,f); if(!c) return; cseSheet(tmkNm(f),`<div class="tmk-big dk-keep k-${f==="cover"?"cover":"x"}"><img src="${c}" alt=""></div><div class="tmk-bs">${f!=="cover"?`<button class="btn btn-main" data-a="tmkRe" data-f="${f}">去背</button>`:thArtOf(d)?`<button class="btn btn-main" data-a="tmkCover">用主角做</button>`:""}<label class="btn btn-soft">換一張<input type="file" accept="image/*" class="tmk-up" data-f="${f}" hidden></label><button class="btn btn-soft" data-a="tmkOff" data-f="${f}">拿掉</button></div>`); }
document.addEventListener("change",e=>{ const t=e.target; if(!t.classList||!t.classList.contains("tmk-up")) return; const f=t.files&&t.files[0]; t.value=""; if(f) tmkPick(t.dataset.f,f); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a^="tmk"]'); if(!t) return; const a=t.dataset.a, d=ui.thDraft;
  const F={tmkStep:()=>tmkStep(+t.dataset.v),tmkSl:()=>tmkSlot(t.dataset.f),tmkOff:()=>{ thSetF(d,t.dataset.f,""); if(d.meta) delete d.meta[t.dataset.f]; if(t.dataset.f.startsWith("icons.")) delete d.icons[t.dataset.f.slice(6)]; layer.innerHTML=""; tmkRe(); },
    tmkRe:async()=>{ const f=t.dataset.f; try{ const b=await (await fetch(tmkGet(d,f))).blob(); tmkCut(f,await tmkRead(b),b); }catch(x){ toast("這張圖讀不出來，換一張試試"); } },
    tmkW:()=>tmkWarn(t.dataset.v), tmkWGo:()=>{ layer.innerHTML=""; ui.tmkJump={s:+t.dataset.s,f:t.dataset.f}; ui.thDraft=null; ui.thImportRep=null; navTo("#/"+session().role+"/thedit?id="+t.dataset.v); },
    tmkOpt:()=>{ const f=t.dataset.f, x=t.dataset.v; d[f]=f==="px"?(x?1:0):x; tmkRe(); },
    tmkGo:()=>{ tmkStep(+t.dataset.v); if(t.dataset.f) tmkSlot(t.dataset.f); }, tmkCover:()=>tmkCover(), tmkPal:()=>{ const P=thPalette(+t.dataset.v,.72,+t.dataset.v); if(d.modes!=="dark") d.light=P.light; if(d.modes!=="light") d.dark=P.dark; tmkRe(); },
    tmkFix:()=>{ tmkFix(d); tmkRe(); toast("調好了"); }, tmkNew:()=>ask("目前做到一半的會清掉，不能復原。",()=>{ tmkDrop(); ui.thDraft=null; ui.tmkRest=0; ui.thImportRep=null; tmkRe(1); },{title:"重新開始？",ok:"清掉"})}[a]; if(!F) return; e.stopImmediatePropagation(); e.preventDefault(); if(!["tmkStep","tmkW","tmkWGo"].includes(a)&&!d) return; F(); },true);

/* 1/2 主題列表的「N 個提醒」可以點：列出每一項、附那張圖，按「去修」直接到那一格 */
function tmkWarn(id){ const t0=thById(id)||getThemes().find(x=>x.id===id); if(!t0) return; const t=t0.upd?{...t0,...t0.upd}:t0, W=thCheck(t), adm=session().role==="admin", bg=W.filter(w=>w.bg).length, c=w=>w.f?tmkGet(t,w.f):"";
  cseSheet(`${W.length} 個提醒`,`<p class="tmk-wn">${esc(t.name)}${bg?`・其中 ${bg} 張圖還有底色，放上去會看到方框`:""}</p><div class="tmk-wl">${W.map(w=>`<div>${c(w)?`<span class="tmk-im dk-keep k-${w.f==="cover"?"cover":"x"}"><img src="${c(w)}" alt=""></span>`:`<span class="tmk-im no">${w.s===2?`<i style="background:${(t.light||t.dark||{}).ac||"#8843FB"}"></i>`:""}</span>`}<p>${w.t}</p>${adm&&t0.upd?"":`<button data-a="tmkWGo" data-v="${id}" data-s="${w.s||0}" data-f="${c(w)?w.f:""}">${w.bg?"去背":"去修"}</button>`}</div>`).join("")}</div><p class="tmk-wn">${adm?(t0.upd?"這是更新，要改的話請退回讓對方修。":t0.status==="pending"?"提醒不會擋住上架。可以直接幫忙修（儲存後就會上架），或退回讓對方自己修。":"提醒不影響使用，想修再修。"):"不修也可以送出，只是會比較不好看。"}</p>`); }
/* 看不清楚的顏色：往深或往淺一點一點推，推到過關為止 */
function tmkFix(d){ (d.modes==="both"?["light","dark"]:[d.modes]).forEach(k=>{ const v=d[k]; if(!v) return; const go=(key,ok)=>{ const c0=v[key]; for(let i=1;i<=20&&!ok();i++){ const a=mixHex(c0,"#000000",i*.05), b=mixHex(c0,"#ffffff",i*.05); v[key]=a; if(ok()) return; v[key]=b; } };
    if(k==="light"&&lumHex(v.bg)<.72) for(let i=0;i<12&&lumHex(v.bg)<.72;i++) v.bg=mixHex(v.bg,"#ffffff",.2); if(k==="dark"&&lumHex(v.bg)>.3) for(let i=0;i<12&&lumHex(v.bg)>.25;i++) v.bg=mixHex(v.bg,"#000000",.2);
    go("ink",()=>contrast(v.ink,v.bg)>=4.6); go("bar",()=>contrast(v.ink,v.bar)>=3.1); go("sub",()=>contrast(v.sub,v.bg)>=3); go("ac",()=>contrast(v.ac,v.bg)>=2); go("bubA",()=>contrast(thTxtOn(v.bubA,v),v.bubA)>=3.1); go("bubM",()=>contrast(thTxtOn(v.bubM,v),v.bubM)>=3.1); }); }
/* 用主角自動做封面：主題的背景色、圖案、名字、主角、花邊 */
async function tmkCover(){ const d=ui.thDraft, v=thVar(d,d.modes==="dark"), W=600, H=800, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"), ld=u=>new Promise(r=>{ if(!u) return r(null); const i=newImg(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=u; }), [A,P,S2]=await Promise.all([ld(thArtOf(d)),ld(d.pattern),ld(d.strip)]); if(!A){ toast("先放主角插圖"); return; }
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,v.bg); g.addColorStop(1,mixHex(v.bg,v.ac,.28)); x.fillStyle=g; x.fillRect(0,0,W,H); if(P) for(let a=0;a<W;a+=300) for(let b=0;b<H;b+=300) x.drawImage(P,a,b,300,300);
  const nm=d.name.trim(), top=nm?170:60, k=Math.min(520/A.naturalWidth,(H-top-50)/A.naturalHeight), w=A.naturalWidth*k, h=A.naturalHeight*k; x.drawImage(A,(W-w)/2,H-h-(S2?60:30),w,h); if(S2){ const sh=W*S2.naturalHeight/S2.naturalWidth; x.drawImage(S2,0,H-sh,W,sh); }
  if(nm){ let fs=72; do{ x.font=`800 ${fs}px Quicksand,"Noto Sans TC",sans-serif`; fs-=4; }while(x.measureText(nm).width>520&&fs>24); x.fillStyle=v.ink; x.textAlign="center"; x.fillText(nm,W/2,120); }
  const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.9)); await tmkPut("cover",b); toast("封面做好了"); }

/* ---------- 去背 ---------- */
let TMK=null;
async function tmkRead(blob){ const u=URL.createObjectURL(blob); try{ const im=await new Promise((res,rej)=>{ const i=newImg(); i.onload=()=>res(i); i.onerror=rej; i.src=u; }); const k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)), w=Math.max(1,Math.round(im.naturalWidth*k)), h=Math.max(1,Math.round(im.naturalHeight*k)), c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.drawImage(im,0,0,w,h); const D=x.getImageData(0,0,w,h).data; let n=0, m=0; for(let i=3;i<D.length;i+=28){ m++; if(D[i]<250) n++; } return {w,h,d:D,al:n/m}; } finally{ URL.revokeObjectURL(u); } }
/* 四邊的顏色（最多 4 種）當成底色 → 從邊緣往裡面淹過去；holes：中間跟底色一樣的洞也去掉（蕾絲、線條） */
function tmkPal4(o){ const {w,h,d}=o, M={}; let n=0; const add=i=>{ if(d[i+3]<40) return; n++; const k=(d[i]>>5)+","+(d[i+1]>>5)+","+(d[i+2]>>5), b=M[k]||(M[k]=[0,0,0,0]); b[0]++; b[1]+=d[i]; b[2]+=d[i+1]; b[3]+=d[i+2]; }; for(let x=0;x<w;x+=2){ add(x*4); add(((h-1)*w+x)*4); } for(let y=0;y<h;y+=2){ add(y*w*4); add((y*w+w-1)*4); }
  return Object.values(M).sort((a,b)=>b[0]-a[0]).slice(0,4).filter((b,i)=>!i||b[0]>n*.06).map(b=>[b[1]/b[0],b[2]/b[0],b[3]/b[0]]); }
function tmkFlood(o,seeds,pal,T,out){ const {w,h,d}=o, N=w*h, q=new Int32Array(N), v=new Uint8Array(N); let a=0, z=0; const dp=i=>{ let m=1e9; for(const p of pal){ const r=d[i]-p[0], g=d[i+1]-p[1], b=d[i+2]-p[2], e=r*r+g*g+b*b; if(e<m) m=e; } return Math.sqrt(m); }, T2=T*1.9, L=T*.22;
  for(const s of seeds) if(!v[s]&&(d[s*4+3]<40||dp(s*4)<=T)){ v[s]=1; q[z++]=s; }
  while(a<z){ const p=q[a++], x=p%w, i=p*4; for(let s=0;s<4;s++){ const t=s===0?(x?p-1:-1):s===1?(x<w-1?p+1:-1):s===2?p-w:p+w; if(t<0||t>=N||v[t]) continue; const j=t*4; if(d[j+3]>=40){ const e=dp(j); if(e>T){ if(e>T2) continue; const r=d[j]-d[i], g=d[j+1]-d[i+1], b=d[j+2]-d[i+2]; if(Math.sqrt(r*r+g*g+b*b)>L) continue; } } v[t]=1; q[z++]=t; } }
  const near=(p,x,y)=>{ for(let b=-2;b<=2;b++) for(let c=-2;c<=2;c++) if(Math.abs(b)+Math.abs(c)<4&&x+c>=0&&x+c<w&&y+b>=0&&y+b<h&&v[p+b*w+c]) return 1; return 0; };
  for(let y=0,p=0;y<h;y++) for(let x=0;x<w;x++,p++){ if(v[p]){ out(p,0); continue; } if(!near(p,x,y)) continue; const e=dp(p*4); let m=e; for(let b=-3;b<=3;b++) for(let c=-3;c<=3;c++){ const X=x+c, Y=y+b; if(X<0||Y<0||X>=w||Y>=h||v[p+b*w+c]) continue; const q=dp((p+b*w+c)*4); if(q>m) m=q; } const k=m>0?e/m:1; out(p,Math.round(255*(k<.18?0:Math.min(1,k*1.05)))); }   /* 邊緣兩圈：跟旁邊主體的顏色比，混到多少底色就透明多少 */
  return z/N; }
function tmkAuto(){ const o=TMK.o, {w,h,d}=o, N=w*h, A=TMK.auto=new Uint8Array(N).fill(255), S=[]; for(let x=0;x<w;x++) S.push(x,(h-1)*w+x); for(let y=1;y<h-1;y++) S.push(y*w,y*w+w-1); TMK.off=tmkFlood(o,S,TMK.pal,TMK.T,(p,a)=>{ A[p]=a; });
  if(TMK.holes){ const T=TMK.T; for(let p=0;p<N;p++) if(A[p]){ const i=p*4; let m=1e9; for(const q of TMK.pal){ const r=d[i]-q[0], g=d[i+1]-q[1], b=d[i+2]-q[2], e=r*r+g*g+b*b; if(e<m) m=e; } const a=Math.max(0,Math.min(1,(Math.sqrt(m)-T*.55)/(T*.6))); if(a*255<A[p]) A[p]=a*255; } } }
function tmkDraw(x0=0,y0=0,x1=TMK.o.w,y1=TMK.o.h){ const o=TMK.o, {w,d}=o; x0=Math.max(0,x0|0); y0=Math.max(0,y0|0); x1=Math.min(w,Math.ceil(x1)); y1=Math.min(o.h,Math.ceil(y1)); const W=x1-x0, H=y1-y0; if(W<1||H<1) return; const I2=TMK.x.createImageData(W,H), R=I2.data, [pr,pg,pb]=TMK.pal[0]||[255,255,255];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const p=(y+y0)*w+x+x0, i=p*4, j=(y*W+x)*4, a=TMK.fl[p]?TMK.ov[p]:TMK.auto[p], al=a*d[i+3]/255; let r=d[i], g=d[i+1], b=d[i+2]; if(a>20&&a<250){ const k=a/255; r=(r-(1-k)*pr)/k; g=(g-(1-k)*pg)/k; b=(b-(1-k)*pb)/k; } R[j]=r; R[j+1]=g; R[j+2]=b; R[j+3]=al; } TMK.x.putImageData(I2,x0,y0); }   /* 邊緣半透明的點把混到的底色扣掉，才不會有一圈白邊 */
function tmkCut(f,o,file){ const d=ui.thDraft||{}, v=thVar(d,thEdVar(d)==="dark"); TMK={f,o,file,T:36,holes:f==="strip",tool:"tap",sz:26,pal:tmkPal4(o),undo:[],ov:new Uint8Array(o.w*o.h),fl:new Uint8Array(o.w*o.h),v:{s:1,x:0,y:0},P:{},bg:0}; tmkAuto(); if(TMK.off>.93){ TMK.T=16; tmkAuto(); }
  { let n=0, l=0; for(let p=0;p<o.w*o.h;p+=37) if(TMK.auto[p]>120&&o.d[p*4+3]>120){ n++; l+=o.d[p*4]*.3+o.d[p*4+1]*.59+o.d[p*4+2]*.11; } if(n&&l/n>222) TMK.bg=2; }   /* 剩下的幾乎是白的（蕾絲）：直接用深色底，才看得到 */
  setLayer(`<div class="tmk-cut" role="dialog" aria-label="去背"><header><button data-a="tmcX">取消</button><b>${esc(tmkNm(f))}去背</b><button class="ok" data-a="tmcOk">完成</button></header>
    <div class="tmc-a dk-keep" id="tmkA"><div class="tmc-w" id="tmkW"><canvas id="tmkC" width="${o.w}" height="${o.h}"></canvas></div><button class="tmc-bg dk-keep" style="border-color:#fff;background:linear-gradient(135deg,#fff 50%,#1D1A24 0)" data-a="tmcBg" aria-label="換底色看看"></button><i class="tmc-d" id="tmkD"></i></div>
    <div class="tmc-b"><p id="tmkH"></p>
      <div class="tmc-t">${[["tap","點掉"],["del","擦掉"],["add","補回"]].map(([k,l])=>`<button data-a="tmcT" data-v="${k}">${l}</button>`).join("")}<button class="u" data-a="tmcU" aria-label="上一步">↶</button></div>
      <label class="tmc-s"><span id="tmkSl"></span><input type="range" id="tmkR" min="6" max="120"></label>
      <div class="tmc-o"><button data-a="tmcHo" role="switch" id="tmkHo">中間的洞也去掉</button><button data-a="tmcRaw">不去背，直接用</button></div>
      <div class="tmc-ps"><span>去不乾淨？到相簿長按主角選「拷貝」，<br>再回來按貼上</span><button data-a="tmcPs">貼上</button></div></div></div>`,"tmcut");
  const C=document.getElementById("tmkC"); TMK.c=C; TMK.x=C.getContext("2d"); const fit=()=>{ const A=document.getElementById("tmkA"); if(!A||!TMK) return; const k=Math.min((A.clientWidth-28)/o.w,(A.clientHeight-28)/o.h); C.style.width=o.w*k+"px"; C.style.height=o.h*k+"px"; }; fit(); requestAnimationFrame(fit); TMK.cols=["",v.bg,"#1D1A24"]; tmkDraw(); tmkUi(); tmkPtr(); }
function tmkUi(){ if(!TMK) return; const br=TMK.tool!=="tap", q=i=>document.getElementById(i); document.querySelectorAll(".tmc-t [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===TMK.tool)); q("tmkSl").textContent=br?"筆刷大小":"去背強度"; const r=q("tmkR"); r.max=br?90:110; r.value=br?TMK.sz:TMK.T; q("tmkHo").setAttribute("aria-checked",!!TMK.holes);
  q("tmkH").textContent=TMK.tool==="tap"?(TMK.off<.03?"這張底比較花，自動去不掉。點要去掉的地方，或用下面的「貼上」":"已經自動去背。還有剩的，點一下就去掉"):TMK.tool==="del"?"用手指擦掉不要的地方，兩指可以放大":"去過頭了，用手指塗回來，兩指可以放大"; document.querySelector(".tmc-t .u").disabled=!TMK.undo.length; const A=q("tmkA"); A.style.background=TMK.cols[TMK.bg]||""; }
function tmkSnap(){ TMK.undo.push([TMK.ov.slice(),TMK.fl.slice(),TMK.T,TMK.holes]); if(TMK.undo.length>10) TMK.undo.shift(); }
function tmkPtr(){ const A=document.getElementById("tmkA"), W=document.getElementById("tmkW"), D=document.getElementById("tmkD"); const V=()=>{ W.style.transform=`translate(${TMK.v.x}px,${TMK.v.y}px) scale(${TMK.v.s})`; };
  const at=e=>{ const r=TMK.c.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*TMK.o.w,(e.clientY-r.top)/r.height*TMK.o.h,TMK.o.w/r.width]; };
  const dab=(x,y)=>{ const k=at({clientX:0,clientY:0})[2], R=TMK.sz*k/2, w=TMK.o.w, h=TMK.o.h, val=TMK.tool==="add"?255:0; for(let b=Math.max(0,(y-R)|0);b<=Math.min(h-1,y+R);b++) for(let a=Math.max(0,(x-R)|0);a<=Math.min(w-1,x+R);a++){ const e=Math.hypot(a-x,b-y); if(e>R) continue; const p=b*w+a, cur=TMK.fl[p]?TMK.ov[p]:TMK.auto[p], s=Math.min(1,(R-e)/Math.max(1,R*.25)); TMK.ov[p]=Math.round(val?Math.max(cur,255*s):Math.min(cur,255*(1-s))); TMK.fl[p]=1; } return R; };
  const seg=(a,b)=>{ const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3)); let R=0; for(let i=1;i<=n;i++) R=dab(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n); tmkDraw(Math.min(a[0],b[0])-R-2,Math.min(a[1],b[1])-R-2,Math.max(a[0],b[0])+R+2,Math.max(a[1],b[1])+R+2); };
  const dot=e=>{ const z=A.getBoundingClientRect(), k=z.width/A.offsetWidth||1, s=TMK.sz/k; D.style.cssText=`display:block;width:${s}px;height:${s}px;transform:translate(${(e.clientX-z.left)/k-s/2}px,${(e.clientY-z.top)/k-s/2}px)`; };
  A.addEventListener("pointerdown",e=>{ if(!TMK||e.target.closest("button")) return; e.preventDefault(); try{ A.setPointerCapture(e.pointerId); }catch(x){} TMK.P[e.pointerId]=[e.clientX,e.clientY]; const n=Object.keys(TMK.P).length; if(n===2){ if(TMK.st&&TMK.st.drew){ const u=TMK.undo.pop(); if(u){ [TMK.ov,TMK.fl]=u; tmkDraw(); } } TMK.st=null; D.style.display="none"; const [a,b]=Object.values(TMK.P); TMK.z={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:{...TMK.v}}; return; } if(n>2) return;
    TMK.st={p:at(e),x:e.clientX,y:e.clientY}; if(TMK.tool!=="tap"){ tmkSnap(); TMK.st.drew=1; seg(TMK.st.p,TMK.st.p); dot(e); } });
  A.addEventListener("pointermove",e=>{ if(!TMK||!TMK.P[e.pointerId]) return; TMK.P[e.pointerId]=[e.clientX,e.clientY]; if(TMK.z){ const [a,b]=Object.values(TMK.P); if(!b) return; const d=Math.hypot(a[0]-b[0],a[1]-b[1]), m=[(a[0]+b[0])/2,(a[1]+b[1])/2], z=A.getBoundingClientRect(), k=z.width/A.offsetWidth||1, s=Math.max(1,Math.min(6,TMK.z.v.s*d/TMK.z.d)), cx=(TMK.z.m[0]-z.left)/k-A.offsetWidth/2, cy=(TMK.z.m[1]-z.top)/k-A.offsetHeight/2, q=s/TMK.z.v.s; TMK.v=s<=1.02?{s:1,x:0,y:0}:{s,x:cx-(cx-TMK.z.v.x)*q+(m[0]-TMK.z.m[0])/k,y:cy-(cy-TMK.z.v.y)*q+(m[1]-TMK.z.m[1])/k}; V(); return; }
    if(TMK.st&&TMK.tool!=="tap"){ const p=at(e); seg(TMK.st.p,p); TMK.st.p=p; dot(e); } });
  const up=e=>{ if(!TMK||!TMK.P[e.pointerId]) return; delete TMK.P[e.pointerId]; D.style.display="none"; const n=Object.keys(TMK.P).length; if(TMK.z){ if(!n) TMK.z=null; return; } const s=TMK.st; TMK.st=null; if(!s) return; if(TMK.tool==="tap"&&e.type==="pointerup"&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<12) tmkTap(s.p); tmkUi(); };
  A.addEventListener("pointerup",up); A.addEventListener("pointercancel",up);
  document.getElementById("tmkR").addEventListener("input",e=>{ if(!TMK) return; if(TMK.tool==="tap"){ TMK.T=+e.target.value; clearTimeout(TMK.tm); TMK.tm=setTimeout(()=>{ if(TMK){ tmkAuto(); tmkDraw(); tmkUi(); } },60); } else TMK.sz=+e.target.value; }); }
/* 點掉：從點的地方把連在一起、差不多顏色的去掉 */
function tmkTap(p){ const o=TMK.o, x=Math.round(p[0]), y=Math.round(p[1]); if(x<0||y<0||x>=o.w||y>=o.h) return; const i=y*o.w+x; if((TMK.fl[i]?TMK.ov[i]:TMK.auto[i])<30) return; tmkSnap(); const q=i*4, c=[o.d[q],o.d[q+1],o.d[q+2]]; tmkFlood(o,[i],[c],Math.max(14,TMK.T*.8),(k,a)=>{ const cur=TMK.fl[k]?TMK.ov[k]:TMK.auto[k]; if(a<cur){ TMK.ov[k]=a; TMK.fl[k]=1; } }); tmkDraw(); }
document.addEventListener("click",async e=>{ const t=e.target.closest&&e.target.closest('[data-a^="tmc"]'); if(!t||!TMK) return; e.stopImmediatePropagation(); e.preventDefault(); const a=t.dataset.a, end=()=>{ TMK=null; layer.innerHTML=""; };
  if(a==="tmcX") end(); else if(a==="tmcT"){ TMK.tool=t.dataset.v; tmkUi(); } else if(a==="tmcBg"){ TMK.bg=(TMK.bg+1)%3; tmkUi(); }
  else if(a==="tmcHo"){ tmkSnap(); TMK.holes=!TMK.holes; tmkAuto(); tmkDraw(); tmkUi(); }
  else if(a==="tmcU"){ const u=TMK.undo.pop(); if(u){ const re=TMK.T!==u[2]||TMK.holes!==u[3]; [TMK.ov,TMK.fl,TMK.T,TMK.holes]=u; if(re) tmkAuto(); tmkDraw(); tmkUi(); } }
  else if(a==="tmcRaw"){ const {f,file}=TMK; end(); tmkPut(f,file); }
  else if(a==="tmcOk"){ const {f,c}=TMK; c.toBlob(b=>{ end(); if(b) tmkPut(f,b); },"image/png"); }
  else if(a==="tmcPs"){ const f=TMK.f; let b=null; try{ const L=await navigator.clipboard.read(); for(const i of L){ const ty=i.types.find(x=>x==="image/png")||i.types.find(x=>/^image\//.test(x)); if(ty){ b=await i.getType(ty); break; } } }catch(x){ toast("讀不到剪貼簿，再按一次，跳出「貼上」時按下去"); return; }
    if(!b){ toast("剪貼簿裡沒有圖，先到相簿長按主角，選「拷貝」"); return; } try{ const o=await tmkRead(b); if(o.al>.02){ end(); await tmkPut(f,b); toast("貼好了"); } else tmkCut(f,o,b); }catch(x){ toast("這張圖讀不出來"); } } },true);

/* ---------- 做到一半自動存在這支手機（只有「新的申請」；不進同步資料） ---------- */
const tmkDb=()=>new Promise((res,rej)=>{ try{ const r=indexedDB.open("hc_thdraft",1); r.onupgradeneeded=()=>r.result.createObjectStore("d"); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } });
const tmkKey=()=>{ const s=session()||{}; return String(s.email||"").toLowerCase()+"|"+s.role; };
const tmkHas=d=>!!(d&&(d.name.trim()||(d.desc||"").trim()||d.cover||d.art||d.pattern||d.strip||d.deco||d.deco2||Object.keys(d.icons||{}).some(k=>d.icons[k])||!thIsDefault(d)));
async function tmkTx(m,fn){ try{ const db=await tmkDb(); return await new Promise((res,rej)=>{ const t=db.transaction("d",m), q=fn(t.objectStore("d")); t.oncomplete=()=>{ db.close(); res(q&&q.result); }; t.onerror=()=>{ db.close(); rej(t.error); }; }); }catch(e){ return null; } }
let tmkTm=0, tmkSig="";
function tmkKeep(){ const d=ui.thDraft; if(!d||d._for!=="new"||!tmkHas(d)||ui.tmkLoading) return; const k=tmkKey(); clearTimeout(tmkTm); tmkTm=setTimeout(()=>{ if(ui.thDraft!==d) return; const j=JSON.stringify(d); if(j===tmkSig) return; tmkSig=j; tmkTx("readwrite",s=>s.put(j,k)); },700); }
function tmkDrop(){ clearTimeout(tmkTm); tmkSig=""; ui.tmkRest=0; const k=tmkKey(); tmkTx("readwrite",s=>s.delete(k)); }
function tmkLoad(id){ const d=ui.thDraft; if(id||!d||d._ld) return; Object.defineProperty(d,"_ld",{value:1,enumerable:false}); ui.tmkRest=0; if(tmkHas(d)) return; ui.tmkLoading=1; const k=tmkKey(); tmkTx("readonly",s=>s.get(k)).then(j=>{ ui.tmkLoading=0; if(!j||ui.thDraft!==d||tmkHas(d)||tmkKey()!==k) return; let o=null; try{ o=JSON.parse(j); }catch(e){} if(!tmkHas(o)) return; Object.assign(d,o,{_for:"new"}); tmkSig=j; ui.tmkRest=1; if(route().sub==="thedit"&&!route().id) tmkRe(); }); }
document.addEventListener("input",e=>{ const t=e.target; if(t.classList&&t.classList.contains("th-in")) tmkKeep(); });
