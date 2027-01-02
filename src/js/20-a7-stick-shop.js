/* ---------- SHOP 官方應援棒商品頁（1/2 她：照官方周邊的商品頁排） ----------
   DETAIL：正面、側面、背面直接拿 3D 拍；CONTENTS：盒子裡有什麼；LIGHT ON：滑到那裡才亮，可以換顏色 */
const SKP_C=["#FF8FBA","#A07BFF","#69B6FF","#79E0AE","#FFFFFF"];
const SKP_ST=`<svg viewBox="0 0 90 120" fill="none" aria-hidden="true"><path d="M45 12c-9 12-9 26 0 34 9-8 9-22 0-34z" stroke="currentColor" stroke-width="2.4"/><rect x="41" y="45" width="8" height="9" rx="2.500" fill="currentColor"/><path d="M45 54v50" stroke="currentColor" stroke-width="6.500" stroke-linecap="round"/></svg>`;
const skpGd=g=>`<svg viewBox="0 0 90 120" aria-hidden="true"><path d="M18 30h54v64H18z" fill="var(--card-solid,#fff)" stroke="currentColor" stroke-opacity=".35" stroke-width="1.500"/><path d="M25 72h40M25 78h40M25 84h26" stroke="currentColor" stroke-opacity=".3" stroke-width="2"/><text x="45" y="54" text-anchor="middle" font-size="${Math.min(9,46/Math.max(4,[...g.name].length)).toFixed(1)}" font-weight="800" fill="currentColor">${esc(g.name)}</text></svg>`;
function skpHtml(p){ const g=groupOf(p.gid), ds=getSticks()[p.gid]||{}, C=[ds.glow,...SKP_C].filter((c,i,A)=>/^#[0-9a-f]{6}$/i.test(c||"")&&A.indexOf(c)===i), shot=(y,l,pt)=>`<figure${pt?` class="w"`:""}><div class="ls-box" data-ls="${p.gid}" data-o="shot" data-yaw="${y}"${pt?` data-pitch="${pt}"`:""}></div><figcaption>${l}</figcaption></figure>`, it=(h,l)=>`<li>${h}<b>${l}</b></li>`;
  return `<section class="skp"><h3>DETAIL</h3><div class="skp-d">${shot(0.0001,"FRONT")}${shot(-1.5708,"SIDE")}${shot(3.1416,"BACK")}${shot(0.0001,"TOP",1.5707)}${shot(0.0001,"BOTTOM",-1.5707)}</div></section>
    <section class="skp"><h3>CONTENTS</h3><ul class="skp-c">${it(sbxHtml(p.gid),"外盒")}${it(`<div class="ls-box" data-ls="${p.gid}" data-o="shot" data-yaw="-0.35"></div>`,"應援棒")}${it(sbCardArt(p.gid),grpN(p.gid)>1?"手燈卡 1 張<br>隨機成員":"手燈卡 1 張")}${it(SKP_ST,"手腕吊繩")}${it(skpGd(g),"說明書")}</ul><ul class="wsp-li skp-u">${p.det.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${admSee()||isSelfGid(p.gid)?`<button class="lsx-rf sb-try" data-a="sbTry" data-v="${p.gid}">試拆包裝盒<small>不扣點、不會拿到卡</small></button>`:""}${!isSelfGid(p.gid)?sbMeBtn(p.gid,1):""}</section>
    <section class="skp skp-on" id="skpOn"><h3>LIGHT ON</h3><div class="ls-stage"><div class="ls-box" data-ls="${p.gid}" data-o="lit,ctl"></div></div>
      <div class="skp-k" role="group" aria-label="燈光顏色">${C.map((c,i)=>`<button class="${i?"":"on"}" data-a="skpC" data-v="${c}" style="--c:${c}" aria-label="${i?"換顏色":"官方色"}" aria-pressed="${!i}"></button>`).join("")}</div><button class="skp-r" data-a="skpR">再亮一次</button></section>
    ${potList(p.gid).length?`<section class="skp"><button class="skp-po" data-a="pOpen" data-v="m:${p.gid}:pot"><img src="${potImg(ds.pot)}" alt=""><span><b>盆栽燈座${potList(p.gid).length>1?`・${potList(p.gid).length} 色`:""}</b><small>應援棒可以插上去、拔出來</small></span><em>另外買 ›</em></button></section>`:""}
    <details class="skp-n"><summary>注意事項</summary><ul class="wsp-li">${p.note.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`; }
function skpLight(){ const b=document.querySelector("#skpOn .ls-box"), a=b&&b._ls; if(!a) return; const k=skpLight.k=(skpLight.k||0)+1, t0=performance.now(), low=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches; if(low){ a.set("lit",1); return; } a.set("lit",0);
  const go=n=>{ if(k!==skpLight.k||!b.isConnected) return; const t=Math.min(1,Math.max(0,(n-t0-500)/3400)); a.set("lit",t);   /* 1/2 她：看不出來一片一片亮 → 先全暗停一下，再一片一片點亮，慢一點 */
    if(t<1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
/* 1/2 她：上一版盆栽很醜（裝飾太多、握把露太長）→ 乾淨的霧面圓盆，握把幾乎整支插進去，盆口一圈燈；藝人自己選顏色 */
const POTS={butter:["奶油黃","#ffd35a"],mint:["薄荷綠","#cfe6c2"],milk:["牛奶白","#fff1df"],pink:["櫻花粉","#ffc9d6"],lilac:["薰衣草","#d9c8f5"],sky:["天空藍","#bcdcf7"]};
const POTDS={}, potDsOf=k=>POTDS[k=potKey(k)]||(POTDS[k]={glb:"co/stk/pot.bin",rot:[0,0,0],split:.3,glow:"#FFD982",tint:POTS[k][1]});
/* 盆栽可以賣好幾色（1/2 她）：藝人勾要賣的顏色（pots），粉絲一色一色買，各算各的錢。
   以前買過的人沒有記顏色 → 算當時賣的那一色（pot0），不會因為藝人換顏色就變 */
/* 1/3 她：盆栽是 HUSSEY 專屬的，別人的手燈不能開、也不賣。別團以前設過的資料留著不動；粉絲已經買到的還是可以用 */
const potG=gid=>String((groupOf(gid)||{}).name||"").trim().toUpperCase()==="HUSSEY";
const potList=gid=>{ const d=getSticks()[gid]||{}; if(!d.pot||!potG(gid)) return []; const L=(d.pots||[]).filter(k=>POTS[k]); return L.length?L:[potKey(d.pot)]; };
const potOld=gid=>{ const d=getSticks()[gid]||{}; return potKey(d.pot0||d.pot); };
const potOwn=gid=>{ const w=(S.get(K.owned,{})||{})[gid]||{}; if(!w.pot) return []; const L=Object.keys(w.potc||{}).filter(k=>POTS[k]); return L.length?L:[potOld(gid)]; };
const potNow=gid=>{ const L=potOwn(gid), w=(S.get(K.owned,{})||{})[gid]||{}; return L.includes(w.potu)?w.potu:L[L.length-1]||potList(gid)[0]||"butter"; };
const potPick=gid=>{ const L=potList(gid), h=potOwn(gid); return L.includes(ui.potK)?ui.potK:L.find(k=>!h.includes(k))||L[0]||"butter"; };
const potLeft=gid=>potList(gid).filter(k=>!potOwn(gid).includes(k));
function potGive(w,gid,k){ const now=Date.now(), c=w.potc?{...w.potc}:w.pot?{[potOld(gid)]:w.pot}:{}; c[k]=now; return {...w,pot:w.pot||now,potc:c,potu:k}; }
const potSw=(L,cur,own,a,v)=>`<div class="pot-sw" role="group" aria-label="盆栽顏色">${L.map(k=>`<button class="${k===cur?"on":""}" style="--c:${POTS[k][1]}" data-a="${a}" data-k="${k}" data-v="${esc(v)}" aria-pressed="${k===cur}"><i></i>${POTS[k][0]}${own&&own.includes(k)?"<small>已擁有</small>":""}</button>`).join("")}</div>`;
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="potC"],[data-a="potU"]'); if(!t) return; e.stopImmediatePropagation(); const g=t.dataset.v, k=t.dataset.k; if(t.dataset.a==="potC"){ ui.potK=k; openProd("m:"+g+":pot"); return; } const o={...(S.get(K.owned,{})||{})}; o[g]={...(o[g]||{}),potu:k}; S.set(K.owned,o); mpStick(g); },true);
const potKey=k=>POTS[k]?k:"butter", potImg=k=>`co/stk/pot-${potKey(k)}.webp`;
/* 盆栽：拔出來／插回去（按鈕，或直接把應援棒往上拉） */
const POT_BTN=`<button class="pot-b" data-a="potTg">拔出來搖</button>`;
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="potTg"]'); if(!t) return; e.stopImmediatePropagation(); const b=t.parentNode.querySelector('.ls-box[data-o*="pot"]')||document.querySelector('.ls-box[data-o*="pot"]'), a=b&&b._ls; if(a&&a.plug) a.plug(!!a.st.out); },true);
document.addEventListener("lsplug",e=>{ document.querySelectorAll('[data-a="potTg"]').forEach(x=>x.textContent=e.detail?"拔出來搖":"插回盆栽"); });
/* 滑到 LIGHT ON 才亮 */
function skpWatch(){ const s=document.getElementById("skpOn"); if(!s||s._w) return; s._w=1; const b=s.querySelector(".ls-box"); let n=0; const rdy=()=>{ const a=b._ls; if(a&&a.painted){ skpLight(); return; } if(b.isConnected&&n++<60) setTimeout(rdy,150); };
  if(!window.IntersectionObserver){ rdy(); return; } const io=new IntersectionObserver(E=>{ if(E.some(e=>e.isIntersecting)){ io.disconnect(); rdy(); } },{threshold:.45}); io.observe(s.querySelector(".ls-stage")); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="skpC"],[data-a="skpR"]'); if(!t) return; e.stopImmediatePropagation(); const b=document.querySelector("#skpOn .ls-box"), a=b&&b._ls; if(!a) return;
  if(t.dataset.a==="skpR"){ skpLight(); return; } a.set("glow",t.dataset.v); if(a.st.lit<1){ skpLight.k=(skpLight.k||0)+1; a.set("lit",1); } t.parentNode.querySelectorAll("button").forEach(x=>{ x.classList.toggle("on",x===t); x.setAttribute("aria-pressed",x===t); }); },true);
