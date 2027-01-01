/* =========================================================
   生日咖啡廳：藝人生日的前後三天，系統自動開一間迷你小店
   ・粉絲：打卡進店、捐積分（算進藝人營收）、上傳海報／杯套、加生日特調到菜單、寫留言卡
     有捐積分的人，拿到一張「TIE 7 天體驗券」（不限藝人、一年內用完，一家店一張；她 10/28 定，取代到店小卡）
   ・藝人（全部可選，不強迫）：牆上簽名、語音感謝、到店自拍、蓋「藝人最愛」章、一張一張回留言卡
     藝人到店時，追蹤這團的粉絲會收到通知
   資料：daisuki_cafe（只放文字和照片的編號，照片本身在 R2）
   ========================================================= */
const CF_KEY="daisuki_cafe", CF_DAYS=3, CF_GIFT=[500,1000,1500];
const cfAll=()=>S.get(CF_KEY,{})||{};
const cfIdOf=(mid,y)=>mid+"_"+y;
/* 生日：今年（或剛過完年的那一年）的那一天；前後三天內就開店 */
/* 12/1 咖啡廳示範：HUSSEY 藝人端（原本就有）＋ HUSSEY、test 帳號在任何身分都看得到 HUSSEY 的示範店（資料只放這支手機） */
function cfDemoMid(){ try{ if(sbxOn()) return demoMid(); return "";   /* 12/9 HUSSEY 帳號的生日咖啡廳示範關掉 */ }catch(e){ return ""; } }
function cfWindow(mid){ const b=getBdays()[mid]||(MEMBERS[mid]||{}).bday;
  /* HUSSEY 示範／試玩：不管生日，店一直開著（資料只放這支手機） */
  if(mid===cfDemoMid()){ const real=b?cfWindowReal(mid,b):null; if(!real||!real.open){ const d=new Date(); d.setHours(0,0,0,0); return {y:"demo",day:d,diff:0,open:true,demo:true}; } return real; }
  if(!b) return null; return cfWindowReal(mid,b); }
function cfWindowReal(mid,b){ const [mm,dd]=String(b).split("-").map(Number); if(!mm||!dd) return null;
  const now=new Date(), t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  for(const y of [now.getFullYear()-1,now.getFullYear(),now.getFullYear()+1]){ const t=new Date(y,mm-1,dd), diff=Math.round((t-t0)/864e5); if(Math.abs(diff)<=CF_DAYS) return {y,day:t,diff,open:true}; if(diff>CF_DAYS&&diff<=CF_DAYS+7&&typeof CF2==="function"&&CF2()) return {y,day:t,diff,open:false,prep:true}; }   /* 12/15 生日前 7 天籌備 */
  const t=new Date(now.getFullYear(),mm-1,dd); if(t<t0) t.setFullYear(now.getFullYear()+1); return {y:t.getFullYear(),day:t,diff:Math.round((t-t0)/864e5),open:false}; }
const cfMids=()=>Object.keys(MEMBERS).filter(m=>!MEMBERS[m].official&&groupOf(MEMBERS[m].group));
const cfOpenNow=()=>cfMids().map(m=>({m,w:cfWindow(m)})).filter(x=>x.w&&x.w.open);
function cfGet(mid,y){ if(y==="demo"){ ui.cfDemo=ui.cfDemo||{}; return ui.cfDemo[mid]||(ui.cfDemo[mid]={id:cfIdOf(mid,y),mid,y,demo:1,posters:[],cups:[],menu:[],cards:[{id:"nd1",text:"生日快樂！永遠支持你 💜",by:"x",name:"示範粉絲",ts:Date.now()-3600e3}],visits:{},pts:{},art:{}}); } const A=cfAll(), id=cfIdOf(mid,y); return A[id]||{id,mid,y,posters:[],cups:[],menu:[],cards:[],visits:{},pts:{},art:{}}; }
function cfPut(c){ if(c.demo){ (ui.cfDemo=ui.cfDemo||{})[c.mid]=c; return; } const A=cfAll(); A[c.id]=c; S.set(CF_KEY,A); }
const cfMe=()=>myEmail()||"";
const cfFan=()=>(session()||{}).role!=="artist";
const cfImg=(id,cls="")=>id?`<img class="cf-im ${cls}" data-mid="${id}" alt="">`:"";
const cfFav=(c,k)=>(c.art.favs||[]).includes(k);
function cfTileSub(){ const o=cfOpenNow(); if(o.length) return `● ${o.map(x=>MEMBERS[x.m].name).slice(0,2).join("、")}${o.length>2?" 等":""} 營業中`; const nx=cfMids().map(m=>({m,w:cfWindow(m)})).filter(x=>x.w).sort((a,b)=>a.w.diff-b.w.diff)[0]; return nx?`${MEMBERS[nx.m].name}・${nx.w.diff-CF_DAYS} 天後開店`:"還沒有藝人生日"; }

/* 店門口、店內的畫面在 22c-cafe-scene.js（12/01 改版成照片場景） */
/* 簽名板 */
function cfSignPad(mid){ setLayer(`<div class="fs-pad-w cf-padw" role="dialog" aria-label="簽名"><div class="fs-pad"><b>在咖啡廳的牆上簽名</b><div class="cf-padc"><canvas id="cfPad" width="600" height="360"></canvas></div><div class="t-mb mrow"><button class="t-mbtn" data-a="cfPadClr">重簽</button><button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="cfPadOk" data-v="${mid}">完成</button></div></div></div>`,"cfpad");
  const cv=document.getElementById("cfPad"), x=cv.getContext("2d"); x.lineCap="round"; x.lineJoin="round"; x.lineWidth=7; x.strokeStyle="#3B2A1E"; let dn=false, n=0;
  const P=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]; };
  cv.addEventListener("pointerdown",e=>{ e.preventDefault(); dn=true; const [a,b]=P(e); x.beginPath(); x.moveTo(a,b); try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
  cv.addEventListener("pointermove",e=>{ if(!dn) return; const [a,b]=P(e); x.lineTo(a,b); x.stroke(); n++; });
  ["pointerup","pointercancel"].forEach(ev=>cv.addEventListener(ev,()=>{ dn=false; })); cv._n=()=>n; }
async function cfUp(file,pre){ const {blob,w,h}=await prepPhoto(file), id=pre+Date.now().toString(36); await MDB.put(id,blob); return {id,w,h}; }
const cfCur=mid=>{ const w=cfWindow(mid); return w?cfGet(mid,w.y):null; };

document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^cf[A-Z]/.test(a)) return;
  const mid=t.dataset.v, rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); };
  switch(a){
    case "cfIn": { const sc=t.closest(".cfx"); if(sc) sc.classList.add("push"); setTimeout(()=>{ ui.cfIn=mid; ui.cfZone="wall"; const h=(session().role==="artist"?"#/artist?tab=foc&p=cafe&id=":"#/fan/core?p=cafe&id=")+encodeURIComponent(mid); if(route().id!==mid) navTo(h); else render(); window.scrollTo(0,0); },sc&&!cfxLow?1050:300); break; }   /* 推門：鏡頭推進門裡再進店 */
    case "cfOut": { ui.cfIn=null; const art=(session()||{}).role==="artist", skip=h=>/[?&]p=cafe&id=/.test(h)||(art&&/[?&]p=cafe(&|$)/.test(h)), cur=NAV_BASE+NAV_D; let to=null;   /* 店裡按返回：一次就離開咖啡廳，回到進來前的那一頁 */
      for(let i=cur-1;i>=0;i--){ if(NAV_STK[i]&&!skip(NAV_STK[i])){ to=NAV_STK[i]; break; } } navBackTo(to||(art?"#/artist?tab=foc":"#/fan/core?p=cafe")); break; }
    case "cfMenu": (typeof cfmOpen==="function"?cfmOpen:cfdMenuSheet)(mid); break;   /* 12/18 加特調改成調飲小遊戲 */
    case "cfCard": tieModal("生日卡片",`<textarea id="cfCardIn" class="a-nick-in sn-caped" rows="4" maxlength="150" placeholder="輸入文字"></textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="cfCardOk" data-v="${mid}">貼上去</button>`,"row"); setTimeout(()=>document.getElementById("cfCardIn")?.focus(),200); break;
    case "cfCardOk": { const v=((document.getElementById("cfCardIn")||{}).value||"").trim(); if(!v) break; if(!isAdminAcct()&&banBlock(v)) break; const c=cfCur(mid); c.cards.push({id:"n"+Date.now().toString(36),text:v,by:cfMe(),name:ME.name,ts:Date.now()}); c.cards=c.cards.slice(-200); cfPut(c); fanEarn("cfcard",30,{once:"cfc_"+c.id,why:"生日咖啡廳留言卡"}); layer.innerHTML=""; rr(); toast("卡片貼上去了"); break; }
    case "cfReply": { const c=cfCur(mid), x=c&&c.cards.find(y=>y.id===t.dataset.k); if(!x) break; tieModal("回覆卡片",`<p class="cf-q">${esc(x.text)}</p><textarea id="cfRepIn" class="a-nick-in sn-caped" rows="3" maxlength="120" placeholder="輸入文字"></textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="cfReplyOk" data-v="${mid}" data-k="${x.id}">回覆</button>`,"row"); setTimeout(()=>document.getElementById("cfRepIn")?.focus(),200); break; }
    case "cfReplyOk": { const v=((document.getElementById("cfRepIn")||{}).value||"").trim(); if(!v) break; const c=cfCur(mid), x=c.cards.find(y=>y.id===t.dataset.k); if(!x) break; x.reply=v; x.rts=Date.now(); cfArrive(c); cfPut(c); if(!c.demo&&x.by){ const G=S.get(K.ptGrants,[])||[]; if(!ptIds(G).has("cfr_"+x.id)){ G.push({id:"cfr_"+x.id,to:x.by,n:100,why:`${MEMBERS[mid].name} 回了你的生日卡片`,by:"auto",ts:Date.now()}); S.set(K.ptGrants,ptGrKeep(G)); } } layer.innerHTML=""; rr(); break; }
    case "cfFav": { const c=cfCur(mid), k=t.dataset.k, F=c.art.favs=c.art.favs||[], i=F.indexOf(k); if(i>=0) F.splice(i,1); else F.push(k); cfArrive(c); cfPut(c); rr(); break; }
    case "cfSign": cfSignPad(mid); break;
    case "cfPadClr": { const cv=document.getElementById("cfPad"); if(cv) cv.getContext("2d").clearRect(0,0,cv.width,cv.height); break; }
    case "cfPadOk": { const cv=document.getElementById("cfPad"); if(!cv) break; if(cv._n&&cv._n()<3){ toast("先簽個名吧"); break; } const id="cfs"+Date.now().toString(36), b=b64Blob(cv.toDataURL("image/png")); MDB.put(id,b); const c=cfCur(mid); c.art.sig=id; cfArrive(c); cfPut(c); layer.innerHTML=""; rr(); toast("簽好了"); break; }
    case "cfVoice": { playVoice(mid); break; }
  } });
/* 藝人第一次在這間店做任何事 → 算「到店」，通知追蹤這團的粉絲 */
function cfArrive(c){ if(c.art.at) return; c.art.at=Date.now(); if(c.demo) return; try{ const m=MEMBERS[c.mid]; feedPush({kind:"system",member:c.mid,group:m.group,text:`🎂 ${m.name} 到生日咖啡廳了！快去看看留下了什麼`},"g:"+m.group);
    const em=Object.keys(ACCOUNTS).find(e=>ACCOUNTS[e]&&ACCOUNTS[e].member===c.mid), G=S.get(K.ptGrants,[])||[], id="cfa_"+c.id; if(em&&!ptIds(G).has(id)){ G.push({id,to:em,n:300,why:"生日咖啡廳到店",by:"auto",ts:Date.now()}); S.set(K.ptGrants,ptGrKeep(G)); } }catch(e){} }   /* 藝人到店 +300（一年一次） */
document.addEventListener("change",async e=>{ const id=e.target.id; if(!["cfPoster","cfCup","cfSelfie","cfVoiceIn"].includes(id)) return; const f=e.target._pf||(e.target.files&&e.target.files[0]), mid=e.target.dataset.v, org=e.target.dataset.o||""; e.target._pf=null; e.target.value=""; if(!f||!mid) return;
  try{ const c=cfCur(mid); if(!c) return;
    if(id==="cfVoiceIn"){ if(f.size>15*1024*1024){ toast("語音檔太大了"); return; } const vid="cfv"+Date.now().toString(36); await MDB.put(vid,f.slice(0,f.size,f.type||"audio/mp4")); c.art.voice=vid; cfArrive(c); }
    else { const r=await cfUp(f,id==="cfSelfie"?"cfsl":"cfp"); if(id==="cfSelfie"){ c.art.selfie=r.id; cfArrive(c); } else{ fanEarn("cfdeco_"+c.id,50,{cap:150,life:1,why:"幫忙佈置咖啡廳"}); } if(id!=="cfSelfie") (id==="cfPoster"?c.posters:c.cups).push({id:"x"+Date.now().toString(36),img:r.id,by:cfMe(),name:ME.name,ts:Date.now(),...(org?{o:org}:{})}); }
    c.posters=c.posters.slice(-60); c.cups=c.cups.slice(-30); cfPut(c); render(); toast("好了"); }catch(err){ toast("這個檔案讀不出來"); } });

/* =========================================================
   二代綜藝（復古風）
   ・兩天一夜（1박 2일）복불복：製作組 PD 主持，晚餐杯子（魚露）→ 爬梯子 → 翻牌（帳篷）
     有人吃大餐有人沒飯吃、有人睡室內有人睡帳篷、運氣最差的要做起床任務。好壞結果都是真的
   ========================================================= */
const OB_PD=["今天的晚餐…不是每個人都吃得到 🍖","下一關決定今晚睡哪裡，請選一條線。","最後一關！翻到帳篷的人，今晚就在外面過夜 ⛺","PD 不接受任何討價還價。"];
const OB_MISSION=["明早 7 點前在 SNS 發一張剛起床的素顏照","明早在 TIE 傳一則「早安」語音","明天整天 SNS 大頭貼換成帳篷照","明早幫全員點早餐（在 TIE 跟粉絲說要點什麼）","明天第一則貼文要用 PD 指定的句子開頭：「我錯了，PD 님」"];
function obRng(seed){ let s=strHash(String(seed))||1; return ()=>{ s=Math.imul(s^(s>>>15),2246822507)>>>0; s=Math.imul(s^(s>>>13),3266489909)>>>0; s^=s>>>16; return (s>>>0)/4294967296; }; }
function obShuffle(a,r){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
/* 開一集：杯子裡有幾杯魚露、梯子的橫槓、牌裡有幾張帳篷，開的時候就決定好（大家看到的都一樣） */
function obLadderEnd(L,start){ let c=start; for(let y=0;y<9;y++){ if(L.rails.some(([yy,k])=>yy===y&&k===c)) c++; else if(L.rails.some(([yy,k])=>yy===y&&k===c-1)) c--; } return c; }
function obNeed(ep,mid){ const o=ep.ob; return ep.st==="on"&&o.r<=3&&ep.mids.includes(mid)&&o.pk[o.r][mid]==null; }
/* 一關大家都選完（或時間到）就揭曉，進下一關 */
function obAdvance(ep,force){ const o=ep.ob; let ch=false; while(o.r<=3){ const P=o.pk[o.r], miss=ep.mids.filter(m=>P[m]==null); if(miss.length&&!force) break;
    if(miss.length){ const r=obRng(ep.id+"f"+o.r), N=o.r===1?o.cups.n:o.r===2?o.ladder.n:o.cards.n, taken=new Set(Object.values(P)); miss.forEach(m=>{ const free=[...Array(N).keys()].filter(i=>!taken.has(i)); const c=free[Math.floor(r()*free.length)]; P[m]=c; taken.add(c); }); }
    o.rev[o.r]=Date.now(); o.r++; ch=true; } return ch; }
function obRes(ep){ const o=ep.ob, R={}; ep.mids.forEach(m=>{ const c1=o.pk[1][m], c2=o.pk[2][m], c3=o.pk[3][m];
    const fish=c1!=null&&o.rev[1]?o.cups.bad.includes(c1):null, lad=c2!=null&&o.rev[2]?o.ladder.bottoms[obLadderEnd(o.ladder,c2)]:null, tent=c3!=null&&o.rev[3]?o.cards.tent.includes(c3):null;
    R[m]={fish,lad,tent,luck:(fish==null?0:fish?-2:1)+(lad||0)+(tent==null?0:tent?-3:1)}; }); return R; }
function obPick(id,k){ const ep=vsGet(id), mid=(session()||{}).member; if(!ep||ep.st!=="on"||!obNeed(ep,mid)) return; const o=ep.ob, P=o.pk[o.r]; if(Object.values(P).includes(k)){ toast("這個被選走了，換一個"); return; }
  P[mid]=k;
  if(String(ep.id).startsWith("demo_")){ /* 示範：其他人過幾秒才一個一個選（像真的有人在想） */ const N=o.r===1?o.cups.n:o.r===2?o.ladder.n:o.cards.n, rnd=o.r;
    ep.mids.filter(m=>P[m]==null).forEach((m,i)=>setTimeout(()=>{ const e2=vsGet(id); if(!e2||e2.ob.r!==rnd||e2.ob.pk[rnd][m]!=null) return; const P2=e2.ob.pk[rnd], taken=new Set(Object.values(P2)), free=[...Array(N).keys()].filter(j=>!taken.has(j)); P2[m]=free[Math.floor(Math.random()*free.length)];
      const adv=obAdvance(e2,false); if(adv) e2.ob.rt=Date.now(); vsPut(e2); vsCheck(e2); if(e2.st!=="on"){ const y=window.scrollY; render(); window.scrollTo(0,y); } else obPatch(id); },1600+i*1400+Math.random()*900)); }
  if(obAdvance(ep,false)) o.rt=Date.now(); vsPut(ep); vsCheck(ep); }
/* 一關給 12 小時；時間到還沒選的人，系統幫他隨便選，揭曉進下一關（大家不用同時在線） */
const OB_ROUND=12*36e5;
function obTimeUp(ep){ const o=ep.ob; if(ep.st!=="on"||o.r>3||String(ep.id).startsWith("demo_")) return false; o.rt=o.rt||ep.ts||Date.now(); if(Date.now()<o.rt+OB_ROUND) return false;
  const P=o.pk[o.r], N=o.r===1?o.cups.n:o.r===2?o.ladder.n:o.cards.n, r=obRng(ep.id+"f"+o.r), taken=new Set(Object.values(P)); ep.mids.forEach(m=>{ if(P[m]!=null) return; const free=[...Array(N).keys()].filter(i=>!taken.has(i)), c=free[Math.floor(r()*free.length)]; P[m]=c; taken.add(c); });
  obAdvance(ep,false); o.rt=Date.now(); return true; }
/* 只換掉節目那一塊（不整頁重畫，就不會閃） */
function obPatch(id){ const ep=vsGet(id), el=document.querySelector(".card.ob"); if(!ep||!el||!ep.ob){ const y=window.scrollY; render(); window.scrollTo(0,y); return; } const w=document.createElement("div"); w.innerHTML=obBody(ep,(session()||{}).member); el.replaceWith(w.firstElementChild); }
/* 復古字幕 */
const obCap=(t,cls="")=>`<div class="ob-cap ${cls}">${esc(t)}</div>`;
function obBody(ep,me){ const o=ep.ob, on=ep.st==="on", R=obRes(ep), mine=me&&ep.mids.includes(me), P=o.pk;
  const who=(round,k)=>{ const m=Object.keys(P[round]).find(x=>P[round][x]===k); return m?vsName(m):""; };
  const left=Math.max(0,(o.rt||ep.ts||Date.now())+OB_ROUND-Date.now()), demo=String(ep.id).startsWith("demo_");
  const wait=n=>o.r===n&&on?`<p class="ob-wait">${ep.mids.filter(m=>P[n][m]!=null).length}/${ep.mids.length} 人選好了${mine&&P[n][me]!=null?"・等其他人…":""}${demo?"":`・剩 ${Math.floor(left/36e5)} 小時 ${Math.floor(left%36e5/6e4)} 分`}</p>`:"";
  const stage=(n,title,pd,body,doneTxt)=>`<section class="ob-st ${o.r>n?"done":o.r===n&&on?"cur":"lock"} ${o.rev[n]&&Date.now()-o.rev[n]<6000?"fresh":""}"><div class="ob-sh"><b>${n}</b><span>${title}</span>${o.r>n?`<em>揭曉</em>`:o.r===n&&on?`<em class="on">進行中</em>`:""}</div>${o.r>=n?`<div class="ob-pd"><i>PD</i><p>${esc(pd)}</p></div>${body}${wait(n)}`:""}${o.r>n&&doneTxt?doneTxt:""}</section>`;
  /* 1 晚餐杯子 */
  const cups=[...Array(o.cups.n).keys()].map(i=>{ const tk=who(1,i), rev=!!o.rev[1], bad=o.cups.bad.includes(i), my=mine&&P[1][me]===i;
    return `<button class="ob-cup ${rev?(bad?"bad":"ok"):""} ${tk?"tk":""} ${my?"my":""}" ${mine&&on&&o.r===1&&!tk&&P[1][me]==null?`data-a="obPick" data-id="${ep.id}" data-k="${i}"`:"disabled"}><span class="ob-cupb">${rev?(bad?"🐟":"🍖"):"🥤"}</span><small>${tk?esc(tk):i+1}</small></button>`; }).join("");
  const s1=stage(1,"晚餐복불복",o.pd||OB_PD[0],`<div class="ob-cups">${cups}</div>`,
    o.rev[1]?obCap(ep.mids.filter(m=>R[m].fish).map(vsName).join("、")+" 喝到魚露，今晚沒有晚餐！","bad"):"");
  /* 2 爬梯子 */
  const L=o.ladder, W=Math.max(220,L.n*56), H=200, x=c=>28+c*((W-56)/Math.max(1,L.n-1)), yy=y=>24+y*(H-48)/8;
  const paths=o.rev[2]?ep.mids.map((m,mi)=>{ const s=P[2][m]; if(s==null) return ""; let c=s, d=`M${x(c)} 8 L${x(c)} ${yy(0)}`; for(let y=0;y<9;y++){ if(L.rails.some(([a,k])=>a===y&&k===c)){ d+=` L${x(c)} ${yy(y)} L${x(c+1)} ${yy(y)}`; c++; } else if(L.rails.some(([a,k])=>a===y&&k===c-1)){ d+=` L${x(c)} ${yy(y)} L${x(c-1)} ${yy(y)}`; c--; } } d+=` L${x(c)} ${H-8}`; return `<path d="${d}" class="ob-path" style="--pc:hsl(${mi*67%360} 85% 55%)"/>`; }).join(""):"";
  const lad=`<div class="ob-ladw"><div class="ob-tops">${[...Array(L.n).keys()].map(i=>{ const tk=who(2,i); return `<button style="left:${x(i)}px" class="${tk?"tk":""}" ${mine&&on&&o.r===2&&!tk&&P[2][me]==null?`data-a="obPick" data-id="${ep.id}" data-k="${i}"`:"disabled"}>${tk?esc(tk).slice(0,4):"▼"}</button>`; }).join("")}</div>
    <svg class="ob-lad" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${[...Array(L.n).keys()].map(i=>`<line x1="${x(i)}" y1="8" x2="${x(i)}" y2="${H-8}"/>`).join("")}${o.rev[2]?L.rails.map(([y,k])=>`<line x1="${x(k)}" y1="${yy(y)}" x2="${x(k+1)}" y2="${yy(y)}"/>`).join(""):`<rect x="0" y="16" width="${W}" height="${H-40}" class="ob-cover"/>`}${paths}</svg>
    <div class="ob-bots">${L.bottoms.map((v,i)=>`<span style="left:${x(i)}px" class="${v>0?"good":v<0?"bad":""}">${o.rev[2]?(v>0?"+"+v:v):"?"}</span>`).join("")}</div></div>`;
  const s2=stage(2,"爬梯子",OB_PD[1],lad,o.rev[2]?obCap("運氣："+ep.mids.map(m=>`${vsName(m)} ${R[m].lad>0?"+"+R[m].lad:R[m].lad}`).join("　")):"");
  /* 3 翻牌 */
  const cards=[...Array(o.cards.n).keys()].map(i=>{ const tk=who(3,i), rev=!!o.rev[3], t=o.cards.tent.includes(i);
    return `<button class="ob-card ${rev?(t?"bad":"ok"):""}" ${mine&&on&&o.r===3&&!tk&&P[3][me]==null?`data-a="obPick" data-id="${ep.id}" data-k="${i}"`:"disabled"}><span>${rev?(t?"⛺":"🏠"):"?"}</span><small>${tk?esc(tk):""}</small></button>`; }).join("");
  const s3=stage(3,"今晚睡哪裡",OB_PD[2],`<div class="ob-cards">${cards}</div>`,o.rev[3]?obCap(ep.mids.filter(m=>R[m].tent).map(vsName).join("、")+" 今晚睡帳篷！","bad"):"");
  return `<section class="card vs-sec ob">${s1}${s2}${s3}</section>`; }
function obFinish(ep){ const R=obRes(ep), rk=ep.mids.slice().sort((a,b)=>R[b].luck-R[a].luck), top=R[rk[0]].luck, low=R[rk[rk.length-1]].luck;
  const win=rk.filter(m=>R[m].luck===top), worst=rk.filter(m=>R[m].luck===low), mis=OB_MISSION[strHash(ep.id)%OB_MISSION.length];
  ep.st="done"; ep.res={rank:rk,win,sc:Object.fromEntries(rk.map(m=>[m,R[m].luck])),betWin:ep.mids.filter(m=>R[m].tent),ob:R,pun:{mid:worst[0],t:"起床任務："+mis},worst,at:Date.now()}; return ep; }
function obResult(ep){ const r=ep.res, R=r.ob||{};
  return `<section class="card vs-res ob-res"><h3>今晚的結果</h3>${r.rank.map(m=>`<div class="vs-rr ${r.win.includes(m)?"win":""} ${r.worst.includes(m)?"worst":""}"><em>${r.win.includes(m)?"👑":r.worst.includes(m)?"💀":""}</em>${vsAv(m,32)}<b>${esc(vsName(m))}</b><span class="ob-tags">${R[m].fish?"🐟 沒晚餐":"🍖 有晚餐"}・${R[m].tent?"⛺ 帳篷":"🏠 室內"}</span></div>`).join("")}
    ${r.pun&&MEMBERS[r.pun.mid]?`<div class="vs-pun"><b>${esc(r.worst.map(vsName).join("、"))}・運氣最差</b><p>${esc(r.pun.t)}</p></div>`:""}</section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="obPick"]'); if(!t) return; obPick(t.dataset.id,+t.dataset.k); const ep=vsGet(t.dataset.id); if(ep&&ep.st==="on") obPatch(t.dataset.id); else { const y=window.scrollY; render(); window.scrollTo(0,y); } });

/* 12/2 點節目海報 → 這個節目自己的開播時間表 */
const vsRS=()=>{ try{ const k=new URLSearchParams((location.hash.split("?")[1])||"").get("s"); return k&&VSHOW[k]?k:""; }catch(e){ return ""; } };
/* 12/25 節目頁也改成電視台 App 版：整張海報到頂＋一句話玩法，下面錄影中一排、重播一排 */
const VS_ONE={nolto:"只有一個人拿到不一樣的詞，寫提示、投票抓出臥底",shout:"戴著耳機傳話，聽不清楚只能猜，傳到最後還是同一個詞嗎",rm:"一個獵人、其他人逃跑，集滿鑰匙一起逃出去",earth:"每集 3 個小遊戲，總分最低的接受懲罰",onetwo:"晚餐、寢室、起床任務，誰會睡帳篷",radio:"粉絲來信、DJ 回覆",knowing:"猜猜我是誰"};
function vsShowPage(k,base,mid){ if(k==="earth"&&ui.eaPr) return eaPrPage(); const v=VSHOW[k], L=vsAll().map(vsCheck).filter(e=>e.show===k).sort((a,b)=>(b.st==="on")-(a.st==="on")||b.ts-a.ts);
  const on=L.filter(e=>e.st==="on"), done=L.filter(e=>e.st!=="on"), feat=(mid&&on.find(e=>vsNeed(e,mid)))||(mid&&on.find(e=>e.mids.includes(mid)))||on[0], need=feat&&mid&&vsNeed(feat,mid), cast=feat&&mid&&feat.mids.includes(mid);
  const card=e=>{ const nd=mid&&vsNeed(e,mid); return `<button class="vsh-e" data-a="uniGo" data-v="${base}&id=${e.id}"><span class="th" style="background-image:url(co/vs/${k}.webp?v=1228)"><i class="${e.st==="on"?"on":""}">${e.st==="on"?(nd?"輪到你":mid&&e.mids.includes(mid)?`錄影中・${vsLeft(e.end).replace("剩 ","剩")}`:"播出中"):esc(vsResTxt(e))}</i></span><b>${esc(e.title)}</b><small>${e.st==="on"?"":`${new Date((e.res||{}).at||e.ts).getMonth()+1}月${new Date((e.res||{}).at||e.ts).getDate()}日・`}${e.mids.map(vsName).map(esc).join("・")}</small></button>`; };
  return `<main class="page vs vsh show"><div class="vsh-top"><button class="vsh-bk" data-a="back" aria-label="返回">${I.back}</button><b>${esc(v.ko)}</b><span></span></div>
    <div class="vsh-s one" style="background-image:url(co/vs/${k}.webp?v=1228)"><div class="vsh-in"><span class="vsh-lv${on.length?"":" off"}">${on.length?(need?"輪到你":cast?"● 錄影中":"● 播出中"):"休息中"}</span><h1>${esc(v.name)}</h1><p>${esc(VS_ONE[k]||v.tip)}${mid&&!cast?`<br><span class="vsh-not">${on.length?"這一集沒有邀請你，可以當觀眾看":"還沒有邀請你，公司開這個節目時會通知你"}</span>`:""}</p>
      ${feat?`<button class="vsh-go" data-a="uniGo" data-v="${base}&id=${feat.id}">▶ ${need?"輪到你・進入錄影":cast?"進入錄影":"收看"}</button>`:""}${k==="earth"?`<button class="vsh-pr" data-a="eaPr">自己練習</button>`:""}</div></div>${feat?cbTagM(mid&&feat.mids.includes(mid)?[mid]:feat.mids,feat.ts,!!mid&&feat.mids.includes(mid)):""}
    ${on.length>1||(on.length&&!feat)?`<div class="vsh-row"><h3>${mid?"錄影中":"播出中"}</h3><div class="vsh-sc">${on.map(card).join("")}</div></div>`:""}
    <div class="vsh-row"><h3>${mid?"已播出":"全部集數"}</h3>${done.length?`<div class="vsh-sc">${done.slice(0,30).map(card).join("")}</div>`:`<p class="vsh-none">還沒有播出過</p>`}</div><div style="height:30px"></div></main>`; }
/* 12/2 重播列表（跟直播重播一樣：縮圖＋片長、最新／最舊排序） */
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="vsRpSort"]'); if(!t) return; ui.vsRpOld=!!t.dataset.v; const y=window.scrollY; render(); window.scrollTo(0,y); });
