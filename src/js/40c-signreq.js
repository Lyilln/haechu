/* =========================================================
   12/8 簽名照兌換券（活動獎品 sign）
   粉絲：ME →「獎品」→ 兌換 → 選一位成員 → 送出請求
   藝人：我的 SHOP →「簽名照請求」→ 一張一張簽（可以寫一句話）
   簽好：粉絲的專輯櫃多一張簽名專輯（最新專輯的封面＋藝人親簽、To 粉絲名字）
   資料 daisuki_signreq：[{id,fan,fanName,mid,gid,title,ts,sig,msg,sts}]
   ========================================================= */
const SGR="daisuki_signreq";
const sgrAll=()=>(S.get(SGR,[])||[]).filter(x=>x&&x.id);
const sgrTitle=gid=>{ const L=getAlbums().filter(a=>a.gid===gid).sort((a,b)=>(b.ts||0)-(a.ts||0)); return L.length?L[0].title:`${(groupOf(gid)||{}).name||""} 簽名照`; };
const sgrMine=()=>{ const s=session()||{}; return s.member?sgrAll().filter(x=>x.mid===s.member&&!x.sig):[]; };

/* 粉絲：選成員 */
function sgrPick(rwId){ const ms=followed().flatMap(gid=>grpMembers(gid).filter(m=>MEMBERS[m]&&!MEMBERS[m].official&&!isSelfGid(gid)));
  if(!ms.length){ toast("先追蹤藝人，才能選要誰簽名"); return; }
  tieModal("要誰的簽名？",`<span class="tv-pick">${ms.map(m=>`<button data-a="sgrGo" data-v="${rwId}" data-m="${m}"><span class="tv-av">${mAvIn(m)}</span><span class="tv-t"><b>${esc(artName(m,"tie"))}</b><small>${esc((groupOf(MEMBERS[m].group)||{}).name||"")}</small></span></button>`).join("")}</span><p class="sgr-tip">藝人簽好後，會放進你的專輯櫃（To 你的名字）</p>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button>`); }
async function sgrSend(rwId,mid){ const L=rwAll(), x=L.find(y=>y.id===rwId); if(!x||x.used||!MEMBERS[mid]) return; const me=myEmail(), gid=MEMBERS[mid].group;
  const req={id:"sg"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),fan:me,fanName:(typeof fsMyName==="function"?fsMyName(gid):"")||ME.name||"",mid,gid,title:sgrTitle(gid),ts:Date.now()};
  try{ await mkEdit(SGR,v=>({v:[...((v||[]).filter(y=>y&&y.id)),req]})); }catch(e){ toast("沒有送出去，再試一次"); return; }
  x.used=Date.now(); x.mid=mid; rwSave(L); layer.innerHTML="";
  try{ Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).member===mid).forEach(e=>feedPush({kind:"core",self:true,text:`✍️ 有粉絲用簽名照兌換券請你簽名，到「我的 SHOP → 簽名照請求」簽`},"u:"+e)); }catch(e){}
  render(); toast(`已送給 ${artName(mid,"feed")}，簽好會放進你的專輯櫃`); }

/* 藝人：請求清單＋簽名板 */
function sgrSheet(){ const L=sgrMine();
  setLayer(`<div class="tiei ash"><header class="tiei-top"><button class="icon-btn" data-a="artShop" aria-label="返回">${I.back}</button><b>簽名照請求</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="ash-tip">粉絲用活動拿到的簽名照兌換券請你簽名。簽好會自動送到粉絲的專輯櫃。</p>
    ${L.length?L.map(x=>`<button class="ash-r" data-a="sgrSign" data-v="${x.id}"><i class="ash-ic">✍️</i><span><b>To. ${esc(x.fanName||"粉絲")}</b><small>《${esc(x.title)}》・${ymd(x.ts).slice(5)} 送來</small></span><em class="miss">簽名 ›</em></button>`).join(""):`<p class="me-none">目前沒有請求</p>`}</div></div>`); }
function sgrPad(id){ const x=sgrAll().find(y=>y.id===id); if(!x) return; const g=groupOf(x.gid), C=GRADS[(g?g.g:0)%GRADS.length];
  setLayer(`<div class="fs-pad-w" role="dialog" aria-label="簽名"><div class="fs-pad"><b>簽給 ${esc(x.fanName||"粉絲")}</b><div class="fs-pad-c" style="--c1:${C[0]};--c2:${C[1]}"><canvas id="sgrCv" width="600" height="600"></canvas></div>
    <input id="sgrMsg" class="fs-pad-msg" maxlength="30" placeholder="想寫給 ${esc(x.fanName||"粉絲")} 的一句話（選填）"><div class="t-mb mrow"><button class="t-mbtn" data-a="sgrClr">重簽</button><button class="t-mbtn" data-a="sgrBack">取消</button><button class="t-mbtn main" data-a="sgrOk" data-v="${id}">完成</button></div></div></div>`,"sgrpad");
  const cv=document.getElementById("sgrCv"), c=cv.getContext("2d"); c.lineCap="round"; c.lineJoin="round"; c.strokeStyle="#16121a"; let last=null; cv._n=0;
  const P=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]; };
  cv.addEventListener("pointerdown",e=>{ e.preventDefault(); last=P(e); try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
  cv.addEventListener("pointermove",e=>{ if(!last) return; const p=P(e); c.lineWidth=Math.max(5,Math.min(12,12-Math.hypot(p[0]-last[0],p[1]-last[1])/8)); c.beginPath(); c.moveTo(last[0],last[1]); c.lineTo(p[0],p[1]); c.stroke(); last=p; cv._n++; });
  ["pointerup","pointercancel"].forEach(k=>cv.addEventListener(k,()=>{ last=null; })); }
async function sgrDone(id){ const cv=document.getElementById("sgrCv"); if(!cv) return; if(!cv._n){ toast("先簽名"); return; } const sig=cv.toDataURL("image/png"), msg=((document.getElementById("sgrMsg")||{}).value||"").trim();
  try{ await mkEdit(SGR,v=>({v:(v||[]).map(y=>y&&y.id===id?{...y,sig,msg,sts:Date.now()}:y)})); }catch(e){ toast("沒有存到，再按一次"); return; }
  const x=sgrAll().find(y=>y.id===id)||{}; try{ feedPush({kind:"core",self:true,text:`✍️ ${artName(x.mid,"feed")} 簽好你的簽名照了，放在你的專輯櫃`},"u:"+x.fan); }catch(e){}
  toast("簽好了，已經送給粉絲"); sgrSheet(); }

/* 粉絲：簽好的收進專輯櫃（每台手機每張只收一次） */
function sgrTick(){ try{ const me=myEmail(); if(!me) return; const got=S.get(acK("daisuki_sgr_got"),[])||[], L=sgrAll().filter(x=>x.fan===me&&x.sig&&!got.includes(x.id)); if(!L.length) return;
  const A=S.get(K.signedAlbums,[])||[];
  L.forEach(x=>{ if(A.some(a=>a.ev==="sgr_"+x.id)) return; A.unshift({id:"sa_"+x.id,ev:"sgr_"+x.id,key:"sgr",title:x.title,group:x.gid,type:"solo",members:[x.mid],toSign:true,to:x.fanName,startTs:x.sts||x.ts,sigs:{[x.mid]:x.sig},msgs:x.msg?{[x.mid]:x.msg}:{},chat:[],ts:x.sts||Date.now()}); });
  S.set(K.signedAlbums,A); S.set(acK("daisuki_sgr_got"),[...got,...L.map(x=>x.id)]); toast(`收到 ${L.length} 張簽名專輯，放在你的專輯櫃`); }catch(e){} }
setInterval(sgrTick,60e3); setTimeout(sgrTick,10e3);

document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^sgr[A-Z]/.test(a)) return; e.stopPropagation();
  if(a==="sgrGo") sgrSend(t.dataset.v,t.dataset.m);
  else if(a==="sgrSheet") sgrSheet();
  else if(a==="sgrSign") sgrPad(t.dataset.v);
  else if(a==="sgrBack") sgrSheet();
  else if(a==="sgrClr"){ const cv=document.getElementById("sgrCv"); if(cv){ cv.getContext("2d").clearRect(0,0,cv.width,cv.height); cv._n=0; } }
  else if(a==="sgrOk") sgrDone(t.dataset.v); },true);
