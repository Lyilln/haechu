/* ===== 記憶體（1/1 她：網頁撐不住會變白、又重新載入剛剛的畫面）=====
   iPhone 給網頁的記憶體有上限，超過就整頁關掉重開。會一直累積的東西集中在這裡放掉：
   ・照片：看過的以前一直留著 → 只留最近看的，超過上限、又不在畫面上的放掉（手機的大空間裡還有，要看時很快讀回來）
   ・影片：原本只管支數 → 也看大小
   ・歌：解開後一首約 60MB，以前聽過就一直留 → 只留正在用的那首
   ・往回滑看到的上一頁：留 4 頁就好
   ・真的還是被關掉：下次打開記下是在哪一頁，並改用省一點的方式（管理端「雲端用量」最下面看得到） */
const MEMO={photo:40e6,video:70e6,snap:4,lite:false}, MEM_T=new Map();   /* MEM_T：照片 id → 最後看到的時間 */
const memTouch=id=>{ MEM_T.delete(id); MEM_T.set(id,1); };
/* 這些檔案還不能放：正在上傳、還在草稿裡 */
function memHold(id){ const q=UPQ[id]; if(q&&!q.ok) return true; if(/^au_/.test(id)) return false; try{ return JSON.stringify([ui.composeMedia,ui.snDraft,ui.vu]||"").includes(id); }catch(e){ return true; } }
function memTrim(hard){ try{
  const cap=(hard||MEMO.lite?.35:1)*MEMO.photo, ids=Object.keys(memBlobs), vid=new Set(VURL_L.map(x=>x.k)), used=new Set();
  document.querySelectorAll("img[src^='blob:'],video[src^='blob:'],audio[src^='blob:'],source[src^='blob:']").forEach(e=>used.add(String(e.getAttribute("src")).split("#")[0]));
  document.querySelectorAll("[style*='blob:']").forEach(e=>{ (e.getAttribute("style").match(/blob:[^"')\s]+/g)||[]).forEach(u=>used.add(u)); });
  if(VP.a&&VP.a.src) used.add(VP.a.src);
  SNAP.forEach(s=>{ (s.html.match(/blob:[^"')\s]+/g)||[]).forEach(u=>used.add(u)); });
  let sum=0; ids.forEach(id=>{ if(!vid.has(id)) sum+=(memBlobs[id]||{}).size||0; });
  const order=ids.filter(id=>!vid.has(id)).sort((a,b)=>(MEM_T.has(a)?1:0)-(MEM_T.has(b)?1:0)), rank=new Map([...MEM_T.keys()].map((k,i)=>[k,i])); order.sort((a,b)=>(rank.has(a)?rank.get(a):-1)-(rank.has(b)?rank.get(b):-1));
  for(const id of order){ if(sum<=cap) break; const u=mediaURL[id]; if((u&&used.has(u))||memHold(id)) continue; sum-=(memBlobs[id]||{}).size||0; delete memBlobs[id]; MEM_T.delete(id); if(u){ delete mediaURL[id]; URL.revokeObjectURL(u); } }
  vurlTrim(hard||MEMO.lite?2:4);
  { let vs=0; VURL_L.forEach(x=>vs+=(memBlobs[x.k]||{}).size||0); for(let n=VURL_L.length-1;n>0&&vs>MEMO.video;n--){ const l=VURL_L.length; vurlTrim(n); if(VURL_L.length===l) break; vs=0; VURL_L.forEach(x=>vs+=(memBlobs[x.k]||{}).size||0); } }
  auTrim(""); while(SNAP.size>(hard||MEMO.lite?1:MEMO.snap)) SNAP.delete(SNAP.keys().next().value);
  }catch(e){} }
/* 解開的歌：留 keep 那首；正在放的歌聲音引擎自己抓著，不會斷 */
function auTrim(keep){ try{ if(!keep&&(ui.rc||ui.tp||ui.lsDemo||/concert|stick|live/.test(location.hash))) return; Object.keys(auBuf).forEach(k=>{ if(k!==keep) delete auBuf[k]; }); }catch(e){} }
addEventListener("hashchange",()=>{ clearTimeout(memTrim.t); memTrim.t=setTimeout(memTrim,1500); });
document.addEventListener("visibilitychange",()=>{ if(document.hidden) memTrim(true); });   /* 切出去的時候放掉多一點：iPhone 才不會把背景的 App 關掉 */
setInterval(()=>{ if(!document.hidden) memTrim(); },45e3);

/* 網路上的照片：還沒滑到的先不載（以前一進頁就全部載）。載過的不動，重畫時才不會閃 */
function imgLazy(html){ let n=0; return html.replace(/<img\b[^>]*>/g,t=>{ if(t.indexOf("loading=")>0) return t; const m=/\ssrc="(https?:[^"]+)"/.exec(t); if(!m||++n<=6||IMR.has(m[1].replace(/&amp;/g,"&"))) return t; return '<img loading="lazy"'+t.slice(4); }); }

/* 聊天室、動態裡存在手機的照片：靠近畫面才讀出來 */
const MEM_IO="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; MEM_IO.unobserve(e.target); memImg(e.target); }),{rootMargin:"1400px 600px"}):null;
async function memImg(el){ const id=el.dataset.mid, u=await mediaSrc(id); if(u){ memTouch(id); el.src=u; } else { const b=el.closest(".t-photo,button"); if(b) b.classList.add("gone"); } }
function memHyd(el){ el.dataset.hyd="1"; const u=mediaURL[el.dataset.mid]; if(u){ memTouch(el.dataset.mid); el.src=u; return; } if(MEM_IO) MEM_IO.observe(el); else memImg(el); }

/* 閃退紀錄：開著的時候每 5 秒打卡，正常離開會清掉；下次打開還留著＝被 iPhone 關掉了 */
const CRK="hc_alive", CRS="daisuki_crashes";
const crLeave=()=>{ try{ localStorage.removeItem(CRK); }catch(e){} };
function crNow(){ let b=0; Object.keys(memBlobs).forEach(k=>b+=(memBlobs[k]||{}).size||0); return {t:Date.now(),h:location.hash.slice(0,60),v:BUILD,b:Math.round(b/1e6),i:document.images.length,c:document.querySelectorAll("canvas").length,vd:document.querySelectorAll("video").length,up:Math.round(performance.now()/1000)}; }
function crBeat(){ if(document.hidden) return; try{ localStorage.setItem(CRK,JSON.stringify(crNow())); }catch(e){} }
function crPut(c,x){ const put=n=>{ try{ if(!session()||(HB_ON&&(!HB.tok||!HB.pulled))){ if(n<40) setTimeout(()=>put(n+1),3000); return; } const e=session().email; S.set(CRS,[...(S.get(CRS,[])||[]),{id:"cr"+c.t.toString(36)+"_"+e,e,ts:c.t,h:c.h,b:c.b,i:c.i,c:c.c,vd:c.vd,up:c.up,ios:(/OS (\d+_\d+)/.exec(navigator.userAgent)||[])[1]||"",...x}].slice(-60)); }catch(y){} }; setTimeout(()=>put(0),6000); }
{ let c=null; try{ c=JSON.parse(localStorage.getItem(CRK)||"null"); }catch(e){} crLeave();
  if(c&&Date.now()-c.t<25e3){ MEMO.lite=true; crPut(c); } }
setInterval(crBeat,5000); addEventListener("pagehide",crLeave); document.addEventListener("visibilitychange",()=>{ document.hidden?crLeave():crBeat(); });
function crView(){ const L=(S.get(CRS,[])||[]).slice().reverse().slice(0,20); if(!L.length) return ""; const nm=e=>(ACCOUNTS[e]||{}).name||e;
  return `<div class="section-h">被手機關掉的紀錄</div><section class="card cu-c">${L.map(x=>`<div class="cu-r"><span>${esc(nm(x.e))}・${new Date(x.ts).toLocaleString("zh-TW",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})}<br>${x.bg?"切出去時在背景被關掉":"用到一半被關掉"}・${esc(String(x.h||"").replace(/^#\//,""))}</span><b>照片 ${x.b}MB・圖 ${x.i}・3D ${x.c}・影片 ${x.vd}</b></div>`).join("")}</section>`; }
