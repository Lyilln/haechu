/* ---------- 做主題：管理員自己做，或藝人送申請 ---------- */
const thBlank=()=>{ const s=session()||{}, m=s.member&&MEMBERS[s.member]; return {name:"",desc:"",scope:m?"member":"group",gid:m?m.group:(GROUPS[0]||{}).id||"",mid:s.member||"",price:0,modes:"both",light:{...TH_DEF.light},dark:{...TH_DEF.dark},icons:{},cover:"",pattern:"",art:"",strip:"",deco:"",deco2:""}; };
function thDraft(id){ if(!ui.thDraft||ui.thDraft._for!==(id||"new")){ const t=id&&thById(id), b=thBlank(); const d={...b,...(t?JSON.parse(JSON.stringify(session().role!=="admin"&&t.upd?{...t,...t.upd}:t)):{}),_for:id||"new"}; delete d.upd;
    d.light={...TH_DEF.light,...(d.light||{})}; d.dark={...TH_DEF.dark,...(d.dark||{})}; d.icons=d.icons||{}; if(!d.art) d.art=thArtOf(d); ui.thDraft=d; ui.thEdV=ui.thEdV||"light"; } return ui.thDraft; }
const thEdVar=d=>d.modes==="both"?(ui.thEdV||"light"):d.modes;
function thEdPv(d){ const dk=thEdVar(d)==="dark"; return ["home","chat"].map(k=>`<figure>${thMock(k,d,dk,.42)}<figcaption>${{home:"主畫面",chat:"TIE 聊天室"}[k]}</figcaption></figure>`).join(""); }
function viewThEdit(id){ const s=session(), adm=s.role==="admin", d=thDraft(id), me=s.member&&MEMBERS[s.member], ev=thEdVar(d), v=d[ev];
  const lab=t=>`<span class="fld-lab">${t}</span>`;
  const up=(f,cur,ttl,kind="")=>`<div class="th-slot ${kind}">${cur?`<button class="th-icb has" data-a="thImgX" data-f="${f}" aria-label="移除${ttl}"><img src="${cur}" alt=""><i>${XI}</i></button>`:`<label class="th-icb">＋<input type="file" accept="image/*" class="th-up" data-f="${f}" hidden></label>`}<small>${ttl}</small></div>`;
  const groups=adm?GROUPS:GROUPS.filter(g=>me&&g.id===me.group);
  const members=adm?Object.entries(MEMBERS).filter(([,m])=>!m.official):me?[[s.member,me]]:[];
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">${adm?(id?"編輯主題":"新增主題"):"申請主題"}</div><span class="sh-sp"></span></div></header><main class="page th-ed">
    <div class="thd-pv th-ed-pv">${thEdPv(d)}</div>
    <div class="th-tools"><button class="btn btn-soft btn-sm" data-a="thGuide">素材說明</button><label class="btn btn-main btn-sm th-upb">整包上傳<input type="file" accept=".zip,application/zip,image/*" multiple class="th-zip" hidden></label></div>
    ${ui.thImportRep&&ui.thImportRep.skip.length?`<p class="th-rep">這些檔名對不上，沒有放進去：${ui.thImportRep.skip.map(esc).join("、")}</p>`:""}
    ${thCheckHtml(d)}
    <section class="card studio"><h3>基本資料</h3>
      ${lab("主題名稱")}<label class="field"><input class="th-in" data-f="name" maxlength="20" placeholder="輸入文字" value="${esc(d.name)}"></label>
      ${lab("介紹")}<label class="field th-ta"><textarea class="th-in" data-f="desc" maxlength="200" rows="3" placeholder="輸入文字">${esc(d.desc||"")}</textarea></label>
      ${lab("對象")}<div class="chips wrap">${adm?`<button class="chip ${d.scope==="app"?"on":""}" data-a="thScope" data-v="app">HAECHU官方</button>`:""}<button class="chip ${d.scope==="group"?"on":""}" data-a="thScope" data-v="group">團</button><button class="chip ${d.scope==="member"?"on":""}" data-a="thScope" data-v="member">藝人</button></div>
      <div class="chips wrap">${d.scope==="app"?"":d.scope==="group"?groups.map(g=>`<button class="chip ${d.gid===g.id?"on":""}" data-a="thWho" data-v="${g.id}">${esc(g.name)}</button>`).join(""):members.map(([mid,m])=>`<button class="chip ${d.mid===mid?"on":""}" data-a="thWho" data-v="${mid}">${esc(m.name)}</button>`).join("")}</div>
      ${lab("價格")}<div class="chips wrap th-pxs">${[0,...PX3].map(n=>`<button type="button" class="chip ${pxFit(d.price)===n?"on":""}" data-a="thPx" data-v="${n}">${n?fmt(n)+" 積分":"免費"}</button>`).join("")}<input class="th-in" data-f="price" type="hidden" value="${pxFit(d.price)}"></div>
      ${lab("淺色／深色")}<div class="chips wrap">${[["both","淺色＋深色"],["light","只有淺色"],["dark","只有深色"]].map(([k,l])=>`<button class="chip ${d.modes===k?"on":""}" data-a="thModes" data-v="${k}">${l}</button>`).join("")}</div>
    </section>
    <section class="card studio"><div class="th-edh"><h3>配色</h3>${d.modes==="both"?`<div class="seg2 th-seg sm" style="--i:${ev==="dark"?1:0}"><i class="seg2-ind"></i><button class="${ev==="dark"?"":"on"}" data-a="thEdV" data-v="light">淺色版</button><button class="${ev==="dark"?"on":""}" data-a="thEdV" data-v="dark">深色版</button></div>`:""}</div>
      <div class="th-tools in"><button class="btn btn-soft btn-sm" data-a="thAutoCol">從圖片自動配色</button>${d.modes==="both"?`<button class="btn btn-soft btn-sm" data-a="thDarkGen">用淺色版產生深色版</button>`:""}</div>
      <div class="th-cgrid">${TH_COLS.map(([k,l])=>`<label class="th-c"><input type="color" class="th-in" data-f="${ev}.${k}" value="${v[k]}"><span>${l}</span></label>`).join("")}</div></section>
    <section class="card studio"><h3>圖片</h3><p class="th-need">封面和主角插圖一定要放，其他可以不放。</p>
      <div class="th-slots">${up("cover",d.cover,"封面（必要）","tall")}${up("art",d.art,"主角插圖（必要）","tall")}${up("pattern",d.pattern,"背景圖案")}${up("strip",d.strip,"花邊","wide")}${up("deco",d.deco,"對話框裝飾（上）")}${up("deco2",d.deco2,"對話框裝飾（下）")}</div>

      ${[["粉絲端",TH_TABS],["藝人端",TH_TABS_ART]].map(([w,L])=>`${lab("選單圖示・"+w)}<div class="th-icons">${L.map(([k,l])=>up("icons."+k,d.icons[k],l)).join("")}</div>
      <p class="th-need th-sub">選中時（像 LINE 換一個動作；沒放就用上面那張）</p><div class="th-icons">${L.map(([k,l])=>up("icons."+k+"_on",d.icons[k+"_on"],l)).join("")}</div>`).join("")}</section>
    <button class="btn btn-main btn-block" data-a="thSave" data-v="${id||""}">${adm?"儲存並上架":"送出申請"}</button>
  </main>`; }
/* 11/17 送出時把圖片放到圖片伺服器，主題裡只存連結（水彩、透明底的圖很大，整包存在共用資料裡每支手機都要下載） */
async function thUpImgs(d){ if(!(HB_ON&&MEDIA_URL)) return; const tag="th_"+Date.now().toString(36)+"_", up=async(o,k)=>{ const v=o[k]; if(typeof v!=="string"||!v.startsWith("data:")) return; try{ const b=await (await fetch(v)).blob(), u=await hbImgUrl(tag+k+(b.type==="image/jpeg"?".jpg":".png"),b); if(u) o[k]=u; }catch(e){} };
  for(const k of ["cover","art","pattern","strip","deco","deco2"]) await up(d,k); for(const k of Object.keys(d.icons||{})) await up(d.icons,k); }
async function thSave(id){ const s=session(), adm=s.role==="admin", d=thDraft(id);
  if(!d.name.trim()){ toast("請輸入主題名稱"); return; }
  { const hard=thCheck(d).filter(w=>w.hard); if(hard.length){ toast(hard.map(w=>w.t).join("、")); return; } }
  if(d.scope==="member"&&!MEMBERS[d.mid]){ toast("請選藝人"); return; }
  if(d.scope==="group"&&!groupOf(d.gid)){ toast("請選團"); return; }
  if(ui.thSaving) return; if(HB_ON&&MEDIA_URL&&JSON.stringify(d).includes("data:image")){ ui.thSaving=1; toast("正在上傳圖片…"); try{ await thUpImgs(d); }finally{ ui.thSaving=0; } }
  const L=getThemes(), base={...d}; delete base._for;
  base.price=pxFit(parseInt(base.price,10)||0); base.name=base.name.trim(); base.desc=(base.desc||"").trim();
  if(base.modes==="light") base.dark=null; if(base.modes==="dark") base.light=null;
  ["light","dark"].forEach(k=>{ if(base[k]) delete base[k].img; });
  try{
    if(id){ const i=L.findIndex(x=>x.id===id); if(i>=0){ if(!adm&&L[i].status==="on"){ ["id","status","by","owner","ts","ver","upd"].forEach(k=>delete base[k]); L[i]={...L[i],upd:{...base,ts:Date.now()}}; saveThemes(L); ui.thDraft=null; toast("已送出更新，審核期間舊版照樣上架"); navBack(); return; }
      L[i]={...L[i],...base,status:adm?"on":"pending"}; if(adm&&L[i].status==="on") L[i].ver=(L[i].ver||1)+1; } }
    else L.unshift({...base,id:uid("th"),by:adm?"admin":"artist",owner:s.email,status:adm?"on":"pending",ts:Date.now()});
    saveThemes(L);
  }catch(e){ toast("圖片太大，存不下來，請換小一點的圖"); return; }
  ui.thDraft=null; applyTheme(); toast(adm?"已上架到 "+TH_STORE:"已送出，等管理員審核"); navBack(); }
const TH_ST={on:"上架中",off:"已下架",pending:"審核中",rejected:"沒有通過"};
function thAdminRow(t,mine){ return `<div class="th-ar">${thCover(t,"row")}<div class="th-ar-b"><b>${esc(t.name)}</b><small>${t.scope==="member"?"藝人":"團"}・${esc(thFor(t))}・${thModeTxt(t)}・${t.price?fmt(t.price)+" 積分":"免費"}</small><span class="th-st ${t.upd?"pending":t.status}">${t.upd?"更新審核中":TH_ST[t.status]||""}${t.by==="artist"&&!mine?"・藝人申請":""}</span>${(()=>{ const n=thCheck(t).length; return n?`<span class="th-warn">⚠ ${n} 個提醒</span>`:`<span class="th-good">✓ 自動檢查沒問題</span>`; })()}
  <div class="th-ar-a"><button class="btn btn-soft btn-sm" data-a="thOpen" data-v="${t.id}">預覽</button>${mine?`<button class="btn btn-soft btn-sm" data-a="thEdit" data-v="${t.id}">${t.status==="on"?"更新":"編輯"}</button>`:t.upd?`<button class="btn btn-soft btn-sm" data-a="thOpen" data-v="upd:${t.id}">看更新</button><button class="btn btn-main btn-sm" data-a="thUpOk" data-v="${t.id}">通過更新</button><button class="btn btn-soft btn-sm" data-a="thUpNo" data-v="${t.id}">退回</button>`:t.status==="pending"?`<button class="btn btn-main btn-sm" data-a="thOk" data-v="${t.id}">通過</button><button class="btn btn-soft btn-sm" data-a="thNo" data-v="${t.id}">退回</button>`
    :`<button class="btn btn-soft btn-sm" data-a="thEdit" data-v="${t.id}">編輯</button><button class="btn btn-soft btn-sm" data-a="thOnOff" data-v="${t.id}">${t.status==="on"?"下架":"上架"}</button>`}</div></div></div>`; }
function viewThAdmin(){ const L=getThemes().filter(t=>t.status!=="deleted"), pend=L.filter(t=>t.status==="pending"||t.upd), rest=L.filter(t=>t.status!=="pending"&&!t.upd);
  /* 11/12：跟營運其他頁一樣（上面三段切換、下面導覽列）；「新增主題」改到右上角＋，不再頂在最上面 */
  return `${uniHead("主題管理",`<button class="icon-btn" data-a="thNew" aria-label="新增主題">＋</button>`)}<main class="page">
    ${pend.length?`<div class="section-h">藝人申請<span class="muted">${pend.length} 件</span></div><section class="card th-al">${pend.map(t=>thAdminRow(t,false)).join("")}</section>`:""}
    <div class="section-h">全部主題<span class="muted">${rest.length} 套</span></div>
    ${rest.length?`<section class="card th-al">${rest.map(t=>thAdminRow(t,false)).join("")}</section>`:`<p class="me-none">還沒有主題</p>`}
  </main>`; }
function viewThMine(){ const s=session(), L=getThemes().filter(t=>t.owner===s.email&&t.status!=="deleted");
  /* 11/12：按鈕不再頂在最上面；沒申請過就在畫面中間說明＋按鈕，申請過就右上角「＋」 */
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">申請主題</div>${L.length?`<button class="icon-btn" data-a="thNew" aria-label="新的申請">＋</button>`:`<span class="sh-sp"></span>`}</div></header><main class="page">
    ${L.length?`<div class="section-h">我送出的<span class="muted">${L.length} 套</span></div><section class="card th-al">${L.map(t=>thAdminRow(t,true)).join("")}</section>`
      :`<div class="t-empty th-mine-e"><span class="t-empty-ico">${I.star}</span><p>做一套你的主題</p><small>選顏色、圖示和背景，送出後公司審核，通過就會上架到 SHOP 的 ${TH_STORE}，粉絲換上後整個 App 都是你的顏色。</small><button class="btn btn-main" data-a="thNew">新的申請</button></div>`}
  </main>`; }

/* 圖片：圖示縮成 128px 方形 PNG（保留透明）；封面、插圖、花邊、圖案縮小後存 */

const thSetF=(d,f,v)=>{ const p=f.split("."); if(p.length===1) d[p[0]]=v; else { d[p[0]]=d[p[0]]||{}; d[p[0]][p[1]]=v; } };
document.addEventListener("input",e=>{ const t=e.target; if(!t.classList||!t.classList.contains("th-in")||!ui.thDraft) return; thSetF(ui.thDraft,t.dataset.f,t.value);
  if(t.type==="color"){ const pv=document.querySelector(".th-ed-pv"); if(pv) pv.innerHTML=thEdPv(ui.thDraft); const ck=document.querySelector(".th-chk"); if(ck) ck.outerHTML=thCheckHtml(ui.thDraft); } });
document.addEventListener("change",async e=>{ const t=e.target; if(!t.classList||!ui.thDraft) return;
  if(t.classList.contains("th-zip")){ const fs=[...(t.files||[])]; t.value=""; if(fs.length) await thImport(fs); return; }
  if(!t.classList.contains("th-up")) return; const f=t.files&&t.files[0]; if(!f) return;
  try{ await thPut(ui.thDraft,t.dataset.f,f); if(thIsDefault(ui.thDraft)&&(t.dataset.f==="cover"||t.dataset.f==="art")) await thAutoColor(ui.thDraft,true); const y=window.scrollY; render(); window.scrollTo(0,y); }catch(err){ toast("這張圖讀不出來"); } });

/* ---------- 示範主題的素材（自己畫的向量圖） ---------- */
const svgUrl=(w,h,inner)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`);
const ART={
  flower:(x,y,r,pc,cc,sw=0,sc="none")=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="${-r*.52}" rx="${r*.36}" ry="${r*.55}" fill="${pc}" stroke="${sc}" stroke-width="${sw}" transform="rotate(${a})"/>`).join("")}<circle r="${r*.26}" fill="${cc}"/></g>`,
  flowerO:(x,y,r,c,sw)=>`<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="${sw}">${[0,60,120,180,240,300].map(a=>`<ellipse cx="0" cy="${-r*.55}" rx="${r*.3}" ry="${r*.48}" transform="rotate(${a})"/>`).join("")}<circle r="${r*.22}"/></g>`,
  star:(x,y,r,c,sw=0,sc="none")=>{ const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*.46:r; p.push((x+Math.cos(a)*rr).toFixed(1)+","+(y+Math.sin(a)*rr).toFixed(1)); } return `<polygon points="${p.join(" ")}" fill="${c}" stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round"/>`; },
  spark:(x,y,r,c)=>`<path d="M${x} ${y-r}Q${x+r*.18} ${y-r*.18} ${x+r} ${y}Q${x+r*.18} ${y+r*.18} ${x} ${y+r}Q${x-r*.18} ${y+r*.18} ${x-r} ${y}Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${c}"/>`,
  heart:(x,y,s,c,sw=0,sc="none")=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-6-1-16 1-15 9-14 16-4 21 0 25 4 21 14 16 15 9 16 1 6-1 0 9Z" fill="${c}" stroke="${sc}" stroke-width="${sw/s}" stroke-linejoin="round"/>`,
  cloud:(x,y,s,c,sc="none",sw=0)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-34 10C-46 10-48-6-36-8-36-22-16-26-10-14-6-30 18-30 20-12 34-16 44-2 36 8 36 10 30 12 26 12H-30C-32 12-34 11-34 10Z" fill="${c}" stroke="${sc}" stroke-width="${sw/s}" stroke-linejoin="round"/>`,
  moonChar:(p)=>`<defs><mask id="mm"><rect width="320" height="380" fill="#fff"/><circle cx="214" cy="118" r="104" fill="#000"/></mask></defs>
    <g>${ART.cloud(170,318,2.5,"#FFFFFF",p.d,3)}${ART.cloud(70,300,1.3,"#FFFFFF",p.d,2.4)}</g>
    <circle cx="160" cy="176" r="128" fill="${p.e}" stroke="${p.d}" stroke-width="4" mask="url(#mm)"/>
    <path d="M78 196q10 9 20 0M112 214q9 8 18 0" fill="none" stroke="${p.d}" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="80" cy="214" rx="11" ry="7" fill="${p.a}" opacity=".55"/><ellipse cx="128" cy="234" rx="10" ry="6.5" fill="${p.a}" opacity=".55"/>
    <path d="M100 236q8 7 16 1" fill="none" stroke="${p.d}" stroke-width="3" stroke-linecap="round"/>
    <path d="M40 120q-6-10 4-16" fill="none" stroke="${p.d}" stroke-width="3" stroke-linecap="round"/>
    ${ART.flower(70,104,22,p.a,p.e,2.4,p.d)}${ART.flower(98,82,15,p.b,p.e,2,p.d)}${ART.flower(52,140,13,p.f,p.e,2,p.d)}
    ${ART.star(252,58,20,p.e,3,p.d)}${ART.star(292,146,13,p.a,2.6,p.d)}${ART.star(250,262,16,p.b,2.6,p.d)}
    ${ART.spark(212,40,10,p.a)}${ART.spark(286,92,7,p.b)}${ART.spark(300,226,9,p.e)}${ART.spark(30,250,8,p.b)}
    <path d="M232 280v34" stroke="${p.d}" stroke-width="2"/>${ART.star(232,322,10,p.e,2.4,p.d)}`
};
function thPack(p,motif){
  const pattern=svgUrl(150,150,`<g opacity=".55">${ART.flowerO(38,40,22,p.c,2.2)}${ART.flowerO(112,112,16,p.c,2)}${ART.spark(112,34,7,p.c)}${ART.spark(36,116,6,p.c)}${ART.spark(76,80,4,p.c)}</g>`);
  const deco=svgUrl(40,40,motif==="cloud"?ART.star(20,21,16,p.e,2.4,p.d):ART.flower(20,21,16,p.a,p.e,2,p.d));
  const strip=svgUrl(420,90,`<rect y="52" width="420" height="38" fill="${p.bar}"/>`+(motif==="cloud"
    ?[[30,52,1.1],[120,46,1.4],[220,54,1],[300,44,1.5],[395,52,1.1]].map(([x,y,s])=>ART.cloud(x,y,s,"#FFFFFF",p.c,2)).join("")+[[80,30],[180,22],[262,30],[360,24]].map(([x,y])=>ART.spark(x,y,6,p.e)).join("")
    :[[14,56,18,p.a],[44,50,22,p.b],[78,58,16,p.f],[110,52,20,p.a],[146,58,14,"#ffffff"],[176,50,22,p.b],[212,56,18,p.f],[246,50,20,p.a],[282,58,15,"#ffffff"],[312,52,21,p.b],[348,56,17,p.f],[382,50,22,p.a],[412,56,16,p.b]].map(([x,y,r,c])=>ART.flower(x,y,r,c,p.e,1.6,p.d)).join("")));
  const art=svgUrl(320,380,ART.moonChar(p));
  const ic=inner=>svgUrl(48,48,inner);
  const icons={home:ic(ART.heart(24,12,1.15,p.a,2.6,p.d)+ART.spark(36,13,4,p.e)),
    live:ic(`<path d="M7 14h34a2 2 0 0 1 2 2v4a4 4 0 0 0 0 8v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-4a4 4 0 0 0 0-8v-4a2 2 0 0 1 2-2z" fill="${p.b}" stroke="${p.d}" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 18v12" stroke="${p.d}" stroke-width="2" stroke-dasharray="2 3"/>`+ART.heart(30,18,.42,p.a,1.6,p.d)),
    whisper:ic(`<path d="M24 22C18 12 8 10 6 16s4 14 18 8M24 22c6-10 16-12 18-6s-4 14-18 8" fill="${p.a}" stroke="${p.d}" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 26l-6 14 5-1 3 4M26 26l6 14-5-1-3 4" fill="${p.b}" stroke="${p.d}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="23" r="4" fill="${p.e}" stroke="${p.d}" stroke-width="2"/>`),
    core:ic(`<path d="M18 34V12l20-5v22" fill="none" stroke="${p.d}" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="13" cy="34" rx="6" ry="5" fill="${p.b}" stroke="${p.d}" stroke-width="2.4"/><ellipse cx="33" cy="29" rx="6" ry="5" fill="${p.a}" stroke="${p.d}" stroke-width="2.4"/>`+ART.spark(40,40,4,p.e)),
    shop:ic(`<path d="M13 8h22l8 11-19 22L5 19z" fill="${p.f}" stroke="${p.d}" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 19h38M17 8l7 33M31 8l-7 33" fill="none" stroke="${p.d}" stroke-width="1.8" stroke-linejoin="round"/>`),
    me:ic(`<path d="M7 36 5 14l10 8 9-12 9 12 10-8-2 22z" fill="${p.e}" stroke="${p.d}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="27" r="3.4" fill="${p.a}" stroke="${p.d}" stroke-width="1.8"/><circle cx="14" cy="29" r="2.4" fill="${p.b}"/><circle cx="34" cy="29" r="2.4" fill="${p.b}"/>`)};
  return {pattern,deco,strip,art,icons};
}
function thCoverSvg(p,title,pack){ return svgUrl(300,400,`<rect width="300" height="400" fill="${p.bg}"/><image href="${pack.pattern}" width="150" height="150"/><image href="${pack.pattern}" x="150" width="150" height="150"/><image href="${pack.pattern}" y="150" width="150" height="150"/><image href="${pack.pattern}" x="150" y="150" width="150" height="150"/><image href="${pack.pattern}" y="300" width="150" height="150"/><image href="${pack.pattern}" x="150" y="300" width="150" height="150"/>
  <text x="150" y="64" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="38" fill="${p.d}">${title}</text>
  <image href="${pack.art}" x="34" y="92" width="232" height="276"/><image href="${pack.strip}" x="-60" y="340" width="420" height="90"/>`); }
function seedThemes(){ if(S.get(K.seedThemes2,false)) return; S.set(K.seedThemes2,true);
  const g=GROUPS[0], luna=MEMBERS.luna?"luna":Object.keys(MEMBERS)[0];
  const P1={a:"#F28DB8",b:"#C9A7F0",c:"#F7C9DA",d:"#8A3A63",e:"#FFE3A1",f:"#A9D8F5",bg:"#FFF1F6",bar:"#F6C6DA"};
  const P2={a:"#8FB0FF",b:"#B9CCFF",c:"#CFDDFF",d:"#34488F",e:"#FFF1B8",f:"#BFE8FF",bg:"#EEF4FF",bar:"#D5E2FF"};
  const k1=thPack(P1,"flower"), k2=thPack(P2,"cloud");
  const T1={id:"th_demo1",name:g.name,desc:`${g.name} 的官方主題。粉紅色的月亮花園，聊天室裡有睡在雲上的月亮陪你，淺色和深色都有。`,by:"admin",scope:"group",gid:g.id,mid:"",price:500,modes:"both",
    light:{ac:"#D9558F",bg:"#FFF1F6",ink:"#7A2E52",sub:"#C47A9C",bubA:"#FFF6DE",bubAB:"#EDB9CE",bubM:"#FFFFFF",bubMB:"#EDB9CE",bar:"#F6C6DA"},
    dark:{ac:"#FF8FC4",bg:"#1E141B",ink:"#FBE9F2",sub:"#C9A3B8",bubA:"#3A2633",bubAB:"#5A3A4C",bubM:"#E0619E",bubMB:"#E0619E",bar:"#2E1E28"},
    ...k1,cover:thCoverSvg(P1,g.name,k1),status:"on",ts:Date.now()-2*DAY};
  const T2={id:"th_demo2",name:MEMBERS[luna].name,desc:`${MEMBERS[luna].name} 的個人主題。藍天、白雲和小星星，只有淺色版。`,by:"admin",scope:"member",gid:MEMBERS[luna].group,mid:luna,price:0,modes:"light",
    light:{ac:"#5B7CFA",bg:"#EEF4FF",ink:"#2E3D7A",sub:"#7D8DBF",bubA:"#FFFFFF",bubAB:"#C9D6FF",bubM:"#5B7CFA",bubMB:"#5B7CFA",bar:"#D5E2FF"},dark:null,
    ...k2,cover:thCoverSvg(P2,MEMBERS[luna].name.split(" ").pop(),k2),status:"on",ts:Date.now()-DAY};
  const L=getThemes().filter(t=>t.id!=="th_demo1"&&t.id!=="th_demo2"); saveThemes([T1,T2,...L]); }
