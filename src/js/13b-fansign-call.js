/* =========================================================
   12/1 視訊簽售改版（藝人端「簽售台」＋ 粉絲端「簽售室」同一套）
   ・像視訊通話：對方佔大畫面、自己在右上小窗；倒數圈在小窗旁邊；下面是接力順序的膠囊
   ・對話＝字幕：置中、沒有框，一次一句（往上翻淡入、下一句來時往上翻淡出）；中文以外的話下面接白色虛線＋中文翻譯
   ・動作：粉絲可以請求（兔子耳朵…）、藝人按「動作」做出來；有上傳動作照就換成那張，沒有就用濾鏡
   ・切小屏：藝人點小窗＝自己變大、粉絲變小；粉絲那邊看不出來，但有機率被發現 → 上新聞
   ・照片：藝人＝簽售照 → TIE 大頭貼 → 公式照；粉絲＝SNS 大頭貼 → 吉祥物
   ========================================================= */
const FS_MV=[["ear","🐰","兔子耳朵"],["heart","🫶","比愛心"],["v","✌️","比 V"],["pout","😗","嘟嘴"],["cat","🐱","貓耳"],["crown","👑","皇冠"],["wave","👋","揮手"],["shy","🙈","害羞"]];
const fsMvOf=k=>FS_MV.find(x=>x[0]===k)||["","✨",""];
const fsArtPh=mid=>{ if(PCI["fsp|"+mid]) return PCI["fsp|"+mid]; try{ return (artProf(mid)||{}).avatar||mPhoto(mid)||""; }catch(e){ return ""; } };
const fsFanPh=fk=>{ try{ const e=String(fk||"").replace(/^fan:/,""); const u=e&&e!=="me"?snUser("u:"+e):null; return (u&&u.av)||""; }catch(e){ return ""; } };
const fsImg=(url,fb,cls,id)=>`<div class="fsx-img ${cls}"${id?` id="${id}"`:""}>${url?`<i style="background-image:url('${esc(url)}')"></i>`:`<b class="fsx-fb">${fb}</b>`}${id==="fsArtI"?`<div class="fsx-fx" id="fsFx"></div>`:""}</div>`;
const fsArtImg=(mid,cls)=>{ const m=MEMBERS[mid]; return fsImg(fsArtPh(mid),`<span style="background:${grad(m?m.g:0)}">${esc(m?ini(m.name):"")}</span>`,cls,"fsArtI"); };
const fsFanImg=(s,cls)=>fsImg(fsFanPh(s.fk),mascot(s.fk),cls,"");
/* 這一組（粉絲 fk × 成員 mid）的對話 */
const fsPairMsgs=(ev,fk,mid)=>((ev.chats||{})[fk]||[]).filter(x=>!x.mid||x.mid===mid);
const fsSubMsgs=(ev,fk,mid)=>fsPairMsgs(ev,fk,mid).filter(x=>!x.kind);   /* 字幕只放講的話，動作、請求不出字 */
function fsSubHtml(ev,x,fanName){ if(!x) return ""; const who=x.from==="fan"?fanName:(MEMBERS[x.mid]?artName(x.mid,"feed"):""), tr=x.zh&&!isZhText(x.text)?x.zh:"", wait=!tr&&!x.kind&&!isZhText(x.text);
  return `<span class="who">${esc(who)}</span><span class="t">${esc(x.text)}</span>${tr?`<span class="tr">${esc(tr)}</span>`:wait?`<span class="tr wait">翻譯中…</span>`:""}`; }
/* 動作效果：最後一個動作 12 秒內有效 */
function fsFxHtml(ev,fk,mid){ const L=fsPairMsgs(ev,fk,mid), x=[...L].reverse().find(y=>y.kind==="mv"&&y.mid===mid); if(!x||Date.now()-x.ts>7e3) return "";
  const ph=PCI["fsm|"+mid+"|"+x.mv]; if(ph) return `<i class="fsx-pose" style="background-image:url('${esc(ph)}')"></i>`;
  if(x.mv==="ear"||x.mv==="cat") return `<svg class="fsx-ears" viewBox="0 0 70 44">${x.mv==="ear"?`<ellipse cx="20" cy="22" rx="9" ry="21" fill="#fff" transform="rotate(-12 20 22)"/><ellipse cx="20" cy="24" rx="4.5" ry="15" fill="#f7b6c8" transform="rotate(-12 20 24)"/><ellipse cx="50" cy="22" rx="9" ry="21" fill="#fff" transform="rotate(12 50 22)"/><ellipse cx="50" cy="24" rx="4.5" ry="15" fill="#f7b6c8" transform="rotate(12 50 24)"/>`:`<path d="M8 42 14 4l20 24z" fill="#2b2530"/><path d="M62 42 56 4 36 28z" fill="#2b2530"/><path d="M14 36 17 14l10 13z" fill="#f7b6c8"/><path d="M56 36 53 14 43 27z" fill="#f7b6c8"/>`}</svg>`;
  if(x.mv==="crown") return `<em class="fsx-crown">👑</em>`;
  return `<em class="fsx-emo">${fsMvOf(x.mv)[1]}</em>`; }
/* 剛收到的動作請求（藝人端浮出來 15 秒） */
function fsRqHtml(ev,fk,mid,fanName){ const x=[...fsPairMsgs(ev,fk,mid)].reverse().find(y=>y.kind==="rq"); if(!x||Date.now()-x.ts>15e3) return ""; const done=fsPairMsgs(ev,fk,mid).some(y=>y.kind==="mv"&&y.ts>x.ts&&y.mv===x.mv); if(done) return "";
  const m=fsMvOf(x.mv); return `<button class="fsx-rq" data-a="fsMvPick" data-v="${ev.id}" data-m="${x.mv}">${m[1]} ${esc(fanName)} 想看：${esc(m[2])}<em>做給他看</em></button>`; }
function fsSay(id,fk,from,text,mid,extra){ const ev=fsGet(id); if(!ev) return; const ts=Date.now(), msg={from,text,ts,...(mid?{mid}:{}),...(extra||{})}; (ev.chats[fk]=ev.chats[fk]||[]).push(msg); fsSave(ev);
  if(fk===FS_ME){ const l=S.get(K.signedAlbums,[]); l.filter(x=>x.ev===id).forEach(r=>{ r.chat=ev.chats[fk]; }); S.set(K.signedAlbums,l); }
  if(!msg.kind&&text&&!isZhText(text)&&!ev.demo) (async()=>{ try{ let out=await translateMany([hasHangul(text)?koPre(text):text],"zh"); const zh=out&&aiClean(out[0]); if(!zh) return; const e2=fsGet(id), m2=e2&&(e2.chats[fk]||[]).find(y=>y.ts===ts&&y.text===text); if(m2){ m2.zh=zh; fsSave(e2); if(fk===FS_ME){ const l=S.get(K.signedAlbums,[]); l.filter(x=>x.ev===id).forEach(r=>{ r.chat=e2.chats[fk]; }); S.set(K.signedAlbums,l); } } }catch(e){} })(); }
/* =========================================================
   12/31 簽售新流程：報名 → 抽籤 → 報到（開場前 10 分鐘）→ 通話（只聊天）→ 結束後藝人慢慢簽（48 小時）
   ・時間到自動開場；每位藝人自己一條線：藝人的手機在簽售台開著，才會接下一位、才開始倒數（沒進來的藝人不會讓粉絲乾等）
   ・now[藝人]={fk,at}：藝人的手機寫，正在接通誰　ack["粉絲|藝人"]=時間：粉絲的手機寫，接起來了（有這筆＝聊過，不會重複排）
   ・here＝報到、seen／mseen＝人在簽售室的心跳、late＝叫了沒進來（排到最後，人回來還是聊得到，同時遞補一位候補）
   ========================================================= */
const FS_RING=30e3, FS_LEAD=4e3, FS_ARRIVE=10*60e3;
const fsSec=ev=>ev.demo?14:ev.type==="solo"?FS_SOLO_SEC:FS_ALL_SEC;
const fsLead=ev=>ev.demo?600:FS_LEAD;
const fsIn=(o,k)=>((o||{})[k]||0)>Date.now()-20e3;
const fsAckT=(ev,fk,mid)=>((ev.ack||{})[fk+"|"+mid])||0;
const fsSlotOf=(ev,fk,mid)=>(ev.slots||[]).find(s=>s.fk===fk&&(ev.type!=="solo"||s.mid===mid));
const fsPairs=ev=>ev.type==="solo"?(ev.slots||[]).map(s=>({fk:s.fk,mid:s.mid})):(ev.slots||[]).reduce((L,s)=>L.concat((ev.members||[]).map(mid=>({fk:s.fk,mid}))),[]);
function fsCallOf(ev,mid){ const n=((ev&&ev.now)||{})[mid]; if(!n||ev.status!=="live") return null; const a=fsAckT(ev,n.fk,mid), t=Date.now(); if(a){ const go=a+fsLead(ev); return t<go+fsSec(ev)*1000?{mid,fk:n.fk,at:n.at,go}:null; } return t<n.at+FS_RING?{mid,fk:n.fk,at:n.at}:null; }
const fsFanCall=(ev,fk)=>(ev.members||[]).map(m=>fsCallOf(ev,m)).filter(c=>c&&c.fk===fk).sort((a,b)=>(b.go?1:0)-(a.go?1:0)||a.at-b.at||(a.mid<b.mid?-1:1))[0]||null;
function fsPairIdx(ev,mid){ const c=ev&&fsCallOf(ev,mid); return c&&c.go?(ev.slots||[]).findIndex(s=>s.fk===c.fk&&(ev.type!=="solo"||s.mid===mid)):-1; }
function fsMyCall(ev){ const c=ev&&ev.status==="live"?fsFanCall(ev,FS_ME):null; return c?{...c,s:fsSlotOf(ev,FS_ME,c.mid)||{}}:null; }
const fsLeftOf=(ev,c)=>Math.max(0,Math.min(fsSec(ev),Math.ceil((c.go+fsSec(ev)*1000-Date.now())/1000)));
const fsPend=(ev,fk)=>fsPairs(ev).filter(p=>p.fk===fk&&!fsAckT(ev,p.fk,p.mid));
/* 排隊順序：報到的照抽籤順序 → 沒報到但人在簽售室的 → 叫過沒進來、後來回來的 */
function fsOrder(ev){ const seen={}, L=[]; (ev.slots||[]).forEach((s,i)=>{ if(seen[s.fk]) return; seen[s.fk]=1; const on=fsIn(ev.seen,s.fk), lt=(ev.late||{})[s.fk]; if(lt?!on:!(ev.here||{})[s.fk]&&!on) return; L.push({fk:s.fk,r:lt?1e13+lt:(ev.here||{})[s.fk]?i:1e6+i}); }); return L.sort((a,b)=>a.r-b.r).map(x=>x.fk); }
/* 藝人 mid 的下一位：一輪一輪來（每輪人數＝成員數），每位成員從不同的粉絲開始，大家才不會搶同一位 */
function fsNextFor(ev,mid){ const M=Math.max(1,ev.type==="solo"?1:ev.members.length), k=ev.type==="solo"?0:Math.max(0,ev.members.indexOf(mid)), mine=new Set(fsPairs(ev).filter(p=>p.mid===mid&&!fsAckT(ev,p.fk,mid)).map(p=>p.fk));
  return fsOrder(ev).map((fk,p)=>({fk,k:Math.floor(p/M)*100+((p%M)-k+M)%M})).filter(x=>mine.has(x.fk)&&!fsFanCall(ev,x.fk)).sort((a,b)=>a.k-b.k).map(x=>x.fk)[0]||null; }
/* 我前面還有幾位：前面那幾輪裡還沒聊完的人 */
function fsAhead(ev){ if(ev.demo) return Math.max(0,3-Math.floor((Date.now()-ev.curStart)/3000)); const O=fsOrder(ev), p=O.indexOf(FS_ME), q=p<0?O.length:p, M=ev.type==="solo"?1:Math.max(1,ev.members.length), my=new Set(fsPend(ev,FS_ME).map(x=>x.mid)); return O.slice(0,Math.floor(q/M)*M).filter(fk=>fsPend(ev,fk).some(x=>ev.type!=="solo"||my.has(x.mid))).length; }
const fsEta=(ev,n)=>Math.max(1,Math.round(Math.ceil(n/(ev.type==="solo"?1:Math.max(1,ev.members.length)))*(ev.type==="solo"?1:ev.members.length)*(fsSec(ev)+8)/60));
/* 通知：一件事只發一次（編號固定，誰的手機先發都一樣） */
function fsFeed(ev,k,text,fks){ if(ev.demo||ev.id==="fsshow") return; const id="ffs_"+ev.id+"_"+k, us=[...new Set(fks)].map(f=>String(f).replace(/^fan:/,"")).filter(u=>u&&u!=="me"&&!u.startsWith("demo:")); if(!us.length) return; const F=S.get(K.feed,[])||[]; if(F.some(x=>x.id===id)) return;
  const n={kind:"core",direct:true,group:ev.group,text}; F.unshift({...n,pt:fsName(ev),pb:text,id,aud:"us:"+us.join(","),ts:Date.now()}); S.set(K.feed,F.slice(0,300)); }
const fsFks=ev=>(ev.slots||[]).map(s=>s.fk);
function fsStart(id){ const ev=fsGet(id); if(!ev||ev.status!=="drawn"||!(ev.slots||[]).length) return; Object.assign(ev,{status:"live",rf:1,curStart:Date.now(),now:ev.now||{},ack:ev.ack||{},late:ev.late||{},cvk:ev.cvk||fsCvk(ev.group)}); fsSave(ev); fsFeed(ev,"st",`${ev.title} 開始了，進簽售室等候`,fsFks(ev)); }
function fsLate(ev,fk){ const L=ev.late||(ev.late={}), again=L[fk]; L[fk]=Date.now(); if(again) return; const s=(ev.slots||[]).find(x=>x.fk===fk)||{}, wl=(ev.wait||{})[ev.type==="solo"?s.mid:"all"]||[]; if(!wl.length) return; const n=wl.shift(); ev.slots.push(n); fsFeed(ev,"sub_"+n.fk,`有人沒來，你從候補遞補進「${ev.title}」了，快進簽售室`,[n.fk]); }
/* 藝人的手機：聊完就接下一位 */
function fsDeskTick(ev,me){ const c=fsCallOf(ev,me), t=Date.now(); ev.now=ev.now||{};
  if(c&&!c.go){ if(ev.id==="fsshow"&&t-c.at>1200){ (ev.ack=ev.ack||{})[c.fk+"|"+me]=t; (ev.chats[c.fk]=ev.chats[c.fk]||[]).push({from:"fan",text:"啊啊啊我好緊張",ts:t+1,mid:me}); fsSave(ev); return; }
    const o=fsFanCall(ev,c.fk); if(o&&o.mid!==me&&(o.go||o.at<c.at)){ delete ev.now[me]; fsSave(ev); } return; }
  if(c) return;
  const p=ev.now[me]; if(p&&!fsAckT(ev,p.fk,me)){ fsLate(ev,p.fk); delete ev.now[me]; }
  if(ev.id!=="fsshow"&&t-ev.curStart>90e3) (ev.slots||[]).slice().forEach(s=>{ if(!(ev.here||{})[s.fk]&&!fsIn(ev.seen,s.fk)&&!(ev.late||{})[s.fk]) fsLate(ev,s.fk); });
  const fk=ev.id==="fsshow"?(fsPairs(ev).find(x=>x.mid===me&&!fsAckT(ev,x.fk,me))||{}).fk:fsNextFor(ev,me);
  if(fk){ ev.now[me]={fk,at:t}; fsSave(ev); if(!fsIn(ev.seen,fk)) fsFeed(ev,"call_"+fk+"_"+Math.floor(t/60e3),`輪到你了，${artName(me,"feed")} 在等你`,[fk]);
    fsOrder(ev).filter(x=>x!==fk&&fsPend(ev,x).length===fsPairs(ev).filter(y=>y.fk===x).length&&!fsFanCall(ev,x)).slice(0,2).filter(x=>!fsIn(ev.seen,x)).forEach(x=>fsFeed(ev,"two_"+x,"快輪到你了，回簽售室準備一下",[x])); }
  else if(p) fsSave(ev); }
const fsLastT=ev=>Math.max(ev.curStart||0,...Object.values(ev.ack||{}).map(t=>t+FS_LEAD+fsSec(ev)*1000),...Object.values(ev.now||{}).map(n=>n?n.at+FS_RING:0));
function fsTick(){ let ch=false; const t=Date.now(), s=session()||{}; fsAll().forEach(ev=>{
    if(ev.status==="open"){ if(t>=ev.closeTs){ fsDraw(ev); ch=true; } return; }
    if(ev.status==="drawn"&&(ev.slots||[]).length&&!ev.demo){ if(t>=ev.startTs-FS_ARRIVE&&t<ev.startTs) fsFeed(ev,"ci",`${ev.title} 再 10 分鐘開始，可以報到了`,fsFks(ev)); if(t>=ev.startTs&&t<ev.startTs+6*36e5){ fsStart(ev.id); ch=true; } return; }
    if(ev.status!=="live") return; if(ev.demo){ if(fsDemoTick(ev)) ch=true; return; }
    const left=fsPairs(ev).some(p=>!fsAckT(ev,p.fk,p.mid)), last=fsLastT(ev);
    if(left?t-last>(Object.keys(ev.ack||{}).length?20:60)*60e3:t>last){ ev.status="done"; ev.endTs=Math.min(t,last); fsSave(ev); ch=true; } });
  return ch; }
/* 粉絲端示範：前面 3 位各 3 秒 → 每位成員 14 秒 → 簽好的專輯 */
function fsDemoTick(ev){ const t=Date.now(), c=fsMyCall(ev); if(fsAhead(ev)) return false; if(c){ fsDemoTalk(ev,t-c.go,c.mid); return false; }
  const nx=ev.members.find(m=>!fsAckT(ev,FS_ME,m)); if(nx){ ev.now[nx]={fk:FS_ME,at:t}; ev.ack[FS_ME+"|"+nx]=t; fsSave(ev); return true; }
  ev.status="done"; ev.endTs=t; fsSave(ev); ev.members.slice(0,3).forEach((m,j)=>fsSign(ev.id,FS_ME,m,{sig:fsDemoSig(j),msg:["화이팅!","항상 고마워","사랑해"][j]})); return true; }
function fsDemoSkip(id){ const ev=fsGet(id); if(!ev||ev.status!=="live") return; if(ev.demo&&fsAhead(ev)) ev.curStart=Date.now()-9e3; else { const mid=ev.demo?(fsMyCall(ev)||{}).mid:(session()||{}).member, c=mid&&fsCallOf(ev,mid); if(c&&c.go) ev.ack[c.fk+"|"+mid]-=99e3; } fsSave(ev); fsTick(); render(); }
/* 要簽的：聊過、還沒簽。以前的場次沒有 ack，不會突然冒出來 */
const fsToSign=(ev,mid)=>ev&&!ev.demo&&(ev.status==="live"||ev.status==="done")?fsPairs(ev).filter(p=>{ const a=fsAckT(ev,p.fk,mid); return p.mid===mid&&a&&a+FS_LEAD+fsSec(ev)*1000<Date.now()&&!(((ev.signed||{})[fsSignKey(ev,p)]||{}).sigs||{})[mid]; }):[];
const fsSignBy=ev=>ev.status==="done"&&ev.endTs?ev.endTs+48*36e5:0;
const fsOwe=ev=>(ev.members||[]).map(m=>[m,fsToSign(ev,m).length]).filter(x=>x[1]);
const fsLateN=()=>{ try{ return fsAll().filter(e=>e.id!=="fsshow"&&fsSignBy(e)&&Date.now()>fsSignBy(e)&&fsOwe(e).length).length; }catch(e){ return 0; } };
/* 12/31 她定：藝人沒來聊 → 粉絲為這場花的積分 ÷ 成員數，退一位成員的份（免費抽中的沒有錢可以退）；藝人沒來、超過 48 小時沒簽都要罰
   「沒來」＝場次結束時還沒聊到，而且粉絲有在場、藝人比粉絲早離開（或根本沒進來）。粉絲自己沒來、先走的不算
   由管理員的手機算一次，編號固定不會重複；只看改版後的場次（有 rf 記號的） */
const FS_FINE_NO=1000, FS_FINE_LATE=500, FS_FINE_DAYS=7;
function fsNoShow(ev){ if(ev.status!=="done"||!ev.rf||ev.demo||ev.id==="fsshow"||ev.cancel) return []; const st=ev.curStart||ev.startTs; return fsPairs(ev).filter(p=>{ if(fsAckT(ev,p.fk,p.mid)) return false; const f=(ev.seen||{})[p.fk]||0, a=(ev.mseen||{})[p.mid]||0; return f>=st&&a<f-30e3; }); }
function fsSettle(){ try{ if(!isAdminAcct()||sbxOn()||(HB_ON&&(HB.ver[K.fs]==null||HB.ver[K.ptGrants]==null))) return; const L=S.get(K.ptGrants,[])||[], have=new Set(L.map(g=>g.id)), now=Date.now(); let add=0; const put=g=>{ if(have.has(g.id)||!g.n) return; have.add(g.id); L.push({by:"auto",ts:now,...g}); add++; };
    fsAll().forEach(ev=>{ if(ev.status!=="done"||!ev.rf||ev.demo||ev.id==="fsshow"||now-(ev.endTs||0)<60e3) return; const no=fsNoShow(ev), art=(mid,id,n,why)=>{ if(Object.values(ACCOUNTS).some(a=>a&&a.member===mid)) put({id,to:"art:"+mid,mid,art:1,n:-n,why}); };
      no.forEach(p=>{ const paid=(ev.paid||{})[ev.type==="solo"?p.fk+"|"+p.mid:p.fk]||0, n=Math.round(paid/(ev.type==="solo"?1:Math.max(1,ev.members.length))), em=String(p.fk).replace(/^fan:/,""); if(n>0&&em!=="me"){ const a=ACCOUNTS[em], m=a&&a.member; put(m?{id:`fsr_${ev.id}_${p.fk}_${p.mid}`,to:"art:"+m,mid:m,art:1,n,why:`簽售退款・${artName(p.mid,"feed")} 沒來`}:{id:`fsr_${ev.id}_${p.fk}_${p.mid}`,to:em,n,why:`簽售退款・${artName(p.mid,"feed")} 沒來`}); fsFeed(ev,`rf_${p.fk}_${p.mid}`,`${artName(p.mid,"feed")} 沒來簽售，退你 ${fmt(n)} 積分`,[p.fk]); } });
      [...new Set(no.map(p=>p.mid))].forEach(m=>art(m,`fsn_${ev.id}_${m}`,FS_FINE_NO,`簽售沒到・${ev.title}`));
      const by=fsSignBy(ev); if(by&&now>by) fsOwe(ev).forEach(([m])=>{ for(let d=0;d<FS_FINE_DAYS&&by+d*864e5<now;d++) art(m,`fsl_${ev.id}_${m}_${d}`,FS_FINE_LATE,`簽售專輯超過 48 小時沒簽・${ev.title}`); }); });
    if(add) S.set(K.ptGrants,ptGrKeep(L)); }catch(e){} }
setInterval(fsSettle,60e3); setTimeout(fsSettle,15e3);
function fsArtNotes(mid){ const L=[]; fsAll().filter(e=>e.id!=="fsshow"&&(e.members||[]).includes(mid)).forEach(e=>{ const n=fsToSign(e,mid).length, by=fsSignBy(e), g=t=>({k:"pt",a:"uniGo",v:`#/artist?tab=foc&p=${t}&id=${e.id}`});
    if(e.status==="drawn"&&Date.now()>e.startTs-FS_ARRIVE&&Date.now()<e.startTs+6*36e5) L.push({ts:e.startTs-FS_ARRIVE,...g("fansign"),t:"簽售快開始了",b:`${e.title}・可以先進簽售台`});
    if(e.status==="live"&&fsPairs(e).some(p=>p.mid===mid&&!fsAckT(e,p.fk,mid))) L.push({ts:e.curStart,...g("fansign"),t:"簽售開始了",b:`你進簽售台才會接到粉絲。沒來會扣 ${fmt(FS_FINE_NO)} 積分`});
    if(n&&by) L.push({ts:Date.now()>by?by:e.endTs,...g("fssign"),t:Date.now()>by?`還有 ${n} 張沒簽，每多一天扣 ${fmt(FS_FINE_LATE)} 積分`:`還有 ${n} 張專輯等你簽`,b:e.title}); }); return L; }

/* ---------- 專輯：封面＋簽名 ---------- */
const fsCvk=gid=>{ const a=fsShopAlb(gid), v=a&&a.vers&&a.vers[0]; return v?`vc|${a.id}|${v.id}`:""; };
const fsCover=ev=>(ev.cvk&&PCI[ev.cvk])||(ev.type==="solo"&&ev.members&&ev.members.length===1?fsFace(ev.members[0]):"")||(()=>{ try{ return gPhoto(ev.group)||""; }catch(e){ return ""; } })();
function fsAlbum(ev,sign,{big=false,fan=false,sm=false,to=""}={}){
  const c=fsColor(ev), cv=fsCover(ev), full=(sign&&sign.full)||{}, sigs=(sign&&sign.sigs)||{}, order=ev.members&&ev.members.length?ev.members:Object.keys(sigs), all=Object.keys(sigs).filter(m=>sigs[m]), old=all.filter(m=>!full[m]);
  const cells=fsSigCells(Math.max(1,ev.type==="solo"?1:order.length)), toName=to||(fan?(ev.slots?fsMyTo(ev):fsMyName(ev.group)):""), date=ev.startTs?fsDateOf(ev):"";
  return `<div class="fs-alb ${big?"big":""} ${sm?"sm":""} ${cv?"cv":""}" style="--c1:${c[0]};--c2:${c[1]}${cv?`;background-image:url('${esc(cv)}')`:""}">${cv?"":`<span class="fs-alb-t">${esc(fsName(ev))}</span><span class="fs-alb-s">${esc(ev.title)}</span>`}
    ${ev.toSign&&toName?`<span class="fs-alb-to">To. ${esc(toName)}<br>${date}</span>`:""}
    ${old.map(mid=>{ const p=cells[Math.min(ev.type==="solo"?0:Math.max(0,order.indexOf(mid)),cells.length-1)]; return `<span class="fs-sigc" style="left:${p.x*100}%;top:${p.y*100}%;width:${p.w*100}%;transform:translate(-50%,-50%) rotate(${(strHash(mid)%13)-6}deg)"><img class="fs-sig" src="${sigs[mid]}" alt="簽名"></span>`; }).join("")}
    ${all.filter(m=>full[m]).map(m=>`<img class="fs-sigf" src="${sigs[m]}" alt="${esc(MEMBERS[m]?artName(m,"feed"):"")} 的簽名">`).join("")}</div>`; }

/* ---------- 報名頁（粉絲）／我的簽售（藝人） ---------- */
const fsPhoto=ev=>{ try{ return (ev.type==="solo"&&ev.members.length===1&&fsFace(ev.members[0]))||gPhoto(ev.group)||fsFace(ev.members[0])||""; }catch(e){ return ""; } };
const fsDay=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fsCd=ts=>{ const s=Math.max(0,Math.floor((ts-Date.now())/1000)), d=Math.floor(s/86400), h=Math.floor(s/3600)%24, m=Math.floor(s/60)%60; return d?`${d} 天 ${h} 小時`:h?`${h} 小時 ${m} 分`:`${pad(m)}:${pad(s%60)}`; };
const fsHero=(ph,g,small,title,sub)=>`<section class="fsq-h" style="${ph?`background-image:url('${esc(ph)}')`:`background:${grad(g)}`}"><button class="fsq-bk" data-a="back" aria-label="返回">${I.back}</button><div><small>${small}</small><h1>${title}</h1><p>${sub}</p></div></section>`;
const fsSteps=k=>`<div class="fsq-st">${["報名","抽籤","報到","通話","簽名"].map((x,i)=>`<span class="${i===k?"on":i<k?"dn":""}">${x}</span>`).join("")}</div>`;
const fsBtn=(t,a,c="")=>`<button class="fsq-go ${c}" ${a}>${t}</button>`;
function fsFanSt(ev){ const mine=fsMySlots(ev), v=`data-v="${ev.id}"`, my=ev.type==="solo"?ev.members.reduce((n,m)=>n+(fsEntries(ev,m)[FS_ME]||0),0):(ev.entries||{})[FS_ME]||0, w=Object.values(ev.wait||{}).map(l=>(l||[]).findIndex(x=>x.fk===FS_ME)).find(i=>i>=0);
  const x=(mine[0]||{}).s||{}, to=ev.toSign&&mine.length?`<p>${x.toName?`To. ${esc(x.toName)}`:"還沒填 To 簽的名字"}<button class="fsq-ed" data-a="fsNote" ${v}>${x.toName?"改":"填寫"}</button></p>`:"", per=ev.type==="solo"?"每位成員抽":"抽", base={small:fsDay(ev.startTs),title:esc(ev.title),sub:`${fsTypeName(ev)}　${per} ${ev.quota} 位`};
  if(ev.status==="open"){ const cost=((fsShopAlb(ev.group)||{vers:[]}).vers[0]||{pts:FS_CH}).pts;
    return {...base,k:0,tag:my?"報名好了":"報名中",small:`報名還有 <em data-cd="${ev.closeTs}">${fsCd(ev.closeTs)}</em>`,sub:`${fsDay(ev.startTs)}　${per} ${ev.quota} 位`,
      body:ev.type==="solo"?`<h2>想跟誰聊</h2><p>每位成員都能免費報名一次。</p><div class="fsq-ms">${ev.members.map(m=>{ const n=fsEntries(ev,m)[FS_ME]||0; return `<div><i style="${fsFace(m)?`background-image:url('${esc(fsFace(m))}')`:`background:${grad(MEMBERS[m]?MEMBERS[m].g:0)}`}"></i><b>${esc(artName(m,"feed"))}${n?`<small>${n} 次機會</small>`:""}</b><button data-a="${n?"fsBuy":"fsJoin"}" ${v} data-m="${m}">${n?"買專輯加機會":"報名"}</button></div>`; }).join("")}</div>`
        :`<h2>${my?`${my} 次抽籤機會`:"免費報名一次"}</h2><p>${my?`${fsDay(ev.closeTs)} 抽籤，抽中會通知你。`:"抽中就能跟每位成員聊 60 秒。"}</p>${my?fsBtn(`買專輯加機會<small>${fmt(cost)} 積分</small>`,`data-a="fsBuy" ${v}`,"sf"):fsBtn("免費報名",`data-a="fsJoin" ${v}`)+`<button class="fsq-no" data-a="fsBuy" ${v}>買專輯加機會</button>`}`}; }
  if(!mine.length){ const live=ev.status!=="done"&&w>=0; return {...base,k:1,tag:live?"候補":my?"沒抽中":ev.status==="live"?"進行中":"已抽籤",body:live?`<h2>候補第 ${w+1} 位</h2><p>有人沒來就會遞補你，會發通知。</p>`:`<h2>${my?"這次沒抽中":"這場已經抽籤了"}</h2><p>下次開放報名會通知你。</p>`}; }
  if(ev.status==="drawn"){ const ar=Date.now()>=ev.startTs-FS_ARRIVE, h=(ev.here||{})[FS_ME]; fsCelOnce(ev);
    return {...base,k:2,tag:"抽中了",small:"你抽中了",title:ar?`還有 <em data-cd="${ev.startTs}">${fsCd(ev.startTs)}</em> 開始`:fsDay(ev.startTs),sub:ar?"有報到的人先排":"開場前 10 分鐘開始報到",body:`<h2>第 ${mine[0].i+1} 位</h2>${to}${ar?h?`<p class="ok">報到好了，開始會通知你。</p>`:fsBtn("我到了",`data-a="fsHere" ${v}`):""}`}; }
  if(ev.status==="live"&&fsPend(ev,FS_ME).length||fsMyCall(ev)){ const c=fsMyCall(ev), n=fsAhead(ev); return {...base,k:3,tag:"進行中",small:"簽售開始了",body:`<h2>${c?"輪到你了":n?`前面還有 ${n} 位`:"快輪到你了"}</h2>${to}${fsBtn(c?"進簽售室":"進等候室",`data-a="fsRoom" ${v}`)}`}; }
  const M=ev.type==="solo"?mine.length:ev.members.length, sg=mine.reduce((n,y)=>n+Object.keys(((ev.signed||{})[fsSignKey(ev,y.s)]||{}).sigs||{}).length,0), talked=fsPairs(ev).some(p=>p.fk===FS_ME&&fsAckT(ev,FS_ME,p.mid));
  return {...base,k:4,tag:sg?"簽好了":talked?"等簽名":"已結束",body:sg?`<h2>${sg} 位簽好了</h2><p>${sg<M&&talked?"其他人簽好會再補上去。":"收在 ME 的簽名專輯。"}</p>${fsBtn("看簽名專輯",'data-a="openSigned"')}`:talked?`<h2>等藝人簽名</h2><p>簽好會通知你。</p>`:`<h2>這場結束了</h2>`}; }
function viewFsList(){ const f=followed(), inE=e=>{ try{ return e.type==="solo"?Object.values(e.entries||{}).some(x=>x&&x[FS_ME]):!!(e.entries||{})[FS_ME]; }catch(_){ return false; } };
  const L=fsAll().filter(e=>(f.includes(e.group)||inE(e)||fsMySlots(e).length)&&groupOf(e.group)&&e.id!=="fsshow"&&(e.status!=="done"||(fsMySlots(e).length&&Date.now()-(e.endTs||e.startTs)<7*864e5))&&!(e.status==="drawn"&&Date.now()>e.startTs+6*36e5));
  const pri=e=>fsMyCall(e)?0:e.status==="live"&&fsMySlots(e).length?1:e.status==="drawn"&&fsMySlots(e).length?2:e.status==="open"?3:e.status==="done"?5:4, ev=L.find(e=>e.id===ui.fsFeat)||L.slice().sort((a,b)=>pri(a)-pri(b)||a.startTs-b.startTs)[0], rest=L.filter(e=>e!==ev), p=fsToProf();
  const demo=demoOn()||isAdminAcct()?`<button class="list-btn" data-a="fsDemoFan">看示範<span class="r">粉絲端</span></button>`:"";
  const tail=`${rest.length?`<div class="fl-h">其他簽售</div><section class="fl">${rest.map(e=>`<button class="list-btn" data-a="fsFeat" data-v="${e.id}">${esc(fsName(e))}　${esc(e.title)}<span class="r">${fsFanSt(e).tag}</span></button>`).join("")}</section>`:""}<div class="fl-h">設定</div><section class="fl"><button class="list-btn" data-a="fsNote" data-v="_prof">我的 To 簽資料<span class="r">${p.toName?`To. ${esc(p.toName)}`:"還沒填"}</span></button>${demo}</section>`;
  if(!ev) return coreHead("簽售")+`<main class="page fsq"><div class="fsq-b fsq-e"><h2>現在沒有簽售</h2><p>追蹤的團開放報名時會通知你。</p></div>${tail}</main>`;
  const s=fsFanSt(ev), g=groupOf(ev.group); return `<main class="page fsq im">${fsHero(fsPhoto(ev),g?g.g:0,`${esc(fsName(ev))}　${s.small}`,s.title,s.sub)}${fsSteps(s.k)}<section class="fsq-b fs-card">${s.body}</section>${tail}</main>`; }
function viewFsArtist(mid){ const all=fsAll().filter(e=>(e.members||[]).includes(mid)&&e.id!=="fsshow"&&groupOf(e.group)), up=all.filter(e=>e.status!=="done"&&!(e.status==="drawn"&&Date.now()>e.startTs+6*36e5)).sort((a,b)=>(b.status==="live")-(a.status==="live")||a.startTs-b.startTs), owe=all.filter(e=>e.status==="done"&&fsToSign(e,mid).length), ev=up[0];
  const m=MEMBERS[mid], g=v=>`#/artist?tab=foc&p=${v}`, demo=demoOn()||isAdminAcct()?`<button class="list-btn" data-a="fsDemoDesk">看示範<span class="r">藝人端</span></button>`:"";
  const rows=(t,L,f)=>L.length?`<div class="fl-h">${t}</div><section class="fl">${L.map(f).join("")}</section>`:"";
  let top; if(!ev) top=fsHero(fsFace(mid),m.g,"簽售","還沒有簽售","歌曲活動期由公司安排");
  else { const n=ev.type==="solo"?Object.keys(fsEntries(ev,mid)).length:Object.keys(ev.entries||{}).length, q=(ev.slots||[]).filter(s=>ev.type!=="solo"||s.mid===mid), ar=ev.status==="live"||ev.status==="drawn"&&Date.now()>=ev.startTs-FS_ARRIVE;
    top=fsHero(fsPhoto(ev),m.g,ev.status==="live"?"簽售開始了":ar?"快開始了":fsDay(ev.startTs),esc(ev.title),ev.status==="open"?`${n} 人報名　${fsDay(ev.closeTs)} 抽籤`:`${q.length} 位粉絲　每位 ${fsSec(ev)} 秒`)
      +`<section class="fsq-b">${ar?`<h2>${ev.status==="live"?"粉絲在等你":`<em data-cd="${ev.startTs}">${fsCd(ev.startTs)}</em> 後開始`}</h2><p>你進簽售台才會開始接通、倒數。</p>${fsBtn("進簽售台",`data-a="fsDesk" data-v="${ev.id}"`)}`:ev.status==="drawn"?`<h2>開場前 10 分鐘可以先進去</h2><p>名字等通話結束再慢慢簽，有 48 小時。</p>`:`<h2>報名中</h2><p>抽籤後看得到名單。</p>`}</section>`
      +(ev.status!=="open"?rows("名單",q,(s,i)=>`<div class="list-btn fsq-nb">${i+1}　${esc(s.name)}<span class="r">${ev.toSign&&s.toName?`To. ${esc(s.toName)}`:s.special?"特別粉絲":""}</span></div>`):""); }
  return `<main class="page foc fsq im">${top}${rows("等你簽名",owe,e=>`<button class="list-btn" data-a="uniGo" data-v="${g("fssign")}&id=${e.id}">${esc(e.title)}<span class="r">還有 ${fsToSign(e,mid).length} 張</span></button>`)}${rows("接下來",up.slice(1),e=>`<div class="list-btn fsq-nb">${esc(e.title)}<span class="r">${fsDay(e.startTs)}</span></div>`)}<div class="fl-h">設定</div><section class="fl"><button class="list-btn" data-a="fsPhotos">簽售照片<span class="r">${PCI["fsp|"+mid]?"已放":"還沒放"}</span></button>${demo}</section></main>`; }

/* ---------- 通話（藝人、粉絲同一套） ---------- */
const fsPen='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>';
function fsCallView(ev,{desk,c,s}){ const mid=c.mid, fanName=s.name||"", swap=ui.fsSwap===ev.id, artBig=desk?swap:!swap, fanS=desk?s:{fk:FS_ME}, big=artBig?fsArtImg(mid,"big"):fsFanImg(fanS,"big"), small=artBig?fsFanImg(fanS,"pip"):fsArtImg(mid,"pip"), L=fsSubMsgs(ev,c.fk,mid), last=L[L.length-1];
  return `<div class="fs-room ${desk?"desk":""} fsx fsy dk-keep-fsx" data-fs="${ev.id}" data-fk="${esc(c.fk)}" data-mid="${mid}" data-st="${fsRoomSig(ev,desk)}" data-sub="${last?last.ts+":"+(last.zh?1:0):""}">
    ${big}<i class="fsx-sh"></i>
    <header class="fsy-top"><div><b>${desk?esc(fanName):esc(artName(mid,"feed"))}</b><small>${desk&&s.special?"特別粉絲":"通話中"}</small></div><em id="fsTimer">${fsLeftOf(ev,c)}</em></header>
    <button class="fsx-pipw fsy-pip" data-a="fsSwap" data-v="${ev.id}" aria-label="切換大小畫面">${small}</button>
    <div class="fsx-cut" id="fsCutC">${desk?fsCutHtml(ev,c.fk,mid,fanName):""}</div><div class="fsx-rqw" id="fsRqC">${desk?fsRqHtml(ev,c.fk,mid,fanName):""}</div>
    <div class="fsy-last" id="fsLastC">最後一句了</div>
    <div class="fsx-sub" id="fsSub">${last?`<div class="fsx-ln">${fsSubHtml(ev,last,fanName)}</div>`:""}</div>
    <form class="fsx-in" id="fsForm"><label class="fsx-inb"><textarea rows="1" id="fsIn" autocomplete="off" placeholder="說點什麼" aria-label="輸入訊息"></textarea></label><button type="submit" id="fsSend" class="fsx-send" aria-label="送出">${TI.send}</button></form>
    <nav class="fsy-ctl"><button data-a="${desk?"fsMv":"fsRq"}" data-v="${ev.id}">${desk?"做動作":"請求動作"}</button>${ev.id==="fsshow"?`<button data-a="fsDemoSkip" data-v="${ev.id}">跳過</button>`:""}<button class="r" data-a="fsLeave">離開</button></nav></div>`; }
function fsWaitView(ev,{desk,photo,small="",big="",text="",btns=""}){ return `<div class="fs-room ${desk?"desk":""} fsx fsx-w fsy dk-keep-fsx" data-fs="${ev.id}" data-st="${fsRoomSig(ev,desk)}">${fsImg(photo,"","big blur2","")}<i class="fsx-sh"></i>
    <button class="fsx-back fsy-bk" data-a="fsLeave" aria-label="返回">${I.back}</button><div class="fsy-w"><small>${small}</small><h1>${big}</h1><p>${text}</p></div>${btns?`<div class="fsy-wb">${btns}</div>`:""}</div>`; }
function fsRoomSig(ev,desk){ const me=desk?(session()||{}).member:null, c=desk?fsCallOf(ev,me):fsMyCall(ev), sg=desk?fsToSign(ev,me).length:Object.values(ev.signed||{}).reduce((n,x)=>n+Object.keys((x||{}).sigs||{}).length,0); return [ev.status,c?c.mid+c.fk+(c.go?1:0):"-",sg,desk?0:fsPend(ev,FS_ME).length].join("~").replace(/"/g,""); }
function viewFsDesk(id){ const ev=fsGet(id), me=(session()||{}).member; if(!ev||!(ev.members||[]).includes(me)) return null; const photo=fsArtPh(me), c=fsCallOf(ev,me), n=fsToSign(ev,me).length, W=o=>fsWaitView(ev,{desk:true,photo,...o});
  if(c&&c.go) return fsCallView(ev,{desk:true,c,s:fsSlotOf(ev,c.fk,me)||{}});
  if(ev.status==="open") return null;
  if(ev.status==="drawn") return W({small:esc(ev.title),big:`<em data-cd="${ev.startTs}">${fsCd(ev.startTs)}</em>`,text:"時間到會自動開始"});
  if(c) return W({small:"正在接通",big:esc((fsSlotOf(ev,c.fk,me)||{}).name||""),text:"接起來才開始倒數"});
  const left=ev.status==="live"&&fsPairs(ev).some(p=>p.mid===me&&!fsAckT(ev,p.fk,me));
  if(left) return W({small:esc(ev.title),big:"等下一位粉絲",text:"進來了會自動接通"});
  return W({small:"辛苦了",big:"都聊完了",text:n?"名字可以慢慢簽，有 48 小時。":"",btns:n?`<button class="m" data-a="uniGo" data-v="#/artist?tab=foc&p=fssign&id=${ev.id}">去簽名（${n} 張）</button>`:""}); }
function viewFsFanRoom(id){ const ev=fsGet(id); if(!ev||!fsMySlots(ev).length) return coreHead("簽售")+`<main class="page fsq"><div class="fsq-b fsq-e"><h2>${ev?"你不在這場的名單裡":"這場簽售已經不在了"}</h2></div></main>`;
  const c=fsMyCall(ev), photo=fsPhoto(ev), W=o=>fsWaitView(ev,{desk:false,photo,...o}), out=`<button data-a="fsOut">先去逛逛</button>`, talked=(ev.members||[]).filter(m=>fsAckT(ev,FS_ME,m)).length;
  if(c&&c.go) return fsCallView(ev,{desk:false,c,s:c.s});
  if(ev.status==="open"||ev.status==="drawn") return W({small:esc(ev.title),big:`<em data-cd="${ev.startTs}">${fsCd(ev.startTs)}</em>`,text:"時間到會自動開始"});
  if(ev.status==="live"&&c) return W({small:"正在接通",big:esc(artName(c.mid,"feed"))});
  if(ev.status==="live"&&fsPend(ev,FS_ME).length){ const n=fsAhead(ev), on=ev.demo||(ev.members||[]).some(m=>fsIn(ev.mseen,m));
    return W({small:talked?"下一位成員":n?"前面還有":esc(ev.title),big:talked?fsPend(ev,FS_ME).some(p=>ev.demo||fsIn(ev.mseen,p.mid))?"快接通了":"等藝人進來":n?`<span id="fsN">${n}</span> 位`:on?"快輪到你了":"等藝人進來",text:n&&!ev.demo?`大約 ${fsEta(ev,n)} 分鐘，到了會通知你。`:"",btns:ev.demo?`<button data-a="fsDemoSkip" data-v="${ev.id}">跳過</button>`:out}); }
  fsSignSync(); const mine=fsMySlots(ev), sg=mine.map(x=>ev.signed[fsSignKey(ev,x.s)]).filter(x=>x&&Object.keys(x.sigs||{}).length);
  if(sg.length){ const w=Object.keys(sg[0].sigs); return `<main class="page fsq fsq-got" data-got="1">${sg.map(x=>fsAlbum(ev,x,{fan:true,big:true})).join("")}<h1>${w.length===1?`${esc(artName(w[0],"feed"))} 幫你簽好了`:`${w.length} 位成員簽好了`}</h1><p>${ev.demo?"真的簽售會在通話結束後 48 小時內簽好。":"收在 ME 的簽名專輯。"}</p>${fsBtn("看簽名專輯",'data-a="openSigned"')}<button class="fsq-no" data-a="fsShare" data-v="${ev.id}">分享到 SNS</button><button class="fsq-no" data-a="fsLeave">關閉</button></main>`; }
  return W({small:"通話結束",big:talked?"等藝人簽名":"這場結束了",text:talked?"簽好會通知你。":"",btns:`<button data-a="fsLeave">回簽售</button>`}); }

/* ---------- 藝人：簽名 ---------- */
function viewFsSign(id){ const ev=fsGet(id), me=(session()||{}).member, bk=`<header class="fsq-n"><button data-a="uniGo" data-v="#/artist?tab=foc&p=sign" aria-label="返回">${I.back}</button><b>簽名</b></header>`; if(!ev||!me) return bk+`<main class="page fsq"></main>`;
  const todo=fsToSign(ev,me), key=p=>fsSignKey(ev,p), done=fsPairs(ev).filter(p=>p.mid===me&&(((ev.signed||{})[key(p)]||{}).sigs||{})[me]), by=fsSignBy(ev);
  const row=(p,d)=>{ const s=fsSlotOf(ev,p.fk,me)||{}, ph=fsFanPh(p.fk); return `<button class="fsq-r" data-a="fsSignAt" data-v="${ev.id}" data-fk="${esc(p.fk)}"><i${ph?` style="background-image:url('${esc(ph)}')"`:""}>${ph?"":mascot(p.fk)}</i><span><b>${esc(s.name||"")}</b><small>${ev.toSign?`To. ${esc(fsToOf(s))}`:"盲簽"}${(s.greet||[]).length?`　${s.greet.map(g=>esc(g.split(" ")[0])).join("、")}`:""}</small></span><u class="${d?"":"p"}">${d?"重簽":"簽名"}</u></button>`; };
  return bk+`<main class="page fsq fsq-sl"><h1>${todo.length?`還有 ${todo.length} 張`:done.length?"都簽好了":"還沒有要簽的"}</h1><p>${todo.length?by?Date.now()>by?`超過 48 小時了，每多一天扣 ${fmt(FS_FINE_LATE)} 積分。`:`${fsDay(by)} 前簽完，超過會扣積分`:"通話結束後再簽也可以":done.length?"粉絲都收到了。":""}</p>${todo.map(p=>row(p,0)).join("")}${done.map(p=>row(p,1)).join("")}</main>`; }
function openSignPad(id,fk){ const ev=fsGet(id), me=(session()||{}).member, s=ev&&fsSlotOf(ev,fk,me); if(!s) return; const sg=(ev.signed||{})[fsSignKey(ev,s)]||{}, others={sigs:{...(sg.sigs||{})},full:sg.full||{}}; delete others.sigs[me];
  const chat=fsSubMsgs(ev,fk,me).slice(-4), msg=(sg.msgs||{})[me]||(s.greet||[]).map(g=>g.split(" ").slice(1).join(" ")||g).join(" ");
  setLayer(`<div class="tiei fsq-pad" role="dialog" aria-label="簽名"><header class="fsq-n"><button data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>${ev.toSign?`To. ${esc(fsToOf(s))}`:esc(s.name)}</b></header><div class="tiei-body">
    <div class="fsq-al">${fsAlbum(ev,others,{big:true,to:fsToOf(s)})}<div class="fs-pad-c"><canvas id="fsCanvas" width="600" height="600"></canvas></div></div>
    <div class="fsq-pens">${["#FFFFFF","#111827","#EC4899","#6F2FE6","#F59E0B"].map((p,i)=>`<button class="${i===0?"on":""}" style="background:${p}" data-a="fsPen" data-v="${p}" aria-label="筆的顏色"></button>`).join("")}</div>
    ${ev.toSign?`<label class="fsq-ms1"><small>寫一句話</small><input id="fsPadMsg" maxlength="20" placeholder="可以不寫" value="${esc(msg)}"></label>`:""}
    ${chat.length?`<div class="fsq-tk"><small>你們聊過</small>${chat.map(x=>`<p class="${x.from==="fan"?"":"me"}">${esc(x.text)}</p>`).join("")}</div>`:""}
    ${fsBtn("簽好了",`data-a="fsPadDone" data-v="${id}" data-fk="${esc(fk)}"`)}</div></div>`,"signpad");
  const cv=document.getElementById("fsCanvas"), x=cv.getContext("2d"); ui.fsPen="#FFFFFF"; ui.fsInk=false; x.lineCap="round"; x.lineJoin="round"; let last=null; cv.style.touchAction="none";
  const pt=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]; }, up=()=>{ last=null; };
  cv.addEventListener("pointerdown",e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); last=pt(e); }); cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("pointermove",e=>{ if(!last) return; const p=pt(e); x.strokeStyle=ui.fsPen; x.lineWidth=Math.max(5,Math.min(12,12-Math.hypot(p[0]-last[0],p[1]-last[1])/8)); x.beginPath(); x.moveTo(last[0],last[1]); x.lineTo(p[0],p[1]); x.stroke(); last=p; ui.fsInk=true; });
  ui.kp=null; KP.mount(cv.parentElement,cv).then(api=>{ if(api&&cv.isConnected) ui.kp=api; }); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="fsHere"],[data-a="fsOut"],[data-a="fsSignAt"],[data-a="fsBarGo"]'); if(!t) return; const a=t.dataset.a, ev=fsGet(t.dataset.v);
  if(a==="fsHere"&&ev){ (ev.here=ev.here||{})[FS_ME]=Date.now(); fsSave(ev); const y=scrollY; render(); scrollTo(0,y); toast("報到好了"); }
  else if(a==="fsOut") { navTo("#/fan/home"); window.scrollTo(0,0); }
  else if(a==="fsSignAt"&&ev) openSignPad(ev.id,t.dataset.fk);
  else if(a==="fsBarGo"){ layer.innerHTML=""; navTo(t.dataset.r==="a"?"#/artist?tab=foc&p=fansign&id="+t.dataset.v:"#/fan/core?p=fansign&id="+t.dataset.v); window.scrollTo(0,0); } });
/* 動作選單（藝人做動作／粉絲請求） */
function fsMvSheet(id,req){ const me=(session()||{}).member;
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet fsx-mvs dk-keep-pop" role="dialog" aria-label="動作"><div class="cs-h"><h3>${req?"想看什麼動作？":"做個動作"}</h3><div class="spacer"></div><button class="icon-btn sm" data-a="closeSheet" aria-label="關閉">${XI}</button></div>
    ${req?"":`<p class="fsx-mvt">📷 是你上傳過的動作照；其他用濾鏡</p>`}<div class="fsx-mvg">${FS_MV.map(([k,e,n])=>`<button data-a="fsMvPick" data-v="${id}" data-m="${k}" data-r="${req?1:0}"><i>${e}</i><small>${n}${!req&&PCI["fsm|"+me+"|"+k]?" 📷":""}</small></button>`).join("")}</div></div></div>`,"fsmv"); }
function fsMvSend(id,mv,req){ const ev=fsGet(id); if(!ev||ev.status!=="live") return; const m=fsMvOf(mv); layer.innerHTML="";
  if(req){ const c=fsMyCall(ev); if(!c) return; fsSay(id,FS_ME,"fan",`${m[1]} 想看：${m[2]}`,c.mid,{kind:"rq",mv}); toast(`已經跟 ${artName(c.mid,"feed")} 說了`); return; }
  const me=(session()||{}).member, i=fsPairIdx(ev,me); if(i<0) return; fsSay(id,ev.slots[i].fk,"artist",`${m[1]} ${m[2]}`,me,{kind:"mv",mv}); }
/* 切小屏：粉絲看不出來；有機率被發現 → 新聞 */
function fsSwap(id){ const ev=fsGet(id); if(!ev) return; const on=ui.fsSwap!==id; ui.fsSwap=on?id:null; render();
  if(!on||ev.demo||ev.id==="fsshow") return; const desk=(session()||{}).role==="artist";
  if(desk){ const me=(session()||{}).member, i=fsPairIdx(ev,me); if(i<0) return; const cut=ev.cut||(ev.cut={}); if(cut[me]) return;
    if(Math.random()<.2){ cut[me]=Date.now(); fsSave(ev); try{ fsCutNews(ev,me); }catch(e){} } return; }
  /* 粉絲也能切小屏（花錢的是粉絲）；有機率被這位成員發現 */
  const c=fsMyCall(ev); if(!c) return; const k=FS_ME+"|"+c.mid, fc=ev.fcut||(ev.fcut={}); if(fc[k]) return; if(Math.random()<.2){ fc[k]=Date.now(); fsSave(ev); } }
/* 藝人端：發現粉絲把自己切成小窗（10 秒） */
function fsCutHtml(ev,fk,mid,fanName){ const t=((ev.fcut||{})[fk+"|"+mid])||0; if(!t||Date.now()-t>10e3) return ""; return `<span class="fsx-cutc">👀 ${esc(fanName)} 好像把你切成小窗了…</span>`; }

function fsCutNews(ev,mid){ const nm=artName(mid,"feed"), gn=fsName(ev), d=new Date();
  const title=`${gn} ${nm} 視訊簽售疑似「切小屏」　粉絲錄影曝光引熱議`;
  const body=[`${gn} 成員 ${nm} 日前在「${ev.title}」視訊簽售中，被一名參加的粉絲指出疑似有「切小屏」的情形。所謂切小屏，是指偶像在視訊簽售時把粉絲的畫面縮到角落的小視窗，讓自己的畫面佔滿螢幕；在粉絲圈中，這被普遍視為不夠專心、不尊重粉絲的行為。`,
    `事件起因於一段在社群上流傳的螢幕錄影。影片中，通話進行到一半時，畫面的大小似乎出現了變化，發文的粉絲表示：「我準備了很久、買了好多張專輯才抽中，結果聊到一半就覺得對方好像在看自己。」貼文在短時間內累積大量轉發，相關話題也一度登上社群熱搜。`,
    `對此，網友的看法相當分歧。有人認為「花了那麼多錢只換到一分多鐘，至少要好好看著粉絲」，也有人替 ${nm} 緩頰，指出把自己切成大畫面可能只是想確認自己的樣子，「靠臉吃飯的偶像在意自己的形象很正常」；另外也有粉絲提醒，影片可能被剪輯過，不應該只憑片段下定論。`,
    `事實上，「切小屏」爭議近年在 K-POP 圈並不少見，每當有偶像被指出有類似行為，總會引發一波討論。不少粉絲因此呼籲經紀公司在簽售前對藝人做好說明，甚至有人建議把「不切小屏」列為視訊簽售的基本禮儀。`,
    `截至 ${d.getMonth()+1} 月 ${d.getDate()} 日為止，${gn} 所屬經紀公司尚未對此事做出正式回應。這次的視訊簽售仍在進行中，粉絲們也在關注後續的通話中，是否會出現不一樣的狀況。`].join("\n\n");
  const n={id:"nwcut_"+ev.id+"_"+mid,title,body,img:fsArtPh(mid)||"",gids:[ev.group],ts:Date.now()}; if(getNewsM().some(x=>x&&(x.id===n.id||x.title===title))) return; S.set(K.news,[n,...getNewsM()].slice(0,200));
  try{ feedPush({kind:"news",group:ev.group,text:title.slice(0,80),newsId:n.id,direct:true},"all"); }catch(e){} }
/* 藝人：簽售照、動作照 */
function fsPhotoSheet(){ const me=(session()||{}).member; if(!me) return;
  setLayer(`<div class="tiei ash fsph"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>簽售照片</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="ash-tip">簽售照：通話時你的畫面。沒放的話用 TIE 大頭貼，再沒有就用公式照</p><div class="ash-up fsph-one">${upCell("fsp|"+me,"簽售照","3/4")}</div>
    <p class="ash-tip">動作照：粉絲請求動作時換成這張；沒放的動作會用濾鏡</p><div class="ash-up fsph-g">${FS_MV.map(([k,e,n])=>upCell("fsm|"+me+"|"+k,e+" "+n,"3/4")).join("")}</div></div></div>`); }
/* 簽售的專輯＝SHOP 這期的專輯（最新一張） */
const fsShopAlb=gid=>{ try{ const L=getAlbums().filter(a=>a.gid===gid&&(a.vers||[]).length&&(String(a.id).startsWith("demo_")||(a.vers[0].inc||[]).some(it=>(it.pool||[]).length)));   /* 12/7 沒放小卡的專輯不算（單曲出道沒有專輯） */ return L.sort((a,b)=>(b.rel||b.ts||0)-(a.rel||a.ts||0))[0]||null; }catch(e){ return null; } };
/* 在 SHOP 買這團的專輯：每張＝這團報名中的簽售抽籤機會 +1（個人簽售：加在你報名的成員；從簽售頁買的就加在那位） */
/* 為了這場花的積分：記在 paid（全體＝粉絲，個人＝粉絲|成員），藝人沒來時照這個退 */
const fsPaidAdd=(ev,mid,n)=>{ const k=ev.type==="solo"?FS_ME+"|"+mid:FS_ME; (ev.paid=ev.paid||{})[k]=(ev.paid[k]||0)+n; };
function fsAlbEntry(gid,qty,mid,cost=0){ let got=0; fsAll().filter(e=>e.group===gid&&e.status==="open"&&e.id!=="fsshow"&&!e.demo).forEach(ev=>{
    if(ev.type==="solo"){ const ms=mid&&ev.members.includes(mid)?[mid]:ev.members.length===1?ev.members:[]; ms.forEach(m=>{ const ent=ev.entries[m]||(ev.entries[m]={}); ent[FS_ME]=(ent[FS_ME]||0)+qty; got+=qty; if(cost) fsPaidAdd(ev,m,Math.round(cost/ms.length)); }); }
    else { ev.entries[FS_ME]=(ev.entries[FS_ME]||0)+qty; got+=qty; if(cost) fsPaidAdd(ev,null,cost); } fsSave(ev); });
  if(got) setTimeout(()=>toast(`🎟️ 簽售抽籤機會 +${got}`),400); }
/* 底下那條：等候時去逛別的頁面也看得到前面還有幾位；藝人沒進簽售台也會提醒 */
function fsBar(){ let el=document.getElementById("fsBar"); const s=session(), r=route(); let h="", id="", side="f", hot=0;
  if(s&&(s.role==="fan"||s.role==="artist")&&!document.querySelector(".fs-room,.fv2,.concert,.crp,.wwg,.kms")&&r.p!=="fansign"){ const L=fsAll().filter(e=>e.status==="live"&&e.id!=="fsshow"&&!e.demo);
    if(s.role==="artist"){ const e=L.find(e=>(e.members||[]).includes(s.member)&&fsPairs(e).some(p=>p.mid===s.member&&!fsAckT(e,p.fk,p.mid))); if(e){ id=e.id; side="a"; hot=1; h=["簽售開始了","粉絲在等你","進簽售台",fsFace(s.member)]; } }
    else { const e=L.find(e=>fsMySlots(e).length&&(fsMyCall(e)||fsPend(e,FS_ME).length)); if(e){ const c=fsMyCall(e), n=fsAhead(e); id=e.id; hot=c?1:0; h=c?["輪到你了",`${artName(c.mid,"feed")} 在等你`,"接通",fsFace(c.mid)]:[n?`前面還有 ${n} 位`:"快輪到你了",n?`大約 ${fsEta(e,n)} 分鐘，到了會通知你`:"回簽售室準備一下","回去",fsPhoto(e)]; } } }
  if(!h){ if(el) el.remove(); return; } const sig=JSON.stringify([h,id,hot]); if(el&&el.dataset.s===sig) return; if(!el){ el=document.createElement("button"); el.id="fsBar"; el.dataset.a="fsBarGo"; document.body.appendChild(el); }
  el.dataset.s=sig; el.dataset.v=id; el.dataset.r=side; el.className=hot?"hot":""; el.innerHTML=`<i${h[3]?` style="background-image:url('${esc(h[3])}')"`:""}></i><span><b>${esc(h[0])}</b><small>${esc(h[1])}</small></span><u>${h[2]}</u>`; }
/* 每半秒：開場、接通、倒數、換人；人在簽售室時每 6 秒報一次「我在」，雲端 1.6 秒對一次 */
let fsBeatT=0, fsBusy=0;
setInterval(()=>{ if(!session()) return; const ch=fsTick(), room=document.querySelector(".fs-room[data-fs]"); document.querySelectorAll("[data-cd]").forEach(e=>{ const x=fsCd(+e.dataset.cd); if(e.textContent!==x) e.textContent=x; }); try{ fsBar(); }catch(e){}
  if(!room){ const r=route(); if(ch&&/^(fsl|sign|fansign)$/.test(r.p||"")&&!layer.innerHTML){ const y=window.scrollY; render(); window.scrollTo(0,y); } return; }
  const ev=fsGet(room.dataset.fs); if(!ev) return; const desk=room.classList.contains("desk"), me=(session()||{}).member, t=Date.now();
  if(t-fsBeatT>6000&&!ev.demo&&(ev.status==="live"||ev.status==="drawn")){ fsBeatT=t; if(desk) (ev.mseen=ev.mseen||{})[me]=t; else { (ev.seen=ev.seen||{})[FS_ME]=t; if(t>ev.startTs-FS_ARRIVE&&!(ev.here||{})[FS_ME]) (ev.here=ev.here||{})[FS_ME]=t; } fsSave(ev); }
  if(ev.status==="live"&&!ev.demo){ if(desk) fsDeskTick(ev,me); else { const c=fsMyCall(ev); if(c&&!c.go){ (ev.ack=ev.ack||{})[FS_ME+"|"+c.mid]=t; fsSave(ev); } } }
  if(!ev.demo&&HB_ON&&HB.tok&&!fsBusy&&t-(ui.fsPollT||0)>1600){ fsBusy=1; ui.fsPollT=t; Promise.resolve(hbPoll()).catch(()=>{}).then(()=>{ fsBusy=0; }); }
  if(room.dataset.st!==fsRoomSig(ev,desk)){ if(!layer.innerHTML||layer.querySelector(".fsx-mvs")){ const i=document.getElementById("fsIn"), v=i&&i.value, k=room.dataset.fk; layer.innerHTML=""; render(); const j=document.getElementById("fsIn"), r2=document.querySelector(".fs-room"); if(j&&v&&r2&&r2.dataset.fk===k) j.value=v; } return; }
  const c=desk?fsCallOf(ev,me):fsMyCall(ev), tm=document.getElementById("fsTimer"); if(tm&&c&&c.go){ const n=fsLeftOf(ev,c); if(tm.textContent!==String(n)) tm.textContent=n; room.classList.toggle("end",n<=10); }
  const an=document.getElementById("fsN"); if(an){ const n=fsAhead(ev); if(String(n)!==an.textContent){ if(n) an.textContent=n; else render(); } }
},500);
/* 即時更新：字幕（往上翻）、動作、請求 */
setInterval(()=>{ const room=document.querySelector(".fsx[data-fk]"); if(!room) return; const ev=fsGet(room.dataset.fs); if(!ev) return;
  const fk=room.dataset.fk, mid=room.dataset.mid, desk=room.classList.contains("desk"), nm=(fsSlotOf(ev,fk,mid)||{}).name||"";
  const L=fsSubMsgs(ev,fk,mid), last=L[L.length-1], sig=last?last.ts+":"+(last.zh?1:0):"", sub=document.getElementById("fsSub");
  if(sub&&sig!==room.dataset.sub){ const same=last&&room.dataset.sub.split(":")[0]===String(last.ts); room.dataset.sub=sig;
    if(same){ const ln=sub.querySelector(".fsx-ln:not(.out)"); if(ln) ln.innerHTML=fsSubHtml(ev,last,nm); }
    else { const olds=[...sub.querySelectorAll(".fsx-ln")]; olds.forEach(x=>{ x.classList.add("out"); setTimeout(()=>x.remove(),420); });
      const go=()=>{ const d=document.createElement("div"); d.className="fsx-ln in"; d.innerHTML=fsSubHtml(ev,last,nm); sub.appendChild(d); requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove("in"))); }; olds.length?setTimeout(go,360):go(); } }
  const up=(id,h)=>{ const e=document.getElementById(id); if(e&&e.dataset.h!==h){ e.dataset.h=h; e.innerHTML=h; } };
  up("fsFx",fsFxHtml(ev,fk,mid)); if(desk){ up("fsCutC",fsCutHtml(ev,fk,mid,nm)); up("fsRqC",fsRqHtml(ev,fk,mid,nm)); }
},350);

/* 送出鈕跟 TIE 一樣：沒字是淡的、有字變亮 */
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="fsIn"){ const b=document.getElementById("fsSend"); if(b) b.classList.toggle("on",!!e.target.value.trim()); } });
document.addEventListener("submit",()=>{ setTimeout(()=>{ const b=document.getElementById("fsSend"), i=document.getElementById("fsIn"); if(b&&i) b.classList.toggle("on",!!i.value.trim()); },0); },true);
/* 個人簽售報名中：買專輯時先選這張要算給哪位成員（一張只算一位） */
function fsSoloMs(gid){ const set=[]; fsAll().filter(e=>e.group===gid&&e.type==="solo"&&e.status==="open"&&e.id!=="fsshow"&&!e.demo).forEach(e=>e.members.forEach(m=>{ if(!set.includes(m)) set.push(m); })); return set; }
function fsPickMidSheet(pid,ms){ const qty=ui.pQty||1;
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet" role="dialog" aria-label="選成員"><div class="cs-h"><h3>要應募誰的簽售？</h3><div class="spacer"></div><button class="icon-btn sm" data-a="closeSheet" aria-label="關閉">${XI}</button></div>
    <p class="fsx-pk-t">現在有個人簽售在報名。這次買的 ${qty} 張專輯，${qty>1?"每張":""}都算給你選的成員，抽籤機會 +${qty}</p>
    <div class="fsx-pk">${ms.map(m=>`<button data-a="fsPickMid" data-v="${m}" data-p="${esc(pid)}">${fsMav(m)}<b>${esc(artName(m,"feed"))}</b></button>`).join("")}</div>
    <button class="btn btn-soft btn-block" data-a="fsPickMid" data-v="" data-p="${esc(pid)}">這次不應募，直接買</button></div></div>`,"fspick"); }

/* 分享到 SNS：直接分享拿到的那張簽名專輯 */
async function fsShareAlbum(evId){ try{
  const rec=S.get(K.signedAlbums,[]).filter(x=>x.ev===evId).slice(-1)[0]; const ev0=fsGet(evId);
  if(!rec){ return false; } const ev={group:rec.group,title:rec.title,type:rec.type,members:rec.members||[],toSign:rec.toSign,cvk:rec.cvk}, c=fsColor(ev), g=groupOf(rec.group);
  const W=1080,H=1350,cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d");
  let bg=x.createLinearGradient(0,0,W,H); bg.addColorStop(0,"#1a1422"); bg.addColorStop(1,"#0e0b13"); x.fillStyle=bg; x.fillRect(0,0,W,H);
  const glow=x.createRadialGradient(W/2,560,60,W/2,560,620); glow.addColorStop(0,c[0]+"88"); glow.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=glow; x.fillRect(0,0,W,H);
  const A=760,ax=(W-A)/2,ay=170, rr=(X,Y,w,h,r)=>{ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); };
  x.save(); x.shadowColor="rgba(0,0,0,.55)"; x.shadowBlur=60; x.shadowOffsetY=30; rr(ax,ay,A,A,40); const ag=x.createLinearGradient(ax,ay,ax+A,ay+A); ag.addColorStop(0,c[0]); ag.addColorStop(1,c[1]); x.fillStyle=ag; x.fill(); x.restore();
  { const u=fsCover(ev); if(u){ const im=new Image(); im.crossOrigin="anonymous"; im.src=u; const ok=await new Promise(r=>{ im.onload=()=>r(1); im.onerror=()=>r(0); setTimeout(()=>r(0),4000); }); if(ok){ x.save(); rr(ax,ay,A,A,10); x.clip(); const k=Math.max(A/im.width,A/im.height); x.drawImage(im,ax+(A-im.width*k)/2,ay+(A-im.height*k)*.25,im.width*k,im.height*k); x.restore(); } } }
  x.fillStyle="rgba(255,255,255,.95)"; x.font="800 40px system-ui,-apple-system,sans-serif"; x.textBaseline="top"; x.fillText(String(g?g.name:"").toUpperCase(),ax+44,ay+40);
  x.font="500 26px system-ui,-apple-system,sans-serif"; x.fillStyle="rgba(255,255,255,.8)"; x.fillText(rec.title||"",ax+44,ay+92);
  const order=(ev.members.length?ev.members:Object.keys(rec.sigs||{})), mids=Object.keys(rec.sigs||{}), cells=fsSigCells(Math.max(1,ev.type==="solo"?1:order.length||mids.length));
  for(const mid of mids){ if((rec.full||{})[mid]){ const im=new Image(); im.src=rec.sigs[mid]; await new Promise(r=>{ im.onload=r; im.onerror=r; setTimeout(r,1500); }); try{ x.drawImage(im,ax,ay,A,A); }catch(e){} continue; } const i=ev.type==="solo"?0:Math.max(0,order.indexOf(mid)), p=cells[Math.min(i,cells.length-1)], im=new Image(); im.src=rec.sigs[mid]; await new Promise(r=>{ im.onload=r; im.onerror=r; setTimeout(r,1500); });
    const w=p.w*A, cx=ax+p.x*A, cy=ay+p.y*A, rot=((strHash(mid)%13)-6)*Math.PI/180; x.save(); x.translate(cx,cy); x.rotate(rot);
    if(ev.toSign&&rec.to){ x.font="italic 600 "+Math.round(w*.11)+"px Georgia,serif"; x.fillStyle="rgba(20,14,30,.85)"; x.textAlign="center"; x.fillText("To. "+rec.to,0,-w*.5); }
    try{ x.drawImage(im,-w/2,-w/2+w*.08,w,w*(im.height/im.width||1)*.84); }catch(e){}
    const msg=(rec.msgs||{})[mid]; if(ev.toSign&&msg){ x.font="600 "+Math.round(w*.09)+"px system-ui,sans-serif"; x.fillStyle="rgba(20,14,30,.85)"; x.textAlign="center"; x.fillText(String(msg).split(NICK_TK).join(rec.to||""),0,w*.42); }
    x.restore(); }
  x.textAlign="center"; x.fillStyle="#fff"; x.font="800 54px system-ui,-apple-system,sans-serif"; x.fillText("簽名專輯到了",W/2,ay+A+80);
  x.font="500 30px system-ui,-apple-system,sans-serif"; x.fillStyle="rgba(255,255,255,.7)"; x.fillText(`${g?g.name:""}〈${rec.title||""}〉${ev0?fsTypeName(ev0):""}`,W/2,ay+A+160);
  x.font="700 24px system-ui,sans-serif"; x.fillStyle="rgba(255,255,255,.4)"; x.fillText("HAECHU",W/2,H-70);
  const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.92)), id="sn"+Date.now()+"f"; await MDB.put(id,blob);
  ui.snDraft={media:[{mid:id,w:W,h:H}],cap:`${g?g.name:""}〈${rec.title||""}〉${ev0?fsTypeName(ev0):""}\n簽名專輯到了${rec.to?`\nTo. ${rec.to}`:""}`,mode:"post"}; try{ layer.innerHTML=""; }catch(e){} navTo("#/fan/sns?p=new"); return true;
}catch(e){ return false; } }
