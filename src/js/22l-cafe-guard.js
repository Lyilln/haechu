/* 12/15 生日咖啡廳：擋「貼別人的照片」（她選：兩個都要）
   1. 海報、門口條幅、拍照區、立牌、應援小卡：按下去先跳「選照片」——上面是壽星本人的照片（官方照、他自己的 SNS、你有的他的小卡），
      下面才是「從相簿選」。資料記 o:"bd"（壽星照片）或 o:"own"（相簿）
   2. 點開照片：貼的人自己、壽星本人、管理員可以「撤下」；其他人可以「檢舉」（c.rep[照片 id]＝檢舉的人），管理員看得到被檢舉幾次
   撤下只動被按的那一張，不會自動刪任何東西 */
const CFG_IDS=["cfPoster","cfBanner","cfPz","cfStand","cfFc","cfCup"];   /* 12/16 杯套也要先選壽星照片 */
const CFG_LAB={cfPoster:"貼海報",cfBanner:"掛門口條幅",cfPz:"放拍照區背景",cfStand:"放立牌",cfFc:"做應援小卡",cfCup:"做杯套"};

/* 壽星本人的照片 */
function cfgPics(m){ const L=[], seen={};
  const add=(k,v)=>{ if(!v||seen[v]) return; seen[v]=1; L.push({k,v}); };
  try{ add("url",(S.get(K.mPhoto,{})||{})[m]); }catch(e){}
  try{ snDB().posts.filter(p=>p.uid==="m:"+m).sort((a,b)=>(b.ts||0)-(a.ts||0)).forEach(p=>(p.media||[]).forEach(x=>{ if(x&&x.mid&&!/^U\|/.test(x.mid)&&!x.video) add("mm",x.mid); })); }catch(e){}
  try{ Object.keys(getCards()).forEach(cid=>{ const r=parseIt(cid); if(r&&r.p&&r.p.mid===m) add("url",pcImg(r.a,r.p,"f")); }); }catch(e){}
  return L.slice(0,60); }

function cfgSheet(id,mid){ const old=document.getElementById("cfgPk"); if(old) old.remove();
  const P=cfgPics(mid), name=(MEMBERS[mid]||{}).name||"";
  const w=document.createElement("div"); w.id="cfgPk"; w.className="cf2-bns cf2-pk";
  w.innerHTML=`<i class="cf2-bns-dim" data-x="1"></i><div class="cf2-bns-p" role="dialog" aria-label="${CFG_LAB[id]}"><b>${CFG_LAB[id]}・選照片</b><small>這是 ${esc(name)} 的生日咖啡廳，請放 ${esc(name)} 本人的照片</small>
    ${P.length?`<div class="cf2-pk-h">${esc(name)} 的照片</div><div class="cf2-pk-g">${P.map((x,i)=>`<button data-i="${i}">${x.k==="mm"?`<img data-mid="${x.v}" alt="">`:`<img src="${esc(x.v)}" alt="" loading="lazy">`}</button>`).join("")}</div>`:`<p class="cf2-pk-e">還沒有 ${esc(name)} 的照片可以選（官方照、他的 SNS、你有的他的小卡都會出現在這裡）</p>`}
    <label class="cf2-pk-own">從相簿選<small>自己做的設計圖也可以，但一定要是 ${esc(name)}；放錯會被撤下</small><input type="file" accept="image/*" id="${id}" data-v="${mid}" data-o="own"></label>
    <div class="cf2-bns-b"><button data-x="1">取消</button></div></div>`;
  document.body.appendChild(w); try{ hydrateMedia(w); }catch(e){}
  w.addEventListener("change",()=>setTimeout(()=>w.remove(),0));
  w.addEventListener("click",async e=>{ if(e.target.closest("[data-x]")){ w.remove(); return; }
    const b=e.target.closest(".cf2-pk-g button"); if(!b) return; const x=P[+b.dataset.i]; if(!x) return; b.classList.add("ld");
    try{ const src=x.k==="mm"?await mediaSrc(x.v):x.v; const bl=await (await fetch(src)).blob(); const f=new File([bl],"bd.jpg",{type:bl.type||"image/jpeg"});
      const inp=w.querySelector('input[type="file"]'); inp.dataset.o="bd"; inp._pf=f; inp.dispatchEvent(new Event("change",{bubbles:true})); }
    catch(err){ b.classList.remove("ld"); toast("這張照片讀不出來，換一張試試"); } }); }

/* 按「貼海報」這類按鈕時，先開選照片（相簿那顆在選照片畫面裡） */
document.addEventListener("click",e=>{ const lb=e.target.closest&&e.target.closest("label"); if(!lb||lb.closest(".cf2-pk")) return; const inp=lb.querySelector('input[type="file"]'); if(!inp||!CFG_IDS.includes(inp.id)) return;
  e.preventDefault(); e.stopPropagation(); cfgSheet(inp.id,inp.dataset.v); },true);

/* 撤下・檢舉 */
function cfgFind(c,img){ if(c.banner&&c.banner.img===img) return {k:"banner",it:c.banner}; if(c.pz&&c.pz.img===img) return {k:"pz",it:c.pz};
  for(const k of ["posters","stands","cups"]){ const it=(c[k]||[]).find(x=>x.img===img); if(it) return {k,it}; } return null; }
const cfgCan=(c,it)=>{ const s=session()||{}; return (!!it.by&&it.by===cfMe())||(s.role==="artist"&&s.member===c.mid)||(typeof isAdminAcct==="function"&&isAdminAcct()); };
function cfgBar(mid,img){ const lay=document.querySelector(".ph-view"); if(!lay||lay.querySelector(".cf2-tk")) return; const h=cfgBarHtml(mid,img); if(!h) return;
  const d=document.createElement("div"); d.className="cf2-tk"; d.innerHTML=h; lay.appendChild(d); }
/* 12/16 杯子／杯套大圖也有：放的人看得到「撤下」，別人看得到「檢舉」 */
function cfgBarHtml(mid,img){ const c=cfCur(mid); if(!c) return ""; const f=cfgFind(c,img); if(!f) return "";
  const n=((c.rep||{})[img]||[]).length, adm=typeof isAdminAcct==="function"&&isAdminAcct(), me=cfMe(), did=((c.rep||{})[img]||[]).includes(me);
  return `${adm&&n?`<small>被檢舉 ${n} 次</small>`:f.it.name?`<small>${esc(f.it.name)} 放的</small>`:""}${cfgCan(c,f.it)?`<button data-a="cfTk" data-v="${mid}" data-k="${img}">撤下</button>`:me?`<button data-a="cfRp" data-v="${mid}" data-k="${img}" ${did?"disabled":""}>${did?"已檢舉":"不是壽星本人？檢舉"}</button>`:""}`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cfPh"],[data-a="cfBnHit"]'); if(!t) return; const sec=t.closest("[data-mid]"); if(!sec) return; const mid=sec.dataset.mid;
  if(t.dataset.a==="cfBnHit"){ e.stopImmediatePropagation(); openPhoto(t.dataset.v); }
  setTimeout(()=>cfgBar(mid,t.dataset.v),0); },true);
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cfTk"],[data-a="cfRp"]'); if(!t) return; e.stopImmediatePropagation(); e.preventDefault();
  const mid=t.dataset.v, img=t.dataset.k, c=cfCur(mid); if(!c) return; const f=cfgFind(c,img); if(!f){ toast("這張已經不在了"); cfgClose(); return; }
  if(t.dataset.a==="cfRp"){ const me=cfMe(); if(!me) return; c.rep=c.rep||{}; const L=c.rep[img]=c.rep[img]||[]; if(!L.includes(me)) L.push(me); cfPut(c); t.textContent="已檢舉"; t.disabled=true; toast("收到了，管理員會看"); return; }
  if(!cfgCan(c,f.it)){ toast("只有放的人、壽星本人、管理員可以撤下"); return; }
  if(!t.classList.contains("sure")){ t.classList.add("sure"); t.textContent="確定撤下？再按一次"; return; }
  if(f.k==="banner"||f.k==="pz") c[f.k]=null; else c[f.k]=c[f.k].filter(x=>x!==f.it);
  if(c.likes&&f.it.id) delete c.likes[f.it.id]; if(c.rep) delete c.rep[img];
  cfPut(c); cfgClose(); render(); toast("撤下了"); },true);
function cfgClose(){ const v=document.querySelector(".ph-view"); if(v&&v.parentNode) v.parentNode.innerHTML=""; document.querySelectorAll(".cf2-cupv").forEach(x=>x.remove()); }
