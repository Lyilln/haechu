/* 12/25 綜藝・地球娛樂室（지구오락실）：取代兩天一夜。一集隨機 3 個小遊戲
   疊疊樂、動物疊疊塔：輪流，弄倒的人這一關最後一名
   夾娃娃機、彈珠台、推硬幣機：每人 3 次（硬幣 5 枚），比分數
   三關名次加總：第一名冠軍（頭像金冠 3 天＋500），最後一名由粉絲投票決定頭像懲罰（3 天）
   每一步都存「輸入」（點哪裡、什麼時機），結果用固定亂數算，誰的手機算都一樣，粉絲看重播也一樣 */
const EA_G={jenga:{n:"疊疊樂",t:"抽到倒的人輸",turn:1},tower:{n:"動物疊疊塔",t:"疊到掉的人輸",turn:1},
  claw:{n:"夾娃娃機",t:"三次機會",tries:3},plinko:{n:"彈珠台",t:"三顆珠子",tries:3},coin:{n:"推硬幣機",t:"五枚硬幣",tries:5}};
const EA_FX={water:"水彈",flour:"麵粉",panda:"熊貓眼塗鴉",band:"꼴찌 頭帶",cloud:"頭上下雨"};
/* 12/25 她：7 個人每人 8 小時太久，3 天輪不完 → 開新的一集時照人數、天數算「一輪最多幾小時」（存在 ep.ea.tm），整集至少能輪 3 圈；1～8 小時。舊的集數照 8 小時 */
const eaTmOf=(n,ms)=>Math.max(36e5,Math.min(8*36e5,Math.floor(ms/(Math.max(2,n)*3)/36e5)*36e5));
const EA_TURN=8*36e5, EA_JL=12, EA_JMAX=24, EA_TMAX=16;
const EA_PL=[10,30,60,100,60,30,10];
function eaNew(id,mids){ const r=obRng(id+"ea"), K=Object.keys(EA_G).sort(()=>r()-.5).slice(0,3); return {g:K,ord:mids.slice().sort((a,b)=>strHash(id+"o"+a)-strHash(id+"o"+b)),mv:{},pv:{},v:2}; }
const eaMv=(ep,g)=>(ep.ea.mv[g]||[]);
/* ---------- 疊疊樂 ---------- */
/* 1/2 會員回報：抽掉整層，上面還懸在空中。現在每抽一根就檢查每一層撐不撐得住：
   這層空了、只剩旁邊一根、或上面的重心跑到外面 → 一定倒。只管修好之後抽的（EA_JFIX），以前集數的輸贏不變 */
const EA_JFIX=new Date(2027,0,2,17,45).getTime();
function eaJBad(B){ const o=[]; for(let l=0;l<EA_JL-1;l++){ let m=0, x=0; for(let u=l+1;u<EA_JL;u++) for(let p=0;p<3;p++) if(B[u][p]){ m++; x+=p-1; } if(!m) break; const on=[0,1,2].filter(p=>B[l][p]), cx=x/m; if(!on.length||cx<on[0]-1.5+.08||cx>on[on.length-1]-.5-.08) o.push(l); } return o; }
function eaJState(ep){ const M=eaMv(ep,"jenga"), B={}; for(let l=0;l<EA_JL;l++) B[l]=[1,1,1]; let out=null, k=0, wob=0, fl=-1; const steps=[];
  for(const m of M){ if(out) break; const [l,p]=m.b; if(!B[l]||!B[l][p]){ k++; continue; } const r=obRng(ep.id+"j"+k)(), nw=!(m.ts<EA_JFIX), b0=nw?eaJBad(B):null;
    B[l][p]=0; const left=B[l].reduce((a,b)=>a+b,0), lone=left===1&&!B[l][1], base=p===1?.05:.1, low=(EA_JL-l)/EA_JL*.05;
    const risk=Math.min(.95,base+low+(1-(m.q||0))*.28+(lone?.3:0)+wob); wob+=.012; const bad=nw?eaJBad(B).find(q=>!b0.includes(q)):null, fall=bad!=null||r<risk; steps.push({m,risk,fall,wob,fl:bad!=null?bad:l}); if(fall){ out=m.mid; fl=bad!=null?bad:l; } k++; }
  return {B,out,steps,k,fl,done:!!out||M.length>=EA_JMAX}; }
/* ---------- 動物疊疊塔 ---------- */
const EA_SH=[{s:"box",w:.9,h:.34},{s:"round",w:.7,h:.42},{s:"tri",w:.95,h:.4},{s:"box",w:.55,h:.5},{s:"bean",w:1.15,h:.26},{s:"round",w:.5,h:.5},{s:"box",w:1.05,h:.3}];
/* 12/25 換成插畫的動物（新開的集數用 v:2；已經開始的集數照舊，結果不會變） */
const EA_SH2=[{s:"box",w:1.15,h:.64,img:"t_cat"},{s:"round",w:.74,h:.76,img:"t_bun"},{s:"box",w:.6,h:.71,img:"t_pen"},{s:"box",w:1.1,h:.64,img:"t_bear"},{s:"round",w:.9,h:.71,img:"t_sheep"},{s:"box",w:1.1,h:.67,img:"t_fox"}];
const EA_IMG1=["t_cat","t_bun","t_fox","t_pen","t_bear","t_sheep","t_cat"];
const eaPiece=(ep,i)=>{ const v2=ep.ea&&ep.ea.v===2, L=v2?EA_SH2:EA_SH, k=Math.floor(obRng(ep.id+"tp"+i)()*L.length); return v2?L[k]:{...L[k],img:EA_IMG1[k]}; };
function eaTState(ep){ const M=eaMv(ep,"tower"), P=[{x:0,w:1.3,h:.3,s:"base"}]; let out=null;
  for(let i=0;i<M.length&&!out;i++){ const pc=eaPiece(ep,i), x=Math.max(-.75,Math.min(.75,M[i].x)); const np={...pc,x}; P.push(np);
    /* 每一層：上面所有東西的重心要落在這層「頂面能撐住的範圍」裡 */
    for(let j=P.length-2;j>=0;j--){ const sup=P[j], up=P.slice(j+1), mass=up.reduce((a,q)=>a+q.w*q.h,0), cx=up.reduce((a,q)=>a+q.x*q.w*q.h,0)/mass;
      const half=sup.w/2*(sup.s==="round"?.35:sup.s==="tri"?.22:sup.s==="bean"?.8:1); if(Math.abs(cx-sup.x)>half||Math.abs(P[j+1].x-sup.x)>sup.w/2+P[j+1].w*.35){ out=M[i].mid; np.fall=1; break; } } }
  return {P,out,done:!!out||M.length>=EA_TMAX}; }
/* ---------- 輪到誰 ---------- */
function eaTurn(ep,g){ const st=g==="jenga"?eaJState(ep):eaTState(ep); if(st.done||ep.st!=="on") return null; const M=eaMv(ep,g), O=ep.ea.ord, last=M.length?M[M.length-1].ts:ep.ts;
  return {mid:O[M.length%O.length],dl:Math.max(last,ep.ea.tmAt||0)+(ep.ea.tm||EA_TURN)}; }   /* tmAt：中途改時間那一刻，正在等的人從那時候重新算，不會一改就被跳過 */
/* 輪到的人 8 小時沒動：系統幫他隨便做一步（誰的手機先看到誰補） */
function eaAuto(ep){ let ch=false; ["jenga","tower"].filter(g=>ep.ea.g.includes(g)).forEach(g=>{ for(let n=0;n<6;n++){ const t=eaTurn(ep,g); if(!t||Date.now()<t.dl) break; const r=obRng(ep.id+g+"auto"+eaMv(ep,g).length);
    let m; if(g==="jenga"){ const st=eaJState(ep), C=[]; for(let l=0;l<EA_JL-2;l++) [0,1,2].forEach(p=>{ if(st.B[l][p]) C.push([l,p]); }); if(!C.length) break; { const b0=eaJBad(st.B).length, ok=C.filter(([l,p])=>{ st.B[l][p]=0; const g=eaJBad(st.B).length<=b0; st.B[l][p]=1; return g; }); if(ok.length) C.splice(0,C.length,...ok); } m={b:C[Math.floor(r()*C.length)],q:.3+r()*.4}; } else m={x:(r()-.5)*.9};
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
function eaCoinState(ep,mid,lim){ const r0=obRng(ep.id+"cn"+mid), P=[0,1,2,3].map(i=>({x:.14+i*.24,e:.55+r0()*.4})); let won=0; const steps=[];
  eaTries(ep,"coin",mid).slice(0,lim==null?99:lim).forEach((m,k)=>{ const r=obRng(ep.id+"cn"+mid+k), fell=[]; P.forEach((q,i)=>{ if(q.e<=0) return; const d=Math.abs(q.x-m.x); if(d<.2){ q.e-=.32*(1-d/.2)+r()*.12; if(q.e<=0){ won++; fell.push(i); } } }); steps.push({x:m.x,fell}); });
  return {P,won,steps}; }
function eaScore(ep,g,mid){ const T=eaTries(ep,g,mid); if(g==="claw") return T.filter(m=>m.r==="got").length*100; if(g==="plinko") return T.reduce((a,m,k)=>a+EA_PL[eaPlinkoPath(ep,mid,k,m.x).slot],0); if(g==="coin") return eaCoinState(ep,mid).won*150; return 0; }
const eaGDone=(ep,g)=>EA_G[g].turn?(g==="jenga"?eaJState(ep):eaTState(ep)).done:ep.mids.every(m=>eaTries(ep,g,m).length>=EA_G[g].tries);
/* ---------- 結算 ---------- */
/* 每一關每個人拿幾分（大廳總分表用；算法跟 eaRank 一樣） */
function eaGPts(ep,g,all){ const o={}; if(EA_G[g].turn){ const st=g==="jenga"?eaJState(ep):eaTState(ep); ep.mids.forEach(m=>o[m]=st.out?(m===st.out?0:2):st.done||all?1:null); }
  else { const S=ep.mids.map(m=>[m,eaScore(ep,g,m),eaTries(ep,g,m).length]); S.forEach(([m,v,n])=>o[m]=n?S.filter(x=>(all||x[2])&&x[1]<v).length:null); }   /* 錄影中只跟「玩過的人」比（沒玩的人收工時才算 0 分） */ return o; }
const EA_ICON={claw:"claw",jenga:"j_long",tower:"t_bun",plinko:"ball",coin:"coin"};
const eaIc=(g,cls)=>`<img class="${cls||""}" src="co/vs/ea/${EA_ICON[g]}.webp?v=1225" alt="">`;
const EA_INTRO={claw:[["按住爪子左右拖","對準你想要的娃娃"],["放手就夾下去","3 次機會，夾到一隻 100 分"]],
  jenga:[["先點一根木條","最上面兩層不能抽，一層只剩旁邊一根會撐不住"],["白線跑到中間時按「抽」","越準越不會倒，弄倒的人這關 0 分"]],
  tower:[["動物會左右晃","看準要放的位置"],["點一下機台就放下去","掉下來的人這關 0 分"]],
  plinko:[["左右拖，選珠子的位置","放手珠子就掉下去"],["3 顆珠子","掉到中間那格分數最高"]],
  coin:[["左右拖，選投幣的位置","放手就投下去"],["5 枚硬幣","推下一個獎品 150 分"]]};
const EA_ART={claw:[["claw",90,65,0],["p_cat",110,10,110],["p_bun",110,100,105]],jenga:[["j_long",200,10,150],["j_long",200,10,118],["j_long",200,10,86]],tower:[["t_bear",150,35,140],["t_sheep",120,50,55],["t_bun",90,65,-10]],plinko:[["peg",28,40,30],["peg",28,100,30],["peg",28,160,30],["peg",28,70,90],["peg",28,130,90],["ball",50,85,150]],coin:[["coin",70,75,10],["g_box",80,20,130],["g_card",60,110,135],["g_cap",76,160,132]]};
const eaSeen=g=>{ try{ return !!JSON.parse(localStorage.getItem("hc_ea_intro")||"{}")[g]; }catch(e){ return true; } };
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
/* ---------- 粉絲也能玩（12/25）：只玩比分數的關卡，分數只跟藝人比著玩，不影響節目 ---------- */
const EAF=id=>"daisuki_eaf_"+id;
const eaFanAll=id=>String(id).startsWith("demo_")?(ui.eaFD||{}):(S.get(EAF(id),{})||{});
const eaFid=em=>"f_"+em;
const eaFanEp=(ep,em)=>({...ep,ea:{...ep.ea,mv:eaFanAll(ep.id)[em]||{}}});
function eaFanRank(ep,g){ const A=eaFanAll(ep.id); return Object.keys(A).map(em=>{ const F={...ep,ea:{...ep.ea,mv:A[em]}}; return eaTries(F,g,eaFid(em)).length>=EA_G[g].tries?[em,eaScore(F,g,eaFid(em))]:null; }).filter(Boolean).sort((a,b)=>b[1]-a[1]); }
function eaFanSave(id,g,mv){ const em=myEmail(); if(!em) return; const T=EA_G[g].tries, add=o=>{ const mine={...(o[em]||{})}, arr=(mine[g]||[]).slice(); if(arr.length>=T||arr.some(q=>q.ts===mv.ts)) return null; arr.push(mv); mine[g]=arr; return {...o,[em]:mine}; };
  if(String(id).startsWith("demo_")){ const n=add(ui.eaFD||{}); if(n) ui.eaFD=n; return; }
  const n=add(S.get(EAF(id),{})||{}); if(n){ try{ hbWriteLocal(EAF(id),n); }catch(e){} }
  mkEdit(EAF(id),v=>{ const r=add(v||{}); return r?{v:r}:false; }).catch(()=>toast("沒送出，再試一次")); }
/* ---------- 畫面 ---------- */
const eaAvS=(m,s)=>`<span class="ea-av" style="--s:${s}px">${vsAv(m,s)}</span>`;
function eaHero(ep,big,me){ const on=ep.st==="on"; return `<div class="ea-hero${big?"":" s"}"><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><button class="ea-i" data-a="eaInfo" aria-label="玩法">ⓘ</button>
  <div class="ea-ttl"><div class="ea-ep">${on?`<i></i>${me?"錄影中":"播出中"}`:"已播出"} · ${esc(ep.title)}</div><h1>地球娛樂室</h1></div></div>`; }
/* 畫面（節目頁、一關、結算、練習）在 22ra-earth-view.js */
function eaBet(ep,nest){ const em=myEmail(), my=(ep.bets||{})[em], B=Object.values(ep.bets||{}), d=ui.vsBet||{}, n=d.n||VS_BETS[0];
  const pc=m=>B.length?Math.round(B.filter(b=>b.mid===m).length/B.length*100):0;
  const N=ep.mids.length, col=N<=4?N:N<=6?3:4;   /* 12/25 她：7 個人擠成一排會切到 → 超過 4 人分兩排 */
  return `${nest?"":`<div class="ea-sec">誰會是最後一名？</div>`}<div class="ea-bet" style="grid-template-columns:repeat(${col},minmax(0,1fr))">${ep.mids.map(m=>`<button class="${(my?my.mid:d.mid)===m?"sel":""}" ${my?"disabled":`data-a="vsBetM" data-v="${m}"`}>${eaAvS(m,N>4?48:54)}<b>${esc(vsName(m))}</b><span class="bar"><i style="width:${pc(m)}%"></i></span><small>${pc(m)}%</small></button>`).join("")}</div>
    ${my?`<p class="ea-bnote">你押了 ${fmt(my.n)} 在 ${esc(vsName(my.mid))}</p>`:`<div class="ea-amt">${VS_BETS.map(x=>`<button class="${x===n?"on":""}" data-a="vsBetN" data-v="${x}">${fmt(x)}</button>`).join("")}</div><button class="ea-cta" data-a="eaBetGo" data-id="${ep.id}" ${d.mid?"":"disabled"}>${d.mid?`押 ${fmt(n)} 給 ${esc(vsName(d.mid))}`:"選一個人"}</button>`}`; }
/* ---------- 畫布 ---------- */
const EA_COL=["#FFB3CF","#B9A7F2","#9FD8FF","#FFE07A","#A8E6C1","#FFC39E"];
/* 12/25 遊戲畫面換成她生的插畫（co/vs/ea），圖還沒載好時先畫簡單的形狀 */
const EAI={}, eaI=k=>{ let im=EAI[k]; if(!im){ im=new Image(); im.src=`co/vs/ea/${k}.webp?v=1225`; EAI[k]=im; im._n=0; im.onerror=()=>{ if(++im._n<6) setTimeout(()=>{ im.src=`co/vs/ea/${k}.webp?v=1225&t=${im._n}`; },900*im._n); }; } return im.complete&&im.naturalWidth?im:null; };
["claw","p_bun","p_cat","p_chick","p_bear","p_seal","p_ham","coin","g_box","g_cap","g_card","g_key","t_cat","t_bun","t_pen","t_bear","t_sheep","t_fox","jenga","ball","peg","machine","j_long","j_end","j_base"].forEach(eaI);
const EA_PL6=["p_bun","p_cat","p_chick","p_bear","p_seal","p_ham"], EA_PZ=["g_box","g_cap","g_card","g_key"];
/* 畫一張圖：底部置中、等比縮放塞進 w×h */
function eaSp(c,k,x,yb,w,h,o={}){ const im=eaI(k); if(!im) return false; const r=Math.min(w/im.naturalWidth,h/im.naturalHeight), dw=im.naturalWidth*r, dh=im.naturalHeight*r; c.save(); c.translate(x,yb-dh/2); if(o.rot) c.rotate(o.rot); if(o.sx) c.scale(o.sx,1); if(o.a!=null) c.globalAlpha=o.a; c.drawImage(im,-dw/2,-dh/2,dw,dh); c.restore(); return true; }
function eaDraw(cv,ep,g,an){ const c=cv.getContext("2d"), W=cv.clientWidth, H=cv.clientHeight, d=Math.min(2,devicePixelRatio||1); if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); } c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H);
  const t=performance.now()/1000, rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  const floor=(y)=>{ const gr=c.createLinearGradient(0,y,0,H); gr.addColorStop(0,"rgba(201,184,232,.28)"); gr.addColorStop(1,"rgba(201,184,232,0)"); c.fillStyle=gr; c.fillRect(0,y,W,H-y); c.fillStyle="rgba(255,255,255,.18)"; c.fillRect(0,y,W,1.5); };
  if(g==="jenga"){ const st=an&&an.st||eaJState(ep), bw=Math.min(W/4.1,(H-70)/(EA_JL*.31)), bh=bw*.31, x0=W/2-bw*1.5, y0=H-34; floor(y0);
    c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(W/2,y0+6,bw*2.2,8,0,0,7); c.fill(); const jb=eaI("j_base"); if(jb) c.drawImage(jb,W/2-bw*2.3,y0-2,bw*4.6,bw*4.6*jb.naturalHeight/jb.naturalWidth);
    c.save(); c.translate(W/2,y0); const fk=an?(an.fall&&an.k>.45?(an.k-.45)/.55:0):st.out?1:0, fl=an?an.fl:st.fl, lone=st.B&&!fk?Object.values(st.B).filter(r=>r[0]+r[1]+r[2]===1).length:0; c.rotate((an&&an.shake&&an.k<.6?Math.sin(t*40)*(an.fall?.02:.012):0)+Math.sin(t*1.7)*.0016*lone); c.translate(-W/2,-y0);
    const im=eaI("jenga");
    for(let l=0;l<EA_JL;l++) for(let p=0;p<3;p++){ if(!st.B[l][p]) continue; const x=x0+p*bw, y=y0-(l+1)*bh, sel=ui.eaSel&&ui.eaSel[0]===l&&ui.eaSel[1]===p, slide=an&&an.b&&an.b[0]===l&&an.b[1]===p?an.k*bw*2.6:0;
      if(fk&&l>=fl){ /* 倒下來：撐不住的那層以上真的散掉，掉到桌上 */ if(slide) continue; const rg=obRng(ep.id+"jf"+l+"_"+p), a=rg(), b2=rg(), e2=rg(), q=Math.max(0,Math.min(1,(fk*1.25-(l-fl)*.02))), dir=a<.5?-1:1, tx=Math.max(bw*.55,Math.min(W-bw*.55,W/2+dir*(bw*.7+b2*bw*2.1))), ty=y0-bh*.5-Math.floor(e2*Math.max(1,5-Math.abs(tx-W/2)/bw*1.6))*bh*.9, rt=(a-.5)*(b2<.3?2.9:.7), sx=x+bw/2, sy=y+bh/2, im2=eaI("j_long");
        c.save(); c.translate(sx+(tx-sx)*(1-(1-q)*(1-q)),sy+(ty-sy)*q*q); c.rotate(rt*q); if(im2) c.drawImage(im2,-bw/2+.5,-bh/2+.5,bw-1,bh-1); else { rr(-bw/2,-bh/2,bw-2,bh-2,3); c.fillStyle="#DDB47F"; c.fill(); } c.restore(); continue; }
      const jl=eaI("j_long"), je=eaI("j_end");
      if(jl&&je){ if(l%2===0) c.drawImage(jl,x+slide+.5,y+.5,bw-1,bh-1); else { const ew=bh*.98; c.drawImage(jl,x+slide+.5,y+.5,bw-1,bh-1); c.globalAlpha=.18; c.fillStyle="#5a3510"; c.fillRect(x+slide+.5,y+bh-2,bw-1,1.5); c.globalAlpha=1; } }
      else { rr(x+1+slide,y+1,bw-2,bh-2,3); c.fillStyle=l%2?"#E9C79A":"#DDB47F"; c.fill(); }
      if(sel){ rr(x+1,y+1,bw-2,bh-2,4); c.strokeStyle="#FFE14D"; c.lineWidth=3; c.stroke(); c.fillStyle="rgba(255,225,77,.25)"; c.fill(); c.lineWidth=1; } }
    c.restore(); cv._hit=(px,py)=>{ const l=Math.floor((y0-py)/bh), p=Math.floor((px-x0)/bw); return l>=0&&l<EA_JL-2&&p>=0&&p<3&&st.B[l][p]?[l,p]:null; }; }
  else if(g==="tower"){ const st=an&&an.st||eaTState(ep), u=Math.min(W/3,120), base=H-28; let tot=0; st.P.forEach(q=>{ if(!q.fall||an) tot+=q.h*u; }); const cam0=Math.max(0,tot-(H-200)), cam=cv._cam=cv._cam==null||Math.abs(cam0-cv._cam)<.5?cam0:cv._cam+(cam0-cv._cam)*.14; floor(base+cam>H?H:base);
    c.save(); c.translate(0,cam); let y=base;
    const drawP=(q,x,yb,fall)=>{ const w=q.w*u, h=q.h*u; if(q.s==="base"){ const gr=c.createLinearGradient(0,yb-h,0,yb); gr.addColorStop(0,"#E4D9F7"); gr.addColorStop(1,"#B9A6E0"); c.fillStyle=gr; rr(x-w/2,yb-h,w,h,10); c.fill(); return; }
      if(!(q.img&&eaSp(c,q.img,x,yb,w*1.08,h*1.08,{rot:fall?.7:0}))){ c.fillStyle=EA_COL[Math.abs(strHash(String(q.x)+q.s))%EA_COL.length]; rr(x-w/2,yb-h,w,h,Math.min(h/2,10)); c.fill(); } };
    st.P.forEach(q=>{ if(q.fall&&!an) return; drawP(q,W/2+q.x*u,y,false); y-=q.h*u; });
    if(an&&an.drop){ const q=an.drop, k=Math.min(1,an.k*1.4), y1=30-cam+q.h*u; drawP(q,W/2+q.x*u,y1+(y-y1)*k+(an.fall&&k>=1?40:0),an.fall&&k>=1); }
    else if(ep.st==="on"&&!st.done){ const nx=eaPiece(ep,eaMv(ep,"tower").length), sx=Math.sin(t*1.6)*.6; cv._sx=sx; c.strokeStyle="rgba(255,255,255,.3)"; c.setLineDash([4,6]); c.beginPath(); c.moveTo(W/2+sx*u,20-cam); c.lineTo(W/2+sx*u,y); c.stroke(); c.setLineDash([]); drawP(nx,W/2+sx*u,30-cam+nx.h*u,false); }
    c.restore(); }
  else if(g==="claw"){ const m=cv.dataset.m, P=eaClawPos(ep,m), T=eaTries(ep,"claw",m), got=T.filter(x=>x.r==="got").map(x=>x.p), mi=eaI("machine");
    /* 機台（她生的圖）：玻璃窗裡面是遊戲區 */
    const ar=mi?mi.naturalWidth/mi.naturalHeight:.593, mh=Math.min(H,W/ar), mw=mh*ar, mx=(W-mw)/2, my=(H-mh)/2;
    if(mi) c.drawImage(mi,mx,my,mw,mh);
    const wx=mx+mw*.15, ww=mw*.7, wy=my+mh*.23, fy=my+mh*.575, R=Math.min(40,ww/8), dx=mx+mw*.505, dy=my+mh*.87;
    const pos=x=>wx+R+x*(ww-2*R);
    const ball=(px,yb,i,o)=>{ if(!eaSp(c,EA_PL6[i%6],px,yb,R*2.3,R*2.3,o)){ c.fillStyle=EA_COL[i%EA_COL.length]; c.beginPath(); c.arc(px,yb-R,R,0,7); c.fill(); } };
    c.save(); c.beginPath(); c.rect(wx-mw*.06,wy-mh*.03,ww+mw*.12,fy-wy+mh*.03); c.clip();
    P.forEach((x,i)=>{ if(got.includes(i)&&!(an&&an.p===i&&an.k<.45)) return; ball(pos(x),fy-(i%2)*R*.8,i); });
    const cx=wx+(an?an.x:(ui.eaCx==null?.5:ui.eaCx))*ww, k=an?an.k:0, dn=k<.4?k/.4:k<.7?1:1-(k-.7)/.3, top=wy+4, cy=top+dn*(fy-R*2.2-58-top), shut=k>.4?.72:1;
    c.fillStyle="rgba(255,255,255,.35)"; c.fillRect(wx,top-3,ww,4); c.fillStyle="#E6E0F0"; c.fillRect(cx-1.2,top,2.4,cy-top+4);
    if(!eaSp(c,"claw",cx,cy+58,54,58,{sx:shut})){ c.fillStyle="#ddd"; rr(cx-12,cy,24,14,6); c.fill(); }
    if(an&&k>.45&&an.r!=="miss"&&!(an.r==="drop"&&k>.8)) ball(cx,cy+46+R*1.7,an.p);
    if(an&&an.r==="drop"&&k>.8){ const f=(k-.8)/.2; ball(cx,cy+58+R*1.7+f*(fy-cy-58-R*1.7),an.p); }
    c.restore();
    if(an&&an.r==="got"&&k>.95) ball(dx,dy,an.p,{a:.95});   /* 夾到的娃娃掉進下面的出口 */
    else if(got.length&&!an) ball(dx,dy,got[got.length-1]); }
  else if(g==="plinko"){ const m=cv.dataset.m, rows=8, top=34, gap=(H-96)/rows, pg=eaI("peg");
    for(let i=0;i<rows;i++) for(let j=0;j<=7;j++){ const x=20+(j+(i%2?.5:0))/7*(W-40); if(x>W-14) continue; const y=top+i*gap; if(pg) c.drawImage(pg,x-5,y-7,10,14); else { c.fillStyle="#ffffff88"; c.beginPath(); c.arc(x,y,3,0,7); c.fill(); } }
    EA_PL.forEach((v,i)=>{ const x=20+i/7*(W-40), w=(W-40)/7, gr=c.createLinearGradient(0,H-52,0,H-10); gr.addColorStop(0,v>=100?"#FFE98A":v>=60?"#FFB8D6":"rgba(255,255,255,.14)"); gr.addColorStop(1,v>=100?"#F5C518":v>=60?"#FF7FB4":"rgba(255,255,255,.06)"); rr(x+2,H-52,w-4,42,10); c.fillStyle=gr; c.fill(); c.fillStyle=v>=60?"#2a1a00":"#fff"; c.font="800 12px sans-serif"; c.textAlign="center"; c.fillText(v,x+w/2,H-26); });
    const bl=(x,y)=>{ if(!eaSp(c,"ball",x,y+9,18,18)){ c.fillStyle="#fff"; c.beginPath(); c.arc(x,y,7,0,7); c.fill(); } };
    if(an){ const p=an.path, f=an.k*(p.length-1), i=Math.min(p.length-2,Math.floor(f)), fr=f-i, x=20+(p[i]+(p[i+1]-p[i])*fr)*(W-40), y=top-18+f*gap; bl(x,Math.min(y,H-60)); }
    else if(cv.dataset.play){ bl(20+(ui.eaX||.5)*(W-40),16); } }
  else if(g==="coin"){ const m=cv.dataset.m, st=eaCoinState(ep,m), mi=eaI("coin_mach");
    /* 12/26 她生的推硬幣機：從正面看。獎品排成 4 排，硬幣丟在哪一排上面就把那排的獎品往前推；推過前面那條粉紅線就掉進下面的出口 +150 */
    const ar=mi?mi.naturalWidth/mi.naturalHeight:.73, mh=Math.min(H,W/ar), mw=mh*ar, mx=(W-mw)/2, my=(H-mh)/2;
    const wx=mx+mw*.15, ww=mw*.73, top=my+mh*.33, fy=my+mh*.615, tx=mx+mw*.515, ty=my+mh*.855; cv._win=[wx,ww];
    if(mi) c.drawImage(mi,mx,my,mw,mh); else { rr(mx,my,mw,mh,24); c.fillStyle="#C9A8E8"; c.fill(); rr(wx,top-20,ww,fy-top+40,10); c.fillStyle="#2B1F45"; c.fill(); }
    for(let k=0;k<7;k++){ const r0=obRng(ep.id+"cd"+k); eaSp(c,"coin",wx+14+r0()*(ww-28),top+30+r0()*(fy-top-34),17,17,{rot:(r0()-.5)*1.4,a:.9}); }
    const push=(Math.sin(t*2)+1)/2; c.fillStyle="rgba(200,180,240,.92)"; rr(wx+4,top-16+push*8,ww-8,12,5); c.fill(); c.fillStyle="rgba(255,255,255,.5)"; rr(wx+10,top-14+push*8,ww-20,3,2); c.fill();
    c.strokeStyle="rgba(255,111,145,.95)"; c.lineWidth=2; c.setLineDash([6,5]); c.beginPath(); c.moveTo(wx+4,fy); c.lineTo(wx+ww-4,fy); c.stroke(); c.setLineDash([]); c.lineWidth=1;
    c.fillStyle="#FF8FB0"; c.font="800 11px sans-serif"; c.textAlign="center"; c.fillText("推過這條線 ↓ 掉進出口 +150",wx+ww/2,fy+16);
    const play=cv.dataset.play&&!an, X=an?an.x:(ui.eaX||.5), cxp=wx+X*ww;
    if(play){ c.fillStyle="rgba(255,214,94,.13)"; c.fillRect(cxp-ww*.2,top-4,ww*.4,fy-top+4); }
    const ef=an?Math.max(0,Math.min(1,(an.k-.4)/.45)):1;
    st.P.forEach((q,i)=>{ let e=q.e; if(an&&an.pre){ e=an.pre[i]+(an.post[i]-an.pre[i])*ef; }
      const fall=an&&an.fell&&an.fell.includes(i); if(e<=0&&!fall) return;
      let x=wx+q.x*ww, y=top+18+(1-Math.max(0,e))*(fy-top-18), sz=36+(1-Math.max(0,e))*10, a=1;
      if(fall&&an.k>.85){ const f=(an.k-.85)/.15; x=x+(tx-x)*f; y=fy+(ty-fy)*f; }
      if(!eaSp(c,EA_PZ[i%4],x,y,sz,sz,{a})){ rr(x-15,y-30,30,30,7); c.fillStyle=EA_COL[i%EA_COL.length]; c.fill(); } });
    const won=st.won-(an&&an.fell&&an.k<1?an.fell.length:0);
    if(won>0){ for(let k=0;k<Math.min(won,3);k++) eaSp(c,EA_PZ[k%4],tx-24+k*24,ty+12,26,26); c.fillStyle="#fff"; c.font="800 12px sans-serif"; c.fillText(`+${won*150}`,tx,ty-16); }
    else if(!an){ c.fillStyle="rgba(120,40,80,.75)"; c.font="700 11px sans-serif"; c.fillText("獎品出口",tx,ty+4); }
    const cy=an?top-14+Math.min(1,an.k/.4)*(fy-top-30):top-26; if(play||an){ if(play){ c.strokeStyle="rgba(255,214,94,.5)"; c.setLineDash([3,4]); c.beginPath(); c.moveTo(cxp,top-14); c.lineTo(cxp,fy); c.stroke(); c.setLineDash([]); }
      if(!eaSp(c,"coin",cxp,cy+12,26,26)){ c.fillStyle="#FFD45E"; c.beginPath(); c.arc(cxp,cy,10,0,7); c.fill(); } } } }
/* 動畫：做完一步、或按重播 */
function eaAnim(cv,ep,g,list,done){ let i=0; cv._run=1; const run=()=>{ if(i>=list.length){ cv._an=null; cv._run=0; if(done) done(); else if(cv._pend) render(); return; } const a=list[i++], dur=a.dur||1400, t0=performance.now();
    const step=()=>{ if(!cv.isConnected) return; const k=Math.min(1,(performance.now()-t0)/dur); cv._an={...a,k}; if(a.cap){ const b=cv.parentNode.querySelector(".ea-big"); if(b&&k<.05) b.textContent=a.cap; } if(k<1) requestAnimationFrame(step); else setTimeout(run,a.fall||a.r==="got"?700:250); }; step(); }; run(); }
function eaList(ep,g,m){ const L=[];
  if(g==="jenga"){ const st=eaJState(ep); const pre=i=>({...eaJState({...ep,ea:{...ep.ea,mv:{...ep.ea.mv,jenga:eaMv(ep,"jenga").slice(0,i)}}}),out:null}); st.steps.forEach((s,i)=>L.push({b:s.m.b,st:pre(i),cap:`第 ${i+1} 手・${vsName(s.m.mid)}${s.fall?" 弄倒了！":" 過關"}`,fall:s.fall,fl:s.fl,shake:1,dur:s.fall?1900:0})); }
  else if(g==="tower"){ const M=eaMv(ep,"tower"); M.forEach((x,i)=>{ const pc={...eaPiece(ep,i),x:x.x}, st=eaTState({...ep,ea:{...ep.ea,mv:{...ep.ea.mv,tower:M.slice(0,i+1)}}}); L.push({drop:pc,st:{...eaTState({...ep,ea:{...ep.ea,mv:{...ep.ea.mv,tower:M.slice(0,i)}}}),out:null},fall:!!st.out,cap:`第 ${i+1} 手・${vsName(x.mid)}${st.out?" 弄倒了！":" 過關"}`,dur:900}); }); }
  else eaTries(ep,g,m).forEach((x,k)=>{ if(g==="claw") L.push({x:x.x,p:x.p,r:x.r,cap:x.r==="got"?"夾到了！":x.r==="drop"?"啊，掉了":"沒中",dur:2200});
    if(g==="plinko"){ const r=eaPlinkoPath(ep,m,k,x.x); L.push({path:r.path,cap:`+${EA_PL[r.slot]}`,dur:1800}); }
    if(g==="coin"){ const s=eaCoinState(ep,m).steps[k], pre=eaCoinState(ep,m,k).P.map(q=>q.e), post=eaCoinState(ep,m,k+1).P.map(q=>q.e); L.push({x:x.x,fell:s.fell,pre,post,cap:s.fell.length?`推下去了！+${s.fell.length*150}`:"沒推下去",dur:1700}); } }); return L; }
const eaCvEp=cv=>{ const e=vsGet(cv.dataset.id); return e&&cv.dataset.fan?eaFanEp(e,myEmail()):e; };
function eaMount(){ const cv=document.getElementById("eaCv"); if(!cv||cv._on) return; cv._on=1; const g=cv.dataset.g, ep0=eaCvEp(cv); if(!ep0) return;
  const loop=()=>{ if(!cv.isConnected) return; eaDraw(cv,eaCvEp(cv)||ep0,g,cv._an); const mt=document.querySelector("#eaMeter i"); if(mt){ const p=(Math.sin(performance.now()/260)+1)/2; mt.style.left=(p*100)+"%"; cv._q=1-Math.abs(p-.5)*2; } requestAnimationFrame(loop); }; loop();
  const fx=x=>{ const r=cv.getBoundingClientRect(), w=cv._win; return Math.max(.03,Math.min(.97,w?(x-r.left-w[0])/w[1]:(x-r.left-20)/(r.width-40))); }, set=v=>{ if(g==="claw") ui.eaCx=v; else ui.eaX=v; };
  cv.addEventListener("pointerdown",ev=>{ if(!cv.dataset.play) return; if(cv._an||cv._run){ const h=document.querySelector(".eag-hint"); if(h) h.textContent="等這一次跑完再玩下一次"; return; } ev.preventDefault();
    if(g==="tower"){ eaGo(cv,g); return; }
    if(g==="jenga"){ const r=cv.getBoundingClientRect(), h=cv._hit&&cv._hit(ev.clientX-r.left,ev.clientY-r.top); if(h){ ui.eaSel=h; const b=document.querySelector('[data-a="eaJ"]'); if(b) b.disabled=false; const tp=document.querySelector(".eag-hint"); if(tp) tp.textContent="白線到中間時按下去"; } return; }
    cv._drag=1; set(fx(ev.clientX)); try{ cv.setPointerCapture(ev.pointerId); }catch(e){} });
  cv.addEventListener("pointermove",ev=>{ if(cv._drag) set(fx(ev.clientX)); });
  const up=()=>{ if(!cv._drag) return; cv._drag=0; eaGo(cv,g); }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",()=>{ cv._drag=0; });
  if(ui.eaG&&ui.eaG.all){ ui.eaG.all=0; const L=eaList(ep0,g,cv.dataset.m); if(L.length) eaAnim(cv,ep0,g,L); return; }
  if(eaKick(cv)) return;
  if(ui.eaG&&ui.eaG.rp){ ui.eaG.rp=0; const L=eaList(ep0,g,cv.dataset.m); if(L.length) eaAnim(cv,ep0,g,L.slice(-1)); } }
setInterval(eaMount,250);
/* 12/27 她：玩的時候整頁一直重畫（畫布換新的，中間空白 0.2 秒）。現在同一台機器從頭到尾用同一張畫布：
   按下去馬上接著跑動畫；動畫跑的時候頁面不動，跑完只改有變的字 */
function eaKick(cv){ const pl=ui.eaPlay, g=cv&&cv.dataset.g; if(!cv||cv._run||!pl||pl.id!==cv.dataset.id||pl.g!==g) return false; const ep=eaCvEp(cv); if(!ep) return false;
  const L=eaList(ep,g,cv.dataset.m); eaAnim(cv,ep,g,pl.all?L:L.slice(-1),()=>{ ui.eaPlay=null; ui.eaBusy=0; render(); }); return true; }
const eaBusyOn=()=>{ const k=ui.eaBusy=Date.now()+Math.random(); setTimeout(()=>{ if(ui.eaBusy===k) ui.eaBusy=0; },6000); };
function eaPatch(html,nav){ const cv=document.getElementById("eaCv"); if(!cv){ if(html.includes('id="eaCv"')) Promise.resolve().then(eaMount); return false; } if(!html.includes('id="eaCv"')) return false;
  const o=cv.closest("main"), t=document.createElement("template"); t.innerHTML=html; const n=t.content.querySelector("main"), c2=n&&n.querySelector("#eaCv"); if(!o||!c2) return false; n.querySelectorAll("button").forEach(b=>{ if(!b.children.length&&b.textContent.trim()==="✕") b.innerHTML=XSVG; });
  const D=c2.dataset, same=["id","g","m","fan"].every(k=>(cv.dataset[k]||"")===(D[k]||"")); if(same&&cv._run){ cv._pend=1; return true; }
  if(same){ cv._pend=0; ["width","height"].forEach(k=>{ if(cv.hasAttribute(k)) c2.setAttribute(k,cv.getAttribute(k)); }); } else cv.replaceWith(c2.cloneNode(false));
  try{ wwMorph(o,n); }catch(e){ Promise.resolve().then(eaMount); return false; } ui._pHtml=html; ui._pNav=nav; eaMount(); return true; }
window.addEventListener("hashchange",()=>{ ui.eaG=null; ui.eaBusy=0; ui.eaPlay=null; ui.eaPr=null; ui.eaTab=null; const x=document.getElementById("eaRl"); if(x) x.remove(); });
/* 12/25 輪到誰就推播給她（用現成的 send-push：aud "us:帳號" + ptitle/path，伺服器不用改） */
function vsPushMid(ep,mid,text){ try{ if(!ep||String(ep.id).startsWith("demo_")||!mid) return; const sv=/^sv:/.test(mid)&&!vsSvMem(mid), k=/^sv:/.test(mid)?mid.slice(3):Object.keys(ACCOUNTS).find(e=>(ACCOUNTS[e]||{}).member===mid); if(!k||k===myEmail()) return;
  feedPush({kind:"system",text,ptitle:VSHOW[ep.show].name,path:(sv?"#/fan/core?p=show&id=":"#/artist?tab=foc&p=show&id=")+ep.id},"us:"+String(k).toLowerCase()); }catch(e){} }
function eaPush(id,g,mv){ const ep=vsGet(id), s=session()||{}, m=ep&&ep.pr?ep.mids[0]:(ep&&vsMe(ep))||(String(id).startsWith("demo_")&&ep&&ep.mids[0]); if(!ep||ep.st!=="on"||!m||!ep.mids.includes(m)) return;
  if(EA_G[g].turn){ const tt=eaTurn(ep,g); if(!tt||tt.mid!==m) return; } else if(eaTries(ep,g,m).length>=EA_G[g].tries) return;
  if(g==="claw"){ const k=eaTries(ep,g,m).length; Object.assign(mv,eaClawRes(ep,m,k,mv.x)); }
  ui.eaPlay={id,g}; eaBusyOn(); const ts=Date.now();
  eaSave(id,x=>{ if(x.st!=="on"||(x.ea.mv[g]||[]).some(q=>q.ts===ts&&q.mid===m)) return false; if(EA_G[g].turn){ const tt=eaTurn(x,g); if(!tt||tt.mid!==m) return false; } else if(eaTries(x,g,m).length>=EA_G[g].tries) return false; (x.ea.mv[g]=x.ea.mv[g]||[]).push({...mv,mid:m,ts}); });
  if(EA_G[g].turn) setTimeout(()=>{ const e=vsGet(id); if(!e) return; const nt=eaTurn(e,g); if(nt&&nt.mid!==m) vsPushMid(e,nt.mid,`輪到你了：${EA_G[g].n}（${vsName(m)} ${g==="jenga"?"抽完了":"疊好了"}）`); },80);
  if(!eaKick(document.getElementById("eaCv"))) render(); }
function eaGo(cv,g){ const id=cv.dataset.id, x=Math.round((g==="claw"?(ui.eaCx==null?.5:ui.eaCx):(ui.eaX||.5))*1000)/1000;
  if(cv.dataset.fan){ const ep=vsGet(id), em=myEmail(); if(!ep||!em) return; const F=eaFanEp(ep,em), fm=eaFid(em), k=eaTries(F,g,fm).length; if(k>=EA_G[g].tries) return;
    const mv={x,mid:fm,ts:Date.now()}; if(g==="claw") Object.assign(mv,eaClawRes(F,fm,k,x)); ui.eaPlay={id,g}; eaBusyOn(); eaFanSave(id,g,mv);
    if(k+1>=EA_G[g].tries&&!String(id).startsWith("demo_")&&typeof fanEarn==="function") setTimeout(()=>fanEarn("vsplay",10,{once:"vsp_"+id,why:"綜藝・你也來玩"}),2600);   /* 12/25 玩完一關 +10，一集一次 */
    if(!eaKick(cv)) render(); return; }
  eaPush(id,g,g==="tower"?{x:Math.round((cv._sx||0)*1000)/1000}:{x}); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='ea']"); if(!t||/^ea(Pr|PrGo|PrX|Tab|RlX)$/.test(t.dataset.a)) return; const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id); e.stopImmediatePropagation();
  if(a==="eaOpen"){ ui.eaG={id,g:t.dataset.v,who:t.dataset.m||"",fan:t.dataset.fan?1:0,rp:t.dataset.rp?1:0,all:t.dataset.all?1:0}; ui.eaSel=null; ui.eaPlay=null; render(); try{ window.scrollTo(0,0); }catch(x){} return; }
  if(a==="eaIntroOk"){ try{ const o=JSON.parse(localStorage.getItem("hc_ea_intro")||"{}"); o[t.dataset.v]=1; localStorage.setItem("hc_ea_intro",JSON.stringify(o)); }catch(x){} if(ui.eaG) ui.eaG={...ui.eaG,go:1}; if(ui.eaPr) ui.eaPr.go=1; render(); return; }
  if(a==="eaClose"){ ui.eaG=null; ui.eaBusy=0; ui.eaPlay=null; render(); return; }
  if(a==="eaBetOpen"){ ui.eaBetOpen=ui.eaBetOpen===t.dataset.id?null:t.dataset.id; render(); return; }
  if(a==="eaWho"){ if(ui.eaG) ui.eaG={...ui.eaG,who:t.dataset.v}; render(); return; }
  if(a==="eaInfo"){ eaRules(); return; }
  if(a==="eaReplay"){ const cv=document.getElementById("eaCv"); if(!cv||cv._an) return; const e2=eaCvEp(cv); eaAnim(cv,e2,cv.dataset.g,eaList(e2,cv.dataset.g,cv.dataset.m)); return; }
  if(a==="eaFanRp"&&ui.eaG){ ui.eaBusy=1; ui.eaPlay={id,g:ui.eaG.g,all:1}; render(); return; }
  if(a==="eaBetGo"){ const d=ui.vsBet||{}; if(d.mid) vsBet(id,d.mid,d.n||VS_BETS[0]); ui.vsBet=null; render(); return; }
  if(a==="eaPv"&&ep){ const em=myEmail(); if(vsIsCast(ep)) return; eaSave(id,x=>{ x.ea.pv=x.ea.pv||{}; x.ea.pv[em]=t.dataset.v; }); setTimeout(()=>render(),30); return; }
  if(a==="eaJ"){ if(!ui.eaSel) return; const cv=document.getElementById("eaCv"), q=cv&&cv._q!=null?cv._q:.5, b=ui.eaSel; ui.eaSel=null; t.disabled=true; eaPush(id,"jenga",{b,q:Math.round(q*100)/100}); return; }
},true);
/* 頭像懲罰特效：她生的圖（co/vs/fx）＋動畫 */
const EA_FXV="?v=1225b", eaIm=(f,c,st)=>`<img class="${c}" src="co/vs/fx/${f}.webp${EA_FXV}" alt=""${st?` style="${st}"`:""}>`;
const EA_FXH={
  cloud:()=>`<span class="fxe fxe-cloud">${[14,30,46,62,78,22,54,70].map((x,i)=>eaIm("drop","fxe-rd",`--i:${i};left:${x}%`)).join("")}${eaIm("cloud","fxe-cl")}</span>`,
  water:()=>`<span class="fxe fxe-water"><u class="fxe-wet"></u>${[22,40,58,74].map((x,i)=>eaIm("drop","fxe-dp",`--i:${i};left:${x}%`)).join("")}${eaIm("splash","fxe-sp")}${eaIm("balloon","fxe-bl")}</span>`,
  flour:()=>`<span class="fxe fxe-flour">${eaIm("flour","fxe-fl")}${[0,1,2].map(i=>eaIm("flour","fxe-fp",`--i:${i};left:${18+i*26}%`)).join("")}</span>`,
  panda:()=>`<span class="fxe fxe-panda"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="fxe-ey" d="M22 40 C20 30 36 28 40 36 C44 46 32 52 25 48 C19 45 22 36 30 35 C36 35 38 42 33 45"/><path class="fxe-ey r" d="M60 36 C64 28 80 30 78 40 C77 50 64 51 61 45 C58 39 64 34 70 36 C75 38 74 44 69 45"/><path class="fxe-wh" d="M16 62 L30 60 M16 68 L30 66 M84 62 L70 60 M84 68 L70 66"/></svg></span>`,
  band:()=>`<span class="fxe fxe-band">${eaIm("band","fxe-bd")}</span>`};
const eaFxImg=k=>EA_FXH[k]?EA_FXH[k]():"";

/* 12/25 她：正在錄的那集（7 人、每輪 8 小時）也改成新算法（3 小時）。
   只處理 12/25 23:10 以前開的、還在錄、沒有 ea.tm 的集數；寫進 ea.tm 本身就是「做過了」的記號（會同步）；12/29 以後不再跑。管理員的手機同步完才做 */
function eaTmFix(){ try{ if(!isAdminAcct()||Date.now()>Date.UTC(2026,11,29)) return; if(HB_ON&&(!HB.pulled||HB.ver[VS_KEY]==null)) return; const CUT=Date.UTC(2026,11,25,15,10);
  (S.get(VS_KEY,[])||[]).forEach(e=>{ if(!e||!e.ea||(e.ea.tm&&e.ea.tmAt)||e.st!=="on"||e.ts>CUT||String(e.id).startsWith("demo_")||Date.now()>e.end) return;
    eaSave(e.id,x=>{ if((x.ea.tm&&x.ea.tmAt)||x.st!=="on") return false; if(!x.ea.tm) x.ea.tm=eaTmOf(x.mids.length,x.end-x.ts); x.ea.tmAt=Date.now(); }); }); }catch(er){} }
setTimeout(eaTmFix,15e3); setInterval(eaTmFix,5*60e3);
