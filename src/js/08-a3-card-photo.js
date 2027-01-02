/* ===== 專輯／小卡照片：管理員上傳，存在手機的 IndexedDB（不放 localStorage，才不會塞爆） =====
   ・小卡照片 pc|專輯|種類|成員；封面 alc|專輯|版本；卡背 cbk|專輯；專輯背面 alb|專輯
   ・沒有上傳的：特殊工藝／預購／Lucky Draw／簽售卡 會先用同一位成員的版本一照片 */
const PCI={};
/* 11/17 專輯、小卡照片放上雲端：以前只存在上傳那支手機（IndexedDB），別人的手機看不到卡面。
   ・上傳時同時傳一份到雲端（R2），網址記在共用的 ALBU（照片 key → 網址），大家的手機都讀得到
   ・每次畫面重畫時把雲端網址補進 PCI；自己剛傳的那張先用手機裡的，別人換過的就改用雲端的
   ・以前傳過、只在這支手機裡的：開 App 後自動補傳一次 */
const ALBU="daisuki_alb_img_u", ALB_K=/^(ph|ib|vc|vb|vs|pc|alc|cbk|alb|msc|awrc|fsp|fsm)\|/;
const albMine=()=>{ try{ return JSON.parse(localStorage.getItem("hc_alb_mine")||"{}")||{}; }catch(e){ return {}; } };
async function albImgUp(key,blob){ if(!ALB_K.test(key)||!HB_ON||!blob) return true; try{ const url=await hbImgUrl("alb_"+key.replace(/[^a-z0-9]/gi,"_")+"_"+Date.now().toString(36)+".jpg",blob); if(!url) return false;
  const M={...(S.get(ALBU,{})||{})}, old=M[key]; M[key]=url; S.set(ALBU,M); const my=albMine(); my[key]=url; try{ localStorage.setItem("hc_alb_mine",JSON.stringify(my)); }catch(e){} if(old&&old!==url) mediaDel(old); return true; }catch(e){ return false; } }
function albImgApply(){ const M=S.get(ALBU,{})||{}, my=albMine(); for(const k in M){ const u=M[k]; if(!u||PCI[k]===u) continue; if(PCI[k]&&PCI[k].startsWith("blob:")&&my[k]===u) continue; if(PCI[k]&&PCI[k].startsWith("blob:")) URL.revokeObjectURL(PCI[k]); PCI[k]=u; } }
/* 12/19 修：Yoon 的冬季卡背只在她手機裡，粉絲看到的是預設卡背。她不要藝人等上傳 → 放了馬上好、雲端在背景傳；
   沒傳上去的：開 App 4 秒後、之後每分鐘、回到 App 時都再傳一次，直到傳好 */
const albPend=()=>{ const M=S.get(ALBU,{})||{}; return (S.get(K.pcImgs,[])||[]).filter(k=>ALB_K.test(k)&&!M[k]&&PCI[k]&&PCI[k].startsWith("blob:")); };
let albRetryBusy=false;
async function albRetry(){ if(albRetryBusy||!HB_ON||!HB.tok) return; albRetryBusy=true; try{ for(const k of albPend()){ try{ const b=await (await fetch(PCI[k])).blob(); await albImgUp(k,b); }catch(e){} } }finally{ albRetryBusy=false; } }
setTimeout(albRetry,4000); setInterval(()=>{ if(!document.hidden&&albPend().length) albRetry(); },60e3);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) setTimeout(albRetry,1500); });
const PIMG={
  async put(key,blob){ try{ const d=await MDB.open(), ab=await blob.arrayBuffer(); await new Promise((res,rej)=>{ const tx=d.transaction("m","readwrite"); tx.objectStore("m").put({ab,type:blob.type},"img_"+key); tx.oncomplete=res; tx.onerror=()=>rej(tx.error); }); }catch(e){}
    if(PCI[key]&&PCI[key].startsWith("blob:")) URL.revokeObjectURL(PCI[key]); PCI[key]=URL.createObjectURL(blob); const L=S.get(K.pcImgs,[]); if(!L.includes(key)) S.set(K.pcImgs,[...L,key]); albImgUp(key,blob); return true; },
  async del(key){ try{ const d=await MDB.open(); d.transaction("m","readwrite").objectStore("m").delete("img_"+key); }catch(e){} if(PCI[key]&&PCI[key].startsWith("blob:")) URL.revokeObjectURL(PCI[key]); delete PCI[key]; S.set(K.pcImgs,S.get(K.pcImgs,[]).filter(k=>k!==key)); if(ALB_K.test(key)){ const M={...(S.get(ALBU,{})||{})}; if(M[key]){ mediaDel(M[key]); delete M[key]; S.set(ALBU,M); } } },
  async loadAll(){ const up=S.get(ALBU,{})||{}, L=S.get(K.pcImgs,[]).filter(k=>!up[k]);   /* 已經在雲端的直接用網址，不用把手機裡那份也讀進記憶體 */ if(!L.length) return; let d; try{ d=await MDB.open(); }catch(e){ return; }
    await Promise.all(L.map(key=>new Promise(res=>{ try{ const q=d.transaction("m").objectStore("m").get("img_"+key); q.onsuccess=()=>{ const v=q.result; if(v&&v.ab) PCI[key]=URL.createObjectURL(new Blob([v.ab],{type:v.type||"image/jpeg"})); res(); }; q.onerror=()=>res(); }catch(e){ res(); } })));
    if(!layer.innerHTML) render(); }
};
async function shrinkImg(file,max=1000){ const url=URL.createObjectURL(file);
  try{ const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url; }); const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement("canvas");
    c.width=Math.round(img.naturalWidth*sc); c.height=Math.round(img.naturalHeight*sc); p3ctx(c).drawImage(img,0,0,c.width,c.height); return await new Promise(r=>c.toBlob(r,"image/jpeg",.86)); }
  finally{ URL.revokeObjectURL(url); } }
document.addEventListener("change",async e=>{ const t=e.target; if(!t.classList||!t.classList.contains("ap-in")) return; let f=t.files&&t.files[0]; if(!f) return;
  const key=t.dataset.pk, cell=t.closest(".ap-cell");
  { const ar=cell&&cell.style.aspectRatio?cell.style.aspectRatio.split("/").map(Number):null, hero=document.querySelector(".me-hero");
    const cr=key.startsWith("cmav|")?{ratio:1,round:true,max:1080}:key.startsWith("cmbg|")?{ratio:hero?hero.clientWidth/Math.max(1,hero.clientHeight):CROP_PROF}:key.startsWith("vth|")?{ratio:16/9}:ar&&ar[0]?{ratio:ar.length>1&&ar[1]?ar[0]/ar[1]:ar[0]}:null;
    if(cr){ const c=await cropImg(f,cr); t.value=""; if(!c) return; f=c; } }
  if(cell) cell.classList.add("busy");
  try{ const b=await shrinkImg(f, key.startsWith("vc")||key.startsWith("vb")?1400:1000); if(!b) throw 0; const up=await PIMG.put(key,b); if(key.startsWith("cmav|")) cmAvSync(key.slice(5),b); if(key.startsWith("vc|")) await aeCoverAuto(key); else toast("照片上傳好了"); }catch(err){ toast("這張照片讀不出來，換一張試試"); }
  /* 12/15 修：傳完重畫會跳回最上面（傳了下面的卡，畫面卻停在公放卡，看起來像沒傳上去）→ 記住捲到哪，重畫後捲回來 */
  const _sc=layer.querySelector(".tiei-body,.ae-body"), _y=_sc?_sc.scrollTop:0; setTimeout(()=>{ const n=layer.querySelector(".tiei-body,.ae-body"); if(n&&_y) n.scrollTop=_y; },0);
  if(layer.querySelector(".ae")) openAlbumEditor(ui.aeId); else if(layer.querySelector(".ash")) artShopSheet(); else if(layer.querySelector(".art-alb")) artAlbumsSheet(); else if(sbRe()); else if(layer.querySelector(".fsph")) fsPhotoSheet(); else if(/^(cm(av|bg)|vth|fsp|fsm)\|/.test(key)) render(); });
/* ===== 自由轉：手指往哪拖就往哪轉，放開會順著慣性轉一下；正面、背面都看得到 ===== */
function spin3d(obj,host,{onTap,auto=false,rx=-6,ry=-18}={}){ let vx=0, vy=0, drag=null, raf=0, alive=true, idle=performance.now();
  const apply=()=>{ obj.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`; const r=ry*Math.PI/180, q=rx*Math.PI/180; obj.style.setProperty("--ang",(ry*1.5+rx)+"deg"); obj.style.setProperty("--mx",(50+Math.sin(r)*45)+"%"); obj.style.setProperty("--my",(45-Math.sin(q)*45)+"%"); };
  const loop=()=>{ if(!alive||!obj.isConnected){ alive=false; return; } if(!drag){ if(Math.abs(vx)+Math.abs(vy)>.03){ vx*=.95; vy*=.95; rx+=vx; ry+=vy; apply(); idle=performance.now(); } else if(auto&&performance.now()-idle>1800){ ry+=.25; apply(); } } raf=requestAnimationFrame(loop); };
  host.style.touchAction="none";
  host.addEventListener("pointerdown",e=>{ if(e.target.closest("button")||onX(e)) return; drag={x:e.clientX,y:e.clientY,mv:0,t0:performance.now()}; vx=vy=0; try{ host.setPointerCapture(e.pointerId); }catch(_){} });
  host.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.mv+=Math.abs(dx)+Math.abs(dy); drag.x=e.clientX; drag.y=e.clientY; ry+=dx*.55; rx-=dy*.45; vy=dx*.55; vx=-dy*.45; idle=performance.now(); apply(); });
  const up=()=>{ if(!drag) return; const tap=drag.mv<16||(performance.now()-(drag.t0||0)<260&&drag.mv<36);   /* 12/14 手機手指點一下會抖，以前超過 8px 就不算點 */ drag=null; idle=performance.now(); if(tap){ vx=vy=0; if(onTap) onTap(); } };
  host.addEventListener("pointerup",up); host.addEventListener("pointercancel",up);
  apply(); loop();
  return { flip(){ vx=0; vy=0; const from=ry, to=Math.round((ry+180)/180)*180, t0=performance.now(); (function f(now){ const k=Math.min(1,(now-t0)/600), e2=1-Math.pow(1-k,3); ry=from+(to-from)*e2; apply(); if(k<1) requestAnimationFrame(f); })(t0); idle=performance.now(); },
    face(){ const n=Math.round(ry/360)*360; rx=-6; ry=n-18; apply(); }, get:()=>({rx,ry}), stop(){ alive=false; cancelAnimationFrame(raf); } }; }
