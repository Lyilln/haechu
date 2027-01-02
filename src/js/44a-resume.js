/* ===== 重新載入時不要白一片（1/2 她：還是會整片白、回到原畫面、又跳假的更新提示）=====
   整頁重新載入有三種：手機把網頁關掉、切出去時在背景被關掉、我們自己換新版。看起來都是「白一下 → 原本的畫面」。
   ・平常先記下現在的畫面（只放在這次開著的 App 裡，登出就清掉），重新載入時 index.html 先把它擺回來，等程式好了再無縫換成真的
   ・新版本：剛打開、剛回來而且還沒碰畫面 → 直接換好，不跳提示；一直開著在用的才提醒，最多 30 分鐘一次
   ・index.html 開頭：手機有時會拿出以前存的舊檔，又把舊版當成現在的版本 → 記住開過的最新版，拿到舊的就馬上換回來 */
const SNK="hc_snap", UPT={at:Date.now(),tch:false,t:0};
["pointerdown","keydown"].forEach(k=>addEventListener(k,()=>{ UPT.tch=true; },{capture:true,passive:true}));
function snapSave(){ try{ if(window.__hcSnap||!session()||ui.resuming||(typeof sbxOn==="function"&&sbxOn())||!root.querySelector(":scope > .app")){ if(!window.__hcSnap&&!session()) sessionStorage.removeItem(SNK); return; }
  const sig=location.hash+"|"+Math.round(scrollY/40)+"|"+root.childElementCount+"|"+(ui._pHtml||"").length; if(snapSave.sig===sig) return; snapSave.sig=sig;
  const html=root.innerHTML.replace(/\ssrc="blob:[^"]*"/g,"").replace(/url\((?:&quot;|'|")?blob:[^)]*\)/g,"none").replace(/\sautoplay(="[^"]*")?/g,"").replace(/\bpg-[\w-]+/g,"").replace(/\sid="(tev|win)"/g,""), H=document.documentElement;
  if(html.length>9e5){ sessionStorage.removeItem(SNK); return; }
  sessionStorage.setItem(SNK,JSON.stringify({h:location.hash,y:Math.round(scrollY),t:Date.now(),u:H.style.getPropertyValue("--uniH"),html})); }catch(e){ try{ sessionStorage.removeItem(SNK); }catch(x){} } }
setInterval(()=>{ if(!document.hidden) snapSave(); },4000);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) snapSave(); });
/* 真的畫面要畫出來了：把墊著的拿掉，位置留在原本的地方 */
function snapOff(){ const s=window.__hcSnap; if(!s) return; window.__hcSnap=null; root.innerHTML=""; root.style.pointerEvents=""; if(s.h===location.hash&&!/chat|tie/.test(s.h)) [0,60,400].forEach(d=>setTimeout(()=>{ if(!UPT.tch&&location.hash===s.h) scrollTo(0,s.y); },d)); }
setTimeout(()=>{ if(window.__hcSnap){ snapOff(); try{ ui._ph=null; render(); }catch(e){} } },15e3);

/* ---------- 換新版 ---------- */
const upBusy=()=>!!(layer.innerHTML||document.getElementById("sbO")||document.documentElement.classList.contains("pk-on")||ui.snDraft||ui.rc||ui.rg||ui.lsDemo||document.querySelector("#askLayer .t-modal-w,#askTLayer .t-modal-w,#coach,.fv2")||[...document.querySelectorAll("video,audio")].some(v=>!v.paused&&!v.muted)||Object.values(UPQ).some(q=>q&&!q.done)||[...document.querySelectorAll("textarea,input")].some(x=>!["file","range","checkbox","radio","hidden"].includes(x.type)&&String(x.value||"").trim()));
function upGo(v){ snapSave.sig=""; snapSave(); try{ navSave(); }catch(e){} location.replace(location.pathname+"?v="+encodeURIComponent(v||Date.now().toString(36))+location.hash); }
/* 剛打開或剛回來（12 秒內）、還沒碰畫面、也沒有事情做到一半 */
const upCalm=()=>!UPT.tch&&Date.now()-UPT.at<12e3&&!upBusy();
function upTell(v,quiet){ if(upCalm()){ upGo(v); return; } if(quiet) return; try{ const o=JSON.parse(localStorage.getItem("hc_ver_t")||"{}"); if(o.v===v||Date.now()-(o.t||0)<30*60e3) return; localStorage.setItem("hc_ver_t",JSON.stringify({v,t:Date.now()})); }catch(e){} toast("HAECHU 有新版本","更新","appReload"); }
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ UPT.t=Date.now(); return; } if(UPT.t&&Date.now()-UPT.t>90e3){ UPT.at=Date.now(); UPT.tch=false; if(ui.verNew&&ui.verNew>BUILD&&upCalm()) upGo(ui.verNew); } });

/* ---------- 在背景被手機關掉的：也記下來 ---------- */
const CRB="hc_bg"; try{ const b=JSON.parse(sessionStorage.getItem(CRB)||"null"); sessionStorage.removeItem(CRB); if(b) crPut(b,{bg:1}); }catch(e){}
addEventListener("pagehide",()=>{ try{ sessionStorage.removeItem(CRB); }catch(e){} });
document.addEventListener("visibilitychange",()=>{ try{ if(document.hidden) sessionStorage.setItem(CRB,JSON.stringify(crNow())); else sessionStorage.removeItem(CRB); }catch(e){} });
