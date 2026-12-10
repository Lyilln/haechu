/* ===== 12/10 卡冊改成真的一本卡冊（照 Paper App 的書櫃手感） =====
   ・書櫃：一個團／藝人一本，左右滑換本，中間那本最大、旁邊露一截；背景跟著封面顏色變
   ・封面兩種：皮革燙金（預設）／照片（用自己的第一張卡）；「換封面」切換，存在自己帳號
   ・打開：封面往左翻開 → 九宮格內頁（金色活頁環、透明袋）；手指左右拖就翻頁，紙真的轉過去
   ・每張專輯從新的一頁開始；沒拿到的卡留空格
   ・點卡：卡從袋子往上抽出來 → 跟原本一樣的大圖（點卡面套／拿卡套） */
const BD_CV=()=>acK("daisuki_bdcv"), bndCvGet=()=>S.get(BD_CV(),{})||{};
const bndDk=(h,k)=>{ const n=parseInt(String(h).replace("#","").slice(0,6),16); if(isNaN(n)) return "#3b2230"; const f=c=>Math.round(c*k); return `rgb(${f(n>>16&255)},${f(n>>8&255)},${f(n&255)})`; };
/* 一個團的所有格子：[{a, title, slots:[{cid,c,it,p}|{e:1,nm}]}] */
function bndData(al,own,prev){ const by={}, ser=getSerials();
  al.forEach(a=>{ const its=[...a.vers.filter(v=>(v.inc||[]).some(it=>(it.pool||[]).length)).flatMap(v=>v.inc.filter(it=>(it.pool||[]).length)),
      ...(a.ex||[]).filter(e=>(!EXR[e.rule]||!EXR[e.rule].st||storeOf(e.store))&&mcShowIt(a,e,own))];
    const slots=[]; let have=0, tot=0;
    its.forEach(it=>(it.pool||[]).forEach(p=>{ const cid=`it|${a.id}|${it.id}|${p.id}`, n=own[cid]||0, m=MEMBERS[p.mid]; tot++;
      if(n){ have++; const cs=prev?[]:(ser[cid]||[]).slice().sort((x,y)=>(x.n||1e9)-(y.n||1e9)); for(let i=0;i<n;i++) slots.push({cid,c:cs[i]||null,it,p}); }
      else slots.push({e:1,nm:(m?m.name:"")+(p.sp?" ✦":""),it}); }));
    if(!slots.length) return; const g=by[a.gid]||(by[a.gid]={gid:a.gid,g:groupOf(a.gid),secs:[],have:0,tot:0}); g.secs.push({a,slots}); g.have+=have; g.tot+=tot; });
  return Object.values(by).filter(x=>x.g); }
function bndPages(b){ const P=[]; b.secs.forEach((s,si)=>{ for(let i=0;i<s.slots.length;i+=9) P.push({si,a:s.a,sl:s.slots.slice(i,i+9),first:!i}); }); return P; }
const bndCol=b=>{ const C=GRADS[(b.g.g||0)%GRADS.length]; return {c0:C[0],c1:C[1],lea:bndDk(C[1],.42),bg:bndDk(C[0],.3)}; };
function bndCoverImg(b){ for(const s of b.secs) for(const x of s.slots) if(!x.e){ const o=parseIt(x.cid); const u=o&&pcImg(o.a,o.p,"f"); if(u) return u; } return ""; }
/* 12/10 封面自己選：材質、顏色、照片（從自己的卡裡挑）、燙金色、書背色、裝飾（燙金字、包角、綁帶、縫線） */
const BND_COL=["#4a2140","#5b1f2e","#2b2d52","#1f3d3a","#3a2a1e","#1c1c22","#6b4a7a","#8a5a6a","#2f4f6f","#c9b8a6","#e8dccf","#9a3b3b"];
const BND_FOIL={g:["#fff4d6","#dcb46c","#9f793a"],s:["#ffffff","#c9ced8","#7d8594"],r:["#ffe6e0","#e4a99a","#a8665a"]};
function bndCfg(gid){ const v=bndCvGet()[gid]; const d={st:"lea",mat:"lea",col:"",sp:"",pic:"",foil:"g",nm:1,cn:1,band:1,sti:1}; if(v==="pic") return {...d,st:"pic"}; return v&&typeof v==="object"?{...d,...v}:d; }
const bndLum=h=>{ const n=parseInt(String(h).slice(1),16); return isNaN(n)?0:((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255; };
function bndBook(b,i,tag){ const K=bndCol(b), cf=bndCfg(b.gid), pc=cf.pic&&(getCards()[cf.pic])?(()=>{ const o=parseIt(cf.pic); return o?pcImg(o.a,o.p,"f"):""; })():"", im=cf.st==="pic"?(pc||bndCoverImg(b)):"", st=im?"pic":"lea", F=BND_FOIL[cf.foil]||BND_FOIL.g, col=cf.col||K.lea, lt=bndLum(col)>.6;
  const T=tag||"button";
  return `<${T} class="bnd-bk ${st} m-${cf.mat}${lt?" lt":""}" ${T==="button"?`data-a="bdTap" data-i="${i}"`:""} style="--lea:${col};--c0:${cf.sp||K.c0};--sp:${cf.sp||"transparent"};--f1:${F[0]};--f2:${F[1]};--f3:${F[2]}" aria-label="${esc(b.g.name)} 卡冊">
    <span class="bnd-pe"></span><span class="bnd-cv">${st==="pic"?`<img src="${esc(im)}" alt="">`:""}${cf.sti&&st!=="pic"?`<i class="bnd-st"></i>`:""}${cf.nm?`<b class="bnd-nm">${esc(b.g.name)}</b>${st!=="pic"?`<i class="bnd-ln"></i><small class="bnd-ct">${b.have>=b.tot?"COMPLETE":`${b.have} / ${b.tot}`}</small>`:""}`:""}${cf.cn?`<i class="bnd-cn t"></i><i class="bnd-cn b"></i>`:""}${cf.band?`<i class="bnd-band"></i>`:""}</span><span class="bnd-spn${cf.sp?" c":""}"></span></${T}>`; }
function bndCvSheet(){ const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; const cf=bndCfg(b.gid), own=getCards(), pics=[]; b.secs.forEach(s=>s.slots.forEach(x=>{ if(x.e||pics.includes(x.cid)||!own[x.cid]) return; const o=parseIt(x.cid); if(o&&pcImg(o.a,o.p,"f")) pics.push(x.cid); }));
  const sw=(k,v,on,st)=>`<button class="bcs-sw ${on?"on":""}" data-a="bndCf" data-k="${k}" data-v="${v}" style="${st}" aria-label="${k}"></button>`;
  const tg=(k,n)=>`<button class="bcs-tg ${cf[k]?"on":""}" data-a="bndCf" data-k="${k}" data-v="${cf[k]?0:1}">${n}</button>`;
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet bcs dk-keep-bnd" role="dialog" aria-label="換封面"><div class="bcs-pv">${bndBook(b,0,"div")}</div>
    <div class="bcs-seg"><button class="${cf.st!=="pic"?"on":""}" data-a="bndCf" data-k="st" data-v="lea">素面</button><button class="${cf.st==="pic"?"on":""}" data-a="bndCf" data-k="st" data-v="pic">照片</button></div>
    ${cf.st==="pic"?`<h4>選一張自己的卡當封面</h4>${pics.length?`<div class="bcs-pics">${pics.map(c=>{ const o=parseIt(c); return `<button class="${(cf.pic||pics[0])===c?"on":""}" data-a="bndCf" data-k="pic" data-v="${c}"><img src="${esc(pcImg(o.a,o.p,"f"))}" alt=""></button>`; }).join("")}</div>`:`<p class="bcs-none">這本卡冊裡還沒有有照片的卡</p>`}`
    :`<h4>材質</h4><div class="bcs-row">${[["lea","皮革"],["lin","布面"],["glo","亮面"]].map(([k,n])=>`<button class="bcs-tg ${cf.mat===k?"on":""}" data-a="bndCf" data-k="mat" data-v="${k}">${n}</button>`).join("")}</div>
      <h4>封面顏色</h4><div class="bcs-row">${sw("col","",!cf.col,`background:${bndCol(b).lea}`)}${BND_COL.map(c=>sw("col",c,cf.col===c,`background:${c}`)).join("")}</div>`}
    <h4>書背顏色</h4><div class="bcs-row">${sw("sp","",!cf.sp,"background:linear-gradient(135deg,#888,#444)")}${BND_COL.map(c=>sw("sp",c,cf.sp===c,`background:${c}`)).join("")}</div>
    <h4>燙金</h4><div class="bcs-row">${[["g","金"],["s","銀"],["r","玫瑰金"]].map(([k,n])=>`<button class="bcs-tg ${cf.foil===k?"on":""}" data-a="bndCf" data-k="foil" data-v="${k}">${n}</button>`).join("")}</div>
    <h4>裝飾</h4><div class="bcs-row">${tg("nm","名字")}${tg("cn","金屬包角")}${tg("band","綁帶")}${cf.st!=="pic"?tg("sti","縫線"):""}</div>
    <button class="btn btn-main btn-block bcs-ok" data-a="closeSheet">完成</button></div></div>`,"sheet"); }
function bndCfSet(k,v){ const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; const M=bndCvGet(), cf=bndCfg(b.gid); cf[k]=/^(nm|cn|band|sti)$/.test(k)?+v:v; M[b.gid]=cf; S.set(BD_CV(),M);
  const sc=layer.querySelector(".sheet.bcs"), y=sc?sc.scrollTop:0; bndCvSheet(); const s2=layer.querySelector(".sheet.bcs"); if(s2){ s2.style.animation="none"; s2.scrollTop=y; } const sc0=layer.querySelector(".scrim"); if(sc0) sc0.style.animation="none";
  const el=document.querySelectorAll("#bdShelf .bnd-bk")[ui.bdI|0]; if(el){ const t=el.style.transform, z=el.style.zIndex; el.outerHTML=bndBook(b,ui.bdI|0); const n=document.querySelectorAll("#bdShelf .bnd-bk")[ui.bdI|0]; if(n){ n.style.transform=t; n.style.zIndex=z; } } }
function bndPocket(x){ if(x.e) return `<div class="bnd-pk e"><small>${esc(x.nm)}</small></div>`;
  const c=x.c, sl=c&&condOf(c).sl&&!condOf(c).out;
  return `<div class="bnd-pk"><button class="cb-it bnd-c ${sl?"slv sl"+condOf(c).sl:""}" data-a="bndCard" data-v="${x.cid}" data-s="${c?c.id:""}">${itemFace(x.cid)}${c?condFx(c):""}</button></div>`; }
function bndPage(pg,k){ if(!pg) return `<div class="bnd-pg blank" data-k="${k}"><div class="bnd-f"><div class="bnd-rg">${"<i></i>".repeat(4)}</div></div><div class="bnd-b"></div></div>`;
  const sl=[...pg.sl]; while(sl.length<9) sl.push(null);
  return `<div class="bnd-pg" data-k="${k}"><div class="bnd-f"><div class="bnd-rg">${"<i></i>".repeat(4)}</div><div class="bnd-gr">${sl.map(x=>x?bndPocket(x):`<div class="bnd-pk z"></div>`).join("")}</div></div><div class="bnd-b"><div class="bnd-gr">${"<div class='bnd-pk z'></div>".repeat(9)}</div></div></div>`; }
function bndHtml(al,own,prev){ const B=bndData(al,own,prev); ui.bdB=B; if(!B.length) return "";
  const gi=B.findIndex(b=>b.gid===ui.bdG);
  if(gi>=0){ const b=B[gi], P=bndPages(b), pi=Math.max(0,Math.min(P.length-1,ui.bdP|0)); ui.bdP=pi; const K=bndCol(b);
    return `<div class="bnd bnd-o dk-keep-bnd" data-noswipe id="bd" style="--bg:${K.bg};--lea:${bndCfg(b.gid).col||K.lea}"><div class="bnd-top"><button class="bnd-x" data-a="bndClose">闔上</button><b>${esc(b.g.name)}</b><span id="bdPn">${pi+1} / ${P.length}</span></div>
      <div class="bnd-cap" id="bdCap">${esc(P[pi].a.title)}</div><div class="bnd-stage" id="bndStage"><div class="bnd-desk"></div></div>
      <div class="bnd-tabs">${b.secs.map((s,si)=>`<button class="${P[pi].si===si?"on":""}" data-a="bndGo" data-v="${P.findIndex(p=>p.si===si)}">${esc(s.a.title)}</button>`).join("")}</div>
      <p class="bnd-tip">左右拖動翻頁・點卡片拿出來看</p></div>`; }
  const ci=Math.max(0,Math.min(B.length-1,ui.bdI|0)), K=bndCol(B[ci]);
  return `<div class="bnd bnd-s dk-keep-bnd" data-noswipe id="bd" style="--bg:${K.bg}"><div class="bnd-shelf" id="bdShelf">${B.map((b,i)=>bndBook(b,i)).join("")}</div>
    <div class="bnd-meta" id="bdMeta"></div><div class="bnd-acts"><button class="btn btn-main" data-a="bdOpenC">打開</button><button class="btn btn-soft" data-a="bdCv">換封面</button></div></div>`; }
const bndMetaTxt=b=>`<b>${esc(b.g.name)}</b><small>${b.secs.length} 張專輯・收集 ${b.have} / ${b.tot}${b.have>=b.tot?"・畢業":""}</small>`;
/* 畫面出來後接上手勢 */
function bndInit(){ const bd=document.getElementById("bd"); if(!bd||bd.dataset.on) return; bd.dataset.on="1";
  if(bd.classList.contains("bnd-s")){ const sh=document.getElementById("bdShelf"), B=ui.bdB||[]; let bk=[...sh.children];
    const upd=()=>{ bk=[...sh.children]; const r=sh.getBoundingClientRect(), cx=r.left+r.width/2; let best=0, bd0=1e9;
      bk.forEach((el,i)=>{ const q=el.getBoundingClientRect(), d=(q.left+q.width/2-cx)/r.width; el.style.transform=`translateZ(0) scale(${(1-Math.min(.16,Math.abs(d)*.3)).toFixed(3)})`; el.style.zIndex=String(100-Math.round(Math.abs(d)*50)); if(Math.abs(d)<bd0){ bd0=Math.abs(d); best=i; } });
      if(best!==ui.bdI||!document.getElementById("bdMeta").innerHTML){ ui.bdI=best; const b=B[best]; if(b){ bd.style.setProperty("--bg",bndCol(b).bg); document.getElementById("bdMeta").innerHTML=bndMetaTxt(b); } } };
    const el0=bk[Math.max(0,Math.min(bk.length-1,ui.bdI|0))]; if(el0) sh.scrollLeft=el0.offsetLeft-(sh.clientWidth-el0.offsetWidth)/2;
    let rq=0; sh.addEventListener("scroll",()=>{ if(rq) return; rq=requestAnimationFrame(()=>{ rq=0; upd(); }); },{passive:true}); upd();
    if(ui.bdShut){ const el=bk[ui.bdI|0]; ui.bdShut=0; if(el){ el.classList.add("shut"); setTimeout(()=>el.classList.remove("shut"),40); } }
    return; }
  bndStage(ui.bdOpening?1:0); ui.bdOpening=0; }
/* 內頁：前一頁（翻在左邊）、這頁、下一頁疊在一起 */
function bndStage(cover){ const st=document.getElementById("bndStage"), b=(ui.bdB||[]).find(x=>x.gid===ui.bdG); if(!st||!b) return; const P=bndPages(b), i=ui.bdP|0;
  st.innerHTML=`<div class="bnd-desk"></div><div class="bnd-bind"></div>${bndPage(P[i+1],"nx")}${bndPage(P[i],"cur")}${i>0?bndPage(P[i-1],"pv"):""}${cover?`<div class="bnd-pg bnd-cvp" data-k="cv"><div class="bnd-f">${bndBook(b,0).replace(/^<button/,"<div").replace(/<\/button>$/,"</div>")}</div><div class="bnd-b bnd-in"></div></div>`:""}`;
  const pn=document.getElementById("bdPn"), cp=document.getElementById("bdCap"); if(pn) pn.textContent=`${i+1} / ${P.length}`; if(cp) cp.textContent=P[i].a.title;
  document.querySelectorAll(".bnd-tabs button").forEach(x=>x.classList.toggle("on",+x.dataset.v===P.findIndex(p=>p.si===P[i].si)));
  const cur=st.querySelector('[data-k="cur"]'), pv=st.querySelector('[data-k="pv"]'), cv=st.querySelector('[data-k="cv"]');
  if(cv){ const z=bndZoom(st,1); requestAnimationFrame(()=>requestAnimationFrame(()=>{ cv.style.transition="transform .85s cubic-bezier(.3,.1,.2,1)"; cv.style.transform="rotateY(-180deg)";
      setTimeout(()=>{ z(0); setTimeout(()=>cv.remove(),560); },900); })); }
  if(st.dataset.on) return; st.dataset.on="1";
  let d=null; const W=()=>st.clientWidth||300;
  st.addEventListener("pointerdown",e=>{ if(st.querySelector(".bnd-cvp")) return; d={x:e.clientX,y:e.clientY,t:performance.now(),mv:0,dir:0}; ui.bdMoved=0; });
  st.addEventListener("pointermove",e=>{ if(!d) return; const dx=e.clientX-d.x, dy=e.clientY-d.y; if(!d.dir){ if(Math.abs(dx)<8&&Math.abs(dy)<8) return; if(Math.abs(dy)>Math.abs(dx)){ d=null; return; } d.dir=dx<0?1:-1; ui.bdMoved=1; try{ st.setPointerCapture(e.pointerId); }catch(_){} }
    const P2=bndPages(b), i2=ui.bdP|0; if(d.dir>0&&i2>=P2.length-1||d.dir<0&&i2<=0){ d.lim=1; return; }
    const pg=st.querySelector(`[data-k="${d.dir>0?"cur":"pv"}"]`); if(!pg) return; d.pg=pg; pg.style.transition="none";
    const k=Math.max(0,Math.min(1,Math.abs(dx)/W()*1.15)); d.k=d.dir>0?(dx<0?k:0):(dx>0?k:0); d.a=d.dir>0?-180*d.k:-180+180*d.k; pg.style.transform=`rotateY(${d.a}deg)`; bndShade(pg,d.a); });
  const end=e=>{ if(!d) return; const x=d; d=null; if(!x.pg||x.lim) return; const fast=performance.now()-x.t<280&&x.k>.08, go=x.k>.4||fast;
    bndFlip(x.pg,x.dir,go); };
  st.addEventListener("pointerup",end); st.addEventListener("pointercancel",end); }
function bndShade(pg,a){ const s=Math.sin(Math.abs(a)*Math.PI/180); pg.style.setProperty("--sh",(s*.35).toFixed(3)); }
function bndFlip(pg,dir,go){ const to=dir>0?(go?-180:0):(go?0:-180); pg.style.transition="transform .45s cubic-bezier(.25,.1,.25,1)"; pg.style.transform=`rotateY(${to}deg)`; pg.style.setProperty("--sh",0);
  setTimeout(()=>{ if(go){ ui.bdP=(ui.bdP|0)+dir; sfx&&sfxOn()&&sfx("flip"); bndStage(0); } },460); }
function bndGo(n){ const b=(ui.bdB||[]).find(x=>x.gid===ui.bdG); if(!b) return; const P=bndPages(b), cur=ui.bdP|0; if(n===cur) return;
  const st=document.getElementById("bndStage"), pg=st&&st.querySelector('[data-k="cur"]');
  if(n>cur&&pg){ const nx=st.querySelector('[data-k="nx"]'); if(nx) nx.outerHTML=bndPage(P[n],"nx"); pg.style.transition="transform .55s cubic-bezier(.25,.1,.25,1)"; pg.style.transform="rotateY(-180deg)"; setTimeout(()=>{ ui.bdP=n; bndStage(0); },560); return; }
  ui.bdP=n; bndStage(0); }
function bndOpen(i){ const B=ui.bdB||[], b=B[i]; if(!b) return; const el=document.querySelectorAll(".bnd-bk")[i];
  ui.bdI=i; ui.bdG=b.gid; ui.bdP=0; ui.bdOpening=1; if(el) el.classList.add("lift"); setTimeout(render,el?220:0); }
function bndClose(){ const st=document.getElementById("bndStage"), b=(ui.bdB||[]).find(x=>x.gid===ui.bdG);
  const fin=()=>{ ui.bdG=null; ui.bdShut=1; render(); };
  if(!st||!b) return fin(); st.insertAdjacentHTML("beforeend",`<div class="bnd-pg bnd-cvp" data-k="cv" style="transform:rotateY(-178deg)"><div class="bnd-f">${bndBook(b,0).replace(/^<button/,"<div").replace(/<\/button>$/,"</div>")}</div><div class="bnd-b bnd-in"></div></div>`);
  const cv=st.lastElementChild, z=bndZoom(st,0); z(1); setTimeout(()=>{ cv.style.transition="transform .8s cubic-bezier(.3,.1,.2,1)"; cv.style.transform="rotateY(0deg)"; },520); setTimeout(fin,1380); }
/* 整本攤開放得下：以書脊為中心縮成一半、往右移半頁 → 左邊是翻開的封面、右邊是內頁 */
function bndZoom(st,on){ const set=v=>{ st.style.transform=v?"translateX(50%) scale(.5)":""; }; st.style.transformOrigin="0 50%"; st.style.transition="none"; set(on); void st.offsetWidth; return v=>{ st.style.transition="transform .55s cubic-bezier(.3,.1,.2,1)"; set(v); }; }
function bndCard(t){ if(ui.bdMoved){ ui.bdMoved=0; return; } const cid=t.dataset.v, sid=t.dataset.s||""; t.classList.add("pull"); sfxOn()&&sfx("flip");
  setTimeout(()=>{ ui.cvSid=sid; openCardView(cid); setTimeout(()=>t.classList.remove("pull"),500); },300); }
function bndCvTg(){ return bndCvSheet(); const b=(ui.bdB||[])[ui.bdI|0]; if(!b) return; if(!bndCoverImg(b)){ toast("要先有一張有照片的卡，才能做照片封面"); return; } const M=bndCvGet(); M[b.gid]=M[b.gid]==="pic"?"lea":"pic"; S.set(BD_CV(),M);
  const el=document.querySelectorAll(".bnd-bk")[ui.bdI|0]; if(el){ el.outerHTML=bndBook(b,ui.bdI|0); const sh=document.getElementById("bdShelf"); sh&&sh.dispatchEvent(new Event("scroll")); } }
