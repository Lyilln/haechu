/* ===== 12/21 Beatmap Studio（管理員）：自動排譜 → 試玩 → 手動微調 → 設成正式 =====
   ・一首歌四種難度（EASY／NORMAL／HARD／SUPER HARD）都自動排好；等級評價用「正式」那一個（預設 NORMAL）
   ・強度條：整首歌哪裡是主歌（淡）、哪裡是副歌（亮），副歌的音符自動比較多
   ・整首對拍：整份譜往前／往後挪 10 毫秒（自動抓的第一拍不準時用）
   ・微調：直式格子（一格＝十六分音符，下面早、上面晚），點空格加音符、點音符刪掉；切「長按」後點起點再點終點；可以從畫面這裡播放對著聽
   ・手動改過的難度標「已微調」；重新排譜會問要不要蓋掉 */
const prhSgOf=key=>((S.get(SVRG,{})||{})[key])||null;
const prhSgEdit=(key,fn)=>mkEdit(SVRG,v=>{ const o={...(v&&typeof v==="object"?v:{})}, sg=o[key]?{...o[key]}:null; if(!sg) return false; if(fn(sg)===false) return false; if(sg.charts) sg.chart=sg.charts[sg.diff||"n"]||sg.chart; o[key]=sg; return {v:o}; });
function prhStudio(key){ const sg=prhSgOf(key); if(!sg){ toast("還沒上傳歌"); return; } ui.bsKey=key; const C=sg.charts||{n:sg.chart||[]}, ed=sg.ed||{}, dk=sg.diff||"n", sec=Math.round((sg.dur||0)/1000);
  const mx=L=>{ let m=0; for(let i=0,j=0;i<L.length;i++){ while(L[i][0]-L[j][0]>1000) j++; m=Math.max(m,i-j+1); } return m; };
  setLayer(`<div class="tiei bs"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>Beatmap Studio</b><span class="sh-sp"></span></header><div class="tiei-body">
    <section class="bs-hd"><small>${key==="next"?"下一季":"這一季"}・等級評價</small><h2>${esc(sg.name||"")}</h2><div class="bs-meta"><span><b>${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}</b>長度</span><span><b>${sg.bpm?Math.round(sg.bpm):"－"}</b>BPM</span><span><b>${(sg.off||0)>0?"+":""}${sg.off||0}</b>對拍 ms</span></div>
      <div class="bs-int"><canvas id="bsInt"></canvas><div class="bs-lg"><i></i>主歌<i class="hi"></i>副歌（音符比較多）</div></div></section>
    <div class="sva-h">難度</div><section class="card studio sva-card">${Object.keys(PRH_DF).map(k=>{ const L=C[k]; return `<div class="bs-row ${dk===k?"on":""}"><button class="bs-rd" data-bs="diff" data-v="${k}" aria-label="設成正式"><i></i></button><div><b>${PRH_DF[k].n}${dk===k?"<em>正式</em>":""}${ed[k]?"<em class=\"ed\">已微調</em>":""}</b><small>${L?`${L.length} 顆・最多每秒 ${mx(L)} 顆・長按 ${L.filter(x=>x[2]).length}・雙押 ${L.filter((x,i)=>L[i+1]&&L[i+1][0]===x[0]).length}`:"還沒排"}</small></div>${L?`<button class="sva-b sm" data-bs="try" data-v="${k}">試玩</button><button class="sva-b sm" data-bs="edit" data-v="${k}">微調</button>`:""}</div>`; }).join("")}</section>
    <p class="ae-tip sva-note">等級評價用「正式」那一個難度，練習生只會玩到它。點左邊的圓圈換正式難度。</p>
    <div class="sva-h">整首對拍</div><section class="card studio sva-card"><div class="sva-row"><div><b>音符整體${(sg.off||0)<0?"提早":"延後"} ${Math.abs(sg.off||0)} 毫秒</b><small>試玩覺得整首都早或都晚，用這個調；只有幾顆不對用「微調」</small></div><button class="sva-b sm" data-bs="off" data-v="-10">早 10</button><button class="sva-b sm" data-bs="off" data-v="10">晚 10</button></div></section>
    <div class="sva-h">重新排譜</div><section class="card studio sva-card"><div class="sva-row"><div><b>用最新的排譜規則再排一次</b><small>${Object.keys(ed).length?"手動微調過的難度會被蓋掉":"四種難度都會重排"}</small></div><button class="sva-b" data-bs="regen">${ui.bsBusy?"分析中…":"重新排譜"}</button></div></section></div></div>`);
  setTimeout(()=>prhIntDraw(sg),30); }
function prhIntDraw(sg){ const c=document.getElementById("bsInt"); if(!c||!sg.int) return; const W=c.clientWidth||320, H=46, d=Math.min(2,devicePixelRatio||1); c.width=W*d; c.height=H*d; const g=c.getContext("2d"); g.scale(d,d);
  const I=[...sg.int].map(ch=>(ch.charCodeAt(0)-48)/74), E=sg.env?[...sg.env].map(ch=>(ch.charCodeAt(0)-48)/74):I;
  for(let x=0;x<W;x++){ const k=Math.floor(x/W*I.length), v=I[k]||0, e=E[k]||0, h=4+e*(H-6); g.fillStyle=v>.6?`rgba(236,72,153,${.45+v*.5})`:`rgba(139,92,246,${.2+v*.4})`; g.fillRect(x,(H-h)/2,1,h); } }
/* 重新分析（要重新抓音檔） */
async function prhRegen(key){ const sg=prhSgOf(key); if(!sg) return; ui.bsBusy=1; prhStudio(key);
  try{ const r=await fetch(sg.url); if(!r.ok) throw 0; const R=await prhChart(await r.arrayBuffer()); await prhSgEdit(key,o=>{ o.charts=R.charts; o.bpm=R.bpm; o.ph=R.ph; o.env=R.env; o.int=R.int; o.dur=R.dur; o.ed={}; o.diff=o.diff||"n"; }); toast("四種難度都重排好了"); }
  catch(e){ toast("歌載不下來，等一下再試"); } finally{ ui.bsBusy=0; if(ui.bsKey===key&&document.querySelector(".tiei.bs")) prhStudio(key); } }

/* ---- 微調編輯器 ---- */
const BME={};
function prhEdit(key,dk){ const sg=prhSgOf(key); if(!sg) return; const L=((sg.charts||{})[dk]||sg.chart||[]).map(x=>x.slice());
  const ph=(sg.ph||0)/1000, step=60/(sg.bpm||120)/4, rows=Math.ceil(((sg.dur||60000)/1000-ph)/step)+4;
  Object.assign(BME,{key,dk,sg,L,ph,step,rows,y:0,mode:"tap",hs:null,dirty:0,play:0});
  const el=document.createElement("div"); el.id="bme"; el.className="bme";
  el.innerHTML=`<header class="bme-h"><button data-bm="x" aria-label="關閉">${XI}</button><b>${esc(PRH_DF[dk].n)}・微調</b><button class="bme-sv" data-bm="save">存檔</button></header>
    <div class="bme-tb"><div class="prh-seg"><button class="on" data-bm="m" data-v="tap">點按</button><button data-bm="m" data-v="hold">長按</button></div><button class="bme-pl" data-bm="play">▶ 從這裡播放</button><span id="bmeN"></span></div>
    <canvas id="bmeC"></canvas><p class="bme-tip" id="bmeT">下面早、上面晚，上下滑動找位置。點空格加音符，點音符刪掉。</p>`;
  document.body.appendChild(el); document.documentElement.classList.add("prh-lock");
  const c=document.getElementById("bmeC"); BME.c=c; bmeSize(); bmeDraw();
  let st=null; c.addEventListener("touchstart",e=>{ e.preventDefault(); const t=e.touches[0]; st={x:t.clientX,y:t.clientY,y0:BME.y,mv:0}; },{passive:false});
  c.addEventListener("touchmove",e=>{ e.preventDefault(); if(!st) return; const t=e.touches[0], dy=t.clientY-st.y; if(Math.abs(dy)>6) st.mv=1; BME.y=Math.max(0,Math.min(BME.rows-4,st.y0+dy/BME.rh)); bmeDraw(); },{passive:false});
  c.addEventListener("touchend",e=>{ if(st&&!st.mv){ const r=c.getBoundingClientRect(); bmeTap(st.x-r.left,st.y-r.top); } st=null; });
  c.addEventListener("mousedown",e=>{ st={x:e.clientX,y:e.clientY,y0:BME.y,mv:0}; });
  c.addEventListener("mousemove",e=>{ if(!st||!e.buttons) return; const dy=e.clientY-st.y; if(Math.abs(dy)>6) st.mv=1; BME.y=Math.max(0,Math.min(BME.rows-4,st.y0+dy/BME.rh)); bmeDraw(); });
  c.addEventListener("mouseup",e=>{ if(st&&!st.mv){ const r=c.getBoundingClientRect(); bmeTap(e.clientX-r.left,e.clientY-r.top); } st=null; });
  c.addEventListener("wheel",e=>{ e.preventDefault(); BME.y=Math.max(0,Math.min(BME.rows-4,BME.y-e.deltaY/BME.rh)); bmeDraw(); },{passive:false}); }
function bmeSize(){ const c=BME.c; if(!c) return; const r=c.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); c.width=r.width*d; c.height=r.height*d; BME.W=r.width; BME.H=r.height; BME.d=d; BME.rh=22; }
const bmeRow=ms=>Math.round((ms/1000-BME.ph)/BME.step);
const bmeMs=row=>Math.round((BME.ph+row*BME.step)*1000);
function bmeGeo(){ const W=BME.W, H=BME.H, lw=Math.min(80,(W-96)/4), L0=Math.max(34,(W-lw*4)/2), base=H-30; return {W,H,lw,L0,base,yOf:row=>base-(row-BME.y)*BME.rh}; }
function bmeDraw(){ const c=BME.c; if(!c) return; const g=c.getContext("2d"), {W,H,lw,L0,base,yOf}=bmeGeo(); g.setTransform(BME.d,0,0,BME.d,0,0); g.fillStyle="#120822"; g.fillRect(0,0,W,H);
  const r0=Math.floor(BME.y)-1, r1=r0+Math.ceil(H/BME.rh)+2;
  for(let r=Math.max(0,r0);r<=r1;r++){ const y=yOf(r), bar=r%16===0, bt=r%4===0; g.fillStyle=bar?"rgba(255,255,255,.35)":bt?"rgba(255,255,255,.14)":"rgba(255,255,255,.05)"; g.fillRect(L0,y,lw*4,bar?2:1);
    if(bar){ g.fillStyle="rgba(255,255,255,.55)"; g.font="11px sans-serif"; g.textAlign="right"; g.fillText(String(r/16+1),L0-8,y+4); const t=BME.ph+r*BME.step; g.textAlign="left"; g.fillStyle="rgba(255,255,255,.35)"; g.fillText(`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`,L0+lw*4+6,y+4); } }
  for(let i=0;i<=4;i++){ g.fillStyle="rgba(255,255,255,.12)"; g.fillRect(L0+lw*i,0,1,H); }
  const CL=["#FF8AD8","#B89CFF","#B89CFF","#FF8AD8"];
  BME.L.forEach(([ms,l,d])=>{ const r=(ms/1000-BME.ph)/BME.step, re=r+d/1000/BME.step; if(re<r0-1||r>r1+1) return; const x=L0+lw*l+4, y=yOf(r);
    if(d){ const y2=yOf(re); g.fillStyle="rgba(255,170,230,.45)"; g.fillRect(x+lw*.2,y2,lw-8-lw*.4,y-y2); }
    g.fillStyle=CL[l]; g.fillRect(x,y-6,lw-8,12); g.fillStyle="rgba(255,255,255,.8)"; g.fillRect(x,y-6,lw-8,3); });
  if(BME.hs){ const y=yOf(BME.hs.r); g.strokeStyle="#FFE3F6"; g.lineWidth=2; g.strokeRect(L0+lw*BME.hs.l+3,y-8,lw-6,16); }
  if(BME.play){ const pr=(BME.pt-BME.ph)/BME.step, y=yOf(pr); g.fillStyle="#4ADE80"; g.fillRect(L0-6,y-1,lw*4+12,3); }
  const N=document.getElementById("bmeN"); if(N) N.textContent=`${BME.L.length} 顆${BME.dirty?"・未存":""}`; }
function bmeTap(x,y){ if(BME.play){ bmeStop(); return; } const {lw,L0,base}=bmeGeo(), l=Math.floor((x-L0)/lw); if(l<0||l>3) return; const r=Math.round(BME.y+(base-y)/BME.rh); if(r<0) return;
  const hit=BME.L.findIndex(n=>n[1]===l&&Math.abs(bmeRow(n[0])-r)<=0);
  if(BME.mode==="tap"){ if(hit>=0) BME.L.splice(hit,1); else BME.L.push([bmeMs(r),l,0]); }
  else { if(!BME.hs){ if(hit>=0&&BME.L[hit][2]){ BME.L[hit][2]=0; } else BME.hs={r,l}; } else { if(l===BME.hs.l&&r>BME.hs.r){ const ms=bmeMs(BME.hs.r), i=BME.L.findIndex(n=>n[1]===l&&bmeRow(n[0])===BME.hs.r); const d=bmeMs(r)-ms; if(i>=0) BME.L[i][2]=d; else BME.L.push([ms,l,d]); BME.L=BME.L.filter(n=>!(n[1]===l&&bmeRow(n[0])>BME.hs.r&&bmeRow(n[0])<=r)); } BME.hs=null; } }
  BME.L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); BME.dirty=1; try{ prhAcOk(); prhTick("GREAT"); }catch(e){} bmeDraw(); }
async function bmePlay(){ if(BME.play){ bmeStop(); return; } const sg=BME.sg; if(!BME.au){ BME.au=new Audio(); BME.au.setAttribute("playsinline",""); try{ const r=await fetch(sg.url); BME.obj=URL.createObjectURL(await r.blob()); BME.au.src=BME.obj; }catch(e){ BME.au.src=sg.url; } }
  const t0=Math.max(0,BME.ph+BME.y*BME.step-.5); try{ BME.au.currentTime=t0; }catch(e){} const p=BME.au.play(); if(p&&p.catch) p.catch(()=>{}); BME.play=1; document.querySelector("#bme .bme-pl").textContent="■ 停";
  const off=(sg.off||0)/1000; (function loop(){ if(!BME.play) return; BME.pt=BME.au.currentTime-off; BME.y=Math.max(0,(BME.pt-BME.ph)/BME.step-3); bmeDraw(); if(BME.au.ended){ bmeStop(); return; } BME.raf=requestAnimationFrame(loop); })(); }
function bmeStop(){ BME.play=0; cancelAnimationFrame(BME.raf); try{ BME.au&&BME.au.pause(); }catch(e){} const b=document.querySelector("#bme .bme-pl"); if(b) b.textContent="▶ 從這裡播放"; bmeDraw(); }
function bmeClose(){ bmeStop(); try{ BME.obj&&URL.revokeObjectURL(BME.obj); }catch(e){} BME.au=null; BME.obj=null; const el=document.getElementById("bme"); if(el) el.remove(); document.documentElement.classList.remove("prh-lock"); }
function bmeSave(){ const {key,dk}=BME, L=BME.L.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]); prhSgEdit(key,o=>{ o.charts={...(o.charts||{n:o.chart||[]}),[dk]:L}; o.ed={...(o.ed||{}),[dk]:1}; }).then(()=>{ BME.dirty=0; toast(`${PRH_DF[dk].n} 存好了`); bmeDraw(); }).catch(()=>toast("沒有存到，再按一次")); }
addEventListener("resize",()=>{ if(document.getElementById("bme")){ bmeSize(); bmeDraw(); } });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-bs],#bme [data-bm],[data-a=\"prhStu\"]"); if(!b) return; e.stopPropagation(); const key=ui.bsKey;
  if(b.dataset.a==="prhStu"){ prhStudio(b.dataset.v); return; }
  const k=b.dataset.bs, v=b.dataset.v;
  if(k==="diff"){ prhSgEdit(key,o=>{ if(!o.charts||!o.charts[v]) return false; o.diff=v; }).then(()=>{ prhStudio(key); toast(`正式難度改成 ${PRH_DF[v].n}`); }); return; }
  if(k==="try"){ ui.prhDk=v; layer.innerHTML=""; prhOpen("try"); return; }
  if(k==="edit"){ layer.innerHTML=""; prhEdit(key,v); return; }
  if(k==="off"){ prhSgEdit(key,o=>{ o.off=Math.max(-300,Math.min(300,(o.off||0)+(+v))); }).then(()=>prhStudio(key)); return; }
  if(k==="regen"){ if(ui.bsBusy) return; const sg=prhSgOf(key); const go=()=>prhRegen(key); if(sg&&sg.ed&&Object.keys(sg.ed).length) ask("重新排譜？手動微調過的難度會被蓋掉。",go,{ok:"重新排譜"}); else go(); return; }
  const m=b.dataset.bm;
  if(m==="x"){ const done=()=>{ bmeClose(); prhStudio(BME.key); }; if(BME.dirty) ask("還沒存檔，確定離開？",done,{ok:"不存了，離開"}); else done(); return; }
  if(m==="save"){ bmeSave(); return; }
  if(m==="m"){ BME.mode=b.dataset.v; BME.hs=null; document.querySelectorAll("#bme [data-bm=m]").forEach(x=>x.classList.toggle("on",x===b)); const T=document.getElementById("bmeT"); if(T) T.textContent=BME.mode==="hold"?"長按：先點起點，再點同一軌上面的終點；點長按音符可以變回一般音符。":"下面早、上面晚，上下滑動找位置。點空格加音符，點音符刪掉。"; bmeDraw(); return; }
  if(m==="play"){ bmePlay(); return; } },true);
