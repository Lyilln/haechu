/* ---------- 藝人燈控台：播放音樂 ---------- */

/* ---------- 管理員：音樂與應援詞 ---------- */
/* 錄應援詞：一行一句 → 播歌 → 在該喊的地方點一下 */
function rcOpen(sid){
  const tr=trackOf(sid), g=groupOf(songOf(sid).gid), ms=Object.keys(MEMBERS).filter(id=>MEMBERS[id].group===g.id&&!MEMBERS[id].official).map(id=>MEMBERS[id].name);
  ui.rc={sid,step:"edit"}; { const rc=ui.rc; audioUnlock(); trackBuffer(sid).then(b=>{ if(ui.rc===rc) rc.buf=b; }).catch(()=>{}).finally(()=>{ if(ui.rc===rc&&!rc.buf) mediaLoad(sid).then(m=>{ if(ui.rc===rc) rc.m=m; }); }); }
  const w=document.createElement("div"); w.id="rcW"; w.className="rc-w"; document.body.appendChild(w);
  w.innerHTML=`<div class="rc-box"><div class="rc-h"><b>錄應援詞</b><small>《${esc(songOf(sid).title)}》</small><button class="rg-x" data-a="rcClose" aria-label="關閉">${XI}</button></div>
    <p class="rc-p">① 先把應援詞打好，<b>一行一句</b>（照喊的順序）。框框裡已經先放了範例，可以直接改，不改就照範例喊。<br>② 按「開始錄」會播這首歌，聽到該喊的地方就<b>點一下大按鈕</b>，那一句的時間就記下來了。</p>
    <textarea id="rcTxt" class="rc-ta" placeholder="輸入文字" data-ex="${esc([g.name+"！",...ms.slice(0,3).map(n=>n+"！"),"사랑해！"].join("\n"))}">${esc((tr.chant||[]).length?(tr.chant||[]).map(c=>c.text).join("\n"):[g.name+"！",...ms.slice(0,3).map(n=>n+"！"),"사랑해！"].join("\n"))}</textarea>
    ${(tr.chant||[]).length?`<p class="rc-p">目前有 ${tr.chant.length} 句已經錄好。重錄會蓋掉。</p>`:""}
    <div class="rc-btns"><button class="btn btn-soft" data-a="rcClose">取消</button><button class="btn btn-main" data-a="rcStart">開始錄</button></div></div>`;
}
/* 錄應援詞：跟「試玩」用完全一樣的播法——點下去先解鎖聲音、倒數 3 秒，再開始放歌
   ・放了之後會確認「時間真的有在走」才算開始；1.5 秒還沒動，就出現「點這裡播放音樂」讓手指再點一次（iPhone 只認手指點的當下） */
async function rcStart(){
  const rc=ui.rc; if(!rc) return; const ta=document.getElementById("rcTxt"), raw=(ta.value||"").trim()?ta.value:(ta.dataset.ex||""); const lines=raw.split("\n").map(s=>s.trim()).filter(Boolean).slice(0,200);
  if(!lines.length){ toast("先打好應援詞，一行一句"); return; }
  try{ document.activeElement&&document.activeElement.blur&&document.activeElement.blur(); }catch(e){}
  audioUnlock();
  rc.lines=lines; rc.times=[]; rc.step="rec"; rc.playing=false; rc.noSound=false; rc.needTap=false; rc.dur=trackOf(rc.sid).dur; rc.zero=performance.now()+3000;
  rcPaint(); rcLoop(rc); rcPlay(rc);
}
async function rcPlay(rc){
  let buf=rc.buf; if(!buf){ try{ buf=await trackBuffer(rc.sid); }catch(e){} } if(ui.rc!==rc||rc.step!=="rec") return;
  const c=audioCtx(), wait=Math.max(0,rc.zero-performance.now());
  if(buf&&c){ rc.buf=buf; rc.dur=buf.duration; const src=c.createBufferSource(); src.buffer=buf; src.connect(c.destination); src.start(c.currentTime+wait/1000); rc.src=src; rc.ct0=c.currentTime+wait/1000;
    rc.zero+=((c.outputLatency||0)+(c.baseLatency||0))*1000; src.onended=()=>{ if(ui.rc===rc&&rc.step==="rec"&&rc.playing) rcEnd(); }; }
  else { const m=rc.m||await mediaLoad(rc.sid); if(ui.rc!==rc) return; if(!m){ rc.noSound=true; rcPaint(); return; } rc.media=m;
    setTimeout(async()=>{ if(ui.rc!==rc||rc.step!=="rec") return; try{ m.currentTime=0; await mediaPlay(m); }catch(e){ rc.needTap=true; rcPaint(); } },wait); }
  setTimeout(()=>rcCheck(rc),wait+1500);
}
/* 時間有在走才算真的在播 */
function rcHearing(rc){ if(rc.media) return !rc.media.paused&&rc.media.currentTime>.05; const c=sfxCtx; return !!(rc.src&&c&&c.state==="running"&&c.currentTime>rc.ct0+.05); }
function rcLoop(rc){ if(rc.media) rc.media.onended=()=>{ if(ui.rc===rc&&rc.step==="rec"&&rc.playing) rcEnd(); }; (function f(){ if(ui.rc!==rc||rc.step!=="rec") return;
  if(!rc.playing&&rcHearing(rc)){ rc.playing=true; rc.needTap=false; rcPaint(); }
  if(rc.media&&rc.playing) rc.zero=performance.now()-rc.media.currentTime*1000;
  else if(rc.src&&rc.playing&&sfxCtx) rc.zero=performance.now()-(sfxCtx.currentTime-rc.ct0)*1000+((sfxCtx.outputLatency||0)+(sfxCtx.baseLatency||0))*1000;
  const t=(performance.now()-rc.zero)/1000, el=document.getElementById("rcT"), pb=document.getElementById("rcPb");
  if(el) el.textContent=t<0&&!rc.playing?`${Math.ceil(-t)} 秒後開始`:(rc.playing?"♪ ":"⏸ ")+fmtDur(Math.max(0,t))+" / "+fmtDur(rc.dur); if(pb) pb.style.width=Math.max(0,Math.min(100,t/rc.dur*100))+"%";
  const cd=document.getElementById("rcCd"); if(cd) cd.textContent=t<0&&!rc.playing?String(Math.ceil(-t)):"";
  requestAnimationFrame(f); })(); }
async function rcCheck(rc){ if(ui.rc!==rc||rc.step!=="rec"||rc.playing) return; rc.needTap=true; rcPaint(); }
/* 手指點「播放音樂」：在點下去的當下重新從頭放 */
function rcKick(){ const rc=ui.rc; if(!rc||rc.step!=="rec") return; rc.needTap=false; rc.times=[];
  if(rc.src){ try{ rc.src.onended=null; rc.src.stop(); }catch(e){} rc.src=null; }
  const c=audioCtx();
  if(rc.buf&&c){ const src=c.createBufferSource(); src.buffer=rc.buf; src.connect(c.destination); src.start(c.currentTime+.05); rc.src=src; rc.ct0=c.currentTime+.05; src.onended=()=>{ if(ui.rc===rc&&rc.step==="rec"&&rc.playing) rcEnd(); }; }
  const m=rc.media||(rc.buf?null:mediaEl()); if(m&&!rc.buf){ rc.media=m; try{ m.currentTime=0; mediaPlay(m).catch(()=>{}); }catch(e){} }
  rc.zero=performance.now()+50; rcPaint();
  setTimeout(()=>{ if(ui.rc!==rc||rc.playing||rc.step!=="rec") return;
    // Web Audio 還是不動 → 換聲音元件再試一次
    if(rc.src&&!rc.media){ mediaLoad(rc.sid).then(m=>{ if(!m||ui.rc!==rc||rc.playing) return; try{ rc.src.stop(); }catch(e){} rc.src=null; rc.media=m; rcLoop(rc); m.currentTime=0; mediaPlay(m).catch(()=>{}); setTimeout(()=>{ if(ui.rc===rc&&!rc.playing){ rc.noSound=true; rcPaint(); } },1800); }); return; }
    rc.noSound=true; rcPaint(); },1600); }
function rcPaint(){
  const rc=ui.rc, w=document.getElementById("rcW"); if(!rc||!w) return; const i=rc.times.length;
  if(rc.step==="rec") w.innerHTML=`<div class="rc-box rec"><div class="rc-h"><b>錄音中</b><small id="rcT">0:00</small></div><i class="rc-pg"><u id="rcPb"></u></i>
    ${rc.noSound?`<div class="rc-warn"><b>這支手機現在放不出這首歌</b><span>按「聲音測試」，把結果截圖給 Claude</span><button class="btn btn-main btn-sm" data-a="sndTest" data-v="${rc.sid}">聲音測試</button></div>`
      :rc.needTap&&!rc.playing?`<button class="btn btn-main btn-block rc-kick" data-a="rcKick">♪ 沒聽到音樂？點這裡播放</button>`
      :`<p class="rc-p">${rc.playing?`聽到該喊「${esc(rc.lines[i]||"")}」的地方，點下面的大按鈕`:"<b>準備好…音樂開始前點了不算</b>"}</p><p class="rc-cd" id="rcCd"></p>`}
    <button class="rc-tap ${rc.playing?"":"off"}" id="rcTap"><small>第 ${i+1} / ${rc.lines.length} 句</small><b>${esc(rc.lines[i]||"")}</b><span>點！</span></button>
    <p class="rc-next">${rc.lines[i+1]?"下一句："+esc(rc.lines[i+1]):"這是最後一句"}</p>
    <div class="rc-btns"><button class="btn btn-soft" data-a="rcUndo" ${i?"":"disabled"}>復原上一句</button><button class="btn btn-soft" data-a="rcEnd">結束</button></div></div>`;
  else w.innerHTML=`<div class="rc-box"><div class="rc-h"><b>錄好了</b><small>${rc.times.length} / ${rc.lines.length} 句</small><button class="rg-x" data-a="rcClose" aria-label="關閉">${XI}</button></div>
    <div class="rc-list">${rc.lines.map((l,k)=>`<div class="${rc.times[k]==null?"miss":""}"><em>${rc.times[k]==null?"沒錄到":fmtDur(rc.times[k])+"."+String(Math.floor(rc.times[k]%1*10))}</em><span>${esc(l)}</span></div>`).join("")}</div>
    ${rc.times.length<rc.lines.length?`<p class="rc-p">沒錄到的句子不會出現在遊戲裡。</p>`:""}
    <div class="rc-btns"><button class="btn btn-soft" data-a="rcRedo">重錄</button><button class="btn btn-main" data-a="rcSave">儲存</button></div></div>`;
  const b=document.getElementById("rcTap"); if(b) b.addEventListener("pointerdown",e=>{ e.preventDefault(); rcTap(performance.now()); },{passive:false});
}
function rcTap(tp){ const rc=ui.rc; if(!rc||rc.step!=="rec"||rc.times.length>=rc.lines.length) return;
  if(!rc.playing){ if(rc.needTap){ rcKick(); return; } toast("音樂還沒開始，這一下不算"); return; }
  const tt=(tp-rc.zero)/1000; if(tt<.5){ toast("歌才剛開始，這一下不算"); return; }
  rc.times.push(tt); if(rc.times.length>=rc.lines.length){ setTimeout(rcEnd,400); } rcPaint(); }
function rcEnd(){ const rc=ui.rc; if(!rc) return; if(rc.src){ try{ rc.src.onended=null; rc.src.stop(); }catch(e){} } if(rc.media){ rc.media.onended=null; mediaStop(); } rc.step="done"; rcPaint(); }
function rcSave(){ const rc=ui.rc; if(!rc) return; const T=getTracks(), t=T[rc.sid]; if(!t) return; t.chant=rc.lines.map((text,k)=>rc.times[k]==null?null:{t:Math.round(rc.times[k]*100)/100,text}).filter(Boolean); S.set(K.tracks,T); rcClose(); lsRerender(); toast(`已儲存 ${t.chant.length} 句應援詞`); }
/* 手動對拍子：放音樂，跟著鼓聲點 8 下以上 → 算出 BPM 和第一拍 */
async function tpOpen(sid){
  rcClose(); tpClose(); const sg=songOf(sid);
  const w=document.createElement("div"); w.id="tpW"; w.className="rc-w"; document.body.appendChild(w); ui.tp={sid,taps:[]};
  w.innerHTML=`<div class="rc-box rec"><div class="rc-h"><b>對拍子</b><small>《${esc(sg?sg.title:"")}》</small><button class="rg-x" data-a="tpClose" aria-label="關閉">${XI}</button></div>
    <p class="rc-p">音樂開始後，<b>跟著鼓聲（咚、咚、咚）</b>點下面的大按鈕，點 8 下以上，App 就會算出這首歌的拍子。點越多越準。</p>
    <button class="rc-tap" id="tpTap"><small id="tpN">準備中…</small><b id="tpB">♪</b><span>跟著拍子點</span></button>
    <div class="rc-btns"><button class="btn btn-soft" data-a="tpRedo">重來</button><button class="btn btn-main" data-a="tpSave" id="tpSave" disabled>完成</button></div></div>`;
  const tp=ui.tp; audioUnlock(); const c=audioCtx(); let buf=null; try{ buf=await trackBuffer(sid); }catch(e){} if(ui.tp!==tp) return;
  if(buf&&c){ const src=c.createBufferSource(); src.buffer=buf; src.connect(c.destination); const lat=(c.outputLatency||0)+(c.baseLatency||0); src.start(c.currentTime+.3); tp.src=src; tp.zero=performance.now()+300+lat*1000; }
  else { const m=await mediaLoad(sid); if(ui.tp!==tp) return; if(!m){ toast("讀不到這首歌的音樂，請重新上傳"); tpClose(); return; }
    m.currentTime=0; try{ await mediaPlay(m); }catch(e){ document.getElementById("tpN").textContent="點一下大按鈕開始播放音樂"; tp.wait=true; } tp.media=m; tp.zero=performance.now(); }
  if(!tp.wait) document.getElementById("tpN").textContent="開始點吧";
  document.getElementById("tpTap").addEventListener("pointerdown",e=>{ e.preventDefault(); tpTap(); },{passive:false});
}
function tpTap(){ const tp=ui.tp; if(!tp) return;
  if(tp.wait){ tp.wait=false; tp.media.currentTime=0; mediaPlay(tp.media).catch(()=>{}); tp.zero=performance.now(); document.getElementById("tpN").textContent="開始點吧"; return; }
  if(tp.media&&!tp.media.paused) tp.zero=performance.now()-tp.media.currentTime*1000;
  tp.taps.push((performance.now()-tp.zero)/1000); const r=tpCalc(tp.taps), n=tp.taps.length;
  document.getElementById("tpN").textContent=n<8?`已點 ${n} 下，再 ${8-n} 下`:`已點 ${n} 下，可以按完成了`;
  document.getElementById("tpB").textContent=r?Math.round(r.bpm)+" BPM":"♪";
  const sv=document.getElementById("tpSave"); if(sv) sv.disabled=!(r&&n>=8); }
function tpCalc(ts){ if(ts.length<4) return null; const iv=ts.slice(1).map((t,i)=>t-ts[i]).filter(x=>x>.25&&x<1.5).sort((a,b)=>a-b); if(iv.length<3) return null;
  const p0=iv[iv.length>>1], k=ts.map(t=>Math.round((t-ts[0])/p0)), n=ts.length, mk=k.reduce((a,b)=>a+b,0)/n, mt=ts.reduce((a,b)=>a+b,0)/n;
  let sxy=0, sxx=0; for(let i=0;i<n;i++){ sxy+=(k[i]-mk)*(ts[i]-mt); sxx+=(k[i]-mk)**2; } const p=sxx?sxy/sxx:p0, a=mt-p*mk; let off=a%p; if(off<0) off+=p;
  let bpm=60/p; while(bpm<85) bpm*=2; while(bpm>170) bpm/=2; return {bpm:Math.round(bpm*100)/100,offset:Math.round(off*1000)/1000}; }
function tpSave(){ const tp=ui.tp; if(!tp) return; const r=tpCalc(tp.taps); if(!r||tp.taps.length<8){ toast("再多點幾下"); return; } const T=getTracks(), x=T[tp.sid]; if(!x) return; x.bpm=r.bpm; x.offset=r.offset; S.set(K.tracks,T); tpClose(); lsRerender(); toast(`拍子對好了：BPM ${r.bpm}，按「試玩」看看`); }
function tpClose(){ const tp=ui.tp; if(tp){ if(tp.src){ try{ tp.src.stop(); }catch(e){} } if(tp.media) mediaStop(); } ui.tp=null; const w=document.getElementById("tpW"); if(w) w.remove(); }
/* 聲音測試：一次試三種播放方式，結果寫在畫面上，方便截圖 */
function toneWav(){ if(toneWav.u) return toneWav.u; const sr=22050, n=sr*.6|0, ab=new ArrayBuffer(44+n*2), v=new DataView(ab), w=(o,t)=>{ for(let i=0;i<t.length;i++) v.setUint8(o+i,t.charCodeAt(i)); };
  w(0,"RIFF"); v.setUint32(4,36+n*2,true); w(8,"WAVE"); w(12,"fmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++) v.setInt16(44+i*2,Math.sin(i/sr*2*Math.PI*880)*9000*Math.min(1,(n-i)/2000),true); return toneWav.u=URL.createObjectURL(new Blob([ab],{type:"audio/wav"})); }
async function sndTest(sid){
  rcClose(); tpClose(); const old=document.getElementById("stW"); if(old) old.remove();
  const w=document.createElement("div"); w.id="stW"; w.className="rc-w"; document.body.appendChild(w); ui.st={sid};
  let blob=null; try{ blob=sid&&sid!=="demo"?await auGet(sid):null; }catch(e){} ui.st.url=blob?URL.createObjectURL(blob):null; ui.st.info=(blob?`${blob.type||"未知格式"}・${(blob.size/1048576).toFixed(1)} MB`:"沒有找到這首歌的檔案")+((sid&&sid!=="demo")?(await idbHas("au_"+sid)?"・已存在手機":"・沒有存在手機（重開就不見）"):"")+(blob?"":"・檔案讀不出來，請重新上傳");
  stPaint(); }
function stRows(st){ return (st.res||[["A","方法 A（Web Audio）","—"],["B","方法 B（聲音元件）","—"],["C","方法 C（你的歌）",st.info]]).map((r,i)=>`<div class="${st.cur===i?"cur":""}"><em>${r[0]}</em><span>${esc(r[1])}</span><b>${esc(r[2])}</b></div>`).join(""); }
function stPaint(){ const st=ui.st, w=document.getElementById("stW"); if(!st||!w) return;
  const list=w.querySelector(".st-list"); if(list){ list.innerHTML=stRows(st); const go=w.querySelector('[data-a="stRun"]'); if(go){ go.disabled=!!st.busy; go.textContent=st.busy?"測試中…":"再測一次"; } return; }   // 只更新清單，不重畫整個視窗（才不會一直閃）
  w.innerHTML=`<div class="rc-box"><div class="rc-h"><b>聲音測試</b><small>${esc(navigator.userAgent.match(/iPhone OS [\d_]+/)?.[0]?.replace(/_/g,".")||"")}</small><button class="rg-x" data-a="stClose" aria-label="關閉">${XI}</button></div>
    <p class="rc-p">按「開始測試」會一個接一個發出聲音：先 A 嗶一聲，隔一秒 B 嗶一聲，再隔一秒 C 放你的歌 3 秒。測完把這個畫面截圖給 Claude。</p>
    <div class="st-list">${stRows(st)}</div>
    <div class="rc-btns"><button class="btn btn-soft" data-a="stClose">關閉</button><button class="btn btn-main" data-a="stRun">開始測試</button></div></div>`; }
function stRun(){ const st=ui.st; if(!st||st.busy) return; st.busy=true; const res=[["A","方法 A（Web Audio）","等一下…"],["B","方法 B（聲音元件）","等一下…"],["C","方法 C（你的歌）",st.url?"等一下…":st.info]]; st.res=res; st.cur=0; stPaint();
  const set=(i,t)=>{ res[i][2]=t; stPaint(); }, at=(ms,f)=>setTimeout(()=>{ if(ui.st===st) f(); },ms);
  // iPhone 只准「手指點下去的當下」開始放聲音，所以 B、C 先在這一刻靜音開始播，輪到它們時才倒回開頭、打開聲音
  let c=null; try{ c=audioCtx(); }catch(e){}
  const a=new Audio(); a.src=toneWav(); a.muted=true; const pa=a.play();
  let s2=null, p2=null; if(st.url){ s2=new Audio(); s2.src=st.url; s2.muted=true; s2.onerror=()=>{ set(2,`讀不出這個檔案（錯誤碼 ${s2.error&&s2.error.code}）・${st.info}`); }; p2=s2.play(); }
  const okP=p=>(p&&p.then?p:Promise.resolve());
  set(0,"播放中…");
  if(c){ try{ const o=c.createOscillator(), g=c.createGain(); o.frequency.value=660; g.gain.value=.25; o.connect(g); g.connect(c.destination); o.start(c.currentTime+.05); o.stop(c.currentTime+.5); at(700,()=>set(0,"狀態："+c.state+(c.state==="running"?"（應該有嗶一聲）":""))); }catch(e){ set(0,"錯誤："+e.name); } } else set(0,"這台裝置不支援");
  at(1000,()=>{ st.cur=1; set(1,"播放中…"); okP(pa).then(()=>{ try{ a.pause(); a.currentTime=0; }catch(e){} a.muted=false; return a.play(); }).then(()=>at(800,()=>set(1,a.currentTime>0?"有在播放（應該有嗶一聲）":"play 成功但時間沒有前進"))).catch(e=>set(1,"被擋住："+e.name)); });
  at(2000,()=>{ st.cur=2; if(!s2){ st.busy=false; st.cur=null; stPaint(); return; } set(2,"播放中…");
    okP(p2).then(()=>{ try{ s2.pause(); s2.currentTime=0; }catch(e){} s2.muted=false; return s2.play(); }).then(()=>at(3000,()=>{ set(2,(s2.currentTime>.3?"有在播放":"play 成功但時間沒有前進")+`・長度 ${fmtDur(s2.duration||0)}・${st.info}`); s2.pause(); st.busy=false; st.cur=null; stPaint(); }))
      .catch(e=>{ set(2,`被擋住：${e.name}・${st.info}`); st.busy=false; st.cur=null; stPaint(); }); });
}
function rcClose(){ const rc=ui.rc; if(rc&&rc.src){ try{ rc.src.onended=null; rc.src.stop(); }catch(e){} } if(rc&&rc.media){ rc.media.onended=null; mediaStop(); } ui.rc=null; const w=document.getElementById("rcW"); if(w) w.remove(); }

/* 應援口號挑戰：圈圈縮到中間時點一下
   ・舊版用 click＋好幾個計時器，iPhone 上點擊時間會跑掉、常常被判 Miss
   ・新版：用同一個時鐘畫圈圈也用它判定；手指一碰到（pointerdown）就算，畫面任何地方都可以點 */
const CHANT={title:"星光約定",base:["星","光","約","定","一","起","閃","耀"],gap:800,lead:1600};
let chantT=[];
function chantStart(){
  const box=document.getElementById("chant"); if(!box) return; chantStop();
  const g=groupOf((lightsea()||{}).gid)||null, beats=[...CHANT.base,...(g?[g.name]:[]),"♡"];
  const c=ui.chant={beats,t0:performance.now()+CHANT.lead,score:0,combo:0,res:beats.map(()=>null),done:false}; box.hidden=false;
  box.innerHTML=`<div class="ch-top"><b>🎵 ${CHANT.title}</b><span id="chScore">0</span></div><div class="ch-stage" id="chStage"><span class="ch-target"></span><span class="ch-ring" id="chRing"></span><b class="ch-word" id="chWord">準備…</b><em class="ch-judge" id="chJudge"></em><span class="ch-tap" id="chTap"></span></div><p class="ch-hint">圈圈縮到白色圓框時，點畫面任何地方</p>`;
  box.onpointerdown=e=>{ if(e.target.closest("button")) return; e.preventDefault(); chantTap(); };
  const ring=document.getElementById("chRing"), word=document.getElementById("chWord");
  (function f(now){ if(ui.chant!==c||!ring.isConnected) return;
    const k=(now-c.t0)/CHANT.gap, i=Math.round(k);   // 最接近的一拍
    const nxt=Math.max(0,Math.ceil(k-.32)); if(nxt<beats.length){ const p=(now-(c.t0+(nxt-1)*CHANT.gap))/CHANT.gap;   // 0→1：從外圈縮到中間
      const sc=3.2-2.2*Math.min(1,Math.max(0,p)); ring.style.transform=`scale(${sc})`; ring.style.opacity=p<0?0:Math.min(1,.25+p); if(word.dataset.i!==String(nxt)){ word.dataset.i=nxt; word.textContent=beats[nxt]; } }
    else { ring.style.opacity=0; }
    for(let j=0;j<beats.length;j++) if(c.res[j]===null&&now>c.t0+j*CHANT.gap+300){ c.res[j]="Miss"; c.combo=0; chantJudge("Miss"); }
    if(now>c.t0+(beats.length-1)*CHANT.gap+700){ chantEnd(); return; }
    requestAnimationFrame(f); })(performance.now());
}
function chantTap(){ const c=ui.chant; if(!c) return; const now=performance.now(), k=Math.round((now-c.t0)/CHANT.gap);
  const tp=document.getElementById("chTap"); if(tp){ tp.classList.remove("go"); void tp.offsetWidth; tp.classList.add("go"); }
  if(k<0||k>=c.beats.length||c.res[k]!==null) return;
  const dt=Math.abs(now-(c.t0+k*CHANT.gap)); if(dt>300) return;
  const j=dt<=110?"Perfect":"Good"; c.res[k]=j; c.combo++; c.score+=(j==="Perfect"?100:60)+c.combo*10; ui.heat=Math.min(100,(ui.heat||0)+(j==="Perfect"?6:3)); SEA.boost=Math.min(1.4,SEA.boost+.5);
  chantJudge(j); const s=document.getElementById("chScore"); if(s) s.textContent=fmt(c.score); }
function chantJudge(j){ const e=document.getElementById("chJudge"); if(!e) return; e.textContent=j+(ui.chant&&ui.chant.combo>1&&j!=="Miss"?` ×${ui.chant.combo}`:""); e.className="ch-judge "+j.toLowerCase(); void e.offsetWidth; e.classList.add("pop"); }
function chantEnd(){ const box=document.getElementById("chant"), c=ui.chant; if(!box||!c) return; ui.chantBest=Math.max(ui.chantBest||0,c.score); box.onpointerdown=null;
  const pf=c.res.filter(x=>x==="Perfect").length, gd=c.res.filter(x=>x==="Good").length, ms=c.res.length-pf-gd, full=c.beats.length*100;
  box.innerHTML=`<div class="ch-end"><b>${CHANT.title}</b><strong>${fmt(c.score)}</strong><small>Perfect ${pf}・Good ${gd}・Miss ${ms}</small><small>${c.score>=full?"完美應援！藝人一定聽到了 💜":c.score>=full*.55?"很棒！再挑戰一次會更好":"多練習幾次，跟上節奏吧"}</small><div><button class="btn btn-soft" data-a="chantClose">回到燈海</button><button class="btn btn-main" data-a="chantStart">再一次</button></div></div>`;
  if(c.score>=full) confetti(innerWidth/2,innerHeight/2); ui.chant=null; }
function chantStop(){ chantT.forEach(clearTimeout); chantT=[]; ui.chant=null; }
function viewStubs(){
  const st=S.get(K.stubs,[]);
  return coreHead("燈海出席票根")+`<main class="page stubs">${st.length?st.map(x=>{const m=MEMBERS[x.member], g=groupOf(x.group);if(!m||!g) return "";const c=GRADS[m.g%GRADS.length];
    return `<article class="stub" style="--c1:${c[0]};--c2:${c[1]}"><div class="stub-l"><span>LIGHT SEA</span><b>${esc(m.name)} 燈海</b><small>${gTag(g)}${ymd(x.ts)}</small><em>${esc(x.seat)}</em></div>
      <div class="stub-r"><span>揮棒</span><b>${fmt(x.swings)}</b><span>口號分數</span><b>${fmt(x.score)}</b></div></article>`}).join(""):emptyBox("🎫","還沒有票根","藝人開燈海時，到 FEST 舉起應援棒待滿 20 秒，離開時就會拿到")}</main>`;
}

/* 應援棒：管理員上傳的設計圖 → 3D；沒上傳的團用預設款 */
const getSticks=()=>S.get(K.sticks,{});
const _defStick={};
function defaultStick(gid){ if(!_defStick[gid]){ const g=groupOf(gid), c=GRADS[g.g%GRADS.length]; _defStick[gid]=Object.assign(LS3D.analyze(LS3D.sample(["round","heart","star"][strHash(gid)%3],c[0],c[1],ini(g.name))),{_letter:ini(g.name),_c1:c[0],_c2:c[1]}); } return _defStick[gid]; }
let _genStick=null;
const genericStick=()=>_genStick||(_genStick=Object.assign(LS3D.analyze(LS3D.sample("round","#E9E3F7","#FCE7F3","★")),{glow:"#C7AEFF"}));
const stickOf=gid=>gid==="generic"?genericStick():getSticks()[gid]||defaultStick(gid);
const MERCH=[{k:"stick",name:"官方應援棒",pts:1500,ic:"✦",d:"演唱會燈海裡舉起這一團的官方應援棒。單買永久擁有；Membership 會員在會員期間也能用"},{k:"album",name:"最新專輯",pts:1500,ic:"💿",d:"收藏在 ME 的「我的周邊」"},{k:"pot",name:"盆栽燈座",pts:800,ic:"🌼",d:"把應援棒插進去，就是一盞放在桌上的小夜燈；要用的時候再拔出來搖。"},{k:"limited",name:"限定周邊組",pts:1500,ic:"🎀",d:"數量限定的小卡與貼紙"}];
const owns=(gid,k)=>!!(S.get(K.owned,{})[gid]||{})[k];
function mountSticks(scope){
  scope.querySelectorAll(".ls-box:not([data-mounted])").forEach(el=>{
    el.dataset.mounted="1"; const k=el.dataset.ls, o=(el.dataset.o||"").split(",");
    const ds=k==="draft"?(ui.lsDraft&&ui.lsDraft.ds):k==="generic"||groupOf(k)?stickOf(k):null; if(!ds) return;
    if(!ds._letter){ const gg=groupOf(k==="draft"?(ui.lsGid||""):k); if(gg) ds._letter=ini(gg.name); }
    try{ el._ls=LS3D.mount(el,ds,{controls:o.includes("ctl"),zoom:o.includes("big")?1.2:o.includes("shot")?1.12:0,night:o.includes("big")||o.includes("pot")||o.includes("lit")||o.includes("ctl")&&o.includes("bright"),shot:o.includes("shot"),tag:o.includes("pot")&&groupOf(k)?k:"",pot:o.includes("pot")&&(el.dataset.pot||(groupOf(k)?potNow(k):ds.pot)||"butter"),lit:o.includes("lit")?0:null,yaw:el.dataset.yaw?+el.dataset.yaw:undefined,pitch:el.dataset.pitch?+el.dataset.pitch:undefined,interactive:!o.includes("shot"),wave:o.includes("wave"),pulse:o.includes("pulse")?3:0,auto:!o.includes("still")&&!o.includes("shot"),swing:o.includes("swing"),bright:o.includes("bright"),gold:o.includes("gold"),onSwing:o.includes("swing")?onSwingMove:null}); }catch(e){ el.innerHTML=""; }
  });
}
/* 看重播時資料更新：留在原本滑到的地方，不跳回開頭 */
function rpPaint(id,hc){ const o=document.querySelector(".rp2-log"), y=o&&!hc?o.scrollTop:0; paint(viewReplay(id),false); if(y){ const n=document.querySelector(".rp2-log"); if(n) n.scrollTop=y; } }
function render(){ try{ window.__hcZ&&__hcZ(); }catch(e){} try{ albImgApply(); }catch(e){} setTimeout(mcRemind,1500); try{ svTick(); }catch(e){} setTimeout(()=>{ try{ svRevealCheck(); }catch(e){} },1800); try{ mcGrantRun(); }catch(e){} try{ sbTell(); }catch(e){} try{ thUpdNotify(); }catch(e){}   /* 11/17 換頁是用 replaceState，不會觸發 hashchange → 進 SNS 時整體縮放沒改回 1，留言面板就被頂開；每次畫面重畫都重算一次 */

  if(!KVX.ready){ KVX.want=true; return; }   /* 手機的大空間還在讀：讀完才畫，不會先畫出空白的聊天室 */
  try{ debutSync(); }catch(e){} try{ snRetireCheck(); }catch(e){}
  const r=route(), s=session(); if(s) sessTouch();
  const hashChanged=ui._h!==location.hash; if(hashChanged) ui._prevH=ui._h; ui._h=location.hash;
  if(s&&suspendOf(s.email)){ const sp=suspendOf(s.email); SS.del(); ui.loginErr=`這個帳號因為外流 TIE 內容，${suspendText(sp)}`; return go("auth"); }
  if(!s){ if(r.role!=="auth") return go("auth"); return paint(viewAuth(),false); }
  if(s.uni&&["fan","artist","admin"].includes(r.role)&&r.role!==s.role){ SS.set({...s,role:r.role,member:r.role==="artist"?(uniMe()||null):null}); return render(); }
  if(r.role==="auth"||r.role!==s.role) return go(s.role);
  if(s.role==="fan") feedDeliver();
  if(s.uni&&s.role==="artist"&&!uniMe()) return paint(viewNoArtist(),true,"");
  if(s.uni&&s.role==="artist"&&s.member!==uniMe()){ SS.set({...s,member:uniMe()}); return render(); }
  thRotTick(); thSync();
  if(r.sub==="npc"&&typeof npcGid==="function"&&NPC_INFO[r.id]){ location.replace("#/"+r.role+"/grp?id="+npcGid(r.id)); return; }   /* 虛擬歌手的社群、TIE（哪一端都能看） */
  if(r.sub==="npctie"&&typeof nlRoom==="function"&&nlOn()&&nlM(r.id)){ if(hashChanged) ui.scrollChat=true; return paint(nlRoom(r.id),false); }
  if(r.sub==="sns"&&s.role!=="artist"&&!["edit","new","profile","post","reels","tag","explore","fl","sug"].includes(r.p)&&typeof svSnLock==="function"&&svSnLock()) return paint(svSnPrep(),false);   /* 11/24 參賽中的練習生 */
  if(r.sub==="sns"&&s.role==="artist"&&snLockOf(s.member)&&r.p!=="edit"&&!(r.p==="new"&&r.id==="sub")){ const L=snLockOf(s.member), dl=Math.max(1,Math.ceil((L.until-Date.now())/864e5));   /* 還沒開通：可以先設定個人檔案、投稿到官方帳號；到時間自動開通 */
    try{ snOfSync(); }catch(e){} const h=paint(snPrepPage(s.member,dl),false); setTimeout(()=>{ try{ hydrateMedia(document.querySelector(".sn-prep")||document); }catch(e){} },0); return h; }
  if(r.sub==="sns"){ /* SNS 的分頁列跟 App 的一樣放在頁面外面：換頁不重畫，鏡片滑過去、可以按住拖 */
    let h=viewSns(r.p||"home",r.id), nv=""; h=h.replace(/<nav class="nav sn-nav2"[\s\S]*?<\/nav>/,m=>{ nv=m; return ""; }); return nv?paint(h,true,nv):paint(h,false); }
  if(r.sub==="look") return paint(viewLook(),false);
  if(r.sub==="replay"&&getLive(r.id)) return rpPaint(r.id,hashChanged);
  if(r.sub==="tint") return paint(viewTint(r.id),false);
  if(r.sub==="thedit"&&(s.role==="admin"||s.role==="artist")) return paint(viewThEdit(r.id),false);
  if(r.sub==="thmine"&&s.role==="artist") return paint(viewThMine(),false);
  if(r.sub==="themes"&&s.role==="admin") return isUni()?paint(viewThAdmin(),true,""):paint(viewThAdmin(),false);
  if(s.role==="fan"){
    deliverMilestones();
    if(r.sub==="notifications") return paint(viewNotifs(),false);
    if(r.sub==="subscribe") return go("fan",null,"shop");
    if(r.sub==="core") return paint(viewCoreSub(r.p,r.id),false);
    if(r.sub==="grp"&&groupOf(r.id)) return paint(viewGrp(r.id,r.p||"home",r.m),false);
    if(r.sub==="live"&&getLive(r.id)){ const l=getLive(r.id); if(l.endTs&&ui.endFor!==l.id) return paint(viewReplay(r.id),false); if(!l.endTs) startMeetDemo(l.id); meetSig=""; return paint(viewMeetRoom(r.id),false); }
    if(r.sub==="replay"&&getLive(r.id)) return rpPaint(r.id,hashChanged);
    if(r.sub==="tiepick"&&groupOf(r.id)){ if(groupArtists(r.id).length===1){ const g0=r.id; location.replace("#/fan?tab=shop"); setTimeout(()=>tieStore(g0),250); return; } return paint(tpkView(r.id,"new"),false); }
    if(r.sub==="chat"&&MEMBERS[r.m]){
      if(r.role==="fan"&&tieNeedBuy(r.m)){ const m0=r.m; setTimeout(()=>{ navBack(); setTimeout(()=>tieGate(m0),300); },0); return; }   /* 還沒訂閱：回到原本那頁再打開商店（關掉商店就回到原本的地方，不會跑到 SHOP） */
      if(r.p==="settings") return paint(viewTieSettings(r.m),false);
      if(r.p==="box") return paint(viewTieBox(r.m),false);
      if(r.p==="bgc") return paint(viewTieBgColor(r.m),false);
      if(r.p==="pick") return paint(viewTiePick(r.m),false);
      if(r.p==="gallery") return paint(viewTieGallery(r.m),false);
      if(r.p==="bg") return paint(viewTieBg(r.m),false);
      if(r.p==="name"||r.p==="nick") return paint(viewTieEdit(r.m,r.p),false);
      if(hashChanged){ const pv=ui._prevH||"", cp=ui.chatPos; /* 從這個聊天室的設定、抽屜、TIE BOX 回來：停在原本看的位置 */
        if(cp&&cp.m===r.m&&!cp.bottom&&pv.startsWith("#/fan/chat")&&/[?&]p=/.test(pv)&&pv.includes("m="+r.m)) ui.restoreChatY=cp.y; else ui.scrollChat=true; }
      markRoomRead(r.m); return paint(viewTieRoom(r.m),false); }
    return paint(viewFan(r.tab||"home"),true,fanNav(r.tab==="live"?"home":(r.tab||"home")));
  }
  if(s.role==="artist"&&r.sub==="write") return paint(viewArtWrite(r.p),false);
  if(s.role==="artist"&&r.tab==="live"){ const hl=myLive(s.member); if(hl){ hostSig=""; return paint(viewHostRoom(hl),false); } }
  if(s.role==="artist"&&r.tab==="foc"&&r.p==="fansign"){ const v=viewFsDesk(r.id); if(v) return paint(v,false); }
  if(s.role==="artist"&&r.tab==="foc"&&r.p==="fssign") return paint(viewFsSign(r.id),false);
  if(s.role==="artist"&&r.tab==="whisper"){ const v=viewTieArtist(s.member); artReadSet(Date.now()); const mid0=s.member, RB=S.get(K.tieReadBy,{})||{}; if(mid0&&getWhispers().some(w=>w.member===mid0&&w.from!=="artist"&&w.ts>(RB[mid0]||0))){ S.set(K.tieReadBy,{...RB,[mid0]:Date.now()}); } return paint(v,false); }
  if(s.role==="artist"&&r.tab==="foc"&&r.p==="survival") return paint(viewArtist("foc"),false);   /* 選秀全屏，不放底下導航（跟粉絲端一樣） */
  if(s.role==="artist") return paint(viewArtist(r.tab||"home"),true,artistNav(r.tab||"home"));
  return paint(viewAdmin(r.tab||"home"),true,adminNav(r.tab||"home"));
}
const SNAP=new Map(), NAVSTK=[];
/* TIE 聊天室：最後一則訊息貼在輸入列上面（照 LINE），下面留的空間＝輸入列的高度＋一點點 */
/* 直播間：整頁不能被拖動（不會一直晃）；鍵盤打開時，直播間縮到鍵盤上方，輸入框貼著鍵盤 */
function lvLockSync(){ const on=!!document.querySelector(".mr.dl"); document.documentElement.classList.toggle("no-scroll",on); if(on) lvFit(); }
function lvFit(){ const mr=document.querySelector(".mr.dl"), vv=window.visualViewport; if(!mr||!vv) return; const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1, kb=window.innerHeight-vv.height>80;
  if(kb){ mr.style.top=(vv.offsetTop/z)+"px"; mr.style.bottom="auto"; mr.style.height=(vv.height/z)+"px"; } else { mr.style.top=""; mr.style.bottom=""; mr.style.height=""; } }
if(window.visualViewport){ visualViewport.addEventListener("resize",lvFit); visualViewport.addEventListener("scroll",lvFit); }
/* 貼文頁打字：整個貼文頁縮到鍵盤上面（照 Weverse），留言列貼著鍵盤，不會被頂開露出下面的畫面 */
function pdFit(){ const L=[...document.querySelectorAll(".pd")], pd=L[L.length-1], vv=window.visualViewport; if(!pd||!vv) return; const kb=window.innerHeight-vv.height>80&&document.activeElement&&!!document.activeElement.closest(".pd-in");
  if(kb){ /* 打字時：整頁貼齊鍵盤上方。App 有整體縮放（zoom），直接用 visualViewport 的數字會算錯 → 先量「1px 實際畫出來多大」再換算 */
    pd.style.bottom="auto"; pd.style.top="0px"; pd.style.height="1000px"; const r=pd.getBoundingClientRect(), k=r.height/1000||1, t0=r.top/k;
    const nt=(vv.offsetTop/k-t0), nh=(vv.height/k); pd.style.top=nt+"px"; pd.style.height=nh+"px"; pd.classList.add("kb"); }
  else if(pd.classList.contains("kb")){ pd.style.top=""; pd.style.bottom=""; pd.style.height=""; pd.classList.remove("kb"); } }
/* 藝人長按留言就能回覆（跟點留言下面的回覆圖示一樣）；粉絲沒有這個 */
(function(){ let tm=0, el=null, x0=0, y0=0; const isArt=()=>{ try{ return (session()||{}).role==="artist"; }catch(e){ return false; } };
  const cancel=()=>{ clearTimeout(tm); tm=0; if(el) el.classList.remove("lp-on"); el=null; };
  document.addEventListener("touchstart",e=>{ const c=e.target.closest&&e.target.closest(".pd .pd-c:not(.pd-r):not(.top)"); if(!c||!isArt()||e.touches.length!==1||e.target.closest("button,a,textarea,input")) return; const b=c.querySelector('[data-a="pdOpenRep"]'); if(!b) return;
    el=c; x0=e.touches[0].clientX; y0=e.touches[0].clientY; tm=setTimeout(()=>{ if(!el) return; el.classList.add("lp-on"); hap(12); const bb=b; setTimeout(()=>{ cancel(); bb.click(); },120); },450); },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!el) return; const t=e.touches[0]; if(Math.abs(t.clientX-x0)>8||Math.abs(t.clientY-y0)>8) cancel(); },{passive:true});
  document.addEventListener("touchend",cancel,{passive:true}); document.addEventListener("touchcancel",cancel,{passive:true});
  document.addEventListener("contextmenu",e=>{ const c=e.target.closest&&e.target.closest(".pd .pd-c:not(.pd-r):not(.top)"); if(!c||!isArt()) return; const b=c.querySelector('[data-a="pdOpenRep"]'); if(!b) return; e.preventDefault(); b.click(); });
})();
let pdRaf=0; const pdFitSoon=()=>{ if(pdRaf) return; pdRaf=requestAnimationFrame(()=>{ pdRaf=0; pdFit(); }); };   /* 鍵盤滑上來時事件會一直來：一格畫面只算一次，內容不會跳 */
if(window.visualViewport){ visualViewport.addEventListener("resize",pdFitSoon); visualViewport.addEventListener("scroll",pdFitSoon); }
/* 11/12：打字時把後面那頁「釘住」（跟 TIE 一樣整頁不能被 iPhone 往上推）。
   以前後面的頁面（例如很長的藝人動態）可以被鍵盤推著捲，貼文頁的位置就算錯 → 鍵盤上方一片黑、貼文跑到鍵盤後面 */
const PDL={on:false,y:0};
function pdLock(){ if(PDL.on) return; PDL.on=true; PDL.y=window.scrollY; const b=document.body.style; b.position="fixed"; b.top=(-PDL.y)+"px"; b.left="0"; b.right="0"; b.width="100%"; }
function pdUnlock(){ if(!PDL.on) return; PDL.on=false; const b=document.body.style; b.position=""; b.top=""; b.left=""; b.right=""; b.width=""; window.scrollTo(0,PDL.y); }
document.addEventListener("focusin",e=>{ if(e.target&&e.target.closest&&e.target.closest(".pd-in")){ pdLock(); [0,60,120,250,350,600].forEach(t=>setTimeout(()=>{ if(PDL.on&&window.scrollY) window.scrollTo(0,0); pdFit(); },t)); } });
document.addEventListener("focusout",e=>{ if(e.target&&e.target.closest&&e.target.closest(".pd-in")) setTimeout(()=>{ const a=document.activeElement; if(!(a&&a.closest&&a.closest(".pd-in"))) pdUnlock(); pdFit(); },80); });
addEventListener("scroll",()=>{ if(!PDL.on) return; if(window.scrollY) window.scrollTo(0,0); pdFitSoon(); },{passive:true});
/* 貼文頁關掉時一定放開（不然後面那頁會滑不動） */
new MutationObserver(()=>{ if(PDL.on&&!document.querySelector(".pd")) pdUnlock(); }).observe(document.getElementById("layer")||document.body,{childList:true});
document.addEventListener("touchmove",e=>{ const mr=e.target.closest&&e.target.closest(".mr.dl"); if(!mr||!e.cancelable) return; const sc=e.target.closest("#cmTick,.cm-tick"); if(sc&&sc.scrollHeight>sc.clientHeight+2) return; e.preventDefault(); },{passive:false});
document.addEventListener("focusin",e=>{ if(e.target&&e.target.id==="lin") setTimeout(()=>{ window.scrollTo(0,0); lvFit(); },60); });
addEventListener("scroll",()=>{ try{ const r=route(); if(r.sub==="chat"&&!r.p&&document.getElementById("chat-end")){ const de=document.documentElement; ui.chatPos={m:r.m,y:window.scrollY,bottom:window.scrollY+window.innerHeight>=de.scrollHeight-60}; } }catch(e){} },{passive:true});
function tieFootPad(){ if(tieFxOn()) return; const ms=document.querySelector(".t-msgs"), f=document.querySelector(".t-foot"), end=document.getElementById("chat-end"); if(!ms||!f||!end||ms.classList.contains("kbbox")) return;
  const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1, last=[...ms.querySelectorAll(":scope > .t-me,:scope > .t-art,:scope > .t-anniv")].pop();
  /* 量：聊天區下面還多了多少（頁面底部的留白）、最後一則下面本來就有的間距；扣掉後，最後一則剛好在輸入列上面 12 */
  const below=(document.documentElement.getBoundingClientRect().bottom-ms.getBoundingClientRect().bottom)/z, tail=last?(end.getBoundingClientRect().top-last.getBoundingClientRect().bottom)/z:0;
  ms.style.paddingBottom=Math.max(0,f.getBoundingClientRect().height/z+12-below-tail)+"px"; }
addEventListener("resize",()=>tieFootPad());
/* 同步進來的資料只改了一點點時：不要整頁換掉，只改有變的那幾個字／屬性（整頁換掉 → 圖片重新出現、畫面閃一下） */
const MORPH_MEDIA=new Set(["IMG","VIDEO","AUDIO","CANVAS","IFRAME"]);
function morphKey(n){ return n.nodeType===1?(n.id||n.getAttribute("data-id")||n.getAttribute("data-mid")||""):""; }
function morphAttrs(a,b){ for(const at of b.attributes) if(a.getAttribute(at.name)!==at.value) a.setAttribute(at.name,at.value);
  for(const at of [...a.attributes]) if(!b.hasAttribute(at.name)&&at.name!=="data-hyd") a.removeAttribute(at.name); }
function morphNode(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){ a.replaceWith(b); return; }
  if(a.nodeType!==1){ if(a.nodeValue!==b.nodeValue) a.nodeValue=b.nodeValue; return; }
  if(a.isEqualNode(b)) return;
  if(a.getAttribute("data-keep")&&a.getAttribute("data-keep")===b.getAttribute("data-keep")) return;   /* 12/16 3D 蛋糕、杯子、條幅：別人資料同步進來時不要拆掉重建（以前每次都重建，會卡、會燙） */
  if(MORPH_MEDIA.has(a.nodeName)){ /* 圖片、影片：原本的屬性都還在（只是多了載好的 src）就整個留著，不重載 */
    const same=[...b.attributes].every(at=>a.getAttribute(at.name)===at.value||(at.name==="src"&&a.dataset.hyd)); if(!same) a.replaceWith(b); return; }
  if(a.nodeName==="svg"){ if(a.outerHTML!==b.outerHTML) a.replaceWith(b); return; }
  morphAttrs(a,b); morphKids(a,b); }
function morphKids(a,b){ const ok=[...a.childNodes], nk=[...b.childNodes], byKey=new Map(); ok.forEach(n=>{ const k=morphKey(n); if(k&&!byKey.has(k)) byKey.set(k,n); });
  const used=new Set(); let free=ok.filter(n=>!morphKey(n)); let ref=a.firstChild;
  nk.forEach(n=>{ const k=morphKey(n); let o=k?byKey.get(k):null; if(o&&used.has(o)) o=null;
    if(!o&&!k){ while(free.length&&used.has(free[0])) free.shift(); const c=free[0]; if(c&&c.nodeType===n.nodeType&&c.nodeName===n.nodeName){ o=c; free.shift(); } }
    if(o){ used.add(o); if(o!==ref){ if(o.contains(document.activeElement)&&document.activeElement!==document.body){ while(ref&&ref!==o){ const x=ref.nextSibling; a.appendChild(ref); ref=x; } ref=o.nextSibling; } else a.insertBefore(o,ref); } else ref=ref.nextSibling;   /* 正在打字的那一塊不能搬（一搬鍵盤就斷），改搬它前面的 */ morphNode(o,n); }
    else a.insertBefore(n,ref); });
  ok.forEach(n=>{ if(!used.has(n)&&n.parentNode===a) n.remove(); }); }
/* 1/2 她：搜尋只打得進英文。每打一下就整頁重畫、輸入框換成新的，注音／韓文／日文拼到一半就斷了
   → 正在打字的那個框永遠不換掉：重畫時只改有變的地方（morph），框留在原地、游標和拼到一半的字都不動 */
const typEl=()=>{ const a=document.activeElement; return a&&root.contains(a)&&(a.nodeName==="TEXTAREA"||a.nodeName==="INPUT"&&!/^(checkbox|radio|range|file|button|submit|color)$/.test(a.type))?a:null; };
const caretBack=(el,o,p)=>{ if(!el||el===o) return; el.focus(); try{ el.setSelectionRange(p,p); }catch(e){} };
function paint(html,hasNav,navHtml=""){
  if(window.__hcSnap){ if(ui.resuming) return; snapOff(); }   /* 重新載入：先墊著剛剛的畫面，等真的好了才換（44a-resume.js） */
  if(hasNav&&/<main class="page (ww|lnr)[ "]/.test(html)){ hasNav=false; navHtml=""; }   /* 12/26 狼人殺是整頁的：粉絲端、藝人端都不放導航列和上面的切換 */
  const pgChg=ui._ph!==location.hash, prevY=window.scrollY, prevBottom=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-40;
  if(hasNav&&isUni()&&!navHtml.includes("sn-nav2")){ const ro=route().role; if(ro==="fan") navHtml=uniNav(uniActive()); else if(ro==="admin") navHtml=uniAdminNav(); html=uniSwitch()+html; }
  if(!pgChg&&typeof fmPatch==="function"&&fmPatch(html,navHtml)) return;
  if(!pgChg&&typeof eaPatch==="function"&&eaPatch(html,navHtml)) return;   /* 12/27 地球娛樂室：玩的時候畫布不換掉 */
  if(!pgChg&&typeof wwPatch==="function"&&wwPatch(html)) return;   /* 12/26 狼人殺：只換有變的地方 */   /* 12/7 首爾地圖：只換小卡和字，地圖本身不重畫 */
  /* 一模一樣的畫面就不要重畫（別人的資料同步進來、內容其實沒變時，重畫會讓照片閃一下、滑到一半跳掉） */
  if(ui._syncPaint&&!pgChg&&ui._pHtml===html&&ui._pNav===navHtml&&root.querySelector(":scope > .app")) return;
  ui._pHtml=html; ui._pNav=navHtml; html=imgLazy(html);   /* 沒滑到的照片先不載（44-memory.js） */
  const sync=ui._syncPaint||!pgChg&&!!typEl();
  const KEEP0=new Map(); if(!pgChg) try{ root.querySelectorAll("[data-keep]").forEach(e=>KEEP0.set(e.getAttribute("data-keep"),e)); }catch(e){}
  setTimeout(tutCheck,500);
  setTimeout(()=>{ const s=session(); if(s&&!tutBusy()&&(s.role==="artist"||s.uni)) artBdayCheck(s.role==="artist"?s.member:uniMe()); },900);
  try{ if(ui._ph&&ui._ph!==location.hash&&root.firstElementChild&&!(AN.tab&&performance.now()-AN.tab<700&&NAV_BASE+NAV_D===0)){ SNAP.set(ui._ph,{html:root.innerHTML,y:window.scrollY}); if(SNAP.size>MEMO.snap) SNAP.delete(SNAP.keys().next().value); } }catch(e){}
  if(ui._ph!==location.hash){ const H=NAVSTK; if(H.length>1&&H[H.length-2]===location.hash) H.pop(); else if(H[H.length-1]!==location.hash) H.push(location.hash); if(H.length>30) H.shift(); } ui._ph=location.hash;
  const pa0=pageAnim(), pa=ui.swiped||route().role==="auth"?"":pa0; ui.swiped=false; const fixedPage=/class="(mr |mr"|t-foot|t-bgl|sticky-cta)/.test(html);
  const anPa=pa&&AN.ok()?pa:"";
  const pc=pa&&!anPa&&!matchMedia("(prefers-reduced-motion: reduce)").matches?" pg-"+(fixedPage&&pa!=="op"?"op":pa)+(fixedPage&&pa==="push"?" pg-tpush":""):"";
  // 導覽列不要每次重畫：同一組分頁就保留原本的玻璃列，只把鏡片滑過去（才不會卡）
  const oldSw=root.querySelector(".uni-sw"), oldSn=root.querySelector(".sn-nav2"), oldNav=root.querySelector(":scope > .nav"), tmp=document.createElement("div"); if(hasNav) tmp.innerHTML=navHtml; const newNav=tmp.firstElementChild;
  const sig=n=>n?n.className+(n.querySelector(".nav-lens")?"L":"")+[...n.querySelectorAll(".nav-btn")].map(b=>b.dataset.v).join(","):"";   /* 11/24 圖示（選中／沒選中、紅點）不同不算換了一條導覽列，才不會整條重畫讓光圈跳過去 */
  if(hasNav&&oldNav&&newNav&&sig(oldNav)===sig(newNav)){
    const app=root.querySelector(":scope > .app"); const box=document.createElement("div"); box.innerHTML=`<div class="app ${hasNav?"":"no-nav"}${pc}">${html}</div>`;
    if(app&&sync&&!pgChg){ try{ morphNode(app,box.firstElementChild); }catch(e){ const a2=root.querySelector(":scope > .app"); box.innerHTML=`<div class="app ${hasNav?"":"no-nav"}${pc}">${html}</div>`; if(a2) a2.replaceWith(box.firstElementChild); } }
    else if(app) app.replaceWith(box.firstElementChild); else root.prepend(box.firstElementChild);
    const nb=[...newNav.querySelectorAll(".nav-btn")]; [...oldNav.querySelectorAll(".nav-btn")].forEach((b,k)=>{ b.className=nb[k].className; if(b.innerHTML!==nb[k].innerHTML) b.innerHTML=nb[k].innerHTML; if(nb[k].hasAttribute("aria-current")) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
    const L=oldNav.querySelector(".nav-lens"), i=nb.findIndex(b=>b.classList.contains("on")); if(L&&i>=0){ const f0=parseFloat(L.style.getPropertyValue("--i")); L.classList.remove("go"); L.style.setProperty("--i",i); L.style.setProperty("--f",i); if(!(f0!==i&&navTapped()&&AN.lens(L,f0,i))) L.style.transform=""; }
  } else if(!hasNav&&!oldNav&&sync&&!pgChg&&root.querySelector(":scope > .app")&&root.children.length===1){ const box=document.createElement("div"); box.innerHTML=`<div class="app no-nav${pc}">${html}</div>`; try{ morphNode(root.querySelector(":scope > .app"),box.firstElementChild); }catch(e){ root.innerHTML=box.innerHTML; } }
  else root.innerHTML=`<div class="app ${hasNav?"":"no-nav"}${pc}">${html}</div>${hasNav?navHtml:""}`;
  try{ KEEP0.forEach((o,k)=>{ const n=root.querySelector(`[data-keep="${k}"]`); if(n&&n!==o&&!o.isConnected) n.replaceWith(o); }); }catch(e){}   /* 12/16 同一頁重畫：沒變的 3D／畫布直接搬回去，不重建 */
  /* 保險：這頁應該有導覽列卻不見了，補回去 */
  if(hasNav&&navHtml&&!root.querySelector(":scope > .nav")) root.insertAdjacentHTML("beforeend",navHtml);
  /* SNS 下面的分頁列：保留原本那條，鏡片直接滑過去，不要整條重畫（才順） */
  { const nw=root.querySelector(".sn-nav2"); if(oldSn&&nw&&oldSn!==nw){ const oL=oldSn.querySelector(".nav-lens"), nL=nw.querySelector(".nav-lens"), ob=[...oldSn.querySelectorAll(".nav-btn")], nb=[...nw.querySelectorAll(".nav-btn")];
      if(oL&&nL&&ob.length===nb.length){ ob.forEach((b,k)=>{ b.className=nb[k].className; b.querySelector(".nav-ico").innerHTML=nb[k].querySelector(".nav-ico").innerHTML; }); const i=nb.findIndex(b=>b.classList.contains("on")), f0=parseFloat(oL.style.getPropertyValue("--i")); oL.classList.remove("go"); if(i>=0){ oL.style.setProperty("--i",i); oL.style.setProperty("--f",i); } if(!(i>=0&&f0!==i&&navTapped()&&AN.lens(oL,f0,i))) oL.style.transform=""; nw.replaceWith(oldSn); } } }
  { const sw=root.querySelector(".uni-sw"); if(oldSw&&sw&&oldSw!==sw){ oldSw.className=sw.className; const a=oldSw.querySelector(".uni-sw-in"), b=sw.querySelector(".uni-sw-in"); a.style.setProperty("--i",b.style.getPropertyValue("--i")); const B=b.querySelectorAll("button"); a.querySelectorAll("button").forEach((x,k)=>{ x.className=B[k].className; if(x.innerHTML!==B[k].innerHTML) x.innerHTML=B[k].innerHTML; }); sw.replaceWith(oldSw); } }   /* 1/2 上面的切換保留同一條，才滑得過去 */
  if(hasNav) GLS.warm();
  if(AN.ok()){ root.querySelectorAll(".nav-lens.go").forEach(L=>AN.lens(L,parseFloat(L.style.getPropertyValue("--f")),parseFloat(L.style.getPropertyValue("--i")))); if(anPa) AN.page(root.querySelector(":scope > .app"),anPa,fixedPage); }
  hydrateMedia(root); try{ snMusWatch(); }catch(e){} try{ truckAttach(); }catch(e){} tieFootPad(); try{ lvLockSync(); }catch(e){} try{ const sw=document.querySelector(".uni-sw"); document.documentElement.style.setProperty("--uniH",sw?sw.offsetHeight+"px":"0px"); }catch(e){} if(VP.mid) vpUI(); try{ lvMiniMount(); }catch(e){}
  const tev=document.getElementById("tev"); if(tev&&document.activeElement!==tev){ tev.focus(); tev.setSelectionRange(tev.value.length,tev.value.length); }
  { const hs=document.getElementById("hostFeed"); if(hs) hs.scrollTop=hs.scrollHeight; const ms=document.getElementById("mrStream"); if(ms) ms.scrollTop=ms.scrollHeight; }
  mountSticks(root);
  if(tie2After(pgChg,ui.scrollChat)){ ui.scrollChat=false; ui.restoreChatY=null; ui._restored=false; }   /* TIE 固定外殼：位置它自己管，下面的整頁捲動都不用做 */
  if(ui.restoreChatY!=null){ const y=ui.restoreChatY; ui.restoreChatY=null; ui.scrollChat=false; ui._restored=true; const go=()=>window.scrollTo(0,y); go(); requestAnimationFrame(go); setTimeout(go,120); }
  if(ui.scrollChat){ if(document.getElementById("chat-end")) window.scrollTo(0,document.documentElement.scrollHeight); ui.scrollChat=false; }
  /* 聊天室（藝人端 TIE 等用整頁捲動的）：剛打開就在最底下；畫面更新時停在原本的位置，原本在最底就留在最底 */
  if(document.getElementById("chat-end")&&!document.querySelector(".t-page")&&!tieFxOn()){ const toEnd=()=>window.scrollTo(0,document.documentElement.scrollHeight);
    if(ui._restored) ui._restored=false; else if(pgChg||prevBottom){ toEnd(); requestAnimationFrame(toEnd); setTimeout(toEnd,120); } else window.scrollTo(0,prevY); }
  if(ui.focusEv){ const el=document.getElementById("ev-"+ui.focusEv); if(el){ el.scrollIntoView({block:"center"}); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"),1600);} ui.focusEv=null; }
  if(ui.focusPost){
    const el=document.getElementById("post-"+ui.focusPost);
    if(el){ el.scrollIntoView({block:"center"}); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"),1600); }
    ui.focusPost=null;
  }
}
