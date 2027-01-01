/* =========================================================
   專輯櫃（12/01）：一整排透明 CD 殼的書背，照每張專輯真的長寬厚排上去
   ・書背圖：藝人上傳的「書背」→ 沒有就從封面取一條 → 都沒有就用團的顏色畫
   ・點一張：抽出來、封面放大、CD 滑出；簽名專輯可以翻到背面看簽名
   ・用在：我的專輯櫃（FEST「簽名專輯」那格進來）、團體頁「關於」的專輯列表
   ========================================================= */
const JC_LG=n=>{ const s=String(n||"").replace(/[^A-Za-z0-9가-힣一-鿿]/g,""); return s.length<=4?s:s.slice(0,3).toUpperCase(); };
/* 一張書背需要的資料 */
function jcItem(a,v,extra){ const g=groupOf(a.gid)||{}, C=GRADS[(g.g||0)%GRADS.length]; return {a,v,g,C,sp:PCI[`vs|${a.id}|${v.id}`]||"",cov:PCI[`vc|${a.id}|${v.id}`]||"",...(extra||{})}; }
function jcShelf(items,{maxH=230,id="jcs",wall=0}={}){ if(!items.length) return "";
  const H=Math.max(...items.map(x=>+x.v.h||12.5)), PX=wall?Math.max(3.6,innerHeight*.0052):Math.min(13,maxH/H);   /* 1/1 她：專輯太巨大。房間照片用固定比例（1 公分＝幾 px），寫真書約一個手掌高，層板放得下一整排 */
  ui.jcItems=ui.jcItems||{}; ui.jcItems[id]=items;
  return `<div class="jcs dk-keep-jc${wall?" on-wall":""}" id="${id}"><div class="jcs-row">${items.map((x,i)=>{ const hh=(+x.v.h||12.5)*PX, cp=Math.max(wall?3:9,Math.round(hh*(wall?.04:.055))), w=wall?Math.max(11,(+x.v.t||1)*PX*1.25)+4:Math.max(14,(+x.v.t||1)*PX,hh*.085)+6, h=hh+cp*2;
    return `<button class="jc" data-a="jcPull" data-s="${id}" data-i="${i}" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--cp:${cp}px" aria-label="${esc(x.g.name||"")}《${esc(x.a.title)}》"><canvas data-s="${id}" data-i="${i}"></canvas><i class="gl"></i><i class="pl"></i><i class="cp t"></i><i class="cp b"></i>${x.signed?`<i class="sg">${MP_I.pen}</i>`:""}</button>`; }).join("")}</div><i class="jcs-ledge"></i></div>`; }
/* 畫書背：畫面出現後才畫 */
/* 層板照片：專輯底部對準照片裡層板的上緣（照片 940 寬，層板上緣在 y=1162） */
function jcFit(){   /* 我的專輯櫃的照片、層板位置改用 CSS 算（24-album-shelf.css 最下面），畫面大小怎麼變都對得準 */
  document.querySelectorAll(".jcs:not(.on-wall)").forEach(el=>{ const row=el.querySelector(".jcs-row"); if(!row||!el.clientWidth) return; const k=el.clientWidth/940, rb=row.offsetTop+row.offsetHeight; el.style.backgroundPosition=`0 ${Math.round(rb-1162*k)}px`; }); }
addEventListener("resize",()=>requestAnimationFrame(jcFit));
function jcPaint(){ jcFit(); document.querySelectorAll(".jcs canvas:not([data-p])").forEach(cv=>{ cv.dataset.p="1"; const x=((ui.jcItems||{})[cv.dataset.s]||[])[+cv.dataset.i]; if(!x) return;
  const r=cv.getBoundingClientRect(), sm=r.height<150, dpr=Math.min(sm?3:2,devicePixelRatio||1), W=Math.max(8,Math.round(r.width*dpr)), H=Math.max(8,Math.round(r.height*dpr)); cv.width=W; cv.height=H; const c=cv.getContext("2d");
  const text=(dark)=>{ const tc=dark?"#f6f3ec":"#17181c"; c.fillStyle=tc; if(sm){ c.save(); c.translate(W/2,H*.5); c.rotate(Math.PI/2); c.textAlign="center"; c.textBaseline="middle"; const t=String(x.a.title||""); let z=W*.62; c.font=`800 ${z}px Helvetica,Arial,sans-serif`; const m=c.measureText(t).width; if(m>H*.84){ z=Math.max(W*.34,z*H*.84/m); c.font=`800 ${z}px Helvetica,Arial,sans-serif`; } c.fillText(t,0,0,H*.9); c.restore(); return; } c.textAlign="center"; c.textBaseline="top"; c.font=`800 ${Math.max(7,Math.round(W*.3))}px Helvetica,Arial`; c.fillText(JC_LG(x.g.name),W/2,H*.03);
    c.save(); c.translate(W/2,H*.52); c.rotate(Math.PI/2); const t=x.a.title||"", s=Math.max(7,Math.min(W*.6,H*.72/Math.max(3,t.length*.62))); c.font=`800 ${Math.round(s)}px Helvetica,Arial,sans-serif`; c.textBaseline="middle"; c.fillText(t,0,0); c.restore();
    c.textBaseline="bottom"; c.globalAlpha=.85; c.font=`700 ${Math.max(6,Math.round(W*.22))}px Helvetica,Arial`; c.fillText("HC",W/2,H*.985); c.globalAlpha=1; };
  const gen=()=>{ const g=c.createLinearGradient(0,0,W*.3,H); g.addColorStop(0,x.v.spine||x.C[0]); g.addColorStop(1,x.C[1]); c.fillStyle=g; c.fillRect(0,0,W,H); text(lumOf(x.v.spine||x.C[0])<.6); };
  const src=x.sp||x.cov; if(!src){ gen(); return; }
  const im=new Image(); im.onload=()=>{ try{ if(x.sp){ c.drawImage(im,0,0,W,H); return; }
      /* 從封面左邊取一條，拉成書背；再壓一層暗色讓字看得清楚 */
      const sw=im.width*.16, t=document.createElement("canvas"); t.width=2; t.height=10; t.getContext("2d").drawImage(im,0,0,sw,im.height,0,0,2,10); c.imageSmoothingEnabled=true; c.drawImage(t,0,0,2,10,-W*.5,-H*.05,W*2,H*1.1);   /* 1/1 只取顏色：封面上的字不會跑到書背跟書背的字疊在一起 */ const L=lumImg(c,W,H); c.fillStyle=L>.6?"rgba(255,255,255,.18)":"rgba(0,0,0,.12)"; c.fillRect(0,0,W,H); text(L<.6); }catch(e){ gen(); } };
  im.onerror=gen; im.src=src; }); }
function lumOf(h){ const m=/^#?([0-9a-f]{6})/i.exec(String(h||"")); if(!m) return .5; const n=parseInt(m[1],16); return (0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255; }
function lumImg(c,W,H){ try{ const d=c.getImageData(0,0,W,H).data; let s=0,n=0; for(let i=0;i<d.length;i+=64){ s+=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]; n++; } return s/n/255; }catch(e){ return .5; } }
let jcMt=0; function jcMeta(){ const on=!!document.querySelector(".jcw"); if(on===!!jcMt) return; jcMt=on?1:0; try{ cfMeta(on?"#d8ccce":""); }catch(e){} }   /* 上面狀態列跟照片的天花板同色 */
const jcMo=new MutationObserver(()=>{ jcMeta(); if(document.querySelector(".jcs canvas:not([data-p])")) requestAnimationFrame(jcPaint); });
try{ jcMo.observe(document.body||document.documentElement,{childList:true,subtree:true}); }catch(e){}

/* 抽出來看 */
function jcPull(sid,i,btn){ const x=((ui.jcItems||{})[sid]||[])[i]; if(!x) return; const vn=x.signed?"":typeof albVerLab==="function"?albVerLab(x.a,x.v).replace(/^ \(|\)$/g,""):(x.v.name||"");   /* 12/8 只有一個自動取名的版本（A Ver.）就不寫 */ const r=btn.getBoundingClientRect(); btn.classList.add("out");
  const cov0=x.cov?`<img src="${x.cov}" alt="">`:`<div class="jcp-gen" style="background:linear-gradient(140deg,${x.v.spine||x.C[0]},${x.C[1]})"><small>${esc(x.g.name||"")}</small><b>${esc(x.a.title)}</b></div>`, cov=x.ovr?`<div class="sgr-sc">${cov0}${x.ovr}</div>`:cov0;
  const back=x.signed&&!x.sgr?`<div class="jcp-sig">${x.signHtml||""}</div>`:(PCI[`vb|${x.a.id}|${x.v.id}`]?`<img src="${PCI[`vb|${x.a.id}|${x.v.id}`]}" alt="">`:x.cov?`<div class="jcp-bk"><img src="${x.cov}" alt=""><span><small>${esc(x.g.name||"")}</small><b>${esc(x.a.title)}</b>${vn?`<em>${esc(vn)}</em>`:""}</span></div>`:`<div class="jcp-gen" style="background:linear-gradient(140deg,${x.C[1]},${x.v.spine||x.C[0]})"><small>${esc(x.g.name||"")}</small><b>${esc(vn||x.a.title)}</b></div>`);   /* 封底沒上傳：用封面壓暗當底，寫專輯名 */
  setLayer(`<div class="jcp dk-keep-jc" data-a="jcBack" role="dialog" aria-label="${esc(x.a.title)}">${x.v.shape==="platform"||x.v.shape==="kit"?"":`<div class="jcp-cd" style="--lab:${x.cov?`url('${x.cov}') center/cover`:`linear-gradient(140deg,${x.v.spine||x.C[0]},${x.C[1]})`}"></div>`}
    <div class="jcp-cv" data-a="jcFlip"><div class="f">${cov}</div><div class="b">${back}</div></div>
    <div class="jcp-tb"><small>${esc(x.g.name||"")}</small><b>${esc(x.a.title)}</b><p>${[x.signed?"SIGNED":"",esc(vn),x.n>1?"× "+x.n:"",x.when||""].filter(Boolean).join(" · ")}</p></div>
    <p class="jcp-h">${x.signed&&!x.sgr?"點封面翻到背面看簽名・":"點封面看封底・"}點旁邊收回去</p></div>`,"jcp");
  const cv=layer.querySelector(".jcp-cv"), cd=layer.querySelector(".jcp-cd"), R=cv.getBoundingClientRect();
  cv.style.transition="none"; cv.style.transform=`translate(${r.left-R.left}px,${r.top-R.top}px) scale(${r.width/R.width},${r.height/R.height})`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ cv.style.transition=""; cv.style.transform=""; setTimeout(()=>{ if(!cd) return; const H=cv.offsetHeight, z=Math.round(H*.94); cd.style.width=cd.style.height=z+"px"; cd.style.top=Math.round(cv.offsetTop+(H-z)/2)+"px"; cd.style.left=Math.round(cv.offsetLeft+cv.offsetWidth-z*.86)+"px"; cd.style.setProperty("--dx",Math.round(z*.36)+"px"); requestAnimationFrame(()=>cd.classList.add("on")); },820);   /* 12/8 黑膠跟專輯置中對齊、從專輯後面滑出來 */ })); }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="jcPull") jcPull(t.dataset.s,+t.dataset.i,t);
  else if(a==="jcFlip"){ e.stopPropagation(); t.classList.toggle("flip"); }
  else if(a==="jcBack"&&e.target===t){ layer.innerHTML=""; document.querySelectorAll(".jc.out").forEach(b=>b.classList.remove("out")); } },true);

/* 我的專輯櫃：買過的專輯＋簽名專輯 */
function myAlbumItems(){ const cnt=S.get(K.albBuy,{})||{}, log=S.get(K.gachaLog,[])||[], out=[];
  Object.keys(cnt).forEach(aid=>{ const a=albumOf(aid); if(!a||!a.vers||!a.vers.length) return; const l=log.find(z=>z.aid===aid), v=(l&&a.vers.find(z=>z.id===l.vid))||a.vers[0]; out.push(jcItem(a,v,{n:cnt[aid],when:l?ymd(l.ts):""})); });
  (S.get(K.signedAlbums,[])||[]).filter(x=>x.ev!=="fsshow").forEach(x=>{   /* 示範簽售的不放進櫃子 */ if(x.aid&&albumOf(x.aid)){ const a=albumOf(x.aid), v=verOf(a,x.vid)||a.vers[0]; out.push(jcItem(a,v,{signed:1,sgr:1,ovr:sgrOverlay(x),when:ymd(x.ts)})); return; } const a=getAlbums().find(z=>z.gid===x.group&&z.title===x.title)||{id:"sg_"+x.id,gid:x.group,title:x.title||"",vers:[{id:"s",name:"簽名專輯",w:14.2,h:12.5,t:1}]}, v=a.vers[0];
    let sh=""; try{ sh=fsAlbum({group:x.group,title:x.title,type:x.type,members:x.members,toSign:x.toSign,startTs:x.startTs},x,{to:x.to}); }catch(e){}
    out.push(jcItem(a,v,{signed:1,signHtml:sh,when:ymd(x.ts)})); });
  return out; }
function viewMyAlbums(){ const L=myAlbumItems(), nm=String(ME.name||"");
  setTimeout(jcFit,0);
  return `<main class="page"><div class="jcw dk-keep-jc"><div class="jcw-bg"></div>
    <header class="jcw-hd"><button class="jcw-bk" data-a="back" aria-label="返回">${I.back}</button><span class="jcw-av">${esc(nm[0]||"")}</span><div class="jcw-t"><b>${esc(nm)}</b><small>我的專輯・${L.length} 張</small></div></header>
    ${L.length?jcShelf(L,{id:"jcMe",maxH:Math.round(innerHeight*.44),wall:1}):`<p class="jcw-empty">還沒有專輯<small>在 SHOP 買的專輯、簽售簽好的專輯都會排在這裡</small></p>`}
    ${L.length?`<p class="jcw-tip">點一張抽出來看</p>`:""}</div></main>`; }
/* 團體頁：這個團出過的專輯，照時間排 */
function grpDisco(gid){ const L=getAlbums().filter(a=>a.gid===gid&&a.vers&&a.vers.length).sort((a,b)=>(a.ts||0)-(b.ts||0)).map(a=>jcItem(a,a.vers[0]));
  return L.length?`<div class="cm-sh"><h3>專輯 <span>${L.length}</span></h3></div>${jcShelf(L,{id:"jcG"+gid,maxH:200})}`:""; }
