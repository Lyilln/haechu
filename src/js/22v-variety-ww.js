/* 12/26 她：驚人的星期六不再開新的，換成娛樂圈狼人殺（節目名還沒定，先叫 AFTER PARTY）。
   規則照專案文件「娛樂圈黑手黨・規則與生圖指令」：房間制、藝人粉絲都能玩；自己開房或隨機配對；即時局／慢速局。
   一桌一份資料（daisuki_ww_r_房號），大廳直接列出這支手機收到的所有桌。
   換階段沒有伺服器：誰的手機先發現時間到了／大家都做完了，就由誰結算（CAS，只會成功一次）。
   先只開給管理員試；大廳裡有「開放給大家」「隨機配對」兩個開關（只有管理員看得到）。 */
const WW_CFG="daisuki_ww_cfg", WW_P="daisuki_ww_r_", WW_NAME="AFTER PARTY", WW_V="1226";
const WWR={
  pap:["狗仔","w","paparazzi","每晚和隊友一起爆料一個人"],
  edi:["總編","w","editor","被投票出局時，可以再爆料一個人一起帶走"],
  bty:["緋聞製造機","w","scandal","每晚跟一個人傳緋聞，不能連兩晚選同一個。你出局，他也跟著出局（被法務告掉的不算）"],
  lek:["爆料帳號","w","leaker","白天可以自爆刪帳號，直接帶走一個人"],
  mol:["內鬼","w","mole","經紀人查你，會顯示成公司的人。你認得隊友，隊友不知道你是誰；隊友都出局後，換你爆料"],
  fak:["冒牌經紀人","w","phony","執行長會看到你和經紀人兩個名字，騙他相信你"],
  ceo:["執行長","g","exec","開場看到兩個名字，其中一個是經紀人"],
  man:["經紀人","g","manager","每晚查一個人是不是爆料組"],
  pr:["危機公關","g","pr","「撤稿」救一個人、「反爆料」讓一個人出局，整場各一次"],
  grd:["保鏢","g","bodyguard","每晚保護一個人，不能連兩晚保護同一人"],
  fs:["站姐","g","fansite","出局時可以開槍，帶走一個人（被反爆料出局的不行）"],
  cp:["CP 粉","g","cpfan","第一晚把兩個人配成秘密戀愛，一個出局另一個跟著出局"],
  mk:["忙內","g","maknae","被投票出局時翻牌，留下來繼續講話，但不能再投票"],
  law:["法務","g","legal","整場一次，白天提告一個人：對方是爆料組就出局、直接天黑，不是就換你出局"],
  bmb:["炎上體質","g","flame","被投票出局時，最後投你的 2 個人跟著出局"],
  eld:["元老前輩","g","elder","第一次被爆料不會倒；但被大家投出去，公司的人全部失去能力"],
  ast:["助理","g","assist","晚上會偷聽到爆料組的一句話，但不知道是誰說的"],
  hr:["人事","g","hr","每天晚上會知道，白天被投出去的人是不是爆料組"],
  trn:["練習生","g","trainee","沒有能力，靠推理和投票"],
  top:["話題王","t","trend","白天想辦法讓大家把你投出去。只有被投票出局，你才會贏"],
  psh:["推坑王","t","pusher","每晚推坑兩個人，場上的人全部入坑，當晚就自己贏"],
  wf:["唯粉","t","stan","第一晚選一個本命，本命贏就跟著贏；本命出局就加入爆料組"]};
/* 還沒有卡面的身分先不放出來：圖放進 co/vs/ww/ 之後，從這裡拿掉就會出現 */
const WW_OFF={ceo:1,fak:1},   /* 只有短局會用到 */
   wwKeys=()=>Object.keys(WWR).filter(k=>!WW_OFF[k]);
const WW_LT={ceo:1,fs:1,cp:1,mk:1,trn:1,psh:1};
const WW_PRE={6:"pap man pr trn trn trn",7:"pap pap man pr grd trn trn",8:"pap edi man pr grd trn trn trn",9:"pap pap mol man pr fs trn trn trn",10:"pap pap edi man pr grd mk trn trn trn",11:"pap pap edi mol man pr grd fs mk trn trn",12:"pap pap edi lek man pr grd fs mk trn trn trn"};
const WW_FAC={w:"爆料組",g:"公司",t:"自己一國"};
const WW_RT={night:120e3,day:240e3};

/* ---------- 誰可以看到、我是誰 ---------- */
const wwCfg=()=>S.get(WW_CFG,{})||{};
const wwAdm=()=>{ try{ return isAdminAcct()||tstMe()==="husay"; }catch(e){ return false; } };
/* 12/27 她：正式上線，預設就是開的；管理員在大廳右上角可以先收起來（off） */
const wwLive=()=>!wwCfg().off;
const wwSee=()=>wwLive()||wwAdm()||(wwCfg().tl||[]).includes(myEmail())||/^mochicotton(@|$)/i.test(myEmail()||"");   /* tl：試玩名單；12/27 她：0030（mochicotton，幫忙抓 BUG 的帳號）直接可以玩 */
const wwCanOpen=()=>wwLive()||wwAdm();   /* 12/26 她：試玩的時候大家不能自己開桌、也不能隨機配對，只有管理員開 */
const wwMe=()=>myEmail();
function wwMyName(){ const s=session()||{}; if(s.role==="artist"&&MEMBERS[s.member]) return MEMBERS[s.member].name; const e=wwMe(); return (S.get(K.nicks,{})||{})[e]||(ACCOUNTS[e]||{}).name||ME.name||"粉絲"; }
const wwRS=()=>{ try{ return new URLSearchParams(location.hash.split("?")[1]||"").get("s")==="ww"; }catch(e){ return false; } };
const wwRid=()=>{ try{ return new URLSearchParams(location.hash.split("?")[1]||"").get("r")||""; }catch(e){ return ""; } };

/* ---------- 資料 ---------- */
const wwKey=id=>WW_P+id, wwGet=id=>S.get(wwKey(id),null);
function wwRooms(){ const L=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf(WW_P)===0){ const r=S.get(k,null); if(r&&r.id&&r.st!=="gone") L.push(r); } } }catch(e){} const now=Date.now();
  return L.filter(r=>!r.qk||!r.want||wwAdm()||r.host===wwMe()||(r.seats||[]).some(s=>s.u===wwMe())).filter(r=>!r.pr||((r.host===wwMe()||wwAdm())&&now-r.up<24*36e5)).filter(r=>!(r.rnd&&r.st==="wait"&&!wwLive())).filter(r=>r.st==="on"||(r.st==="wait"&&now-Math.max(r.up||r.ts,r.openAt||0)<3*36e5)||(r.st==="done"&&now-(r.endAt||r.up)<12*36e5)); }
/* 還沒連上雲端（剛打開、斷線）時不能先在手機裡自己往下玩，不然連上後兩份進度會混在一起（12/27 0027：打完的局倒退） */
const wwNet=()=>!HB_ON||(typeof sbxOn==="function"&&sbxOn())||!!(HB.tok&&HB.pulled);
function wwEdit(id,fn,msg){ if(!wwNet()){ toast("還沒連上網路，等一下再試"); return Promise.resolve(false); } return mkEdit(wwKey(id),v=>{ const r=v?JSON.parse(JSON.stringify(v)):null, o=fn(r); if(!o) return false; o.up=Date.now(); return {v:o}; })
  .then(ok=>{ wwRr(); return ok; }).catch(()=>{ toast(msg||"沒送出，再試一次"); }); }
/* 投票送出去、還沒存好之前顯示「送出中…」（網路慢的時候才不會以為沒按到） */
const wwSnding=id=>!!(ui.wwSnd&&ui.wwSnd[id]);
function wwSnd(id,p){ const o=ui.wwSnd=ui.wwSnd||{}, k=o[id]=Date.now(); wwRr(); const f=()=>{ if(o[id]===k){ delete o[id]; wwRr(); } }; p.then(f,f); return p; }
function wwRr(){ if(!wwRS()) return; const y=window.scrollY; render(); window.scrollTo(0,y); }
/* 打字打到一半有人進來／有新訊息：畫面重畫後把字、游標、鍵盤接回去 */
{ const R0=render; render=function(){ const m=wwRS()?document.getElementById("wwMsg"):null, h=location.hash, v=m?m.value:"", f=m&&document.activeElement===m, a=f?m.selectionStart:0, z=f?m.selectionEnd:0; const o=R0.apply(this,arguments);
  if(m&&h===location.hash){ const n=document.getElementById("wwMsg"); if(n&&n!==m){ if(v&&!n.value) n.value=v; if(f){ n.focus({preventScroll:true}); try{ n.setSelectionRange(a,z); }catch(e){} } } } return o; }; }

/* ---------- 規則引擎 ---------- */
const wwU=r=>r.seats.map(s=>s.u);
const wwAl=r=>wwU(r).filter(u=>r.alive[u]);
const wwFac=(r,u)=>WWR[r.roles[u]][1];
const wwWolf=(r,u)=>wwFac(r,u)==="w"||!!(r.turn&&r.turn[u]);   /* turn：本命出局、脫粉回踩的唯粉 */
/* 內鬼（隱狼）：還有別的爆料組在的時候不動手，隊友也不知道有他；wwKw＝今晚真的會爆料的人，wwMates＝我看得到的隊友 */
const wwKw=(r,u)=>wwWolf(r,u)&&!(r.roles[u]==="mol"&&wwAl(r).some(x=>x!==u&&wwWolf(r,x)));
const wwMates=(r,me)=>wwU(r).filter(u=>u!==me&&wwWolf(r,u)&&r.roles[u]!=="mol");
const wwPushLeft=(r,me)=>wwAl(r).filter(u=>u!==me&&r.roles[u]!=="psh"&&!(r.push||{})[u]);
const wwCan=(r,u,k)=>!!(r.alive[u]&&r.roles[u]===k&&!(r.noAb&&WWR[k][1]==="g"));
const wwNm=(r,u)=>{ const s=r.seats.find(x=>x.u===u); return s?s.n:"?"; };
function wwDl(r,ph,now){ if(r.qk) return now+QG_T[ph]; if(r.mode==="rt") return now+WW_RT[ph]; const d=new Date(now);
  if(ph==="night"){ d.setHours(9,0,0,0); if(d.getTime()<=now+2*36e5) d.setDate(d.getDate()+1); } else { d.setHours(21,0,0,0); if(d.getTime()<=now+36e5) d.setDate(d.getDate()+1); } return d.getTime(); }
function wwDeal(r){ const U=wwU(r), R=r.set.slice(); for(let i=R.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=R[i]; R[i]=R[j]; R[j]=t; }
  const now=Date.now(); r.roles={}; r.alive={}; U.forEach((u,i)=>{ r.roles[u]=R[i]; r.alive[u]=1; });
  Object.assign(r,{st:"on",day:1,ph:"night",at:now,dl:wwDl(r,"night",now),n:{},v:{},pot:{s:1,k:1},log:[],hot:[],priv:{},pend:{},rev:{},pub:{},push:{},idol:{},turn:{},hear:{},mbox:[],mused:{},lamp:{},out:[],lwq:{},cf:r.cap===0?0:1,sh:null,ch:(r.ch||[]).slice(-40)}); delete r.el; delete r.lw; delete r.cp; return r; }
function wwNeedN(r){ const N=[]; wwAl(r).forEach(u=>{ const k=r.roles[u]; if(wwWolf(r,u)){ if(wwKw(r,u)) N.push(u); } else if((k==="man"&&!r.qk||k==="grd")&&wwCan(r,u,k)) N.push(u);
  else if(k==="pr"&&wwCan(r,u,k)&&(r.pot.s||r.pot.k)) N.push(u); else if(k==="cp"&&r.day===1&&!r.lov&&wwCan(r,u,k)) N.push(u); else if(k==="psh"&&wwPushLeft(r,u).length) N.push(u); else if(k==="wf"&&r.day===1&&!(r.idol||{})[u]) N.push(u); }); return N; }
const wwNDone=r=>wwNeedN(r).every(u=>(r.n.done||{})[u]);
const wwWolvesDone=r=>wwAl(r).filter(u=>wwKw(r,u)).every(u=>(r.n.w||{})[u]);
function wwTarget(r){ const W={}; let kill=null,mx=0; Object.keys(r.n.w||{}).forEach(u=>{ const t=r.n.w[u]; if(t&&t!=="x"&&r.alive[t]&&r.alive[u]){ W[t]=(W[t]||0)+1; if(W[t]>mx){ mx=W[t]; kill=t; } } }); return kill; }
const wwVoters=r=>wwAl(r).filter(u=>!r.rev[u]);
const wwVDone=r=>wwVoters(r).every(u=>(r.v||{})[u]);
function wwLog(r,t){ r.log.push({d:r.day,ph:r.ph,t,ts:Date.now()}); }
/* 晚上要看得到：剛剛投票的結果、總編最後帶走誰 */
const wwVoteRes=r=>r.ph!=="night"?[]:(r.log||[]).filter(l=>(l.d===r.day-1&&l.ph==="day"&&!/^天亮了/.test(l.t))||l.d===r.day);
/* why：night/vote/edi/lek/law/fs/bomb；via：跟著出局（love 秘密戀愛、charm 傳緋聞）。ns：不能開槍的人（被反爆料的）；跟著出局、被炎上燒到的也不能開槍 */
function wwKill(r,list,why,ns){ const q=list.map(u=>({u})); while(q.length){ const {u,via}=q.shift(); if(!r.alive[u]) continue; r.alive[u]=0; r.out.push(Object.assign({u,d:r.day,why},via?{via}:{})); if(r.sh===u){ r.sh=null; r.cp={u}; } const k=r.roles[u];
    Object.keys(r.idol||{}).forEach(f=>{ if(r.idol[f]===u&&r.alive[f]) (r.turn=r.turn||{})[f]=1; });
    if(k==="fs"&&!r.noAb&&!via&&why!=="bomb"&&!(ns||[]).includes(u)) r.pend[u]="fs"; if(k==="edi"&&why==="vote"&&!via) r.pend[u]="edi";
    if(r.lov&&r.lov.includes(u)){ const o=r.lov[0]===u?r.lov[1]:r.lov[0]; if(r.alive[o]){ q.push({u:o,via:"love"}); r.lovDie=o; } }
    if(k==="bty"&&why!=="law"&&r.charm&&r.alive[r.charm]){ q.push({u:r.charm,via:"charm"}); r.chDie=r.charm; } } }
/* 有人跟著出局時，紀錄後面補一句 */
function wwTail(r){ const t=(r.lovDie?`；${wwNm(r,r.lovDie)} 是他秘密戀愛的對象，也跟著停止活動`:"")+(r.chDie?`；${wwNm(r,r.chDie)} 跟他傳緋聞，也跟著停止活動`:""); r.lovDie=0; r.chDie=0; return t; }
/* 出局後的最後一個動作、自爆、提告（玩家和練習桌的電腦共用） */
function wwPendDo(r,me,sel,p){ r.lovDie=0; r.chDie=0; wwKill(r,[sel],p); wwLog(r,(p==="edi"?`總編的最後一擊：${wwNm(r,sel)} 也停止活動了`:`${wwNm(r,me)} 是站姐！開槍帶走了 ${wwNm(r,sel)}`)+wwTail(r)); if(!wwWin(r)) wwLwCut(r,me); }
function wwLekDo(r,me,sel){ r.lovDie=0; r.chDie=0; wwKill(r,[me,sel],"lek"); wwLog(r,`${wwNm(r,me)} 是爆料帳號！自爆刪帳號，帶走了 ${wwNm(r,sel)}，直接天黑${wwTail(r)}`); if(!wwWin(r)) wwToNight(r,Date.now()); }
function wwLawDo(r,me,sel){ r.lawU=1; const bad=wwWolf(r,sel); r.lovDie=0; r.chDie=0; wwKill(r,[bad?sel:me],"law"); wwLog(r,`法務提告 ${wwNm(r,sel)}：${bad?`告成功了，${wwNm(r,sel)} 是爆料組，停止活動，直接天黑`:`告錯人了，法務 ${wwNm(r,me)} 自己停止活動`}${wwTail(r)}`); if(!wwWin(r)&&bad) wwToNight(r,Date.now()); }
function wwWin(r){ if(r.gs) return true; if(r.win){ if(r.st==="on"){ r.st="done"; r.endAt=r.endAt||Date.now(); } return true; } const A=wwAl(r), ps=A.find(u=>r.roles[u]==="psh"); if(ps&&!wwPushLeft(r,ps).length){ r.win="p"; r.topW=ps; r.st="done"; r.endAt=Date.now(); return true; }
  const w=A.filter(u=>wwWolf(r,u)).length; if(!w&&r.qk) return qgGuessStart(r,Date.now()); if(!w) r.win="g"; else if(w>=A.length-w) r.win="w"; if(r.win){ r.st="done"; r.endAt=Date.now(); Object.keys(r.pend||{}).forEach(u=>{ wwLog(r,r.pend[u]==="edi"?"勝負已定，總編沒有最後一擊":"勝負已定，站姐不能開槍"); r.log[r.log.length-1].fin=1; }); r.pend={}; } return !!r.win; }
/* 這個人最後有沒有贏（唯粉跟著本命走） */
function wwWon(r,u,dep){ const W=r.win; if(r.roles[u]==="wf"&&!(r.turn||{})[u]){ const i=(r.idol||{})[u]; return !!i&&(dep||0)<4&&wwWon(r,i,(dep||0)+1); } if(W==="t"||W==="p") return u===r.topW; return W==="w"?wwWolf(r,u):(!wwWolf(r,u)&&wwFac(r,u)!=="t"); }
/* 12/27 她推滿了卻沒贏：以前先算誰被爆料、再看有沒有全部入坑，推滿的同一晚被爆料就不算。改成推滿最後一個人就贏，不管當晚誰被爆料 */
function wwPushWin(r,now){ const ps=wwAl(r).find(u=>r.roles[u]==="psh"); if(!ps||wwPushLeft(r,ps).length) return false; r.n={}; wwLog(r,`${wwNm(r,ps)} 是推坑王！場上的人全部入坑了`); r.win="p"; r.topW=ps; r.st="done"; r.endAt=now; return true; }
function wwNight(r,now){ if(wwPushWin(r,now)) return; const n=r.n||{}, kill=wwTarget(r), g=n.grd, pr=n.pr||{}, sv=pr.s?kill:null, ps=pr.k, before=wwAl(r); const dead=[];
  if(kill){ const prot=(g===kill)!==(sv===kill)||!!(r.qk&&(r.safe||{})[kill]===r.day); if(!prot){ if(r.roles[kill]==="eld"&&!r.eh) r.eh=1; else dead.push(kill); } }
  r.clash=kill&&g===kill&&sv===kill&&dead.includes(kill)?{d:r.day,u:kill}:null;
  if(ps&&r.alive[ps]&&dead.indexOf(ps)<0) dead.push(ps);
  r.lg=g||null; r.lovDie=0; r.chDie=0; r.charm=r.lc=n.chm||null; wwKill(r,dead,"night",ps?[ps]:[]);
  const say=(r.ch||[]).filter(m=>m.c==="wolf"&&m.ts>=r.at&&m.t); wwAl(r).forEach(u=>{ if(say.length&&wwCan(r,u,"ast")) ((r.hear=r.hear||{})[u]=r.hear[u]||[]).push({d:r.day,t:say[Math.floor(Math.random()*say.length)].t}); });   /* 助理：隨機聽到一句，不記是誰說的 */
  const gone=before.filter(u=>!r.alive[u]); r.ph="day"; r.at=now; r.dl=wwDl(r,"day",now); r.v={}; r.vt={}; r.n={};
  r.hot=gone.length?gone.map(u=>({t:`${wwNm(r,u)} 被爆料・停止活動`,k:"out"})):[{t:"昨晚平安夜",k:"calm"}];
  if(r.lovDie) r.hot.push({t:`秘密戀愛曝光，${wwNm(r,r.lovDie)} 跟著停止活動`,k:"love"}); if(r.chDie) r.hot.push({t:`緋聞對象曝光，${wwNm(r,r.chDie)} 跟著停止活動`,k:"love"}); r.lovDie=0; r.chDie=0;
  r.mbox.forEach(m=>r.hot.push({t:m.t,k:"mail"})); r.mbox=[];
  wwLog(r,gone.length?`天亮了：${gone.map(u=>wwNm(r,u)).join("、")} 停止活動`:"天亮了：昨晚平安夜"); if(r.qk) qiDawn(r); if(!wwWin(r)&&r.day===1){ r.lwq={}; gone.forEach(u=>r.lwq[u]=1); if(r.cf) wwElStart(r,now); } }
function wwLampTop(r){ return null; }   /* 12/26 她：拿掉應援燈 */
function wwTally(r){ const lt=wwLampTop(r), C={}; Object.keys(r.v||{}).forEach(u=>{ const t=r.v[u]; if(!r.alive[u]||r.rev[u]||!t||t==="x"||!r.alive[t]) return; C[t]=(C[t]||0)+wwVw(r,u); }); return {C,lt}; }
function wwDay(r,now){ if(r.qk){ qgVoted(r); qiVote(r); fbEnd(r); } if(r.cp){ delete r.cp; wwLog(r,"隊長沒有交接，之後沒有隊長"); } r.pend={}; let said=0; const {C,lt}=wwTally(r); let top=null,mx=0,tie=false; Object.keys(C).forEach(t=>{ if(C[t]>mx){ mx=C[t]; top=t; tie=false; } else if(C[t]===mx) tie=true; });
  r.vr={d:r.day,v:Object.assign({},r.v),C,lt};
  if(!top||tie) wwLog(r,top?"投票平手，今天沒有人出局":"今天沒有人被投出去");
  else { const k=r.roles[top];
    if(k==="top"){ r.win="t"; r.topW=top; r.st="done"; r.endAt=now; wwLog(r,`${wwNm(r,top)} 被投出去……翻牌是話題王！黑紅也是紅`); }
    else if(k==="mk"&&!r.rev[top]){ r.rev[top]=1; wwLog(r,`${wwNm(r,top)} 翻牌：「我是忙內啦」，留下來但不能再投票`); }
    else { if(k==="eld"){ r.noAb=1; } wwKill(r,[top],"vote"); said=1; const T=wwTail(r), B=k==="bmb"&&!r.noAb?wwAl(r).filter(u=>(r.v||{})[u]===top).sort((a,b)=>((r.vt||{})[b]||0)-((r.vt||{})[a]||0)).slice(0,2):[];   /* 12/27 她：只燒最後投他的 2 個人，不然會一次清場 */
       if(B.length) wwKill(r,B,"bomb");
      wwLog(r,`${wwNm(r,top)} 被大家投出去，停止活動${k==="eld"?"（是元老前輩！公司的人全部失去能力）":""}${T}${B.length?`。他是炎上體質！最後投他的 ${B.map(u=>wwNm(r,u)).join("、")} 也跟著停止活動${wwTail(r)}`:""}`); } }
  if(!wwWin(r)){ if(said) wwLwStart(r,top,now); else wwToNight(r,now); } else if(said&&!r.gs&&!r.log.some(l=>l.fin)){ wwLog(r,`勝負已定，不留遺言${r.cp?"，隊長也不交接":""}`); r.log[r.log.length-1].fin=1; } }
/* 人事（守墓人）：天黑時知道今天被投出去的人是哪一邊（內鬼也查得出來） */
function wwHr(r){ const x=(r.out||[]).filter(o=>o.d===r.day&&o.why==="vote"&&!o.via).pop(); if(!x) return; wwAl(r).forEach(u=>{ if(wwCan(r,u,"hr")) (r.priv[u]=r.priv[u]||[]).push({d:r.day+1,t:x.u,bad:wwWolf(r,x.u),hr:1}); }); }
function wwToNight(r,now){ if(r.qk&&r.day>=QG_DAYS){ delete r.lw; r.lwq={}; r.tmo=1; wwLog(r,`${QG_DAYS} 天到了，還有爆料組沒被抓到`); qgOver(r,"w",now); return; } wwHr(r); delete r.lw; r.lwq={}; r.day++; r.ph="night"; r.at=now; r.dl=wwDl(r,"night",now); r.n={}; r.v={}; }
function wwStep(r,now){ if(!r) return false; if(r.qk) return qgStep(r,now);
  if(r.st==="wait"){ if(!r.rnd||r.seats.length<r.size) return false; if(r.seats.some(s=>s.tg)){ if(!r.fa){ r.fa=now; return r; } if(now-r.fa<90e3) return false; } return wwDeal(r); }   /* 隨機桌坐滿了：等看教學的人，最多等 90 秒 */
  if(r.st!=="on") return false; if(r.win){ wwWin(r); return r; }
  if(r.pr) return r.ph==="night"?(wwNDone(r)?(wwNight(r,now),r):false):r.el?wwElStep(r,now):!r.lw&&wwVDone(r)?(wwDay(r,now),r):false;   /* 練習桌：不看時間，做完才往下走 */
  if(r.ph==="night"){ if(now>=r.dl||(r.mode==="rt"&&wwNDone(r))){ wwNight(r,now); return r; } return false; }
  if(r.el) return wwElStep(r,now); if(r.lw){ if(now<r.lw.dl) return false; wwToNight(r,now); return r; }
  if(now>=r.dl||(r.mode==="rt"&&wwVDone(r))){ wwDay(r,now); return r; } return false; }
let wwBusy=0;
function wwTick(){ const tu=document.getElementById("wwTu"); if(tu&&(!wwRS()||wwRid()!==tu._r)) tu.remove(); if(!wwRS()) return; const id=wwRid(), r=id&&wwGet(id); document.querySelectorAll("[data-wwcd]").forEach(e=>{ e.textContent=wwCd(+e.dataset.wwcd); });
  if(!wwNet()) return;
  if(r&&r.pr&&r.st==="on"&&!r.win){ wwBotTick(r); return; }
  if(!r||wwBusy) return; const c=JSON.parse(JSON.stringify(r)); if(!wwStep(c,Date.now())) return;
  wwBusy=1; wwEdit(id,x=>wwStep(x,Date.now())).then(()=>{ setTimeout(()=>{ wwBusy=0; },2500); }); }
setInterval(wwTick,1000);
function wwCd(t){ const s=Math.max(0,Math.ceil((t-Date.now())/1000)); if(s>=3600){ const h=Math.floor(s/3600), m=Math.floor(s%3600/60); return `${h} 小時 ${m} 分`; } return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; }

/* ---------- 共用畫面零件 ---------- */
const wwImg=k=>`co/vs/ww/${k}.webp?v=${WW_V}`;
function wwCard(k,w,cls){ const R=WWR[k], nm=R?R[0]:"", fs=Math.min(w*.13,w*.62/Math.max(2,nm.replace(/\s/g,"").length));
  return `<div class="ww-cd ${cls||""}" style="width:${w}px;height:${Math.round(w*1.5)}px"><div class="ww-cf ww-bk" style="background-image:url(${wwImg("back")})"></div><div class="ww-cf ww-fr" style="background-image:url(${R?wwImg(R[2]):""})"><span class="ww-nm${WW_LT[k]?" lt":""}" style="font-size:${fs.toFixed(1)}px">${esc(nm)}</span></div></div>`; }
const wwCnt=L=>{ const C={}; L.forEach(k=>C[k]=(C[k]||0)+1); return C; };
const wwMini=(k,q)=>`<span class="ww-mc2" style="background-image:url(${wwImg(WWR[k][2])})">${q>1?`<em>${q}</em>`:""}</span>`;
const WW_X=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>`;
/* 主持人（r.mc）：不拿牌、不算人數、看得到全部；約好的開桌時間（r.openAt）：先進來坐，時間到桌主再發牌 */
const wwIsMc=r=>!!(r&&r.mc&&r.mc===wwMe());
const wwEarly=r=>!!(r.openAt&&Date.now()<r.openAt);
function wwAtTx(t){ const d=new Date(t), n=new Date(), k=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(), df=Math.round((k(d)-k(n))/864e5); return `${df===0?"今天":df===1?"明天":`${d.getMonth()+1}/${d.getDate()}`} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function wwTmAt(v){ const m=/^(\d{1,2}):(\d{2})/.exec(v||""); if(!m) return 0; const d=new Date(); d.setHours(+m[1],+m[2],0,0); if(d.getTime()<=Date.now()) d.setDate(d.getDate()+1); return d.getTime(); }
/* 12/27 她：緞帶上的字要跟著弧度、不能超出去。每個字照緞帶中線放、各自轉角度；字太多自動縮小。v：""一般／"sm"小／"r3"三顆並排的小顆／"m"主持人／"lg"長字 */
const WWRB={"":[170,24,11.5],sm:[120,18,10],r3:[102,18,10],m:[158,30,12.5],lg:[232,33,13.5]}, WWRY=[[.15,.42],[.2,.385],[.25,.41],[.3,.49],[.35,.56],[.4,.6],[.5,.625],[.6,.6],[.65,.56],[.7,.49],[.75,.41],[.8,.385],[.85,.42]];
const wwRY=t=>{ for(let i=1;i<WWRY.length;i++) if(t<=WWRY[i][0]){ const [a,b]=WWRY[i-1],[c,d]=WWRY[i], k=Math.max(0,(t-a)/(c-a)); return b+(d-b)*k; } return .42; };
function wwRib(t,v){ const [W,H,M]=WWRB[v||""], C=[...String(t)], wd=c=>/[ -~]/.test(c)?(c===" "?.34:.58):1, gap=.1, n=C.reduce((s,c)=>s+wd(c)+gap,-gap), f=Math.min(M,W*.56/n); let x=(W-n*f)/2, h=0; const X=[],Y=[],R=[];
  C.forEach(c=>{ const w=wd(c)*f, cx=x+w/2, y=(wwRY(cx/W-.03)+wwRY(cx/W)+wwRY(cx/W+.03))/3*H, a=Math.atan2((wwRY(cx/W+.05)-wwRY(cx/W-.05))*H,W*.1), dx=-w/2, dy=f*.36; X.push((cx+dx*Math.cos(a)-dy*Math.sin(a)).toFixed(2)); Y.push(y+dx*Math.sin(a)+dy*Math.cos(a)); R.push((a*180/Math.PI).toFixed(1)); x+=w+gap*f; h=(h*31+c.charCodeAt(0))%99991; });
  const tx=(d,col)=>`<text x="${X.join(" ")}" y="${Y.map(y=>(y+d).toFixed(2)).join(" ")}" rotate="${R.join(" ")}" font-size="${f.toFixed(2)}" fill="${col}" xml:space="preserve">${esc(t)}</text>`;
  return `<svg class="rb${h}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t)}">${tx(.7,"rgba(255,240,200,.6)")}${tx(0,"#4a3210")}</svg>`; }
const wwIni=n=>esc(([...String(n||"").normalize("NFKC").trim()][0]||"?").toUpperCase());
const WW_KEY=`<img src="co/vs/ww/key.webp?v=1" alt="">`;
function wwTop(title,sub,base,ex){ return `<div class="ww-top"><button class="ww-ib" data-a="back" aria-label="返回">${I.back}</button><div class="ww-tt"><b>${esc(title)}</b>${sub?`<small>${sub}</small>`:""}</div>${ex||""}<button class="ww-ib ww-i" data-a="wwInfo" aria-label="玩法">ⓘ</button></div>`; }

/* ---------- 開場（布幕拉開＋卡片翻面），每次打開 App 第一次進大廳播一次 ---------- */
const WW_OPF=["trainee","paparazzi","manager","pr","fansite","cpfan","trend"];
/* 開場的圖先載好：在綜藝頁看到節目卡時就開始載 */
function wwOpPre(){ return wwOpPre.p||(wwOpPre.p=Promise.all(["cur","val","night","back","hall","door","btn",...WW_OPF].map(n=>new Promise(z=>{ const i=new Image(); i.onload=()=>i.decode?i.decode().then(z,z):z(); i.onerror=z; i.src=n==="door"||n==="btn"||n==="cur"||n==="val"||n==="night"?`co/vs/ww/${n}.webp?v=1226`:wwImg(n); })))); }
function wwOpening(){ if(ui.wwOp||document.getElementById("wwOp")) return; ui.wwOp=1; const w=document.createElement("div"); w.id="wwOp"; w.className="wwo-w"; document.body.appendChild(w);   /* 圖還沒好之前先蓋一層跟布幕同色的底，不要露出載到一半的畫面 */
  let go=0; const f=()=>{ if(go) return; go=1; if(!wwRS()){ w.remove(); ui.wwOp=0; return; } wwOpenRun(); requestAnimationFrame(()=>requestAnimationFrame(()=>{ w.classList.add("bye"); setTimeout(()=>w.remove(),420); })); }; wwOpPre().then(f); setTimeout(f,6000); }
function wwOpenRun(){ const F=WW_OPF;
  const el=document.createElement("div"); el.id="wwOpn"; el.className="wwo"; el.innerHTML=`<div class="wwo-bg"></div><canvas class="wwo-dust"></canvas><div class="wwo-beam"></div><div class="wwo-floor"></div>
    <div class="wwo-tt"><small>THE PARTY GAME</small><h1>${esc(WW_NAME)}</h1><p>派對裡，混進了爆料組</p></div>
    <div class="wwo-deck"><div class="wwo-rig">${F.map(f=>`<div class="wwo-c"><div class="wwo-fl"><div class="wwo-f bk" style="background-image:url(${wwImg("back")})"></div><div class="wwo-f fr" style="background-image:url(${wwImg(f)})"><i></i></div></div></div>`).join("")}</div></div>
    <div class="wwo-cur l"></div><div class="wwo-cur r"></div><div class="wwo-val"></div><button class="wwo-go">進入派對</button><button class="wwo-skip" aria-label="略過">略過</button>`;
  document.body.appendChild(el); const C=[...el.querySelectorAll(".wwo-c")], N=C.length, SN=7, rig=el.querySelector(".wwo-rig");
  el.querySelectorAll(".wwo-cur").forEach(cu=>{ for(let j=0;j<SN;j++){ const s=document.createElement("s"); s.style.left=(j/SN*100)+"%"; s.style.width=(100/SN+.6)+"%"; s.style.backgroundPosition=(j/(SN-1)*100)+"% 0"; s.style.zIndex=j; s.style.transitionDelay=((SN-1-j)*.07)+"s"; s.dataset.j=j; cu.appendChild(s); } });
  C.forEach(c=>{ c._f=0; });
  const fan=o=>C.forEach((c,i)=>{ const k=i-(N-1)/2; c.style.zIndex=o?10+N-Math.round(Math.abs(k)*2)+(k>0?0:1):i; c.style.transform=o?`translate(${k*23}px,${Math.abs(k)*12}px) rotate(${k*8}deg)`:"translate(0,0)"; c.firstChild.style.transform=`perspective(700px) rotateY(${c._f?180:0}deg)`; });
  fan(0); const T=[]; const at=(ms,f)=>T.push(setTimeout(f,ms));
  at(500,()=>{ el.classList.add("open"); el.querySelectorAll(".wwo-cur s").forEach(s=>{ const j=+s.dataset.j, f=.19, nx=j*f*(1-.04*(SN-1-j)); s.style.transform=`translateX(${(nx-j)*100}%) scaleX(${f*1.25})`; }); });
  at(2800,()=>fan(1)); C.forEach((c,i)=>at(3600+i*160,()=>{ c._f=1; fan(1); }));
  let gx=0,gy=0,cx=0,cy=0,user=0,live=1; const pm=e=>{ user=performance.now(); gx=e.clientX/innerWidth*2-1; gy=e.clientY/innerHeight*2-1; }; addEventListener("pointermove",pm);
  const t0=performance.now(); (function loop(){ if(!live) return; const t=(performance.now()-t0)/1000; let tx=gx,ty=gy; if(performance.now()-user>2500){ tx=Math.sin(t*.4)*.55; ty=Math.sin(t*.6)*.35; } cx+=(tx-cx)*.08; cy+=(ty-cy)*.08; rig.style.transform=`rotateX(${(-cy*9).toFixed(2)}deg) rotateY(${(cx*13).toFixed(2)}deg)`; el.style.setProperty("--sx",(60-cx*60).toFixed(1)+"%"); requestAnimationFrame(loop); })();
  const cv=el.querySelector("canvas"), x=cv.getContext("2d"), dp=Math.min(2,devicePixelRatio||1); let W,H,P; const rs=()=>{ W=cv.width=innerWidth*dp; H=cv.height=innerHeight*dp; P=Array.from({length:55},()=>({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*2+.6)*dp,v:Math.random()*.25+.05,a:Math.random()*.5+.15,p:Math.random()*6})); }; rs();
  (function dr(){ if(!live) return; x.clearRect(0,0,W,H); const t=performance.now()/1000; P.forEach(p=>{ p.y-=p.v*dp; p.x+=Math.sin(t+p.p)*.15; if(p.y<-10) p.y=H+10; x.fillStyle=`rgba(225,235,255,${(p.a*(.6+.4*Math.sin(t*1.5+p.p))).toFixed(3)})`; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); }); requestAnimationFrame(dr); })();
  const close=fast=>{ T.forEach(clearTimeout); el.classList.add("bye"); setTimeout(()=>{ live=0; removeEventListener("pointermove",pm); el.remove(); },fast?200:900);
    if(!fast){ C.forEach(c=>{ c._f=0; }); fan(0); setTimeout(()=>C.forEach((c,i)=>{ c.style.transform=`translate(0,${-700-i*10}px) rotate(${(i-3)*20}deg)`; }),350); } };
  el.querySelector(".wwo-go").onclick=()=>close(0); el.querySelector(".wwo-skip").onclick=()=>close(1); }

/* ---------- 大廳（走廊，每一桌是一扇門） ---------- */
function wwLobby(base){ const me=wwMe(), cfg=wwCfg(), R0=wwRooms().sort((a,b)=>(a.seats.some(s=>s.u===me)?-1:0)-(b.seats.some(s=>s.u===me)?-1:0)||({wait:0,on:1,done:2}[a.st]-{wait:0,on:1,done:2}[b.st])||b.ts-a.ts);
  wwOpening();
  const R=R0.filter(r=>!r.pr||(r.host===me&&r.st==="on"));   /* 12/27 她：打完的練習不要顯示；練習桌只有自己看得到（沒打完的可以回去接著打） */
  const door=r=>{ const my=r.pr&&r.host===me, rk=my&&r.roles&&WWR[r.roles[me]]?WWR[r.roles[me]][0]:"", et=new Date(r.endAt||r.up||r.ts), mine=r.seats.some(s=>s.u===me)||wwIsMc(r), st=r.st==="wait"?(wwEarly(r)?`${wwAtTx(r.openAt)}・${r.seats.length}/${r.size}`:`等人中 ${r.seats.length}/${r.size}`):r.st==="on"?`第 ${r.day} 天・${r.ph==="night"?"夜晚":"白天"}`:(r.win==="g"?"公司贏了":r.win==="w"?"爆料組贏了":r.win==="p"?"推坑王贏了":"話題王贏了");
    return `<button class="ww-door${mine?" mine":""} ${r.st}" data-a="uniGo" data-v="${base}&s=ww&r=${r.id}"><img src="co/vs/ww/door.webp?v=1226" alt=""><b>${my?(r.st==="on"?"繼續練習":`練習・${rk}`):esc(r.name)}</b><small>${my?(r.st==="on"?`${rk}・${st}`:`${st}・${et.getHours()}:${String(et.getMinutes()).padStart(2,"0")}`):(wwEarly(r)&&r.st==="wait"?"":(r.pr?"練習":r.qk?"短局":r.mode==="rt"?"即時局":"慢速局")+"・")+st}</small>${mine&&!r.pr?`<em>${wwIsMc(r)?"你是主持人":"你在這桌"}</em>`:""}</button>`; };
  return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"派對狼人殺",base,wwAdm()?`<button class="ww-ib ww-set" data-a="wwSet" aria-label="派對設定">${WW_KEY}</button>`:"")}
    <div class="ww-lh"><h1>今晚的派對</h1><p>每一扇門是一桌，點門進去</p></div>
    ${wwCanOpen()?`<div class="ww-act lb">${wwLive()&&cfg.rnd!==false?`<button class="wwg-btn" data-a="wwRnd">隨機配對</button>`:""}<button class="wwg-btn" data-a="wwNew">開一桌</button></div>`:""}
    <div class="ww-act prac"><button class="wwg-rib" data-a="wwPrac">${wwRib("自己練習")}</button>${qgCan()?`<button class="wwg-rib" data-a="qgNew">${wwRib("短局 10 分鐘")}</button>`:""}</div>
    ${R.length?`<div class="ww-doors">${R.map(door).join("")}</div>`:`<p class="ww-empty">${wwCanOpen()?"現在還沒有人開桌，你可以開第一桌":"現在還沒有派對，等主持人開桌。可以先自己練習"}</p>`}
    <div style="height:40px"></div></main>`; }

/* 派對設定（只有管理員）：大廳右上角的鑰匙點開 */
function wwSetSheet(){ const c=wwCfg(), lv=wwLive(), el=document.getElementById("wwSheet")||document.createElement("div"); el.id="wwSheet"; el.className="ww-sh";
  const sw=(k,on,t,d)=>`<button class="ww-sr" role="switch" aria-checked="${on}" data-a="wwCfg" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><i class="ww-sw ${on?"on":""}"></i></button>`;
  el.innerHTML=`<div class="ww-shc ww-nw ww-stg"><button class="ww-sx" data-a="wwShX" aria-label="關閉">${WW_X}</button><h3>派對設定</h3>${sw("off",lv,"開放給大家",lv?"所有人都看得到、可以開桌":"現在只有管理員和試玩名單看得到")}${sw("rnd",c.rnd!==false,"隨機配對","讓沒揪團的人也能湊一桌")}${sw("qk",c.qk===true,"短局開放給大家",c.qk===true?"大家都可以開短局":"現在只有管理員能開")}${lv?"":`<button class="ww-sr" data-a="wwTl"><span><b>試玩名單</b><small>收起來的時候，他們還是玩得到</small></span><em>${wwTlL().length} 人 ›</em></button>`}</div>`;
  if(!el.parentNode) document.body.appendChild(el); }
/* 試玩名單：勾到的人就看得到節目，不用開放給全部的人 */
const wwTlL=()=>(wwCfg().tl||[]);
function wwPeople(adm){ return Object.entries(ACCOUNTS).filter(([e,a])=>e!==DEMO_FAN&&a&&(adm||a.role!=="admin")&&!/^try_/.test(acctUser(e))).map(([e,a])=>{ const m=a.member&&MEMBERS[a.member]&&MEMBERS[a.member].name, k=(S.get(K.nicks,{})||{})[e], n=m||k||a.name||acctUser(e); return {e:String(e).toLowerCase(),n,art:!!(m&&a.role==="artist"),u:[...new Set([k,a.name,acctUser(e)].filter(x=>x&&x!==n))].join("・")}; }); }
function wwPickSheet(title,act,T,L){ const el=document.createElement("div"); el.id="wwSheet"; el.className="ww-sh"; L.sort((a,b)=>T.has(b.e)-T.has(a.e)||a.n.localeCompare(b.n));
  el.innerHTML=`<div class="ww-shc ww-tl"><button class="ww-sx" data-a="wwShX" aria-label="關閉">${WW_X}</button><h3>${title}</h3><input class="ww-tq" placeholder="搜尋名字或帳號"><div class="ww-tll">${L.map(x=>`<button data-a="${act}" data-u="${esc(x.e)}" data-q="${esc((x.n+" "+x.u).toLowerCase())}" class="${T.has(x.e)?"on":""}"><span><b>${esc(x.n)}</b><small>${esc(x.u)}</small></span><i></i></button>`).join("")}</div></div>`;
  const o=document.getElementById("wwSheet"); if(o) o.remove(); document.body.appendChild(el); el.querySelector(".ww-tq").oninput=e=>{ const q=e.target.value.trim().toLowerCase(); el.querySelectorAll(".ww-tll button").forEach(b=>b.style.display=!q||b.dataset.q.includes(q)?"":"none"); }; }
function wwTlSheet(){ wwPickSheet("試玩名單","wwTlT",new Set(wwTlL()),wwPeople()); }
/* 拉人：桌主（管理員）直接把人放到位子上，順便加進試玩名單、手機推播通知他 */
const wwCanPull=r=>!!(r&&r.st==="wait"&&!r.rnd&&r.host===wwMe()&&wwAdm());
const wwPullT=r=>`拉人進來 ${r.seats.length} / ${r.size}`;
function wwPullSheet(){ const r=wwGet(wwRid()); if(!wwCanPull(r)) return; wwPickSheet(wwPullT(r),"wwPlT",new Set(r.seats.map(s=>s.u)),wwPeople(1).filter(x=>x.e!==wwMe())); }
function wwPush(r,us,text){ try{ const P=wwPeople(1), G={a:[],f:[]}; us.filter(u=>u&&u!==wwMe()).forEach(u=>{ const x=P.find(p=>p.e===u); G[x&&x.art?"a":"f"].push(u); });
  [["a","#/artist?tab=foc&p=show"],["f","#/fan/core?p=show"]].forEach(([k,h])=>{ if(G[k].length) feedPush({kind:"system",text,ptitle:WW_NAME,path:`${h}&s=ww&r=${r.id}`},"us:"+G[k].join(",")); }); }catch(e){} }
/* 開一桌 */
/* 每種身分最多幾張：狗仔 4、練習生不限（但總數不能超過人數）、其他都只能 1 張 */
const wwMaxOf=k=>k==="trn"?99:k==="pap"?4:1;
function wwNewSheet(){ const d=ui.wwD||(ui.wwD={name:wwMyName()+" 的派對",mode:"rt",size:8,set:WW_PRE[8].split(" "),cus:0,mc:0,at:0,tm:"21:00",cap:1}), C=wwCnt(d.set), df=d.size-d.set.length;
  const el=document.getElementById("wwSheet")||document.createElement("div"), old=el.querySelector(".ww-shc"), y=old?old.scrollTop:0; el.id="wwSheet"; el.className="ww-sh";
  el.innerHTML=`<div class="ww-shc ww-nw"><button class="ww-sx" data-a="wwShX" aria-label="關閉">${WW_X}</button><h3>開一桌</h3>
    <input class="ww-nmi" id="wwNm" maxlength="16" aria-label="桌名" value="${esc(d.name)}">
    <div class="ww-rw"><span>節奏</span><div class="ww-tx"><button class="${d.mode==="rt"?"on":""}" data-a="wwD" data-k="mode" data-v="rt">即時 30 分鐘</button><button class="${d.mode==="slow"?"on":""}" data-a="wwD" data-k="mode" data-v="slow">慢速 一天一夜</button></div></div>
    <div class="ww-rw"><span>人數</span><div class="ww-num"><button data-a="wwD" data-k="size" data-v="-1" aria-label="少一人" ${d.size<=6?"disabled":""}>−</button><b>${d.size} 人</b><button data-a="wwD" data-k="size" data-v="1" aria-label="多一人" ${d.size>=12?"disabled":""}>＋</button></div></div>
    <div class="ww-rw"><span>我要</span><div class="ww-tx"><button class="${d.mc?"":"on"}" data-a="wwD" data-k="mc" data-v="0">一起玩</button><button class="${d.mc?"on":""}" data-a="wwD" data-k="mc" data-v="1">當主持人</button></div></div>
    <div class="ww-rw"><span>隊長（警長）</span><div class="ww-tx"><button class="${d.cap?"on":""}" data-a="wwD" data-k="cap" data-v="1">有</button><button class="${d.cap?"":"on"}" data-a="wwD" data-k="cap" data-v="0">沒有</button></div></div>
    <div class="ww-rw"><span>開始</span><div class="ww-tx"><button class="${d.at?"":"on"}" data-a="wwD" data-k="at" data-v="0">人到齊</button><button class="${d.at?"on":""}" data-a="wwD" data-k="at" data-v="1">約時間</button>${d.at?`<input type="time" id="wwTm" aria-label="開始時間" value="${esc(d.tm)}">`:""}</div></div>
    <div class="ww-hd"><span>身分${d.cus?` <em>${d.set.length} / ${d.size} 張</em>`:""}</span><button data-a="wwD" data-k="cus" data-v="${d.cus?0:1}">${d.cus?"用推薦組合":"自己選 ›"}</button></div>
    ${d.cus?`<div class="ww-cg pick">${wwKeys().map(k=>`<div class="${C[k]?"":"no"}${d.fo===k?" fo":""}"><button data-a="wwD" data-k="r" data-r="${k}" data-v="1" aria-label="${WWR[k][0]}">${wwMini(k,0)}${WWR[k][0]}</button>${C[k]?`<em class="q">${C[k]}</em><button class="mn" data-a="wwD" data-k="r" data-r="${k}" data-v="-1" aria-label="少一張${WWR[k][0]}"><i>−</i></button>`:""}</div>`).join("")}</div>`
      :`<div class="ww-cg">${Object.keys(C).map(k=>`<div class="${d.fo===k?"fo":""}"><button data-a="wwD" data-k="fo" data-r="${k}" aria-label="${WWR[k][0]}">${wwMini(k,C[k])}${WWR[k][0]}</button></div>`).join("")}</div>`}
    <div class="ww-nb"><p class="ww-int">${d.fo?`<b>${WWR[d.fo][0]}<i class="${WWR[d.fo][1]}">${WW_FAC[WWR[d.fo][1]]}</i></b>${wwTx(d.fo)}`:"點牌看介紹"}</p>${d.msg?`<p class="ww-wn">${d.msg}</p>`:""}<button class="wwg-btn" data-a="wwCreate" ${df?"disabled":""}>${df>0?`還差 ${df} 張`:df<0?`多了 ${-df} 張`:"開桌"}</button></div></div>`;
  if(!el.parentNode) document.body.appendChild(el); el.querySelector(".ww-shc").scrollTop=y; }
function wwRoomNew(o){ const id="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,5); return Object.assign({id,ts:Date.now(),host:wwMe(),st:"wait",seats:[{u:wwMe(),n:wwMyName(),in:1}],ch:[]},o); }

/* ---------- 一桌 ---------- */
function wwRoom(base,id){ const r=wwGet(id); if(!r) return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"",base)}<p class="ww-empty">這一桌找不到了，可能已經散場</p></main>`;
  if(r.st!=="wait"&&!(/^(on|done)$/.test(r.st)&&r.roles&&r.day)) return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"",base)}<p class="ww-empty">這桌已經解散了</p><div class="ww-act lb"><button class="wwg-btn" data-a="wwQuit">回大廳</button></div></main>`;
  if(r.st!=="wait"&&document.getElementById("wwTu")) return `<main class="page ww wwq"><div class="ww-bg" style="background-image:url(${wwImg("night")})"></div></main>`;   /* 教學還沒看完：先不翻牌、不播動畫 */
  if(r.pr&&r.st==="on"&&r.host===wwMe()&&!wwTutSeen(r.id)&&(r.easy||!wwVet())){ setTimeout(()=>{ if(wwRid()===r.id&&!document.getElementById("wwTu")) wwTut(r.id); },30); return `<main class="page ww wwq"><div class="ww-bg" style="background-image:url(${wwImg("night")})"></div></main>`; }
  return r.st==="wait"?wwWait(base,r):wwGame(base,r); }
/* 12/26 她：返回不能回到上一步／已經解散的桌子 → 返回只往外走：桌子→大廳→地圖（12/29 搬到 HOTEL，以前是綜藝頁），不照瀏覽順序倒退 */
const wwLobH=()=>location.hash.replace(/&r=.*/,"");
function wwUp(){ const w=document.getElementById("wwSheet"); if(w){ wwShClose(w); return; } navBackTo(wwRid()?wwLobH():/^#\/artist/.test(location.hash)?"#/artist?tab=foc":"#/fan?tab=core"); }
/* 牌桌和大廳之間換頁不要淡入（後面的地圖會透出來閃一下，12/27 0027 拍到兩次）；第一次從外面進來照舊 */
{ let was=wwRS(); const R=document.documentElement, on=()=>R.classList.toggle("ww-on",wwRS()); let rid=wwRid(); addEventListener("hashchange",()=>{ const now=wwRS(), id=wwRid(); if(id!==rid){ rid=id; ["wwRv","wwDw"].forEach(k=>{ const x=document.getElementById(k); if(x) x.remove(); }); }   /* 離開這桌：身分牌、天亮公布不要留在大廳上 */ if(!now) R.classList.remove("ww-on"); else if(was) R.classList.add("ww-on"); else setTimeout(on,900); was=now; },true); setTimeout(on,900); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="back"]'); if(!t||!wwRS()||!t.closest(".ww")) return; e.stopImmediatePropagation(); e.preventDefault(); wwUp(); },true);
/* 被拉進來的人第一次打開這桌：記一筆「進來了」，桌主才知道誰真的到了 */
function wwCameIn(r){ const me=wwMe(), k=ui.wwIn=ui.wwIn||{}, s=r.seats.find(x=>x.u===me); if(!s||s.in||Date.now()-(k[r.id]||0)<15e3) return; k[r.id]=Date.now(); wwEdit(r.id,x=>{ const q=x&&x.st==="wait"&&x.seats.find(y=>y.u===me); if(!q||q.in) return false; q.in=1; return x; }).catch(()=>{}); }
function wwWait(base,r){ setTimeout(()=>{ wwCameIn(r); wwTutOnce(r); },300); const nin=r.rnd?0:r.seats.filter(s=>!s.in).length, me=wwMe(), mine=r.seats.some(s=>s.u===me), host=r.host===me, full=r.seats.length>=r.size, R=Object.keys(wwCnt(r.set)), L=(r.ch||[]).filter(m=>m.c==="pub").slice(-60);
  wwStick("wwQm");
  const mc=wwIsMc(r), ey=wwEarly(r), n=r.seats.length;
  const go=!mine&&!mc&&!(host&&full)?(full?"":`<button class="wwg-btn" data-a="wwJoin">坐下</button>`):r.qk?(host?`<button class="wwg-btn" data-a="qgNow">${n>=r.size&&!nin?"開始":"電腦補位開始"}</button><button class="wwg-rib" data-a="qgWait">${wwRib("再等 5 分鐘")}</button>`:""):host&&!r.rnd&&full?`<button class="wwg-btn" data-a="wwStart">${ey?"提早開始":"開始發牌"}</button>`:host&&!r.rnd&&n>=6&&!ey?`<button class="wwg-btn" data-a="wwStartN">${n} 人先開始</button>`:"";
  return `<main class="page ww wwq"><div class="ww-bg" style="background-image:url(${wwImg("night")})"></div>
    <div class="wwq-top"><button class="wwg-ib" data-a="back" aria-label="返回">${I.back}</button><b>${esc(r.name)}</b><button class="wwg-ib" data-a="wwMore" aria-label="更多"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></div>
    <h1>${full?(r.rnd?"馬上發牌":nin?`${nin} 人還沒進來`:ey?"人到齊了":host?"人到齊了":r.mc?"等主持人開始":"等桌主開始"):`還差 ${r.size-n} 人`}</h1>${r.qk&&r.fa?`<p class="wwq-sb"><span data-wwcd="${r.fa}">${wwCd(r.fa)}</span> ${r.want||r.seats.filter(s=>s.in).length>1?"後沒坐滿，電腦補位":"・先等人來"}</p>`:""}${ey||r.mc?`<p class="wwq-sb">${[ey?`${wwAtTx(r.openAt)} 開始`:"",r.mc?(mc?"你是主持人":`主持人 ${esc(r.mcn||"")}`):""].filter(Boolean).join("・")}</p>`:""}
    <div class="wwq-g${r.size>8?" sm":""}">${Array.from({length:r.size},(_,i)=>{ const s=r.seats[i]; return s?`<div class="${s.u===me?"me":""}${!r.rnd&&!s.in?" wnin":""}"><span class="wwq-f"><u>${wwIni(s.n)}</u></span><b>${esc(s.n)}</b>${!r.rnd&&!s.in?"<small>還沒進來</small>":s.tg?"<small>看教學中</small>":s.u===r.host&&!r.rnd?"<small>桌主</small>":""}</div>`:wwCanPull(r)?`<button class="em pl" data-a="wwPl" aria-label="拉人進來"><span class="wwq-f"><u></u></span><i>＋</i></button>`:`<div class="em" aria-label="空位"><span class="wwq-f"><u></u></span></div>`; }).join("")}</div>
    ${go?`<div class="wwq-go">${go}</div>`:""}
    <button class="wwq-rl" data-a="wwInfo" data-v="tb"><span>${r.qk?"短局":r.mode==="rt"?"即時局":"慢速局"}・這桌的身分</span><span class="wwq-sk${R.length>6?" mn":""}">${R.map(k=>wwMini(k,0)).join("")}</span></button>
    <div class="wwc-m" id="wwQm"><div class="wwc-i">${L.length?wwRows(r,me,L.map(m=>({ts:m.ts,m}))):`<p class="wwc-s">${ey?"時間到之前，可以先在這裡聊天、看身分介紹":"還沒有人說話"}</p>`}</div></div>
    ${wwInp("pub")}</main>`; }
/* 右上角「⋯」：玩法、離開（解散收在這裡，才不會誤按） */
function wwMore(){ const r=wwGet(wwRid()); if(!r) return; const me=wwMe(), mine=r.seats.some(s=>s.u===me), el=document.createElement("div"); el.className="ww-sh"; el.id="wwSheet";
  el.innerHTML=`<div class="ww-shc ww-mo"><button data-a="wwInfo">玩法說明</button>${wwIsMc(r)?`<button class="bad" data-a="wwLeave">解散這桌</button>`:mine?`<button class="bad" data-a="wwLeave">${r.seats.length===1&&!r.mc?"解散這桌":"離開這桌"}</button>`:""}${wwAdm()&&r.st==="wait"&&!r.rnd&&!r.mc&&r.host!==me?`<button data-a="wwHost">我來當桌主</button>`:""}${(wwAdm()||r.host===me)&&!wwIsMc(r)&&r.st==="wait"&&!(mine&&r.seats.length===1&&!r.mc)?`<button class="bad" data-a="wwGone">解散這桌</button>`:""}<button class="x" data-a="wwShX">取消</button></div>`; const o=document.getElementById("wwSheet"); if(o) o.remove(); document.body.appendChild(el); }

/* 第一次看到這桌開始：翻卡看自己的身分 */
function wwRevealOnce(r){ const me=wwMe(); if(r.st!=="on"||!r.seats.some(s=>s.u===me)) return; const k0="hc_ww_seen"; let o={}; try{ o=JSON.parse(localStorage.getItem(k0)||"{}")||{}; }catch(e){} if(o[r.id]) return; o[r.id]=1; try{ localStorage.setItem(k0,JSON.stringify(o)); }catch(e){} wwShowCard(r.roles[me],true); }
function wwShowCard(k,first){ if(document.getElementById("wwRv")) return; const w=Math.min(230,innerWidth*.58), el=document.createElement("div"); el.id="wwRv"; el.className="ww-rv";
  el.innerHTML=`<div class="ww-rvi"><small>${first?"發牌了，這是你的身分":"你的身分"}</small><div class="ww-rvc">${wwCard(k,w,"")}</div><div class="ww-rvt"><b>${WWR[k][0]}</b><i class="fc ${WWR[k][1]}">${WW_FAC[WWR[k][1]]}</i><p>${wwTx(k)}</p></div><button class="wwg-btn">記住了</button><p class="ww-sm">別讓別人看到你的手機</p></div>`;
  document.body.appendChild(el); setTimeout(()=>el.classList.add("in"),30); setTimeout(()=>el.querySelector(".ww-cd").classList.add("fr-on"),first?700:120); el.querySelector("button").onclick=()=>{ el.classList.remove("in"); setTimeout(()=>{ el.remove(); const r=first&&qgRoom(); if(r) qiShow(r); },350); }; }

/* 玩法說明：一次看一張牌，左右滑 */
/* 12/26 她：「要把玩法寫出來，我自己玩也看不懂」「把狼人殺術語寫進去，但不能跟我們的玩法有不一樣的說辭，融合」
   → 主詞一律用我們的（公司／爆料組／爆料／停止活動），旁邊配狼人殺的說法；跟一般狼人殺不同的地方要寫清楚 */
const WW_WK={ceo:"派西維爾",fak:"莫甘娜",pap:"狼人",edi:"狼王",bty:"狼美人",lek:"白狼王",mol:"隱狼",man:"預言家",pr:"女巫",grd:"守衛",fs:"獵人",cp:"丘比特",mk:"白痴",law:"騎士",bmb:"炸彈人",eld:"長老",ast:"小女孩",hr:"守墓人",trn:"平民",top:"小丑",psh:"吹笛者",wf:"野孩子"};
const wwTx=k=>QG_TX[k]&&(qgRoom()||WW_OFF[k])?QG_TX[k]:`狼人殺的${WW_WK[k]}。${WWR[k][3]}`;
const WW_HOW=[
  ["在玩什麼","",[["","娛樂圈版的狼人殺。爆料組（狼人）混在公司（好人）裡面，只有爆料組知道彼此是誰。公司靠聊天和投票，把他們找出來"]]],
  ["一輪怎麼走","",[["1 天黑","爆料組選一個人爆料（刀人），有能力的人用能力，其他人等天亮"],["2 天亮","熱搜公布昨晚誰停止活動（出局）。沒有人出局就是平安夜"],["第一天","先選隊長（警長）。想當的人參選（上警），其他人投票"],["3 討論","說你懷疑誰、為什麼。大家同時打字，不用輪流發言"],["4 投票","按「去投票」選一個人。最高票的出局，留下遺言。平手就沒有人出局"],["5 再天黑","一直重複，到有一邊贏"]]],
  ["怎麼贏","",[["公司","把爆料組全部抓出來"],["爆料組","人數追上其他人（一樣多就贏）"],["自己一國","各有各的贏法，看牌上寫的"]]],
  ["隊長和遺言","",[["隊長","就是警長，投票時一票算 1.5 票"],["隊長出局","可以交給別人，或不交（撕警徽）"],["遺言","第一晚出局的人、被投票出局的人，可以留最後一段話"]]],
  ["我們的詞","",[["公司","好人陣營"],["爆料組","狼人陣營"],["爆料","狼人刀人"],["停止活動","出局"],["撤稿","解藥，救今晚被爆料的人"],["反爆料","毒藥，讓一個人出局"],["隊友密談","狼人晚上討論"]]],
  "ROLES",
  ["聊天會聽到的","",[["上警","參選隊長"],["跳身分","說出自己是什麼身分，可以說謊"],["金水","經紀人查過，不是爆料組的人"],["查殺","經紀人查到，是爆料組的人"],["銀水","危機公關撤稿救過的人"],["同守同救","保鏢和危機公關救到同一個人，會互相抵銷，他還是出局"],["悍跳","爆料組假裝自己是經紀人"],["歸票","大家說好一起投同一個人"]]],
  ["跟一般狼人殺不同","",[["匿名爆料","每人每天可以寫一則，可真可假，隔天早上跟熱搜一起出現"]]],
  ["不知道說什麼","",[["可以問","你是什麼身分？你懷疑誰？為什麼投他？"],["可以看","誰都不講話、誰一直帶大家投同一個人、誰講的話前後不一樣"]]],
  ["出局之後","",[["","可以留下來看戰況，看得到每個人的身分，但不能說話。不要私下告訴還在玩的人"]]]];
/* 每個身分：晚上做什麼、白天怎麼玩 */
const WW_DO={
  pap:["選一個人爆料。先按「隊友密談」，跟隊友講好選同一個","假裝自己是練習生，也可以悍跳經紀人"],
  edi:["跟狗仔一起選一個人爆料","被投票出局時，可以再帶走一個人，別忘了選"],
  lek:["跟狗仔一起選一個人爆料","快被抓到時，白天按「自爆刪帳號」，帶走一個人，然後直接天黑"],
  bty:["先跟狗仔一起選一個人爆料，再選一個人傳緋聞。不能連兩晚選同一個","你出局的時候，昨晚傳緋聞的人會跟著出局。挑對公司最重要的人"],
  mol:["沒有事，先藏好。你看得到隊友是誰，他們不知道有你。隊友都出局後，換你選人爆料","經紀人查你會顯示公司的人，等於自帶金水。悄悄幫隊友帶風向"],
  man:["選一個人，馬上知道他是不是爆料組","查到爆料組（查殺）就帶大家投他。太早跳身分，晚上容易被爆料"],
  pr:["等爆料組選完，你會看到誰被爆料。「撤稿」（解藥）救他，「反爆料」（毒藥）讓你選的人出局。一晚用一瓶，整場各一次","不確定就先留著，沒有一定要用"],
  grd:["選一個人保護，今晚他被爆料也不會出局。可以保護自己，不能連兩晚選同一個","如果危機公關也撤稿救他，會互相抵銷，他還是會出局（同守同救）"],
  fs:["沒有事，等天亮","你有一把槍：被爆料或被投出去時，可以帶走一個人，選你最懷疑的那個。被反爆料出局就不能開槍"],
  cp:["只有第一晚：選兩個人湊成一對，一個出局，另一個也會出局。可以選自己","知道誰跟誰是一對，看他們會不會互相幫忙"],
  mk:["沒有事，等天亮","被大家投出去也不會出局，可以繼續聊天，但不能再投票"],
  law:["沒有事，等天亮","整場一次，白天按「提告」選一個人。他是爆料組就出局、直接天黑，不是的話換你出局"],
  bmb:["沒有事，等天亮","被投出去時，最後投你的 2 個人跟著出局。想辦法讓爆料組來投你，別讓公司的人投你"],
  eld:["沒有事，等天亮。第一次被爆料不會出局","別被大家投出去，不然公司的人全部失去能力"],
  ast:["沒有事，等天亮。早上會看到爆料組昨晚密談的其中一句，不會寫是誰說的","用那句話去推是誰。他們沒聊天就聽不到"],
  hr:["不用選。天黑後，牌下面會寫昨天被投出去的人是公司的，還是爆料組","內鬼騙得過經紀人，騙不過你。知道投錯人了，就回頭看是誰一直帶大家投他"],
  trn:["沒有事，等天亮","你的武器是聊天和投票，多問、多看誰怪怪的"],
  top:["沒有事，等天亮","你要讓大家把你投出去，投出去你就自己贏。演得可疑，但不要太明顯"],
  psh:["選兩個人推坑","還在場上的人全部被你推坑，你就自己贏。低調一點，活久一點"],
  wf:["只有第一晚：選一個本命，他贏你就贏","幫本命活下去。他要是出局，你會脫粉回踩，加入爆料組"]};
function wwHowHtml(r){ const me=wwMe(), k=r&&r.st==="on"&&r.roles&&r.roles[me], mc=r&&wwIsMc(r), rs=r&&r.set?Object.keys(wwCnt(r.set)):wwKeys(), qk=r&&r.qk, S=(qk?[QG_HOW,QI_HOW,...WW_HOW.filter(QG_WHOW)]:WW_HOW).map(x=>x==="ROLES"?[r&&r.set?"這桌的身分對照":"身分對照","",rs.map(q=>[WWR[q][0],qk&&q==="man"?"梅林":qk&&q==="mol"?"莫德雷德":WW_WK[q]])]:r&&r.cap===0?[x[0],"",x[2].filter(h=>!/^(隊長|隊長出局|上警|第一天)$/.test(h[0]))]:x), sec=x=>`<section><h3>${x[0]}</h3>${x[2].map(h=>h[0]?`<div><b>${h[0]}</b><span>${h[1]}</span></div>`:`<p>${h[1]}</p>`).join("")}</section>`;
  if(k){ const W=wwWolf(r,me), f=WWR[k][1], tn=W&&f!=="w"; const DO=qk&&QG_DO[k]||WW_DO[k]; S.unshift([`你是${WWR[k][0]}（${qk&&k==="man"?"梅林":WW_WK[k]}）・${W?"爆料組":WW_FAC[f]}`,"",[["晚上",tn?"你的本命出局了，你加入爆料組，跟他們一起選人爆料":DO[0]],["白天",tn?"別讓大家發現你換邊了":DO[1]]]]); }
  else if(mc) S.unshift(["你是主持人","",[["看","標題下面寫在等誰，等他就好"],["說","畫面給你台詞，按「說」發出去"],["不要說","每個人的身分只有你看得到，不要講出來"]]]);
  return `<div class="ww-how">${S.map(sec).join("")}</div>`; }
function wwInfo(tab){ const r=wwRS()&&wwRid()?wwGet(wwRid()):null, set=r&&r.set?Object.keys(wwCnt(r.set)):null; if(tab==="tb"&&!set) tab="how";
  const T=[...(set?[["tb","這桌"]]:[]),["how","怎麼玩"],["w","爆料組"],["g","公司"],["t","自己一國"]], L=tab==="tb"?set:wwKeys().filter(k=>WWR[k][1]===tab);
  const w=Math.round(Math.min(236,innerWidth*.6,(innerHeight-370)/1.5)), el=document.createElement("div"); el.id="wwSheet"; el.className="ww-if";
  el.innerHTML=`<div class="ww-bg" style="background-image:url(${wwImg("night")})"></div><div class="ww-ift"><h2>玩法說明</h2><button class="ww-sx" data-a="wwShX" aria-label="關閉">${WW_X}</button></div>
    <div class="ww-tb">${T.map(t=>`<button class="${t[0]===tab?"on":""}" data-a="wwInfo" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>
    ${tab==="how"?wwHowHtml(r)
      :`<div class="ww-car" style="padding:0 calc(50% - ${w/2}px)">${L.map(k=>`<div class="ww-ci" style="width:${w}px">${wwCard(k,w,"fr-on")}</div>`).join("")}</div><p class="ww-ds2"></p><div class="ww-dot">${L.length>1?L.map(()=>"<i></i>").join(""):""}</div>`}`;
  const o=document.getElementById("wwSheet"); if(o) o.remove(); document.body.appendChild(el);
  const car=el.querySelector(".ww-car"); if(!car) return; const C=[...car.children], ds=el.querySelector(".ww-ds2"), dt=[...el.querySelectorAll(".ww-dot i")]; let cur=-1;
  const up=()=>{ const st=w+26, x=car.scrollLeft/st; C.forEach((c,i)=>{ const d=Math.min(1,Math.abs(i-x)); c.style.transform=`scale(${(1-d*.12).toFixed(3)})`; c.style.opacity=(1-d*.5).toFixed(3); }); const n=Math.max(0,Math.min(L.length-1,Math.round(x))); if(n!==cur){ cur=n; ds.textContent=wwTx(L[n]); dt.forEach((e,i)=>e.classList.toggle("on",i===n)); } };
  car.addEventListener("scroll",up,{passive:true}); ["touchstart","touchmove"].forEach(v=>car.addEventListener(v,e=>e.stopPropagation(),{passive:true}));   /* 滑牌時不要觸發整頁的返回手勢 */
  C.forEach((c,i)=>c.addEventListener("click",()=>car.scrollTo({left:i*(w+26),behavior:"smooth"}))); up(); }

function wwPage(base){ if(!wwSee()) return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"",base)}<p class="ww-empty">派對還沒開始，敬請期待</p></main>`;
  const id=wwRid(); return id?wwRoom(base,id):wwLobby(base); }

/* ---------- 下面滑上來的框框：背後鎖住不能滑、灰色短線往下拖關掉、點框框外面關掉 ---------- */
function wwShClose(w){ if(!w||w._x) return; w._x=1; w.id=""; w.classList.add("bye"); const c=w.querySelector(".ww-shc"); if(c){ c.style.transition="transform .24s cubic-bezier(.4,0,.8,.4)"; c.style.transform="translateY(105%)"; } setTimeout(()=>w.remove(),240); }
(function wwShDrag(){ const OV=".ww-sh,.ww-if,.wwt,.ww-rv,.wwx,.wwo,.wwo-w,.wwg-dawn"; let d=null;
  const scr=(t,w)=>{ for(let e=t;e&&e!==w.parentNode;e=e.parentElement){ if(e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; } return null; };
  document.addEventListener("touchstart",e=>{ const w=e.target.closest&&e.target.closest(OV); d=null; if(!w) return; e.stopPropagation(); const t=e.touches[0], c=e.target.closest(".ww-shc"), sc=scr(e.target,w);
    d={w,c,sc,x:t.clientX,y:t.clientY,t:performance.now(),dy:0,on:0,car:!!e.target.closest(".ww-car"), can:!!c&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&(t.clientY-c.getBoundingClientRect().top<56||!sc||sc.scrollTop<=0)}; },{passive:true,capture:true});
  document.addEventListener("touchmove",e=>{ const w=e.target.closest&&e.target.closest(OV); if(!w) return; e.stopPropagation(); if(!d||e.touches.length>1){ if(e.cancelable) e.preventDefault(); return; }
    const t=e.touches[0], dx=t.clientX-d.x, dy=t.clientY-d.y; if(d.car&&!d.on) return;
    if(d.on||(d.can&&dy>6&&dy>Math.abs(dx))){ d.on=1; d.dy=Math.max(0,dy); d.c.style.transition="none"; d.c.style.transform=`translateY(${d.dy}px)`; d.w.style.backgroundColor=`rgba(8,12,24,${(.6*Math.max(.15,1-d.dy/d.c.offsetHeight)).toFixed(3)})`; if(e.cancelable) e.preventDefault(); return; }
    if(dy<-6) d.can=false; const s=d.sc; if(!s||(dy>0&&s.scrollTop<=0)||(dy<0&&s.scrollTop+s.clientHeight>=s.scrollHeight-1)){ if(e.cancelable) e.preventDefault(); } },{passive:false,capture:true});
  const up=()=>{ const x=d; d=null; if(!x||!x.on) return; const v=x.dy/Math.max(1,performance.now()-x.t); if(x.dy>x.c.offsetHeight*.25||(v>.55&&x.dy>40)) wwShClose(x.w); else { x.c.style.transition="transform .28s cubic-bezier(.2,.8,.3,1)"; x.c.style.transform=""; x.w.style.backgroundColor=""; } };
  document.addEventListener("touchend",up,{passive:true,capture:true}); document.addEventListener("touchcancel",up,{passive:true,capture:true});
  document.addEventListener("click",e=>{ if(e.target.classList&&e.target.classList.contains("ww-sh")) wwShClose(e.target); }); })();

/* ---------- 按鈕 ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a^='ww']"); if(!t) return; const a=t.dataset.a, id=wwRid(), me=wwMe(), sh=document.getElementById("wwSheet");
  const setSel=v=>{ (ui.wwSel=ui.wwSel||{})[id]=v; wwRr(); };
  switch(a){
    case "wwInfo": wwInfo(t.dataset.v||"how"); break;
    case "wwMore": wwMore(); break;
    case "wwPl": wwPullSheet(); break;
    case "wwPlT": { const r0=wwGet(id); if(!wwCanPull(r0)||t._b) break; const u=t.dataset.u, on=!t.classList.contains("on"), nm=t.querySelector("b").textContent; if(on&&r0.seats.length>=r0.size){ toast("位子滿了"); break; } t._b=1;
      wwEdit(id,r=>{ if(!r||r.st!=="wait"||r.host!==me) return false; const has=r.seats.some(s=>s.u===u); if(on===has) return r; if(on){ if(r.seats.length>=r.size) return false; r.seats.push({u,n:nm}); } else r.seats=r.seats.filter(s=>s.u!==u); return r; }).then(ok=>{ t._b=0; if(!ok) return; t.classList.toggle("on",on); const r1=wwGet(id), h=document.querySelector("#wwSheet h3"); if(h&&r1) h.textContent=wwPullT(r1);
        if(on){ if(!wwTlL().includes(u)) mkEdit(WW_CFG,v=>{ const c=Object.assign({},v||{}); c.tl=[...new Set([...(c.tl||[]),u])]; return {v:c}; }).catch(()=>toast("名單沒存到，請到試玩名單再勾一次")); if(r1) wwPush(r1,[u],`${wwMyName()} 拉你進來玩了${wwEarly(r1)?`，${wwAtTx(r1.openAt)} 開始`:"，快來坐下"}`); } }); break; }
    case "wwTl": if(wwAdm()) wwTlSheet(); break;
    case "wwTlT": { if(!wwAdm()||t._b) break; t._b=1; const u=t.dataset.u, on=!t.classList.contains("on"); t.classList.toggle("on",on);
      mkEdit(WW_CFG,v=>{ const c=Object.assign({},v||{}), L=new Set(c.tl||[]); on?L.add(u):L.delete(u); c.tl=[...L]; return {v:c}; }).then(()=>{ t._b=0; wwRr(); }).catch(()=>{ t._b=0; t.classList.toggle("on",!on); toast("沒存到，再試一次"); }); break; }
    case "wwShX": wwShClose(sh); break;
    case "wwSet": if(wwAdm()) wwSetSheet(); break;
    case "wwCfg": { if(!wwAdm()||t._b) break; const k=t.dataset.k, on=t.getAttribute("aria-checked")!=="true", go=()=>{ t._b=1; mkEdit(WW_CFG,v=>{ const c=Object.assign({},v||{}); if(k==="off"){ if(on) delete c.off; else c.off=1; } else c[k]=on; return {v:c}; }).then(ok=>{ t._b=0; if(!ok) return; if(document.querySelector(".ww-stg")) wwSetSheet(); wwRr(); },()=>{ t._b=0; toast("沒存到，再試一次"); }); };
      if(k==="off"&&!on) ask("大家會先看不到 AFTER PARTY，正在玩的桌也進不去。",go,{title:"要先收起來嗎？",ok:"收起來"}); else go(); break; }
    case "wwNew": if(!wwCanOpen()){ toast("試玩中，只有主持人可以開桌"); break; } ui.wwD=null; wwNewSheet(); break;
    case "wwD": { const d=ui.wwD, k=t.dataset.k, v=t.dataset.v; const nm=document.getElementById("wwNm"); if(nm) d.name=nm.value; d.msg=""; const te=document.getElementById("wwTm"); if(te&&te.value) d.tm=te.value;
      if(k==="mode") d.mode=v; else if(k==="mc") d.mc=+v; else if(k==="cap") d.cap=+v; else if(k==="at") d.at=+v; else if(k==="size"){ d.size=Math.max(6,Math.min(12,d.size+(+v))); if(!d.cus) d.set=WW_PRE[d.size].split(" "); }
      else if(k==="cus"){ d.cus=+v; if(!d.cus) d.set=WW_PRE[d.size].split(" "); }
      else if(k==="fo") d.fo=t.dataset.r;
      else if(k==="r"){ const r0=t.dataset.r, n=d.set.filter(x=>x===r0).length, mx=wwMaxOf(r0); d.fo=r0;
        if(+v<0||(n>=mx&&mx===1)) d.set.splice(d.set.lastIndexOf(r0),1);   /* 只能一張的：再點一次就拿掉 */
        else if(n>=mx) d.msg=`${WWR[r0][0]}最多 ${mx} 張`;
        else if(d.set.length>=d.size) d.msg=`已經滿 ${d.size} 張，先拿掉一張`;
        else d.set.push(r0); }
      wwNewSheet(); break; }
    case "wwCreate": { if(!wwCanOpen()){ toast("試玩中，只有主持人可以開桌"); break; } const d=ui.wwD, nm=((document.getElementById("wwNm")||{}).value||"").trim()||d.name; if(nameFoul(nm)){ toast("桌名不能有髒話"); break; } if(d.set.length!==d.size) break;
      if(!d.set.some(k=>WWR[k][1]==="w")){ toast("至少要有一個爆料組"); break; } if(d.set.filter(k=>WWR[k][1]!=="w").length<=d.set.filter(k=>WWR[k][1]==="w").length){ toast("爆料組太多了，公司的人要比較多"); break; }
      const te=document.getElementById("wwTm"), oa=d.at?wwTmAt((te&&te.value)||d.tm):0, r=wwRoomNew(Object.assign({name:nm.slice(0,16),mode:d.mode,size:d.size,cap:d.cap?1:0,set:d.set.slice()},oa?{openAt:oa}:{},d.mc?{mc:wwMe(),mcn:wwMyName(),seats:[]}:{})); if(sh) sh.remove();
      wwEdit(r.id,()=>r).then(ok=>{ if(ok) navTo(location.hash.replace(/&r=.*/,"")+"&r="+r.id); }); break; }
    case "wwRnd": { if(!wwLive()||wwCfg().rnd===false){ toast("現在沒有開放隨機配對"); break; } const R=wwRooms().filter(r=>r.rnd&&r.st==="wait"&&r.seats.length<r.size).sort((a,b)=>b.seats.length-a.seats.length), base=location.hash.replace(/&r=.*/,"");
      const mineW=wwRooms().find(r=>!r.pr&&r.st!=="done"&&r.seats.some(s=>s.u===me)); if(mineW){ navTo(base+"&r="+mineW.id); break; }
      const join=r0=>wwEdit(r0.id,r=>{ if(!r||r.st!=="wait"||r.seats.length>=r.size||r.seats.some(s=>s.u===me)) return false; r.seats.push({u:me,n:wwMyName(),in:1,tg:1}); return wwStep(r,Date.now())||r; }).then(ok=>{ if(ok) navTo(base+"&r="+r0.id); else toast("那桌剛好滿了，再按一次"); });
      if(R.length) join(R[0]); else { const r=wwRoomNew({name:"隨機配對桌",mode:"rt",size:8,set:WW_PRE[8].split(" "),rnd:1}); wwEdit(r.id,()=>r).then(ok=>{ if(ok){ navTo(base+"&r="+r.id); } }); } break; }
    case "wwJoin": wwEdit(id,r=>{ if(!r||r.mc===me||r.st!=="wait"||r.seats.length>=r.size||r.seats.some(s=>s.u===me)) return false; r.seats.push({u:me,n:wwMyName(),in:1,tg:1}); return wwStep(r,Date.now())||r; },"沒坐下，可能滿了"); break;
    case "wwLeave": if(sh) sh.remove(); wwEdit(id,r=>{ if(!r||r.st!=="wait") return false; if(r.mc===me){ r.st="gone"; return r; } r.seats=r.seats.filter(s=>s.u!==me); if(!r.seats.length&&!r.mc) r.st="gone"; else if(r.host===me&&!wwAdm()) r.host=r.seats[0].u; return r; }).then(ok=>{ if(ok&&wwRid()) navBackTo(wwLobH()); }); break;
    case "wwHost": if(sh) sh.remove(); if(!wwAdm()) break; wwEdit(id,r=>{ if(!r||r.st!=="wait"||r.rnd||r.mc) return false; r.host=me; return r; }).then(ok=>{ if(ok) toast("你是桌主了"); }); break;
    case "wwGone": if(sh) sh.remove(); wwEdit(id,r=>{ if(!r||r.st!=="wait"||!(wwAdm()||r.host===me)) return false; r.st="gone"; return r; }).then(ok=>{ if(ok&&wwRid()) navBackTo(wwLobH()); }); break;
    case "wwStartN": wwEdit(id,r=>{ if(!r||r.st!=="wait"||r.host!==me||r.seats.length<6||r.seats.length>=r.size) return false; r.size=r.seats.length; r.set=WW_PRE[r.size].split(" "); return wwDeal(r); }).then(ok=>{ if(ok){ const r=wwGet(id); if(r) wwPush(r,r.seats.map(s=>s.u),"開始了！快來看你的身分"); } }); break;
    case "wwStart": wwEdit(id,r=>r&&r.st==="wait"&&r.host===me&&r.seats.length===r.size?wwDeal(r):false).then(ok=>{ if(ok){ const r=wwGet(id); if(r) wwPush(r,r.seats.map(s=>s.u),"開始了！快來看你的身分"); } }); break;
    case "wwMyCard": { const r=wwGet(id); if(r&&r.roles) wwShowCard(r.roles[me],false); break; }
    case "wwPick": { const u=t.dataset.u, r=wwGet(id); if(!r) break; if(r.ph==="night"&&/^(cp|psh)$/.test(r.roles[me])&&!r.pend[me]){ const P=((ui.wwCp=ui.wwCp||{})[id]||[]).slice(), i=P.indexOf(u); if(i>=0) P.splice(i,1); else { P.push(u); if(P.length>2) P.shift(); } ui.wwCp[id]=P; wwRr(); break; } setSel(ui.wwSel&&ui.wwSel[id]===u?null:u); break; }
    case "wwMode": { if(t.dataset.go) (ui.wwDV=ui.wwDV||{})[id]="vote"; (ui.wwMode=ui.wwMode||{})[id]=t.dataset.v||null; (ui.wwSel=ui.wwSel||{})[id]=null; wwRr(); break; }
    case "wwPendX": wwEdit(id,r=>{ if(!r||!r.pend[me]) return false; delete r.pend[me]; wwLwCut(r,me); return r; }); break;
    case "wwAct": { const r0=wwGet(id); if(!r0) break; const x=!!t.dataset.x, sel=ui.wwSel&&ui.wwSel[id], m=ui.wwMode&&ui.wwMode[id], cp=(ui.wwCp&&ui.wwCp[id])||[];
      const clr=()=>{ (ui.wwSel=ui.wwSel||{})[id]=null; (ui.wwMode=ui.wwMode||{})[id]=null; (ui.wwCp=ui.wwCp||{})[id]=[]; };
      const fx=wwFxAct(r0,me,{x,sel,m,cp:cp.slice()});
      const ed=wwEdit(id,r=>{ if(!r||r.st!=="on") return false; const k=r.roles[me], d=r.n.done=r.n.done||{}; if(r.gs) return false; if(r.auto) delete r.auto[me];
        if(r.pend[me]){ const p=r.pend[me]; if(!sel||!r.seats.some(s=>s.u===sel)) return false; delete r.pend[me];
          if(!r.alive[sel]) return false; wwPendDo(r,me,sel,p); return r; }
        if(!r.alive[me]) return false;
        if(r.ph==="night"){ if(d[me]) return false;
          if(wwWolf(r,me)){ if(!wwKw(r,me)) return false;
            if(k==="bty"&&(r.n.w||{})[me]){ if(!x&&(!sel||sel===me||sel===r.lc||!r.alive[sel])) return false; r.n.chm=x?null:sel; d[me]=1; return wwStep(r,Date.now())||r; }   /* 緋聞製造機：先爆料，再選傳緋聞的人 */
            (r.n.w=r.n.w||{})[me]=x?"x":sel; if(!x&&!r.alive[sel]) return false; if(k==="bty") return r; d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="man"&&!r.qk&&wwCan(r,me,k)){ if(!sel||sel===me) return false; r.n.man=sel; (r.priv[me]=r.priv[me]||[]).push({d:r.day,t:sel,bad:wwWolf(r,sel)&&r.roles[sel]!=="mol"}); d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="grd"&&wwCan(r,me,k)){ if(!x&&(!sel||sel===r.lg)) return false; r.n.grd=x?null:sel; d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="pr"&&wwCan(r,me,k)){ if(!wwWolvesDone(r)) return false; const p=r.n.pr={};
            if(!x&&m==="s"){ if(!r.pot.s||!wwTarget(r)) return false; p.s=1; r.pot.s=0; } else if(!x&&m==="k"){ if(!r.pot.k||!sel||!r.alive[sel]) return false; p.k=sel; r.pot.k=0; }
            d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="cp"&&wwCan(r,me,k)){ if(cp.length!==2||r.lov) return false; r.lov=cp.slice(); r.n.cp=cp.slice(); d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="psh"){ const L=wwPushLeft(r,me); if(!L.length||cp.length!==Math.min(2,L.length)||!cp.every(u=>L.includes(u))) return false; r.push=r.push||{}; cp.forEach(u=>r.push[u]=1); d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="wf"){ if(r.day!==1||(r.idol||{})[me]||!sel||sel===me||!r.alive[sel]) return false; (r.idol=r.idol||{})[me]=sel; d[me]=1; return wwStep(r,Date.now())||r; }
          return false; }
        if(r.el||r.lw) return false;   /* 選隊長、留遺言的時候還不能投票出局 */
        if(m==="lek"){ if(k!=="lek"||!sel||!r.alive[sel]) return false; wwLekDo(r,me,sel); return r; }
        if(m==="law"){ if(k!=="law"||r.lawU||!wwCan(r,me,k)||!sel||!r.alive[sel]) return false; wwLawDo(r,me,sel); return r; }
        if(r.rev[me]) return false; if(!x&&(!sel||!r.alive[sel])) return false; (r.v=r.v||{})[me]=x?"x":sel; (r.vt=r.vt||{})[me]=Date.now(); return wwStep(r,Date.now())||r; }); ed.then(ok=>{ if(ok&&fx) wwFxPush(fx); });
      clr(); if(r0.ph==="day") wwSnd(id,ed); break; }
    case "wwLampGo": { const u=t.dataset.u; wwEdit(id,r=>{ if(!r||r.st!=="on"||(r.seats.some(s=>s.u===me)&&r.alive[me])) return false; const L=(r.lamp[r.day]=r.lamp[r.day]||{}); if(L[me]||!r.alive[u]) return false; L[me]=u; return r; }); break; }
    case "wwMailGo": { const v=((document.getElementById("wwMail")||{}).value||"").replace(/\s+/g," ").trim(); if(!v){ toast("先寫一句"); break; } wwEdit(id,r=>{ if(!r||r.st!=="on"||!r.alive[me]||r.mused[me]===r.day) return false; r.mused[me]=r.day; r.mbox.push({t:v.slice(0,40)}); return r; }).then(ok=>{ if(ok){ toast("投進信箱了，明天早上上熱搜"); const w=document.getElementById("wwSheet"); if(w&&w.querySelector("#wwMail")) wwShClose(w); } }); break; }
    case "wwSay": { const inp=document.getElementById("wwMsg"), v=((inp||{}).value||"").trim(), c=t.dataset.c; if(!v) break; if(v.length>120){ toast(`最多 120 字，現在 ${v.length} 字，刪短一點再送`); break; } const bk=c==="pub"?qgBlock(wwGet(id),me,v):""; if(bk){ toast(bk); break; } if(inp) inp.value=""; document.querySelectorAll(".wwc-m").forEach(m=>{ m._sk=true; });   /* 自己送出：回到最新一則 */
      wwEdit(id,r=>{ if(!r) return false; const seat=r.seats.some(s=>s.u===me), al=seat&&(r.st!=="on"||r.alive[me]);
        const mc=r.mc===me; if(c==="pub"&&!mc&&!(seat&&(r.st!=="on"||(r.alive[me]&&r.ph==="day")))) return false; if(c==="wolf"&&!(r.st==="on"&&al&&wwWolf(r,me)&&r.roles[me]!=="mol"&&r.ph==="night")) return false; if(c==="aud"&&al&&r.st==="on") return false; if(r.qk){ if(r.gs||qiMute(r,me)||qgBlock(r,me,v)) return false; if(r.auto) delete r.auto[me]; }
        const n=mc?"主持人":seat?wwNm(r,me):wwMyName(); r.ch=(r.ch||[]).concat(Object.assign({u:me,n,t:v.slice(0,120),c,ts:Date.now()},mc?{mc:1}:{})).slice(-300); if(c==="pub") ghHit(r); return r; }); break; }
  } });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="wwMsg"){ e.preventDefault(); const b=document.querySelector('[data-a="wwSay"]'); if(b) b.click(); } });
