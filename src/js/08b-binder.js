/* ===== 12/10 卡冊改成真的一本卡冊（照 Paper App 的書櫃手感） =====
   ・書櫃：一個團／藝人一本，左右滑換本，中間那本最大、旁邊露一截；背景跟著封面顏色變
   ・封面兩種：皮革燙金（預設）／照片（用自己的第一張卡）；「換封面」切換，存在自己帳號
   ・打開：封面往左翻開 → 九宮格內頁（金色活頁環、透明袋）；手指左右拖就翻頁，紙真的轉過去
   ・每張專輯從新的一頁開始；沒拿到的卡留空格
   ・點卡：卡從袋子往上抽出來 → 跟原本一樣的大圖（點卡面套／拿卡套） */
const BD_CV=()=>acK("daisuki_bdcv"), bndCvGet=()=>S.get(BD_CV(),{})||{};
const bndDk=(h,k)=>{ const n=parseInt(String(h).replace("#","").slice(0,6),16); if(isNaN(n)) return "#3b2230"; const f=c=>Math.round(c*k); return `rgb(${f(n>>16&255)},${f(n>>8&255)},${f(n&255)})`; };
/* 一個團的所有格子：[{a, title, slots:[{cid,c,it,p}|{e:1,nm}]}] */
/* 12/14 同款合併（×N），想看每張卡況再展開；每本記住最後看到第幾頁 */
const bndMg=()=>{ try{ return localStorage.getItem(acK("hc_bndmg"))==="1"; }catch(e){ return false; } };
const bndPmGet=()=>{ try{ return JSON.parse(localStorage.getItem(acK("hc_bndpm"))||"{}")||{}; }catch(e){ return {}; } };
function bndPmSet(gid,i){ try{ const o=bndPmGet(); o[gid]=i; localStorage.setItem(acK("hc_bndpm"),JSON.stringify(o)); }catch(e){} }
function bndData(al,own,prev){ const by={}, ser=getSerials();
  al.forEach(a=>{ const its=[...a.vers.filter(v=>(v.inc||[]).some(it=>(it.pool||[]).length)).flatMap(v=>v.inc.filter(it=>(it.pool||[]).length)),
      ...(a.ex||[]).filter(e=>(!EXR[e.rule]||!EXR[e.rule].st||storeOf(e.store))&&mcShowIt(a,e,own))];
    const slots=[]; let have=0, tot=0;
    its.forEach(it=>(it.pool||[]).forEach(p=>{ const cid=`it|${a.id}|${it.id}|${p.id}`, n=own[cid]||0, m=MEMBERS[p.mid]; tot++;
      if(n){ have++; const cs=prev?[]:(ser[cid]||[]).slice().sort((x,y)=>(x.n||1e9)-(y.n||1e9)); if(bndMg()&&n>1) slots.push({cid,c:cs[0]||null,it,p,mg:n}); else for(let i=0;i<n;i++) slots.push({cid,c:cs[i]||null,it,p}); }
      else slots.push({e:1,nm:(m?m.name:"")+(p.sp?" ✦":""),it}); }));
    if(!slots.length) return; const g=by[a.gid]||(by[a.gid]={gid:a.gid,g:groupOf(a.gid),secs:[],have:0,tot:0}); g.secs.push({a,slots}); g.have+=have; g.tot+=tot; });
  return Object.values(by).filter(x=>x.g); }
function bndPages(b){ const P=[]; b.secs.forEach((s,si)=>{ for(let i=0;i<s.slots.length;i+=9) P.push({si,a:s.a,sl:s.slots.slice(i,i+9),first:!i,n:i/9}); }); return P; }
const bndCol=b=>{ const C=GRADS[(b.g.g||0)%GRADS.length]; return {c0:C[0],c1:C[1],lea:bndDk(C[1],.42),bg:bndDk(C[0],.3)}; };
function bndCoverImg(b){ for(const s of b.secs) for(const x of s.slots) if(!x.e){ const o=parseIt(x.cid); const u=o&&pcImg(o.a,o.p,"f"); if(u) return u; } return ""; }
/* 12/10 封面自己選：材質、顏色、照片（從自己的卡裡挑）、燙金色、書背色、裝飾（燙金字、包角、綁帶、縫線） */
const BND_COL=["#4a2140","#5b1f2e","#2b2d52","#1f3d3a","#3a2a1e","#1c1c22","#6b4a7a","#8a5a6a","#2f4f6f","#c9b8a6","#e8dccf","#9a3b3b","#ffffff","#f7b9cd","#ffd7c2","#f8e59a","#bfe6cf","#b9dcf5","#d3c2f5","#f08a8a"];
const BND_FOIL={g:["#fff4d6","#dcb46c","#9f793a"],s:["#ffffff","#c9ced8","#7d8594"],r:["#ffe6e0","#e4a99a","#a8665a"]};
function bndCfg(gid){ const v=bndCvGet()[gid]; const d={st:"lea",mat:"pp",col:"",sp:"",pic:"",foil:"g",nm:1,cn:1,band:1,sti:1,txt:"",font:"serif",tpos:"m",tc:"f",stk:[]}; if(v==="pic") return {...d,st:"pic"}; return v&&typeof v==="object"?{...d,...v,stk:Array.isArray(v.stk)?v.stk:[]}:d; }
const bndLum=h=>{ const n=parseInt(String(h).slice(1),16); return isNaN(n)?0:((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255; };
/* 自己上傳的封面照片：只存在這支手機（不上雲端，省流量） */
const bndUpK=gid=>acK("hc_bndup_"+gid), bndUpGet=gid=>{ try{ return localStorage.getItem(bndUpK(gid))||""; }catch(e){ return ""; } };
/* 貼紙（SVG，不用 emoji） */
const BND_STK={star:'<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/>',spark:'<path d="M12 1c.6 5.2 2.8 8.4 11 11-8.2 2.6-10.4 5.8-11 11-.6-5.2-2.8-8.4-11-11 8.2-2.6 10.4-5.8 11-11z"/>',
  heart:'<path d="M12 21C5 16.5 1.5 12.6 2.1 8.6 2.6 5.2 6.6 3.4 9.4 5.6c1.1.8 1.9 1.9 2.6 2.9.7-1 1.5-2.1 2.6-2.9 2.8-2.2 6.8-.4 7.3 3 .6 4-2.9 7.9-9.9 12.4z"/>',
  moon:'<path d="M15 2a10 10 0 1 0 7 17A8 8 0 0 1 15 2z"/>',crown:'<path d="M2 19l1.6-11 5.2 4.6L12 4l3.2 8.6L20.4 8 22 19z"/>',
  note:'<path d="M9 3v12.3A3.5 3.5 0 1 0 11 18V8h8V3z"/>',cloud:'<path d="M7 19h10.5a4.5 4.5 0 0 0 .4-9A6.5 6.5 0 0 0 5.6 9.4 4.8 4.8 0 0 0 7 19z"/>',
  flower:'<circle cx="12" cy="5.5" r="4"/><circle cx="18.2" cy="10" r="4"/><circle cx="15.8" cy="17.3" r="4"/><circle cx="8.2" cy="17.3" r="4"/><circle cx="5.8" cy="10" r="4"/><circle cx="12" cy="12" r="3" fill="rgba(255,255,255,.6)"/>',
  bfly:'<ellipse cx="7" cy="8" rx="5.2" ry="4.6" transform="rotate(-25 7 8)"/><ellipse cx="17" cy="8" rx="5.2" ry="4.6" transform="rotate(25 17 8)"/><ellipse cx="8" cy="16" rx="3.6" ry="3" transform="rotate(25 8 16)"/><ellipse cx="16" cy="16" rx="3.6" ry="3" transform="rotate(-25 16 16)"/><rect x="11.3" y="5" width="1.4" height="14" rx=".7"/>',
  bow:'<path d="M12 11C9 6.5 3.5 4.6 2.4 6.8 1.3 9 3 14 12 11zm0 0c3-4.5 8.5-6.4 9.6-4.2 1.1 2.2-.6 7.2-9.6 4.2z"/><path d="M11 11.5l-3.5 8.5 2.4-.6 1.7 2 .4-9.9zm2 0l3.5 8.5-2.4-.6-1.7 2-.4-9.9z"/><circle cx="12" cy="11" r="1.8"/>',
  dia:'<path d="M6 3h12l4 6-10 12L2 9z"/>',key:'<circle cx="7" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M11 11h11v2.2h-2v3h-2.2v-3H11z"/>',
  lace:'<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1.6 1.8"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="1"/>',
  line:'<rect x="1" y="11" width="22" height="1.6" rx=".8"/><circle cx="12" cy="11.8" r="2.4"/>'};
const BND_SC={f:"url(#bndFoil)",s:"#e9edf3",p:"#f6b6cc",w:"#ffffff",k:"#1b1517",r:"#c6475d"};
const BND_FONT={serif:'Georgia,"Times New Roman","Songti TC",serif',sans:'"Helvetica Neue",Arial,"PingFang TC",sans-serif',script:'"Snell Roundhand","Apple Chancery","Brush Script MT",cursive',hand:'"Bradley Hand","Noteworthy","Chalkboard SE",cursive'};
function bndSk(k,c){ const col=BND_SC[c]||BND_SC.f; return `<svg viewBox="0 0 24 24" style="fill:${col};color:${col==="url(#bndFoil)"?"var(--f2)":col}">${BND_STK[k]||""}</svg>`; }
function bndBook(b,i,tag){ const K=bndCol(b), cf=bndCfg(b.gid), up=cf.st==="up"?bndUpGet(b.gid):"", pc=cf.pic&&(getCards()[cf.pic])?(()=>{ const o=parseIt(cf.pic); return o?pcImg(o.a,o.p,"f"):""; })():"", im=up||(cf.st==="pic"?(pc||bndCoverImg(b)):""), st=im?"pic":"lea", F=BND_FOIL[cf.foil]||BND_FOIL.g, col=cf.col||K.lea, lt=bndLum(col)>.6;
  const T=tag||"button", nm=String(cf.txt||b.g.name), tc=cf.tc==="w"?"#fff":cf.tc==="k"?"#1b1517":"";
  return `<${T} class="bnd-bk ${st} m-${cf.mat}${lt?" lt":""} tp-${cf.tpos}" ${T==="button"?`data-a="bdTap" data-i="${i}"`:""} style="--lea:${col};--c0:${cf.sp||K.c0};--sp:${cf.sp||"transparent"};--f1:${F[0]};--f2:${F[1]};--f3:${F[2]};--fn:${BND_FONT[cf.font]||BND_FONT.serif}${tc?`;--tc:${tc}`:""}" aria-label="${esc(b.g.name)} 卡冊">
    <span class="bnd-pe"></span><span class="bnd-cv">${im?`<img src="${esc(im)}" alt="">`:""}${cf.sti&&!im?`<i class="bnd-st"></i>`:""}${cf.nm?`<b class="bnd-nm${tc?" tc":""}">${esc(nm)}</b>${!im?`<i class="bnd-ln"></i><small class="bnd-ct">${b.have>=b.tot?"COMPLETE":`${b.have} / ${b.tot}`}</small>`:""}`:""}${cf.stk.map((x,k)=>`<i class="bnd-sk" data-si="${k}" style="left:${x.x}%;top:${x.y}%;width:${x.s}%;-webkit-transform:translate(-50%,-50%) rotate(${x.r||0}deg);transform:translate(-50%,-50%) rotate(${x.r||0}deg)">${bndSk(x.k,x.c)}</i>`).join("")}${cf.cn?`<i class="bnd-cn t"></i><i class="bnd-cn b"></i>`:""}${cf.band?`<i class="bnd-band"></i>`:""}</span><span class="bnd-spn${cf.sp?" c":""}"></span></${T}>`; }
const BND_FOILDEF=`<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="bndFoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4d6"/><stop offset=".5" stop-color="#dcb46c"/><stop offset="1" stop-color="#9f793a"/></linearGradient></defs></svg>`;
function bndCvSheet(){ const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; const cf=bndCfg(b.gid), own=getCards(), pics=[], tab=ui.bcsT||"cv", sel=ui.bcsSel; b.secs.forEach(s=>s.slots.forEach(x=>{ if(x.e||pics.includes(x.cid)||!own[x.cid]) return; const o=parseIt(x.cid); if(o&&pcImg(o.a,o.p,"f")) pics.push(x.cid); }));
  /* 1/1 重做：上面的分頁列不動，只有下面會捲（以前整張一起捲，顏色會從分頁列上面露出來）；選項都畫成看得到的樣子 */
  const F=BND_FOIL[cf.foil]||BND_FOIL.g, K=bndCol(b), cc=cf.col||(window.BK3&&BK3.on()?BK3.col(b):K.lea), foil=k=>`linear-gradient(135deg,${BND_FOIL[k][0]},${BND_FOIL[k][1]} 45%,${BND_FOIL[k][2]})`, att=(k,v)=>`data-a="bndCf" data-k="${k}" data-v="${v}"`;
  const dot=(at,on,bg,l)=>`<button class="bcx-d ${on?"on":""}" ${at} aria-label="${l}" aria-pressed="${!!on}"><i style="background:${bg}"></i></button>`;
  const tile=(at,on,art,n,cls="")=>`<button class="bcx-t ${on?"on":""} ${cls}" ${at} aria-pressed="${!!on}">${art}<span>${n}</span></button>`;
  const mini=(cls,inn="",st="")=>`<i class="bcx-m ${cls}" style="--c:${cc};--f:${F[1]};${st}">${inn}</i>`, sec=(t,h,r="")=>`<section class="bcx-s"><h4>${t}${r}</h4>${h}</section>`, row=(h,k)=>`<div class="bcx-r" data-r="${k}">${h}</div>`;
  let body="";
  if(tab==="cv"){ const p0=pics[0]&&(()=>{ const o=parseIt(cf.pic&&own[cf.pic]?cf.pic:pics[0]); return o?pcImg(o.a,o.p,"f"):""; })(), up=bndUpGet(b.gid), im=u=>u?`<img src="${esc(u)}" alt="">`:"", on=ui.bcsCol==="sp"?"sp":"col";
    body=sec("封面",row(tile(att("st","lea"),cf.st==="lea",mini("t-"+cf.mat),"素面")+tile(att("st","pic"),cf.st==="pic",mini("",im(p0)),"我的卡")+tile(att("st","up"),cf.st==="up",mini(up?"":"add",up?im(up):"＋"),"自己的照片"),"st")
      +(cf.st==="pic"?(pics.length?`<div class="bcs-pics bcx-r" data-r="pic">${pics.map(c=>{ const o=parseIt(c); return `<button class="${(cf.pic||pics[0])===c?"on":""}" ${att("pic",c)}><img src="${esc(pcImg(o.a,o.p,"f"))}" alt=""></button>`; }).join("")}</div>`:`<p class="bcs-none">這本還沒有能放封面的卡</p>`):cf.st==="up"?`<label class="bcs-up">${up?"換一張照片":"選一張照片"}<input type="file" accept="image/*" id="bcsUp" hidden></label><p class="bcs-none">照片只存在這支手機</p>`:""))
     +(cf.st==="lea"?sec("材質",row([["pp","霧面 PP"],["lea","皮革"],["lin","布面"],["glo","亮面"]].map(([k,n])=>tile(att("mat",k),cf.mat===k,`<i class="bcx-w t-${k}" style="--c:${cc}"></i>`,n)).join(""),"mat")):"")
     +sec(cf.st==="lea"?`<button class="${on==="col"?"on":""}" data-a="bndColT" data-v="col">封面顏色</button><button class="${on==="sp"?"on":""}" data-a="bndColT" data-v="sp">書背顏色</button>`:"書背顏色",(k=>`<div class="bcx-r bcx-ds" data-r="${k}">${dot(att(k,""),!cf[k],k==="sp"?"linear-gradient(135deg,#9a96a3,#4b4853)":K.lea,"原本的")}${BND_COL.map(c=>dot(att(k,c),cf[k]===c,c,c)).join("")}</div>`)(cf.st==="lea"?on:"sp"))
     +sec("五金",row([["g","金"],["s","銀"],["r","玫瑰金"]].map(([k,n])=>tile(att("foil",k),cf.foil===k,`<i class="bcx-f" style="background:${foil(k)}"></i>`,n)).join(""),"foil"))
     +sec("裝飾",row(tile(att("cn",cf.cn?0:1),cf.cn,mini("t-"+cf.mat+" cn",`<u></u><u></u>`),"金屬包角")+tile(att("band",cf.band?0:1),cf.band,mini("t-"+cf.mat+" band",`<u></u>`),"綁帶")+(cf.st==="lea"?tile(att("sti",cf.sti?0:1),cf.sti,mini("t-"+cf.mat+" sti",`<u></u>`),"縫線"):""),"deco")); }
  else if(tab==="tx"){ const nm=esc(String(cf.txt||b.g.name).slice(0,9)), sw=`<button class="bcx-sw ${cf.nm?"on":""}" ${att("nm",cf.nm?0:1)} role="switch" aria-checked="${!!cf.nm}" aria-label="顯示文字"></button>`;
    body=sec("封面文字",`<input class="bcs-in" id="bcsTx" maxlength="18" placeholder="${esc(b.g.name)}" value="${esc(cf.txt||"")}">`,sw)
     +(cf.nm?sec("字體",row([["serif","襯線"],["sans","黑體"],["script","草寫"],["hand","手寫"]].map(([k,n])=>tile(att("font",k),cf.font===k,`<i class="bcx-a" style="font-family:${BND_FONT[k].replace(/"/g,"'")}">${nm}</i>`,n,"w")).join(""),"font"))
     +sec("顏色",row([["f",foil(cf.foil in BND_FOIL?cf.foil:"g"),"燙金"],["w","#fff","白"],["k","#1b1517","黑"]].map(([k,c,n])=>tile(att("tc",k),cf.tc===k,`<i class="bcx-f" style="background:${c}"></i>`,n)).join(""),"tc"))
     +sec("位置",row([["t","上"],["m","中"],["b","下"]].map(([k,n])=>tile(att("tpos",k),cf.tpos===k,mini("t-"+cf.mat+" tp "+k,`<u></u>`),n)).join(""),"tpos")):""); }
  else { const it=sel!=null&&cf.stk[sel], op=(v,p,n)=>`<button data-a="bndSkOp" data-v="${v}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${n}</button>`;
    body=(it?`<div class="bcx-op">${op("s-",'<circle cx="12" cy="12" r="8.5"/><path d="M8.500 12h7"/>',"縮小")}${op("s+",'<circle cx="12" cy="12" r="8.5"/><path d="M8.500 12h7M12 8.500v7"/>',"放大")}${op("r",'<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4"/>',"轉一下")}${op("c",'<path d="M12 4s6 6 6 10a6 6 0 0 1-12 0c0-4 6-10 6-10z"/>',"換色")}${op("del",'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>',"刪掉")}</div>`:cf.stk.length?`<p class="bcs-none">點封面上的貼紙可以縮放、旋轉</p>`:"")
     +sec("顏色",`<div class="bcx-r bcx-ds" data-r="sc">${Object.keys(BND_SC).map(c=>dot(`data-a="bndSkC" data-v="${c}"`,(ui.bcsSc||"f")===c,c==="f"?foil("g"):BND_SC[c],"顏色")).join("")}</div>`)
     +sec("點一下貼到封面",`<div class="bcs-stk">${Object.keys(BND_STK).map(k=>`<button data-a="bndSkAdd" data-v="${k}" aria-label="貼紙">${bndSk(k,ui.bcsSc||"f")}</button>`).join("")}</div>`); }
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet bcs bcx dk-keep-bnd" role="dialog" aria-label="封面">${BND_FOILDEF}<header class="bcx-h"><div class="bcs-seg">${[["cv","封面"],["tx","文字"],["sk","貼紙"]].map(([k,n])=>`<button class="${tab===k?"on":""}" data-a="bndCsT" data-v="${k}">${n}</button>`).join("")}</div><button class="bcx-ok" data-a="closeSheet">完成</button></header>
    <div class="bcx-b"><div class="bcs-pv" id="bcsPv">${bndBook(b,0,"div")}</div>${body}</div></div></div>`,"sheet");
  bndCvBind(b); }
/* 預覽上拖貼紙；文字輸入；上傳照片 */
function bndCvBind(b){ const pv=document.getElementById("bcsPv"); if(!pv) return; const cv=pv.querySelector(".bnd-cv");
  if(ui.bcsSel!=null){ const e=cv.querySelector(`[data-si="${ui.bcsSel}"]`); if(e) e.classList.add("sel"); }
  let d=null; cv.addEventListener("pointerdown",e=>{ const sk=e.target.closest(".bnd-sk"); if(!sk) return; e.preventDefault(); const r=cv.getBoundingClientRect(); d={el:sk,i:+sk.dataset.si,r,mv:0,x0:e.clientX,y0:e.clientY}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
  cv.addEventListener("pointermove",e=>{ if(!d) return; d.mv+=Math.abs(e.clientX-d.x0)+Math.abs(e.clientY-d.y0); d.x0=e.clientX; d.y0=e.clientY; const x=Math.max(0,Math.min(100,(e.clientX-d.r.left)/d.r.width*100)), y=Math.max(0,Math.min(100,(e.clientY-d.r.top)/d.r.height*100)); d.el.style.left=x+"%"; d.el.style.top=y+"%"; d.x=x; d.y=y; });
  const up=()=>{ if(!d) return; const q=d; d=null; const M=bndCvGet(), cf=bndCfg(b.gid), it=cf.stk[q.i]; if(!it) return; if(q.mv>4&&q.x!=null){ it.x=+q.x.toFixed(1); it.y=+q.y.toFixed(1); M[b.gid]=cf; S.set(BD_CV(),M); bndShelfUp(b); }
    if(q.mv<=4||ui.bcsSel!==q.i){ ui.bcsSel=q.i; ui.bcsT="sk"; bndCvRe(); } };
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  const tx=document.getElementById("bcsTx"); if(tx) tx.addEventListener("input",()=>{ const M=bndCvGet(), cf=bndCfg(b.gid); cf.txt=tx.value.trim(); M[b.gid]=cf; S.set(BD_CV(),M); pv.innerHTML=bndBook(b,0,"div"); bndShelfUp(b); bndCvBind2(b); });
  const fi=document.getElementById("bcsUp"); if(fi) fi.addEventListener("change",async()=>{ const f=fi.files&&fi.files[0]; if(!f) return; try{ const bl=await shrinkImg(f,700); const u=await new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(bl); }); localStorage.setItem(bndUpK(b.gid),u); }catch(e){ toast("照片存不進去，換一張小一點的"); return; } bndCvRe(); bndShelfUp(b); }); }
function bndCvBind2(b){ const pv=document.getElementById("bcsPv"); if(pv&&ui.bcsSel!=null){ const e=pv.querySelector(`[data-si="${ui.bcsSel}"]`); if(e) e.classList.add("sel"); } }
function bndCvRe(){ const q=()=>layer.querySelector(".bcx-b"), o=q(), y=o&&ui.bcsT0===(ui.bcsT||"cv")?o.scrollTop:0, X={}; ui.bcsT0=ui.bcsT||"cv"; layer.querySelectorAll(".bcx-r[data-r]").forEach(e=>{ X[e.dataset.r]=e.scrollLeft; }); bndCvSheet(); const n=q(); if(n){ n.closest(".sheet").style.animation="none"; n.scrollTop=y; layer.querySelectorAll(".bcx-r[data-r]").forEach(e=>{ if(X[e.dataset.r]!=null) e.scrollLeft=X[e.dataset.r]; }); } const sc0=layer.querySelector(".scrim"); if(sc0) sc0.style.animation="none"; }
function bndShelfUp(b){ const i=ui.bdI|0, el=document.querySelectorAll("#bdShelf .bnd-bk")[i]; if(!el) return; const t=el.style.transform, z=el.style.zIndex; el.outerHTML=bndBook(b,i); const n=document.querySelectorAll("#bdShelf .bnd-bk")[i]; if(n){ n.style.transform=t; n.style.zIndex=z; } }
function bndCfSet(k,v){ const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; const M=bndCvGet(), cf=bndCfg(b.gid); cf[k]=/^(nm|cn|band|sti)$/.test(k)?+v:v; M[b.gid]=cf; S.set(BD_CV(),M); bndCvRe(); bndShelfUp(b); }
function bndSkAct(a,v){ const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; const M=bndCvGet(), cf=bndCfg(b.gid), sel=ui.bcsSel;
  if(a==="add"){ if(cf.stk.length>=24){ toast("一本最多 24 張貼紙"); return; } cf.stk.push({k:v,c:ui.bcsSc||"f",x:50+(Math.random()*30-15|0),y:50+(Math.random()*30-15|0),s:18,r:0}); ui.bcsSel=cf.stk.length-1; }
  else if(a==="c"){ ui.bcsSc=v; if(sel!=null&&cf.stk[sel]&&0) cf.stk[sel].c=v; }
  else if(sel!=null&&cf.stk[sel]){ const x=cf.stk[sel]; if(v==="s+") x.s=Math.min(70,x.s+5); else if(v==="s-") x.s=Math.max(6,x.s-4); else if(v==="r") x.r=((x.r||0)+15)%360; else if(v==="c") x.c=ui.bcsSc||"f"; else if(v==="del"){ cf.stk.splice(sel,1); ui.bcsSel=null; } }
  M[b.gid]=cf; S.set(BD_CV(),M); bndCvRe(); bndShelfUp(b); }
function bndPocket(x){ if(x.e) return `<div class="bnd-pk e"><small>${esc(x.nm)}</small></div>`;
  const c=x.c, sl=c&&condOf(c).sl&&!condOf(c).out;
  return `<div class="bnd-pk"><button class="cb-it bnd-c ${sl?"slv sl"+condOf(c).sl:""}" data-a="bndCard" data-v="${x.cid}" data-s="${c?c.id:""}">${itemFace(x.cid)}${c?condFx(c):""}${x.mg?`<em class="bnd-mg">×${x.mg}</em>`:""}</button></div>`; }
function bndPage(pg,k,b){ b=b||(ui.bdB||[]).find(x=>x.gid===ui.bdG)||{}; if(!pg) return `<div class="bnd-pg blank" data-k="${k}"><div class="bnd-f"><div class="bnd-rg">${"<i></i>".repeat(4)}</div></div><div class="bnd-b"></div></div>`;
  const sl=[...pg.sl]; while(sl.length<9) sl.push(null);
  return `<div class="bnd-pg" data-k="${k}"><div class="bnd-f"><div class="bnd-rg">${"<i></i>".repeat(4)}</div><div class="bnd-gr">${sl.map(x=>x?bndPocket(x):`<div class="bnd-pk z"></div>`).join("")}</div>${bdcLayer(bdcKey(b,pg,"f"))}</div><div class="bnd-b"><div class="bnd-gr">${[0,1,2].map(r=>[2,1,0].map(c=>{ const x=sl[r*3+c]; return x&&!x.e?`<div class="bnd-pk bk"><span class="cb-it bnd-c">${itemBack(x.cid)}</span></div>`:`<div class="bnd-pk z"></div>`; }).join("")).join("")}</div>${bdcLayer(bdcKey(b,pg,"b"))}</div></div>`; }   /* 12/14 九宮格袋子的背面＝看得到卡背（左右相反） */
function bndHtml(al,own,prev){ const B=bndData(al,own,prev); ui.bdB=B; if(!B.length) return "";
  const gi=B.findIndex(b=>b.gid===ui.bdG);
  if(gi>=0){ const b=B[gi], P=bndPages(b), pi=Math.max(0,Math.min(P.length-1,ui.bdP|0)); ui.bdP=pi; const K=bndCol(b);
    return `<div class="bnd bnd-o dk-keep-bnd ${ui.bdMode==="stick"?"bdc-stick":""}" data-noswipe id="bd" style="--bg:${K.bg};--lea:${bndCfg(b.gid).mat==="pp"?"#e4e3e8":(bndCfg(b.gid).col||K.lea)}"><div class="bnd-top"><button class="bnd-x" data-a="bndClose">闔上</button><b>${esc(b.g.name)}</b><span class="bnd-pn"><button data-a="bndPg" data-v="-1" aria-label="上一頁" ${pi<=0?"disabled":""}>‹</button><span id="bdPn">${pi+1} / ${P.length}</span><button data-a="bndPg" data-v="1" aria-label="下一頁" ${pi>=P.length-1?"disabled":""}>›</button></span></div>
      <div class="bnd-cap"><span id="bdCap">${esc(P[pi].a.title)}</span><button class="bnd-mgt" data-a="bndMg">${bndMg()?"同款展開":"同款合併"}</button></div><div class="bnd-stage" id="bndStage"><div class="bnd-desk"></div></div>
      <div class="bnd-tabs">${b.secs.map((s,si)=>`<button class="${P[pi].si===si?"on":""}" data-a="bndGo" data-v="${P.findIndex(p=>p.si===si)}">${esc(s.a.title)}</button>`).join("")}</div>
      ${bdcDock()}<p class="bnd-tip">${ui.bdMode==="stick"?"點素材貼到右頁・拖動貼紙移位置・可以拖到頁面外面":ui.bdMode==="orbit"?"拖動轉書・＋－放大縮小・正面回到原來的角度":"左右拖動翻頁・點卡片拿出來看"}</p></div>`; }
  const ci=Math.max(0,Math.min(B.length-1,ui.bdI|0)), K=bndCol(B[ci]);
  return `<div class="bnd bnd-s dk-keep-bnd" data-noswipe id="bd" style="--bg:${K.bg}"><div class="bnd-shelf" id="bdShelf"><div class="bnd-trk" id="bdTrk">${B.map((b,i)=>bndBook(b,i)).join("")}</div></div>
    <div class="bnd-meta" id="bdMeta"></div><div class="bnd-acts"><button class="bnd-ic" data-a="bdOpenC" aria-label="打開"><span class="bnd-icc"><svg viewBox="0 0 24 24"><path d="M3 5.5C5.8 4.6 8.9 4.8 12 6.6c3.1-1.8 6.2-2 9-1.1v13c-2.8-.9-5.9-.7-9 1.1-3.1-1.8-6.2-2-9-1.1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 6.6v12.9" stroke="currentColor" stroke-width="1.7"/></svg></span><small>打開</small></button><button class="bnd-ic" data-a="bdCv" aria-label="裝飾封面"><span class="bnd-icc"><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L15.6 5a2.2 2.2 0 0 1 3.1 0l.3.3a2.2 2.2 0 0 1 0 3.1L8.6 18.8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.8 6.8l3.4 3.4" stroke="currentColor" stroke-width="1.7"/></svg></span><small>裝飾封面</small></button></div></div>`; }
const bndMetaTxt=b=>`<b>${esc(b.g.name)}</b><small>${b.secs.length} 張專輯・收集 ${b.have} / ${b.tot}${b.have>=b.tot?"・畢業":""}</small>`;
/* 畫面出來後接上手勢 */
function bndInit(){ const bd=document.getElementById("bd"); if(!bd||bd.dataset.on) return; bd.dataset.on="1";
  if(bd.classList.contains("bnd-s")){ bndShelf(); return; }
  bndStage(ui.bdOpening?1:0); ui.bdOpening=0; }
/* 內頁：前一頁（翻在左邊）、這頁、下一頁疊在一起 */
function bndStage(cover){ const st=document.getElementById("bndStage"), b=(ui.bdB||[]).find(x=>x.gid===ui.bdG); if(!st||!b) return; const P=bndPages(b), i=Math.max(0,Math.min(P.length-1,ui.bdP|0)); ui.bdP=i;   /* 12/17 頁數一定夾在範圍內（以前會翻到「4 / 3」空白頁） */
  st.innerHTML=`<div class="bdc-orb" style="transform:${bdcTf({x:0,y:0,z:1,...(ui.bdOrb||{})})}"><div class="bnd-desk"></div><div class="bnd-stack"></div><div class="bnd-bind"></div>${bndPage(P[i+1],"nx",b)}${bndPage(P[i],"cur",b)}${i>0?bndPage(P[i-1],"pv",b):""}${cover?`<div class="bnd-pg bnd-cvp" data-k="cv"><div class="bnd-f">${bndBook(b,0).replace(/^<button/,"<div").replace(/<\/button>$/,"</div>")}</div><div class="bnd-b bnd-in"></div></div>`:""}</div>`; bdcBind(st); st.classList.toggle("bdc-orbon",ui.bdMode==="orbit"); st.style.setProperty("--stk",String(Math.min(14,P.length-i-1)));
  const pn=document.getElementById("bdPn"), cp=document.getElementById("bdCap"); bndPmSet(b.gid,i); if(pn) pn.textContent=`${i+1} / ${P.length}`; document.querySelectorAll('[data-a="bndPg"]').forEach(x=>{ x.disabled=+x.dataset.v<0?i<=0:i>=P.length-1; }); if(cp) cp.textContent=P[i].a.title;
  document.querySelectorAll(".bnd-tabs button").forEach(x=>x.classList.toggle("on",+x.dataset.v===P.findIndex(p=>p.si===P[i].si)));
  const cur=st.querySelector('[data-k="cur"]'), pv=st.querySelector('[data-k="pv"]'), cv=st.querySelector('[data-k="cv"]');
  if(cv){ const z=bndZoom(st,1); requestAnimationFrame(()=>requestAnimationFrame(()=>{ cv.style.transition="transform .85s cubic-bezier(.3,.1,.2,1)"; cv.style.transform="rotateY(-180deg)";
      setTimeout(()=>{ z(0); setTimeout(()=>cv.remove(),560); },900); })); }
  if(st.dataset.on) return; st.dataset.on="1";
  let d=null; const W=()=>st.clientWidth||300;
  st.addEventListener("pointerdown",e=>{ if(st.querySelector(".bnd-cvp")||(ui.bdMode&&ui.bdMode!=="turn")||st._busy>performance.now()) return; d={x:e.clientX,y:e.clientY,t:performance.now(),mv:0,dir:0}; ui.bdMoved=0; });
  st.addEventListener("pointermove",e=>{ if(!d) return; const dx=e.clientX-d.x, dy=e.clientY-d.y; if(!d.dir){ if(Math.abs(dx)<8&&Math.abs(dy)<8) return; if(Math.abs(dy)>Math.abs(dx)){ d=null; return; } d.dir=dx<0?1:-1; ui.bdMoved=1; try{ st.setPointerCapture(e.pointerId); }catch(_){} }
    const P2=bndPages((ui.bdB||[]).find(x=>x.gid===ui.bdG)||b), i2=ui.bdP|0; if(d.dir>0&&i2>=P2.length-1||d.dir<0&&i2<=0){ d.lim=1; return; }   /* 12/17 用最新的卡冊算頁數（合併同款、抽到新卡後頁數會變；以前用的是第一次打開時的舊頁數，最後一頁還能往後翻） */
    const pg=st.querySelector(`[data-k="${d.dir>0?"cur":"pv"}"]`); if(!pg) return; d.pg=pg; pg.style.transition="none";
    const k=Math.max(0,Math.min(1,Math.abs(dx)/W()*1.15)); d.k=d.dir>0?(dx<0?k:0):(dx>0?k:0); d.a=d.dir>0?-180*d.k:-180+180*d.k; pg.style.transform=`rotateY(${d.a}deg)`; bndShade(pg,d.a); });
  const end=e=>{ if(!d) return; const x=d; d=null; if(!x.pg||x.lim) return; const fast=performance.now()-x.t<280&&x.k>.08, go=x.k>.4||fast;
    bndFlip(x.pg,x.dir,go); };
  st.addEventListener("pointerup",end); st.addEventListener("pointercancel",end); }
function bndShade(pg,a){ const s=Math.sin(Math.abs(a)*Math.PI/180); pg.style.setProperty("--sh",(s*.35).toFixed(3)); }
function bndFlip(pg,dir,go){ const stg=document.getElementById("bndStage"); if(stg) stg._busy=performance.now()+520; const to=dir>0?(go?-180:0):(go?0:-180); pg.style.transition="transform .45s cubic-bezier(.25,.1,.25,1)"; pg.style.transform=`rotateY(${to}deg)`; pg.style.setProperty("--sh",0);
  setTimeout(()=>{ if(go){ const b=(ui.bdB||[]).find(x=>x.gid===ui.bdG), n=b?bndPages(b).length:1; ui.bdP=Math.max(0,Math.min(n-1,(ui.bdP|0)+dir)); sfx&&sfxOn()&&sfx("flip"); bndStage(0); } },460); }
function bndGo(n){ const b=(ui.bdB||[]).find(x=>x.gid===ui.bdG); if(!b) return; const P=bndPages(b), cur=ui.bdP|0; if(n===cur) return;
  const st=document.getElementById("bndStage"), pg=st&&st.querySelector('[data-k="cur"]');
  if(st&&st._busy>performance.now()) return; if(st) st._busy=performance.now()+620;   /* 12/17 翻頁動畫還沒結束就不接新的翻頁（以前連續滑會一次跳兩三頁） */
  if(n>cur&&pg){ const nx=st.querySelector('[data-k="nx"]'); if(nx) nx.outerHTML=bndPage(P[n],"nx",b); pg.style.transition="transform .55s cubic-bezier(.25,.1,.25,1)"; pg.style.transform="rotateY(-180deg)"; setTimeout(()=>{ ui.bdP=n; bndStage(0); },560); return; }
  ui.bdP=n; bndStage(0); }
function bndOpen(i){ const B=ui.bdB||[], b=B[i]; if(!b) return; const el=document.querySelectorAll(".bnd-bk")[i];
  ui.bdI=i; ui.bdG=b.gid; ui.bdP=+bndPmGet()[b.gid]||0; ui.bdOpening=1; if(el) el.classList.add("lift"); setTimeout(render,el?220:0); }
function bndClose(){ const st=document.getElementById("bndStage"), b=(ui.bdB||[]).find(x=>x.gid===ui.bdG);
  const fin=()=>{ ui.bdG=null; ui.bdShut=1; ui.bdMode="turn"; ui.bdcSel=null; ui.bdOrb=null; render(); };
  if(!st||!b) return fin(); st.insertAdjacentHTML("beforeend",`<div class="bnd-pg bnd-cvp" data-k="cv" style="transform:rotateY(-178deg)"><div class="bnd-f">${bndBook(b,0).replace(/^<button/,"<div").replace(/<\/button>$/,"</div>")}</div><div class="bnd-b bnd-in"></div></div>`);
  const cv=st.lastElementChild, z=bndZoom(st,0); z(1); setTimeout(()=>{ cv.style.transition="transform .8s cubic-bezier(.3,.1,.2,1)"; cv.style.transform="rotateY(0deg)"; },520); setTimeout(fin,1380); }
/* 整本攤開放得下：以書脊為中心縮成一半、往右移半頁 → 左邊是翻開的封面、右邊是內頁 */
function bndZoom(st,on){ const set=v=>{ st.style.transform=v?"translateX(50%) scale(.5)":""; if(v) st.classList.add("zm"); else setTimeout(()=>st.classList.remove("zm"),600); };   /* zm：開書／闔書攤開時不裁切 */ st.style.transformOrigin="0 50%"; st.style.transition="none"; set(on); void st.offsetWidth; return v=>{ st.style.transition="transform .55s cubic-bezier(.3,.1,.2,1)"; set(v); }; }
function bndCard(t){ if(ui.bdMoved){ ui.bdMoved=0; return; } if(ui.bdMode&&ui.bdMode!=="turn") return; const cid=t.dataset.v, sid=t.dataset.s||""; t.classList.add("pull"); sfxOn()&&sfx("flip");
  setTimeout(()=>{ ui.cvSid=sid; openCardView(cid); t.classList.add("gone");   /* 12/14 拿出來看的時候那一格是空的；關掉時卡片從上面插回袋子 */
    const w=setInterval(()=>{ if(layer.querySelector(".ph-view")) return; clearInterval(w); if(!t.isConnected) return; t.classList.remove("gone"); void t.offsetWidth; t.classList.remove("pull"); sfxOn()&&sfx("flip"); },150); },460); }
function bndCvTg(){ ui.bcsT="cv"; ui.bcsSel=null; return bndCvSheet(); const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; if(!bndCoverImg(b)){ toast("要先有一張有照片的卡，才能做照片封面"); return; } const M=bndCvGet(); M[b.gid]=M[b.gid]==="pic"?"lea":"pic"; S.set(BD_CV(),M);
  const el=document.querySelectorAll(".bnd-bk")[ui.bdI|0]; if(el){ el.outerHTML=bndBook(b,ui.bdI|0); const sh=document.getElementById("bdShelf"); sh&&sh.dispatchEvent(new Event("scroll")); } }

/* 12/10 書櫃改自己做的輪播（不用原生捲動）：手指拖到哪書就跟到哪，放開用彈簧滑到下一本；全部只動 transform，舊 iPhone 也順 */
function bndShelf(){ const sh=document.getElementById("bdShelf"), tr=document.getElementById("bdTrk"), B=ui.bdB||[]; if(!sh||!tr) return; const N=B.length;
  let i=Math.max(0,Math.min(N-1,ui.bdI|0)), x=0, d=null, raf=0;
  const bks=()=>[...tr.children], dims=()=>{ const b=bks()[0], W=sh.clientWidth, bw=b?b.offsetWidth:200, gap=Math.round(bw*.08); return {W,bw,gap,step:bw+gap}; };
  const posOf=k=>{ const D=dims(); return D.W/2-D.bw/2-k*D.step; };
  const paint=()=>{ const D=dims(); tr.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`; bks().forEach((el,k)=>{ const c=(x+k*D.step+D.bw/2-D.W/2)/D.step, a=Math.min(1,Math.abs(c)); el.style.transform=`translateZ(0) scale(${(1-.16*a).toFixed(3)})`; el.style.opacity=String(1-.35*Math.min(1,Math.max(0,Math.abs(c)-.6))); el.style.zIndex=String(100-Math.round(a*50)); }); };
  const meta=()=>{ const b=B[i]; if(!b) return; ui.bdI=i; const bd=document.getElementById("bd"), m=document.getElementById("bdMeta"); if(bd) bd.style.setProperty("--bg",bndCol(b).bg); if(m) m.innerHTML=bndMetaTxt(b); };
  const anim=(to,ms)=>{ cancelAnimationFrame(raf); const x0=x, t0=performance.now(); const f=now=>{ const k=Math.min(1,(now-t0)/ms), e=1-Math.pow(1-k,3); x=x0+(to-x0)*e; paint(); if(k<1) raf=requestAnimationFrame(f); }; raf=requestAnimationFrame(f); };
  const go=k=>{ i=Math.max(0,Math.min(N-1,k)); meta(); anim(posOf(i),420); };
  bndShelf.go=go; tr.style.display="flex"; x=posOf(i); paint(); meta();
  if(ui.bdShut){ ui.bdShut=0; const el=bks()[i]; if(el){ el.classList.add("shut"); setTimeout(()=>el.classList.remove("shut"),40); } }
  sh.addEventListener("pointerdown",e=>{ cancelAnimationFrame(raf); d={x0:e.clientX,y0:e.clientY,b:x,t:performance.now(),lx:e.clientX,lt:performance.now(),v:0,dir:0}; ui.bdShMv=0; });
  sh.addEventListener("pointermove",e=>{ if(!d) return; const dx=e.clientX-d.x0, dy=e.clientY-d.y0; if(!d.dir){ if(Math.abs(dx)<6&&Math.abs(dy)<6) return; if(Math.abs(dy)>Math.abs(dx)){ d=null; return; } d.dir=1; ui.bdShMv=1; try{ sh.setPointerCapture(e.pointerId); }catch(_){} }
    const now=performance.now(); d.v=(e.clientX-d.lx)/Math.max(1,now-d.lt); d.lx=e.clientX; d.lt=now; let nx=d.b+dx; const lo=posOf(N-1), hi=posOf(0); if(nx>hi) nx=hi+(nx-hi)*.35; if(nx<lo) nx=lo+(nx-lo)*.35; x=nx; cancelAnimationFrame(raf); raf=requestAnimationFrame(paint); });
  const up=()=>{ if(!d) return; const q=d; d=null; if(!q.dir){ return; } const D=dims(); let k=Math.round((posOf(0)-x)/D.step); if(Math.abs(q.v)>.35) k=Math.round((posOf(0)-q.b)/D.step)-(q.v>0?1:-1); go(k); };
  sh.addEventListener("pointerup",up); sh.addEventListener("pointercancel",up);
  addEventListener("resize",()=>{ if(document.getElementById("bdTrk")===tr){ x=posOf(i); paint(); } }); }

document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="bndPg"],[data-a="bndMg"]'); if(!t) return; e.stopPropagation();
  if(t.dataset.a==="bndMg"){ try{ localStorage.setItem(acK("hc_bndmg"),bndMg()?"0":"1"); }catch(_){} render(); return; }   /* 12/15 不再跳回第 1 頁：停在原本頁數（合併後頁數變少就停在最後一頁） */
  const b=(ui.bdB||[]).find(x=>x.gid===ui.bdG), st=document.getElementById("bndStage"); if(!b||!st) return; const P=bndPages(b), i=ui.bdP|0, d=+t.dataset.v;
  if(d>0&&i<P.length-1) bndGo(i+1); else if(d<0&&i>0){ const pv=st.querySelector('[data-k="pv"]'); if(pv) bndFlip(pv,-1,true); } },true);
