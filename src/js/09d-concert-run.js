/* HAECHU｜演唱會：藝人先錄好，開演三天，大家隨時進場（1/2 她同意的四題）
   ・藝人開一場只選「首播日」，晚上 8 點首播，開到第三天 23:59。c.run=1；世巡的站還是原本的現場
   ・錄：一首一首錄（CC_RUN）。每個人錄自己說的話和走位；燈光、彩帶、指揮一首歌一個人（it.ld）。說話時間用打字的，長度照字數算。沒錄的照樣開演
   ・看：在自己手機上從頭放（ui.lsDemo，own=1），別人在同一秒留的話、揮的手燈會在同一秒出現（CC_RC）
   ・座位：趴欄 5、內場 6，每天重新放，時間錯開：第一天 20:00、第二天 12:00、第三天 09:00。買一次三天都能進
   ・分數：每首只算第一次打完的；中途離開不算打過。名次散場才公布
   ・紀錄跟著「歌單裡那一項的編號 u」走，換順序、補錄都不會對錯 */
const CC_RUN="daisuki_cc_run", CC_RC="daisuki_cc_rc";
const ccU=()=>Math.random().toString(36).slice(2,7);
const ccDayAt=(ts,d,h,m=0)=>{ const x=new Date(ts); x.setDate(x.getDate()+d); x.setHours(h,m,0,0); return +x; };
const ccRels=c=>[c.startTs,ccDayAt(c.startTs,1,12),ccDayAt(c.startTs,2,9)];
const ccRunEnd=ts=>ccDayAt(ts,2,23,59)+59e3;
const ccRuns=()=>getConcerts().filter(c=>c.run&&!c.ended);
const ccRunLive=c=>{ const n=Date.now(); return !!c&&!!c.run&&!c.ended&&c.startTs<=n&&c.endTs>n; };
const ccRunsOf=gid=>ccRuns().filter(c=>c.gid===gid&&c.endTs>Date.now()).sort((a,b)=>a.startTs-b.startTs);
const ccRunOf=gid=>{ const L=ccRunsOf(gid); return L.find(c=>c.id===ui.ccrSel)||L[0]||null; };
const ccMD=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`; };
const ccHM=ts=>{ const d=new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
/* 紀錄一場、一位一份（改一首只重傳那一份）。世巡：歌錄在 "wt_"+世巡（每一站共用），說話時間和「只用在這一站」的錄在那一站，蓋過共用的 */
const ccRecK=(cid,mid)=>CC_RUN+"_"+cid+"_"+mid, ccRcK=cid=>CC_RC+"_"+cid;
function ccRunP(cid){ const c=getConcerts().find(x=>x.id===cid); if(!c) return {}; const old=((S.get(CC_RUN,{})||{})[cid]||{}).P||{}, o={}; ccMs(c.gid).forEach(m=>{ const a=c.tour?(S.get(ccRecK("wt_"+c.tour,m),null)||{}).R:null, b=(S.get(ccRecK(cid,m),null)||{}).R; if(a||b||old[m]) o[m]=Object.assign({},old[m],a,b); }); return o; }
const ccRcOf=cid=>S.get(ccRcK(cid),null)||(S.get(CC_RC,{})||{})[cid]||{};
const ccMs=gid=>{ const a=grpMembers(gid).filter(x=>MEMBERS[x]&&!MEMBERS[x].official), r=a.filter(x=>!MEMBERS[x].npc); return r.length?r:a; };
/* 還沒選燈光誰負責的歌：照成員輪流 */
const ccLdFill=(gid,L)=>{ const ms=ccMs(gid); let k=0; if(ms.length>1) L.forEach(x=>{ if(x.sid){ if(!ms.includes(x.ld)) x.ld=ms[k%ms.length]; k++; } }); return L; };
/* 說話前先空幾秒，讓上一首的成績收掉 */
const CC_TK0=3600;
const ccLineMs=t=>Math.max(3200,1400+[...String(t)].length*260);

/* ---------- 一場實際的歌單：說話時間的長度＝大家寫的加起來，沒人寫就跳過 ---------- */
/* 世巡沒排歌單就開演：先用這團的前 5 首 */
const ccSetOf=c=>(c.setlist||[]).length?c.setlist:c.tour?acSongsOf(c.gid).slice(0,5).map(s=>({sid:s.id,ch:1,u:"d"+s.id})):[];
function ccRunSet(c,only){ const P=ccRunP(c.id), ms=ccMs(c.gid); return ccSetOf(c).map((x,i)=>{ const y=Object.assign({},x,{u:x.u||"i"+i,oi:i}); if(x.tk){ let n=0; ms.forEach(m=>{ const r=(P[m]||{})[y.u]; if(r&&r.tk&&r.tk.length) n+=(n?0:CC_TK0)+r.tk.reduce((a,t)=>a+ccLineMs(t),0)+700; }); y.tk=n?Math.ceil(n/1000)+1:.05; } return y; }).filter(y=>!only||y.u===only); }
const ccRunLen=c=>ccSetLen(ccRunSet(c));
const ccRunMin=c=>Math.max(1,Math.round(ccRunLen(c)/60));
/* 把每個人錄的合成一條：[離開演幾毫秒, 動作]。skip＝正在錄的那個人（她自己的舊紀錄不放） */
function ccRunLog(c,L,skip){ const P=ccRunP(c.id), ms=ccMs(c.gid), out=[]; let t=0; L.forEach(x=>{ const d=ccItDur(x), says=[]; let q=CC_TK0;
    ms.forEach(m=>{ const r=(P[m]||{})[x.u]; if(!r||m===skip) return; if(x.tk){ (r.tk||[]).forEach(s=>{ out.push([t+q,{say:{t:s,by:m}}]); q+=ccLineMs(s); }); if((r.tk||[]).length) q+=700; return; }
      const ld=!x.ld||x.ld===m||ms.length<2; (r.L||[]).forEach(([o,p])=>{ if(p.say) says.push([o,{say:{t:p.say,by:m}}]); else if(ld) out.push([t+o,p]); }); });
    says.sort((a,b)=>a[0]-b[0]); let pv=-1e9; says.forEach(([o,p])=>{ if(o<pv+2600) o=pv+2600; pv=o; out.push([t+o,p]); }); t+=d; }); return out.sort((a,b)=>a[0]-b[0]); }
/* 現在的燈、說的話、指揮：照時間疊上去（給 lightsea 用） */
function ccRunCtl(c){ const n=Date.now()-c.startTs, o={}, L=c.mine&&c.mine.length?c.reL.concat(c.mine).sort((a,b)=>a[0]-b[0]):c.reL; for(const [t,p] of L){ if(t>n) break; const ab=c.startTs+t; if(p.say) o.say=typeof p.say==="string"?{t:p.say,by:ui.stMid,ts:ab}:{t:p.say.t,by:p.say.by,ts:ab}; if(p.color!=null) o.color=p.color; if(p.fx){ o.fx=p.fx; o.fxTs=ab; } if(p.cmd) o.cmd={type:p.cmd.type,ts:ab,until:ab+p.cmd.d,...(p.cmd.target?{target:p.cmd.target}:{})}; } return o; }

/* ---------- 存檔 ---------- */
async function ccCas(k,fn){ for(let i=0;i<3;i++){ try{ return await mkEdit(k,fn); }catch(e){ await new Promise(r=>setTimeout(r,900*(i+1))); } } return null; }
const ccPutRec=(cid,mid,u,r)=>ccCas(ccRecK(cid,mid),v=>{ v=Object.assign({ts:Date.now()},v||{}); const R=v.R=Object.assign({},v.R); if(r) R[u]=r; else delete R[u]; return {v}; });
/* 只留這一團最近 8 場的紀錄（散場重看用） */
function ccRunClean(gid,mid){ try{ const n=Date.now(), L=getConcerts().filter(c=>c.run&&c.gid===gid&&c.endTs<n).sort((a,b)=>b.endTs-a.endTs).slice(8); L.forEach(c=>{ [ccRecK(c.id,mid),ccRcK(c.id)].forEach(k=>{ if(S.get(k,null)) S.set(k,null); }); if(c.tour&&!getConcerts().some(x=>x.tour===c.tour&&!L.includes(x))&&S.get(ccRecK("wt_"+c.tour,mid),null)) S.set(ccRecK("wt_"+c.tour,mid),null); }); }catch(e){} }
/* 我在這場的紀錄：by＝每首第一次的成績 [分數,Perfect,Good,總數]、at＝看到哪一項、done＝看完的時間 */
const ccMineR=cid=>((S.get(K.ccCheer,{})||{})[cid]||{})[ccMe()]||{};
const ccRunSaveMe=(cid,fn)=>{ if(sbxOn()) return Promise.resolve(true); const me=ccMe(), nm=ccNm(); return ccCas(K.ccCheer,v=>{ v=Object.assign({},v||{}); Object.keys(v).forEach(k=>{ if(ccOld(k)) delete v[k]; }); const c=v[cid]=Object.assign({},v[cid]), o=Object.assign({},c[me],{n:nm}); o.by=Object.assign({},o.by); if(fn(o)===false) return false; o.s=Object.values(o.by).reduce((a,x)=>a+(x[0]||0),0); c[me]=o; return {v}; }); };
const ccGr=a=>a>=.95?"S":a>=.85?"A":a>=.7?"B":"C";
function ccRunGr(r){ const L=Object.values(r.by||{}); if(!L.length) return ""; const n=L.reduce((a,x)=>a+x[3],0); return n?ccGr(L.reduce((a,x)=>a+x[1]+x[2]*.6,0)/n):""; }

/* ---------- 座位：每天重新放 ---------- */
function ccSeatsRun(c){ const o=((S.get(K.ccSeat,{})||{})[c.id])||{}, Z=ccZones(ccSize(c)), R=ccRels(c), wn=t=>{ let w=0; R.forEach((r,i)=>{ if(t>=r) w=i; }); return w; }, left=[0,1,2].map(()=>{ const l={}; Z.forEach(z=>{ l[z]=CC_Z[z][3]||1e9; }); return l; }), out={};
  Object.entries(o).filter(x=>x[1]&&x[1].z).sort((a,b)=>a[1].t-b[1].t).forEach(([u,x])=>{ if(x.rk&&x.z==="rail"){ out[u]="rail"; return; } const l=left[wn(x.t)]; let i=Math.max(0,Z.indexOf(x.z)); while(i<Z.length-1&&l[Z[i]]<=0) i++; l[Z[i]]--; out[u]=Z[i]; }); return {of:out,left:left[wn(Date.now())]}; }
const ccNextRel=c=>ccRels(c).find(t=>t>Date.now())||0;

/* ---------- 進場看 ---------- */
/* 先把歌抓好再開始，不然慢的網路會前半首沒聲音 */
async function ccPreSong(sid){ if(!sid) return; const t=setTimeout(()=>toast("歌載入中…"),700); try{ await Promise.race([trackBuffer(sid),new Promise(r=>setTimeout(r,12000))]); }catch(e){} clearTimeout(t); }
let ccGoT=0;
async function ccRunOn(id,o={}){ const go=++ccGoT; const c=getConcerts().find(x=>x.id===id); if(!c) return; const s=session()||{}, art=s.role==="artist", over=c.ended||c.endTs<=Date.now(), on=ccRunLive(c); if(!on&&!over&&!art) return;
  if(!art&&on&&!o.ok&&trNeedFly(c)){ trFlyC(c); return; }
  if(!art&&on&&!ccMySeat(c)){ ccPick(c,()=>ccRunOn(id,o)); return; } const Lx=ccRunSet(c,o.one), T=Lx.reduce((a,x)=>{ a.push(a[a.length-1]+ccItDur(x)); return a; },[0]); if(!Lx.length) return; audioUnlock();
  let i=o.from?Lx.findIndex(x=>x.u===o.from):0; if(i<0) i=0; ui.rgDemoG=c.gid; const H0=location.hash, fs=Lx.slice(i).find(x=>x.sid); await ccPreSong(!o.pre&&fs&&fs.sid); if(go!==ccGoT||ccOn()||location.hash!==H0) return; const len=T[T.length-1], st=o.pre?c.startTs:Date.now()+3500-T[i], W=c.words||{};
  const R=ccRcOf(id);
  ui.lsDemo={id:"run_"+id,demo:true,own:1,run:id,one:o.one||"",pre:o.pre?1:0,view:art||over?1:0,gid:c.gid,title:c.title,startTs:st,lead:o.pre?0:st+T[i],endTs:st+len+9e4,setlist:Lx,nIa:Lx.length,words:o.one?{0:W[Lx[0].oi]}:W,size:ccSize(c),reL:ccRunLog(c,Lx),mine:[],stop:c.stop||"",
    rc:(R.C||[]).map(x=>{ const j=Lx.findIndex(y=>y.u===x[0]); return j<0?null:[T[j]+x[1],x]; }).filter(Boolean).sort((a,b)=>a[0]-b[0]),H:R.H||{},T};
  ui.ccDemoSeat=art?"floor":ccMySeat(c)||"floor"; CC.rt=Date.now(); CC.tot={}; CC.game=false; const t=ui.ccStub={}; t.seat=art||over?"":ccSeatTxt(c,ui.ccDemoSeat); concertOn(); if(ccOn()&&!o.pre) ccRunAt(); }
const ccRunCur=()=>{ const c=ui.lsDemo; if(!c||!c.own) return null; const tl=ccTimeline(c); return tl&&tl.it?tl.it:null; };
/* 記住看到哪（只有整場看、自己還沒看完的時候） */
function ccRunAt(u){ const c=ui.lsDemo; if(!c||!c.run||c.one||c.view) return; const x=u||(ccRunCur()||{}).u; if(!x||CC.atU===c.run+x) return; CC.atU=c.run+x; if(ccMineR(c.run).at===x) return; return ccRunSaveMe(c.run,o=>{ o.at=x; }); }
/* 一首歌開始：這首算不算分 */
function ccRunSong(a){ const c=ui.lsDemo; if(!c||!c.run||!a) return; const it=ccRunCur()||{}, by=ccMineR(c.run).by||{}; a.u=it.u; a.fun=c.view||by[it.u]||(Date.now()-a.at)>2500?1:0; a.was=by[it.u]?1:0; if(CC.tot.base==null) CC.tot.base=Object.values(by).reduce((s,x)=>s+(x[0]||0),0); ccHud(); if(!c.one) ccRunAt(it.u); CC.gh=0; const nx=c.setlist.slice(c.setlist.indexOf(it)+1).find(x=>x.sid); if(nx&&nx.sid!==a.sid) setTimeout(()=>{ if(ccOn()&&ui.lsDemo===c) trackBuffer(nx.sid).catch(()=>{}); },15000); }
function ccRunSongEnd(a,art){ if(!a||a.sum) return; a.sum=true; const c=ui.lsDemo, tot=a.notes.length; if(art||!c||!c.run||!a.hits||!tot) return; const acc=(a.p+a.g*.6)/tot, gr=ccGr(acc), id=c.run, u=a.u, hit=a.notes.filter(n=>n.r).map(n=>n.i);
  if(!c.view) ccCas(ccRcK(id),v=>{ const r=v=Object.assign({ts:Date.now()},v||{}); r.H=Object.assign({},r.H); const h=r.H[u]=(r.H[u]||[]).slice(); hit.forEach(i=>{ h[i]=(h[i]||0)+1; }); for(let i=0;i<h.length;i++) h[i]=h[i]||0; return {v}; });
  if(!a.fun){ ccRunSaveMe(id,o=>{ if(o.by[u]) return false; o.by[u]=[a.score,a.p,a.g,tot]; }).then(r=>{ if(r===null) toast("這首的分數沒存到，網路好一點再打一次"); }); ui.chantBest=Math.max(ui.chantBest||0,ccTotal()); }
  ccSumShow(`<small>《${esc(trackName(a.sid))}》</small><b>${gr}</b><p class="big">${fmt(a.score)}</p><p>Perfect ${a.p}　Good ${a.g}　Miss ${tot-a.p-a.g}<br>最高連擊 ${a.max}</p>${a.fun&&!c.view?`<p class="ccr-fn">${a.was?"這首算第一次的分數":"這次當練習，不算分"}</p>`:""}`,3300); if(CC.st&&(gr==="S"||gr==="A")) CC.st.confetti(); }
/* 整場看完 */
function ccRunFinal(){ const c=ui.lsDemo; if(!c||!c.run||c.one||CC.fd===c.startTs) return; CC.fd=c.startTs; const real=bdFind(c.run), t=ccTotal(); if(c.view){ return; } ccRunSaveMe(c.run,o=>{ o.done=o.done||Date.now(); delete o.at; });
  ccSumShow(`<small>${esc(c.title)}</small><p class="ccr-dn">看完了</p>${t?`<p class="big">${fmt(t)}</p>`:""}${real&&!c.view?`<p>名次 ${ccMD(real.endTs)} ${ccHM(real.endTs)} 公布</p>`:""}`,0); }
/* 每 0.4 秒：別人的留言、揮的手燈、藝人走位 */
setInterval(()=>{ const c=ui.lsDemo; if(!c||!c.own||!ccOn()) return; const n=Date.now(), st=CC.st, it=ccRunCur();
  if(c.run){ const a=CC.rt||n; CC.rt=Math.max(a,n); let k=0; if(n>a) c.rc.forEach(([t,x])=>{ const at=c.startTs+t; if(at>a&&at<=n&&k<2&&x[4]!==ccMe()&&!muteState("fan:"+String(x[4]||"").toLowerCase())){ k++; ccLog(x[2],x[3],c.pre?"":ccAgoS(x[5]),x[6]); } });
    const au=CC.au, T=ccT(); if(au&&!au.done&&au.u&&st){ const h=c.H[au.u]||[]; while(CC.gh<au.notes.length&&au.notes[CC.gh].t<=T){ const g=au.notes[CC.gh], m=h[g.i]||0; if(m&&T-g.t<.8) st.ripple(Math.min(.95,.2+m*.12)); CC.gh++; } } }
  if(st&&st.walk&&it){ const P=ccRunP(c.run||c.rec), tl=ccTimeline(c), at=tl.cur?n-tl.cur.at:-1; ccMs(c.gid).forEach(m=>{ if(c.rec&&m===ui.stMid) return; const W=at>0&&((P[m]||{})[it.u]||{}).W; let p=null; if(W) for(let i=0;i<W.length;i+=4){ if(W[i]*100>at) break; p=i; } CC.wk=CC.wk||{}; if(p!=null&&W[p+1]!==999){ st.walk(m,W[p+1]/10,W[p+2]/10,W[p+3]/10); CC.wk[m]=1; } else if(CC.wk[m]){ st.walk(m,null); delete CC.wk[m]; } }); }
  if(c.rec) ccRecTick(c,n); },400);
const ccAgoS=ts=>{ const d=Math.round((dayStart(Date.now())-dayStart(ts))/864e5); return d<=0?ccHM(ts):d===1?"昨天":d===2?"前天":ccMD(ts); };
function ccRunChat(n,x){ const c=ui.lsDemo, it=ccRunCur(), tl=ccTimeline(c); if(!c||!c.run) return false; const L=c.setlist, j=it?L.indexOf(it):L.length-1, off=Math.max(0,Math.round(Date.now()-c.startTs-c.T[j])), me=ccMe(), r=(session()||{}).role==="artist"?1:0, u=L[j].u, ts=Date.now();
  ccCas(ccRcK(c.run),v=>{ const o=v=Object.assign({ts},v||{}); o.C=(o.C||[]).slice(-399); o.C.push([u,off,n.slice(0,20),x.slice(0,40),me,ts,r]); return {v}; }).then(k=>{ if(k===null) toast("留言沒送出去，再試一次"); }); return true; }
/* 手機鎖住、接電話：回來從這首歌的開頭重來，不會害你漏一整首 */
document.addEventListener("visibilitychange",()=>{ const c=ui.lsDemo; if(!c||!c.run||!ccOn()) return; if(document.hidden){ CC.hid=Date.now(); return; } if(!CC.hid||Date.now()-CC.hid<4000||c.pre) return; const back=Date.now()-CC.hid; c.startTs+=back; c.endTs+=back; CC.rt=Date.now(); const it=ccRunCur(), j=it?c.setlist.indexOf(it):-1; if(j>=0){ const d=Date.now()+1800-(c.startTs+c.T[j]); if(d>0){ c.startTs+=d; c.endTs+=d; } } if(CC.au) CC.au.sum=true; CC.tot=Object.keys(CC.tot).reduce((o,k)=>{ if(!CC.au||k!==CC.au.key) o[k]=CC.tot[k]; return o; },{}); ccAudioStop(); ccBeat(); });
const _ccOffRun=concertOff; concertOff=function(){ const c=ui.lsDemo; const w=c&&c.run&&!c.pre?ccRunAt():null; if(w) w.then(()=>{ if(!ccOn()) lsRerender(); }); CC.atU=""; CC.fd=0; CC.wk={}; const r=_ccOffRun.apply(this,arguments); if(c&&c.run) ui.chantBest=0; return r; };
function ccPrac(gid){ ccDemoSet(gid,"demo"); ui.ccDemoSeat="floor"; concertOn(); const b=layer.querySelector('[data-a="ccCheer"]'); if(b&&!CC.game) b.click(); }

/* ---------- 錄 ---------- */
async function ccRecOn(id,u){ const go=++ccGoT; const c=getConcerts().find(x=>x.id===id), s=session()||{}, mid=s.member||uniMe(); if(!c||!MEMBERS[mid]) return; const L=ccRunSet(c,u), it=L[0]; if(!it) return; if(it.tk){ ccTkEd(id,u); return; } audioUnlock(); ui.rgDemoG=c.gid; await ccPreSong(it.sid); if(go!==ccGoT||ccOn()) return;
  const st=Date.now()+3800, d=ccItDur(it); ui.stMid=mid; CC.wk={}; ui.lsDemo={id:"rec_"+id,demo:true,own:1,rec:id,ru:u,gid:c.gid,title:c.title,startTs:st,endTs:st+d+36e5,setlist:[it],nIa:1,words:{},size:ccSize(c),reL:ccRunLog(c,L,mid),mine:[],W:[],rc:[],H:{},T:[0,d],ld:!it.ld||it.ld===mid||ccMs(c.gid).length<2}; artStageOn(); }
const ccRecOff=()=>{ const c=ui.lsDemo; return Date.now()-c.startTs; };
function ccRecPush(p){ const c=ui.lsDemo, o={}, t=Math.max(0,p.say&&ui.recT!=null?ui.recT:ccRecOff()); if(c.end||c.mine.length>=120) return; if(p.say){ o.say=String(p.say.t).slice(0,60); } if(p.color!=null) o.color=p.color; if(p.fx) o.fx=p.fx; if(p.cmd) o.cmd={type:p.cmd.type,d:p.cmd.until-p.cmd.ts,...(p.cmd.target?{target:p.cmd.target}:{})}; if(!c.ld&&!o.say) return; c.mine.push([Math.round(t),o]); c.mine.sort((a,b)=>a[0]-b[0]); ui.recT=null; }
function ccRecTick(c,n){ const at=n-c.startTs, d=c.T[1], st=CC.st, bar=document.getElementById("ccrBar"); if(bar){ bar.querySelector("i").style.width=Math.max(0,Math.min(100,at/d*100))+"%"; const k=c.mine.length; if(bar.dataset.k!==String(k)){ bar.dataset.k=k; bar.querySelector("span").innerHTML=c.mine.map(([t,o])=>`<u class="${o.say?"s":o.cmd?"c":"l"}" style="left:${(t/d*100).toFixed(1)}%"></u>`).join(""); } const e=document.getElementById("ccrT"); if(e) e.textContent=ccMin(Math.max(0,Math.min(d,at))/1000); }
  if(c.end) return; if(at>0&&at<d&&st&&st.where){ const W=c.W, w=st.st.man?st.where():null, l=W.length; if(w){ const q=[Math.round(at/100),Math.round(w.x*10),Math.round(w.z*10),Math.round(w.r*10)]; if(!l||Math.abs(W[l-3]-q[1])+Math.abs(W[l-2]-q[2])>1||Math.abs(W[l-1]-q[3])>3){ if(l<1600) W.push(...q); } } else if(l&&W[l-3]!==999) W.push(Math.round(at/100),999,0,0); }
  if(at>d+250) ccRecAsk(true); }
function ccRecAsk(full){ const c=ui.lsDemo; if(!c||!c.rec) return; if(full) c.end=1; const s=c.mine.filter(x=>x[1].say).length, l=c.mine.length-s, tx=[s?`說了 ${s} 句`:"",l?`燈光和指揮 ${l} 次`:"",c.W.length?"有走位":""].filter(Boolean).join("・")||"這次沒有說話，也沒有動燈光";
  stSheet(`<b class="ccr-q">${full?"錄好了":"錄到一半"}</b><p class="ccr-p">${tx}</p>${trRecAll(c)?`<button class="ccr-b on" data-a="ccrKeep" data-v="all">留下，每一站都用</button><button class="ccr-b" data-a="ccrKeep">只用在${esc(trRecAll(c))}</button>`:`<button class="ccr-b on" data-a="ccrKeep">${full?"留下":"留下錄到這裡的"}</button>`}<button class="ccr-b" data-a="ccrAgain">重錄這首</button>${full?`<button class="ccr-b" data-a="ccrDrop">不要了</button>`:`<button class="ccr-b" data-a="ccrDrop">離開，不留</button><button class="ccr-b" data-a="stShX">繼續錄</button>`}`); }
async function ccRecKeep(b){ const c=ui.lsDemo, all=b&&b.dataset.v==="all", rc=c&&getConcerts().find(x=>x.id===c.rec); if(!c||!c.rec||c.sv) return; c.sv=1; c.end=1; if(b) b.textContent="存檔中…"; const mid=ui.stMid, r=await ccPutRec(all&&rc?"wt_"+rc.tour:c.rec,mid,c.ru,{L:c.mine,W:c.W,ts:Date.now()}); if(r!==null&&all&&((S.get(ccRecK(c.rec,mid),null)||{}).R||{})[c.ru]) await ccPutRec(c.rec,mid,c.ru,null); ccRunClean(c.gid,mid); if(r===null){ c.sv=0; if(b) b.textContent="沒存到，再按一次"; return; } stOff(); toast("存好了"); }
/* 說話時間：打字，一句一句排 */
function ccTkEd(id,u){ const c=getConcerts().find(x=>x.id===id), mid=(session()||{}).member||uniMe(), L=(((ccRunP(id)[mid]||{})[u])||{}).tk||[]; if(!c) return; ui.tkE={id,u,L:L.slice()}; ccTkPaint(); }
function ccTkPaint(){ const e=ui.tkE, n=e.L.reduce((a,t)=>a+ccLineMs(t),0); cseSheet("說話時間",`${e.L.map((t,i)=>`<button class="cse-o ccr-l" data-a="ccTkL" data-v="${i}"><b>${esc(t)}</b></button>`).join("")}${e.L.length<10?`<button class="cse-o" data-a="ccTkL" data-v="-1"><b>${e.L.length?"再加一句":"寫第一句"}</b></button>`:""}<p class="cse-n">${n?`大約 ${Math.round(n/1000)} 秒，會一句一句出現在大螢幕`:"一句一句出現在大螢幕，不用出聲"}</p>`,`<button class="ok" data-a="ccTkOk">存好</button>`); }
async function ccTkSave(b){ const e=ui.tkE, mid=(session()||{}).member||uniMe(); b.textContent="存檔中…"; const r=await ccPutRec(e.id,mid,e.u,e.L.length?{tk:e.L,ts:Date.now()}:null); if(r===null){ b.textContent="存好"; toast("沒存到，再按一次"); return; } layer.innerHTML=""; lsRerender(); toast("存好了"); }

/* ---------- 接到原本的演唱會 ---------- */
const _lsCtlR=lsCtl; lsCtl=function(p){ const c=curConcert(); if(c&&c.own){ if(c.rec) ccRecPush(p); return; } _lsCtlR(p); };
const _ccSayR=ccSay; ccSay=function(){ const c=curConcert(); ui.recT=c&&c.rec?ccRecOff():null; return _ccSayR.apply(this,arguments); };
const _stDkR=stDockHtml; stDockHtml=function(){ const c=curConcert(); if(!c||!c.rec) return _stDkR(); return `<div class="ccr-bar" id="ccrBar"><p><b class="ccr-rec">正在錄</b><span id="ccrT">0:00</span><em>${ccMin(c.T[1]/1000)}</em></p><div><span></span><i></i></div></div><button class="cc3-say" data-a="ccSay">跟大家說…</button><nav class="cc3-ft">${c.ld?`<button data-a="ccLight">燈光</button><button data-a="ccCmds">指揮</button><button data-a="ccPop">彩帶</button>`:`<small class="ccr-nl">這首的燈光是 ${esc(artName(c.setlist[0].ld,"feed"))} 負責</small>`}</nav>`; };
const _ccSongEndR=ccSongEnd; ccSongEnd=function(a,art){ const c=ui.lsDemo; if(c&&c.own) return ccRunSongEnd(a,art); return _ccSongEndR(a,art); };
const _ccFinalR=ccFinal; ccFinal=function(ls){ const c=ui.lsDemo; if(c&&c.own){ if(c.run) ccRunFinal(); return; } return _ccFinalR(ls); };
const _ccReLenR=c=>{ const real=(c.endTs-c.startTs)/1000; return c.setlist&&c.setlist.length?Math.min(ccSetLen(c.setlist)+20,real):real; };
/* 開一場：選首播日 */
const ccDays9=()=>Array.from({length:10},(_,i)=>ccDayAt(Date.now(),i+1,20));
function ccDaysHtml(){ const D=ccDays9(), v=D.includes(ui.acDay)?ui.acDay:(ui.acDay=D[2]); return `<h4 class="ccr-h">首播日</h4><div class="ccr-d">${D.map(t=>`<button class="${t===v?"on":""}" data-a="acDay" data-v="${t}"><b>${new Date(t).getMonth()+1}/${new Date(t).getDate()}</b><small>${"日一二三四五六"[new Date(t).getDay()]}</small></button>`).join("")}</div><p class="ccr-dn2" id="ccrDn">${ccMD(v)} 晚上 8 點首播，開到 ${ccMD(ccRunEnd(v))} 23:59</p>`; }
const _acOpenR=acOpenCard; acOpenCard=function(mid,nc){ const h=_acOpenR(mid,nc); if(nc) return h; const i=h.indexOf('<button class="btn btn-main btn-block" data-a="acLater">'); return i<0?h:h.slice(0,i)+ccDaysHtml()+`<button class="btn btn-main btn-block" data-a="acRun">開這一場</button><p class="ccr-dn2">開了之後再慢慢錄，${ccMD(ui.acDay)} 前錄好就行</p></div>`; };
function acRunGo(){ acSave(); const title=(ui.acTitle||"").trim(), mid=session().member, gid=MEMBERS[mid].group, L=acClean(); if(!title){ toast("先填演唱會名稱"); return; } if(!isAdminAcct()&&banBlock(title)) return; if(acBad(L)) return; ccLdFill(gid,L);
  const at=ui.acDay||ccDays9()[2]; if(at<=Date.now()){ toast("這一天已經過了，重新選首播日"); return; } const r=concertCreate({gid,title,startTs:at,host:mid,setlist:L,nIa:L.length,run:1}); if(r.err){ toast(r.err); return; } try{ localStorage.removeItem(CC_DR); }catch(e){} ui.acK=null; ui.acL=null; ui.acTitle=""; render(); window.scrollTo(0,0); toast("開好了，接下來錄你的部分"); }

/* ---------- 藝人的頁面 ---------- */
const ccRecSt=(r,x)=>!r?"":x.tk?(r.tk||[]).length?`寫了 ${r.tk.length} 句`:"":[((r.L||[]).filter(y=>y[1].say).length||0)?`說了 ${r.L.filter(y=>y[1].say).length} 句`:"",(r.L||[]).some(y=>!y[1].say)?"燈光":"",(r.W||[]).length?"走位":""].filter(Boolean).join("・")||"錄好了";
function ccRunArt(mid,c){ const g=groupOf(c.gid), P=ccRunP(c.id), ms=ccMs(c.gid), L=ccRunSet(c), on=ccRunLive(c), my=P[mid]||{}, okN=m=>L.filter(x=>(P[m]||{})[x.u]).length, songs=L.filter(x=>x.sid).length, A=Object.values((S.get(K.ccCheer,{})||{})[c.id]||{}), seen=A.filter(x=>x.done).length, can=canCtl(c,mid); let n=0;
  const hero=xvHero({tone:"k",tag:on?"開演中":"排好了",small:esc(g.name)+" LIVE",title:esc(c.title),meta:on?`到 ${ccMD(c.endTs)} ${ccHM(c.endTs)}　${seen} 人看完`:`${ccMD(c.startTs)} ${ccHM(c.startTs)} 首播${(c.setlist||[]).length?`　${songs} 首歌・約 ${ccRunMin(c)} 分鐘`:""}`,cd:on?null:xvCd(c.startTs),btns:[["整場看一遍",`data-a="ccRunGo" data-id="${c.id}"`]]});
  const B=on?bdAll().filter(x=>x.cid===c.id&&x.up&&!x.ans&&(x.tg===mid||x.tg==="all")).sort((a,b)=>a.ts-b.ts).slice(0,20):[];
  const RL=ccRunsOf(c.gid), tr=c.tour?tourOf(c.tour):null, cty=tr?trStopN(c):"", tabs=RL.length>1?`<div class="ccr-tb">${RL.map(x=>`<button class="${x.id===c.id?"on":""}" data-a="ccrSel" data-v="${x.id}"><b>${esc(x.tour?trStopN(x):x.title)}</b><small>${new Date(x.startTs).getMonth()+1}/${new Date(x.startTs).getDate()}</small></button>`).join("")}</div>`:"";
  if(tr&&!(c.setlist||[]).length&&can) return `${tabs}${hero.replace(/<button[^>]*ccRunGo[^]*?<\/button>/,"")}${xvSh("先排歌單")}<p class="ccr-dn2" style="margin-top:0">每一站都用這份，之後哪一站想換一首再換</p>${acOpenCard(mid,c)}`;
  return `${tabs}${hero}${on?xvSh("粉絲舉的應援板",B.length?`${B.length} 塊`:"")+(B.length?`<div class="ccr-bd">${B.map(x=>`<button data-a="ccrBd" data-v="${x.id}">${bdHtml(x,c.gid,true)}<span>${x.act?(BD_ACTS.find(a=>a[0]===x.act)||["","回應"])[1]:"回一句話"}</span></button>`).join("")}</div>`:`<p class="xv-none">還沒有人舉，晚點再來看</p>`):""}
    ${xvSh("錄我的部分",`${okN(mid)}／${L.length}`)}${!on&&okN(mid)<L.length?`<p class="ccr-dn2" style="margin-top:0">${ccMD(c.startTs)} 晚上 8 點前錄好${tr?`。歌錄一次每一站都用，說話時間每一站自己寫`:""}</p>`:""}<div class="ccr-ls">${L.map(x=>{ const r=my[x.u], ld=x.sid&&ms.length>1&&x.ld===mid; if(x.sid) n++; return `<button data-a="ccRecG" data-id="${c.id}" data-v="${x.u}"><i>${x.sid?n:""}</i><span><b>${x.tk?"說話時間":esc(ccItN(x))}</b><small>${r?ccRecSt(r,x):x.tk?"用打字的":ccMin(ccItDur(x)/1000)}${ld?"　燈光你負責":""}${x.rp?`　${esc(cty)}才有`:""}</small></span><em class="${r?"ok":""}">${r?"錄好了":x.tk?"寫":"錄"}</em></button>`; }).join("")}</div>${tr&&!on&&can&&L.some(x=>x.sid)?`<button class="cc3-tx2" data-a="trSp" data-id="${c.id}">${esc(cty)}這一站換一首歌</button>`:""}
    ${ms.length>1?xvSh("大家錄到哪了")+ms.map(m=>{ const k=okN(m); return xvRow({av:mAvIn(m),avStyle:`background:${grad(MEMBERS[m].g)}`,title:esc(artName(m,"feed"))+(m===mid?"（你）":""),sub:k>=L.length?"全部錄好了":k?`錄好 ${k} 段，還有 ${L.length-k} 段`:"還沒開始",right:xvChip(`${k}／${L.length}`,k>=L.length?"ok":"")}); }).join(""):""}
    ${!on&&can?xvSh(tr?"世巡的歌單":"這場的歌單",tr?"每一站一起改":"")+acOpenCard(mid,c)+(tr?"":`<button class="cc3-tx2 ccr-del" data-a="ccDel" data-id="${c.id}">取消這場演唱會</button>`):""}`; }

/* ---------- 粉絲的頁面 ---------- */
function ccRunFan(c){ if(trNeedFly(c)) return trFanHero(c); const g=groupOf(c.gid), n=Date.now(), on=ccRunLive(c), L=ccRunSet(c), songs=L.filter(x=>x.sid), mn=ccRunMin(c);
  if(!on) return xvHero({tone:"k",tag:"即將開演",small:`${esc(g.name)} LIVE`,title:esc(c.title),meta:`${ccMD(c.startTs)} ${ccHM(c.startTs)} 首播　開演三天，隨時都能進場`,cd:xvCd(c.startTs)});
  const me=ccMineR(c.id), by=me.by||{}, z=ccMySeat(c), s=ccSeats(c), nr=ccNextRel(c), i=me.at?L.findIndex(x=>x.u===me.at):-1, T=L.reduce((a,x)=>{ a.push(a[a.length-1]+ccItDur(x)); return a; },[0]), len=T[T.length-1], pre=n<c.startTs+len-3e4, mid=i>0&&!me.done, left=mid?Math.max(1,Math.round((len-T[i])/6e4)):0, pc=me.done?100:mid?T[i]/len*100:0;
  const go=(t,x)=>[t,`data-a="ccRunGo" data-id="${c.id}" ${x||""}`], btns=[]; if(pre) btns.push(go("跟大家一起看首播",`data-k="pre"`)); btns.push(go(!z?"選座位進場":mid?`接著看，還剩 ${left} 分鐘`:me.done?"再看一次":"從第一首開始看",mid?`data-from="${me.at}"`:"")); if(pre) btns[1].push(1);
  const A=Object.entries((S.get(K.ccCheer,{})||{})[c.id]||{}).filter(x=>x[1]&&x[1].done).sort((a,b)=>b[1].done-a[1].done);
  return xvHero({tone:"k",tag:"開演中",small:`${esc(g.name)} LIVE`,title:esc(c.title),meta:`到 ${ccMD(c.endTs)} ${ccHM(c.endTs)}　${songs.length} 首歌・約 ${mn} 分鐘`,extra:pc?`<div class="ccr-pg"><i style="width:${pc.toFixed(0)}%"></i></div>`:"",btns})
    +`<button class="ccr-st" data-a="ccSeat" data-id="${c.id}"><span><b>${z?`你坐${CC_Z[z][0]}`:"座位"}</b><small>今天趴欄剩 ${Math.max(0,s.left.rail)} 個・內場剩 ${Math.max(0,s.left.floor)} 個${nr?`<br>${ccMD(nr)} ${ccHM(nr)} 再放一次`:""}</small></span><em>${z?"換座位":"選座位"}</em></button>`
    +xvSh("只聽一首",`<button class="ccr-pr" data-a="ccPrac" data-v="${c.gid}">先試打，不算分</button>`)+`<div class="ccr-ls">${songs.map((x,k)=>{ const r=by[x.u]; return `<button data-a="ccRunGo" data-id="${c.id}" data-one="${x.u}"><i>${k+1}</i><span><b>${esc(ccItN(x))}</b><small>${r?`第一次 ${fmt(r[0])} 分`:ccMin(ccItDur(x)/1000)}</small></span><em class="${r?"ok":""}">${r&&r[3]?ccGr((r[1]+r[2]*.6)/r[3]):"聽"}</em></button>`; }).join("")}</div>`
    +(A.length?xvSh("看完的人",`${A.length} 人`)+A.slice(0,6).map(([u,x])=>xvRow({av:esc(ini(x.n||"粉")),avStyle:"background:linear-gradient(135deg,#C9B6FF,#8B6CF0);color:#fff",title:esc(x.n||"粉絲"),sub:`${ccAgoS(x.done)}${dayStart(x.done)===dayStart(n)?"":" "+ccHM(x.done)} 看完`,right:ccRunGr(x)?xvChip(ccRunGr(x),"on"):""})).join(""):""); }
/* 散場後三天：名次 */
function ccRunRes(c){ const g=groupOf(c.gid), me=ccMe(), A=Object.entries((S.get(K.ccCheer,{})||{})[c.id]||{}).filter(x=>x[1]&&x[1].s>0).sort((a,b)=>b[1].s-a[1].s), i=A.findIndex(x=>x[0]===me); if(!A.length) return ""; const li=([u,x],k)=>`<li class="${u===me?"me":""}"><i>${k+1}</i><span>${esc(x.n||"粉絲")}</span><em>${fmt(x.s)}</em></li>`;
  return `<section class="ccr-rs"><small>${esc(g.name)}・${esc(c.title)}</small><h3>三天的名次</h3><ol>${A.slice(0,5).map(li).join("")}${i>4?li(A[i],i):""}</ol></section>`; }
function ccRunsFan(){ const n=Date.now(), fg=followed(), f=c=>fg.includes(c.gid)?0:1, R=ccRuns().filter(c=>c.endTs>n&&(!c.tour||ccRuns().filter(x=>x.tour===c.tour&&x.endTs>n).every(x=>x.startTs>=c.startTs))).sort((a,b)=>f(a)-f(b)||(ccRunLive(b)?1:0)-(ccRunLive(a)?1:0)||a.startTs-b.startTs).slice(0,4), D=getConcerts().filter(c=>c.run&&c.endTs<=n&&c.endTs>n-3*864e5&&fg.includes(c.gid)); return R.map(c=>`<div class="ccr-w">${ccRunFan(c)}</div>`).join("")+D.map(ccRunRes).join(""); }

document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a, v=t.dataset.v, c=ui.lsDemo;
  if(a==="ccRunGo") ccRunOn(t.dataset.id,{one:t.dataset.one||"",from:t.dataset.from||"",pre:t.dataset.k==="pre"});
  else if(a==="ccRecG") ccRecOn(t.dataset.id,v); else if(a==="ccPrac") ccPrac(v);
  else if(a==="acDay"){ ui.acDay=+v; t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t)); const d=document.getElementById("ccrDn"); if(d) d.textContent=`${ccMD(+v)} 晚上 8 點首播，開到 ${ccMD(ccRunEnd(+v))} 23:59`; }
  else if(a==="acRun") acRunGo();
  else if(a==="cseLd"){ const x=(ui.acL||[])[ui.acI]; if(x){ x.ld=v; cseEdit(ui.acI); acPaint(); } }
  else if(a==="ccrSel"){ ui.ccrSel=v; const y=scrollY; lsRerender(); scrollTo(0,y); }
  else if(a==="ccrKeep") ccRecKeep(t); else if(a==="ccrAgain"&&c&&c.rec){ const id=c.rec, u=c.ru; ccEnd(); ccRecOn(id,u); } else if(a==="ccrDrop") stOff();
  else if(a==="ccTkL"){ const i=+v, E=ui.tkE; if(!E) return; askText(i<0?"寫一句":"改這句",i<0?"":E.L[i],{ph:"不想要這句就清空",max:60,ok:"好"}).then(x=>{ if(x==null||ui.tkE!==E) return; x=x.trim(); if(x&&!isAdminAcct()&&banBlock(x)) return; if(i<0){ if(x) E.L.push(x); } else if(x) E.L[i]=x; else E.L.splice(i,1); ccTkPaint(); }); }
  else if(a==="ccTkOk") ccTkSave(t);
  else if(a==="ccrBd"){ const x=bdAll().find(y=>y.id===v), ac=x&&BD_ACTS.find(y=>y[0]===x.act); if(!x||x.ans) return; ui.stMid=(session()||{}).member||uniMe(); if(ac){ stReply(v,ac[2]); lsRerender(); } else askText("回應這塊板子","",{ph:bdDiyT(x),max:30,ok:"送出"}).then(q=>{ q=(q||"").trim(); if(!q||(!isAdminAcct()&&banBlock(q))) return; stReply(v,q); lsRerender(); }); } });
const bdDiyT=x=>x.text||(x.it||[]).filter(i=>i.k==="t").map(i=>i.v).join(" ")||"說點什麼";
/* 錄到一半按離開：先問 */
window.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="stOff"]'), c=ui.lsDemo; if(!t||!c||!c.rec||c.end) return; e.stopImmediatePropagation(); e.preventDefault(); if(Date.now()<c.startTs+2500&&!c.mine.length){ stOff(); return; } ccRecAsk(false); },true);
