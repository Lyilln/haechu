/* HAECHU｜綜藝、星探、代言、生日咖啡廳、運動會 */
/* =========================================================
   綜藝（真實節目原名）：只有出道藝人能上節目，粉絲看、押積分猜誰贏、留言
   ・놀라운 토요일 驚人的星期六：받아쓰기（聽一段歌，寫下歌詞，越接近分數越高）
   ・아는 형님 認識的哥哥：나를 맞혀봐（每人出一題關於自己的題目，其他人來猜）
   ・Running Man 런닝맨：撕名牌（每回合同時選「要撕誰」和「防誰」，被防到的人反被撕）
   管理員在 FOC → 綜藝 開一集（選節目、來賓、截止時間）
   ========================================================= */
const VS_KEY="daisuki_varshow";
const VSHOW={
  nolto:{name:"驚人的星期六",ko:"놀라운 토요일",seg:"마피아",tip:"抓臥底",g:3,old:1},   /* 12/26 不再開新的，換成狼人殺（22v） */
  shout:{name:"沈默中的吶喊",ko:"고요 속의 외침",seg:"출장 십오야",tip:"戴耳機傳話",g:1},
  radio:{name:"偶像電台",ko:"아이돌 라디오",seg:"사연",tip:"粉絲來信・DJ 回覆",g:1,old:1},
  knowing:{name:"認識的哥哥",ko:"아는 형님",seg:"나를 맞혀봐",tip:"猜猜我是誰",g:1,old:1},
  rm:{name:"Running Man",ko:"런닝맨",seg:"이름표 떼기",tip:"撕名牌",g:5},
  onetwo:{name:"兩天一夜",ko:"1박 2일",seg:"복불복",tip:"晚餐・寢室・起床任務",g:2,retro:1,old:1},
  earth:{name:"地球娛樂室",ko:"지구오락실",seg:"미니게임",tip:"疊疊樂・夾娃娃・彈珠台",g:2}};   /* 12/25 取代兩天一夜 */
const VS_PUN=["在 SNS 發一張自己的醜照","直播時唱一首童謠","發一則限時動態跳 10 秒可愛舞","用三種語言跟粉絲說「我愛你」","錄一段模仿團員的語音","今天在 TIE 用撒嬌語氣傳三則訊息","把 SNS 大頭貼換成粉絲指定的照片一天","寫一封手寫信給粉絲並拍照上傳"];
const VS_BETS=[100,300,500,1000], VS_CUT=.05;   // 押注池抽 5% 給管理員們
const vsAll=()=>(S.get(VS_KEY,[])||[]).filter(e=>e&&e.id&&VSHOW[e.show]).concat(vsDemo());
/* HUSSEY 的示範：只放在這支手機的記憶體，不會上雲端、粉絲看不到 */
/* 12/2 綜藝示範：HUSSEY 藝人端（參加的畫面）＋ test 帳號粉絲端（看節目的畫面）都看得到；示範只在這支手機、不上雲端 */
const vsHusMid=()=>{ const K0=Object.keys(MEMBERS), up=x=>String(x||"").toUpperCase(); return K0.find(k=>up(MEMBERS[k].name)==="HUSSEY")||((ACCOUNTS.husay||{}).member&&MEMBERS[ACCOUNTS.husay.member]?ACCOUNTS.husay.member:"")||K0.find(k=>{ const g=groupOf(MEMBERS[k].group); return g&&up(g.name)==="HUSSEY"; })||K0.find(k=>!MEMBERS[k].official&&groupOf(MEMBERS[k].group))||""; };
const vsDemoOn=()=>{ try{ if(demoOn()) return true; const s=session()||{}; return String(s.email||"").toLowerCase()==="test"&&route().role==="fan"&&!!vsHusMid(); }catch(e){ return false; } };
function vsDemo(){ if(!vsDemoOn()) return []; if(ui.vsDemo) return ui.vsDemo; const me=demoOn()?demoMid():vsHusMid(), o=Object.keys(MEMBERS).filter(m=>m!==me&&!MEMBERS[m].official&&groupOf(MEMBERS[m].group)).slice(0,2), mids=[me,...o], now=Date.now(), end=now+3*864e5;
  ui.vsDemo=[{id:"demo_nolto",show:"nolto",title:"示範",mids,ts:now,end,st:"on",maf:mafNew("demo_nolto",mids),a:{},bets:{},cm:[]},
    {id:"demo_shout",show:"shout",title:"示範",mids,ts:now-1,end,st:"on",a:{},bets:{},cm:[],rd:{...shNew("demo_shout",mids),ord:mids.slice()}},
    {id:"demo_rm",show:"rm",title:"示範",mids,ts:now-2,end,st:"on",a:{},bets:{},cm:[],rm2:rm2New("demo_rm",mids)},
    {id:"demo_earth",show:"earth",title:"示範",mids,ts:now-3,end,st:"on",a:{},bets:{},cm:[],ea:eaNew("demo_earth",mids)}]; return ui.vsDemo; }
const vsGet=id=>ui.eaPr&&ui.eaPr.ep&&ui.eaPr.ep.id===id?ui.eaPr.ep:vsAll().find(e=>e.id===id);
function vsPut(ep){ if(String(ep.id).startsWith("demo_")){ const D=vsDemo(), i=D.findIndex(x=>x.id===ep.id); if(i>=0) D[i]=ep; return; } const L=S.get(VS_KEY,[])||[], i=L.findIndex(x=>x.id===ep.id); if(i>=0) L[i]=ep; else L.unshift(ep); S.set(VS_KEY,L.slice(0,200)); }
const vsTitle=id=>{ const e=vsGet(id); return e?VSHOW[e.show].name:"綜藝"; };
/* 12/25 她：選秀出道組還沒出道（出道準備中）也能上綜藝。來賓 id 用 "sv:"＋帳號 email；
   名字、照片開錄那時先存一份在這集（ep.svn），之後出道、帳號綁成藝人就自動顯示藝人的名字和照片 */
const vsSvId=e=>"sv:"+String(e||"").toLowerCase();
const vsSvMem=mid=>{ if(!/^sv:/.test(String(mid||""))) return ""; const a=ACCOUNTS[mid.slice(3)]||{}; return a.member&&MEMBERS[a.member]?a.member:""; };
const vsSvInfo=mid=>{ const L=S.get(VS_KEY,[])||[]; for(let i=L.length-1;i>=0;i--){ const e=L[i]; if(e&&e.svn&&e.svn[mid]) return e.svn[mid]; } return null; };
function vsSvPrep(){ try{ const s=typeof svReal==="function"&&svReal(); if(!s||s.demo||s.ph!=="prep") return []; return (s.debut||[]).map(id=>{ const x=svMemOf(id,i=>svById(i)||{}); return x&&x.email?{mid:vsSvId(x.email),n:x.name||"",p:x.photo||""}:null; }).filter(Boolean); }catch(e){ return []; } }
function vsMe(ep){ const s=session()||{}, a=ACCOUNTS[s.email]||{}, C=[s.member,a.member,s.home,s.email&&vsSvId(s.email)].filter(Boolean); if(ep&&ep.mids){ const f=C.find(m=>ep.mids.includes(m)); if(f) return f; } return s.member; }
const vsName=mid=>{ if(mid==="pr:me") return "你"; if(MEMBERS[mid]) return MEMBERS[mid].name; const r=vsSvMem(mid); if(r) return MEMBERS[r].name; const i=/^sv:/.test(String(mid||""))&&vsSvInfo(mid); return i?i.n:""; };
const vsAv0=(mid,sz=40)=>{ const m=MEMBERS[mid]; if(!m) return ""; const u=mPhoto(mid); return `<span class="vs-av" style="--s:${sz}px;background:${grad(m.g||0)}">${u?`<span class="av-img av-bgi" style="background-image:url('${u}')"></span>`:esc((m.name||"?")[0])}</span>`; };
const vsAv=(mid,sz=40)=>{ if(MEMBERS[mid]) return vsAv0(mid,sz); const r=vsSvMem(mid); if(r) return vsAv0(r,sz); const i=/^sv:/.test(String(mid||""))&&vsSvInfo(mid); if(!i) return ""; return `<span class="vs-av" style="--s:${sz}px;background:${grad(4)}">${i.p?`<span class="av-img av-bgi" style="background-image:url('${esc(i.p)}')"></span>`:esc((i.n||"?")[0])}</span>`; };
const vsNorm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]/gu,"");
function vsSim(a,b){ a=vsNorm(a); b=vsNorm(b); if(!a||!b) return 0; if(a===b) return 1; const n=a.length, m=b.length; let prev=new Array(m+1).fill(0);
  for(let i=1;i<=n;i++){ const cur=new Array(m+1).fill(0); for(let j=1;j<=m;j++) cur[j]=a[i-1]===b[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]); prev=cur; } return 2*prev[m]/(n+m); }
const vsOk=(g,ans)=>{ const a=vsNorm(g), b=vsNorm(ans); return !!a&&!!b&&(a===b||(b.length>=2&&a.includes(b))||vsSim(a,b)>=.8); };

/* ===== 進度、結果 ===== */
const vsMidIn=(ep,mid)=>!ep||!mid||ep.mids.includes(mid)?mid:(ep.mids.find(m=>vsSvMem(m)===mid)||mid);   /* 12/25 錄到一半出道了：藝人帳號也認得之前的 sv: 來賓 */
function vsNeed(ep,mid){ mid=vsMidIn(ep,mid); if(ep.st!=="on"||!ep.mids.includes(mid)) return false; if(ep.ea) return eaNeed(ep,mid); if(ep.rm2) return rm2Need(ep,mid); if(ep.ob2) return ob2Need(ep,mid); if(ep.show==="onetwo") return obNeed(ep,mid); if(ep.maf) return mafNeed(ep,mid); if(ep.rd) return rdNeed(ep,mid); const a=(ep.a||{})[mid]||{};
  if(ep.show==="nolto") return !a.txt;
  if(ep.show==="knowing") return !a.q||ep.mids.some(o=>o!==mid&&((ep.a||{})[o]||{}).q&&!((a.g||{})[o]));
  if(ep.show==="rm") return (ep.rm.alive||[]).includes(mid)&&!((ep.rm.mv||{})[ep.rm.round]||{})[mid];
  return false; }
function vsScores(ep){ const S2={}, A=ep.a||{}; ep.mids.forEach(m=>S2[m]=0);
  if(ep.show==="nolto") ep.mids.forEach(m=>{ S2[m]=A[m]&&A[m].txt?Math.round(vsSim(A[m].txt,ep.nolto.lyric)*100):0; });
  if(ep.show==="knowing") ep.mids.forEach(o=>{ const q=A[o]; if(!q||!q.q) return; ep.mids.forEach(g=>{ if(g===o) return; const gs=((A[g]||{}).g||{})[o]; if(gs==null) return; const mk=(q.mark||{})[g]; if(mk!=null?mk:vsOk(gs,q.ans)) S2[g]++; }); });
  if(ep.show==="rm"&&ep.rm){ const out=ep.rm.out||[]; ep.mids.forEach(m=>{ const o=out.find(x=>x.mid===m); S2[m]=o?o.r:999; }); }
  return S2; }
function vsRank(ep){ const sc=vsScores(ep); return ep.mids.slice().sort((a,b)=>sc[b]-sc[a]); }
function vsFinish(ep){ if(ep.st!=="on") return ep; if(ep.ea) return eaFinish(ep); if(ep.maf) return mafFinish(ep); if(ep.rm2) return rm2Finish(ep); if(ep.rd) return rdFinish(ep); if(ep.ob2) return ob2Finish(ep); if(ep.show==="onetwo"){ obAdvance(ep,true); return obFinish(ep); } const sc=vsScores(ep), rk=vsRank(ep), top=sc[rk[0]];
  let win=rk.filter(m=>sc[m]===top); if(ep.show==="rm"&&ep.rm&&(ep.rm.alive||[]).length) win=ep.rm.alive.slice();
  if(ep.show!=="rm"&&!top) win=[];
  const last=rk[rk.length-1], pun=VS_PUN[strHash(ep.id+last)%VS_PUN.length];
  ep.st="done"; ep.res={rank:rk,win,sc,pun:{mid:last,t:pun},at:Date.now()}; return ep; }
/* 時間到、或大家都做完了 → 收工（誰的手機先看到誰收，結果每台算出來都一樣） */
function vsCheck(ep){ if(!ep||ep.st!=="on") return ep; let fin=Date.now()>=ep.end;
  if(ep.ea) fin=fin||eaOver(ep);
  if(ep.maf) fin=fin||(mafAllVoted(ep)&&!mafLcOpen(ep));
  if(ep.rd&&ep.rd.w!=null) fin=fin||shOver(ep); else if(ep.show==="nolto") fin=fin||ep.mids.every(m=>((ep.a||{})[m]||{}).txt);
  if(ep.show==="knowing") fin=fin||ep.mids.every(m=>!vsNeed(ep,m));
  if(ep.ob2){ if(!fin&&ob2Tick(ep)) vsPut(ep); fin=fin||ob2Over(ep); }
  else if(ep.show==="onetwo"){ if(!fin&&(obAdvance(ep,false)|obTimeUp(ep))) vsPut(ep); fin=fin||ep.ob.r>3; }
  if(ep.rm2) fin=fin||rm2Over(ep);
  if(ep.show==="rm"&&ep.rm){ if(!ep.rm.rt){ ep.rm.rt=ep.ts>1e12?ep.ts:Date.now(); } if(!String(ep.id).startsWith("demo_")&&(ep.rm.alive||[]).length>1&&Date.now()>=ep.rm.rt+RM_ROUND){ vsRmResolve(ep,true); vsPut(ep); }
    if(Date.now()>=ep.end&&(ep.rm.alive||[]).length>1){ /* 時間到還沒分出勝負：活著的一起贏 */ } else fin=fin||(ep.rm.alive||[]).length<=1||!!ep.rm.tie; }
  if(fin){ vsFinish(ep); vsPut(ep); } return ep; }
/* Running Man：大家都選好了就結算這一回合 */
function vsRmResolve(ep,force){ const r=ep.rm, mv=(r.mv||{})[r.round]||{}, alive=r.alive||[];
  if(!force&&!alive.every(m=>mv[m])) return false;
  const out=new Map(); alive.forEach(a=>{ const x=mv[a]; if(!x||!x.t||!alive.includes(x.t)||x.t===a) return; const b=x.t, gb=(mv[b]||{}).g;
    if(gb===a){ if(!out.has(a)) out.set(a,{by:b,c:1}); } else { if(!out.has(b)) out.set(b,{by:a}); } });
  /* 時間到還沒出手：第一次＝躲起來；連續兩回合沒出現＝名牌自動被撕 */
  r.miss=r.miss||{}; alive.forEach(m=>{ if(mv[m]){ r.miss[m]=0; return; } r.miss[m]=(r.miss[m]||0)+1; if(r.miss[m]>=2&&!out.has(m)) out.set(m,{by:null,gone:1}); });
  const log=[]; alive.forEach(m=>{ if(!mv[m]&&r.miss[m]===1) log.push(`${vsName(m)} 沒出現，這回合躲起來了`); });
  out.forEach((o,m)=>{ log.push(o.gone?`${vsName(m)} 連續兩回合沒出現，名牌自動被撕`:`${vsName(o.by)} 撕下了 ${vsName(m)} 的名牌${o.c?"（反撕）":""}`); (r.out=r.out||[]).push({mid:m,r:r.round,by:o.by}); });
  if(!out.size&&!log.length) log.push("這回合沒有人被撕");
  (r.log=r.log||[]).push({r:r.round,t:log}); r.alive=alive.filter(m=>!out.has(m));
  if(!r.alive.length){ r.alive=[...out.keys()].filter(m=>(r.out||[]).some(o=>o.mid===m&&o.r===r.round)); r.out=(r.out||[]).filter(o=>o.r!==r.round); r.log[r.log.length-1].t.push("最後的人同時被撕，一起獲勝"); r.tie=1; }
  r.round++; r.rt=Date.now(); return true; }
const RM_ROUND=12*36e5;   // 每回合 12 小時
const rmLeft=r=>Math.max(0,(r.rt||0)+RM_ROUND-Date.now());

/* ===== 押積分（粉絲） ===== */
function vsBet(id,mid,n){ const ep=vsGet(id); if(!ep||ep.st!=="on") return; if(vsIsCast(ep)){ toast("來賓不能押自己這集"); return; } if(ep.maf&&mafStage(ep)==="hint") return; const me=myEmail(); if(!me) return; if((ep.bets||{})[me]){ toast("這集你已經押過了"); return; }
  if(points()<n){ toast("積分不夠，先補充積分吧"); return; }
  ask(ep.maf?`押 ${fmt(n)} 積分猜 ${vsName(mid)} 是臥底？猜中的人平分全部的積分。`:`押 ${fmt(n)} 積分猜 ${vsName(mid)} 會贏？猜中的人平分全部的積分。`,()=>{ const e=vsGet(id); if(!e||e.st!=="on") return; S.set(K.points,points()-n); (e.bets=e.bets||{})[me]={mid,n,ts:Date.now(),name:ME.name}; vsPut(e); render(); toast("押好了，等結果吧！"); },{ok:"押下去",danger:false}); }
/* 結算：管理員的手機發積分（每筆有固定編號，不會重複發） */
function vsPayAll(){ try{ if(!isAdminAcct()) return; if(HB_ON&&HB.ver[VS_KEY]==null) return; const L=S.get(K.ptGrants,[])||[], have=ptIds(L); let add=0, dirty=false;
  vsAll().forEach(ep0=>{ if(String(ep0.id).startsWith("demo_")) return; const ep=vsCheck(ep0); if(ep.st!=="done"||ep.paid) return; const res=ep.res||{}, win=res.betWin||res.win||[], B=Object.entries(ep.bets||{}), pool=B.reduce((s,[,b])=>s+b.n,0), wp=B.filter(([,b])=>win.includes(b.mid)).reduce((s,[,b])=>s+b.n,0);
    B.forEach(([em,b])=>{ const id=`vs_${ep.id}_${em}`; if(have.has(id)) return; let n=0, why="";
      if(!wp){ n=Math.floor(b.n*(1-VS_CUT)); why=`${VSHOW[ep.show].name}・沒有人猜中，退回（扣 ${VS_CUT*100}%）`; } else if(win.includes(b.mid)){ n=Math.floor(b.n*pool*(1-VS_CUT)/wp); why=`${VSHOW[ep.show].name}・猜中了！`; } else return;
      L.push({id,to:em,n,why,by:"auto",ts:Date.now()}); have.add(id); add++; });
    /* 押注池抽 5%，管理員們平分當薪水 */
    { const cut=Math.floor(pool*VS_CUT), ads=Object.keys(ACCOUNTS).filter(e=>ACCOUNTS[e]&&ACCOUNTS[e].role==="admin"); if(cut>0&&ads.length){ const each=Math.floor(cut/ads.length); ads.forEach(e=>{ const id=`vsh_${ep.id}_${e}`; if(!have.has(id)&&each>0){ L.push({id,to:e,n:each,why:`${VSHOW[ep.show].name}・押注抽成（管理員薪水）`,by:"auto",ts:Date.now()}); have.add(id); add++; } }); } }
    ep.mids.forEach(m=>{ const em=/^sv:/.test(m)?m.slice(3):Object.keys(ACCOUNTS).find(e=>ACCOUNTS[e]&&ACCOUNTS[e].member===m); if(!em) return; const id=`vsa_${ep.id}_${m}`; if(have.has(id)) return; const w=(res.win||[]).includes(m);   /* 12/25 藝人出演費看 res.win（押注才看 betWin） */
      L.push({id,to:em,n:w?(ep.maf&&!res.caught?1600:600):100,why:`${VSHOW[ep.show].name}・${w?(ep.ob2?"睡室內（含出演費）":ep.rd?(ep.rd.w!=null?"傳話 MVP（含出演費）":"最暖回覆 MVP（含出演費）"):ep.maf?(res.caught?"抓到臥底（含出演費）":"臥底獨吞（含出演費）"):"冠軍（含出演費）"):"出演費"}`,by:"auto",ts:Date.now()}); have.add(id); add++; gnAuto(gnOfMid(m),`📺 ${artName(m,"feed")} 出演《${VSHOW[ep.show].name}》${w?"，拿下冠軍！":""}`,"","vs:"+id); });
    ep.paid=Date.now(); vsPut(ep); dirty=true; });
  if(add) S.set(K.ptGrants,ptGrKeep(L)); }catch(e){} }
setInterval(vsPayAll,60e3); setTimeout(vsPayAll,12e3);

/* ===== 畫面 ===== */
const vsLeft=ts=>{ const s=Math.max(0,ts-Date.now()), h=Math.floor(s/36e5); return h>=24?`剩 ${Math.floor(h/24)} 天`:h>=1?`剩 ${h} 小時`:`剩 ${Math.max(1,Math.ceil(s/6e4))} 分鐘`; };
const VS_IC={nolto:"🎤",shout:"🎧",radio:"📻",knowing:"❓",rm:"🏃",onetwo:"🍚"}, VS_CAP={nolto:"🕵 臥底就在我們之中？！",shout:"🎧 傳到最後還是同一個詞嗎？！",radio:"📻 今晚誰的回覆最暖？",knowing:"🤔 你真的認識我嗎？",rm:"🏃 名牌保住了嗎？！",onetwo:"🍚 今晚誰睡帳篷？"};
/* 12/2 綜藝：每個節目一張主視覺海報（co/vs/），首頁是一排海報；點海報進那個節目最新的一集 */
/* 12/3 錄影中的大卡（首頁和節目頁共用）；沒有押注的節目不放獎金池 */
/* 12/25 綜藝首頁改成電視台 App：上面一集一張大海報（左右滑），下面節目海報一排、重播一排；倒數、統計框、錄影中清單拿掉 */
function vsResTxt(e){ const r=e.res||{}; if(e.maf) return r.flip?"臥底翻盤":r.caught?"抓到臥底":"臥底贏"; if(e.rm2) return r.esc?"逃脫成功":"全被抓"; if(e.rd&&e.rd.w!=null) return r.ok?"傳話成功":"傳話失敗"; const w=r.win||[]; return w.length?`${w.slice(0,2).map(vsName).join("、")} 贏`:"已播出"; }
function vsListHtml(base,mid,eps){ const on=eps.filter(e=>e.st==="on"), done=eps.filter(e=>e.st!=="on").sort((a,b)=>((b.res||{}).at||b.ts)-((a.res||{}).at||a.ts));
  /* 12/25 藝人：上面只放自己有上的集數（錄影中）；粉絲：播出中（綜藝是剪好的集數，沒有直播） */
  const F=(mid?on.filter(e=>e.mids.includes(vsMidIn(e,mid))):on).slice().sort((a,b)=>(mid?(vsNeed(b,mid)-vsNeed(a,mid)):0)||b.ts-a.ts);
  const slide=e=>{ const S0=VSHOW[e.show], need=mid&&vsNeed(e,mid), cast=mid&&e.mids.includes(vsMidIn(e,mid));
    return `<div class="vsh-s" style="background-image:url(co/vs/${e.show}.webp?v=1228)"><div class="vsh-in"><span class="vsh-lv">${need?"輪到你":mid?"● 錄影中":"● 播出中"}</span><h1>${esc(S0.name)}</h1><p>${esc(e.title)}・${esc(S0.tip)}<br>${e.mids.map(vsName).map(esc).join("・")}</p>
      <button class="vsh-go" data-a="uniGo" data-v="${base}&id=${e.id}">▶ ${need?"輪到你・進入錄影":cast?"進入錄影":"收看"}</button></div></div>`; };
  const iv=mid?cbInvHtml(mid):"", FN=[...(iv?[iv]:[]),...F.map(slide)]; const hero=FN.length?`<div class="vsh-car" id="vshCar">${FN.join("")}</div>${FN.length>1?`<div class="vsh-dots">${FN.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`
    :`<div class="vsh-s one off" style="background-image:url(co/vs/offair.webp?v=1225)"><div class="vsh-in"><span class="vsh-lv off">休息中</span><h1>${mid?"還沒有節目邀請":"目前沒有播出中的節目"}</h1><p>${mid?"回歸期間熱度夠高，節目就會來找你":"新的一集播出時會在這裡"}</p></div></div>`;
  const badge=k=>{ if(mid){ const my=on.filter(e=>e.show===k&&e.mids.includes(vsMidIn(e,mid))); return my.some(e=>vsNeed(e,mid))?`<span class="lv">輪到你</span>`:my.length?`<span class="lv">錄影中</span>`:""; } return on.some(e=>e.show===k)?`<span class="lv">播出中</span>`:""; };
  const shows=Object.entries(VSHOW).filter(([k,v])=>!v.old||eps.some(e=>e.show===k)).sort((a,b)=>!!badge(b[0])-!!badge(a[0]));
  const posters=`<div class="vsh-row"><h3>節目</h3><div class="vsh-sc">${shows.map(([k,v])=>`<button class="vsh-p" style="background-image:url(co/vs/${k}.webp?v=1228)" data-a="uniGo" data-v="${base}&s=${k}">${badge(k)}<b>${esc(v.name)}</b></button>`).join("")}${kmsTile(base)}</div></div>`;
  const reps=done.length?`<div class="vsh-row"><h3>${mid?"已播出":"全部集數"}</h3><div class="vsh-sc">${done.slice(0,12).map(e=>`<button class="vsh-e" data-a="uniGo" data-v="${base}&id=${e.id}"><span class="th" style="background-image:url(co/vs/${e.show}.webp?v=1228)"><i>${esc(vsResTxt(e))}</i></span><b>${esc(VSHOW[e.show].name)}・${esc(e.title)}</b><small>${new Date((e.res||{}).at||e.ts).getMonth()+1}月${new Date((e.res||{}).at||e.ts).getDate()}日・${e.mids.map(vsName).map(esc).join("・")}</small></button>`).join("")}</div></div>`:"";
  const tb=true;
  return `<main class="page vs vsh${mid?" art":""}">${tb?`<div class="vsh-top"><button class="vsh-bk" data-a="back" aria-label="返回">${I.back}</button><b>VARIETY</b><span></span></div>`:""}${hero}${F[0]?cbTagM(mid?[vsMidIn(F[0],mid)]:F[0].mids,F[0].ts,!!mid):""}${posters}${reps}<div style="height:30px"></div></main>`; }
document.addEventListener("scroll",e=>{ const c=e.target; if(!c||c.id!=="vshCar") return; const i=Math.round(c.scrollLeft/c.clientWidth); document.querySelectorAll(".vsh-dots i").forEach((d,k)=>d.classList.toggle("on",k===i)); },true);
function vsHero(ep){ const S0=VSHOW[ep.show]; return `<section class="xv-hero p vs2-hero vsx-hero vsx-ep" style="--vsimg:url(co/vs/${ep.show}.webp?v=1228)"><span class="xv-tag">${ep.st==="on"?`● 錄影中・${vsLeft(ep.end)}`:"已播出"}</span><small>${esc(S0.name)}・${esc(S0.ko)}</small><h2>${esc(ep.title)}</h2><p>${esc(S0.seg)}・${esc(S0.tip)}</p>
  <span class="vs2-cap vsx-cap">${esc(String(VS_CAP[ep.show]||"").replace(/^\S+\s/,""))}</span><div class="vs-cast">${ep.mids.map(m=>`<span>${vsAv(m,46)}<small>${esc(vsName(m))}</small></span>`).join("")}</div></section>`; }
/* 押注結果：看已播出的集數時跳一次結算卡（每台手機每集一次） */
function vsBetPop(ep){ try{ const me=myEmail(), my=(ep.bets||{})[me]; if(ep.st==="on"||!my||!ep.res||ep.maf||ep.rd||ep.ob2) return; const k="hc_vs_seen", seen=JSON.parse(localStorage.getItem(k)||"{}"); if(seen[ep.id]) return; seen[ep.id]=1; localStorage.setItem(k,JSON.stringify(seen));
  const win=(ep.res.betWin||ep.res.win||[]).includes(my.mid), B=Object.values(ep.bets||{}), pool=B.reduce((a,b)=>a+b.n,0), wp=B.filter(b=>(ep.res.betWin||ep.res.win||[]).includes(b.mid)).reduce((a,b)=>a+b.n,0), back=win&&wp?Math.floor(pool*(1-VS_CUT)*my.n/wp):0, S0=VSHOW[ep.show];
  setTimeout(()=>xvResult({tone:"p",small:`${S0.name} ${ep.title}・冠軍 ${(ep.res.win||[]).map(vsName).join("、")}`,title:win?"你押中了！":"這次沒猜中",big:win?`+${fmt(Math.max(0,back-my.n))}`:`−${fmt(my.n)}`,chips:[`押 ${fmt(my.n)} 在 ${vsName(my.mid)}`,...(win?[`拿回 ${fmt(back)}`]:[])],share:win?`data-a="vsShare" data-id="${ep.id}"`:""}),400); }catch(e){} }
function vsResult(ep){ if(ep.st!=="done"||!ep.res||ep.maf||ep.rd||ep.ob2) return ""; if(ep.show==="onetwo") return obResult(ep); const r=ep.res, unit=ep.show==="nolto"?"%":ep.show==="knowing"?" 題":"";
  return `<section class="card vs-res"><h3>結果</h3>${r.rank.map((m,i)=>`<div class="vs-rr ${r.win.includes(m)?"win":""}"><em>${r.win.includes(m)?"👑":i+1}</em>${vsAv(m,32)}<b>${esc(vsName(m))}</b><span>${ep.show==="rm"?(r.win.includes(m)?"存活":`第 ${r.sc[m]} 回合出局`):fmt(r.sc[m])+unit}</span></div>`).join("")}
    ${r.pun&&MEMBERS[r.pun.mid]?`<div class="vs-pun"><b>懲罰・${esc(vsName(r.pun.mid))}</b><p>${esc(r.pun.t)}</p></div>`:""}</section>`; }
/* 各節目的內容：who＝自己是來賓的藝人 id（粉絲是空的） */
function vsBody(ep,who){ const A=ep.a||{}, on=ep.st==="on", me=who&&ep.mids.includes(who)?who:null; if(ep.ob2) return ob2Body(ep,me); if(ep.show==="onetwo") return obBody(ep,me); if(ep.maf) return mafBody(ep,me); if(ep.rd) return rdBody(ep,me);
  if(ep.show==="nolto"){ const mine=me&&A[me]||{}, left=(ep.nolto.plays||3)-(mine.plays||0);
    return `<section class="card vs-sec"><h3>받아쓰기</h3>
      ${me&&on?(mine.txt?`<p class="vs-wait">已交出答案，等其他人</p><div class="vs-ans"><p>${esc(mine.txt)}</p></div>`:`<button class="btn btn-main btn-block" data-a="vsPlay" data-id="${ep.id}" ${left>0?"":"disabled"}>▶ 播放這段歌（剩 ${Math.max(0,left)} 次）</button>
        <textarea id="vsTxt" class="vs-ta" rows="4" placeholder="輸入文字">${esc(ui.vsTxt&&ui.vsTxt[ep.id]||"")}</textarea><button class="btn btn-soft btn-block" data-a="vsSubmit" data-id="${ep.id}">交出答案</button>`)
      :on?ep.mids.map(m=>`<div class="vs-rr">${vsAv(m,28)}<b>${esc(vsName(m))}</b><span>${(A[m]||{}).txt?"已作答 ✓":"聽歌中…"}</span></div>`).join("")
      :`<button class="btn btn-soft btn-block" data-a="vsPlay" data-id="${ep.id}">▶ 聽題目</button><div class="vs-lyr"><small>正確歌詞</small><p>${esc(ep.nolto.lyric)}</p></div>${ep.mids.map(m=>`<div class="vs-ans"><b>${esc(vsName(m))}・${fmt(ep.res.sc[m]||0)}%</b><p>${esc((A[m]||{}).txt||"（沒有作答）")}</p></div>`).join("")}`}</section>`; }
  if(ep.show==="knowing"){ const qs=ep.mids.filter(o=>(A[o]||{}).q);
    return `<section class="card vs-sec"><h3>나를 맞혀봐</h3>
      ${me&&on&&!(A[me]||{}).q?`<p class="vs-wait">先出一題關於自己的題目</p><input id="vsQ" class="vs-in" maxlength="80" placeholder="輸入文字"><input id="vsAns" class="vs-in" maxlength="40" placeholder="輸入文字"><button class="btn btn-main btn-block" data-a="vsQSet" data-id="${ep.id}">出題</button>`:""}
      ${qs.length?qs.map(o=>{ const q=A[o], my=me&&((A[me]||{}).g||{})[o];
        return `<div class="vs-q"><div class="vs-qh">${vsAv(o,30)}<b>${esc(vsName(o))}</b></div><p class="vs-qt">${esc(q.q)}</p>
          ${on&&me&&me!==o?(my!=null?`<small class="vs-wait">你的答案：${esc(my)}</small>`:`<span class="vs-gr"><input id="vsG_${o}" class="vs-in" maxlength="40" placeholder="輸入文字"><button class="btn btn-soft btn-sm" data-a="vsGuess" data-id="${ep.id}" data-v="${o}">回答</button></span>`):""}
          ${on&&me===o?`<small class="vs-wait">答案：${esc(q.ans)}</small>${ep.mids.filter(g=>g!==o&&((A[g]||{}).g||{})[o]!=null).map(g=>{ const gs=A[g].g[o], mk=(q.mark||{})[g], ok=mk!=null?mk:vsOk(gs,q.ans); return `<div class="vs-gl"><b>${esc(vsName(g))}</b><span>${esc(gs)}</span><button class="vs-mk ${ok?"ok":""}" data-a="vsMark" data-id="${ep.id}" data-v="${g}">${ok?"⭕":"❌"}</button></div>`; }).join("")}`:""}
          ${!on?`<small class="vs-wait">答案：${esc(q.ans)}</small>${ep.mids.filter(g=>g!==o).map(g=>{ const gs=((A[g]||{}).g||{})[o], mk=(q.mark||{})[g], ok=gs!=null&&(mk!=null?mk:vsOk(gs,q.ans)); return `<div class="vs-gl"><b>${esc(vsName(g))}</b><span>${esc(gs==null?"—":gs)}</span><i>${ok?"⭕":"❌"}</i></div>`; }).join("")}`:""}</div>`; }).join(""):`<p class="vs-wait">還沒有人出題</p>`}</section>`; }
  if(ep.show==="rm") return rmSecHtml(ep,on,me);   /* 12/8 大地圖版（22j） */
  return ""; }
function vsBetHtml(ep){ const me=myEmail(), my=(ep.bets||{})[me], B=Object.values(ep.bets||{}), pool=B.reduce((s,b)=>s+b.n,0);
  if(ep.st!=="on") return my?`<section class="card vs-sec"><h3>你的預測</h3><p class="vs-wait">押 ${fmt(my.n)} 積分在 ${esc(vsName(my.mid))}・${(ep.res&&(ep.res.betWin||ep.res.win)||[]).includes(my.mid)?"猜中了！":"沒猜中"}</p></section>`:"";
  const d=ui.vsBet||{};
  if(ep.rd) return ""; if(ep.ob2&&ob2Stage(ep)==="morning") return `<section class="card vs-sec"><h3>猜誰睡帳篷</h3><p class="vs-wait">房間公布了，押注已截止</p></section>`; if(ep.maf&&mafStage(ep)==="hint") return `<section class="card vs-sec"><h3>押積分猜臥底</h3><p class="vs-wait">來賓都交出提示後就能押</p></section>`;
  return `<section class="card vs-sec"><h3>${ep.maf?"押積分猜臥底":ep.show==="onetwo"?"猜誰睡帳篷":ep.ea?"猜誰最後一名":"猜誰會贏"}<small>獎金池 ${fmt(pool)}</small></h3>${my?`<p class="vs-wait">你押了 ${fmt(my.n)} 積分在 ${esc(vsName(my.mid))}</p>`:`
    <div class="vs-pick">${ep.mids.map(m=>`<button class="${d.mid===m?"on":""}" data-a="vsBetM" data-v="${m}">${vsAv(m,22)}${esc(vsName(m))}<small>${fmt(B.filter(b=>b.mid===m).reduce((s,b)=>s+b.n,0))}</small></button>`).join("")}</div>
    <div class="vs-pick amt">${VS_BETS.map(n=>`<button class="${d.n===n?"on":""}" data-a="vsBetN" data-v="${n}">${fmt(n)}</button>`).join("")}</div>
    <button class="btn btn-main btn-block" data-a="vsBetGo" data-id="${ep.id}" ${d.mid&&d.n?"":"disabled"}>${ep.maf&&d.mid&&d.n?`押 ${fmt(d.n)} 猜 ${esc(vsName(d.mid))} 是臥底`:`押積分（你有 ${fmt(points())}）`}</button>`}</section>`; }
function vsCmHtml(ep){ const L=ep.cm||[], me=myEmail(), mm=(session()||{}).role==="artist"?(session()||{}).member:"";
  return `<section class="card vs-sec"><h3>留言<small>${fmt(L.length)}</small></h3><form class="vs-cf" id="vsCmForm" data-id="${ep.id}"><textarea rows="1" class="ag" id="vsCmIn" maxlength="200" placeholder="輸入文字" autocomplete="off"></textarea><button type="submit">發佈</button></form>
    ${L.slice().reverse().slice(0,80).map(c=>`<div class="vs-cm">${c.mid?vsAv(c.mid,28):`<span class="vs-av" style="--s:28px;background:${grad(strHash(c.by)%6)}">${esc((c.name||"?")[0])}</span>`}<p><b>${esc(c.mid?vsName(c.mid):c.name)}</b>${c.by===me||c.mid&&c.mid===mm?esc(c.text):trT("vs:"+c.id,c.text,"","span")}<small>${snsAgo(c.ts)}</small></p>${c.by===me||isAdminAcct()?`<button data-a="vsCmDel" data-id="${ep.id}" data-v="${c.id}" aria-label="刪除">×</button>`:""}</div>`).join("")}</section>`; }
/* 12/25 她：出道組（還沒出道、被邀請上綜藝）注定是藝人 → 綜藝首頁、節目頁照藝人端看（錄影中／輪到你／沒有邀請你），不要寫播出中 */
function vsSvViewer(){ try{ const em=myEmail(); if(!em) return null; const m=vsSvId(em); return vsSvPrep().some(x=>x.mid===m)||vsAll().some(e=>e.st==="on"&&e.mids.includes(m))?m:null; }catch(e){ return null; } }
function viewShowFan(id){ if(!id&&kmsRS()) return kmsPage("#/fan/core?p=show"); if(!id&&wwRS()) return wwPage("#/fan/core?p=show"); const svv=vsSvViewer(); if(!id&&vsRS()) return vsShowPage(vsRS(),"#/fan/core?p=show",svv); if(id){ const ep=vsCheck(vsGet(id)); if(!ep) return `<main class="page vs"><div class="vs-none"><b>這集已下架</b></div></main>`; vsMarkSeen(ep.id); const sm=vsMe(ep), sv=/^sv:/.test(sm||"")&&ep.mids.includes(sm)?sm:null;   /* 12/25 出道準備中的來賓（還是粉絲帳號）從粉絲端錄 */
    if(ep.ea) return eaPage(ep,sv); if(ep.maf) return mafPage(ep,sv); if(ep.rd&&ep.rd.w!=null) return shPage(ep,sv); if(ep.rm2) return rm2Page(ep,sv); vsBetPop(ep); vsAirOnce(ep); const cast=ep.st==="on"&&vsIsCast(ep); return `<main class="page vs">${vsHero(ep)}${vsResult(ep)}${cast?vsCastNote():vsBetHtml(ep)}${vsBody(ep,null)}${vsDemoBar(ep)}${cast?"":vsCmHtml(ep)}</main>`; }
  const f=followed(); return vsListHtml("#/fan/core?p=show",svv,vsAll().map(vsCheck).sort((a,b)=>(b.st==="on")-(a.st==="on")||b.ts-a.ts).sort((a,b)=>(b.mids.some(m=>MEMBERS[m]&&f.includes(MEMBERS[m].group))-a.mids.some(m=>MEMBERS[m]&&f.includes(MEMBERS[m].group))))); }
function viewShowArtist(mid,id){ if(!id&&kmsRS()) return kmsPage("#/artist?tab=foc&p=show"); if(!id&&wwRS()) return wwPage("#/artist?tab=foc&p=show"); if(!id&&vsRS()) return vsShowPage(vsRS(),"#/artist?tab=foc&p=show",mid); if(id){ const ep=vsCheck(vsGet(id)); if(!ep) return `<main class="page vs"><div class="vs-none"><b>這集已下架</b></div></main>`; mid=vsMidIn(ep,mid); if(ep.ea) return eaPage(ep,mid); if(ep.maf) return mafPage(ep,mid); if(ep.rd&&ep.rd.w!=null) return shPage(ep,mid); if(ep.rm2) return rm2Page(ep,mid); vsAirOnce(ep); return `<main class="page vs">${vsHero(ep)}${vsResult(ep)}${vsBody(ep,mid)}${vsDemoBar(ep)}${ep.st==="on"&&vsIsCast(ep)?vsCastNote():vsCmHtml(ep)}</main>`; }
function vsCastNote(){ return `<p class="maf-note">你是這集的來賓：錄影結束後才看得到粉絲的猜測和留言</p>`; }
  const E=vsAll().map(vsCheck), mine=E.filter(e=>e.mids.includes(mid)), other=E.filter(e=>!e.mids.includes(mid));
  return vsListHtml("#/artist?tab=foc&p=show",mid,[...mine,...other].sort((a,b)=>(b.st==="on")-(a.st==="on")||b.ts-a.ts)); }
const vsArtTodo=mid=>vsAll().some(e=>vsNeed(vsCheck(e),mid));
const vsArtSub=mid=>{ if(vsArtTodo(mid)) return "● 輪到你了"; const n=vsAll().filter(e=>e.st==="on"&&e.mids.includes(vsMidIn(e,mid))).length; return n?`${n} 集錄影中`:"等節目邀請"; };
/* 12/25 她：開播了地圖要有紅點。粉絲端：有「播出中、這支手機還沒點進去看過」的集數 → 紅點；點進去就消掉 */
const vsSeenK="hc_vs_open", vsSeen=()=>{ try{ return JSON.parse(localStorage.getItem(vsSeenK)||"{}")||{}; }catch(e){ return {}; } };
const vsFanNew=()=>{ const sv=vsSvViewer(); if(sv&&vsArtTodo(sv)) return true; const o=vsSeen(); return vsAll().some(e=>e.st==="on"&&!String(e.id).startsWith("demo_")&&!o[e.id]); };
function vsMarkSeen(id){ try{ const o=vsSeen(); if(o[id]) return; o[id]=1; localStorage.setItem(vsSeenK,JSON.stringify(o)); }catch(e){} }
const vsFanSub=()=>{ const sv=vsSvViewer(); if(sv) return vsArtSub(sv); const n=vsAll().filter(e=>e.st==="on").length; return n?(vsFanNew()?`● ${n} 集播出中`:`${n} 集播出中`):"看藝人上綜藝"; };

/* ===== 管理員：開一集 ===== */
function vsAdminHtml(){ const d=ui.vsD||(ui.vsD={show:"shout",mids:[],days:3,plays:3}), S0=VSHOW[d.show], AM=Object.keys(MEMBERS).filter(m=>!MEMBERS[m].official&&!MEMBERS[m].npc&&groupOf(MEMBERS[m].group)), SP=vsSvPrep();   /* 12/25 她：來賓不列虛擬藝人 */
  const n=vsAll().filter(e=>e.show===d.show).length+1, E=vsAll();
  const O=E.filter(e=>e.st==="on"), D=E.filter(e=>e.st!=="on"), cur=xvSegCur("vs","on"), L=cur==="on"?O:D;
  const rows=L.map(e=>`<section class="tr2-c">${xvRow({av:VS_IC[e.show]||"🎬",sq:1,avStyle:`background:${grad(VSHOW[e.show].g)}`,title:`${esc(VSHOW[e.show].name)}・${esc(e.title)}`,sub:`${e.mids.map(vsName).map(esc).join("・")}${e.st==="on"&&e.show==="rm"?`・第 ${e.rm.round} 回合`:""}`,right:e.st==="on"?xvChip(`錄影中・${vsLeft(e.end)}`,"ok"):xvChip("已播出")})}
      <div class="tr2-b">${e.st==="on"?`${e.show==="rm"?`<button class="xv-bt g" data-a="vsRmForce" data-id="${e.id}">結算回合</button>`:""}<button class="xv-bt g" data-a="vsEnd" data-id="${e.id}">收工公布</button>`:""}<button class="xv-bt g" data-a="vsDel" data-id="${e.id}">刪除</button></div></section>`).join("");
  return `<div class="xv vs2">${xvStats([[O.length,"錄影中"],[D.length,"已播出"],[E.reduce((a,e)=>a+Object.keys(e.bets||{}).length,0),"押注人次"]])}
    <div style="margin-top:12px">${xvSeg("vs",[["on",`錄影中 ${O.length}`],["done",`已播出 ${D.length}`]],cur)}</div>
    <div style="margin-top:12px">${rows||xvEmpty(cur==="on"?"沒有錄影中的節目":"還沒有播出的節目")}</div>
    ${ui.vsAddOpen?"":xvAdd("開一集綜藝",`data-a="vsAddOpen"`)}
    ${xvSh("四個節目")}${Object.entries(VSHOW).filter(([k,v])=>!v.old).map(([k,v])=>xvRow({av:VS_IC[k],sq:1,avStyle:`background:${grad(v.g)}`,title:esc(v.name),sub:`${esc(v.seg)}・${esc(v.tip)}・${E.filter(e=>e.show===k).length} 集`})).join("")}</div>
  ${ui.vsAddOpen?`<section class="card studio vs-adm"><div class="foc-cfg-h"><h3>開一集綜藝</h3><button class="xv-bt g" data-a="vsAddOpen">收起</button></div>
    <div class="chips wrap">${Object.entries(VSHOW).filter(([k,v])=>!v.old).map(([k,v])=>`<button class="chip ${d.show===k?"on":""}" data-a="vsDShow" data-v="${k}">${esc(v.name)}</button>`).join("")}</div>
    <label class="foc-lab">標題</label><label class="field"><input id="vsDTitle" value="${esc(d.title||`EP.${n}`)}" placeholder="輸入文字"></label>
    <label class="foc-lab">來賓（已出道藝人）<span class="muted">${d.mids.length} 位</span></label>
    <div class="chips wrap">${AM.map(m=>`<button class="chip ${d.mids.includes(m)?"on":""}" data-a="vsDMid" data-v="${m}">${esc(vsName(m))}<small class="muted"> ${esc((groupOf(MEMBERS[m].group)||{}).name||"")}</small></button>`).join("")}</div>
    ${SP.length?`<label class="foc-lab">出道準備中（還沒出道）</label><div class="chips wrap">${SP.map(x=>`<button class="chip ${d.mids.includes(x.mid)?"on":""}" data-a="vsDMid" data-v="${esc(x.mid)}">${esc(x.n)}<small class="muted"> 出道準備中</small></button>`).join("")}</div>`:""}
    <label class="foc-lab">錄影時間</label><div class="chips">${[1,2,3,5,7].map(x=>`<button class="chip ${d.days===x?"on":""}" data-a="vsDDays" data-v="${x}">${x} 天</button>`).join("")}</div>
    ${d.show==="onetwo"?`<label class="foc-lab">PD 的開場台詞</label><label class="field"><input id="vsDPd" value="${esc(d.pd||"")}" placeholder="輸入文字"></label>`:""}
    ${d.show==="nolto"?`<label class="foc-lab">詞（留空＝App 隨機出題）</label><div class="maf-adw"><label class="field"><input id="vsW1" value="${esc(d.w1||"")}" placeholder="大家的詞"></label><label class="field"><input id="vsW2" value="${esc(d.w2||"")}" placeholder="臥底的詞"></label></div><p class="muted" style="font-size:12px;margin:4px 0 0">臥底由 App 隨機抽，管理員也看不到是誰。</p>`:""}${false?`<label class="foc-lab">題目音檔</label><label class="vs2-file">🎵<span id="vsAudN">${d.audN?esc(d.audN):"選一段歌（音檔或影片）"}</span><b>選擇</b><input type="file" accept="audio/*,video/*" id="vsAud"></label>
      <label class="foc-lab">正確歌詞</label><textarea id="vsLyr" class="vs-ta" rows="4" placeholder="輸入文字">${esc(d.lyric||"")}</textarea>
      <label class="foc-lab">每人可以聽幾次</label><div class="chips">${[1,2,3,5].map(x=>`<button class="chip ${d.plays===x?"on":""}" data-a="vsDPlays" data-v="${x}">${x} 次</button>`).join("")}</div>`:""}
    <button class="btn btn-main btn-block" data-a="vsDGo">開錄（通知來賓）</button></section>
`:""}`; }
/* ===== 點擊 ===== */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^vs/.test(a)) return;
  const rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); };
  switch(a){
    case "vsDShow": ui.vsD.show=t.dataset.v; ui.vsD.title=""; rr(); break;
    case "vsDMid": { const L=ui.vsD.mids, i=L.indexOf(t.dataset.v); if(i>=0) L.splice(i,1); else if(L.length>=8) toast("一集最多 8 位"); else L.push(t.dataset.v); ui.vsD.title=(document.getElementById("vsDTitle")||{}).value; vsKeepD(); rr(); break; }
    case "vsDDays": ui.vsD.days=+t.dataset.v; vsKeepD(); rr(); break;
    case "vsDPlays": ui.vsD.plays=+t.dataset.v; vsKeepD(); rr(); break;
    case "vsDGo": { vsKeepD(); const d=ui.vsD; if(d.mids.length<2){ toast("至少要 2 位來賓"); break; }
      const id="vs"+Date.now().toString(36), ep={id,show:d.show,title:(d.title||"").trim()||"EP",mids:d.mids.slice(),ts:Date.now(),end:Date.now()+d.days*864e5,st:"on",a:{},bets:{},cm:[]};
      if(d.show==="nolto"){ const w1=((document.getElementById("vsW1")||{}).value||"").trim(), w2=((document.getElementById("vsW2")||{}).value||"").trim(); if(!!w1!==!!w2){ toast("兩個詞都要寫，或都留空"); break; } ep.maf=mafNew(id,ep.mids,w1&&w2?[w1,w2]:null); if(w1&&w2) ep.maf.pair=[w1,w2]; }
      if(d.show==="radio") ep.rd=rdNew();
      if(d.show==="shout") ep.rd=shNew(id,ep.mids);
      if(d.show==="rm") ep.rm2=rm2New(id,ep.mids);   /* 12/25 撕名牌大逃殺 */
      if(d.show==="onetwo") ep.ob2=ob2New(id,d.mids,(d.pd||"").trim());
      if(d.show==="earth"){ ep.ea=eaNew(id,ep.mids); ep.ea.tm=eaTmOf(ep.mids.length,ep.end-ep.ts); }
      { const SP=vsSvPrep(), N={}; ep.mids.forEach(m=>{ const x=SP.find(y=>y.mid===m); if(x) N[m]={n:x.n,p:x.p}; }); if(Object.keys(N).length) ep.svn=N; }   /* 12/25 出道準備中的來賓：先存名字照片 */
      vsPut(ep);
      try{ ep.mids.filter(m=>/^sv:/.test(m)).forEach(m=>vsPushMid(ep,m,`你被邀請上「${VSHOW[ep.show].name}」了！點進來開始錄影`)); }catch(e){}
      ui.vsD={show:d.show,mids:[],days:d.days,plays:d.plays}; render(); toast("開錄了！來賓的 FOC 會出現「輪到你了」"); break; }
    case "vsEnd": { const id=t.dataset.id; ask("現在收工，直接公布結果？",()=>{ const ep=vsGet(id); if(!ep) return; if(ep.show==="rm"&&ep.rm&&ep.rm.alive.length>1){ /* 活著的一起贏 */ } vsFinish(ep); vsPut(ep); vsPayAll(); render(); }); break; }
    case "vsDel": { const id=t.dataset.id; ask("刪除這集？押的積分會退回。",()=>{ const ep=vsGet(id); if(ep&&ep.st==="on"&&isAdminAcct()){ const L=S.get(K.ptGrants,[])||[]; Object.entries(ep.bets||{}).forEach(([em,b])=>L.push({id:`vsr_${ep.id}_${em}`,to:em,n:b.n,why:"節目取消，退回積分",by:"auto",ts:Date.now()})); S.set(K.ptGrants,ptGrKeep(L)); }
      S.set(VS_KEY,(S.get(VS_KEY,[])||[]).filter(x=>x.id!==id)); render(); }); break; }
    case "vsRmForce": { const ep=vsGet(t.dataset.id); if(!ep) break; vsRmResolve(ep,true); vsPut(ep); vsCheck(ep); rr(); break; }
    case "vsPlay": { const ep=vsGet(t.dataset.id); if(!ep) break; const mid=(session()||{}).member, me=ep.st==="on"&&ep.mids.includes(mid)?mid:null;
      if(me){ const A=ep.a=ep.a||{}, x=A[me]=A[me]||{}; if((x.plays||0)>=(ep.nolto.plays||3)){ toast("聽的次數用完了"); break; } x.plays=(x.plays||0)+1; vsPut(ep); }
      if(!ep.nolto.audio){ toast("示範沒有音檔"); rr(); break; } t.disabled=true; mediaSrc(ep.nolto.audio).then(u=>{ if(!u){ toast("音檔讀不到"); t.disabled=false; return; } const au=new Audio(u); au.onended=()=>rr(); au.play().catch(()=>toast("播放失敗")); }); break; }
    case "vsSubmit": { const v=((document.getElementById("vsTxt")||{}).value||"").trim(); if(!v){ toast("先寫下聽到的歌詞"); break; } const ep=vsGet(t.dataset.id), mid=(session()||{}).member; if(!ep||ep.st!=="on"||!ep.mids.includes(mid)) break;
      ask("交出去就不能改了，確定嗎？",()=>{ const e2=vsGet(ep.id); const x=(e2.a=e2.a||{})[mid]=e2.a[mid]||{}; x.txt=v; x.ts=Date.now(); vsPut(e2); vsCheck(e2); rr(); },{danger:false}); break; }
    case "vsQSet": { const q=((document.getElementById("vsQ")||{}).value||"").trim(), an=((document.getElementById("vsAns")||{}).value||"").trim(); if(!q||!an){ toast("題目和答案都要寫"); break; } if(!isAdminAcct()&&(banBlock(q)||banBlock(an))) break;
      const ep=vsGet(t.dataset.id), mid=(session()||{}).member; if(!ep||!ep.mids.includes(mid)) break; const x=(ep.a=ep.a||{})[mid]=ep.a[mid]||{}; x.q=q; x.ans=an; vsPut(ep); rr(); break; }
    case "vsGuess": { const o=t.dataset.v, g=((document.getElementById("vsG_"+o)||{}).value||"").trim(); if(!g){ toast("先寫答案"); break; } const ep=vsGet(t.dataset.id), mid=(session()||{}).member; if(!ep||!ep.mids.includes(mid)) break;
      const x=(ep.a=ep.a||{})[mid]=ep.a[mid]||{}; (x.g=x.g||{})[o]=g; vsPut(ep); vsCheck(ep); rr(); break; }
    case "vsMark": { const ep=vsGet(t.dataset.id), mid=(session()||{}).member; if(!ep) break; const q=(ep.a||{})[mid]; if(!q) break; const g=t.dataset.v, gs=((ep.a[g]||{}).g||{})[mid], cur=(q.mark||{})[g]!=null?q.mark[g]:vsOk(gs,q.ans); (q.mark=q.mark||{})[g]=!cur; vsPut(ep); rr(); break; }
    case "vsBetM": ui.vsBet={...(ui.vsBet||{}),mid:t.dataset.v}; rr(); break;
    case "vsBetN": ui.vsBet={...(ui.vsBet||{}),n:+t.dataset.v}; rr(); break;
    case "vsBetGo": { const d=ui.vsBet||{}; if(d.mid&&d.n) vsBet(t.dataset.id,d.mid,d.n); ui.vsBet=null; break; }
    case "vsCmDel": { const ep=vsGet(t.dataset.id); if(!ep) break; ep.cm=(ep.cm||[]).filter(c=>c.id!==t.dataset.v); vsPut(ep); rr(); break; }
  } });
function vsKeepD(){ const d=ui.vsD; if(!d) return; const ti=document.getElementById("vsDTitle"), ly=document.getElementById("vsLyr"), pd=document.getElementById("vsDPd"); if(ti) d.title=ti.value; if(ly) d.lyric=ly.value; if(pd) d.pd=pd.value; }
document.addEventListener("input",e=>{ if(e.target.id==="vsTxt"){ const m=location.hash.match(/id=([^&]+)/); if(m) (ui.vsTxt=ui.vsTxt||{})[decodeURIComponent(m[1])]=e.target.value; } if(e.target.id==="vsLyr"||e.target.id==="vsDTitle"||e.target.id==="vsDPd") vsKeepD(); });
document.addEventListener("change",async e=>{ if(e.target.id!=="vsAud") return; const f=e.target.files&&e.target.files[0]; if(!f||!ui.vsD) return; if(f.size>15*1024*1024){ toast("音檔太大，剪短一點（15MB 以內）"); return; } const id="vsa"+Date.now(); await MDB.put(id,f.slice(0,f.size,f.type||"audio/mpeg")); ui.vsD.aud=id; ui.vsD.audN=f.name; const n=document.getElementById("vsAudN"); if(n) n.textContent=f.name; });
document.addEventListener("submit",e=>{ if(e.target.id!=="vsCmForm") return; e.preventDefault(); const inp=document.getElementById("vsCmIn"), v=(inp&&inp.value||"").trim(); if(!v) return; if(!isAdminAcct()&&banBlock(v)) return;
  const ep=vsGet(e.target.dataset.id); if(!ep) return; const s=session()||{}, mid=s.role==="artist"&&MEMBERS[s.member]?s.member:"";
  (ep.cm=ep.cm||[]).push({id:"c"+Date.now().toString(36),by:myEmail(),name:ME.name,mid,text:v,ts:Date.now()}); ep.cm=ep.cm.slice(-300); vsPut(ep); inp.value=""; fanEarn("vscm",10,{cap:50,why:"綜藝留言應援"}); const y=window.scrollY; render(); window.scrollTo(0,y); });
/* ===== 試玩模式：開關、畫面最上方的提示 ===== */
try{ if(localStorage.getItem("hc_sandbox")!=="1") localStorage.removeItem("hc_sbx_dev"); }catch(e){}   /* 以前預演留下的記號清掉 */
function sbxRow(){ if(!sbxWho()) return ""; const on=sbxOn(); let left=false; try{ left=!on&&(!!sbxBak()||sbxLeak().length>0||(points()>=9e5&&!localStorage.getItem("hc_sbx_clr"))); }catch(e){}
  return `<button class="list-btn sbx-r" data-a="sbxT" role="switch" aria-checked="${on}">試玩模式<i class="sbx-sw ${on?"on":""}"></i></button>${left?`<button class="list-btn" data-a="sbxClr">清掉試玩留下的東西</button>`:""}`; }
document.addEventListener("click",e=>{ if(!e.target.closest('[data-a="sbxClr"]')) return; ask("清掉試玩留下的東西？\n換回真正的資料，試玩送的積分會收回。真的買過、抽過的不會動。",()=>sbxOff(true),{ok:"清掉",danger:false}); });
setTimeout(()=>{ try{ const m=sessionStorage.getItem("hc_sbx_msg"); if(m){ sessionStorage.removeItem("hc_sbx_msg"); toast(m); } }catch(e){} },1800);
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="sbxT"],[data-a="sbxOff"]'); if(!t) return;
  if(sbxOn()){ ask("關掉試玩？\n剛剛試玩的東西都會清掉，換回真正的資料。",()=>sbxOff(),{ok:"關掉",danger:false}); return; }
  ask("打開試玩？\n所有東西只在這支手機上，不會上傳、不會影響其他人。積分給你 999,999 讓你隨便玩。",()=>{ if(!sbxStart()){ toast(SBX_NO); return; } ui.vsDemo=null; ui.bzDemo=null; S.set(K.points,999999); sbxPill(); try{ for(const k in ROLL) delete ROLL[k]; }catch(e){} layer.innerHTML=""; render(); setTimeout(render,80); toast("試玩開始：積分換成試玩用的 999,999"); },{ok:"打開",danger:false}); });
function sbxPill(){ const on=sbxOn(), el=document.getElementById("sbxPill"); if(on&&!el) document.body.insertAdjacentHTML("beforeend",`<button id="sbxPill" data-a="sbxOff">🎮 試玩中・不影響其他人<b>關掉</b></button>`); else if(!on&&el) el.remove(); }
setInterval(sbxPill,1500); setTimeout(sbxPill,800);
