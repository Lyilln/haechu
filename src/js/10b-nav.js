/* ===== 導覽列（1/2 她：UI、UX 優化；換圖示不能動到有換主題的人；切換有點卡）=====
   ・卡的原因：按下去要等新頁面整個做完，導覽列才動。現在按下去光圈、圖示馬上動（交給顯示晶片跑），下一格才做頁面
   ・NVI＝新圖示，只給沒有套主題的人；套了主題的人（thCur() 有值）一律用原本那套，主題沒附的圖示也是
   ・再按一次目前的分頁：滑回最上面；10 分鐘內切回來，停在剛剛看到的地方 */
let NVI0=null; const NVI=()=>NVI0||(NVI0=(()=>{ const d='stroke="var(--nvd)"', H="M12 20.3S4 15.6 4 9.8A4.45 4.45 0 0 1 12 7.1a4.45 4.45 0 0 1 8 2.700c0 5.800-8 10.500-8 10.500z",
  T="M5 6.400h14A1.500 1.500 0 0 1 20.500 7.900v2.250a1.900 1.900 0 0 0 0 3.700v2.250a1.500 1.500 0 0 1-1.500 1.500H5a1.500 1.500 0 0 1-1.500-1.500v-2.250a1.900 1.900 0 0 0 0-3.700V7.900A1.500 1.500 0 0 1 5 6.400z", TH="M9.700 14.700s-2.700-1.500-2.700-3.300a1.400 1.400 0 0 1 2.700-.5 1.400 1.400 0 0 1 2.700.5c0 1.800-2.700 3.300-2.700 3.300z", TD="M15.700 9.100v.9M15.700 11.600v.9M15.700 14.100v.9",
  B="M12 11C10 7.300 5.900 5.300 4.300 6.900s-.5 6.100 2.600 6.300c2.100.1 3.800-.9 5.100-2.200z", B2="M12 11c2-3.700 6.100-5.700 7.700-4.100s.5 6.100-2.600 6.300c-2.100.1-3.800-.9-5.100-2.200z", BT="M10.900 12.700 8.200 19M13.100 12.700l2.700 6.300",
  S="M11.300 4.300l2 5 5.300.4-4.100 3.400 1.300 5.200-4.500-2.900-4.500 2.900 1.300-5.200L4 9.700l5.300-.4z", SP="M19 15.400v3.400M17.300 17.100h3.400M18.600 3.400v2.200M17.500 4.500h2.200",
  G='<path d="M4.700 4.600h5.800l-.5 4.600a2.420 2.420 0 0 1-4.800 0z"/>', GL="M7.600 11.500v6.800M5.500 18.600h4.200",
  C="M5.400 17 4 8.500l4.300 3.300L12 5.700l3.700 6.100L20 8.500 18.600 17z", CB="M6 20.100h12",
  P="M5.700 8.200h12.600l-1 11a1.700 1.700 0 0 1-1.700 1.500H8.400a1.700 1.700 0 0 1-1.700-1.500z", PH="M12 17.500s-2.700-1.500-2.700-3.300a1.400 1.400 0 0 1 2.700-.5 1.400 1.400 0 0 1 2.700.5c0 1.800-2.700 3.300-2.700 3.300z";
  const gl=f=>`<g transform="rotate(9 7.600 11)">${G}<path d="${GL}"/>${f?`<path d="M6.200 6.500h2.800" ${d}/>`:`<path d="M5.100 7.200h5.100"/>`}</g><g transform="rotate(-9 16.400 11) translate(8.800 0)">${G}<path d="${GL}"/>${f?`<path d="M6.200 6.500h2.800" ${d}/>`:`<path d="M5.100 7.200h5.100"/>`}</g><path d="M12 1.800v1.500"/>`, p=x=>`<path d="${x}"/>`;
  const home=UNI_SV(p(H)+p("M7.300 9.700a2 2 0 0 1 1.700-1.900"),p(H)+`<path d="M7.300 9.700a2 2 0 0 1 1.700-1.900" fill="none" ${d}/>`);
  return {home, live:UNI_SV(p(T)+p(TH)+p(TD),p(T)+`<path d="${TH}" fill="var(--nvd)" stroke="none"/><path d="${TD}" ${d}/>`),
    whisper:UNI_SV(p(B)+p(B2)+p(BT)+'<circle cx="12" cy="11.300" r="1.700"/>',p(B)+p(B2)+`<path d="${BT}" fill="none"/><circle cx="12" cy="11.300" r="1.800" ${d} stroke-width="1.300"/>`),
    core:UNI_SV(p(S)+p(SP),p(S)+`<path d="${SP}" fill="none"/>`), foc:UNI_SV(gl(0),gl(1)),
    sns:UNI_SV('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.700"/><circle cx="16.600" cy="7.400" r=".5" fill="currentColor"/>',`<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.700" fill="none" ${d}/><circle cx="16.600" cy="7.400" r=".55" fill="var(--nvd)" ${d}/>`),
    shop:UNI_SV(p(P)+p("M8.900 10.400V7.300a3.100 3.100 0 0 1 6.200 0v3.100"),p(P)+`<path d="M8.900 8V7.300a3.100 3.100 0 0 1 6.200 0V8" fill="none"/><path d="${PH}" fill="var(--nvd)" stroke="none"/>`),
    me:UNI_SV(p(C)+p(CB)+'<circle cx="12" cy="13.700" r=".7" fill="currentColor"/>',p(C)+p(CB)+`<circle cx="12" cy="13.500" r=".9" fill="var(--nvd)" ${d}/>`)}; })());
const nvIc=(k,old)=>{ const s=session(); return !s||s.role==="admin"||thCur()?old:NVI()[k]||old; };

/* 先把導覽列換成「已經切過去」的樣子 */
function navMark(nav,i){ const B=[...nav.querySelectorAll(".nav-btn")], L=nav.querySelector(".nav-lens"); let f=B.findIndex(b=>b.classList.contains("on"));
  B.forEach((b,k)=>{ const on=k===i; if(b.classList.contains("on")===on) return; b.classList.toggle("on",on); if(on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
    const im=b.querySelector(".th-ic"); if(im){ const h=thIcon(b.dataset.v,on); if(h) im.outerHTML=h; } });   /* 主題有「選中時」的圖就一起換 */
  if(L){ L.style.setProperty("--i",i); L.style.setProperty("--f",i); AN.lens(L,f,i); } }
/* 頁面沒有真的換過去（例如被擋下來）→ 導覽列改回正確的 */
function navFix(){ const nav=root.querySelector(":scope > .nav")||root.querySelector(".sn-nav2"); if(!nav||!ui._pNav) return; const t=document.createElement("template"); t.innerHTML=ui._pNav; const a=[...t.content.querySelectorAll(".nav-btn")], i=a.findIndex(b=>b.classList.contains("on")), b=nav.querySelectorAll(".nav-btn"); if(i>=0&&a.length===b.length&&!b[i].classList.contains("on")) navMark(nav,i); }
const TABY=new Map(); let navTk=0;
function navLater(el,sel,after){ const k=++navTk, run=()=>{ if(k!==navTk||run.d) return; run.d=1; const b=el.isConnected?el:document.querySelector(sel); if(!b) return; AN.tab=performance.now(); b.__go=1; b.click(); b.__go=0; if(after) after(); };
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(run,0))); setTimeout(run,110); }   /* 先讓畫面更新一格，再做頁面 */
function navGo(b){ const nav=b.closest(".nav"), sn=nav.classList.contains("sn-nav2"); window.__navTap=Date.now();
  if(b.classList.contains("on")){ if(sn||NAV_BASE+NAV_D>0||scrollY<60||document.querySelector(".t-page,main.fm")) return false; navTk++; window.scrollTo({top:0,behavior:AN.rm&&AN.rm()?"auto":"smooth"}); return true; }
  const h0=location.hash, y0=scrollY; navMark(nav,[...nav.querySelectorAll(".nav-btn")].indexOf(b));
  navLater(b,`.nav .nav-btn[data-v="${b.dataset.v}"]`,()=>{ if(!sn){ if(NAV_BASE+NAV_D===0&&h0!==location.hash) TABY.set(h0,{y:y0,t:Date.now()}); const o=TABY.get(location.hash); if(o&&h0!==location.hash&&Date.now()-o.t<6e5&&o.y>60&&!document.querySelector("#chat-end,main.fm,.sn-nav2")) window.scrollTo(0,o.y); } setTimeout(navFix,120); });
  return true; }
/* 管理員上面的 粉絲／藝人／管理：一樣先滑過去再換頁 */
function secMark(sw,r){ const i=["fan","artist","admin"].indexOf(r), W=sw.querySelector(".uni-sw-in"), f=parseFloat(W.style.getPropertyValue("--i")); sw.className="uni-sw s-"+r; W.style.setProperty("--i",i); sw.querySelectorAll("button").forEach((b,k)=>b.classList.toggle("on",k===i)); AN.lens(W.querySelector(".uni-sw-ind"),f,i); }
window.addEventListener("click",e=>{ const t=e.target&&e.target.closest?e.target:null; if(!t) return; const b=t.closest(".nav .nav-btn"), s=b?null:t.closest('.uni-sw [data-a="uniSec"]'), x=b||s; if(!x||x.__go) return;
  const stop=()=>{ e.stopImmediatePropagation(); e.preventDefault(); };
  if(b){ if(window.__navSw&&e.isTrusted){ stop(); return; } if(navGo(b)) stop(); return; }
  if(s.classList.contains("on")) return; stop(); secMark(s.closest(".uni-sw"),s.dataset.v); navLater(s,`.uni-sw [data-v="${s.dataset.v}"]`); },true);
