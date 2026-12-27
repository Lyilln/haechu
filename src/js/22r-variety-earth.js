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
function eaJState(ep){ const M=eaMv(ep,"jenga"), B={}; for(let l=0;l<EA_JL;l++) B[l]=[1,1,1]; let out=null, k=0, wob=0; const steps=[];
  for(const m of M){ if(out) break; const [l,p]=m.b; if(!B[l]||!B[l][p]){ k++; continue; } const r=obRng(ep.id+"j"+k)();
    B[l][p]=0; const left=B[l].reduce((a,b)=>a+b,0), lone=left===1&&!B[l][1], base=p===1?.05:.1, low=(EA_JL-l)/EA_JL*.05;
    const risk=Math.min(.95,base+low+(1-(m.q||0))*.28+(lone?.3:0)+wob); wob+=.012; const fall=r<risk; steps.push({m,risk,fall,wob}); if(fall) out=m.mid; k++; }
  return {B,out,steps,k,done:!!out||M.length>=EA_JMAX}; }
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
  jenga:[["先點一根木條","最上面兩層不能抽"],["白線跑到中間時按「抽」","越準越不會倒，弄倒的人這關 0 分"]],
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
const eaSoloG=ep=>ep.ea.g.filter(g=>!EA_G[g].turn);
const eaFanG=(ep,em)=>{ const S0=eaSoloG(ep), F=eaFanEp(ep,em); return S0.find(g=>eaTries(F,g,eaFid(em)).length<EA_G[g].tries)||S0[S0.length-1]; };
function eaFanRank(ep,g){ const A=eaFanAll(ep.id); return Object.keys(A).map(em=>{ const F={...ep,ea:{...ep.ea,mv:A[em]}}; return eaTries(F,g,eaFid(em)).length>=EA_G[g].tries?[em,eaScore(F,g,eaFid(em))]:null; }).filter(Boolean).sort((a,b)=>b[1]-a[1]); }
function eaFanSave(id,g,mv){ const em=myEmail(); if(!em) return; const T=EA_G[g].tries, add=o=>{ const mine={...(o[em]||{})}, arr=(mine[g]||[]).slice(); if(arr.length>=T||arr.some(q=>q.ts===mv.ts)) return null; arr.push(mv); mine[g]=arr; return {...o,[em]:mine}; };
  if(String(id).startsWith("demo_")){ const n=add(ui.eaFD||{}); if(n) ui.eaFD=n; return; }
  const n=add(S.get(EAF(id),{})||{}); if(n){ try{ hbWriteLocal(EAF(id),n); }catch(e){} }
  mkEdit(EAF(id),v=>{ const r=add(v||{}); return r?{v:r}:false; }).catch(()=>toast("沒送出，再試一次")); }
/* ---------- 畫面 ---------- */
const eaAvS=(m,s)=>`<span class="ea-av" style="--s:${s}px">${vsAv(m,s)}</span>`;
const eaAgo=ts=>{ const d=Math.max(0,Date.now()-ts)/6e4; return d<1?"剛剛":d<60?`${Math.floor(d)} 分鐘前`:d<1440?`${Math.floor(d/60)} 小時前`:`${Math.floor(d/1440)} 天前`; };
function eaLast(ep){ let best=null; ep.ea.g.forEach(g=>eaMv(ep,g).forEach((m,i)=>{ if(!best||m.ts>best.m.ts) best={g,m,i}; })); if(!best) return null; const {g,m}=best;
  let cap=""; if(EA_G[g].turn){ const L=eaList(ep,g); cap=(L[best.i]||{}).cap||""; } else { const k=eaTries(ep,g,m.mid).indexOf(m), L=eaList(ep,g,m.mid); cap=`${vsName(m.mid)} ${((L[k]||{}).cap||"").replace(/！$/,"")}！`.replace("沒中！","沒中").replace("啊，掉了！","夾起來又掉了"); }
  return {g,m,cap}; }
function eaHero(ep,big,me){ const on=ep.st==="on"; return `<div class="ea-hero${big?"":" s"}"><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><button class="ea-i" data-a="eaInfo" aria-label="玩法">ⓘ</button>
  <div class="ea-ttl"><div class="ea-ep">${on?`<i></i>${me?"錄影中":"播出中"}`:"已播出"} · ${esc(ep.title)}</div><h1>地球娛樂室</h1></div></div>`; }
function eaPage(ep,mid){ const me=mid&&ep.mids.includes(mid)?mid:null, on=ep.st==="on"; if(on&&eaAuto(ep)) eaSave(ep.id,e=>{ eaAuto(e); });
  const G=ui.eaG&&ui.eaG.id===ep.id?ui.eaG:null; if(G&&ep.ea.g.includes(G.g)) return eaGS(ep,G,me);
  const {rk,pts}=eaRank(ep), GP={}; ep.ea.g.forEach(g=>GP[g]=eaGPts(ep,g,ep.st!=="on"));
  const need=g=>me&&on&&(EA_G[g].turn?(eaTurn(ep,g)||{}).mid===me:eaTries(ep,g,me).length<EA_G[g].tries);
  const stx=g=>{ const T=EA_G[g]; if(T.turn){ const t=eaTurn(ep,g), o=(g==="jenga"?eaJState(ep):eaTState(ep)).out; return o?`${vsName(o)} 出局`:eaGDone(ep,g)?"全員過關":!on?"沒有人弄倒":t?(t.mid===me?"輪到你":`${vsName(t.mid)} ${g==="jenga"?"在抽":"在疊"}`):""; }
    const n=me?eaTries(ep,g,me).length:0; const np=ep.mids.filter(m=>eaTries(ep,g,m).length).length; return me&&on?(n<T.tries?(n?`剩 ${T.tries-n} 次`:"輪到你"):`你 ${fmt(eaScore(ep,g,me))} 分`):eaGDone(ep,g)?"結束":np?`${np} 人玩過`:"還沒人玩"; };
  const ng=ep.ea.g.find(need), allMine=me&&on&&!ng;
  const next=!me||!on?"":ng?`<button class="ea-next" data-a="eaOpen" data-id="${ep.id}" data-v="${ng}">${eaIc(ng)}<span><b>輪到你：${EA_G[ng].n}</b><small>${EA_INTRO[ng][1][1]}</small></span><i>›</i></button>`
    :`<div class="ea-next off"><span><b>你這輪都玩完了</b><small>${ep.ea.g.filter(g=>EA_G[g].turn&&!eaGDone(ep,g)).map(g=>{ const t=eaTurn(ep,g); return t?`${EA_G[g].n}：等 ${vsName(t.mid)}`:""; }).filter(Boolean).join("・")||"等大家玩完就揭曉"}</small></span></div>`;
  const tiles=`<div class="ea-sec">這集的 3 關${me?"":"<em>點進去看藝人怎麼玩</em>"}</div><div class="ea-tiles">${ep.ea.g.map(g=>`<button class="${need(g)?"on":eaGDone(ep,g)?"ok":!EA_G[g].turn&&!ep.mids.some(m=>eaTries(ep,g,m).length)?"dim":""}" data-a="eaOpen" data-id="${ep.id}" data-v="${g}">${eaIc(g)}<b>${EA_G[g].n}</b><small>${esc(stx(g))}</small></button>`).join("")}</div>`;
  const EA_SN={claw:"夾娃娃",jenga:"疊疊樂",tower:"疊疊塔",plinko:"彈珠台",coin:"推硬幣"}, brk=m=>ep.ea.g.map(g=>{ const v=GP[g][m], n=EA_SN[g]; return v==null?`${n} 還沒${EA_G[g].turn?"結束":"玩"}`:`${n} ${v}${EA_G[g].turn&&v===0?"（弄倒了）":""}`; }).join("・");
  /* 12/26 她：一開播大家就 1 分看不懂 → 錄影中只算「已經有結果」的分數，什麼都還沒有的人寫「還沒玩」；收工後照正式算法 */
  const LP={}, PL={}; ep.mids.forEach(m=>{ LP[m]=0; PL[m]=false; ep.ea.g.forEach(g=>{ const v=GP[g][m]; if(v!=null){ LP[m]+=v; PL[m]=true; } }); });
  if(on){ rk.sort((a,b)=>(PL[b]-PL[a])||(LP[b]-LP[a])||strHash(ep.id+a)-strHash(ep.id+b)); rk.forEach(m=>pts[m]=LP[m]); }
  const anyPts=rk.some(m=>PL[m]&&pts[m]>0);
  const board=`<div class="ea-sec">${on?"目前排名":"總分"}<em>${on?"有結果的才算分":"3 關加起來"}</em></div><div class="ea-board">${(on?rk.filter(m=>PL[m]):rk).map((m,i)=>{ const top=anyPts&&rk.every(x=>x===m||pts[x]<pts[m]), bot=anyPts&&rk.every(x=>x===m||pts[x]>pts[m]); return `<div class="${top?"w":bot?"l":""}">${eaAvS(m,38)}<span class="nm"><b>${m===me?"你":esc(vsName(m))}${on&&top?`<em class="w">目前第一</em>`:on&&bot?`<em class="l">目前最後</em>`:""}</b><small>${esc(brk(m))}</small></span><span class="pt">${pts[m]}</span></div>`; }).join("")}${on&&rk.some(m=>!PL[m])?(()=>{ const N=rk.filter(m=>!PL[m]); return `<div class="np">${N.slice(0,4).map(m=>eaAvS(m,26)).join("")}<span class="nm"><b>${N.length===rk.length?"大家都還沒有結果":`${N.includes(me)?"你":esc(vsName(N[0]))}${N.length>1?` 等 ${N.length} 人`:""}還沒有結果`}</b><small>自己玩的關玩過、或疊疊樂結束，就會出現在排名</small></span></div>`; })():""}</div>
    <p class="ea-rule">疊疊樂、疊疊塔：弄倒的人 0 分，其他人 2 分。<br>夾娃娃機、彈珠台、推硬幣機：分數贏過幾個人就得幾分。<br>最高分是冠軍，最低分接受懲罰。<br>分數收工時一起算。輪到的人太久沒動，系統會幫他隨便做一步；收工時還沒倒，大家各 1 分。</p>`;
  let fan="";
  if(!me){ const L=eaLast(ep), em=myEmail(), fg=eaFanG(ep,em), F=eaFanEp(ep,em), fn=eaTries(F,fg,eaFid(em)).length, fd=fn>=EA_G[fg].tries;
    const my=(ep.bets||{})[em], bo=ui.eaBetOpen===ep.id;
    fan=`<p class="ea-what">${ep.mids.length} 位藝人玩 3 個小遊戲比分數，最高分冠軍、最低分要接受懲罰。</p>`
      +`<div class="ea-sec">你可以做的事</div>`
      +`<button class="ea-ply" data-a="eaOpen" data-id="${ep.id}" data-v="${fg}" data-fan="1"><span class="t"><b>${fd?`你的${EA_G[fg].n}：${fmt(eaScore(F,fg,eaFid(em)))} 分`:`① 你也來玩：${EA_G[fg].n}`}</b><small>${fd?"看你贏過誰":(()=>{ const D=eaSoloG(ep).filter(x=>x!==fg&&eaTries(F,x,eaFid(em)).length>=EA_G[x].tries); return D.length?`${D.map(x=>`${EA_G[x].n} ${fmt(eaScore(F,x,eaFid(em)))} 分`).join("・")}・再玩下一台`:"跟藝人玩同一台・玩完 +10 積分"; })()}</small></span><span class="go2">${fd?"看":"玩"}</span></button>`
      +(on?(my?`<div class="ea-g2"><span class="t"><b>② 你猜 ${esc(vsName(my.mid))} 最後一名</b><small>押了 ${fmt(my.n)}・收工揭曉，猜中平分大家的押注</small></span></div>`
        :`<button class="ea-g2" data-a="eaBetOpen" data-id="${ep.id}"><span class="t"><b>② 猜誰最後一名</b><small>押積分，猜中平分大家的押注</small></span><span class="go3">${bo?"收起":"去猜"}</span></button>${bo?eaBet(ep,1):""}`):"")
      +(L?`<div class="ea-sec">最新</div><button class="ea-now" data-a="eaOpen" data-id="${ep.id}" data-v="${L.g}" data-m="${L.m.mid}" data-rp="1"><span class="ea-th">${eaAvS(L.m.mid,46)}<i>▶</i></span><span><b>${esc(L.cap)}</b><small>${EA_G[L.g].n} · ${eaAgo(L.m.ts)}</small></span></button>`:""); }
  return `<main class="page ea">${eaHero(ep,!!me||on,me)}${!on?eaResult(ep,me):""}${next}${fan}${tiles}${board}${vsDemoBar(ep)}<div style="height:40px"></div></main>`; }
function eaBet(ep,nest){ const em=myEmail(), my=(ep.bets||{})[em], B=Object.values(ep.bets||{}), d=ui.vsBet||{}, n=d.n||VS_BETS[0];
  const pc=m=>B.length?Math.round(B.filter(b=>b.mid===m).length/B.length*100):0;
  const N=ep.mids.length, col=N<=4?N:N<=6?3:4;   /* 12/25 她：7 個人擠成一排會切到 → 超過 4 人分兩排 */
  return `${nest?"":`<div class="ea-sec">誰會是最後一名？</div>`}<div class="ea-bet" style="grid-template-columns:repeat(${col},minmax(0,1fr))">${ep.mids.map(m=>`<button class="${(my?my.mid:d.mid)===m?"sel":""}" ${my?"disabled":`data-a="vsBetM" data-v="${m}"`}>${eaAvS(m,N>4?48:54)}<b>${esc(vsName(m))}</b><span class="bar"><i style="width:${pc(m)}%"></i></span><small>${pc(m)}%</small></button>`).join("")}</div>
    ${my?`<p class="ea-bnote">你押了 ${fmt(my.n)} 在 ${esc(vsName(my.mid))}</p>`:`<div class="ea-amt">${VS_BETS.map(x=>`<button class="${x===n?"on":""}" data-a="vsBetN" data-v="${x}">${fmt(x)}</button>`).join("")}</div><button class="ea-cta" data-a="eaBetGo" data-id="${ep.id}" ${d.mid?"":"disabled"}>${d.mid?`押 ${fmt(n)} 給 ${esc(vsName(d.mid))}`:"選一個人"}</button>`}`; }
/* 一關的畫面：整個畫面只有遊戲 */
function eaGS(ep,G,me){ const g=G.g, T=EA_G[g], on=ep.st==="on", em=myEmail(), fan=!!G.fan&&!T.turn;
  const E=fan?eaFanEp(ep,em):ep, fm=fan?eaFid(em):null;
  const played=m=>eaTries(ep,g,m).length>0, P1=ep.mids.filter(played);
  let who=fan?fm:!T.turn?(me&&on&&!G.who&&eaTries(ep,g,me).length<T.tries?me:(G.who||(me&&played(me)?me:P1[0])||me||ep.mids[0])):"";
  const left=!T.turn&&(fan||who===me)?T.tries-eaTries(E,g,who).length:0, canSolo=!T.turn&&left>0&&(fan||(on&&who===me));
  const t=T.turn?eaTurn(ep,g):null, st=T.turn?(g==="jenga"?eaJState(ep):eaTState(ep)):null, myTurn=on&&t&&t.mid===me;
  if(fan&&!left&&!ui.eaBusy) return eaFanRes(ep,g);
  if((canSolo||myTurn)&&!eaSeen(g)) return `<main class="page ea eag ea-intro"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b></b><span></span></header>
    <div class="ea-in"><div class="n">GAME 0${ep.ea.g.indexOf(g)+1}</div><h2>${T.n}</h2><div class="art">${EA_ART[g].map(([k,w,x,y])=>`<img src="co/vs/ea/${k}.webp?v=1225" style="width:${w}px;left:${x}px;top:${y}px" alt="">`).join("")}<span class="finger ${g}"></span></div>
    <div class="steps">${EA_INTRO[g].map(([a,b],i)=>`<div class="st"><i>${i+1}</i><span>${a}<small>${b}</small></span></div>`).join("")}</div></div>
    <button class="ea-cta ea-go2" data-a="eaIntroOk" data-v="${g}">開始玩</button></main>`;
  const waitC=T.turn&&on&&t&&t.mid!==me&&me&&ep.mids.includes(me)&&!st.out?(()=>{ const O=ep.ea.ord, ci=O.indexOf(t.mid), mi=O.indexOf(me), k=(mi-ci+O.length)%O.length, hrs=Math.max(1,Math.ceil((t.dl-Date.now())/36e5));
    return `<div class="ea-wait">${eaAvS(t.mid,74)}<b>${esc(vsName(t.mid))} 正在${g==="jenga"?"抽":"疊"}</b><small>${k===1?"她做完就輪到你":`再 ${k} 個人就輪到你`}<br>最晚 ${hrs} 小時後換下一個人<br>輪到你會通知你</small>
      <div class="ord">${O.map((m,i)=>`${i?`<span class="ln"></span>`:""}<span class="o${m===t.mid?" cur":""}${m===me?" me":""}">${eaAvS(m,36)}${m===me?"你":esc(vsName(m))}</span>`).join("")}</div></div>`; })():"";
  const pill=T.turn?(st.out?"結束":myTurn?"輪到你":t?`${esc(vsName(t.mid))} 的回合`:"結束"):canSolo?`剩 ${left} 次`:`${fmt(eaScore(E,g,who))} 分`;
  const cap=T.turn?(st.out?`${vsName(st.out)} 出局！`:st.done?"全員過關！":""):"";
  const hint=g==="jenga"?(myTurn?(ui.eaSel?"白線到中間時按下去":"選一根"):""):g==="tower"?(myTurn?"點機台放手":""):canSolo?(g==="claw"?"按住爪子左右拖，放手就夾":g==="plinko"?"左右拖，放手珠子就掉下去":"左右拖對準獎品，放手丟硬幣，把獎品推過粉紅線"):"";
  /* 12/26 她：上面那排名字醜、玩完看不懂 → 拿掉名字列；上面放「你的成績」，機台上面寫「正在看誰」，下面排名可以點 */
  const view=!T.turn&&!fan&&!canSolo, rkS=ep.mids.slice().sort((a,b)=>(played(b)-played(a))||eaScore(ep,g,b)-eaScore(ep,g,a)), rnk=m=>P1.filter(x=>eaScore(ep,g,x)>eaScore(ep,g,m)).length+1;
  const meDone=view&&me&&eaTries(ep,g,me).length>=T.tries;
  const chips=(meDone?`<div class="eag-me">${eaAvS(me,44)}<span><small>你的成績</small><b>${fmt(eaScore(ep,g,me))} 分</b><small>第 ${rnk(me)} 名・${P1.length} 人玩過</small></span></div>`:"")
    +(view&&P1.length?`<p class="eag-now">正在看：<b>${who===me?"你":esc(vsName(who))} 的重播</b>・${played(who)?`${fmt(eaScore(ep,g,who))} 分`:"還沒玩"}</p>`:"");
  if(view&&!P1.length) return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${T.n}</b><span class="ea-pl">還沒人玩</span></header>
    <div class="eag-empty">${eaIc(g)}<b>還沒有人玩這一關</b><small>藝人玩了之後，這裡就能看他們的重播和分數</small></div></main>`;
  const sc=T.turn?`<div class="eag-sc">${ep.ea.ord.map(m=>`<div class="${st.out===m?"out":t&&t.mid===m?"cur":""}">${eaAvS(m,34)}<small>${esc(vsName(m))}</small></div>`).join("")}</div>`
    :view?`<div class="ea-sec eag-rk">排名・點一個人看他的重播</div><div class="eag-sc2">${rkS.map(m=>`<button class="${m===who?"cur":""}${played(m)?"":" np"}" ${played(m)?`data-a="eaWho" data-v="${m}"`:""}>${eaAvS(m,32)}<b>${played(m)?fmt(eaScore(ep,g,m)):"-"}</b><small>${played(m)?`${rnk(m)} `:""}${m===me?"你":esc(vsName(m))}${played(m)?"":" 還沒玩"}</small></button>`).join("")}</div>`
    :`<div class="eag-sc">${(fan?[fm]:[]).concat(ep.mids).map(m=>`<div class="${m===who?"cur":""}">${m===fm?`<span class="ea-av ea-you" style="--s:34px">我</span>`:eaAvS(m,34)}<b>${m!==fm&&!played(m)?"-":fmt(eaScore(m===fm?E:ep,g,m))}</b><small>${m===fm?"你":esc(vsName(m))}</small></div>`).join("")}</div>`;
  return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${T.n}</b><span class="ea-pl">${pill}</span></header>${chips}${waitC}
    <div class="eag-mach"><canvas id="eaCv" class="ea-cv" data-id="${ep.id}" data-g="${g}" data-m="${who||""}" data-fan="${fan?1:""}" data-play="${canSolo||myTurn?1:""}"></canvas></div>
    <div class="ea-big">${esc(cap)}</div>${hint?`<p class="eag-hint">${hint}</p>`:""}
    ${g==="jenga"&&myTurn?`<div class="ea-meter" id="eaMeter"><i></i></div><button class="ea-cta" data-a="eaJ" data-id="${ep.id}" ${ui.eaSel?"":"disabled"}>抽</button>`:""}
    ${waitC?"":sc}${!canSolo&&!myTurn?`<button class="eag-rp" data-a="eaReplay">▶ 重播</button>`:""}${waitC?`<p class="ea-also">先去玩別的關也可以</p>`:""}</main>`; }
function eaFanRes(ep,g){ const em=myEmail(), F=eaFanEp(ep,em), fm=eaFid(em), my=eaScore(F,g,fm), A=ep.mids.filter(m=>eaTries(ep,g,m).length).map(m=>[m,eaScore(ep,g,m)]), NP=ep.mids.filter(m=>!eaTries(ep,g,m).length), L=A.concat([[fm,my]]).sort((a,b)=>b[1]-a[1]), beat=A.filter(x=>x[1]<my).map(x=>vsName(x[0])), FR=eaFanRank(ep,g), r=FR.findIndex(x=>x[0]===em)+1;
  return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${EA_G[g].n}</b><span></span></header>
    <div class="ea-res1"><small>你的分數</small><div class="big">${fmt(my)}</div><span class="win${beat.length?"":" no"}">${!A.length?"藝人還沒玩這一關，晚點回來看你贏過誰":beat.length===A.length?`玩過的 ${A.length} 位藝人全部贏過了！`:beat.length?`贏過 ${esc(beat.join("、"))} 了！`:"差一點點"}</span></div>
    <div class="ea-lb">${L.map(([m,v],i)=>`<div class="${m===fm?"you":""}"><span class="r">${i+1}</span>${m===fm?`<span class="ea-av ea-you" style="--s:40px">我</span>`:eaAvS(m,40)}<span class="nm">${m===fm?"你":esc(vsName(m))}</span><span class="p">${fmt(v)}</span></div>`).join("")}${NP.map(m=>`<div class="np"><span class="r">-</span>${eaAvS(m,40)}<span class="nm">${esc(vsName(m))}</span><span class="p" style="font-size:12px;opacity:.5">還沒玩</span></div>`).join("")}</div>
    ${r?`<p class="ea-fr">粉絲之中第 ${r} 名・共 ${FR.length} 人玩過</p>`:""}
    <div class="ea-btm"><button data-a="eaFanRp" data-id="${ep.id}">再看一次</button><button class="on" data-a="eaClose">回節目</button></div></main>`; }
function eaResult(ep,me){ const r=ep.res||{}, k=eaPunK(ep), last=(r.pun||{}).mid, em=myEmail(), my=(ep.ea.pv||{})[em], canVote=!me&&r.at&&Date.now()-r.at<864e5;
  return `<div class="ea-res"><div class="ea-pod">${(r.rank||[]).map((m,i)=>`<div class="${i===0?"w":m===last?"l":""}">${eaAvS(m,i===0?66:48)}<b>${esc(vsName(m))}</b><small>${i===0?"冠軍":m===last?"最後一名":`第 ${i+1} 名`}</small></div>`).join("")}</div>
    ${last?`<div class="ea-pv"><b>${esc(vsName(last))} 的懲罰</b>${canVote?`<div class="ea-fx">${Object.entries(EA_FX).map(([x,n])=>`<button class="${my===x?"on":""}" data-a="eaPv" data-id="${ep.id}" data-v="${x}">${n}<small>${Object.values(ep.ea.pv||{}).filter(v=>v===x).length}</small></button>`).join("")}</div>`:`<small>${EA_FX[k]}</small>`}</div>`:""}</div>`; }
/* ---------- 畫布 ---------- */
const EA_COL=["#FFB3CF","#B9A7F2","#9FD8FF","#FFE07A","#A8E6C1","#FFC39E"];
/* 12/25 遊戲畫面換成她生的插畫（co/vs/ea），圖還沒載好時先畫簡單的形狀 */
const EAI={}, eaI=k=>{ let im=EAI[k]; if(!im){ im=new Image(); im.src=`co/vs/ea/${k}.webp?v=1225`; EAI[k]=im; } return im.complete&&im.naturalWidth?im:null; };
["claw","p_bun","p_cat","p_chick","p_bear","p_seal","p_ham","coin","g_box","g_cap","g_card","g_key","t_cat","t_bun","t_pen","t_bear","t_sheep","t_fox","jenga","ball","peg","machine","j_long","j_end","j_base"].forEach(eaI);
const EA_PL6=["p_bun","p_cat","p_chick","p_bear","p_seal","p_ham"], EA_PZ=["g_box","g_cap","g_card","g_key"];
/* 畫一張圖：底部置中、等比縮放塞進 w×h */
function eaSp(c,k,x,yb,w,h,o={}){ const im=eaI(k); if(!im) return false; const r=Math.min(w/im.naturalWidth,h/im.naturalHeight), dw=im.naturalWidth*r, dh=im.naturalHeight*r; c.save(); c.translate(x,yb-dh/2); if(o.rot) c.rotate(o.rot); if(o.sx) c.scale(o.sx,1); if(o.a!=null) c.globalAlpha=o.a; c.drawImage(im,-dw/2,-dh/2,dw,dh); c.restore(); return true; }
function eaDraw(cv,ep,g,an){ const c=cv.getContext("2d"), W=cv.clientWidth, H=cv.clientHeight, d=Math.min(2,devicePixelRatio||1); if(cv.width!==Math.round(W*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); } c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H);
  const t=performance.now()/1000, rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  const floor=(y)=>{ const gr=c.createLinearGradient(0,y,0,H); gr.addColorStop(0,"rgba(201,184,232,.28)"); gr.addColorStop(1,"rgba(201,184,232,0)"); c.fillStyle=gr; c.fillRect(0,y,W,H-y); c.fillStyle="rgba(255,255,255,.18)"; c.fillRect(0,y,W,1.5); };
  if(g==="jenga"){ const st=an&&an.st||eaJState(ep), bw=Math.min(W/4.1,(H-70)/(EA_JL*.31)), bh=bw*.31, x0=W/2-bw*1.5, y0=H-34; floor(y0);
    c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(W/2,y0+6,bw*2.2,8,0,0,7); c.fill(); const jb=eaI("j_base"); if(jb) c.drawImage(jb,W/2-bw*2.3,y0-2,bw*4.6,bw*4.6*jb.naturalHeight/jb.naturalWidth);
    c.save(); c.translate(W/2,y0); c.rotate((st.out&&!an?.14:0)+(an&&an.shake&&an.k<.6?Math.sin(t*40)*.012:0)); c.translate(-W/2,-y0);
    const im=eaI("jenga");
    for(let l=0;l<EA_JL;l++) for(let p=0;p<3;p++){ if(!st.B[l][p]) continue; const x=x0+p*bw, y=y0-(l+1)*bh, sel=ui.eaSel&&ui.eaSel[0]===l&&ui.eaSel[1]===p, slide=an&&an.b&&an.b[0]===l&&an.b[1]===p?an.k*bw*2.6:0;
      const jl=eaI("j_long"), je=eaI("j_end");
      if(jl&&je){ if(l%2===0) c.drawImage(jl,x+slide+.5,y+.5,bw-1,bh-1); else { const ew=bh*.98; c.drawImage(jl,x+slide+.5,y+.5,bw-1,bh-1); c.globalAlpha=.18; c.fillStyle="#5a3510"; c.fillRect(x+slide+.5,y+bh-2,bw-1,1.5); c.globalAlpha=1; } }
      else { rr(x+1+slide,y+1,bw-2,bh-2,3); c.fillStyle=l%2?"#E9C79A":"#DDB47F"; c.fill(); }
      if(sel){ rr(x+1,y+1,bw-2,bh-2,4); c.strokeStyle="#FFE14D"; c.lineWidth=3; c.stroke(); c.fillStyle="rgba(255,225,77,.25)"; c.fill(); c.lineWidth=1; } }
    c.restore(); cv._hit=(px,py)=>{ const l=Math.floor((y0-py)/bh), p=Math.floor((px-x0)/bw); return l>=0&&l<EA_JL-2&&p>=0&&p<3&&st.B[l][p]?[l,p]:null; }; }
  else if(g==="tower"){ const st=eaTState(ep), u=Math.min(W/3,120), base=H-28; let tot=0; st.P.forEach(q=>{ if(!q.fall||an) tot+=q.h*u; }); const cam=Math.max(0,tot-(H-200)); floor(base+cam>H?H:base);
    c.save(); c.translate(0,cam); let y=base;
    const drawP=(q,x,yb,fall)=>{ const w=q.w*u, h=q.h*u; if(q.s==="base"){ const gr=c.createLinearGradient(0,yb-h,0,yb); gr.addColorStop(0,"#E4D9F7"); gr.addColorStop(1,"#B9A6E0"); c.fillStyle=gr; rr(x-w/2,yb-h,w,h,10); c.fill(); return; }
      if(!(q.img&&eaSp(c,q.img,x,yb,w*1.08,h*1.08,{rot:fall?.7:0}))){ c.fillStyle=EA_COL[Math.abs(strHash(String(q.x)+q.s))%EA_COL.length]; rr(x-w/2,yb-h,w,h,Math.min(h/2,10)); c.fill(); } };
    st.P.forEach(q=>{ if(q.fall&&!an) return; drawP(q,W/2+q.x*u,y,false); y-=q.h*u; });
    if(an&&an.drop){ const q=an.drop, k=Math.min(1,an.k*1.4), y1=60-cam; drawP(q,W/2+q.x*u,y1+(y-y1)*k+(an.fall&&k>=1?40:0),an.fall&&k>=1); }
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
function eaAnim(cv,ep,g,list,done){ let i=0; const run=()=>{ if(i>=list.length){ cv._an=null; done&&done(); return; } const a=list[i++], dur=a.dur||1400, t0=performance.now();
    const step=()=>{ if(!cv.isConnected) return; const k=Math.min(1,(performance.now()-t0)/dur); cv._an={...a,k}; if(a.cap){ const b=cv.parentNode.querySelector(".ea-big"); if(b&&k<.05) b.textContent=a.cap; } if(k<1) requestAnimationFrame(step); else setTimeout(run,a.fall||a.r==="got"?700:250); }; step(); }; run(); }
function eaList(ep,g,m){ const L=[];
  if(g==="jenga"){ const st=eaJState(ep); st.steps.forEach((s,i)=>L.push({b:s.m.b,cap:`${vsName(s.m.mid)}${s.fall?" 倒了！":" 過關"}`,fall:s.fall,shake:1})); }
  else if(g==="tower"){ const M=eaMv(ep,"tower"); M.forEach((x,i)=>{ const pc={...eaPiece(ep,i),x:x.x}, st=eaTState({...ep,ea:{...ep.ea,mv:{...ep.ea.mv,tower:M.slice(0,i+1)}}}); L.push({drop:pc,fall:!!st.out,cap:`${vsName(x.mid)}${st.out?" 掉了！":" 過關"}`,dur:900}); }); }
  else eaTries(ep,g,m).forEach((x,k)=>{ if(g==="claw") L.push({x:x.x,p:x.p,r:x.r,cap:x.r==="got"?"夾到了！":x.r==="drop"?"啊，掉了":"沒中",dur:2200});
    if(g==="plinko"){ const r=eaPlinkoPath(ep,m,k,x.x); L.push({path:r.path,cap:`+${EA_PL[r.slot]}`,dur:1800}); }
    if(g==="coin"){ const s=eaCoinState(ep,m).steps[k], pre=eaCoinState(ep,m,k).P.map(q=>q.e), post=eaCoinState(ep,m,k+1).P.map(q=>q.e); L.push({x:x.x,fell:s.fell,pre,post,cap:s.fell.length?`推下去了！+${s.fell.length*150}`:"沒推下去",dur:1700}); } }); return L; }
const eaCvEp=cv=>{ const e=vsGet(cv.dataset.id); return e&&cv.dataset.fan?eaFanEp(e,myEmail()):e; };
function eaMount(){ const cv=document.getElementById("eaCv"); if(!cv||cv._on) return; cv._on=1; const g=cv.dataset.g, ep0=eaCvEp(cv); if(!ep0) return;
  const loop=()=>{ if(!cv.isConnected) return; eaDraw(cv,eaCvEp(cv)||ep0,g,cv._an); const mt=document.querySelector("#eaMeter i"); if(mt){ const p=(Math.sin(performance.now()/260)+1)/2; mt.style.left=(p*100)+"%"; cv._q=1-Math.abs(p-.5)*2; } requestAnimationFrame(loop); }; loop();
  const fx=x=>{ const r=cv.getBoundingClientRect(), w=cv._win; return Math.max(.03,Math.min(.97,w?(x-r.left-w[0])/w[1]:(x-r.left-20)/(r.width-40))); }, set=v=>{ if(g==="claw") ui.eaCx=v; else ui.eaX=v; };
  cv.addEventListener("pointerdown",ev=>{ if(!cv.dataset.play||cv._an) return; ev.preventDefault();
    if(g==="tower"){ eaGo(cv,g); return; }
    if(g==="jenga"){ const r=cv.getBoundingClientRect(), h=cv._hit&&cv._hit(ev.clientX-r.left,ev.clientY-r.top); if(h){ ui.eaSel=h; const b=document.querySelector('[data-a="eaJ"]'); if(b) b.disabled=false; const tp=document.querySelector(".eag-hint"); if(tp) tp.textContent="白線到中間時按下去"; } return; }
    cv._drag=1; set(fx(ev.clientX)); try{ cv.setPointerCapture(ev.pointerId); }catch(e){} });
  cv.addEventListener("pointermove",ev=>{ if(cv._drag) set(fx(ev.clientX)); });
  const up=()=>{ if(!cv._drag) return; cv._drag=0; eaGo(cv,g); }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",()=>{ cv._drag=0; });
  const done=()=>{ ui.eaBusy=0; render(); };
  const pl=ui.eaPlay; if(pl&&pl.id===cv.dataset.id&&pl.g===g){ ui.eaPlay=null; const L=eaList(ep0,g,cv.dataset.m); eaAnim(cv,ep0,g,pl.all?L:L.slice(-1),done); }
  else if(ui.eaG&&ui.eaG.rp){ ui.eaG.rp=0; const L=eaList(ep0,g,cv.dataset.m); if(L.length) eaAnim(cv,ep0,g,L.slice(-1)); } }
setInterval(eaMount,250);
window.addEventListener("hashchange",()=>{ ui.eaG=null; ui.eaBusy=0; });
/* 12/25 輪到誰就推播給她（用現成的 send-push：aud "us:帳號" + ptitle/path，伺服器不用改） */
function vsPushMid(ep,mid,text){ try{ if(!ep||String(ep.id).startsWith("demo_")||!mid) return; const sv=/^sv:/.test(mid)&&!vsSvMem(mid), k=/^sv:/.test(mid)?mid.slice(3):Object.keys(ACCOUNTS).find(e=>(ACCOUNTS[e]||{}).member===mid); if(!k||k===myEmail()) return;
  feedPush({kind:"system",text,ptitle:VSHOW[ep.show].name,path:(sv?"#/fan/core?p=show&id=":"#/artist?tab=foc&p=show&id=")+ep.id},"us:"+String(k).toLowerCase()); }catch(e){} }
function eaPush(id,g,mv){ const ep=vsGet(id), s=session()||{}, m=(ep&&vsMe(ep))||(String(id).startsWith("demo_")&&ep&&ep.mids[0]); if(!ep||ep.st!=="on"||!m||!ep.mids.includes(m)) return;
  if(EA_G[g].turn){ const tt=eaTurn(ep,g); if(!tt||tt.mid!==m) return; } else if(eaTries(ep,g,m).length>=EA_G[g].tries) return;
  if(g==="claw"){ const k=eaTries(ep,g,m).length; Object.assign(mv,eaClawRes(ep,m,k,mv.x)); }
  ui.eaPlay={id,g}; ui.eaBusy=1; setTimeout(()=>{ ui.eaBusy=0; },6000); const ts=Date.now();
  eaSave(id,x=>{ if(x.st!=="on"||(x.ea.mv[g]||[]).some(q=>q.ts===ts&&q.mid===m)) return false; if(EA_G[g].turn){ const tt=eaTurn(x,g); if(!tt||tt.mid!==m) return false; } else if(eaTries(x,g,m).length>=EA_G[g].tries) return false; (x.ea.mv[g]=x.ea.mv[g]||[]).push({...mv,mid:m,ts}); });
  if(EA_G[g].turn) setTimeout(()=>{ const e=vsGet(id); if(!e) return; const nt=eaTurn(e,g); if(nt&&nt.mid!==m) vsPushMid(e,nt.mid,`輪到你了：${EA_G[g].n}（${vsName(m)} ${g==="jenga"?"抽完了":"疊好了"}）`); },80);
  setTimeout(()=>render(),30); }
function eaGo(cv,g){ const id=cv.dataset.id, x=Math.round((g==="claw"?(ui.eaCx==null?.5:ui.eaCx):(ui.eaX||.5))*1000)/1000;
  if(cv.dataset.fan){ const ep=vsGet(id), em=myEmail(); if(!ep||!em) return; const F=eaFanEp(ep,em), fm=eaFid(em), k=eaTries(F,g,fm).length; if(k>=EA_G[g].tries) return;
    const mv={x,mid:fm,ts:Date.now()}; if(g==="claw") Object.assign(mv,eaClawRes(F,fm,k,x)); ui.eaPlay={id,g}; ui.eaBusy=1; setTimeout(()=>{ ui.eaBusy=0; },6000); eaFanSave(id,g,mv);
    if(k+1>=EA_G[g].tries&&!String(id).startsWith("demo_")&&typeof fanEarn==="function") setTimeout(()=>fanEarn("vsplay",10,{once:"vsp_"+id,why:"綜藝・你也來玩"}),2600);   /* 12/25 玩完一關 +10，一集一次 */
    setTimeout(()=>render(),30); return; }
  eaPush(id,g,g==="tower"?{x:Math.round((cv._sx||0)*1000)/1000}:{x}); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='ea']"); if(!t) return; const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id); e.stopImmediatePropagation();
  if(a==="eaOpen"){ ui.eaG={id,g:t.dataset.v,who:t.dataset.m||"",fan:t.dataset.fan?1:0,rp:t.dataset.rp?1:0}; ui.eaSel=null; render(); try{ window.scrollTo(0,0); }catch(x){} return; }
  if(a==="eaIntroOk"){ try{ const o=JSON.parse(localStorage.getItem("hc_ea_intro")||"{}"); o[t.dataset.v]=1; localStorage.setItem("hc_ea_intro",JSON.stringify(o)); }catch(x){} render(); return; }
  if(a==="eaClose"){ ui.eaG=null; ui.eaBusy=0; render(); return; }
  if(a==="eaBetOpen"){ ui.eaBetOpen=ui.eaBetOpen===t.dataset.id?null:t.dataset.id; render(); return; }
  if(a==="eaWho"){ if(ui.eaG) ui.eaG={...ui.eaG,who:t.dataset.v}; render(); return; }
  if(a==="eaInfo"){ ask("每集 3 個小遊戲。\n疊疊樂、疊疊塔大家輪流，弄倒的人 0 分，其他人 2 分。\n夾娃娃機、彈珠台、推硬幣機自己玩，分數贏過幾個人就得幾分。\n3 關加起來最高分是冠軍，最低分接受懲罰。\n\n分數收工時一起算，不是每天算。\n輪到的人太久沒動，系統會幫他隨便做一步。\n收工時疊疊樂還沒倒，大家各 1 分。\n自己玩的關沒玩＝0 分。",()=>{},{ok:"知道了",title:"地球娛樂室"}); return; }
  if(a==="eaReplay"){ const cv=document.getElementById("eaCv"); if(!cv||cv._an) return; const e2=eaCvEp(cv); eaAnim(cv,e2,cv.dataset.g,eaList(e2,cv.dataset.g,cv.dataset.m)); return; }
  if(a==="eaFanRp"&&ui.eaG){ ui.eaBusy=1; ui.eaPlay={id,g:ui.eaG.g,all:1}; render(); return; }
  if(a==="eaBetGo"){ const d=ui.vsBet||{}; if(d.mid) vsBet(id,d.mid,d.n||VS_BETS[0]); ui.vsBet=null; render(); return; }
  if(a==="eaPv"&&ep){ const em=myEmail(); if(vsIsCast(ep)) return; eaSave(id,x=>{ x.ea.pv=x.ea.pv||{}; x.ea.pv[em]=t.dataset.v; }); setTimeout(()=>render(),30); return; }
  if(a==="eaJ"){ if(!ui.eaSel) return; const cv=document.getElementById("eaCv"), q=cv&&cv._q!=null?cv._q:.5, b=ui.eaSel; ui.eaSel=null; eaPush(id,"jenga",{b,q:Math.round(q*100)/100}); return; }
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
