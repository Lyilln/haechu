/* =========================================================
   年末大賞 HAECHU AWARDS（11/23）
   ・三場典禮分開辦（真實世界也是不同天）：
     HAECHU STAR AWARDS（學 MAMA）：新人賞、年度粉絲票選（大賞）、年度藝人（大賞）
     HAECHU MELODY AWARDS（學 MMA）：本賞 TOP 3、年度歌曲（大賞）
     HAECHU GOLDEN RECORD（學金唱片，隔年 1 月）：唱片本賞、年度專輯（大賞，不開放粉絲投票）
   ・評審＝出道藝人互評（每項投一位，不能投自己的團），不靠管理員
   ・虛擬歌手（打歌節目裡的那些）也一起入圍
   ・今年 1/1～11/30 發的歌、專輯（11/30 改：入圍名單 12/1 公布，之後出道／發歌的算明年，跟 MAMA、MMA 一樣）；粉絲投票 12/1～12/20（每天每項 1 票）
   ・典禮照真的：主持人開場、表演穿插頒獎、每個獎有頒獎人（真實典禮出席過的明星，隨機）、「得獎的是……」再揭曉
   ・還沒開放時只有她（isHussey）看得到示範
   ========================================================= */
const AWK="daisuki_awards", AWV="daisuki_aw_votes";
const AW_CAT=[
  {k:"new",n:"新人賞",en:"BEST NEW ARTIST",kind:"act",w:{j:.35,m:.25,a:.25,f:.15},nw:1},
  {k:"fan",n:"年度粉絲票選",en:"FANS' CHOICE OF THE YEAR",kind:"act",w:{f:1},ds:1,fv:1},
  {k:"art",n:"年度藝人",en:"ARTIST OF THE YEAR",kind:"act",w:{j:.35,m:.25,a:.25,f:.15},ds:1},
  {k:"bon",n:"本賞 TOP 3",en:"TOP 3",kind:"act",w:{m:.6,f:.2,j:.2},top:3},
  {k:"song",n:"年度歌曲",en:"SONG OF THE YEAR",kind:"song",w:{m:.6,f:.2,j:.2},ds:1,fv:1},
  {k:"abon",n:"唱片本賞",en:"ALBUM BONSANG",kind:"alb",w:{a:.6,j:.4},top:3},
  {k:"alb",n:"年度專輯",en:"ALBUM OF THE YEAR",kind:"alb",w:{a:.6,j:.4},ds:1}];
const AW_HOW={j:"評審",m:"打歌成績",a:"專輯銷量",f:"粉絲投票"};
const awCatOf=k=>AW_CAT.find(x=>x.k===k);
/* 頒獎人：真實典禮出席過的演員／藝人（MAMA、MMA、金唱片近年名單），* 是壓軸大賞用的 */
/* 頒獎人、主持人：從一大串真實的演員／偶像／歌手裡隨機抽（每年每個獎固定，大家看到的一樣）；* 是大賞壓軸用的大咖。跟會員撞名的不抽 */
const AW_STARS=["孔劉*","李敏鎬*","金秀賢*","宋慧喬*","全智賢*","玄彬*","孫藝真*","朴敘俊*","李鍾碩*","朴寶劍*","IU*","太妍*","宋仲基*","河正宇*","丁海寅*","朴信惠*",
  "車銀優","金智媛","裴秀智","韓韶禧","金裕貞","宋江","金宣虎","南柱赫","李到晛","邊佑錫","金泰梨","朴炯植","金高銀","申世京","潤娥","林允兒","李聖經","朴恩斌","金惠奫","高允貞","安孝燮","金敏奎","趙寅成","李濬昊","秋泳宇","魯允瑞","申藝恩","文佳煐","金多美","全餘贇",
  "張員瑛","安俞真","Karina","Winter","金采源","許允真","Jisoo","Jennie","Rosé","Lisa","泰民","伯賢","姜丹尼爾","Wendy","Joy","Seulgi","Irene","Yuqi","Miyeon","娜璉","Sana","志效","Ryujin","Yeji","泰容","Mark","Jeno","Jaemin","Hanni","Minji","星翰","沅彬"];
function awStarPool(){ let T; try{ T=npcTaken(); }catch(e){ T=new Set(); } return AW_STARS.filter(x=>!T.has(npcKey(x.replace(/\*$/,"")))); }
const awYear=()=>{ const d=new Date(); return d.getMonth()===0?d.getFullYear()-1:d.getFullYear(); };   /* 1 月的金唱片還算去年的 */
const awSatFrom=(y,m,d)=>{ const t=new Date(y,m,d,20,0); while(t.getDay()!==6) t.setDate(t.getDate()+1); return +t; };
function awCers(y){ y=y||awYear(); const s=awSatFrom(y,11,22);
  return [{k:"star",n:"MAMA AWARDS",sn:"MAMA AWARDS",ref:"MAMA",at:s,cats:["new","fan","art"]},
    {k:"mel",n:"MELON MUSIC AWARDS",sn:"MELON MUSIC AWARDS",ref:"MMA",at:s+864e5,cats:["bon","song"]},
    {k:"gold",n:"GOLDEN DISC AWARDS",sn:"GOLDEN DISC AWARDS",ref:"金唱片",at:awSatFrom(y+1,0,8),cats:["abon","alb"]}]; }
const awCfg=()=>{ const y=awYear(), v=S.get(AWK,{})||{}, C=awCers(y); return {y,on:true,voteFrom:+new Date(y,11,1),voteTo:+new Date(y,11,21),relTo:+new Date(y,11,1),endAt:C[2].at+3*864e5,sp:v.y===y?(v.sp||{}):{},st:v.y===y?(v.st||{}):{},res:v.y===y?(v.res||{}):{}}; };
const awDemoOk=()=>{ try{ return typeof isHussey==="function"&&isHussey(); }catch(e){ return false; } };
const awDemo=()=>!!ui.awDemo&&awDemoOk();
/* 11/30 大賞預演：管理員在這支手機開（試玩模式，什麼都不會傳到雲端），換成 text 之類的帳號跑真正的流程；可以快轉到投票、典禮、結束 */
/* 11/30 測試帳號 test：不用管理員先開，自己登入就能開預演跑真正的大賞（粉絲端） */
const awTester=()=>false;   /* 12/1 test 帳號的大賞預演權限收回 */
const awReh=()=>{ try{ return sbxOn()&&localStorage.getItem("hc_aw_reh")==="1"; }catch(e){ return false; } };
const awT=()=>Date.now()+(awReh()?(+localStorage.getItem("hc_aw_off")||0):0);
const awNow=()=>awDemo()?(ui.awDemo==="vote"?awCfg().voteFrom+3*864e5:ui.awDemo==="wait"?awCfg().voteTo+864e5:ui.awDemo==="show"?awCers()[0].at+3600e3:awCers()[2].at+2*864e5):awT();
const awVoting=()=>{ const c=awCfg(), n=awNow(); return n>=c.voteFrom&&n<c.voteTo; };
const awShown=cer=>awNow()>=cer.at;
const awLive=()=>awReh()||awT()>=awCfg().voteFrom;   /* 投票開始前：只有她看得到示範 */
const awFestShow=()=>awDemoOk()||awReh()||awTester()||(awT()>=awCfg().voteFrom&&awT()<awCfg().endAt);   /* 投票開始自動出現，最後一場典禮後三天消失（粉絲、藝人都一樣） */

/* ---------- 入圍名單與分數 ---------- */
/* 專輯銷量：商城賣出的實體專輯張數（標籤「團名《專輯》版本 ×張數」） */
function awAlbN(gid,title,from){ return (S.get(K.sales,[])||[]).filter(x=>x.type==="album"&&x.gid===gid&&(x.ts||0)>=from&&(!title||String(x.label||"").includes("《"+title+"》"))).reduce((n,x)=>{ const m=/×\s*(\d+)/.exec(x.label||""); return n+(m?+m[1]:1); },0); }
/* 打歌成績：MV 播放＋MV 讚數×5＋一位×300 */
function awSongM(s){ try{ return (songViews(s)||0)+(songMvLikes(s)||0)*5+songStats(s.id).wins.length*300; }catch(e){ return 0; } }
/* 虛擬歌手：打歌節目裡今年拿過一位的先入圍，不夠 4 組再補；成績落在真藝人中位數的 50%～110%，一位一樣 +300 */
function awNpcs(y,base,amax){ const W=getMShow().npcWin||{}, wins={}; Object.keys(W).filter(wk=>String(wk).startsWith(String(y))).forEach(wk=>Object.values(W[wk]||{}).forEach(o=>{ if(o&&o.name){ const nm=npcN(o.name); wins[nm]=(wins[nm]||0)+1; } }));
  const L=NPC_SONGS.map(([o,t])=>[npcN(o),t,o]).slice().sort((a,b)=>(wins[b[0]]||0)-(wins[a[0]]||0)||strHash(y+a[0])%97-strHash(y+b[0])%97).slice(0,4);
  return L.map(([n,t,o0])=>{ const h=strHash("awn"+y+n), r=(h%1000)/1000, r2=((h>>>10)%1000)/1000; return {n,t,m:Math.round(base*(.5+.6*r))+(wins[n]||0)*300,a:Math.round(amax*(.3+.7*r2)),nw:(typeof NPC_INFO!=="undefined"&&NPC_INFO[o0])?+String(NPC_INFO[o0].debut).slice(0,4)===y:h%3===0,al:["1st Mini","Single","1st Album","2nd Mini"][h%4]+` 〈${t}〉`}; }); }
function awPool(){ if(awDemo()) return awDemoPool(); const y=awYear(), from=+new Date(y,0,1), to=awCfg().relTo, m=getMShow();
  const songs=[...m.songs,...(m.ended||[])].filter(s=>groupOf(s.gid)&&songRel(s)>=from&&songRel(s)<to);
  const gids=[...new Set(songs.map(s=>s.gid))], albs=(getAlbums()||[]).filter(a=>a.gid&&gids.includes(a.gid)&&(a.ts||0)>=from&&(a.ts||0)<to);
  const debutYr=gid=>{ const L=[...m.songs,...(m.ended||[])].filter(s=>s.gid===gid).map(songRel).filter(Boolean); return L.length?new Date(Math.min(...L)).getFullYear():0; };
  const acts=gids.map(g=>({id:g,gid:g,name:(groupOf(g)||{}).name||"",m:songs.filter(s=>s.gid===g).reduce((n,s)=>n+awSongM(s),0),a:awAlbN(g,"",from),nw:debutYr(g)===y}));
  const P={acts,songs:songs.map(s=>({id:s.id,gid:s.gid,name:String(s.title||songName(s)),art:(groupOf(s.gid)||{}).name||"",m:awSongM(s)})),
    albs:albs.map(a=>({id:a.id,gid:a.gid,name:a.title||"",art:(groupOf(a.gid)||{}).name||"",a:awAlbN(a.gid,a.title,from)}))};
  return awAddNpc(P,y); }
function awAddNpc(P,y){ const ms=P.acts.map(x=>x.m).sort((a,b)=>a-b), base=Math.max(300,ms.length?ms[Math.floor(ms.length/2)]:300), amax=Math.max(10,...P.acts.map(x=>x.a));
  /* 11/30 她選 B：公平比分數，但虛擬歌手的成績壓在真人最高分以下（打歌成績、歌、專輯銷量都一樣），不會被「配」得比真人高 */
  const capM=Math.max(0,...P.acts.map(x=>x.m||0))*.95, capS=Math.max(0,...P.songs.map(x=>x.m||0))*.95, capA=Math.max(0,...P.acts.map(x=>x.a||0),...P.albs.map(x=>x.a||0))*.95;
  awNpcs(y,base,amax).map(o=>({...o,m:Math.min(o.m,capM),ms:Math.min(o.m,capS),a:Math.min(o.a,capA)})).forEach(o=>{ const g="npc:"+o.n; P.acts.push({id:g,gid:g,name:o.n,m:o.m,a:o.a,nw:o.nw,npc:1,ttl:o.t}); P.songs.push({id:"npcs:"+o.n,gid:g,name:o.t,art:o.n,m:o.ms,npc:1}); P.albs.push({id:"npca:"+o.n,gid:g,name:o.al,art:o.n,a:o.a,npc:1,ttl:o.t}); });
  return P; }
function awDemoPool(){ if(ui.awDP) return ui.awDP; const names=(typeof GROUPS!=="undefined"?GROUPS:[]).filter(g=>g&&g.name&&g.id!=="tdm_g").slice(0,5).map(g=>[g.id,g.name]);
  const L=names.length>=3?names:[["dA","HUSSEY"],["dB","veres"],["dC","Yonni"],["dD","TW-IN"]], h=x=>strHash("aw"+x);
  const P={acts:L.map(([g,n],i)=>({id:g,gid:g,name:n,m:300+h(n)%900,a:h(n+"a")%40,nw:i!==1})),
    songs:L.map(([g,n],i)=>({id:"ds_"+g,gid:g,name:["Starlight","Butterfly Effect","Pink Moon","Hush","Bloom"][i%5],art:n,m:300+h(n+"s")%1200})),
    albs:L.map(([g,n],i)=>({id:"da_"+g,gid:g,name:["1st Mini 〈Dream〉","Single 〈Hello〉","1st Album 〈Wings〉","2nd Mini 〈Twinkle〉","Single 〈Snow〉"][i%5],art:n,a:5+h(n+"b")%60}))};
  return ui.awDP=awAddNpc(P,awYear()); }
function awVotes(){ if(awDemo()){ if(!ui.awDV){ const P=awDemoPool(), f={}; [["song",P.songs,"id"],["fan",P.acts,"gid"]].forEach(([k,L,f2])=>{ f[k]={}; for(let i=0;i<40;i++) f[k]["d"+i]={d:L[strHash(k+i)%L.length][f2]}; }); ui.awDV={f,j:{}}; } return ui.awDV; }
  const V=(S.get(AWV,{})||{})[awYear()]||{}; return {f:V.f||{},j:V.j||{}}; }
const awFanCount=(cat,id)=>{ const F=(awVotes().f||{})[cat]||{}; let n=0; Object.values(F).forEach(o=>Object.values(o||{}).forEach(v=>{ if(v===id) n++; })); return n; };
const awJudgeCount=(cat,id)=>Object.values((awVotes().j||{})[cat]||{}).filter(v=>v===id).length;
const awList=(P,kind)=>kind==="song"?P.songs:kind==="alb"?P.albs:P.acts;
function awNoms(cat){ const c=awCatOf(cat); let L=awList(awPool(),c.kind); if(c.nw) L=L.filter(x=>x.nw); return L; }
/* 分數：每一項跟入圍者裡最高的比（最高＝100），乘上比重 */
function awScore(cat){ const c=awCatOf(cat), jk=cat==="new"||cat==="bon"?"art":cat==="abon"?"alb":cat, L=awNoms(cat);
  const raw=L.map(x=>({x,m:x.m||0,a:x.a||0,f:awFanCount(c.kind==="song"?"song":"fan",c.kind==="song"?x.id:x.gid),j:awJudgeCount(jk,x.id)+(awDemo()?strHash("j"+cat+x.id)%5:0)}));
  const mx=k=>Math.max(1,...raw.map(r=>r[k]));
  return raw.map(r=>{ let t=0; Object.keys(c.w).forEach(k=>{ t+=r[k]/mx(k)*c.w[k]*100; }); return {...r,t:Math.round(t*10)/10}; }).sort((a,b)=>b.t-a.t||strHash(a.x.id)-strHash(b.x.id)); }
const awPick=k=>{ const c=awCatOf(k), S0=awScore(k); return (c.top?S0.slice(0,c.top):S0.slice(0,1)).map(r=>r.x.id); };
function awWinners(){ const c=awCfg(), R={}; AW_CAT.forEach(k=>{ R[k.k]=!awDemo()&&c.res[k.k]?c.res[k.k]:awPick(k.k); }); return R; }
/* 頒獎人：每年每個獎固定兩位（大家看到的一樣），大賞一定有一位重量級 */
function awPick2(seed,big){ const L=awStarPool(), B=L.filter(x=>/\*$/.test(x)), R=L.filter(x=>!/\*$/.test(x)), h=strHash(seed); const a=big&&B.length?B[h%B.length]:R[h%R.length]; let k=(h>>>5)%R.length, b=R[k]; if(b===a) b=R[(k+1)%R.length]; return [a,b].map(x=>String(x||"").replace(/\*$/,"")); }
function awPres(cer,cat){ return awPick2(awYear()+cer+cat,!!awCatOf(cat).ds); }
const awHosts=cer=>awPick2(awYear()+cer+"host",false);

/* ---------- 小工具 ---------- */
const awCover=x=>{ try{ if(!x.npc&&x.gid&&!awDemo()){ const so=[...getMShow().songs,...(getMShow().ended||[])].filter(s=>s.gid===x.gid).sort((a,b)=>songRel(b)-songRel(a))[0]; if(so){ const h=songCover(so.gid,so.title); if(/<img/.test(h)) return h; } } }catch(e){} return muNpcCover(x.art||x.name||"",x.art?x.name:(x.ttl||"")); };
const awNm=x=>`<b>${esc(x.name)}</b>${x.art?`<small>${esc(x.art)}</small>`:""}`;
const awLeft=ms=>{ const d=Math.floor(ms/864e5), h=Math.floor(ms%864e5/36e5); return d>0?`${d} 天 ${h} 小時`:h>0?`${h} 小時 ${Math.floor(ms%36e5/6e4)} 分`:`${Math.max(0,Math.floor(ms/6e4))} 分`; };
const awMd=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`; };
const awToday=()=>new Date().toISOString().slice(0,10);
const awMyFan=cat=>{ const me=awDemo()?"me":myEmail(); return (((awVotes().f||{})[cat]||{})[me]||{})[awToday()]; };
function awMyGid(){ if(awDemo()) return ui.awDemoA?awPool().acts[0].gid:""; const s=session()||{}, a=ACCOUNTS[s.email]||{}, m=s.role==="artist"?s.member:(a.member||""); return m&&MEMBERS[m]?MEMBERS[m].group:""; }
const awMyMid=()=>{ if(awDemo()) return ui.awDemoA?"demo":""; const s=session()||{}, a=ACCOUNTS[s.email]||{}; return s.role==="artist"?s.member:(a.member||""); };
/* 11/30 藝人類的獎（新人、年度藝人、粉絲票選、本賞）放藝人的照片，不是歌的封面；歌、專輯才放封面 */
const awActImg=x=>{ try{ if(x.id!==x.gid) return ""; let g=x.gid; if(String(g).startsWith("npc:")&&typeof GROUPS!=="undefined"){ const G=GROUPS.find(y=>y&&y.name===x.name); if(G) g=G.id; } const p=gPhoto(g); return p?`<img src="${p}" alt="">`:""; }catch(e){ return ""; } };
const awCov4=x=>`<span class="aw-cv mu2-cv">${awActImg(x)||awCover(x)}</span>`;

/* ---------- 入口（粉絲 FEST、藝人 FOC） ---------- */
/* 12/14 FEST 的大賞卡：一行日期＋一顆主按鈕（看現在的狀態換），最後一天才寫截止時間 */
const awRmK=()=>acK("hc_aw_rm");
function awFestHtml(art){ if(!awFestShow()) return ""; const c=awCfg(), n=awT(), cur=awCur(n), pre=n<c.voteFrom, vt=awVoting(), last=vt&&c.voteTo-n<864e5, hm=t=>{ const d=new Date(t); return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
  let rm=""; try{ rm=localStorage.getItem(awRmK())||""; if(rm==="1"&&vt&&!art){ localStorage.setItem(awRmK(),"done"); setTimeout(()=>toast("年末大賞開放投票了！"),300); } }catch(e){}
  const voted=!art&&vt&&!!awMyFan("fan");
  const line=!awLive()?"示範・只有你看得到":pre?`${awMd(c.voteFrom)} 開放粉絲投票`:vt?(last?`今天 ${hm(c.voteTo)} 截止投票`:`投票到 ${awMd(c.voteTo-1)}`):cur?(n>=cur.at?`${cur.sn} 典禮進行中`:`${cur.sn}・${awMd(cur.at)} 20:00`):"三場典禮的得獎名單";
  const go=art?["focGo","awards","查看"]:pre?(rm?["","","已設定提醒"]:["awRemind","","開放時提醒我"]):vt?(voted?["","","今天已投"]:["coreGo","awards","去投票"]):cur&&n>=cur.at?["coreGo","awards","看典禮"]:["coreGo","awards","查看"];
  return `${art?"":`<div class="fz-sh"><b>年末大賞</b><span>${c.y}</span></div>`}<div class="aw-fz"><button class="aw-fz-m" data-a="${art?"focGo":"coreGo"}" data-v="awards"><span class="aw-fz-t"><i>${c.y}</i><b>年末</b><b>大賞</b></span><span class="aw-fz-s"><b>年末大賞</b><small class="${last?"hot":""}">${line}</small></span></button>${go[0]?`<button class="aw-fz-b" data-a="${go[0]}" data-v="${go[1]}">${go[2]}</button>`:`<span class="aw-fz-b off">${go[2]}</span>`}</div>`; }
/* 現在這個時間點的典禮：典禮開始後一天內都還是它，之後換下一場；三場都過了＝null（顯示全部得獎名單） */
const awShE=x=>x.at+awSecOf(awSteps(x))*1e3;   /* 這一場直播播完的時間 */
const awCur=n=>awCers().find(x=>(n||awNow())<awShE(x))||null;   /* 11/30 播完就換下一場（剛播完的收進「重播」） */
/* 重播列表：每張一樣大小的橫卡（1～3 場都一樣），卡上看大賞得主 */
function awRpHtml(){ const n=awNow(), D=awCers().filter(x=>n>=awShE(x)); if(!D.length) return ""; const W=awWinners(), P=awPool(), find=(k,id)=>awList(P,awCatOf(k).kind).find(x=>x.id===id);
  return `<section class="aw-rpw"><div class="aw-rph"><b>重播</b><small>只在年末大賞裡看得到</small></div>${D.map(x=>`<button class="aw-rp aw-c-${x.k}" data-a="awShow" data-v="${x.k}"><span class="aw-rp-th"><i>▶</i><b>${x.sn.replace(" AWARDS","").replace(" MUSIC","")}</b><em>${awMd(x.at)}</em></span><span class="aw-rp-tx"><b>${x.n}</b>${x.cats.slice().reverse().map(k=>{ const w=(W[k]||[]).map(id=>find(k,id)).filter(Boolean); return `<small><span>${awCatOf(k).n}</span><em>${w.map(y=>esc(y.art||y.name)).join("、")||"從缺"}</em></small>`; }).join("")}</span></button>`).join("")}</section>`; }

/* ---------- 主頁：上面切三場典禮，一次只看一場（頁面不會太長） ---------- */
function viewAwards(head){ head=head||coreHead; if(!awFestShow()) return head("年末大賞")+`<main class="page"><p class="me-none">年末大賞還沒開始</p></main>`;
  if(!awDemo()&&awDemoOk()&&!awLive()) ui.awDemo="vote";
  const c=awCfg(), C=awCers(), n=awNow(), cur=awCur(n), gid=awMyGid();
  if(!ui.awSeen){ ui.awSeen=1; setTimeout(()=>{ const ep=awEpDue(); if(ep&&/p=awards|tab=foc/.test(location.hash)) awEpPlay(ep); },30); }   /* 11/30 有該播的節目就先播（粉絲、藝人一樣） */   /* 一點開：滿屏告訴大家現在是哪一場 */
  if(cur){   /* 還在進行中：只顯示當下這一場 */
    const shown=awShown(cur), myIn=gid&&cur.cats.some(k=>awNoms(k).some(x=>x.gid===gid)), fv=AW_CAT.filter(x=>x.fv).map(x=>x.k);   /* 11/30 投票期間三場的粉絲投票項目一起開（年度歌曲在 MELON，但一樣 12/1～12/20 投） */
    const st=awVoting()?`<b>粉絲投票中</b><span>${awMd(c.voteFrom)}～${awMd(c.voteTo-1)}・還有 ${awLeft(c.voteTo-n)}</span>`:shown?`<b>典禮進行中</b><span>${awMd(cur.at)} 20:00 開場</span>`:`<b>典禮倒數 ${awLeft(cur.at-n)}</b><span>${awMd(cur.at)} 20:00 開場</span>`;
    const pre=n<c.voteFrom, tgt=pre?c.voteFrom:awVoting()?c.voteTo:cur.at, tlb=pre?"粉絲投票開始":awVoting()?"粉絲投票截止":"頒獎典禮開始", L0=Math.max(0,tgt-n), cdn=[[Math.floor(L0/864e5),"天"],[Math.floor(L0%864e5/36e5),"時"],[Math.floor(L0%36e5/6e4),"分"]];
    const hero=`<section class="aw-hero aw-poster"><div class="aw-hero-glow"></div><small>${c.y} 年末大賞</small><h1>${cur.n}</h1><p class="aw-hero-p">${awMd(cur.at)} 20:00 頒獎</p>${!shown&&n>=cur.at-AW_RC*1e3?`<button class="aw-enter" data-a="awLiveIn"><span>●</span><b>紅毯直播中・進場</b><i>›</i></button>`:""}${shown?(()=>{ const shE=cur.at+awSecOf(awSteps(cur))*1e3; if(n<shE) return `<button class="aw-enter" data-a="awLiveIn" data-v="${cur.k}"><span>●</span><b>進場看直播</b><i>›</i></button>`;
      const C=awCers(), nx=C[C.findIndex(x=>x.k===cur.k)+1], L1=nx?Math.max(0,nx.at-n):0;
      return `<button class="aw-enter" data-a="awShow" data-v="${cur.k}"><span>🎬</span><b>看重播</b><i>›</i></button>${nx?`<p class="aw-cdl" style="margin-top:14px">下一場 ${nx.n}・${awMd(nx.at)} 20:00</p><div class="aw-cdn">${[[Math.floor(L1/864e5),"天"],[Math.floor(L1%864e5/36e5),"時"],[Math.floor(L1%36e5/6e4),"分"]].map(([v,u])=>`<div><b>${String(v).padStart(2,"0")}</b><span>${u}</span></div>`).join("")}</div>`:""}`; })():(L0<864e5?`<p class="aw-cdl">${tlb}還有</p><div class="aw-cdn">${cdn.map(([v,u])=>`<div><b>${String(v).padStart(2,"0")}</b><span>${u}</span></div>`).join("")}</div>`:`<p class="aw-cdl">${tlb}・${awMd(tgt)}</p>`)}</section>`;   /* 12/14 平常只留一行日期，最後一天才放倒數 */
    const stp=`<div class="aw-steps">${[["粉絲投票",n<c.voteTo,n>=c.voteTo],["等頒獎",n>=c.voteTo&&!shown,shown],["頒獎典禮",shown,false]].map(([t,on,ok],i)=>`<span class="${on?"on":ok?"ok":""}">${ok?"✓":"①②③"[i]} ${t}</span>`).join("")}</div>`;
    return head("年末大賞","awards")+`<main class="page aw aw-c-${cur.k}">${hero}${stp}${awRpHtml()}${shown?awResHtml(cur):""}${awVoting()&&fv.length?awVoteHtml(fv,route().role==="artist"):""}${myIn&&!shown?awArtHtml(gid,cur):""}${shown?"":awNomsHtml(cur)}${awDemoBar()}</main>`; }
  /* 三場都結束：三場的得獎名單（留三天） */
  const hero=`<section class="aw-hero aw-poster"><div class="aw-hero-glow"></div><small>${c.y} 年末大賞</small><h1>全部典禮<br>圓滿結束</h1><p class="aw-hero-p">謝謝每一位粉絲的支持・明年見</p></section>`;
  return head("年末大賞","awards")+`<main class="page aw aw-c-gold">${hero}${awRpHtml()}${awDemoBar()}</main>`; }
/* 開場滿屏 */
function awSplash(cur){ if(!/p=awards/.test(location.hash)) return; const c=awCfg(), n=awNow();
  const k=cur?cur.k:"gold", t=cur?cur.n:"年末大賞", st=!cur?"三場典禮都結束了，來看得獎名單":awVoting()?`粉絲投票中・還有 ${awLeft(c.voteTo-n)}`:n>=cur.at?"典禮進行中！":`典禮倒數 ${awLeft(cur.at-n)}`;
  setLayer(`<div class="aws aws-sp0 aw-c-${k}" data-a="awSplashX"><div class="aws-beams"><i></i><i></i><i></i></div><div class="aws-in"><div class="aws-open"><small>${c.y} 年末大賞</small><h1>${esc(t)}</h1></div>${cur?`<p class="aws-sp0-d">${awMd(cur.at)} 20:00</p><p class="aws-sp0-c">${cur.cats.map(x=>awCatOf(x).n).join("・")}</p>`:""}<div class="aws-sp0-st">${st}</div><button class="aws-btn" data-a="awSplashX">進入</button></div></div>`); }
window.addEventListener("hashchange",()=>{ if(!/p=awards/.test(location.hash)) ui.awSeen=0; });

/* 粉絲：今天的票（每項每天 1 票） */
function awVoteHtml(cats,ro){ const cat=cats.includes(ui.awVc)?ui.awVc:cats[0], P=awPool(), c=awCatOf(cat), L=awList(P,c.kind), key=c.kind==="song"?"song":"fan", idOf=x=>c.kind==="song"?x.id:x.gid, mine=ro?"":awMyFan(key);
  const rk=L.map(x=>({x,n:awFanCount(key,idOf(x))})).sort((a,b)=>b.n-a.n), pub=c.w.f===1&&rk.some(r=>r.n>0), sel=ro?"":mine||(ui.awSel||{})[key], sx=sel&&L.find(x=>idOf(x)===sel);
  return `<section class="aw-card aw-vote"><div class="aw-h"><b>${ro?"粉絲投票中":cats.length>1?"今天的票":c.n}</b><span>${ro?"只有粉絲可以投":mine?"今天的票投好了":"今天的 1 票，投給誰？"}</span></div>
    ${cats.length>1?`<nav class="aw-seg">${cats.map(k=>`<button class="${k===cat?"on":""}" data-a="awVc" data-v="${k}">${awCatOf(k).n}</button>`).join("")}</nav>`:""}
    <div class="aw-vg">${rk.map(({x,n})=>{ const id=idOf(x); return `<button class="aw-vt ${sel===id?"sel":""} ${mine&&mine!==id?"dim":""}" data-a="awPick" data-c="${key}" data-v="${id}" ${mine||ro?"disabled":""}>${awCov4(x)}<span class="aw-vt-n">${awNm(x)}</span>${pub?`<em>${rollN("awv:"+key+":"+id,n)} 票</em>`:""}${sel===id?`<i class="aw-vt-ck">✓</i>`:""}</button>`; }).join("")}</div>
    ${ro?"":mine?`<div class="aw-vcta done">✓ 投給 ${esc(sx?(sx.art||sx.name):"")}・明天 00:00 再來投</div>`:sx?`<button class="aw-vcta" data-a="awVote" data-c="${key}" data-v="${sel}">投給 ${esc(sx.art||sx.name)}</button>`:`<div class="aw-vcta off">先點一位，再按這裡投出</div>`}</section>`; }
/* 入圍名單（典禮前；分數不公開） */
function awNomsHtml(cer){ return `<section class="aw-card"><div class="aw-h"><b>入圍名單</b><span>${awMd(cer.at)} 揭曉</span></div>${cer.cats.slice().reverse().map(k=>{ const c=awCatOf(k), L=awNoms(k); return `<div class="aw-cat ${c.ds?"ds":""}"><div class="aw-ch"><b>${c.n}</b>${c.ds?`<em>大賞</em>`:""}<small>${c.en}</small></div><div class="aw-nl">${L.length?L.map(x=>`<span class="aw-n">${awCov4(x)}${awNm(x)}</span>`).join(""):`<span class="aw-none">今年沒有入圍者</span>`}</div></div>`; }).join("")}
  <button class="aw-howbtn" data-a="awHow">評選方式 ${ui.awHow?"▴":"▾"}</button>${ui.awHow?`<div class="aw-hows">${cer.cats.map(k=>{ const c=awCatOf(k); return `<p><b>${c.n}</b>綜合${Object.keys(c.w).map(w=>AW_HOW[w]).join("、")}評選${c.top?`，選出 ${c.top} 組`:""}</p>`; }).join("")}</div>`:""}</section>`; }
/* 入圍藝人：得獎感言＋年末舞台＋評審票 */
function awArtHtml(gid,cer){ const c=awCfg(), sp=awDemo()?(ui.awSp||{}):c.sp, stg=awDemo()?(ui.awSt||{}):c.st, V=awVotes().j||{}, mid=awMyMid(), mine=cer.cats.filter(k=>awNoms(k).some(x=>x.gid===gid));
  const jc=cer.cats.filter(k=>awCatOf(k).w.j&&!["new","bon","abon"].includes(k)), vods=awDemo()?[]:getVods(gid).slice(0,8), myV=stg[cer.k+"|"+gid];
  return `<section class="aw-card aw-me"><div class="aw-h"><b>你入圍了 ${mine.length} 項 🎉</b><span>只有你看得到</span></div><p class="aw-how">入圍不代表得獎，得獎名單在典禮上才會揭曉。</p>
    <div class="aw-h sub"><b>得獎感言</b><span>如果得獎，會出現在典禮上</span></div>
    ${mine.map(k=>{ const t=sp[gid+"|"+k]||""; return `<button class="aw-sp" data-a="awSpeech" data-v="${k}"><b>${awCatOf(k).n}</b><small>${t?esc(t.slice(0,40))+(t.length>40?"…":""):"還沒寫"}</small><i>${t?"改":"寫"}</i></button>`; }).join("")}
    <div class="aw-h sub"><b>紅毯照</b><span>選填・典禮前的紅毯會用；沒放就用專輯封面</span></div>
    <div class="aw-rcup">${upCell("awrc|"+gid,"","3/4")}</div>
    <div class="aw-h sub"><b>年末舞台</b><span>選填・典禮中間播</span></div>
    <button class="aw-sp" data-a="awUp" data-c="${cer.k}"><b>${String(myV||"").startsWith("u:")?"已上傳舞台影片":"上傳舞台影片"}</b><small id="awUpP">${String(myV||"").startsWith("u:")?"典禮上會播這支":"直接從手機選影片"}</small><i>${String(myV||"").startsWith("u:")?"換":"選"}</i></button>
    ${vods.length?`<p class="aw-how">或從 VOD 選一支：</p>`:""}${vods.length?`<div class="aw-stg">${vods.map(v=>`<button class="${myV===v.id?"on":""}" data-a="awStage" data-c="${cer.k}" data-v="${myV===v.id?"":v.id}">${vodThumb(v)}<b>${esc(v.title)}</b></button>`).join("")}</div>`:""}
    ${jc.length?`<div class="aw-h sub"><b>藝人互評</b><span>你也是評審</span></div><p class="aw-how">每個獎選一位你覺得最該得獎的。不能選自己的團，投票結束前都可以改。</p>${jc.map(k=>{ const L=awNoms(k).filter(x=>x.gid!==gid), my=(V[k]||{})[mid]; const pk=L.find(x=>x.id===my); return `<div class="aw-jv"><div class="aw-jvh"><b>${awCatOf(k).n}</b><span class="${pk?"done":""}">${pk?`已投 ${esc(pk.name)}`:"還沒投"}</span></div><div class="aw-jvl">${L.map(x=>`<button class="${my===x.id?"on":""}" data-a="awJudge" data-c="${k}" data-v="${x.id}" aria-pressed="${my===x.id}">${awCov4(x)}<i class="aw-jck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><b>${esc(x.name)}</b>${x.art?`<small>${esc(x.art)}</small>`:""}</button>`).join("")||"<small>沒有可以投的</small>"}</div></div>`; }).join("")}`:""}</section>`; }
/* 得獎名單（典禮後） */
function awResHtml(cer){ const W=awWinners(), P=awPool(), find=(k,id)=>awList(P,awCatOf(k).kind).find(x=>x.id===id);
  return `<section class="aw-card"><div class="aw-h"><b>得獎名單</b><span>${cer.sn}</span></div>${cer.cats.slice().reverse().map(k=>{ const c=awCatOf(k); return `<div class="aw-rw ${c.ds?"ds":""}"><small>${c.n}${c.ds?"・大賞":""}</small>${(W[k]||[]).map(id=>{ const x=find(k,id); return x?`<span class="aw-n">${awCov4(x)}${awNm(x)}</span>`:""; }).join("")||`<span class="aw-none">從缺</span>`}</div>`; }).join("")}</section>`; }
function awRehBar(){ if(awReh()){ const c=awCfg(), C=awCers(), n=awT(), d=new Date(n); return `<div class="aw-demo"><b>大賞預演中（只在這支手機，不會傳到雲端）・現在是 ${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}</b><div>${[["投票第 1 天",c.voteFrom+36e5],["投票最後一天",c.voteTo-6*36e5],["投票截止",c.voteTo+36e5],...C.flatMap(x=>[[x.sn+" 紅毯",x.at-AW_RC*1e3+3e4],[x.sn+" 開場",x.at],[x.sn+" 播完後",x.at+3*36e5]]),["全部結束",C[2].at+864e5+36e5]].sort((p,q)=>p[1]-q[1]).map(([t,at])=>`<button data-a="awRehGo" data-v="${at}">${t}</button>`).join("")}</div><div><button data-a="awRehEnd">結束預演（全部清掉）</button></div></div>`; }
  if((isAdminAcct()||awTester())&&!sbxOn()) return `<div class="aw-demo"><b>大賞預演</b><p style="margin:4px 0 8px;font-size:12px;opacity:.75">開了之後，這支手機進入試玩模式（不會傳到雲端），可以換成 text 之類的帳號，照真正的流程跑：投票、入圍藝人寫感言、上傳舞台、互評、三場典禮。</p><div><button data-a="awRehOn">開始預演</button></div></div>${isAdminAcct()?awVoteChkHtml():""}`; return ""; }
function awDemoBar(){ const rb=awRehBar(); if(rb) return rb; if(!awDemoOk()||awLive()) return ""; return `<div class="aw-demo"><b>示範（只有你看得到）</b><div>${[["vote","投票期"],["wait","等典禮"],["show","典禮當晚"],["done","三場都結束"]].map(([k,n])=>`<button class="${ui.awDemo===k?"on":""}" data-a="awDemoPh" data-v="${k}">${n}</button>`).join("")}</div><div>${[["","粉絲畫面"],["1","入圍藝人畫面"]].map(([k,n])=>`<button class="${(ui.awDemoA?"1":"")===k?"on":""}" data-a="awDemoA" data-v="${k}">${n}</button>`).join("")}</div></div>`; }

/* ---------- 頒獎典禮（全螢幕）：開場 → 表演 → 頒獎（頒獎人上台 → 入圍 → 得獎的是…… → 揭曉＋感言）→ … → 結束 ---------- */
function awSteps(cer){ const c=awCfg(), stg=awDemo()?(ui.awSt||{}):c.st, gs=[...new Set(cer.cats.flatMap(k=>awNoms(k).map(x=>x.gid)))];
  const perf=gs.map(g=>{ const sv=stg[cer.k+"|"+g]||"", v=sv&&!sv.startsWith("u:")&&vodOf(sv); if(sv.startsWith("u:")) return {t:"perf",g,u:sv.slice(2)}; if(v) return {t:"perf",g,v:v.id}; if(String(g).startsWith("npc:")) return null; if(awDemo()) return {t:"perf",g}; const v2=(typeof getVods==="function"?getVods(g):[])[0]; return v2?{t:"perf",g,v:v2.id}:null; })   /* 11/30 藝人沒選舞台：自動播她最新的一支 VOD（真的頒獎典禮一定有表演） */.filter(Boolean);
  const N=cer.cats.length, st=[{t:"open"}]; cer.cats.forEach((k,i)=>{ if(i===N-1) perf.slice(N-1).forEach(p=>st.push(p)); else if(perf[i]) st.push(perf[i]); st.push({t:"intro",k},{t:"noms",k},{t:"drum",k},{t:"win",k}); }); st.push({t:"end"}); return st; }
/* ===== 11/30 節目（照 PRODUCE DAY）：一點進來（粉絲、藝人一樣）自動全屏播；每一段每人只自動播一次，之後可以重看
   ・12/1 起：入圍名單公布特輯　・典禮前一小時：紅毯　・典禮：跟時鐘走（晚進來就從現在這一段開始，LIVE）；播完還沒看過的＝重播 ===== */
const AW_SEC={open:10,intro:7,noms:9,drum:5,win:12,perf:200,end:10,rco:8,rcw:7,rce:8};
const awEpK=()=>"hc_aw_ep@"+String((session()||{}).email||"").toLowerCase()+"@"+awYear();
const awEpSeen=()=>{ try{ return JSON.parse(localStorage.getItem(awEpK())||"{}")||{}; }catch(e){ return {}; } };
const awEpMark=id=>{ const o=awEpSeen(); o[id]=Date.now(); try{ localStorage.setItem(awEpK(),JSON.stringify(o)); }catch(e){} };
const awSecOf=st=>st.reduce((n,x)=>n+(x.d||AW_SEC[x.t]||8),0);
function awRcSteps(cer){ const gs=[...new Set(cer.cats.flatMap(k=>awNoms(k).map(x=>x.gid)))], n=Math.max(1,gs.length), slot=(AW_RC-20-20)/n, ads=awAds(), st=[{t:"rco",d:20}]; let k=0, l=0;
  gs.forEach((g,i)=>{ st.push({t:"rcw",g,d:15}); let rest=slot-15; if(ads.length&&i%3===2&&rest>40){ for(let j=0;j<2;j++) st.push({t:"ad",a:ads[(k++)%ads.length],d:15}); rest-=30; }   /* 11/30 每三組到場才進一次廣告（一次兩支），其他時間是紅毯現場 */
    const m=Math.max(1,Math.round(rest/25)); for(let j=0;j<m;j++) st.push({t:"rcl",l:l++,d:rest/m}); }); st.push({t:"rce",d:20}); return st; }
const awAds=()=>AW_ADS.map((x,i)=>i).filter(i=>AW_ADS[i][0]!=="PRODUCE DAY"||(typeof svVoting==="function"&&(()=>{ try{ return svVoting(); }catch(e){ return false; } })()));   /* 選秀沒在播就不打選秀的廣告 */   /* 11/30 紅毯一小時：藝人一組一組到場，中間插 App 內的廣告；最後一組到場後直接接開場 */
const AW_RC=600;   /* 11/30 紅毯 10 分鐘（典禮本身十幾分鐘，紅毯不要等太久）：19:50 開始 */
/* 12/2 廣告圖（ChatGPT 生的，放在 co/ad/）：圖慢慢推近、光掃過、字一行一行進來；ALBUM 的字放上面 */
const AW_AD_IMG=["tie","ms","album","produce","stage"];
const AW_ADS=[["TIE","跟喜歡的藝人一對一聊天","TIE 券・SHOP 販售中"],["MEMBERSHIP","加入後演唱會直接擁有官方應援棒","SHOP → Membership"],["ALBUM","年末限定，專輯小卡現在入手","SHOP"],["PRODUCE DAY","國民製作人，今天的票投了嗎？","FEST → 選秀"],["打歌舞台","每週投出你的一位","打歌舞台"]];   /* 演唱會還沒有人開過，先不打廣告 */
function awNomSteps(){ const st=[{t:"nopen"}]; awCers().forEach(cer=>{ st.push({t:"ncer",ck:cer.k}); cer.cats.forEach(k=>st.push({t:"ncat",k,ck:cer.k})); }); st.push({t:"nend"}); return st; }
function awEpDue(){ if(awDemo()) return null; const n=awNow();   /* 11/30 只有直播現場（紅毯＋典禮）才全屏；投票、等頒獎都不全屏 */
  for(const cer of awCers()){ const rc=awRcSteps(cer), sh=awSteps(cer), rcS=cer.at-AW_RC*1e3, shE=cer.at+awSecOf(sh)*1e3;
    if(n>=rcS&&n<cer.at) return {id:"rc_"+cer.k,cer,st:rc,live:1,rc:1,t0:rcS};   /* 紅毯：一小時內一直輪播到場畫面，什麼時候進來都是「現在」那一段 */
    if(n>=cer.at&&n<shE) return {id:"show_"+cer.k,cer,st:sh,live:1,t0:cer.at}; }
  return null; }
/* 跟時鐘走：算出現在播到第幾段、這一段還剩幾秒 */
function awLivePos(S0){ let e=(awNow()-S0.t0)/1e3; if(S0.loop) e=e%Math.max(1,awSecOf(S0.st)); for(let i=0;i<S0.st.length;i++){ const d=S0.st[i].d||AW_SEC[S0.st[i].t]||8; if(e<d) return {i,left:d-e}; e-=d; } return {i:S0.st.length-1,left:0}; }
function awEpPlay(ep){ awEpMark(ep.id); clearInterval(ui.awCamT); ui.awS={cer:ep.cer,st:ep.st,i:0,live:!!ep.live,t0:ep.t0,ep:ep.id,loop:!!ep.loop,rc:!!ep.rc}; if(ep.live) ui.awS.i=awLivePos(ui.awS).i; awShowDraw(); }
function awShow(k){ const cer=awCers().find(x=>x.k===k); if(!cer) return; AW_AD_IMG.forEach(n=>{ const im=new Image(); im.src=`co/ad/${n}.webp`; }); ui.awS={cer,i:0,st:awSteps(cer),rp:1,seen:{}}; awShowDraw(); }
/* 11/30 重播的章節：開場／每個舞台／每個獎／結尾 */
function awChapters(S0){ const P=awPool(), out=[]; S0.st.forEach((s,i)=>{ if(s.t==="open") out.push({i,a:"開場",b:"主持人開場"}); else if(s.t==="perf"){ const A=awPool().acts.find(x=>x.gid===s.g)||{name:(groupOf(s.g)||{}).name||""}; out.push({i,a:"舞台",b:A.name||""}); } else if(s.t==="intro"){ const c=awCatOf(s.k); out.push({i,a:"頒獎",b:c.n,ds:c.ds}); } else if(s.t==="end") out.push({i,a:"結尾",b:"SEE YOU NEXT YEAR"}); }); return out; }
/* 11/30 得獎的是團體還是 SOLO（台詞跟著換：我／我們、她／她們、成員們） */
const awSolo=x=>{ try{ let g=x.gid; if(String(g).startsWith("npc:")&&typeof GROUPS!=="undefined"){ const G=GROUPS.find(y=>y&&y.name===(x.art||x.name)); if(G) g=G.id; } const G=groupOf(g); if(G&&G.solo) return true; return typeof groupArtists==="function"?groupArtists(g).length<=1:false; }catch(e){ return false; } };
const awCams=(L,all)=>`<div class="aws-cams n${Math.min(L.length,4)} ${all?"all":""} ${L.length>4?"many":""}">${L.map(x=>`<div class="aws-cam">${awCov4(x)}<b>${esc(x.art||x.name)}</b></div>`).join("")}</div>`;
const awLetters=t=>`<h2 class="aws-wn">${[...String(t)].map((ch,i)=>`<span style="-webkit-animation-delay:${(.35+i*.07).toFixed(2)}s;animation-delay:${(.35+i*.07).toFixed(2)}s">${ch===" "?"&nbsp;":esc(ch)}</span>`).join("")}</h2>`;
const awSay=(who,t)=>`<div class="aws-say"><div><small>${esc(who)}</small><p>${t}</p></div></div>`;   /* 不放頭貼：只寫名字 */
function awShowDraw(){ const S0=ui.awS; if(!S0) return; const cer=S0.cer, s=S0.st[S0.i], P=awPool(), W=awWinners(), c=awCfg(), sp=awDemo()?(ui.awSp||{}):c.sp, prog=`<div class="aws-pg"><i style="width:${Math.round(S0.i/(S0.st.length-1)*100)}%"></i></div>`;
  const find=(k,id)=>awList(P,awCatOf(k).kind).find(x=>x.id===id), H=awHosts(cer.k);
  let body="";
  if(s.t==="nopen") body=`<div class="aws-open"><small>${c.y} 年末大賞</small><h1><i>NOMINEES</i>入圍名單公布</h1></div>${awSay(H[0],`各位粉絲晚安！${c.y} 年末大賞的入圍名單，現在公布！`)}${awSay(H[1],"今年有三場典禮，我們一場一場來看。")}`;
  else if(s.t==="ncer"){ const cx=awCers().find(x=>x.k===s.ck); body=`<div class="aws-open aw-c-${cx.k}"><small>${awMd(cx.at)} 20:00</small><h1>${cx.n}</h1></div>${awSay(H[0],`接下來是 ${cx.n}！`)}`; }
  else if(s.t==="ncat"){ const cat=awCatOf(s.k), L=awNoms(s.k); body=`<div class="aws-cat ${cat.ds?"ds":""}">${cat.ds?`<em>DAESANG</em>`:""}<small>${cat.en}</small><b>${cat.n}</b></div>${L.length?awCams(L,1):`<p class="aws-none">今年沒有入圍者</p>`}${awSay(H[(S0.i)%2],L.length?`「${cat.n}」入圍的是：${L.map(x=>esc(x.art||x.name)).join("、")}！`:`「${cat.n}」今年從缺。`)}`; }
  else if(s.t==="nend") body=`<div class="aws-open"><small>FANS' VOTE</small><h1><i>粉絲投票</i>開始！</h1></div>${awSay(H[0],`粉絲投票 ${awMd(c.voteFrom)}～${awMd(c.voteTo-1)}，每天每項 1 票！`)}${awSay(H[1],"你的一票，會出現在典禮上。我們典禮見！")}<button class="aws-btn" data-a="awShowX">去投票</button>`;
  else if(s.t==="rco") body=`<div class="aws-open"><small>RED CARPET</small><h1><i>紅毯</i>${cer.sn}</h1></div>${awSay(H[0],`${cer.n} 的紅毯開始了！`)}${awSay(H[1],`入圍的藝人們一組一組到場囉，典禮 ${awMd(cer.at)} 20:00 開始！`)}`;
  else if(s.t==="rcw"){ const A=awPool().acts.find(x=>x.gid===s.g)||{gid:s.g,name:(groupOf(s.g)||{}).name||""}, ph=PCI["awrc|"+s.g], nm=A.name||(groupOf(s.g)||{}).name||"", L=awSolo(A)?["到場了！今天的造型也太好看了吧","一出現，現場尖叫聲整個炸開","一個人站在紅毯上，氣場好強","笑著跟粉絲比了愛心","今天的打扮，完全是年末的氣氛"]:["到場了！成員們今天的造型也太好看了吧","成員們一出現，現場尖叫聲整個炸開","成員們排成一排，一起跟粉絲揮手","成員們一起比了愛心","全員的打扮，完全是年末的氣氛"];
    body=`<div class="aws-rc">${ph?`<img src="${ph}" alt="">`:awCov4(A)}<b>${esc(nm)}</b></div>${awSay(H[S0.i%2],`${esc(nm)} ${L[strHash(s.g+cer.k)%L.length]}！`)}`; }
  else if(s.t==="rcl"){ const L=["現場的粉絲越來越多了，大家手上都拿著應援手燈！","今年的紅毯，每一組的造型都好用心。","下一組藝人就快到了，現場已經開始騷動了！","聽說今天後台準備了很多驚喜舞台，大家拭目以待。","每年最期待的就是這一刻，大家都準備好了嗎？","剛剛的造型真的太亮眼了，現場的快門聲停不下來。"];
    body=`<div class="aws-open"><small>RED CARPET</small><h1><i>紅毯直播中</i>${cer.sn}</h1><p class="aws-rcw">下一組藝人即將抵達</p></div>${awSay(H[s.l%2],L[s.l%L.length])}`; }
  else if(s.t==="ad"){ const A=AW_ADS[s.a], im=AW_AD_IMG[s.a]; body=`<div class="aws-ad${im?" img"+(s.a===2?" top":""):""}">${im?`<i class="aws-adbg" style="background-image:url(co/ad/${im}.webp)"></i><i class="aws-adsw"></i>`:""}<em>AD</em><div class="aws-adt"><small>HAECHU</small><h2>${A[0]}</h2><p>${A[1]}</p><b>${A[2]}</b></div></div><p class="aws-adn">紅毯直播稍後繼續</p>`; }
  else if(s.t==="rce") body=`<div class="aws-open"><small>RED CARPET</small><h1><i>典禮</i>即將開始</h1></div>${awSay(H[0],`所有藝人都到場了！${cer.n}，馬上開始！`)}`;
  else if(s.t==="open") body=`<div class="aws-open"><small>${c.y}</small><h1><i>年末大賞</i>${cer.sn}</h1></div>${awSay(H[0],`各位粉絲，晚安！歡迎來到 ${c.y} ${cer.n}！`)}${awSay(H[1],`今晚要頒出${cer.cats.map(k=>`「${awCatOf(k).n}」`).join("、")}。那麼，典禮正式開始！`)}`;
  else if(s.t==="end"){ const C=awCers(), nx=C[C.findIndex(x=>x.k===cer.k)+1];   /* 11/30 不是最後一場：預告下一場（三場是分開的日子，不會連著播） */
    body=`<div class="aws-open"><h1><i>SEE YOU</i>NEXT YEAR</h1></div>${awSay(H[0],`${cer.n} 到這裡結束了，恭喜所有得獎者！`)}${awSay(H[1],"也謝謝每一位支持的粉絲，我們明年見！")}<button class="aws-btn" data-a="awShowX">離開典禮</button>`; }
  else if(s.t==="perf"){ const P0=awPool().acts.find(x=>x.gid===s.g)||{}, nm=(groupOf(s.g)||{}).name||P0.name||"", v=s.v&&vodOf(s.v);
    body=`<div class="aws-cat"><small>STAGE</small><b>${esc(nm)}</b></div>${s.u?`<div class="aws-v"><video src="${esc(s.u)}" playsinline webkit-playsinline controls preload="metadata"></video></div>`:v?`<div class="aws-v"><video data-awmid="${esc(v.mid||"")}" playsinline webkit-playsinline controls preload="metadata"></video></div><p class="aws-vt">${esc(v.title||"")}</p>`:`<div class="aws-v ph"><span>🎤</span><p>入圍藝人選的舞台影片會在這裡播</p></div>`}${awSay(H[0],`接下來，請欣賞 ${esc(nm)} 的舞台！`)}`; }
  else { const cat=awCatOf(s.k), L=awNoms(s.k), win=(W[s.k]||[]).map(id=>find(s.k,id)).filter(Boolean), pr=awPres(cer.k,s.k);
    const head=`<div class="aws-cat ${cat.ds?"ds":""}">${cat.ds?`<em>DAESANG</em>`:""}<small>${cat.en}</small><b>${cat.n}</b></div>`;
    if(s.t==="intro") body=head+`<div class="aws-pre"><small>頒獎人</small><b>${pr.map(esc).join("・")}</b></div>`+awSay(pr[0],cat.ds?`大家好！很榮幸能來頒發今晚的大賞——「${cat.n}」。`:`大家好！接下來由我們來頒發「${cat.n}」。`)+awSay(pr[1],cat.ds?"這一座獎的份量，大家都知道吧？":"今年的入圍者真的都很精彩。");
    else if(s.t==="noms"||s.t==="drum") body=head+(L.length?awCams(L):`<p class="aws-none">今年沒有入圍者，從缺</p>`)+(s.t==="noms"?awSay(pr[0],"入圍的是……"):awSay(pr[1],cat.top?`「${cat.n}」的得主是……`:`${c.y} ${cat.n}，得獎的是……`));
    else if(s.t==="win") body=head+(win.length?`<div class="aws-win ${win.length>1?"multi":""}">${win.map(x=>`<div class="aws-wc">${awCov4(x)}<small>WINNER</small>${awLetters(x.art||x.name)}${x.art?`<p>${esc(x.name)}</p>`:""}</div>`).join("")}</div>${awSay(pr[0],`恭喜 ${win.map(x=>esc(x.art||x.name)).join("、")}！`)}${win.map(x=>{ const t=!x.npc&&sp[x.gid+"|"+s.k], so=awSolo(x), D=so?["謝謝一直支持我的粉絲！這個獎是因為有你們才拿得到的！","真的沒想到……謝謝公司、謝謝粉絲，我會更努力的！"]:["謝謝一直支持我們的粉絲！這個獎是大家一起拿到的！","謝謝公司、謝謝成員們，也謝謝一直陪著我們的粉絲！"]; return `<div class="aws-sp"><small>得獎感言・${esc(x.art||x.name)}</small><p>${t?esc(t):awDemo()&&!x.npc?"（入圍藝人事先寫好的得獎感言會出現在這裡）":D[strHash(x.gid+s.k)%2]}</p></div>`; }).join("")}`:`<p class="aws-none">從缺</p>`); }
  const ck=s.ck||cer.k, last=S0.i>=S0.st.length-1; document.body.classList.add("aws-on");
  const old=layer.querySelector(".aws2"), H2=`<div class="aws aws2 aw-c-${ck} ${s.t==="win"?"lit":""}" data-a="awNext"><div class="aws-beams"><i></i><i></i><i></i></div><span class="aws-live ${S0.live?"":"re"}">${S0.live?"":""}${S0.live?"● LIVE":"重播"}</span>${S0.live?`<button class="aws-x aws-x2" data-a="awShowX" aria-label="離場"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg></button>`:""}<div class="aws-in">${body}</div>${S0.live?"":!last&&s.t!=="drum"?`<p class="aws-tap">點一下繼續</p>`:""}</div>`;
  if(S0.rp){ S0.seen[S0.i]=1; const CH=awChapters(S0), cur=CH.filter(x=>x.i<=S0.i).pop()||CH[0], pct=Math.round(S0.i/Math.max(1,S0.st.length-1)*100);
    const chH=`<div class="awrp-bar"><i style="width:${pct}%"></i></div><div class="awrp-in"><b>${c.y} ${cer.n}</b><small>${awDt(cer.at)}播出・重播只在年末大賞裡看得到</small>${CH.map((x,j)=>{ const done=x.i<cur.i; return `<button class="awrp-c ${x===cur?"on":""}" data-a="awCh" data-v="${x.i}"><i>${x===cur?"▶":done?"✓":""}</i><span>${x.a}</span><b>${esc(x.b)}</b>${x===cur?"<em>播放中</em>":x.ds?"<em>大賞</em>":""}</button>`; }).join("")}</div>`;
    const W0=layer.querySelector(".awrp"); if(W0&&old){ const t=document.createElement("div"); t.innerHTML=H2; const nw=t.firstElementChild; old.className=nw.className; old.innerHTML=nw.innerHTML; W0.querySelector(".awrp-ch").innerHTML=chH; }
    else setLayer(`<div class="awrp"><button class="awrp-x" data-a="awShowX" aria-label="返回">‹</button><div class="awrp-v">${H2}</div><div class="awrp-ch">${chH}</div></div>`); }
  else if(old){ const t=document.createElement("div"); t.innerHTML=H2; const nw=t.firstElementChild; old.className=nw.className; old.innerHTML=nw.innerHTML; } else setLayer(H2);   /* 11/30 換段落時背景不重畫，只有內容淡入（不會一閃一閃） */
  { const root=layer.querySelector(".aws"), lt=document.createElement("div"); lt.className="aws-lt"; root.querySelectorAll(".aws-in .aws-say,.aws-in .aws-sp").forEach(e=>lt.appendChild(e)); if(lt.children.length) root.appendChild(lt); }   /* 11/30 主持人的話＝畫面下面的字幕條 */
  clearInterval(ui.awCamT); { const cams=[...layer.querySelectorAll(".aws-cams:not(.all) .aws-cam")]; if(cams.length>1){ let i=0; const tick=()=>{ cams.forEach(c=>c.classList.remove("hot")); cams[i%cams.length].classList.add("hot"); i++; };   /* 照順序一位一位照 */ tick(); ui.awCamT=setInterval(()=>{ if(!document.body.contains(cams[0])) return clearInterval(ui.awCamT); tick(); },s.t==="drum"?320:1100); } }   /* 鏡頭在入圍者之間跳 */
  layer.querySelectorAll("video[data-awmid]").forEach(async el=>{ try{ const u=el.dataset.awmid&&await mediaSrc(el.dataset.awmid); if(u) el.src=u; }catch(e){} });
  clearTimeout(ui.awT); if(S0.live){ const p=awLivePos(S0); ui.awT=setTimeout(()=>{ if(ui.awS!==S0) return; if((S0.loop||S0.rc)&&awNow()>=S0.cer.at-500){ const ep=awEpDue(); if(ep) return awEpPlay(ep); } const q=awLivePos(S0); if(q.i!==S0.i){ S0.i=q.i; awShowDraw(); } else if(q.left<=0){ S0.live=0; awShowDraw(); } else { S0.i=Math.min(S0.st.length-1,S0.i+1); awShowDraw(); } },Math.max(300,p.left*1e3)); }
  else if(s.t!=="end"&&s.t!=="nend"&&s.t!=="rce"&&!(s.t==="perf"&&(s.v||s.u))) ui.awT=setTimeout(()=>{ if(ui.awS===S0&&S0.st[S0.i]===s&&S0.i<S0.st.length-1){ S0.i++; awShowDraw(); } },s.t==="drum"?2400:s.t==="win"?6000:4000);   /* 不點也會自己往下走（得獎畫面多停一下讓大家看感言；有影片的舞台等看完自己點） */
  if(s.t==="win"){ try{ sfx("t3"); }catch(e){} setTimeout(()=>{ try{ const cs=getComputedStyle(layer.querySelector(".aws")), a=cs.getPropertyValue("--c1").trim()||"#FFD86B", b=cs.getPropertyValue("--c2").trim()||"#FFFFFF", cat=awCatOf(s.k); confetti(0,0,{mode:"cannon",cols:[a,b,"#FFFFFF","#E9C08A",a,b]}); if(cat.ds) setTimeout(()=>confetti(innerWidth/2,innerHeight*.32,{cols:[a,b,"#FFFFFF","#E9C08A"],shape:"star"}),450); }catch(e){} },120); } }
function awSave(fn){ return mkEdit(AWK,o=>{ const n={...(o||{})}; if(n.y!==awYear()){ n.y=awYear(); n.sp={}; n.st={}; n.res={}; } fn(n); return {v:n}; }); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a^="aw"]'); if(!t) return; const a=t.dataset.a; if(!/^aw(VoteChk|RehOn|RehGo|RehEnd|Up|Vc|Vote|Speech|SpOk|Judge|Show|ShowX|Next|DemoPh|DemoA|Cer|How|Stage|SplashX|SpX|Pick|LiveIn|Ch)$/.test(a)) return; e.stopImmediatePropagation();
  const keep=()=>{ const y=scrollY; render(); scrollTo(0,y); };
  if(a==="awVoteChk"){ if(!isAdminAcct()) return; (async()=>{ try{ const rows=await hbFetch(`/rest/v1/kv?k=eq.${encodeURIComponent(AWV)}&select=k,v,ver,updated_at`); if(Array.isArray(rows)&&rows[0]){ hbRow(rows[0],false); hbWriteLocal(AWV,rows[0].v); } render(); toast("已經是雲端上最新的票數"); }catch(e){ toast("沒有連上雲端，等一下再試"); } })(); return; }
  if(a==="awRehOn"){ if(!isAdminAcct()&&!awTester()) return; ask("開始大賞預演？這支手機會進入試玩模式，之後做的事都不會傳到雲端。",()=>{ localStorage.setItem("hc_sbx_dev","1"); if(!sbxStart()){ localStorage.removeItem("hc_sbx_dev"); toast(SBX_NO); return; } localStorage.setItem("hc_sbx_dev","1"); localStorage.setItem("hc_aw_reh","1"); localStorage.setItem("hc_aw_off",String(awCfg().voteFrom+36e5-Date.now())); ui.awDemo=null; toast("預演開始：可以登出換成 test 帳號了"); keep(); },{title:"大賞預演",ok:"開始",danger:false}); return; }
  if(a==="awRehGo"){ localStorage.setItem("hc_aw_off",String(+t.dataset.v-Date.now())); ui.awSeen=0; ui.awDV=null; keep(); return; }
  if(a==="awRehEnd"){ ask("結束預演？預演裡投的票、感言、舞台都會清掉。",()=>{ clearTimeout(ui.awT); clearInterval(ui.awCamT); ui.awS=null; layer.innerHTML=""; document.body.classList.remove("aws-on"); ["hc_aw_reh","hc_aw_off","hc_sbx_dev"].forEach(k=>localStorage.removeItem(k)); sbxOff(); },{title:"結束預演",ok:"結束"}); return; }
  if(a==="awUp"){ const k=t.dataset.c+"|"+awMyGid(), inp=document.createElement("input"); inp.type="file"; inp.accept="video/*"; inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; if(!f) return; toast("上傳中…（影片大會比較久）");
      try{ const url=await svMediaUp("aws_"+Date.now().toString(36)+(/\.mov$/i.test(f.name)?".mov":".mp4"),f,p=>{ const b=document.getElementById("awUpP"); if(b) b.textContent=`上傳中 ${p}%`; }); if(!url){ toast("上傳失敗，再試一次"); return; }
        awSave(n=>{ n.st={...(n.st||{}),[k]:"u:"+url}; }).then(()=>{ toast("舞台上傳好了，典禮上會播"); keep(); }); }catch(e){ toast("上傳失敗，再試一次"); } }; inp.click(); return; }
  if(a==="awCh"){ const S0=ui.awS; if(!S0) return; S0.i=+t.dataset.v; awShowDraw(); return; }
  if(a==="awVc"){ ui.awVc=t.dataset.v; ui.awVcA=1; keep(); setTimeout(()=>{ ui.awVcA=0; },400); return; }
  if(a==="awPick"){ ui.awSel={...(ui.awSel||{}),[t.dataset.c]:t.dataset.v}; keep(); return; }
  if(a==="awCer"){ ui.awCer=t.dataset.v; keep(); return; }
  if(a==="awHow"){ ui.awHow=!ui.awHow; keep(); return; }
  if(a==="awDemoPh"){ ui.awDemo=t.dataset.v; keep(); return; }
  if(a==="awDemoA"){ ui.awDemoA=!!t.dataset.v; keep(); return; }
  if(a==="awShow"){ awShow(t.dataset.v); return; }
  if(a==="awLiveIn"){ const ep=awEpDue(); if(ep&&ep.live) awEpPlay(ep); else keep(); return; }   /* 11/30 直播中：離場後再進來＝回到「現在」播到的地方，不是離開時的畫面 */
  if(a==="awShowX"){ e.preventDefault(); document.body.classList.remove("aws-on"); clearTimeout(ui.awT); ui.awS=null; layer.innerHTML=""; return; }
  if(a==="awNext"){ if(e.target.closest("video,.aws-v,.aws-btn")) return; const S0=ui.awS; if(!S0||S0.live) return;   /* 直播中不能往前跳（跟電視一樣） */ const s=S0.st[S0.i]; if(s.t==="drum"||s.t==="end") return; if(S0.i<S0.st.length-1){ S0.i++; awShowDraw(); } return; }
  if(a==="awVote"){ const cat=t.dataset.c, id=t.dataset.v; if(awMyFan(cat)) return; const s=session()||{};
    /* 12/1 只有「有入圍」的藝人不能投粉絲票；沒入圍的（像先出道、還沒放 MV 的管理員們）切到粉絲端可以投 */
    const g0=awMyGid(), nom0=!!g0&&AW_CAT.some(k=>awNoms(k.k).some(x=>x.gid===g0));
    if(!awDemo()&&(s.role!=="fan"||nom0)){ toast(nom0?"你的團有入圍，用評審票投，不參加粉絲投票":"切到粉絲端才能投票"); return; }
    if(awDemo()){ const V=awVotes(); ((V.f[cat]=V.f[cat]||{}).me=V.f[cat].me||{})[awToday()]=id; toast("投好了！明天再來"); keep(); return; }
    const me=myEmail(), d=awToday(), y0=awYear(); t.disabled=true;
    mkEdit(AWV,v=>{ const o={...(v||{})}, Y=o[y0]={...(o[y0]||{})}, F=Y.f={...(Y.f||{})}, C=F[cat]={...(F[cat]||{})}, M=C[me]={...(C[me]||{})}; if(M[d]) return false; M[d]=id; return {v:o}; }).then(()=>{ toast("投好了！明天再來"); keep(); }).catch(()=>{ t.disabled=false; toast("沒有投出去，再試一次"); }); return; }
  if(a==="awJudge"){ const cat=t.dataset.c, id=t.dataset.v, mid=awMyMid(); if(!mid) return;
    if(awDemo()){ const V=awVotes(); (V.j[cat]=V.j[cat]||{})[mid]=id; keep(); toast("投好了，投票結束前都可以改"); return; }
    const y0=awYear(); mkEdit(AWV,v=>{ const o={...(v||{})}, Y=o[y0]={...(o[y0]||{})}, J=Y.j={...(Y.j||{})}; J[cat]={...(J[cat]||{}),[mid]:id}; return {v:o}; }).then(()=>{ toast("投好了，投票結束前都可以改"); keep(); }).catch(()=>toast("沒有送出，再試一次")); return; }
  if(a==="awStage"){ const k=t.dataset.c+"|"+awMyGid(), v=t.dataset.v;
    if(awDemo()){ ui.awSt={...(ui.awSt||{}),[k]:v}; keep(); return; }
    awSave(n=>{ n.st={...(n.st||{}),[k]:v}; }).then(()=>{ toast(v?"舞台選好了，典禮上會播":"取消舞台"); keep(); }).catch(()=>toast("沒有存到，再試一次")); return; }
  if(a==="awSpeech"){ const k=t.dataset.v, gid=awMyGid(), c=awCatOf(k), sp=awDemo()?(ui.awSp||{}):awCfg().sp, cer=awCers().find(x=>x.cats.includes(k))||{k:"star",sn:""}, v0=sp[gid+"|"+k]||"";
    setLayer(`<div class="aw-mod-bg" data-a="awSpX"><div class="aw-mod aw-c-${cer.k}" data-stop="1"><div class="aw-mod-h"><small>${esc(cer.sn)}・得獎感言</small><b>${c.n}</b></div><p class="aw-mod-p">得獎的那一刻，這段話會出現在典禮上。揭曉前大家都看不到。</p><div class="aw-mod-ta"><textarea id="awSpT" maxlength="200" rows="6" placeholder="想對粉絲說什麼？">${esc(v0)}</textarea><span id="awSpN">${v0.length}/200</span></div><div class="aw-mod-b"><button class="gh" data-a="awSpX">取消</button><button class="pr" data-a="awSpOk" data-v="${k}">儲存</button></div></div></div>`);
    const ta=document.getElementById("awSpT"); if(ta){ ta.addEventListener("input",()=>{ const n=document.getElementById("awSpN"); if(n) n.textContent=ta.value.length+"/200"; }); setTimeout(()=>{ try{ ta.focus(); }catch(e){} },80); } return; }
  if(a==="awSpX"){ if(t.classList.contains("aw-mod-bg")&&e.target.closest(".aw-mod")) return; layer.innerHTML=""; return; }
  if(a==="awSpOk"){ const k=t.dataset.v, gid=awMyGid(), v=((document.getElementById("awSpT")||{}).value||"").trim();
    if(awDemo()){ ui.awSp={...(ui.awSp||{}),[gid+"|"+k]:v}; layer.innerHTML=""; render(); toast("感言存好了"); return; }
    awSave(n=>{ n.sp={...(n.sp||{}),[gid+"|"+k]:v}; }).then(()=>{ layer.innerHTML=""; render(); toast("感言存好了"); }).catch(()=>toast("沒有存到，再試一次")); return; }
  if(a==="awSplashX"){ layer.innerHTML=""; return; }
},true);
/* 每一場典禮開始的那一刻把那場的結果定下來（管理員的手機算，之後分數再變也不會改） */
/* 12/1 結果定案：典禮開始前 3 分鐘，先從雲端拿最新的票，再算一次寫進去（只有第一個寫的算數，別支手機直接用那份）。
   任何登入中的手機都會做（不用等管理員的手機剛好開著），所以大家看到的得獎者一定一樣 */
async function awFreeze(){ try{ if(awDemo()) return; const c=awCfg(), due=awCers().filter(x=>awT()>=x.at-180e3&&x.cats.some(k=>!c.res[k])); if(!due.length) return;
  const cloud=HB_ON&&HB.tok&&!(typeof sbxOn==="function"&&sbxOn());
  if(!cloud){ if(!isAdminAcct()&&!awReh()) return; const R={...c.res}; due.forEach(x=>x.cats.forEach(k=>{ if(!R[k]) R[k]=awPick(k); })); const o=S.get(AWK,{})||{}; S.set(AWK,{...o,res:R}); return; }
  if(ui.awFrz&&Date.now()-ui.awFrz<20e3) return; ui.awFrz=Date.now();
  const rows=await hbFetch(`/rest/v1/kv?k=eq.${encodeURIComponent(AWV)}&select=k,v,ver,updated_at`); if(Array.isArray(rows)&&rows[0]){ hbRow(rows[0],false); hbWriteLocal(AWV,rows[0].v); }
  const P={}; due.forEach(x=>x.cats.forEach(k=>{ if(!c.res[k]) P[k]=awPick(k); })); const y=awYear();
  await kvCas(AWK,v=>{ const o={...(v||{})}; if(o.y!==y) return false; const R0={...(o.res||{})}; let ch=0; Object.keys(P).forEach(k=>{ if(!R0[k]){ R0[k]=P[k]; ch=1; } }); if(!ch) return false; return {v:{...o,res:R0}}; });
  try{ render(); }catch(e){} }catch(e){} }
setInterval(awFreeze,30000); setTimeout(awFreeze,5000);
/* 管理員：確認票真的有存到雲端 */
function awVoteChkHtml(){ const V=awVotes(), f=V.f||{}, j=V.j||{}, cats=Object.keys(f).filter(k=>f[k]&&Object.keys(f[k]).length);
  const line=k=>{ const P=f[k]||{}, ppl=Object.keys(P).length; let n=0; Object.values(P).forEach(o=>{ n+=Object.keys(o||{}).length; }); return `${esc((awCatOf(k)||{}).n||k)}：${n} 票（${ppl} 人）`; };
  const jn=Object.values(j).reduce((a,o)=>a+Object.keys(o||{}).length,0);
  return `<div class="aw-demo"><b>票數確認</b><p style="margin:4px 0 8px;font-size:12.5px;line-height:1.7">${cats.length?cats.map(line).join("<br>"):"還沒有粉絲票"}${jn?`<br>評審票：${jn} 票`:""}</p><div><button data-a="awVoteChk">從雲端重新讀一次</button></div></div>`; }

window.addEventListener("hashchange",()=>{ if(ui.awS){ clearTimeout(ui.awT); ui.awS=null; layer.innerHTML=""; } document.body.classList.remove("aws-on"); });   /* 典禮中途用手機返回就離開 */

/* ===== 11/30 年末大賞新聞：每個動向和結果都發新聞（寫長，像真的娛樂新聞）；管理員的手機發，只發一次（記在雲端 nd） ===== */
function awNews(key,title,body,img){ if(typeof HB_ON!=="undefined"&&HB_ON&&!HB.pulled) return false; const y=awYear(); let o=S.get(AWK,{})||{}; if(o.y!==y) o={y,sp:{},st:{},res:{}}; const nd=o.nd||{}; if(nd[key]) return false;
  const n={id:"nwaw_"+y+"_"+key,title,body,img:img||"",gids:[],ts:Date.now(),aw:1}; if(getNewsM().some(x=>x&&(x.id===n.id||x.title===title))){ S.set(AWK,{...o,nd:{...nd,[key]:Date.now()}}); return false; } S.set(K.news,[n,...getNewsM()].slice(0,200));
  try{ feedPush({kind:"news",group:"",text:title.slice(0,80),newsId:n.id,direct:true},"all"); }catch(e){} S.set(AWK,{...o,nd:{...nd,[key]:Date.now()}}); return true; }
const awNmOf=x=>x?(x.art?`${x.art}《${x.name}》`:x.name):"";
const awDt=t=>{ const d=new Date(t); return `${d.getMonth()+1} 月 ${d.getDate()} 日（${"日一二三四五六"[d.getDay()]}）`; };
function awNewsTick(){ if(awDemo()||(!isAdminAcct()&&!awReh())) return; const c=awCfg(), C=awCers(), n=awNow(), P=awPool(), W=awWinners(), y=c.y, find=(k,id)=>awList(P,awCatOf(k).kind).find(x=>x.id===id), img=x=>{ try{ const h=awActImg({...x,id:x.gid}); const m=/src="([^"]+)"/.exec(h); return m?m[1]:""; }catch(e){ return ""; } };
  const nomTx=k=>{ const L=awNoms(k); return L.length?L.map(awNmOf).join("、"):"今年從缺"; };
  if(n>=c.voteFrom&&awNews("nom",`「${y} 年末大賞」入圍名單正式公布！粉絲投票今日起跑，三場典禮 12 月底登場`,
`${y} 年度最受矚目的音樂盛事「${y} 年末大賞」今（${new Date(c.voteFrom).getDate()}）日正式公布入圍名單，同時開放粉絲投票。今年的年末大賞將分成三場典禮舉行，分別是 ${C.map(x=>`${awDt(x.at)}登場的「${x.n}」`).join("、")}，三場典禮都在晚上 8 點開始，開場前一小時將先進行紅毯直播。

這次入圍的資格，是 ${y} 年 1 月 1 日至 11 月 30 日之間發行作品的藝人。主辦單位表示，12 月以後才出道或發行的作品，將會列入明年的評選，因此年底出道的新人，將在明年角逐新人賞。

各獎項入圍名單如下：
${C.map(x=>`【${x.n}】\n${x.cats.map(k=>`・${awCatOf(k).n}${awCatOf(k).ds?"（大賞）":""}：${nomTx(k)}`).join("\n")}`).join("\n\n")}

粉絲投票從今天起到 ${awDt(c.voteTo-1)}晚上 11 點 59 分為止，開放「年度粉絲票選」與「年度歌曲」兩個項目，每人每天每個項目可以投 1 票。主辦單位也提醒，「年度粉絲票選」完全由粉絲的票數決定，「新人賞」、「年度藝人」、「本賞」與「年度歌曲」也都會參考粉絲投票，專輯類獎項則以評審與專輯銷量評選。

今年究竟會由誰抱走代表一整年榮耀的大賞？答案將在三場典禮的舞台上一一揭曉。`)) return;
  if(n>=c.voteFrom+10*864e5){ const fan=awList(P,"act").map(x=>({x,v:awFanCount("fan",x.gid)})).sort((a,b)=>b.v-a.v), tot=fan.reduce((a,b)=>a+b.v,0);
    if(awNews("mid",tot?`年末大賞粉絲投票進入後半段　「年度粉絲票選」${fan[0].x.name} 暫居第一`:`年末大賞粉絲投票進入後半段　各家粉絲積極衝票`,
`「${y} 年末大賞」的粉絲投票已經進行到後半段。${tot?`根據目前公開的即時票數，「年度粉絲票選」由 ${fan[0].x.name} 以 ${fmt(fan[0].v)} 票暫居第一，${fan[1]?`${fan[1].x.name}（${fmt(fan[1].v)} 票）`:""}${fan[2]?`、${fan[2].x.name}（${fmt(fan[2].v)} 票）`:""}緊追在後，前段班之間的差距並不大，最後的結果仍然難以預測。`:"目前各家粉絲都在積極投票，名次每天都在變動，最後的結果仍然難以預測。"}

另一方面，「年度歌曲」的粉絲投票只是評選的一部分，最後還會綜合打歌成績與評審的意見，因此主辦單位不公開即時票數。

粉絲投票將在 ${awDt(c.voteTo-1)}晚上 11 點 59 分截止，每人每天每個項目都可以再投 1 票。主辦單位也呼籲粉絲，不要忘記每天回來為支持的藝人投下寶貴的一票。`)) return; }
  if(n>=c.voteTo-864e5&&awNews("last",`年末大賞粉絲投票今晚 11 點 59 分截止！最後衝刺開始`,
`「${y} 年末大賞」的粉絲投票將在今（${new Date(c.voteTo-1).getDate()}）日晚上 11 點 59 分正式截止。今天是最後一天，「年度粉絲票選」與「年度歌曲」每人都還可以各投 1 票。

隨著截止時間接近，各家粉絲也展開最後衝刺，在社群上互相提醒「今天的票投了嗎？」。由於「年度粉絲票選」完全由粉絲的票數決定，最後一天的每一票都可能左右結果。

投票截止後，得獎結果將在三場典禮上依序公布：${C.map(x=>`${awDt(x.at)}的「${x.n}」`).join("、")}。`)) return;
  if(n>=c.voteTo&&awNews("vend",`年末大賞粉絲投票正式截止　${C[0].n} ${awDt(C[0].at)}揭開序幕`,
`為期 20 天的「${y} 年末大賞」粉絲投票，已在 ${awDt(c.voteTo-1)}深夜正式截止。主辦單位感謝所有參與投票的粉絲，並表示今年的投票熱度超出預期。

接下來，得獎者將在三場典禮上揭曉。首先登場的是 ${awDt(C[0].at)}晚上 8 點的「${C[0].n}」，將頒發${C[0].cats.map(k=>`「${awCatOf(k).n}」`).join("、")}；${C.slice(1).map(x=>`${awDt(x.at)}的「${x.n}」將頒發${x.cats.map(k=>`「${awCatOf(k).n}」`).join("、")}`).join("；")}。

每場典禮開場前 10 分鐘都會進行紅毯直播，入圍藝人將一組一組抵達現場。典禮為直播形式，錯過直播的粉絲可以在典禮結束後觀看重播。`)) return;
  for(const cer of C){ const sh=awSteps(cer), shE=cer.at+awSecOf(sh)*1e3, gs=[...new Set(cer.cats.flatMap(k=>awNoms(k).map(x=>x.name)))], H=awHosts(cer.k);
    if(n>=cer.at-AW_RC*1e3&&n<shE&&awNews("rc_"+cer.k,`「${cer.n}」紅毯直播開始！${gs.slice(0,3).join("、")}等入圍藝人陸續抵達`,
`「${y} ${cer.n}」的紅毯直播在今晚 7 點 50 分準時開始。今年的主持人由 ${H.join("、")} 擔任，入圍藝人 ${gs.join("、")} 將在典禮開始前陸續走上紅毯。

紅毯開始後，現場就湧入大批粉絲，每當有藝人抵達，尖叫聲幾乎蓋過了現場的音樂。藝人們也紛紛停下腳步，向守候已久的粉絲揮手致意。

今晚將頒發的獎項有：${cer.cats.map(k=>`「${awCatOf(k).n}」${awCatOf(k).ds?"（大賞）":""}`).join("、")}。典禮將在晚上 8 點正式開始。`)) return;
    if(n>=shE&&cer.cats.every(k=>c.res[k])){ const ds=cer.cats.filter(k=>awCatOf(k).ds), top=ds.length?find(ds[ds.length-1],(W[ds[ds.length-1]]||[])[0]):null;
      const para=cer.cats.slice().reverse().map(k=>{ const cat=awCatOf(k), xs=(W[k]||[]).map(id=>find(k,id)).filter(Boolean); if(!xs.length) return `「${cat.n}」今年從缺。`;
        const x=xs[0], sp=!x.npc&&c.sp[x.gid+"|"+k], so=awSolo(x);
        return `${cat.ds?"代表最高榮譽的大賞":"另外"}「${cat.n}」由 ${xs.map(awNmOf).join("、")} 獲得。${xs.length>1?"":sp?`${x.art||x.name} 上台時表示：「${sp}」`:so?`${x.art||x.name} 上台時難掩激動，向一路支持的粉絲道謝。`:`${x.art||x.name} 的成員們上台時相擁而泣，一起向粉絲道謝。`}`; }).join("\n\n");
      if(awNews("res_"+cer.k,top?`【${cer.n}】${top.art||top.name} 拿下大賞！完整得獎名單一次看`:`【${cer.n}】得獎名單揭曉`,
`「${y} ${cer.n}」在 ${awDt(cer.at)}晚上圓滿落幕。本屆典禮由 ${H.join("、")} 主持，現場座無虛席，頒獎與表演輪番登場，氣氛一路沸騰到最後一刻。

${para}

完整得獎名單如下：
${cer.cats.map(k=>`・${awCatOf(k).n}：${(W[k]||[]).map(id=>awNmOf(find(k,id))).filter(Boolean).join("、")||"從缺"}`).join("\n")}

${C[C.indexOf(cer)+1]?`年末大賞的下一場典禮「${C[C.indexOf(cer)+1].n}」將在 ${awDt(C[C.indexOf(cer)+1].at)}晚上 8 點登場。`:`至此，${y} 年末大賞的三場典禮全部落幕。`}錯過直播的粉絲，可以在年末大賞頁面觀看本場典禮的重播。`,top?img(top):"")) return; } }
  const last=C[C.length-1]; if(n>=last.at+awSecOf(awSteps(last))*1e3&&AW_CAT.every(k=>c.res[k.k])){ const cnt={}; AW_CAT.forEach(k=>(W[k.k]||[]).forEach(id=>{ const x=find(k.k,id); if(x){ const nm=x.art||x.name; cnt[nm]=(cnt[nm]||0)+1; } })); const rk=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
    awNews("all",rk.length?`${y} 年末大賞全部落幕　${rk[0][0]} 抱走 ${rk[0][1]} 座獎盃成最大贏家`:`${y} 年末大賞全部落幕`,
`為期一個多月的「${y} 年末大賞」，在 ${awDt(last.at)}的「${last.n}」之後正式畫下句點。

綜合三場典禮，${rk.length?`${rk[0][0]} 共拿下 ${rk[0][1]} 座獎盃，成為今年的最大贏家${rk[1]?`；${rk.slice(1,3).map(([a,b])=>`${a}（${b} 座）`).join("、")}也有亮眼的成績`:""}。`:"各獎項得主已全部揭曉。"}

各場大賞得主如下：
${AW_CAT.filter(k=>k.ds).map(k=>`・${k.n}：${(W[k.k]||[]).map(id=>awNmOf(find(k.k,id))).filter(Boolean).join("、")||"從缺"}`).join("\n")}

主辦單位感謝所有參與投票、守在直播前的粉絲，並表示明年的年末大賞將帶來更精彩的舞台。三場典禮的重播與得獎名單，將在年末大賞頁面保留到 ${awDt(c.endAt)}。`); }
}
setInterval(()=>{ try{ awNewsTick(); }catch(e){} },60000); setTimeout(()=>{ try{ awNewsTick(); }catch(e){} },8000);

document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="awRemind"]'); if(!t) return; e.stopPropagation(); try{ localStorage.setItem(awRmK(),"1"); }catch(_){} toast("開放投票時會提醒你"); const y=window.scrollY; render(); window.scrollTo(0,y); },true);
