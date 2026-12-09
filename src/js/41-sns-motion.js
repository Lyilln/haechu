/* 12/9 SNS 動作不要那麼僵：
   ・切下面分頁：內容淡入＋往上浮一點點（分頁列不動）
   ・按讚：愛心彈一下
   ・按鈕按下去會縮一下、放開彈回來（CSS） */
(function(){
  const mo=new MutationObserver(()=>{ if(!ui.snTabIn||Date.now()-ui.snTabIn>600) return; ui.snTabIn=0; const sn=document.querySelector("#root .sn"); if(!sn||matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sn.classList.remove("sn-tabin"); void sn.offsetWidth; sn.classList.add("sn-tabin"); setTimeout(()=>sn.classList.remove("sn-tabin"),400); });
  const go=()=>{ const r=document.getElementById("root"); if(r) mo.observe(r,{childList:true,subtree:true}); else setTimeout(go,300); }; go();
  document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('.sn [data-a="snLike"],.sn [data-a="snCmLk"]'); if(!b) return; const a=b.dataset.a, v=b.dataset.v||b.dataset.id||"";
    setTimeout(()=>{ const sel=`.sn [data-a="${a}"]`+(v?`[data-${b.dataset.v!=null?"v":"id"}="${CSS.escape(v)}"]`:""); document.querySelectorAll(sel).forEach(x=>{ x.classList.remove("sn-pop"); void x.offsetWidth; x.classList.add("sn-pop"); setTimeout(()=>x.classList.remove("sn-pop"),520); }); },30); },true);
})();

/* 12/9 限時動態：從點的頭像放大打開、縮回頭像收起、往下拉跟著手指走（拉夠了就收），換下一個人從右邊滑進來 */
const SNST={x:innerWidth/2,y:120};
document.addEventListener("click",e=>{ if(!document.querySelector(".sn-story")&&e.target.closest&&e.target.closest(".sn")){ SNST.x=e.clientX; SNST.y=e.clientY; } },true);
function snStAnim(st,uid){ const el=layer.querySelector(".sn-story"); if(!el||matchMedia("(prefers-reduced-motion: reduce)").matches){ st._lu=uid; return; }
  if(!st._lu){ el.style.setProperty("--ox",SNST.x+"px"); el.style.setProperty("--oy",SNST.y+"px"); el.classList.add("sn-stin"); }
  else if(st._lu!==uid) el.classList.add("sn-stnx");
  st._lu=uid; setTimeout(()=>el.classList.remove("sn-stin","sn-stnx"),420); }
function snStClose(){ const el=layer.querySelector(".sn-story"); const fin=()=>{ if(layer.querySelector(".sn-story")) layer.innerHTML=""; render(); };
  if(!el||matchMedia("(prefers-reduced-motion: reduce)").matches) return fin();
  el.style.setProperty("--ox",SNST.x+"px"); el.style.setProperty("--oy",SNST.y+"px"); el.classList.remove("sn-stin","sn-stnx"); el.classList.add("sn-stout"); el.querySelectorAll("video").forEach(v=>{ try{ v.pause(); }catch(e){} }); setTimeout(fin,260); }
/* 往下拉關掉 */
(function(){ let o=null;
  document.addEventListener("touchstart",e=>{ const el=e.target.closest&&e.target.closest(".sn-story"); o=el&&!document.querySelector(".sn-stpop")&&e.touches.length===1?{el,y:e.touches[0].clientY,x:e.touches[0].clientX,dy:0,on:false}:null; },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!o) return; const t=e.touches[0], dy=t.clientY-o.y, dx=t.clientX-o.x; if(!o.on){ if(dy>12&&dy>Math.abs(dx)*1.3){ o.on=true; clearTimeout(ui.snStT); o.el.classList.add("sn-stdrag"); } else if(Math.abs(dx)>12||dy<-12){ o=null; return; } else return; }
    o.dy=Math.max(0,dy); const k=Math.min(1,o.dy/600); o.el.style.transform=`translate3d(${dx*.4}px,${o.dy}px,0) scale(${1-k*.35})`; o.el.style.borderRadius=Math.min(28,o.dy/6)+"px"; o.el.style.setProperty("--bg",String(1-k*1.2)); },{passive:true});
  document.addEventListener("touchend",()=>{ if(!o) return; const x=o; o=null; if(!x.on) return; x.el.classList.remove("sn-stdrag");
    if(x.dy>110){ clearTimeout(ui.snStT); ui.snStory=null; try{ snMusStop(); }catch(e){} x.el.style.transition="transform .24s cubic-bezier(.4,0,.6,1),opacity .24s"; x.el.style.transform=`translate3d(0,${x.dy+140}px,0) scale(.5)`; x.el.style.opacity="0"; x.el.querySelectorAll("video").forEach(v=>{ try{ v.pause(); }catch(e){} }); setTimeout(()=>{ layer.innerHTML=""; render(); },240); }
    else { x.el.style.transition="transform .32s cubic-bezier(.3,1.3,.5,1),border-radius .32s"; x.el.style.transform=""; x.el.style.borderRadius=""; x.el.style.removeProperty("--bg"); setTimeout(()=>{ x.el.style.transition=""; },340); const st=ui.snStory; if(st){ clearTimeout(ui.snStT); ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },3000); } } },{passive:true});
})();
