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
