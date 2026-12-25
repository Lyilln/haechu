/* 12/25 綜藝・地球娛樂室（지구오락실）：取代兩天一夜。一集隨機 3 個小遊戲
   疊疊樂、動物疊疊塔：輪流，弄倒的人這一關最後一名
   夾娃娃機、彈珠台、推硬幣機：每人 3 次（硬幣 5 枚），比分數
   三關名次加總：第一名冠軍（頭像金冠 3 天＋500），最後一名由粉絲投票決定頭像懲罰（3 天）
   每一步都存「輸入」（點哪裡、什麼時機），結果用固定亂數算，誰的手機算都一樣，粉絲看重播也一樣 */
const EA_G={jenga:{n:"疊疊樂",t:"抽到倒的人輸",turn:1},tower:{n:"動物疊疊塔",t:"疊到掉的人輸",turn:1},
  claw:{n:"夾娃娃機",t:"三次機會",tries:3},plinko:{n:"彈珠台",t:"三顆珠子",tries:3},coin:{n:"推硬幣機",t:"五枚硬幣",tries:5}};
const EA_FX={water:"水彈",flour:"麵粉",panda:"熊貓眼塗鴉",band:"꼴찌 頭帶",cloud:"頭上下雨"};
const EA_TURN=8*36e5, EA_JL=12, EA_JMAX=24, EA_TMAX=16;
const EA_PL=[10,30,60,100,60,30,10];
function eaNew(id,mids){ const r=obRng(id+"ea"), K=Object.keys(EA_G).sort(()=>r()-.5).slice(0,3); return {g:K,ord:mids.slice().sort((a,b)=>strHash(id+"o"+a)-strHash(id+"o"+b)),mv:{},pv:{}}; }
const eaMv=(ep,g)=>(ep.ea.mv[g]||[]);
/* ---------- 疊疊樂 ---------- */
function eaJState(ep){ const M=eaMv(ep,"jenga"), B={}; for(let l=0;l<EA_JL;l++) B[l]=[1,1,1]; let out=null, k=0, wob=0; const steps=[];
  for(const m of M){ if(out) break; const [l,p]=m.b; if(!B[l]||!B[l][p]){ k++; continue; } const r=obRng(ep.id+"j"+k)();
    B[l][p]=0; const left=B[l].reduce((a,b)=>a+b,0), lone=left===1&&!B[l][1], base=p===1?.05:.1, low=(EA_JL-l)/EA_JL*.05;
    const risk=Math.min(.95,base+low+(1-(m.q||0))*.28+(lone?.3:0)+wob); wob+=.012; const fall=r<risk; steps.push({m,risk,fall,wob}); if(fall) out=m.mid; k++; }
  return {B,out,steps,k,done:!!out||M.length>=EA_JMAX}; }
/* ---------- 動物疊疊塔 ---------- */
const EA_SH=[{s:"box",w:.9,h:.34},{s:"round",w:.7,h:.42},{s:"tri",w:.95,h:.4},{s:"box",w:.55,h:.5},{s:"bean",w:1.15,h:.26},{s:"round",w:.5,h:.5},{s:"box",w:1.05,h:.3}];
const eaPiece=(ep,i)=>EA_SH[Math.floor(obRng(ep.id+"tp"+i)()*EA_SH.length)];
function eaTState(ep){ const M=eaMv(ep,"tower"), P=[{x:0,w:1.3,h:.3,s:"base"}]; let out=null;
  for(let i=0;i<M.length&&!out;i++){ const pc=eaPiece(ep,i), x=Math.max(-.75,Math.min(.75,M[i].x)); const np={...pc,x}; P.push(np);
    /* 每一層：上面所有東西的重心要落在這層「頂面能撐住的範圍」裡 */
    for(let j=P.length-2;j>=0;j--){ const sup=P[j], up=P.slice(j+1), mass=up.reduce((a,q)=>a+q.w*q.h,0), cx=up.reduce((a,q)=>a+q.x*q.w*q.h,0)/mass;
      const half=sup.w/2*(sup.s==="round"?.35:sup.s==="tri"?.22:sup.s==="bean"?.8:1); if(Math.abs(cx-sup.x)>half||Math.abs(P[j+1].x-sup.x)>sup.w/2+P[j+1].w*.35){ out=M[i].mid; np.fall=1; break; } } }
  return {P,out,done:!!out||M.length>=EA_TMAX}; }
/* ---------- 輪到誰 ---------- */
function eaTurn(ep,g){ const st=g==="jenga"?eaJState(ep):eaTState(ep); if(st.done||ep.st!=="on") return null; const M=eaMv(ep,g), O=ep.ea.ord, last=M.length?M[M.length-1].ts:ep.ts;
  return {mid:O[M.length%O.length],dl:last+EA_TURN}; }
/* 輪到的人 8 小時沒動：系統幫他隨便做一步（誰的手機先看到誰補） */
function eaAuto(ep){ let ch=false; ["jenga","tower"].filter(g=>ep.ea.g.includes(g)).forEach(g=>{ for(let n=0;n<6;n++){ const t=eaTurn(ep,g); if(!t||Date.now()<t.dl) break; const r=obRng(ep.id+g+"auto"+eaMv(ep,g).length);
    let m; if(g==="jenga"){ const st=eaJState(ep), C=[]; for(let l=0;l<EA_JL-2;l++) [0,1,2].forEach(p=>{ if(st.B[l][p]) C.push([l,p]); }); if(!C.length) break; m={b:C[Math.floor(r()*C.length)],q:.3+r()*.4}; } else m={x:(r()-.5)*.9};
    (ep.ea.mv[g]=ep.ea.mv[g]||[]).push({...m,mid:t.mid,ts:t.dl,auto:1}); ch=true; } }); return ch; }
/* ---------- 單人關卡 ---------- */
const eaTries=(ep,g,mid)=>((ep.ea.mv[g]||[]).filter(m=>m.mid===mid));
const EA_PLUSH=7;
function eaClawRes(ep,mid,k,x){ const P=eaClawPos(ep,mid), got=eaTries(ep,"claw",mid).slice(0,k).filter(m=>m.r==="got").map(m=>m.p); let best=-1, d=9;
  P.forEach((q,i)=>{ if(got.includes(i)) return; const dd=Math.abs(q-x); if(dd<d){ d=dd; best=i; } }); const r=obRng(ep.id+"c"+mid+k)(), p=Math.max(.04,Math.min(.8,.82-d*7));
  return best<0?{r:"miss",p:-1}:r<p?{r:"got",p:best}:r<p+.18?{r:"drop",p:best}:{r:"miss",p:best}; }
const eaClawPos=(ep,mid)=>{ const r=obRng(ep.id+"cp"+mid); return Array.from({length:EA_PLUSH},(_,i)=>.1+(i+.15+r()*.7)/EA_PLUSH*.8); };
function eaPlinkoPath(ep,mid,k,x){ const r=obRng(ep.id+"p"+mid+k), rows=8, path=[x]; let cx=x; for(let i=0;i<rows;i++){ const off=(cx*7)%1; cx+= (r()<(off<.5?.62:.38)?-1:1)*.0625+(r()-.5)*.01; cx=Math.max(.03,Math.min(.97,cx)); path.push(cx); }
  return {path,slot:Math.max(0,Math.min(6,Math.floor(cx*7)))}; }
function eaCoinState(ep,mid){ const r0=obRng(ep.id+"cn"+mid), P=[0,1,2,3].map(i=>({x:.14+i*.24,e:.55+r0()*.4})); let won=0; const steps=[];
  eaTries(ep,"coin",mid).forEach((m,k)=>{ const r=obRng(ep.id+"cn"+mid+k), fell=[]; P.forEach((q,i)=>{ if(q.e<=0) return; const d=Math.abs(q.x-m.x); if(d<.2){ q.e-=.32*(1-d/.2)+r()*.12; if(q.e<=0){ won++; fell.push(i); } } }); steps.push({x:m.x,fell}); });
  return {P,won,steps}; }
function eaScore(ep,g,mid){ const T=eaTries(ep,g,mid); if(g==="claw") return T.filter(m=>m.r==="got").length*100; if(g==="plinko") return T.reduce((a,m,k)=>a+EA_PL[eaPlinkoPath(ep,mid,k,m.x).slot],0); if(g==="coin") return eaCoinState(ep,mid).won*150; return 0; }
const eaGDone=(ep,g)=>EA_G[g].turn?(g==="jenga"?eaJState(ep):eaTState(ep)).done:ep.mids.every(m=>eaTries(ep,g,m).length>=EA_G[g].tries);
/* ---------- 結算 ---------- */
function eaRank(ep){ const pts={}, sc={}; ep.mids.forEach(m=>{ pts[m]=0; sc[m]=0; });
  ep.ea.g.forEach(g=>{ if(EA_G[g].turn){ const o=(g==="jenga"?eaJState(ep):eaTState(ep)).out; ep.mids.forEach(m=>{ pts[m]+=o?(m===o?0:2):1; }); }
    else { const S=ep.mids.map(m=>[m,eaScore(ep,g,m)]).sort((a,b)=>b[1]-a[1]); S.forEach(([m,v])=>{ sc[m]+=v; pts[m]+=S.filter(x=>x[1]<v).length; }); } });
  const rk=ep.mids.slice().sort((a,b)=>pts[b]-pts[a]||sc[b]-sc[a]||strHash(ep.id+a)-strHash(ep.id+b)); return {rk,pts,sc}; }
const eaOver=ep=>ep.ea.g.every(g=>eaGDone(ep,g));
const eaNeed=(ep,mid)=>ep.st==="on"&&ep.ea.g.some(g=>EA_G[g].turn?((eaTurn(ep,g)||{}).mid===mid):eaTries(ep,g,mid).length<EA_G[g].tries);
function eaFinish(ep){ const {rk,pts,sc}=eaRank(ep), win=[rk[0]], last=rk[rk.length-1]; ep.st="done"; ep.res={rank:rk,win,mvp:win,sc:pts,raw:sc,betWin:[last],pun:{mid:last,fx:"ea",t:"懲罰"},at:Date.now()}; return ep; }
function eaPunK(ep){ const V=Object.values((ep.ea||{}).pv||{}), c={}; V.forEach(k=>{ if(EA_FX[k]) c[k]=(c[k]||0)+1; }); const K=Object.keys(EA_FX); return K.sort((a,b)=>(c[b]||0)-(c[a]||0)||(strHash(ep.id+a)-strHash(ep.id+b)))[0]; }
/* ---------- 存檔：只改這一集的這一關（不整份蓋掉別人剛做的） ---------- */
function eaSave(id,fn){ if(String(id).startsWith("demo_")){ const ep=vsGet(id); if(ep){ fn(ep); vsPut(ep); } return; }
  const ep0=vsGet(id); if(ep0){ fn(ep0); try{ const L=(S.get(VS_KEY,[])||[]).map(e=>e&&e.id===id?ep0:e); hbWriteLocal(VS_KEY,L); }catch(e){} }
  mkEdit(VS_KEY,v=>{ const L=(v||[]).slice(), i=L.findIndex(e=>e&&e.id===id); if(i<0) return false; const e=JSON.parse(JSON.stringify(L[i])); if(!e.ea) return false; if(fn(e)===false) return false; L[i]=e; return {v:L}; }).catch(()=>toast("沒送出，再試一次")); }
/* ---------- 畫面 ---------- */
const eaAvS=(m,s)=>`<span class="ea-av" style="--s:${s}px">${vsAv(m,s)}</span>`;
function eaPage(ep,mid){ const me=mid&&ep.mids.includes(mid)?mid:null, on=ep.st==="on"; if(on&&eaAuto(ep)) eaSave(ep.id,e=>{ eaAuto(e); });
  const tab=(ui.eaTab&&ui.eaTab[ep.id])||ep.ea.g.find(g=>me&&(EA_G[g].turn?(eaTurn(ep,g)||{}).mid===me:eaTries(ep,g,me).length<EA_G[g].tries))||ep.ea.g[0];
  const tabs=ep.ea.g.map(g=>{ const d=eaGDone(ep,g), need=me&&on&&(EA_G[g].turn?(eaTurn(ep,g)||{}).mid===me:eaTries(ep,g,me).length<EA_G[g].tries); return `<button class="${g===tab?"on":""}" data-a="eaTab" data-id="${ep.id}" data-v="${g}">${EA_G[g].n}${need?"<i></i>":d?"<s>✓</s>":""}</button>`; }).join("");
  return `<main class="page ea"><div class="ea-bg"></div>
    <header class="ea-hd"><b>地球娛樂室・${esc(ep.title)}</b>${on?`<em>LIVE</em>`:`<em class="re">重播</em>`}<button class="ea-i" data-a="eaInfo">ⓘ</button></header>
    <nav class="ea-tabs">${tabs}</nav>
    ${eaGame(ep,tab,me)}
    ${!on?eaResult(ep,me):eaBoard(ep)}
    ${!me&&on?vsBetHtml(ep):""}${vsDemoBar(ep)}${vsCmHtml?vsCmHtml(ep):""}</main>`; }
function eaBoard(ep){ const {rk,pts}=eaRank(ep); return `<section class="ea-card"><h3>目前排名</h3><div class="ea-rk">${rk.map((m,i)=>`<div>${eaAvS(m,34)}<b>${esc(vsName(m))}</b><small>${pts[m]} 分</small></div>`).join("")}</div></section>`; }
function eaGame(ep,g,me){ const G=EA_G[g], on=ep.st==="on"; let ctl="", cap="";
  if(G.turn){ const t=eaTurn(ep,g), st=g==="jenga"?eaJState(ep):eaTState(ep);
    cap=st.out?`${vsName(st.out)} 出局！`:st.done?"全員過關！":t?(t.mid===me?"輪到你":`${vsName(t.mid)} 的回合`):"";
    if(on&&t&&t.mid===me) ctl=g==="jenga"?`<p class="ea-tip">${ui.eaSel?"白線到中間時按下去":"選一根"}</p><div class="ea-meter" id="eaMeter"><i></i></div><button class="ea-go" data-a="eaJ" data-id="${ep.id}" ${ui.eaSel?"":"disabled"}>抽</button>`
      :`<p class="ea-tip">看準了再放</p><button class="ea-go" data-a="eaT" data-id="${ep.id}">放手</button>`;
    else if(t) ctl=""; }
  else { const left=me?G.tries-eaTries(ep,g,me).length:0;
    cap=me?(left?`還有 ${left} 次`:`${fmt(eaScore(ep,g,me))} 分`):"";
    if(on&&me&&left) ctl=g==="claw"?`<div class="ea-pad"><button data-a="eaMove" data-v="-1" aria-label="往左">◀</button><button class="ea-go" data-a="eaC" data-id="${ep.id}">放下爪子</button><button data-a="eaMove" data-v="1" aria-label="往右">▶</button></div>`
      :`<p class="ea-tip">拖到想放的位置</p><input type="range" id="eaX" class="ea-x2" min="3" max="97" value="${Math.round((ui.eaX||.5)*100)}"><button class="ea-go" data-a="${g==="plinko"?"eaP":"eaN"}" data-id="${ep.id}">${g==="plinko"?"放珠子":"投幣"}</button>`; }
  const rows=G.turn?"":`<div class="ea-sc">${ep.mids.map(m=>`<span>${eaAvS(m,26)}<b>${fmt(eaScore(ep,g,m))}</b><small>${eaTries(ep,g,m).length}/${G.tries}</small></span>`).join("")}</div>`;
  const own=!G.turn?(me&&ep.st==="on"?me:(ui.eaWho&&ui.eaWho[ep.id])||ep.mids[0]):"";
  const who=!G.turn&&!(me&&ep.st==="on")?`<div class="ea-who">${ep.mids.map(m=>`<button class="${m===own?"on":""}" data-a="eaWho" data-id="${ep.id}" data-v="${m}">${esc(vsName(m))}</button>`).join("")}</div>`:"";
  return `<section class="ea-stage"><div class="ea-cap">${esc(G.t)}</div>${who}<canvas id="eaCv" class="ea-cv" data-id="${ep.id}" data-g="${g}" data-m="${own}"></canvas><div class="ea-big">${esc(cap)}</div>${ctl}${!G.turn||ep.st!=="on"?`<button class="ea-rp" data-a="eaReplay">▶ 重播這一關</button>`:""}${rows}</section>`; }
function eaResult(ep,me){ const r=ep.res||{}, k=eaPunK(ep), last=(r.pun||{}).mid, em=myEmail(), my=(ep.ea.pv||{})[em], canVote=!me&&!ep.mids.includes(me)&&r.at&&Date.now()-r.at<864e5;
  return `<section class="ea-card ea-res"><h3>結果</h3>
    <div class="ea-podium">${(r.rank||[]).map((m,i)=>`<div class="${i===0?"w":m===last?"l":""}">${eaAvS(m,i===0?64:46)}<b>${esc(vsName(m))}</b><small>${i===0?"冠軍":m===last?"最後一名":`第 ${i+1} 名`}</small></div>`).join("")}</div>
    ${last?`<div class="ea-pv"><b>${esc(vsName(last))} 的懲罰</b><small>${canVote?"選一個":EA_FX[k]}</small>
      ${canVote?`<div class="ea-fx">${Object.entries(EA_FX).map(([x,n])=>`<button class="${my===x?"on":""}" data-a="eaPv" data-id="${ep.id}" data-v="${x}">${n}<small>${Object.values(ep.ea.pv||{}).filter(v=>v===x).length}</small></button>`).join("")}</div>`:""}</div>`:""}</section>`; }
/* ---------- 畫布 ---------- */
const EA_COL=["#FFB3CF","#B9A7F2","#9FD8FF","#FFE07A","#A8E6C1","#FFC39E"];
function eaDraw(cv,ep,g,an){ const c=cv.getContext("2d"), W=cv.clientWidth, H=cv.clientHeight, d=Math.min(2,devicePixelRatio||1); if(cv.width!==Math.round(W*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); } c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H);
  const t=performance.now()/1000, rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  if(g==="jenga"){ const st=an&&an.st||eaJState(ep), bw=Math.min(40,W/9), bh=bw*.42, x0=W/2-bw*1.5, y0=H-24; c.save(); const wob=(st.wob||0)*(an&&an.shake?Math.sin(t*30)*3:1)+(st.out&&!an?.2:0);
    c.translate(W/2,y0); c.rotate((st.out&&!an?.35:0)+Math.sin(t*2)*(st.steps?st.steps.length*.0015:0)); c.translate(-W/2,-y0);
    for(let l=0;l<EA_JL;l++) for(let p=0;p<3;p++){ if(!st.B[l][p]) continue; const x=x0+p*bw, y=y0-(l+1)*bh, sel=ui.eaSel&&ui.eaSel[0]===l&&ui.eaSel[1]===p, slide=an&&an.b&&an.b[0]===l&&an.b[1]===p?an.k*bw*2.4:0;
      rr(x+1+slide,y+1,bw-2,bh-2,3); c.fillStyle=sel?"#FFE14D":l%2?"#E9C79A":"#DDB47F"; c.fill(); c.strokeStyle="#8a5a2b55"; c.stroke(); }
    c.restore(); cv._hit=(px,py)=>{ const l=Math.floor((y0-py)/bh), p=Math.floor((px-x0)/bw); return l>=0&&l<EA_JL-2&&p>=0&&p<3&&st.B[l][p]?[l,p]:null; }; }
  else if(g==="tower"){ const st=eaTState(ep), u=Math.min(W/2.6,110), base=H-30; let y=base; const drawP=(q,x,y,fall)=>{ const w=q.w*u, h=q.h*u, col=EA_COL[Math.abs(strHash(String(q.x)+q.s))%EA_COL.length]; c.save(); c.translate(x,y-h/2); if(fall) c.rotate(.6);
      c.fillStyle=q.s==="base"?"#C9B8E8":col; if(q.s==="round"){ c.beginPath(); c.ellipse(0,0,w/2,h/2,0,0,7); c.fill(); } else if(q.s==="tri"){ c.beginPath(); c.moveTo(-w/2,h/2); c.lineTo(w/2,h/2); c.lineTo(0,-h/2); c.closePath(); c.fill(); } else { rr(-w/2,-h/2,w,h,Math.min(h/2,q.s==="bean"?h/2:8)); c.fill(); }
      if(q.s!=="base"){ c.fillStyle="#3b2a4a"; c.beginPath(); c.arc(-w*.12,h*(q.s==="tri"?.12:-.04),2.2,0,7); c.arc(w*.12,h*(q.s==="tri"?.12:-.04),2.2,0,7); c.fill(); } c.restore(); };
    st.P.forEach((q,i)=>{ if(q.fall&&!an) return; drawP(q,W/2+q.x*u,y,false); y-=q.h*u; });
    if(an&&an.drop){ const q=an.drop, k=Math.min(1,an.k*1.4); drawP(q,W/2+q.x*u,(60)+(y-60)*k,an.fall&&k>=1); }
    else if(ep.st==="on"&&!st.done){ const nx=eaPiece(ep,eaMv(ep,"tower").length), sx=Math.sin(t*1.6)*.6; cv._sx=sx; c.strokeStyle="#ffffff55"; c.setLineDash([4,6]); c.beginPath(); c.moveTo(W/2+sx*u,20); c.lineTo(W/2+sx*u,y); c.stroke(); c.setLineDash([]); drawP(nx,W/2+sx*u,40+nx.h*u,false); } }
  else if(g==="claw"){ const m=cv.dataset.m, P=eaClawPos(ep,m), T=eaTries(ep,"claw",m), got=T.filter(x=>x.r==="got").map(x=>x.p), fy=H-40;
    rr(10,10,W-20,H-20,18); c.fillStyle="#ffffff14"; c.fill(); c.strokeStyle="#ffffff33"; c.stroke();
    P.forEach((x,i)=>{ if(got.includes(i)&&!(an&&an.p===i&&an.k<.99)) return; const px=20+x*(W-40); c.fillStyle=EA_COL[i%EA_COL.length]; c.beginPath(); c.arc(px,fy-14-(i%2)*10,16,0,7); c.fill(); c.fillStyle="#3b2a4a"; c.beginPath(); c.arc(px-5,fy-16-(i%2)*10,1.8,0,7); c.arc(px+5,fy-16-(i%2)*10,1.8,0,7); c.fill(); });
    const cx=20+(an?an.x:(ui.eaCx==null?.5:ui.eaCx))*(W-40), k=an?an.k:0, dn=k<.4?k/.4:k<.7?1:1-(k-.7)/.3, cy=24+dn*(fy-70);
    c.strokeStyle="#ddd"; c.lineWidth=2; c.beginPath(); c.moveTo(cx,14); c.lineTo(cx,cy); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(cx-12,cy+16); c.lineTo(cx,cy); c.lineTo(cx+12,cy+16); c.stroke(); c.lineWidth=1;
    if(an&&k>.45&&an.r!=="miss"&&!(an.r==="drop"&&k>.82)){ c.fillStyle=EA_COL[an.p%EA_COL.length]; c.beginPath(); c.arc(cx,cy+24,15,0,7); c.fill(); } }
  else if(g==="plinko"){ const m=cv.dataset.m, rows=8, top=34, gap=(H-90)/rows; c.fillStyle="#ffffff88"; for(let i=0;i<rows;i++) for(let j=0;j<=7;j++){ const x=20+(j+(i%2?.5:0))/7*(W-40); if(x>W-14) continue; c.beginPath(); c.arc(x,top+i*gap,3,0,7); c.fill(); }
    EA_PL.forEach((v,i)=>{ const x=20+i/7*(W-40), w=(W-40)/7; rr(x+2,H-48,w-4,38,8); c.fillStyle=v>=100?"#FFE14D":v>=60?"#FF9EC4":"#ffffff22"; c.fill(); c.fillStyle=v>=60?"#2a1a00":"#fff"; c.font="bold 12px sans-serif"; c.textAlign="center"; c.fillText(v,x+w/2,H-24); });
    if(an){ const p=an.path, f=an.k*(p.length-1), i=Math.min(p.length-2,Math.floor(f)), fr=f-i, x=20+(p[i]+(p[i+1]-p[i])*fr)*(W-40), y=top-18+f*gap; c.fillStyle="#fff"; c.beginPath(); c.arc(x,Math.min(y,H-56),7,0,7); c.fill(); }
    else if(ep.st==="on"){ const x=20+(ui.eaX||.5)*(W-40); c.fillStyle="#fff"; c.beginPath(); c.arc(x,18,7,0,7); c.fill(); } }
  else if(g==="coin"){ const m=cv.dataset.m, st=eaCoinState(ep,m), shelf=H*.55, edge=W-30;
    rr(14,shelf,W-28,16,6); c.fillStyle="#C9B8E8"; c.fill(); const push=(Math.sin(t*2)+1)/2*16; rr(14,shelf-40,40+push,36,8); c.fillStyle="#ffffff33"; c.fill();
    st.P.forEach((q,i)=>{ if(q.e<=0&&!(an&&an.fell&&an.fell.includes(i)&&an.k<1)) return; const x=60+(1-Math.max(0,q.e))*(edge-90); c.save(); c.translate(0,0); rr(x,shelf-34,30,30,7); c.fillStyle=EA_COL[i%EA_COL.length]; c.fill(); c.restore(); c.fillStyle="#2a1a00"; c.font="bold 10px sans-serif"; c.textAlign="center"; c.fillText("+150",x+15,shelf-15); });
    c.strokeStyle="#FF2D5599"; c.setLineDash([4,4]); c.beginPath(); c.moveTo(edge,shelf-50); c.lineTo(edge,shelf+30); c.stroke(); c.setLineDash([]);
    const x=20+(an?an.x:(ui.eaX||.5))*(W-40), y=an?20+an.k*(shelf-40):18; c.fillStyle="#FFD45E"; c.beginPath(); c.arc(x,y,9,0,7); c.fill(); c.strokeStyle="#B8860B"; c.stroke(); } }
/* 動畫：做完一步、或按重播 */
function eaAnim(cv,ep,g,list,done){ let i=0; const run=()=>{ if(i>=list.length){ cv._an=null; done&&done(); return; } const a=list[i++], dur=a.dur||1400, t0=performance.now();
    const step=()=>{ if(!cv.isConnected) return; const k=Math.min(1,(performance.now()-t0)/dur); cv._an={...a,k}; if(a.cap){ const b=cv.parentNode.querySelector(".ea-big"); if(b&&k<.05) b.textContent=a.cap; } if(k<1) requestAnimationFrame(step); else setTimeout(run,a.fall||a.r==="got"?700:250); }; step(); }; run(); }
function eaList(ep,g,m){ const L=[];
  if(g==="jenga"){ const st=eaJState(ep); st.steps.forEach((s,i)=>L.push({b:s.m.b,cap:`${vsName(s.m.mid)}${s.fall?" 倒了！":" 過關"}`,fall:s.fall,shake:1})); }
  else if(g==="tower"){ const M=eaMv(ep,"tower"); M.forEach((x,i)=>{ const pc={...eaPiece(ep,i),x:x.x}, st=eaTState({...ep,ea:{...ep.ea,mv:{...ep.ea.mv,tower:M.slice(0,i+1)}}}); L.push({drop:pc,fall:!!st.out,cap:`${vsName(x.mid)}${st.out?" 掉了！":" 過關"}`,dur:900}); }); }
  else eaTries(ep,g,m).forEach((x,k)=>{ if(g==="claw") L.push({x:x.x,p:x.p,r:x.r,cap:x.r==="got"?"夾到了！":x.r==="drop"?"啊，掉了":"沒中",dur:2200});
    if(g==="plinko"){ const r=eaPlinkoPath(ep,m,k,x.x); L.push({path:r.path,cap:`+${EA_PL[r.slot]}`,dur:1800}); }
    if(g==="coin"){ const s=eaCoinState(ep,m).steps[k]; L.push({x:x.x,fell:s.fell,cap:s.fell.length?`+${s.fell.length*150}`:"沒中",dur:1100}); } }); return L; }
function eaMount(){ const cv=document.getElementById("eaCv"); if(!cv||cv._on) return; cv._on=1; const ep=vsGet(cv.dataset.id), g=cv.dataset.g; if(!ep) return;
  const loop=()=>{ if(!cv.isConnected) return; const e=vsGet(cv.dataset.id)||ep; eaDraw(cv,e,g,cv._an||(g==="jenga"?null:null)); const mt=document.querySelector("#eaMeter i"); if(mt){ const p=(Math.sin(performance.now()/260)+1)/2; mt.style.left=(p*100)+"%"; cv._q=1-Math.abs(p-.5)*2; } requestAnimationFrame(loop); }; loop();
  const pl=ui.eaPlay; if(pl&&pl.id===ep.id&&pl.g===g){ ui.eaPlay=null; const L=eaList(ep,g,cv.dataset.m); eaAnim(cv,ep,g,L.slice(-1)); } }
setInterval(eaMount,250);
document.addEventListener("click",e=>{ const cv=e.target.closest&&e.target.closest("#eaCv"); if(!cv||cv.dataset.g!=="jenga"||!cv._hit) return; const r=cv.getBoundingClientRect(), h=cv._hit(e.clientX-r.left,e.clientY-r.top); if(h){ ui.eaSel=h; const b=document.querySelector('[data-a="eaJ"]'); if(b) b.disabled=false; const tp=document.querySelector(".ea-tip"); if(tp) tp.textContent="白線到中間時按下去"; } });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="eaX") ui.eaX=e.target.value/100; });
let eaHold=0;
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='ea']"); if(!t) return; const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id); e.stopImmediatePropagation();
  const mine=()=>{ const s=session()||{}; return s.member||(String(id).startsWith("demo_")&&ep&&ep.mids[0]); };
  if(a==="eaTab"){ ui.eaTab={...(ui.eaTab||{}),[id]:t.dataset.v}; ui.eaSel=null; render(); return; }
  if(a==="eaWho"){ ui.eaWho={...(ui.eaWho||{}),[id]:t.dataset.v}; render(); return; }
  if(a==="eaInfo"){ ask("三關總分第一名是冠軍。\n最後一名接受懲罰。",()=>{},{ok:"知道了",title:"地球娛樂室"}); return; }
  if(a==="eaReplay"){ const cv=document.getElementById("eaCv"); if(!cv||cv._an) return; const e2=vsGet(cv.dataset.id); eaAnim(cv,e2,cv.dataset.g,eaList(e2,cv.dataset.g,cv.dataset.m)); return; }
  if(a==="eaMove"){ ui.eaCx=Math.max(.03,Math.min(.97,(ui.eaCx==null?.5:ui.eaCx)+(+t.dataset.v)*.06)); return; }
  if(a==="eaPv"&&ep){ const em=myEmail(); if(ep.mids.some(x=>(ACCOUNTS[em]||{}).member===x)) return; eaSave(id,x=>{ x.ea.pv=x.ea.pv||{}; x.ea.pv[em]=t.dataset.v; }); setTimeout(()=>render(),30); return; }
  if(!ep||ep.st!=="on") return; const m=mine(); if(!m||!ep.mids.includes(m)) return;
  const push=(g,mv)=>{ ui.eaPlay={id,g}; const ts=Date.now(); eaSave(id,x=>{ if(x.st!=="on"||(x.ea.mv[g]||[]).some(q=>q.ts===ts&&q.mid===m)) return false; if(EA_G[g].turn){ const tt=eaTurn(x,g); if(!tt||tt.mid!==m) return false; } else if(eaTries(x,g,m).length>=EA_G[g].tries) return false; (x.ea.mv[g]=x.ea.mv[g]||[]).push({...mv,mid:m,ts}); }); setTimeout(()=>render(),30); };
  if(a==="eaJ"){ if(!ui.eaSel) return; const cv=document.getElementById("eaCv"), q=cv&&cv._q!=null?cv._q:.5; const b=ui.eaSel; ui.eaSel=null; push("jenga",{b,q:Math.round(q*100)/100}); return; }
  if(a==="eaT"){ const cv=document.getElementById("eaCv"); push("tower",{x:Math.round(((cv&&cv._sx)||0)*1000)/1000}); return; }
  if(a==="eaC"){ const k=eaTries(ep,"claw",m).length, x=ui.eaCx==null?.5:ui.eaCx, r=eaClawRes(ep,m,k,x); push("claw",{x,...r}); return; }
  if(a==="eaP"){ push("plinko",{x:ui.eaX||.5}); return; }
  if(a==="eaN"){ push("coin",{x:ui.eaX||.5}); return; }
},true);
/* 頭像懲罰特效：會動的（12/25 她要「真的看到烏雲、真的有雨往下掉」） */
const eaDrops=(n,cls)=>Array.from({length:n},(_,i)=>`<u class="${cls}" style="--i:${i};--x:${(18+i*64/Math.max(1,n-1)).toFixed(0)}%"></u>`).join("");
const EA_FXH={
  cloud:()=>`<span class="fxe fxe-cloud"><svg class="fxe-cl" viewBox="0 0 64 34" aria-hidden="true"><path d="M14 32 C4 32 2 20 11 18 C10 8 22 4 28 11 C32 2 48 3 49 14 C60 13 62 30 52 32 Z" fill="#6E6A80" stroke="#46425A" stroke-width="2" stroke-linejoin="round"/><path d="M16 20 C18 15 24 14 27 17" stroke="#9A96AC" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>${eaDrops(9,"fxe-rain")}</span>`,
  water:()=>`<span class="fxe fxe-water">${eaDrops(5,"fxe-drip")}${Array.from({length:8},(_,i)=>`<u class="fxe-sp" style="--a:${i*45}deg"></u>`).join("")}<svg class="fxe-bal" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1 C17 1 19 9 17 14 C15 19 12 21 10 21 C8 21 5 19 3 14 C1 9 3 1 10 1 Z" fill="#6FC3FF" stroke="#2C8BD6" stroke-width="1.6"/><path d="M6 6 C7 4 9 3 10 3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg></span>`,
  flour:()=>`<span class="fxe fxe-flour"><u class="fxe-coat"></u>${Array.from({length:9},(_,i)=>`<u class="fxe-pf" style="--i:${i};--x:${(10+i*10)}%"></u>`).join("")}</span>`,
  panda:()=>`<span class="fxe fxe-panda"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="fxe-ey" d="M22 40 C20 30 36 28 40 36 C44 46 32 52 25 48 C19 45 22 36 30 35 C36 35 38 42 33 45"/><path class="fxe-ey r" d="M60 36 C64 28 80 30 78 40 C77 50 64 51 61 45 C58 39 64 34 70 36 C75 38 74 44 69 45"/><path class="fxe-wh" d="M16 62 L30 60 M16 68 L30 66 M84 62 L70 60 M84 68 L70 66"/></svg></span>`,
  band:()=>`<span class="fxe fxe-band"><svg class="fxe-bd" viewBox="0 0 100 40" aria-hidden="true"><path d="M4 22 C30 8 70 8 96 22 L96 32 C70 18 30 18 4 32 Z" fill="#fff" stroke="#C9C3D6" stroke-width="1.5"/><circle cx="50" cy="19" r="5" fill="#E8394E"/><text x="50" y="23" text-anchor="middle" font-size="11" font-weight="900" fill="#1a1a1a" dx="16">꼴찌</text></svg><svg class="fxe-tail" viewBox="0 0 30 30" aria-hidden="true"><path d="M2 4 C12 6 20 2 28 8 L26 14 C18 9 10 13 2 10 Z M2 12 C10 16 18 14 26 22 L22 26 C16 20 8 20 2 18 Z" fill="#fff" stroke="#C9C3D6" stroke-width="1.3"/></svg></span>`};
const eaFxImg=k=>EA_FXH[k]?EA_FXH[k]():"";
