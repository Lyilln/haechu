/* HAECHU｜出道／回歸預告、訪客試玩、SKpedia */
/* =========================================================
   出道預告／回歸預告（她 10/27 定）
   ・申請出道時選出道日：最快「申請那天起 7 天後」，再晚都可以
   ・管理員核准時：離出道日不到 7 天 → 自動順延到核准後第 7 天；發預告通知給所有人
   ・預告期間 CORE／FOC 有「即將出道」卡片倒數；可以延期（只能往後），會發延期通知
   ・出道日一到（管理員的手機）自動變成藝人
   ・回歸：管理員排新歌時選回歸日（最快 7 天後；剛出道一週內的新人可以當天），到日子自動開始打歌
   ========================================================= */
const PRE_MIN=7*864e5;
const dayStart=ts=>{ const d=new Date(ts); d.setHours(0,0,0,0); return d.getTime(); };
const ymdIn=ts=>{ const d=new Date(ts); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const ymdTs=s=>{ const [y,m,d]=String(s||"").split("-").map(Number); return y?new Date(y,m-1,d).getTime():0; };
const dLeft=ts=>Math.max(0,Math.round((dayStart(ts)-dayStart(Date.now()))/864e5));
const mdTxt=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}`; };
/* 1/2 核准前先看誰有問題：全部列出來（誰、為什麼）。核准、不成團以前只有一閃而過的小字；已核准還沒出道的人，綁定是藏起來的（_hid），以前會直接被改綁到新團 */
const dbFree=e=>{ const a=ACCOUNTS[e]; return !!a&&!a._hid&&!(a.member&&MEMBERS[a.member]); };
function dbBlock(x){ const R=S.get(K.roster,{})||{}, L=getDebut(), out=[], seen=new Set(), nm=e=>{ const n=e===x.email?(x.me||x.name):((x.mems||[]).find(m=>m.email===e)||{}).name, u=acctUser(e); return n&&n!==u?`${n}（${u}）`:u; };
  const p0=L.find(y=>y.id!==x.id&&y.status==="pre"&&y.name===x.name); if(p0) out.push([`「${x.name}」`,`這個名字已經有人用了，${mdTxt(p0.day)} 要出道`]); else if(GROUPS.some(g=>g.name===x.name&&g.id!==x.gid)||(R.groups||[]).some(g=>g.name===x.name&&g.id!==x.gid)) out.push([`「${x.name}」`,"已經有同名的藝人或團"]);
  dbEms(x).forEach(e=>{ if(seen.has(e)){ out.push([nm(e),"同一個帳號填了兩次"]); return; } seen.add(e); const a=ACCOUNTS[e]; if(!a){ out.push([nm(e),"找不到這個帳號"]); return; }
    const o=L.find(y=>y.id!==x.id&&y.status==="pre"&&dbEms(y).includes(e)); if(o){ out.push([nm(e),`已經在「${o.name}」，${mdTxt(o.day)} 要出道`]); return; }
    if(dbFree(e)) return; const m=MEMBERS[a.member]||(R.members||{})[a._hid]||{}, g=(R.groups||[]).find(y=>y.id===m.group)||{}; out.push([nm(e),`已經是藝人了：${g.name&&g.name!==m.name?g.name+" ":""}${m.name||""}`]); });
  return out; }
/* 管理員核准 → 進入預告；團沒建成就退回「等審核」，不會假裝成功 */
function dbApprove(x){ const now=Date.now(); let day=x.day||dayStart(now+PRE_MIN); if(day<dayStart(now+PRE_MIN)) day=dayStart(now+PRE_MIN); x.day=day; x.status="pre"; x.appr=now;
  dbDebutNow(null,x,true);   /* 管理員在場的這一刻就把團建好、帳號綁好；出道日前先藏起來 */
  if(!x.gid){ x.status="wait"; delete x.appr; return false; }
  if(day-now<=PRE_ANN) dbAnn(x);   /* 用 HAECHU 官方公告發出道預告（不是每個人的 FOC／FEST 都掛一張卡） */ feedPush({kind:"core",self:true,text:`🎉 出道申請通過了！你的出道日是 ${mdTxt(day)}，${day-now<=PRE_ANN?"預告已經發出去囉":`出道前 7 天（${mdTxt(day-PRE_ANN)}）會發出預告，在那之前先保密喔`}`},"u:"+x.email); return true; }
/* 刪除出道申請（預告中／未通過）：團、帳號綁定、照片、MV、SKpedia、公告、通知全部收回，當作沒發生過；本人可以重新申請 */
const dbWipedTx=n=>{ try{ const t=String(n&&n.text||""); if(!t.includes("「")) return false; return getDebut().some(x=>x.status==="gone"&&(n.ts||0)<=x.gone&&t.includes(`「${x.name}」`)); }catch(e){ return false; } };
function dbWipe(x){ const gid=x.gid, mids=dbMids(x), mid=x.mid;
  if(gid){ saveRoster(r=>{ r.groups=(r.groups||[]).filter(g=>g.id!==gid); delete r.members[gid+"_o"]; mids.forEach(m=>{ delete r.members[m]; }); });
    const i=GROUPS.findIndex(g=>g.id===gid); if(i>=0) GROUPS.splice(i,1); delete MEMBERS[gid+"_o"]; mids.forEach(m=>{ delete MEMBERS[m]; });
    dbEms(x).forEach(e=>{ const a=ACCOUNTS[e], m0=(x.mids||{})[e]||(e===x.email?mid:""); if(a&&(!a.member||a.member===m0)) unbindArtist(e); });   /* 預告中帳號的綁定是藏起來的，也要解開 */
    const drop=(k,id)=>{ const o={...(S.get(k,{})||{})}; if(id in o){ delete o[id]; S.set(k,o); } };
    mids.forEach(m=>drop(K.mPhoto,m)); drop(K.gPhoto,gid); drop(K.vsec,gid); drop("daisuki_wiki","g:"+gid); mids.forEach(m=>drop("daisuki_wiki","m:"+m));
    S.set(K.vods,(S.get(K.vods,[])||[]).filter(v=>v.gid!==gid)); S.set(K.fanArtists,followed().filter(y=>y!==gid)); }
  const w=`「${x.name}」`; S.set(K.anns,(S.get(K.anns,[])||[]).filter(a=>a.id!==x.annId&&!(String(a.text||"").includes(w)&&/出道/.test(a.text||""))));
  S.set(K.feed,(S.get(K.feed,[])||[]).filter(e=>!(String(e.text||"").includes(w)&&(e.ts||0)<=Date.now())));
  Object.assign(x,{status:"gone",gone:Date.now()}); delete x.gid; delete x.mid;
  feedPush({kind:"core",self:true,text:"出道申請已經刪除，可以重新申請囉"},"u:"+x.email); }
/* 出道／回歸預告：日子前 7 天才發公告（太早發大家會忘記；核准時離出道不到 7 天就馬上發） */
const PRE_ANN=7*864e5;
/* 公司：同一團兩次回歸（出道→第一次回歸也算）最少要隔幾天。四大照現實的節奏；中小公司照 #PASTEL 的設定 */
/* 冷卻期（月）：出道或回歸之後要過這麼久才能再回歸；過了之後什麼時候回歸都可以 */
const CO_GAP={HYBE:4,SM:3,JYP:3,YG:6,PAPERMOON:4,"BLUE HOUR":6,"DOLPUNG Lab.":9};
const addMon=(ts,n)=>{ const d=new Date(ts), day=d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+n); d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())); return d.getTime(); };
const coOf=gid=>((groupOf(gid)||tkG(gid)||{}).co)||"";
const coGap=gid=>CO_GAP[coOf(gid)]||0;   /* 月；0＝還沒設定公司 */
const coChips=(cur,act)=>`<div class="chips wrap co-chips">${SK_COS.map(c=>`<button class="chip ${cur===c?"on":""}" data-a="${act}" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
function dbAnn(x){ if(x.annId) return; const a=publishAnnounce(`✨ 出道預告｜「${x.name}」將在 ${mdTxt(x.day)} 正式出道！`); x.annId=a.id; S.set(K.anns,S.get(K.anns,[]).map(y=>y.id===a.id?{...y,pre:"db",ref:x.id,...(x.teaser?{img:x.teaser}:{})}:y)); }
function cbAnn(p){ if(p.annId) return; const g=groupOf(p.gid); if(!g) return; const a=publishAnnounce(`📢 回歸預告｜${g.name}《${p.title}》將在 ${mdTxt(p.day)} 回歸！`); p.annId=a.id; S.set(K.anns,S.get(K.anns,[]).map(y=>y.id===a.id?{...y,pre:"cb",ref:p.id}:y)); }
/* 出道日到了：真的建立藝人（原本核准時做的事） */
function dbDebutNow(L,x,prep){ const n=x.name; if(GROUPS.some(g=>g.name===n)||!dbFree(x.email)){ if(!prep){ x.fail=dbBlock(x).map(b=>b.join("：")).join("、")||"團沒有建成"; x.status="ok"; x.done=Date.now(); } return; }
  const grp=x.kind==="group", id="g"+Date.now(), gc=x.g||0, g={id,name:n,g:gc,isNew:true,solo:!grp,...(x.co?{co:x.co}:{}),...((x.pr||{}).intro?{intro:x.pr.intro}:{}),...(x.gx&&x.gx.logo?{logo:x.gx.logo}:{}),...(x.gx&&x.gx.greet?{greet:x.gx.greet}:{})}, off={name:n+" 官方",group:id,g:gc,official:true}, mid="m"+Date.now();
  const P=[{email:x.email,name:grp?(x.me||n):n,mid,pos:grp&&x.gx?x.gx.pos:"",intro:grp&&x.gx?x.gx.intro:""},...(grp?(x.mems||[]).map((y,i)=>({email:y.email,name:y.name,mid:mid+"_"+(i+1),pos:y.pos||"",intro:y.intro||""})):[])].filter(p=>p.email===x.email||dbFree(p.email));   /* 團體：每位成員一個藝人，綁各自的帳號 */
  const PX=p=>({...(p.pos?{pos:p.pos}:{}),...(p.intro?{intro:p.intro}:{})}); saveRoster(r=>{ r.groups.push(g); r.members[id+"_o"]=off; P.forEach(p=>{ r.members[p.mid]={name:p.name,group:id,g:gc,...PX(p)}; }); }); GROUPS.push(g); MEMBERS[id+"_o"]=off; P.forEach(p=>{ MEMBERS[p.mid]={name:p.name,group:id,g:gc,...PX(p)}; bindArtist(p.email,p.mid); });
  if(grp) x.mids=Object.fromEntries(P.map(p=>[p.email,p.mid]));
  if((x.pr||{}).fan){ const FD={...(S.get(K.fandom,{})||{})}; if(!FD[id]){ FD[id]=x.pr.fan; S.set(K.fandom,FD); } }
  { const md=s=>{ const m=/^\d{4}-(\d{2})-(\d{2})$/.exec(s||""); return m?`${+m[1]}-${+m[2]}`:""; }, B={...(S.get(K.bdays,{})||{})}; let ch=false; P.forEach(p=>{ const b=md(p.email===x.email?x.bd:((x.mems||[]).find(y=>y.email===p.email)||{}).bd); if(b){ B[p.mid]=b; ch=true; } }); if(ch) S.set(K.bdays,B); }   /* 申請時填的生日 → 藝人生日（生日咖啡廳用） */
  if(x.teaser){ if(!grp){ const M={...(S.get(K.mPhoto,{})||{})}; M[mid]=x.teaser; S.set(K.mPhoto,M); } const G={...(S.get(K.gPhoto,{})||{})}; G[id]=x.teaser; S.set(K.gPhoto,G); }
  [[x.mv,"MV",`${n}｜出道 MV`],[x.mvt,"MV Teaser",`${n}｜出道 MV Teaser`]].forEach(([v,sec,title])=>{ if(!v) return; const VS=S.get(K.vsec,{})||{}; let s=(VS[id]||[]).find(y=>y.title===sec); if(!s){ s={id:uid("s"),title:sec}; VS[id]=[...(VS[id]||[]),s]; S.set(K.vsec,VS); }   /* MV 和 MV Teaser 各一區 */
    S.set(K.vods,[...S.get(K.vods,[]),{id:uid("v"),gid:id,sec:s.id,title,mid:v.mid,thumb:v.thumb,dur:v.dur||0,ts:Date.now(),views:0,by:mid}]); });
  if((x.teasers||[]).length||x.teaser){ try{ const W=S.get("daisuki_wiki",{})||{}, P=W["g:"+id]||{}; if(!Array.isArray(P.pics)){ P.pics=[x.teaser,...(x.teasers||[])].filter(Boolean).map(u=>({u,t:"出道 Teaser"})); W["g:"+id]=P; S.set("daisuki_wiki",W); } }catch(e){} }
  x.mid=mid; x.gid=id; if(prep){ applyRoster(); return; }
  x.status="ok"; x.done=Date.now(); x.pushed=1;
  feedPush({kind:"core",text:`🎉 「${n}」今天正式出道了！`},"all"); dbEms(x).forEach(e=>feedPush({kind:"core",self:true,text:`🎉 恭喜出道！到 ME 切換到藝人端吧`},"u:"+e)); }
/* 出道日到了：團早就建好了，只要改狀態、發通知（後台 haechu_tick 也會準時做；誰先做都只做一次） */
function dbReveal(x){ x.status="ok"; x.done=Date.now(); if(!x.pushed){ x.pushed=1; feedPush({kind:"core",text:`🎉 「${x.name}」今天正式出道了！`},"all"); dbEms(x).forEach(e=>feedPush({kind:"core",self:true,text:`🎉 恭喜出道！到 ME 切換到藝人端吧`},"u:"+e)); } }
/* 真正出道／回歸的時刻＝那天＋藝人選的發布時間（沒選就晚上 6 點），跟 OUT NOW 同一刻 */
const relAtPr=relTime;
const dbRelAt=x=>relAtPr(x.day,x.pr);
const cbRelAt=p=>{ const c=(typeof getCbr==="function"?getCbr():[]).find(y=>y.id===p.req); return relAtPr(p.day,c&&c.pr); };
/* 回歸：預告中的新歌（ms.pre） */
function preTick(){ try{ if(!isAdminAcct()) return; if(HB_ON&&(HB.ver[K.debut]==null&&HB.ver[K.mshow]==null)) return; const now=Date.now();
    const L=getDebut(); let ch=false; L.forEach(x=>{ if(x.status==="pre"&&x.day&&x.day>now&&!x.annId&&x.day-now<=PRE_ANN){ dbAnn(x); ch=true; } if(x.status==="pre"&&x.day&&dbRelAt(x)<=now){ if(x.gid) dbReveal(x); else dbDebutNow(L,x); ch=true; } }); if(ch){ S.set(K.debut,L); applyRoster(); render(); }
    { const m0=getMShow(), due=(m0.pre||[]).filter(p=>p.day>now&&!p.annId&&p.day-now<=PRE_ANN); if(due.length){ due.forEach(cbAnn); S.set(K.mshow,m0); } }
    { const L2=getDebut(), todo=L2.filter(x=>x.status==="ok"&&x.song&&x.gid&&!x.songOn&&groupOf(x.gid)); if(todo.length){ const m1=getMShow(); todo.forEach(x=>{ x.songOn=1; const sid="s"+(x.day||Date.now()); if(m1.songs.some(s=>s.id===sid)) return; m1.songs.push({id:sid,gid:x.gid,title:x.song,debut:1,rel:dbRelAt(x),...(x.rtype?{rtype:x.rtype}:{}),...(x.au?{au:x.au}:{})}); cbrMvPublish({gid:x.gid,title:x.song,mv:x.mv,mvt:x.mvt}); try{ const fy=(x.pr||{}).fy||{}, M={}; Object.keys(fy).forEach(k=>{ const mid=k==="me"?((x.mids||{})[x.email]||x.mid):((m=>m&&(x.mids||{})[m.email])((x.mems||[])[+k.slice(1)])); if(mid&&fy[k]&&fy[k].m) M[mid]=fy[k]; }); if(Object.keys(M).length){ fairySetClips(sid,M); if(String((x.pr||{}).t2||"").trim()) fairySetClips(sid+"b",M); } m1.songs.filter(q=>q.id===sid||q.id===sid+"b").forEach(q=>fairyEnsurePlan(q)); }catch(e){} { const t2=String((x.pr||{}).t2||"").trim(); if(t2&&!m1.songs.some(s=>s.id===sid+"b")){ m1.songs.push({id:sid+"b",gid:x.gid,title:t2,debut:1,rel:dbRelAt(x),...(x.rtype?{rtype:x.rtype}:{})}); cbrMvPublish({gid:x.gid,title:t2,mv:x.pr.mv2}); } } }); S.set(K.mshow,m1); S.set(K.debut,L2); render(); } }   /* 出道當天：出道曲開始打歌 */
    const ms=getMShow(); if((ms.pre||[]).some(p=>cbRelAt(p)<=now)){ ms.pre.filter(p=>cbRelAt(p)<=now).forEach(p=>{ const sid="s"+(p.day+[...String(p.id)].reduce((a,c)=>a+c.charCodeAt(0),0)%900); if(ms.songs.some(s=>s.id===sid)) return; ms.songs.push({id:sid,gid:p.gid,title:p.title,rel:cbRelAt(p),...(p.rtype?{rtype:p.rtype}:{}),...(p.au?{au:p.au}:{})}); cbrMvPublish(p); { const g=groupOf(p.gid); if(g) gnAuto(p.gid,`💿 ${g.name}《${p.title}》正式回歸！`,`${g.name}《${p.title}》今天正式回歸！\nMV 已經公開，打歌也開始了，一起幫忙投票吧 💜`,"cb:"+p.id); } try{ const c1=(typeof getCbr==="function"?getCbr():[]).find(y=>y.id===p.req), fy=((c1||{}).pr||{}).fy||{}, M={}; Object.keys(fy).forEach(k=>{ if(MEMBERS[k]&&fy[k]&&fy[k].m) M[k]=fy[k]; }); if(Object.keys(M).length){ fairySetClips(sid,M); if(String(((c1||{}).pr||{}).t2||"").trim()) fairySetClips(sid+"b",M); } ms.songs.filter(q=>q.id===sid||q.id===sid+"b").forEach(q=>fairyEnsurePlan(q)); }catch(e){} { const c2=(typeof getCbr==="function"?getCbr():[]).find(y=>y.id===p.req), t2=String(((c2||{}).pr||{}).t2||"").trim(); if(t2&&!ms.songs.some(s=>s.id===sid+"b")){ ms.songs.push({id:sid+"b",gid:p.gid,title:t2,rel:cbRelAt(p),...(p.rtype?{rtype:p.rtype}:{})}); cbrMvPublish({gid:p.gid,title:t2,mv:c2.pr.mv2}); } } const g=groupOf(p.gid); if(g) muNotify(`🎤 ${g.name}《${p.title}》回歸了，開始打歌！`,p.gid); }); ms.pre=ms.pre.filter(p=>cbRelAt(p)>now); S.set(K.mshow,ms); render(); } }catch(e){} }
setInterval(preTick,60e3); setTimeout(preTick,9e3);
/* 1/2 她：回歸當天，出道／回歸照自動換成那次回歸的 Teaser 照（SHOP、TIE 券…用的那張）。
   只管這個功能上線之後的回歸；每次回歸只換一次（gpOn 記在回歸申請裡），之後管理員手動換的不會再被蓋掉；沒有 Teaser 就不動 */
const CB_GP0=new Date(2027,0,2,17,0).getTime();
function cbPhotoTick(){ try{ if(!isAdminAcct()) return; if(HB_ON&&(HB.ver[K.gPhoto]==null||HB.ver[CBR_KEY]==null)) return; const now=Date.now(), L=getCbr(), G={...(S.get(K.gPhoto,{})||{})};
    const due=L.filter(x=>x&&x.status==="ok"&&!x.gpOn&&x.teaser&&x.day&&groupOf(x.gid)).map(x=>[relAtPr(x.day,x.pr),x]).filter(([r])=>r>CB_GP0&&r<=now&&now-r<7*MDAY).sort((a,b)=>a[0]-b[0]); if(!due.length) return;
    due.forEach(([,x])=>{ x.gpOn=1; G[x.gid]=x.teaser; }); S.set(CBR_KEY,L); S.set(K.gPhoto,G); render(); }catch(e){} }
setInterval(cbPhotoTick,60e3); setTimeout(cbPhotoTick,12e3);
/* 出道 MV：這團之前沒有任何一首歌、也沒有更早的 MV（管理員們是先出道、之後才補傳 MV） */
function mvIsDebut(v){ try{ const m=getMShow(), mine=[...(m.songs||[]),...(m.ended||[])].filter(x=>x.gid===v.gid&&x.mv!==v.id); if(mine.some(x=>!x.debut||songRel(x)<v.ts)) return false;
  if((S.get(K.vods,[])||[]).some(o=>o.gid===v.gid&&o.id!==v.id&&vodIsMV(o)&&(o.ts||0)<(v.ts||0))) return false; if(getCbr().some(c=>c.gid===v.gid&&c.status==="ok"&&c.day<(v.ts||0))) return false; return true; }catch(e){ return false; } }
function mvSongTick(){ try{ if(!isAdminAcct()) return; if(HB_ON&&(HB.ver[K.mshow]==null||HB.ver[K.vods]==null)) return; const now=Date.now(), m=getMShow(); let ch=false;
    /* HUSSEY 10/20 出道、11/8 才補傳 MV：打歌期照出道日算（只改這一次；其他人照 MV 公開日） */
    { const x=(m.songs||[]).find(y=>{ const g=groupOf(y.gid); return g&&/^HUSSEY$/i.test(String(g.name).trim())&&/SUPA\s*DUPA\s*LUV/i.test(String(y.title||"")); }), d=new Date(2026,9,20,18,0).getTime(); if(x&&songRel(x)>d+3*MDAY){ x.rel=d; ch=true; } }
    (S.get(K.vods,[])||[]).filter(v=>vodIsMV(v)&&v.gid&&groupOf(v.gid)&&v.ts&&v.ts<=now&&now<songEndTs(v.ts)).forEach(v=>{
      const all=[...m.songs,...(m.ended||[])]; if(all.some(x=>x.gid===v.gid&&(x.mv===v.id||Math.abs(songRel(x)-v.ts)<3*MDAY))) return;
      const title=mvTitleOf(v.title)||"新歌", db=mvIsDebut(v); if(/^\s*出道\s*$/.test(title)&&all.some(x=>x.gid===v.gid&&x.debut)) return;   /* 已經有出道曲：不要再建一首叫「出道」的 */
      m.songs.push({id:"s"+v.ts,gid:v.gid,title,rel:v.ts,mv:v.id,...(db?{debut:1}:{}),...(v.au?{au:v.au}:{})}); ch=true; try{ if(v.fy){ fairySetClips("s"+v.ts,v.fy); } }catch(e){} const g=groupOf(v.gid); if(g) muNotify(`🎤 ${g.name}《${title}》${db?"出道 ":""}MV 公開，開始打歌！`,v.gid); });
    /* v494 先建好的歌：如果是出道 MV，補上「出道曲」，公告標題也改過來 */
    { const V=S.get(K.vods,[])||[]; [...m.songs,...(m.ended||[])].forEach(x=>{ if(!x.mv||x.debut) return; const v=V.find(y=>y.id===x.mv); if(v&&mvIsDebut(v)){ x.debut=1; ch=true; const GN=S.get(K.gNotices,[])||[], n=GN.find(y=>y.mv===v.id); if(n&&/Official MV 公開/.test(n.title)){ n.title=n.title.replace("Official MV 公開","出道 MV 公開"); n.body=n.body.replace(/^(.+?)《/,"$1的出道曲《"); S.set(K.gNotices,GN); } } }); }
    /* 回歸：同一團有新歌，舊歌下檔 */
    const byG={}; m.songs.forEach(x=>{ const r=songRel(x); if(!byG[x.gid]||r>songRel(byG[x.gid])) byG[x.gid]=x; }); const old=m.songs.filter(x=>songRel(x)&&byG[x.gid]!==x&&songRel(byG[x.gid])-songRel(x)>MDAY); if(old.length){ m.songs=m.songs.filter(x=>!old.includes(x)); m.ended=[...(m.ended||[]),...old.map(x=>({...x,endTs:now}))]; ch=true; }
    /* 社群（團的社群，不是個人社群）：MV 公開時自動貼一則 NOTICE，社群的影音也看得到 */
    { const GN=S.get(K.gNotices,[])||[]; let gch=false; (S.get(K.vods,[])||[]).filter(v=>vodIsMV(v)&&v.gid&&groupOf(v.gid)&&v.ts&&v.ts<=now&&now-v.ts<7*MDAY).forEach(v=>{ if(GN.some(n=>n.mv===v.id)||gnGone()["mv:"+v.id]) return; const g=groupOf(v.gid), tt=mvTitleOf(v.title)||v.title||"新歌";
        const db=mvIsDebut(v); GN.unshift({id:"gn"+v.ts,group:v.gid,mv:v.id,title:`[MV] ${g.name}《${tt}》${db?"出道 MV":"Official MV"} 公開`,body:`${g.name}${db?"的出道曲":""}《${tt}》MV 公開了！\n到社群的影音就看得到，打歌也從現在開始，一起幫忙投票吧 💜`,ts:v.ts}); gch=true; }); if(gch){ S.set(K.gNotices,GN); ch=true; } }
    const done=m.songs.filter(x=>songPhase(x)==="end"); if(done.length){ m.songs=m.songs.filter(x=>songPhase(x)!=="end"); m.ended=[...(m.ended||[]),...done.map(x=>({...x,endTs:now}))]; ch=true; }
    if(ch){ S.set(K.mshow,m); try{ render(); }catch(e){} } }catch(e){} }
setInterval(mvSongTick,60e3); setTimeout(mvSongTick,10e3);
/* 新人剛出道一週內：回歸（第一首歌）可以當天開始 */
const grpFresh=gid=>{ const t=idTs(gid,/^g/); return !!t&&Date.now()-t<PRE_MIN; };
/* 「即將出道／即將回歸」卡片（CORE、FOC 最上面） */
