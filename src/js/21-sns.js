/* 公司官方帳號的個人檔案（照 IG 上的官方帳號抄） */
const CO_PROF={"SM":{n:"SM Entertainment Group",cat:"音樂家 / 樂團",bio:"Asia’s No.1 Entertainment Group"},"YG":{n:"YG Entertainment Official",cat:"唱片公司",bio:"YG Entertainment Official Instagram"},"JYP":{n:"JYPnation",cat:"",bio:"Be with JYP Official Instagram!"}};
/* HAECHU｜SNS（Instagram） */
/* =========================================================
   SNS（照 Instagram 的骨架做成真的能用）
   ・動態：追蹤的人的貼文、限時動態、按讚（點兩下也可以）、留言、收藏、分享到私訊
   ・探索：搜尋帳號、看所有貼文
   ・新貼文：從相簿選最多 10 張，寫說明文字；也可以發限時動態（24 小時）
   ・Reels：上下滑全螢幕看
   ・個人檔案：貼文數、粉絲、追蹤中、編輯個人檔案、追蹤／訊息
   ・私訊、通知
   ========================================================= */
const SNS_FANS=[];   // 正式版：沒有假的粉絲帳號
const SNS_CAPS=["今天的天空好美 ☁️","練習結束，回家路上 🌙","咖啡續命中 ☕","週末小確幸 🍰","新買的手機殼 💜","彩排後的宵夜 🍜","雨天聽歌最對味 🎧","今日穿搭 👗"];
/* SNS 資料分開存（貼文、按讚、留言、追蹤…各一份）：按一個讚不用整包重存，人多也不會互相蓋掉
   私訊：每兩個人一份（daisuki_dm:甲~乙），只有這兩個人的對話，不再混在一起 */
const SN_PARTS={posts:[],fol:{},likes:{},cms:{},saved:{},stories:[],seen:{},prof:{},rp:{},notes:{},hl:{},folTs:{},ntSeen:{},req:{},cf:{},folAt:{},lkAt:{},intr:{},col:{},slk:{},sub:[]};
const snKey=p=>"daisuki_sn_"+p;
function snMigrate(){ try{ if(S.get("daisuki_sn_mig",false)) return; if(HB_ON&&HB.ver[K.sns]==null&&!Object.keys(HB.ver||{}).length) return;
  const old=S.get(K.sns,null); if(old&&typeof old==="object"){ Object.keys(SN_PARTS).forEach(p=>{ if(old[p]!=null&&S.get(snKey(p),null)==null) S.set(snKey(p),old[p]); });
    const dm=old.dm||{}; Object.keys(dm).forEach(k=>{ (dm[k]||[]).forEach(m=>{ if(!m||!m.from||m.from===k) return; dmAppend(m.from,k,m); }); });
    if(Object.keys(dm).length) S.set(K.sns,{...old,dm:{}}); }   /* 舊的大包裡的私訊搬走後清掉（不然大家都讀得到） */
  S.set("daisuki_sn_mig",true); }catch(e){} }
const SN_SNAP=new WeakMap();
/* 12/25 生日感謝文重複發了兩篇 → 畫面上同一個帳號、同一段文字的生日感謝文只留最早那篇（資料不刪） */
const snDupBd=L=>{ if(!L.some(x=>/^spbd/.test(String(x.id)))) return L; const seen={}; return L.filter(x=>{ if(!/^spbd/.test(String(x.id))) return true; const k=x.uid+"|"+x.cap; if(seen[k]&&seen[k]!==x) return false; const o=L.filter(y=>/^spbd/.test(String(y.id))&&y.uid+"|"+y.cap===k).sort((a,b)=>(a.ts||0)-(b.ts||0))[0]; seen[k]=o; return o===x; }); };
const snDB=()=>{ snMigrate(); const d={}, snap={}; Object.keys(SN_PARTS).forEach(p=>{ const v=S.get(snKey(p),null); d[p]=v==null?JSON.parse(JSON.stringify(SN_PARTS[p])):p==="posts"&&Array.isArray(v)?snDupBd(v.filter(x=>x&&!x.del)):v;   /* 不複製（太慢，滑動會卡）；snSave 用拿出來時記下的樣子比對，改到同一份也存得到 */   /* 已刪除的貼文記號：畫面上當作沒有 */ snap[p]=JSON.stringify(d[p]); }); SN_SNAP.set(d,snap); try{ if(typeof npcSnPosts==="function"){ const np=npcSnPosts(); if(np.length) d.posts=d.posts.concat(np); } }catch(e){} try{ if(typeof svPdPosts==="function"){ const pp=svPdPosts(); if(pp.length) d.posts=d.posts.concat(pp); } }catch(e){} try{ (d.posts||[]).forEach(x=>{ if(x&&x.of) snOfFill(x); }); }catch(e){} return d; };
/* 存檔只存「這次真的改了的地方」：拿讀出來那一刻當基準，跟現在手機裡（可能剛收到別人的新限動、新貼文）合起來，
   不會因為手上拿的是舊的一份，就把別人剛發的蓋掉 */
/* 存：跟「拿出來那時候」比，有變才存。手機裡的那份如果是同一個（直接改到的）→ 直接存；如果別人的新資料已經進來（不是同一個）→ 三方合併 */
const snSave=d=>{ const npc=d&&Array.isArray(d.posts)&&d.posts.some(x=>x&&x.npc)?d.posts.filter(x=>x&&x.npc):null; if(npc) d.posts=d.posts.filter(x=>!x||!x.npc); try{ snSave0(d); } finally { if(npc) d.posts=d.posts.concat(npc); } };   /* 虛擬歌手的貼文是照日期算出來的，不存 */
const snSave0=d=>{ try{ const snap=SN_SNAP.get(d)||{}; Object.keys(SN_PARTS).forEach(p=>{ if(d[p]===undefined) return; const mine=JSON.stringify(d[p]); if(snap[p]!=null&&mine===snap[p]) return;
    const cur=S.get(snKey(p),null); let out=d[p];
    if(cur!=null&&cur!==d[p]&&snap[p]!=null){ const curJ=JSON.stringify(cur); if(curJ===mine){ snap[p]=mine; return; } if(curJ!==snap[p]) out=hbMerge(JSON.parse(snap[p]),d[p],cur); }
    out=hbKeep(snKey(p),out,cur); S.set(snKey(p),out); snap[p]=JSON.stringify(out); }); }catch(e){ toast("空間不夠，存不下來"); } };
const dmKey=(a,b)=>"daisuki_dm:"+[a,b].sort().join("~");
const dmGet=other=>S.get(dmKey(snMeId(),other),[])||[];
function dmAppend(from,to,msg){ const k=dmKey(from,to), L=S.get(k,[])||[]; L.push({...msg,from}); S.set(k,L.slice(-500)); }
function dmThreads(){ const me=snMeId(), out=[], ks=new Set(Object.keys(mem||{})); try{ Object.keys(localStorage).forEach(k=>ks.add(k)); }catch(e){}
  ks.forEach(k=>{ if(!k.startsWith("daisuki_dm:")) return; const ids=k.slice(11).split("~"); if(ids.length!==2||!ids.includes(me)) return; const L=S.get(k,[])||[]; if(L.length) out.push({id:ids[0]===me?ids[1]:ids[0],t:L}); });
  return out.sort((a,b)=>b.t[b.t.length-1].ts-a.t[a.t.length-1].ts); }
/* 預設的用戶名稱：不再用登入帳號（會洩漏大家的帳號），改用名字或隨機代號 */
const snHandle=(name,seed,pre)=>{ const a=String(name||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9._]/g,""); return a.length>=2?a:pre+"_"+(strHash(seed)%1679616).toString(36).padStart(4,"0"); };
/* ===== 粉絲帳號 → 藝人帳號 =====
   ・藝人的個人 SNS 不會馬上開：照公司規定，出道滿一段時間才解鎖
   ・原本粉絲身分的 SNS：內容清空、變成私人帳號；用過的帳號名、名稱記到後台，之後不能再用 */
const SNS_UNLOCK_MO={YG:1.5,SM:2.5,JYP:5,HYBE:3.5,PAPERMOON:2,"BLUE HOUR":3.5,"DOLPUNG Lab.":.8,OVERTONE:1};
function snDebutOf(mid){ try{ const x=getDebut().filter(y=>y.status==="ok"&&(y.mid===mid||Object.values(y.mids||{}).includes(mid))).sort((a,b)=>(b.day||0)-(a.day||0))[0]; if(!x) return null; return {co:x.co||"",ts:dbRelAt(x)||x.day||0}; }catch(e){ return null; } }
function snLockOf(mid){ const d=snDebutOf(mid); if(!d||!d.ts) return null; const mo=SNS_UNLOCK_MO[d.co]; if(mo==null) return null; const until=d.ts+Math.round(mo*30*864e5); return until>Date.now()?{co:d.co,mo,until}:null; }
function snRetireCheck(){ try{ if(HB_ON&&!HB.pulled) return; const s=session(); if(!s||s.role!=="artist"||!MEMBERS[s.member]) return; const em=String(s.email||"").toLowerCase(), a=ACCOUNTS[em]||{}; if(a.role==="admin") return; const done=S.get(K.snRetired,{})||{}; if(done[em]) return;
    const d=snDB(), uid="u:"+em, pr=d.prof[uid]||{}, nick=(S.get(K.nicks,{})||{})[em], had=(d.posts||[]).some(p=>p.uid===uid)||pr.u||nick;
    if(had){ const L=S.get(K.usedNames,[])||[]; [pr.u,nick].filter(Boolean).forEach(v=>{ if(!L.some(x=>nameKey(x.v)===nameKey(v))) L.push({v,acc:em,ts:Date.now()}); }); S.set(K.usedNames,L);
       snPDel(d,p=>p.uid===uid,"出道：舊粉絲帳號收起來"); d.stories=(d.stories||[]).map(x=>x.uid===uid&&!x.del?{...snStDel(x),by:"出道：舊粉絲帳號收起來"}:x); if(d.notes) delete d.notes[uid]; if(d.hl) delete d.hl[uid]; d.prof[uid]={...pr,priv:true,bio:"",av:"",retired:Date.now()}; snSave(d); }
    done[em]=Date.now(); S.set(K.snRetired,done); }catch(e){} }
function snMeId(){ const s=session()||{}; try{ if(ui.scAs&&s.role==="admin"&&isAdminAcct()){ const r=route(); if(r.p==="thread"||r.p==="dm") return ui.scAs; } }catch(e){}   /* 12/22 管理員從星探頁進來：用那個星探帳號看私訊、回覆 */ if(s.role==="artist"&&MEMBERS[s.member]) return "m:"+s.member; return "u:"+String(s.email||"me").toLowerCase(); }
/* 11/24 PRODUCE DAY：播出期間有節目官方帳號，參賽中的練習生只能用它發文（個人帳號鎖住，落選就解開）；
   出道組送出團名後開團體帳號，成員改用團體帳號發文 */
/* 12/25 她：團名決定了，官方帳號卻只顯示「.official」→ 團名有 Ø 這種字被整個拿掉了。改成先把特殊字母轉成一般字母（Ø→O、é→e），
   申請表還沒填團名就用投票決定的團名 */
const svHandle=n=>String(n||"").replace(/[ØøΦ]/g,"o").replace(/[Ææ]/g,"ae").replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
/* 12/25 她：帳號變成「o_official」→ 申請表裡的團名大概是中文／韓文＋Ø，英文字母只剩一個 o。
   帳號名要用英文：申請表的團名、投票決定的團名，哪個轉出來至少 3 個英文字母就用哪個 */
function svPdgHandle(){ const P=svPrep()||{}, own=String((P.draft||{}).snsH||"").trim(); if(own.length>=3) return own; const L=[String((P.draft||{}).gname||"")]; try{ (P.polls||[]).filter(x=>x.closed&&/團名/.test(x.q)).forEach(p=>{ const r=svPvRes(p); if(r) L.push(String(r)); }); }catch(e){} for(const n of L){ const h=svHandle(n); if(h.length>=3) return h; } return ""; }
function svPdgName(){ const P=svPrep()||{}; let gn=String((P.draft||{}).gname||"").trim(); if(!gn&&typeof svPvRes==="function"){ const p=(P.polls||[]).find(x=>x.closed&&/團名/.test(x.q)); const r=p&&svPvRes(p); if(r) gn=String(r).trim(); } return gn; }
const svPdgOf=uid=>{ try{ const g=svPdgG(svSeason()); return !!g&&uid==="o:g_"+g.id; }catch(e){ return false; } };   /* 出道前用團體帳號發的文，出道後併到團體官方帳號的頁面 */
function svSnLock(){ try{ const s=svSeason(); if(!s||s.demo) return null; const me=svMyEntry(); if(!me) return null;
    if(svVoting()&&svAlive().has(me.id)) return {as:"o:pd",name:"PRODUCE DAY"}; }catch(e){} return null; }
/* 12/25 她選 B：季結束後個人帳號開放；出道組的團體帳號變成「可以選來用」（成員自己輪流經營，發文會寫上是誰發的），不是強制 */
function svSnGrp(){ try{ const s=svSeason(); if(!s||s.demo||svVoting()) return null; const me=svMyEntry(); if(!me||!(s.debut||[]).includes(me.id)) return null;
  const g=svPdgG(s); if(g) return {as:"o:g_"+g.id,name:g.name};   /* 12/25 出道核准後：直接用團體官方帳號（會自動發出道／回歸宣傳、一位、巡演、卡包公告） */
  const gn=svPdgName(); return gn?{as:"o:pdg",name:gn}:null; }catch(e){ return null; } }
const svPdgG=s=>{ try{ const r=typeof svDbRec==="function"&&svDbRec(s); return r&&r.gid?groupOf(r.gid):null; }catch(e){ return null; } };
const svPdOn=()=>{ try{ const s=svSeason(); return !!s&&!s.demo&&s.ph!=="recruit"; }catch(e){ return false; } };
/* 12/27 她：限定團的官方帳號，成員可以自己換頭像（只給限定團）。
   存在 prof：出道核准前記在 "o:pdg"（sid＝哪一季），核准後記在 "o:g_團id"；沒換過就照舊用團體公式照。by／ts＝誰、什麼時候換的（只有管理員看得到） */
const snLtd=gid=>{ try{ return getDebut().find(x=>x&&x.sv&&x.gid===gid&&x.status!=="gone")||null; }catch(e){ return null; } };   /* 這團是不是選秀的限定團（照出道紀錄，換季了也認得） */
const snLtdMine=gid=>{ try{ const r=snLtd(gid); if(!r) return false; const s=session()||{}, e=myEmail(); if((r.mids||{})[e]) return true; const m=MEMBERS[(ACCOUNTS[e]||{}).member]||MEMBERS[s.home]; return !!m&&m.group===gid; }catch(e){ return false; } };   /* 我是不是這個限定團的成員（換季後也算） */
function snGrpAv(id){ try{ const P=S.get(snKey("prof"),null)||{}, a=P[id]; if(id!=="o:pdg"&&a&&a.av) return a; const b=P["o:pdg"], sid=id==="o:pdg"?(svSeason()||{}).id:(snLtd(id.slice(4))||{}).sv; return b&&b.av&&sid&&b.sid===sid?b:null; }catch(e){ return null; } }
function snGrpAvCan(id){ try{ const gid=id.startsWith("o:g_")?id.slice(4):""; if(id!=="o:pdg"&&!(gid&&snLtd(gid))) return false; if(isAdminAcct()||(gid&&snLtdMine(gid))) return true; const gp=svSnGrp(); return !!gp&&(gp.as===id||(id==="o:pdg"&&gp.as==="o:g_"+(svPdgG(svSeason())||{}).id)); }catch(e){ return false; } }
async function snGrpAvSet(id,url){ const s=svSeason()||{}, g=svPdgG(s), k=id!=="o:pdg"?id:g?"o:g_"+g.id:id, by=myEmail(); return mkEdit(snKey("prof"),v=>{ const o={...(v||{})}, b=o["o:pdg"];
  if(k==="o:pdg"&&b&&b.av&&b.sid!==s.id){ const r=getDebut().find(x=>x&&x.sv===b.sid&&x.gid); if(r&&!(o["o:g_"+r.gid]||{}).av) o["o:g_"+r.gid]={...(o["o:g_"+r.gid]||{}),av:b.av,by:b.by,ts:b.ts}; }   /* 上一季的先搬到她們自己的團，不要被這一季蓋掉 */
  o[k]={...(o[k]||{}),av:url,by,ts:Date.now(),...(k==="o:pdg"?{sid:s.id}:{})}; return {v:o}; }); }
function snUser(id){ if(id==="o:pd") return {id,u:"produceday.official",name:"PRODUCE DAY",g:6,ver:true,bio:"📺 PRODUCE DAY 官方帳號",av:"co/produceday.jpg",of:1};
  if(id==="o:pdg"){ try{ const g=svPdgG(svSeason()); if(g){ const gu=snUser("o:g_"+g.id); if(gu) return {...gu,id}; } }catch(e){} let gn=""; try{ gn=svPdgName(); }catch(e){} if(!gn) return null; const h=svPdgHandle(), own=String(((svPrep()||{}).draft||{}).snsH||"").trim().length>=3; return {id,u:own?h:(h||"produceday_debut")+(h?"_official":""),name:gn,g:6,ver:true,bio:"PRODUCE DAY 出道組",av:(snGrpAv("o:pdg")||{}).av||"",of:1}; }   /* 帳號名跟出道後的團體官方帳號一樣（novix_official），出道後直接顯示成同一個帳號 */
  if(id==="o:scout") return {id,u:"haechu.scout",name:"HAECHU 星探",g:6,ver:true,bio:"✨ 尋找下一顆星",av:"",off:1};
  if(String(id).startsWith("o:co_")){ const co=ofCoOf(id.slice(5)); if(!co) return null; const c=coInfo(co), pf=CO_PROF[co]||{}; return {id,u:OF_CO[co],name:pf.n||c.n,g:6,ver:true,bio:pf.bio||"",cat:pf.cat,av:c.l||"",co,of:1}; }
  if(String(id).startsWith("o:g_")){ const gid=id.slice(4), g=groupOf(gid); if(!g||g.solo) return null; return {id,u:ofGH(g),name:g.name,g:g.g||0,ver:true,bio:coInfo(coOfGid(gid)).n,av:(snGrpAv(id)||{}).av||gPhoto(gid)||"",gid,of:1}; }
  if(String(id).startsWith("o:sc_")){ const s=scAcc(id); return s?{id,u:s.u,name:s.name||s.u,g:6,ver:true,bio:s.bio||"",av:s.av||"",off:1}:null; } const pr=((S.get(snKey("prof"),null)||{})[id])||{};   /* 只讀簡介：不要每個頭像都把整個 SNS 拿出來（滑動會卡） */
  if(id.startsWith("m:")){ const mid=id.slice(2), m=MEMBERS[mid]; if(!m) return null; const acc=Object.keys(ACCOUNTS).find(k=>ACCOUNTS[k]&&ACCOUNTS[k].member===mid), du=snHandle(m.name,"m:"+mid,"artist"); return {id,u:pr.u||du,name:pr.name!=null?pr.name:"",g:m.g,ver:true,bio:pr.bio!=null?pr.bio:`${groupOf(m.group)?groupOf(m.group).name:""} 🎤`,av:pr.av||(m.npc&&typeof npcAvL==="function"?npcAvL(mid):""),mid}; }   /* 藝人的 SNS 跟藝人個人帳號分開：名稱、頭貼都是 SNS 自己的，不跟著個人帳號 */
  if(id.startsWith("n:")) return typeof npcSnUser==="function"?npcSnUser(id):null;   /* 虛擬歌手 */
  if(id.startsWith("f:")){ const f=SNS_FANS.find(x=>x[0]===id.slice(2)); if(!f) return null; return {id,u:f[0],name:f[1],g:f[2],ver:false,bio:"🌙 每天都是追星日",av:"",fake:true}; }
  if(id.startsWith("u:")){ const e=id.slice(2), a=ACCOUNTS[e]||{}, me=id===snMeId(); const nm=adminView()?(a.name||e):me?ME.name:(S.get(K.nicks,{})[e]||a.name||e.split("@")[0]);
    return {id,u:pr.u||(a.role==="admin"&&!a.member?"haechu.official":snHandle("", "u:"+e,"haechu")),name:pr.name!=null?pr.name:nm,g:3,ver:a.role==="admin"&&!a.member&&(!pr.u||pr.u==="haechu.official"),bio:pr.bio||"",av:pr.av||"",acc:e}; }
  return null; }
function snAllUsers(){ const L=[]; if(svPdOn()) L.push("o:pd"); if(snUser("o:pdg")) L.push("o:pdg"); Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official&&!snLockOf(id)).forEach(id=>L.push("m:"+id)); snOfAccs().forEach(id=>L.push(id)); SNS_FANS.forEach(f=>L.push("f:"+f[0])); if(typeof npcSnUsers==="function") npcSnUsers().forEach(x=>L.push(x)); Object.keys(ACCOUNTS).forEach(e=>{ const a=ACCOUNTS[e]; if(a&&a.role!=="artist") L.push("u:"+e); }); L.push("o:scout"); return L.map(snUser).filter(Boolean); }
function snSeed(){ return; const d=snDB(); if(d.seeded&&d.seed2) return; if(d.seeded){ const now=Date.now(); d.notes=d.notes||{"f:moonlight_daily":{text:"今晚直播誰要一起看 🌙",ts:now-2*3600e3},"f:sunny.doll":{text:"小卡交換中～",ts:now-6*3600e3}}; d.seed2=true; snSave(d); return; }
  d.seed2=true; const now=Date.now(); let k=0;
  Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official).forEach(mid=>{ for(let i=0;i<3;i++) d.posts.push({id:"sp"+(k++),uid:"m:"+mid,pics:Array.from({length:1+strHash(mid+i)%3},(_,j)=>mid+i+"_"+j),cap:SNS_CAPS[(strHash(mid)+i)%SNS_CAPS.length],ts:now-(i*30+strHash(mid)%20+2)*3600e3,base:300+strHash(mid+i)%4000}); });
  SNS_FANS.forEach(([u],i)=>{ d.posts.push({id:"sp"+(k++),uid:"f:"+u,pics:[u+"0"],cap:SNS_CAPS[i%SNS_CAPS.length],ts:now-(i*9+4)*3600e3,base:12+strHash(u)%200}); d.stories.push({id:"st"+i,uid:"f:"+u,pic:u+"s",ts:now-(i+1)*3600e3}); });
  Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official).slice(0,4).forEach((mid,i)=>d.stories.push({id:"sm"+i,uid:"m:"+mid,pic:mid+"s",ts:now-(i*2+1)*3600e3}));
  d.notes={"f:moonlight_daily":{text:"今晚直播誰要一起看 🌙",ts:now-2*3600e3},"f:sunny.doll":{text:"小卡交換中～",ts:now-6*3600e3}};
  d.dm["f:moonlight_daily"]=[{from:"f:moonlight_daily",text:"你也有去昨天的直播嗎！",ts:now-5*3600e3}];
  d.dm["f:lulu.goodnight"]=[{from:"f:lulu.goodnight",text:"這張小卡可以跟你換嗎 🥺",ts:now-26*3600e3}];
  d.seeded=true; snSave(d); }
/* 預設追蹤：只追自己加入社群的那幾團的藝人（藝人帳號：自己團的團員） */
/* 12/2 粉絲一開始不自動追蹤任何人（之前會把加入的團、或登入時自動加入的全部團的藝人都追蹤起來）；藝人照舊追蹤自己的隊友 */
const snFolDef=()=>{ const s=session()||{}; if(!(s.role==="artist"&&MEMBERS[s.member])) return []; const G=[MEMBERS[s.member].group]; return Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official&&G.includes(MEMBERS[id].group)&&"m:"+id!==snMeId()).map(id=>"m:"+id); };
const snFol=(d,uid)=>{ if(!d.fol[uid]){ d.fol[uid]=uid===snMeId()?snFolDef():[]; } return d.fol[uid]; };
/* 舊版預設是「全部藝人」：沒自己改過的，換成新的預設（只做一次） */
/* 12/2 粉絲被自動追蹤了一大堆藝人（追蹤的藝人帳號佔全部藝人 8 成以上）→ 藝人的部分清空；追蹤的一般粉絲帳號、公司帳號保留（每個帳號只做一次） */
function snFolFix2(d){ try{ const s=session()||{}; if(s.role==="artist") return; const me=snMeId(), k="daisuki_sn_folfix2", done=S.get(k,{})||{}; if(done[me]) return; done[me]=1; S.set(k,done); const L=d.fol[me]; if(!L||!L.length) return;
  const all=new Set(Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official).map(id=>"m:"+id)), mine=L.filter(x=>all.has(x));
  const npc=new Set([...all].filter(x=>MEMBERS[x.slice(2)].npc)), myN=L.filter(x=>npc.has(x));
  if(all.size>=8&&mine.length>=all.size*.8){ d.fol[me]=L.filter(x=>!all.has(x)); snSave(d); }
  else if(npc.size>=8&&myN.length>=npc.size*.8){ d.fol[me]=L.filter(x=>!npc.has(x)); snSave(d); } }catch(e){} }   /* 只被自動追了整批虛擬藝人，也清掉 */
function snFolFix(d){ snFolFix2(d); const me=snMeId(), k="daisuki_sn_folfix", done=S.get(k,{})||{}; if(done[me]) return; done[me]=1; S.set(k,done); const L=d.fol[me]; if(!L) return;
  const all=Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official).map(id=>"m:"+id); if(L.length===all.length&&all.every(x=>L.includes(x))){ d.fol[me]=snFolDef(); snSave(d); } }
/* 推薦追蹤：還沒追蹤的藝人，粉絲多的排前面 */
function snSuggest(d){ const me=snMeId(), fol=snFol(d,me); let dis=[]; try{ dis=JSON.parse(localStorage.getItem("hc_sndis_"+me)||"[]"); }catch(e){} return Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official&&"m:"+id!==me&&!fol.includes("m:"+id)&&!dis.includes("m:"+id)&&!snLockOf(id)).map(id=>"m:"+id).sort((a,b)=>snFollowers(d,b)-snFollowers(d,a)).slice(0,12); }
/* 私人帳號：要對方按「確認」才能追蹤；沒追蹤的人看不到貼文、限時動態 */
/* 粉絲轉成藝人：以前的一般 SNS 帳號一律是私人帳號（不能改成公開，也不會出現在別人的推薦裡） */
/* 出道後的舊粉絲帳號固定私人。管理員除外（管理員同時是粉絲、藝人、管理，粉絲帳號本來就要大家看得到；跟「出道清空舊帳號」一樣不算管理員） */
const snForcePriv=uid=>{ if(!String(uid||"").startsWith("u:")) return false; const a=ACCOUNTS[uid.slice(2)]; return !!(a&&a.role!=="admin"&&a.member&&MEMBERS[a.member]); };
const snPriv=(d,uid)=>snForcePriv(uid)||!!((d.prof[uid]||{}).priv);
/* 私人帳號：只有追蹤他的人看得到（11/12：管理員也一樣，不再例外；出道後的舊帳號也照這個規則藏起來） */
const snCanSee=(d,uid)=>{ const me=snMeId(); return uid===me||!snPriv(d,uid)||snFol(d,me).includes(uid); };
const snReqd=(d,uid)=>((d.req||{})[uid]||[]).includes(snMeId());
const snFollowers=(d,uid)=>Object.keys(d.fol).filter(k=>(d.fol[k]||[]).includes(uid)).length+(typeof isNpcM==="function"&&String(uid).startsWith("m:")&&isNpcM(String(uid).slice(2))?nlSnFol(uid):0);
const snLikes=(d,p)=>(d.likes[p.id]||[]).length+(p.npc?p.base||0:0);
/* 跟 IG 一樣：帳號下面不放本名；沒追蹤的人才出現「為你推薦」＋追蹤 */
const snSugg=(d,uid)=>{ const me=snMeId(); return uid!==me&&!String(uid).startsWith("o:")&&!snFol(d,me).includes(uid); };
/* 「誰誰誰和其他 N 人都說讚」（N 跟愛心旁的數字對得起來）＋最多 3 個頭貼（優先顯示你追蹤的人） */
/* 轉發過這則的人（照 IG：照片左下角圓頭貼＋紫色轉發小章，最多兩個，追蹤中的優先） */
const snRpWho=(d,p)=>Object.keys(d.rp||{}).filter(uid=>uid!==p.uid&&(d.rp[uid]||[]).some(x=>x.id===p.id)&&snUser(uid));
const snRpN=(d,p)=>snRpWho(d,p).length;
function snRpAvs(d,p){ const fol=snFol(d,snMeId()), L=snRpWho(d,p).sort((a,b)=>(fol.includes(b)?1:0)-(fol.includes(a)?1:0)).slice(0,2); if(!L.length) return "";
  return `<div class="sn-rpav">${L.map(uid=>`<button class="sn-rpa" data-a="snsGo" data-v="profile" data-id="${uid}" aria-label="${esc(snUser(uid).u)} 已轉發">${snAv(snUser(uid),43)}<i>${si("repost")}</i></button>`).join("")}</div>`; }
function snLikedBy(d,p){ const me=snMeId(), L=(d.likes[p.id]||[]).filter(x=>x!==me&&snUser(x)); if(!L.length) return "";   /* 11/30 跟 IG 一樣：「誰說讚」不會寫自己；自己按讚不會多一行把內文往下推 */ const fol=snFol(d,snMeId()), S2=[...L.filter(x=>fol.includes(x)),...L.filter(x=>!fol.includes(x))].slice(0,3), u0=snUser(S2[0]);
  return `<p class="sn-lb" data-a="snLikers" data-id="${p.id}" role="button"><span class="sn-lbav">${S2.map(x=>snAv(snUser(x),20)).join("")}</span><span><b>${esc(u0.u)}</b>${snLikes(d,p)>1?`和其他 ${fmt(snLikes(d,p)-1)} 人都說讚`:" 說讚"}</span></p>`; }
/* 說明文字：#標籤、@帳號 可以點 */
/* 已經是 HTML 的文字（翻譯外框）：只把 @帳號、#標籤 變成可以點的 */
/* 11/18：藝人投稿 → 公司帳號照抄（空格、換行都一樣）。開頭已經寫了 [藝名] 就不再加；最後自動帶藝名 hashtag */
function snSubCap(nm,cap){ const t=String(cap||"").replace(/\s+$/,""), tg="#"+String(nm||"").replace(/\s+/g,""), rx=new RegExp("^\\s*\\[\\s*"+String(nm||"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*\\]","i");
  const head=!nm||rx.test(t)?t:(t?`[${nm}] ${t}`:`[${nm}]`); return nm&&!head.toLowerCase().includes(tg.toLowerCase())?`${head}\n\n${tg}`:head; }
function snRichH(h){ return String(h||"").replace(/(^|[\s>])@([a-z0-9._]{2,30})/gi,(m,p,hd)=>`${p}<button class="sn-lnk" data-a="snAtGo" data-v="${hd.toLowerCase()}">@${hd}</button>`); }
function snRich(t){ return esc(t||"").replace(/(^|[\s>])([#＃][^\s#＃@.,，。!！?？]{1,30})|(^|[\s>])@([a-z0-9._]{2,30})/gi,(m,p1,tag,p2,h)=>tag?`${p1}<button class="sn-lnk" data-a="snTagGo" data-v="${esc(tag.slice(1).toLowerCase())}">${tag}</button>`:`${p2}<button class="sn-lnk" data-a="snAtGo" data-v="${h.toLowerCase()}">@${h}</button>`); }
const snTagsOf=p=>((p.cap||"").match(/[#＃][^\s#＃@.,，。!！?？]{1,30}/g)||[]).map(x=>x.slice(1).toLowerCase());
/* 沒有頭貼：跟 IG 一樣用灰色人形，不再用漸層＋字母 */
const SN_DFAV='<svg class="sn-dfav" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15.6" r="7.4"/><path d="M4.8 38.5c1.6-8.6 7.7-13.2 15.2-13.2s13.6 4.6 15.2 13.2z"/></svg>';
const snAv=(u,sz=32,ring=false,seen=false,cf=false)=>{ if(!u) return ""; const im=u.av?`<span class="av-img av-bgi" style="background-image:url('${u.av}')"></span>`:"", has=!!im;
  const fx=u.mid&&sz>=28&&typeof vsFx==="function"?vsFx(u.mid):null;   /* 12/2 綜藝的金冠／懲罰雞冠（3 天） */
  return `<span class="sn-av ${ring?"ring":""} ${seen?"seen":""} ${ring&&cf&&!seen?"cf":""} ${fx?"vfx-av fx-"+fx.k:""}" style="--s:${sz}px">${has?`<i class="dflt">${SN_DFAV}${im}</i>`:`<i class="dflt">${SN_DFAV}</i>`}${fx?vsFxHtml(fx,sz>=64):""}</span>`; };
const snPic=(seed,g,cls="")=>`<span class="sn-pic ${cls}" style="background:${grad((g||0)+(strHash(String(seed))%5))}"></span>`;
const snIsVid=p=>!!(p&&p.media&&p.media.some(m=>m.type==="video"));
/* 照片／影片比例跟 IG 一樣：照第一張的原比例，最寬 1.91:1、最高 4:5（MV 這種 16:9 不會被裁成直的） */
const SN_AR={}, snArClamp=r=>Math.max(.8,Math.min(1.91,r));
function snArStyle(p){ if(p.ar) return ` data-far="1" style="aspect-ratio:${p.ar}"`; const m=p.media&&p.media[0]; if(!m||m.type==="html") return ""; const k=m.mid||m.url, r=SN_AR[k]||(m.w&&m.h?snArClamp(m.w/m.h):0); return r&&Math.abs(r-.8)>.01?` style="aspect-ratio:${r.toFixed(4)}"`:""; }
function snArSeen(el,w,h){ try{ if(!w||!h) return; const sl=el.closest(".sn-sl"), car=el.closest(".sn-car"); if(!sl||!car||car.firstElementChild!==sl) return; if(car.dataset.far) return;   /* 貼文自己指定比例（選秀官方帳號 3:4）就不要被影片尺寸改掉 */ const k=el.dataset.vmid||el.dataset.mid||el.getAttribute("src"), r=snArClamp(w/h); if(k) SN_AR[k]=r;
  const cur=parseFloat(car.style.aspectRatio)||.8; if(Math.abs(cur-r)<.01) return; const sn=car.closest(".sn"), b0=car.getBoundingClientRect(), h0=b0.height; car.style.aspectRatio=r.toFixed(4); const dh=car.getBoundingClientRect().height-h0;
  if(sn&&dh&&b0.bottom<=(sn.getBoundingClientRect().top+60)) sn.scrollTop+=dh; }catch(e){} }   /* 比例改了：如果這則在畫面上面（已經滑過去），把捲動位置一起補回去，畫面才不會跳 */
document.addEventListener("load",e=>{ const el=e.target; if(el&&el.tagName==="IMG"&&el.classList.contains("sn-img")) snArSeen(el,el.naturalWidth,el.naturalHeight); },true);
document.addEventListener("loadedmetadata",e=>{ const el=e.target; if(el&&el.tagName==="VIDEO"&&el.classList.contains("sn-vid")) snArSeen(el,el.videoWidth,el.videoHeight); },true);
const snMedia=(p,u,i)=>{ const m=p.media&&p.media[i]; if(!m) return snPic(p.pics?p.pics[i]:p.id+i,u?u.g:0,"fill"); if(m.type==="html") return `<div class="snof-h">${m.h}</div>`; if(m.url&&m.type!=="video") return `<img class="sn-img" src="${esc(m.url)}" alt="" loading="lazy">`;
  if(m.type==="video"&&m.url) return `<video class="sn-img sn-vid" data-vmid="U|${esc(m.url)}" ${m.pu?`poster="${esc(m.pu)}"`:""} ${m.st?`style="${esc(m.st)}"`:""} muted playsinline webkit-playsinline loop preload="none"></video><button class="sn-snd" data-a="snSnd" aria-label="聲音">${snSndIc()}</button>`;   /* 11/25 舞台影片跟一般貼文的影片走同一套（下載一次就存在手機，之後秒開） */
  if(m.type==="video") return `<video class="sn-img sn-vid" data-vmid="${m.mid}" data-pmid="${m.poster||""}" muted playsinline webkit-playsinline loop preload="none"></video><button class="sn-snd" data-a="snSnd" aria-label="聲音">${snSndIc()}</button>`;
  return `<img class="sn-img" data-mid="${m.mid}" alt="">`; };
/* 格子裡的小圖：影片用封面，右上角放 Reels 圖示 */
const snAlbSongs=()=>{ try{ const s=session()||{}, gid=(MEMBERS[s.member]||{}).group, L=(getMShow().songs||[]).filter(x=>x&&x.title&&!x.demo&&groupOf(x.gid)); return isAdminAcct()?L:L.filter(x=>x.gid===gid); }catch(e){ return []; } };
const snAlbTitle=a=>{ try{ const x=a.sid&&songOf(a.sid); return (x&&x.title)||a.title||""; }catch(e){ return a.title||""; } };   /* 歌名改了跟著變 */
const snThumb=(p,u)=>{ if(p.alb) return `<div class="sn-cdth">${cdBox(p.alb.gid,snAlbTitle(p.alb),{sm:1})}</div>`; const m=p.media&&p.media[0]; if(m&&m.type==="html") return `<div class="snof-h mini"><div class="snof-sc">${m.h}</div></div>`; if(m&&m.type==="video"&&m.url&&m.pu) return `<img class="sn-img" src="${esc(m.pu)}" alt="" style="${esc(m.st||"")}">`; if(m&&m.type==="video"&&m.url) return `<video class="sn-img" ${m.pu?`poster="${esc(m.pu)}"`:""} src="${esc(m.url)}#t=1" ${m.st?`style="${esc(m.st)}"`:""} muted playsinline webkit-playsinline preload="metadata"></video><i class="sn-ri">${si("reels2","sm")}</i>`; if(m&&m.type==="video") return `<img class="sn-img" data-mid="${m.poster||""}" alt=""><i class="sn-ri">${si("reels2","sm")}</i>`; return snMedia(p,u,0)+(snCount(p)>1?`<i class="sn-ri">${si("carousel")}</i>`:""); };
const snCount=p=>p.media?p.media.length:(p.pics||[1]).length;
/* 被 @／被標註的人收到通知（粉絲帳號＝鈴鐺通知；藝人帳號＝藝人端鈴鐺從限動／貼文資料算出來） */
function snMentNotify(ids,what){ const me=snMeId(), u=snUser(me)||{}, who=u.u||u.name||"有人"; [...new Set(ids||[])].filter(id=>id&&id!==me).forEach(id=>{ if(String(id).startsWith("u:")) feedPush({kind:"core",self:true,text:`${who} ${what}`},"u:"+id.slice(2)); }); }
const snStDel=s=>{ const o={...s,ts:0,del:Date.now(),ots:s.ts}; return o; };   /* 刪掉時內容留著（14 天內管理員還能在「限動紀錄」救回來）；ts=0 舊版 App 也當成過期 */
/* 刪貼文：拿掉，同時留一個「已刪除」記號（別支手機才不會又合併回來） */
const snPDel=(d,pred,by)=>{ const gone=d.posts.filter(pred), now=Date.now(); d.posts=[...d.posts.filter(x=>!pred(x)),...gone.map(p=>({...p,ots:p.ts,ts:0,del:now,by:by||snMeId()}))]; return gone.length; };   /* 刪掉的貼文：內容留 14 天、記下是誰刪的，管理員可以在「SNS 刪除紀錄」救回來 */   /* 刪掉的限動：留一個記號，別支手機才不會又把它合併回來 */
function snActiveStories(d){ const lim=Date.now()-864e5, me=snMeId(); return d.stories.filter(s=>!s.del&&s.ts>lim&&snCanSee(d,s.uid)&&(!s.cf||s.uid===me||((d.cf||{})[s.uid]||[]).includes(me))); }
const snStoryCf=(d,uid)=>snActiveStories(d).some(s=>s.uid===uid&&s.cf);
function snHasStory(d,uid){ return snActiveStories(d).some(s=>s.uid===uid); }
function snStorySeen(d,uid){ const me=snMeId(), st=snActiveStories(d).filter(s=>s.uid===uid); return st.length&&st.every(s=>((d.seen[me]||{})[s.id])); }
const snTabs=(p)=>{ const me=snMeId(), un=dmThreads().filter(x=>{ const l=x.t[x.t.length-1]; return l.from!==me&&!l.read; }).length;
  /* 跟 App 的導覽列同一套：液態玻璃鏡片、按住左右拖切換 */
  const K=["home","reels","dm","explore","profile"], cur=p==="thread"?"dm":p==="profile"&&route().id?"":p, i=K.indexOf(cur), f=NAVP.sns; if(i>=0) NAVP.sns=i; const go=i>=0&&f!=null&&f!==i&&navTapped();
  return `<nav class="nav sn-nav2" aria-label="SNS 選單"><div class="nav-in" style="--n:5">${i>=0?`<span class="nav-lens ${go?"go":""}" style="--i:${i};--f:${go?f:i}" aria-hidden="true"></span>`:""}${[["home","home"],["reels","reels2"],["dm","send"],["explore","search"]].map(([k,ic])=>`<button class="nav-btn ${cur===k?"on":""}" data-a="snsGo" data-v="${k}" aria-label="${k}"><span class="nav-ico">${si(ic)}${k==="dm"&&un?`<span class="nbadge">${un>99?"99+":un}</span>`:""}</span></button>`).join("")}<button class="nav-btn ${cur==="profile"?"on":""}" data-a="snsGo" data-v="profile" aria-label="個人檔案"><span class="nav-ico">${snAv(snUser(snMeId()),26,cur==="profile")}</span></button></div></nav>`; };
/* 公司官方帳號追蹤自己旗下（已開通 SNS）的藝人；藝人也追蹤自己的公司 */
function snCoFol(d){ try{ let ch=false; Object.keys(MEMBERS).forEach(mid=>{ const m=MEMBERS[mid]; if(!m||m.official||snLockOf(mid)) return; const cid=ofCoId(coOfGid(m.group)); if(!cid||!snUser(cid)) return; const aid="m:"+mid;
    const C=d.fol[cid]=d.fol[cid]||[]; if(!C.includes(aid)){ C.push(aid); ch=true; } const A=d.fol[aid]=d.fol[aid]||[]; if(!A.includes(cid)){ A.push(cid); ch=true; } });
  if(ch) snSave(d); }catch(e){} }
function viewSns(p,id){ snSeed(); snOfSync(); const d=snDB(); snCoFol(d);
  const body=p==="explore"?snExplore(d):p==="reels"?snReels(d,id):p==="profile"?snProfile(d,id):p==="new"?snNew(d):p==="dm"?snDmList(d):p==="thread"?snThread(d,id):p==="notif"?snNotif(d):p==="post"?snPostPage(d,id):p==="edit"?snEdit(d):p==="tag"?snTagPage(d,id):p==="cf"?snCfPage(d):p==="sug"?snSugPage(d):p==="scout"?snScoutPage(d):p==="fl"?snFlPage(d,id):snHome(d);
  return `<div class="sn ${p==="reels"?"dark":""}">${body}${["new","thread","notif","edit","scout","cf","sug","post"].includes(p)||(p==="reels"&&ui.snReelOne&&ui.snReelOne===id)?"":snTabs(p)}</div>`; }
const snRp=(d,uid)=>d.rp&&d.rp[uid]||[];
const snN=n=>n?fmtW(n).replace(" 萬","萬"):"";   /* IG 的數字：0 不顯示、1,059、2.5萬 */

/* 標註的人（照 IG）：平常只在照片左下角放一個人像小圖示，點了才在照片上跳出黑色名牌，點名牌去他的個人檔案 */
/* 11/24 照 IG：外語貼文下面「查看翻譯」，按了內文直接換成中文，按鈕變「查看原文」。虛擬歌手用自帶的翻譯，其他人的外語貼文自動翻 */
function snCapHtml(p,u){ const by=p.by&&(p.uid==="o:pd"||p.uid==="o:pdg")?snUser(p.by):null; let bn=by?(by.name||by.u):""; if(by){ try{ const em=String(p.by).replace(/^u:/,"").toLowerCase(), e=svEntries().find(x=>String(x.email||"").toLowerCase()===em); if(e&&e.name) bn=e.name; }catch(e){} } const byH=by?`<p class="sn-by">✍️ ${esc(bn)}</p>`:"";   /* 11/30 官方帳號的署名用選秀報名時填的名字，不是帳號暱稱 */ if(!p.cap) return byH; return snCapHtml0(p,u)+byH; }
function snCapHtml0(p,u){ const k="sn:"+p.id; let z="";
  try{ z=p.npc?(p.capZ&&p.capZ!==p.cap?p.capZ:""):(anyLang(p.cap)?(cmTrGet(k)||(trNeedT(k,p.cap),"")):""); }catch(e){}
  const on=!!z&&!(ui.nlCapTr&&ui.nlCapTr[p.id]);   /* 12/21 修改清單：外語／多語貼文預設先給好讀的中文，按「查看原文」才看英、韓、日、丹麥語原文（原文不刪） */
  return `<p><b>${esc(u.u)}</b> ${on?esc(z):snRich(p.cap)}</p>${z?`<button class="sn-more" data-a="nlCapTr" data-v="${p.id}">${on?"查看原文":"查看翻譯"}</button>`:""}`; }
function snTagsHtml(p){ if(!(p.tags||[]).length) return ""; const T=(p.tags||[]).filter(id=>!(p.tagPos||{})[id]).map(snUser).filter(Boolean);   /* 有位置的名牌畫在那張照片上（snSlTags）；舊貼文沒有位置的才自動排 */ 
  return `<button class="sn-tagi" data-a="snTagTg" data-id="${p.id}" aria-label="標註的人">${si("user","sm")}</button>${!T.length?"":`<div class="sn-tagl">${T.map((x,i)=>{ const h=strHash(p.id+x.id), l=26+h%48, t=Math.round(22+(i+.5)*(58/T.length)-3+((h>>>8)%7)); return `<button class="sn-tagb" style="left:${l}%;top:${t}%" data-a="snsGo" data-v="profile" data-id="${x.id}">${esc(x.u)}</button>`; }).join("")}</div>`}`; }
function snPostCard(d,p,by){ const u=snUser(p.uid); if(!u||p._gone) return ""; if(p.pdStage) svPdSeen(p.id); const me=snMeId(), liked=(d.likes[p.id]||[]).includes(me), saved=(d.saved[me]||[]).includes(p.id), rpd=snRp(d,me).some(x=>x.id===p.id), n=snCount(p), cms=d.cms[p.id]||[], bu=by&&snUser(by);
  return `<article class="sn-post" id="snp-${p.id}" ${p.mus&&p.mus.mid?`data-mus="${esc(p.mus.mid)}" data-pid="${p.id}"`:""}>${bu?`<div class="sn-rpby">${si("repost","sm")}<b>${esc(bu.id===me?"你":bu.u)}</b> 已轉發</div>`:""}<header><button class="sn-hu" data-a="snsGo" data-v="profile" data-id="${u.id}">${snAv(u,38,snHasStory(d,u.id),snStorySeen(d,u.id))}<span class="sn-pu"><b>${esc(u.u)}${u.ver?`${SN_VER}`:""}</b>${p.mus&&p.mus.mid?`<small>${snMusTag(p.mus,"p:"+p.id,p.uid)}</small>`:p.loc?`<small>${esc(p.loc)}</small>`:snSugg(d,u.id)?`<small>為你推薦</small>`:""}</span></button>${snSugg(d,u.id)?`<button class="sn-fb" data-a="snFollow" data-v="${u.id}">追蹤</button>`:""}<button class="sn-ib sn-pm" data-a="snMore" data-id="${p.id}" aria-label="更多">${si("menu2")}</button></header>
    <div class="sn-media${p.alb?" sn-cdm":""}">${p.alb?cdBox(p.alb.gid,snAlbTitle(p.alb)):`<div class="sn-car" data-a="snTap" data-id="${p.id}"${snArStyle(p)}>${Array.from({length:n},(_,i)=>`<div class="sn-sl">${snMedia(p,u,i)}${snSlTags(p,i)}</div>`).join("")}</div>`}${n>1?`<em class="sn-cnt">1/${n}</em>`:""}<i class="sn-heart">${si("heart")}</i>${snRpAvs(d,p)}${snTagsHtml(p)}${p.mus&&p.mus.mid?`<button class="sn-mbtn" data-a="snMusTg" data-k="p:${p.id}" data-v="${esc(p.mus.mid)}" aria-label="聲音"><i class="off">${si("mute","sm")}</i><i class="onn">${si("sound","sm")}</i></button>`:""}</div>
    ${n>1?snDotsHtml(n):""}
    <div class="sn-acts"><button class="${liked?"liked":""}" data-a="snLike" data-id="${p.id}" aria-label="讚">${si("heart")}<b>${snN(snLikes(d,p))}</b></button><button data-a="snCm" data-id="${p.id}" aria-label="留言">${si("chat")}${cms.length?`<b>${snN(cms.length)}</b>`:""}</button><button data-a="snShare" data-id="${p.id}" aria-label="分享">${si("send")}</button><span class="sn-sp"></span><button class="${saved?"saved":""}" data-a="snSaveP" data-id="${p.id}" aria-label="收藏">${si("save")}</button></div>
    <div class="sn-meta">${snLikedBy(d,p)}${snCapHtml(p,u)}${cms.length?`<button class="sn-more" data-a="snCm" data-id="${p.id}">查看全部 ${fmt(cms.length)} 則留言</button>`:""}<small>${snsAgo(p.ts)}</small></div></article>`; }

function snHome(d){ snFolFix(d); const me=snMeId(), fol=snFol(d,me), U=snUser(me), mode=ui.snFeed||"all";
  const items=d.posts.filter(p=>(p.npc?(fol.includes(p.uid)||p.uid==="o:pd"):(mode==="all"||p.uid===me||fol.includes(p.uid)))&&snCanSee(d,p.uid)).map(p=>({p,ts:p.ts}));
  [].forEach(uid=>snRp(d,uid).forEach(x=>{ const p=d.posts.find(y=>y.id===x.id); if(p&&p.uid!==uid&&snCanSee(d,p.uid)&&snCanSee(d,uid)) items.push({p,by:uid,ts:x.ts}); }));
  items.sort((a,b)=>b.ts-a.ts);
  const sids=[...new Set(snActiveStories(d).filter(s=>s.uid!==me&&fol.includes(s.uid)).sort((a,b)=>b.ts-a.ts).map(s=>s.uid))].sort((a,b)=>snStorySeen(d,a)-snStorySeen(d,b));
  const nt=snNotifList(d).filter(x=>x.ts>((d.ntSeen||{})[me]||0)).length+((d.req||{})[me]||[]).length;
  return `<header class="sn-top"><button class="sn-ib" data-a="snsExit" aria-label="離開">${si("back")}</button><button class="sn-ib sn-tic" data-a="snCreate" aria-label="新增">${si("plusL")}</button><button class="sn-logo sn-feedsw" data-a="snFeedSw">${SNS_NAME}${si("chev","sm")}</button><button class="sn-ib sn-tic" data-a="snsGo" data-v="notif" aria-label="通知">${si("heartL")}${nt?`<i class="sn-dot2"></i>`:""}</button></header>
    ${mode==="following"?`<div class="sn-fmode">追蹤中</div>`:""}
    <div class="sn-stories"><button class="sn-st me" data-a="${snHasStory(d,me)?"snStory":"snsGo"}" data-v="${snHasStory(d,me)?me:"new"}" data-id="${snHasStory(d,me)?me:"story"}">${snAv(U,62,snHasStory(d,me),snStorySeen(d,me))}${snHasStory(d,me)?"":`<span class="sn-add">${si("plusP")}</span>`}<small>你的限時動態</small></button>${sids.map(id=>{ const u=snUser(id); return u?`<button class="sn-st" data-a="snStory" data-v="${id}">${snAv(u,62,true,snStorySeen(d,id),snStoryCf(d,id))}<small>${esc(u.u)}</small></button>`:""; }).join("")}</div>
    <main class="sn-feed">${(()=>{ const sg=snSuggest(d), row=sg.length?`<section class="sn-sug"><div class="sn-sugh"><b>為你推薦</b><button data-a="snsGo" data-v="sug">查看全部</button></div><div class="sn-sugl">${sg.map(id=>snSugCard(d,id)).join("")}</div></section>`:"";
      if(!items.length) return `<div class="sn-empty sn-welc"><span>${si("cam")}</span><b>還沒有動態</b><p>追蹤帳號後，他們分享的相片和影片會出現在這裡。</p></div>`+row; ui.snFeedIt=items; const FN=Math.max(15,ui.snFN||15), h=items.slice(0,FN).map(x=>snPostCard(d,x.p,x.by)); h.splice(Math.min(2,h.length),0,row); return h.join("")+(items.length>FN?`<div class="sn-fmore" data-n="${FN}"></div>`:""); })()}</main>`; }

/* 貼文頁（照 IG：從個人檔案點進來）：標題「貼文」＋帳號，列出他全部的貼文，畫面停在點的那則；往上滑是比較新的、往下是比較舊的 */
function snPostPage(d,id){ let p=d.posts.find(x=>x.id===id); if(p&&!snCanSee(d,p.uid)) p=null; const u=p&&snUser(p.uid);
  const L=p?d.posts.filter(x=>x.uid===p.uid&&!x._gone&&snCanSee(d,x.uid)).sort((a,b)=>(b.ts||0)-(a.ts||0)):[];   /* 他全部的貼文（新到舊），畫面停在點的那則 */
  if(p&&!L.some(x=>x.id===p.id)) L.unshift(p);
  return `<header class="sn-top sn-pvh"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><div class="sn-pvt"><b>貼文</b>${u?`<small>${esc(u.u)}</small>`:""}</div><span class="sn-ib" aria-hidden="true"></span></header><main class="sn-feed sn-pvf">${p?L.map(x=>snPostCard(d,x)).join(""):`<div class="sn-empty"><b>這則貼文已刪除</b></div>`}</main>`; }
function snExplore(d){ const q=nz((ui.snQ||"").trim()), me=snMeId();
  if(/^[#＃]/.test(q)){ const k=q.slice(1), cnt={}; d.posts.forEach(p=>{ if(snPriv(d,p.uid)&&!snCanSee(d,p.uid)) return; snTagsOf(p).forEach(t=>{ if(t.includes(k)) cnt[t]=(cnt[t]||0)+1; }); });
    const T=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,30);
    return `<header class="sn-top"><label class="sn-q">${si("search")}<input id="snQ" placeholder="搜尋" autocomplete="off" value="${esc(ui.snQ||"")}"></label></header><main class="sn-ul">${T.length?T.map(([t,n])=>`<button class="sn-ur" data-a="snTagGo" data-v="${esc(t)}"><span class="sn-hash">#</span><span><b>#${esc(t)}</b><small>${fmt(n)} 則貼文</small></span></button>`).join(""):`<p class="sn-none">找不到「${esc(q)}」</p>`}</main>`; }
  const hits=q?snAllUsers().filter(u=>u.id!==me&&(nz(u.u).includes(q)||nz(u.name).includes(q))):[];
  const rec=q?[]:snRecent().map(snUser).filter(Boolean);
  const P=d.posts.filter(p=>p.uid!==me&&!snPriv(d,p.uid)).sort((a,b)=>snLikes(d,b)-snLikes(d,a));
  return `<header class="sn-top"><label class="sn-q">${si("search")}<input id="snQ" placeholder="搜尋" autocomplete="off" value="${esc(ui.snQ||"")}"></label></header>
    ${q?`<main class="sn-ul">${hits.length?hits.map(u=>`<button class="sn-ur" data-a="snsGo" data-v="profile" data-id="${u.id}" data-rec="1">${snAv(u,44)}<span><b>${esc(u.u)}${u.ver?`${SN_VER}`:""}</b><small>${esc(u.name)}</small></span></button>`).join(""):`<p class="sn-none">找不到「${esc(q)}」</p>`}</main>`
      :`${rec.length?`<div class="sn-rec"><div class="sn-rech"><b>最近搜尋</b><button data-a="snRecX">全部清除</button></div><div class="sn-recl">${rec.map(u=>`<button data-a="snsGo" data-v="profile" data-id="${u.id}">${snAv(u,52)}<small>${esc(u.u)}</small></button>`).join("")}</div></div>`:""}<main class="sn-grid ex">${P.map((p,i)=>{ const u=snUser(p.uid); return `<button class="${i%10===2?"tall":""}" data-a="snsGo" data-v="post" data-id="${p.id}">${snThumb(p,u)}</button>`; }).join("")}</main>`}`; }
/* 興趣分數：有興趣 ＋、沒興趣 －（作者、#標籤都算），追蹤的人加一點，新的加一點 */
function snScore(d,p){ const me=snMeId(), I=(d.intr||{})[me]||{}, U=I.u||{}, T=I.t||{}; let s=(p.ts-Date.now())/36e5/24; s+=(U[p.uid]||0)*3; snTagsOf(p).forEach(t=>{ s+=(T[t]||0)*2; }); if(snFol(d,me).includes(p.uid)) s+=1; s+=Math.min(3,snLikes(d,p)/10); return s; }
function snReels(d,id){ const me=snMeId(), I=(d.intr||{})[me]||{}, no=new Set(I.no||[]), V=d.posts.filter(p=>snIsVid(p)&&snCanSee(d,p.uid)&&(!no.has(p.id)||p.id===id)).sort((a,b)=>snScore(d,b)-snScore(d,a)), i0=id?V.findIndex(p=>p.id===id):-1, P=i0>0?V.slice(i0).concat(V.slice(0,i0)):V;
  const fr=ui.snRf==="fr", fo=snFol(d,me); if(fr) P.splice(0,P.length,...P.filter(p=>fo.includes(p.uid)));
  const one=!!id&&ui.snReelOne===id;
  const tabs=`<nav class="sn-rtab"><button class="${fr?"":"on"}" data-a="snRf" data-v="">Reel</button><button class="${fr?"on":""}" data-a="snRf" data-v="fr">朋友<span class="sn-rfav">${[...new Set(V.filter(p=>fo.includes(p.uid)).map(p=>p.uid))].slice(0,3).map(x=>snAv(snUser(x),18)).join("")}</span></button></nav>`;
  /* 從動態點進來（跟 IG 一樣）：左上返回＋Reel／朋友、沒有底部選單、最下面一條「留言……」，影片在它上面 */
  return one?`<header class="sn-top clear sn-r1h"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button>${tabs}<span class="sn-sp"></span></header>`+snReelsMain(d,P,me,one)+`<div class="sn-rcbar"><button data-a="snRcBar">留言……</button></div>`:`<header class="sn-top clear"><nav class="sn-rtab"><button class="${fr?"":"on"}" data-a="snRf" data-v="">Reels</button><button class="${fr?"on":""}" data-a="snRf" data-v="fr">朋友<span class="sn-rfav">${[...new Set(V.filter(p=>fo.includes(p.uid)).map(p=>p.uid))].slice(0,3).map(x=>snAv(snUser(x),18)).join("")}</span></button></nav><span class="sn-sp"></span><button class="sn-ib" data-a="snsGo" data-v="new" aria-label="新增">${si("cam")}</button></header>`+snReelsMain(d,P,me,false); }
addEventListener("hashchange",()=>{ try{ const r=route(); if(!(r.sub==="sns"&&r.p==="reels")) ui.snReelOne=null; }catch(e){} });
/* Reels 帳號旁的按鈕（照 IG）：沒追蹤＝「追蹤」框；在這支影片按了追蹤＝「追蹤中」框；滑走再回來＝不顯示 */
const SN_RFJ={};
const snRfBtn=(uid,pid,fo,me)=>uid===me?"":!fo?`<button class="sn-rfb" data-a="snRfFo" data-v="${uid}" data-p="${pid}">追蹤</button>`:SN_RFJ[pid]?`<button class="sn-rfb on" data-a="snRfFo" data-v="${uid}" data-p="${pid}">追蹤中</button>`:"";
function snRfSync(){ document.querySelectorAll(".sn-reel1").forEach(sec=>{ const b=sec.querySelector(".sn-rfb"), hu=sec.querySelector(".sn-rbu .sn-hu"); if(!hu) return; const uid=hu.dataset.id, pid=(sec.querySelector(".sn-rr [data-id]")||{}).dataset?.id||"";
  const d=snDB(), me=snMeId(), fo=snFol(d,me).includes(uid), h=snRfBtn(uid,pid,fo,me); if(b) b.remove(); if(h) hu.insertAdjacentHTML("afterend",h); }); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="snRfFo"]'); if(!t) return; e.stopImmediatePropagation(); e.preventDefault();
  const d=snDB(), me=snMeId(), L=snFol(d,me), v=t.dataset.v, pid=t.dataset.p, i=L.indexOf(v); d.req=d.req||{};
  if(i<0&&snPriv(d,v)){ const R=d.req[v]=d.req[v]||[], j=R.indexOf(me); if(j>=0) R.splice(j,1); else R.push(me); snSave(d); t.textContent=j>=0?"追蹤":"已要求"; return; }
  if(i>=0){ L.splice(i,1); delete SN_RFJ[pid]; } else { L.push(v); ((d.folAt=d.folAt||{})[me]=d.folAt[me]||{})[v]=Date.now(); SN_RFJ[pid]=1; }
  (d.folTs=d.folTs||{})[me]=Date.now(); snSave(d); snRfSync(); },true);   /* 不整頁重畫：Reels 不會跳回第一支 */
/* 滑到別支影片：剛剛按的「追蹤中」收起來，回來就跟 IG 一樣只剩頭貼和名字 */
document.addEventListener("scroll",e=>{ const r=e.target; if(!(r&&r.classList&&r.classList.contains("sn-reels"))) return; const h=r.clientHeight||1, k=Math.round(r.scrollTop/h); if(r._rk===k) return; r._rk=k;
  const secs=[...r.querySelectorAll(".sn-reel1")], cur=secs[k]; let ch=false; secs.forEach(sec=>{ if(sec===cur) return; const pid=(sec.querySelector(".sn-rr [data-id]")||{}).dataset?.id; if(pid&&SN_RFJ[pid]){ delete SN_RFJ[pid]; ch=true; } }); if(ch) snRfSync(); },true);
function snReelsMain(d,P,me,one){ return `
    <main class="sn-reels${one?" one":""}">${P.length?"":`<div class="sn-empty"><span>${si("reels2")}</span><b>還沒有 Reels</b><button data-a="snNewP" data-v="post">上傳影片</button></div>`}${P.map(p=>{ const u=snUser(p.uid); if(!u) return ""; const liked=(d.likes[p.id]||[]).includes(me), fo=snFol(d,me).includes(u.id);
      return `<section class="sn-reel1"><div class="sn-rbg" data-a="snTap" data-id="${p.id}">${snMedia(p,u,0)}</div><i class="sn-heart">${si("heart")}</i>
        <div class="sn-rr">${(()=>{ const rpN=Object.values(d.rp||{}).filter(L=>(L||[]).some(x=>x.id===p.id)).length, rpd=snRp(d,me).some(x=>x.id===p.id), svN=Object.values(d.saved||{}).filter(L=>(L||[]).includes(p.id)).length, sv=(d.saved[me]||[]).includes(p.id);
          return `<button class="${liked?"liked":""}" data-a="snLike" data-id="${p.id}">${si("heart")}<small>${snN(snLikes(d,p))}</small></button><button data-a="snCm" data-id="${p.id}">${si("chat")}<small>${snN((d.cms[p.id]||[]).length)}</small></button><button data-a="snShare" data-id="${p.id}">${si("send")}</button><button class="${sv?"saved":""}" data-a="snSaveP" data-id="${p.id}">${si("save")}<small>${snN(svN)}</small></button><button data-a="snMore" data-id="${p.id}" aria-label="更多">${si("more2")}</button>`; })()}</div>
        <div class="sn-prog" data-id="${p.id}"><i></i></div><em class="sn-2x">2 倍速 ${si("ff","sm")}</em>
        <div class="sn-rb"><span class="sn-rbu"><button class="sn-hu" data-a="snsGo" data-v="profile" data-id="${u.id}">${snAv(u,34,snHasStory(d,u.id),snStorySeen(d,u.id))}<b>${esc(u.u)}${u.ver?SN_VER:""}</b></button>${snRfBtn(u.id,p.id,fo,me)}</span>${p.cap?`<p class="sn-rcap" data-a="snRcap" data-id="${p.id}">${esc(p.cap)}</p>`:""}<small>${si("music","sm")} ${esc(u.u)}・原創音訊</small></div>${one?`<button class="sn-r1c" data-a="snCm" data-id="${p.id}">留言……</button>`:""}</section>`; }).join("")}</main>`; }
function snHls(d,uid){ return ((d.hl||{})[uid]||[]).filter(h=>h&&h.items&&h.items.length); }
/* 限時動態／精選的小圖：照片、或分享的貼文的第一張 */
function snStThumb(d,s,g){ if(s.vid&&s.vid.poster) return `<img class="sn-img" data-mid="${s.vid.poster}" alt="">`; if(s.mid&&!s.vid) return `<img class="sn-img" data-mid="${s.mid}" alt="">`; if(s.post){ const p=d.posts.find(x=>x.id===s.post); if(p&&p.media&&p.media[0]) return `<img class="sn-img" data-mid="${p.media[0].poster||p.media[0].mid}" alt="">`; } return snPic(s.pic||s.id,g,"fill"); }
function snProfile(d,id){ { const me0=snMeId(), u0=snUser(id||me0); if(u0&&u0.mid&&u0.id!==me0&&snLockOf(u0.mid)) return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><span class="sn-sp"></span></header><div class="sn-empty"><span>${si("user")}</span><b>無法查看這個帳號</b><p>這個帳號目前還沒開放。</p></div>`; }
  const me=snMeId(), u=snUser(id||me)||snUser(me), mine=u.id===me, P=d.posts.filter(x=>x.uid===u.id||(x.uid==="o:pdg"&&svPdgOf(u.id))).sort((a,b)=>b.ts-a.ts), tab=ui.snTab||"grid", fo=snFol(d,me).includes(u.id);
  const base=0;
  const colF=tab==="saved"&&mine&&ui.snColF?(((d.col||{})[me]||[]).find(c=>c.id===ui.snColF)||null):null;
  const list=tab==="reels"?P.filter(snIsVid):tab==="saved"&&mine?(colF?colF.items:(d.saved[me]||[])).map(x=>d.posts.find(p=>p.id===x)).filter(Boolean):tab==="reposts"?snRp(d,u.id).map(x=>d.posts.find(p=>p.id===x.id)).filter(Boolean):tab==="tagged"?d.posts.filter(p=>(p.tags||[]).includes(u.id)&&snCanSee(d,p.uid)).sort((a,b)=>b.ts-a.ts):P;
  const see=snCanSee(d,u.id), hls=see?snHls(d,u.id):[], lockH=`<nav class="sn-pt off" aria-hidden="true"><button class="on">${si("grid")}</button><button>${si("tag")}</button></nav><div class="sn-empty sn-lock"><span>${si("lock")}</span><b>此個人檔案不公開</b><small>追蹤此個人檔案即可查看對方的相片和影片。</small></div>`;
  const empty=tab==="reels"?`<div class="sn-empty"><span>${si("reels2")}</span><b>還沒有 Reels</b>${mine?`<button data-a="snNewP" data-v="post">上傳影片</button>`:""}</div>`:tab==="tagged"?`<div class="sn-empty"><span>${si("tag")}</span><b>${mine?"有你的相片和影片":"還沒有相片"}</b></div>`:tab==="reposts"?`<div class="sn-empty"><span>${si("repost")}</span><b>還沒有轉發</b></div>`:tab==="saved"?`<div class="sn-empty"><span>${si("save")}</span><b>還沒有收藏</b></div>`
    :mine?`<div class="sn-empty sn-first"><span>${si("cam")}</span><b>建立第一則貼文</b><p>在這個空間傳達心意。</p><button class="sn-firstb" data-a="snCreate">建立</button></div>`:`<div class="sn-empty"><span>${si("cam")}</span><b>尚無貼文</b></div>`;
  return `<header class="sn-top">${mine?`<button class="sn-ib" data-a="snsExit" aria-label="離開">${si("x")}</button><button class="sn-ib" data-a="snCreate" aria-label="新增">${si("plusP")}</button><b class="sn-un c">${snPriv(d,u.id)?`<i class="sn-lk">${si("lock","sm")}</i>`:""}${esc(u.u)}${u.ver?`${SN_VER}`:""}</b><button class="sn-ib" data-a="snMenu" aria-label="選單">${si("menu")}</button>`
      :`<button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b class="sn-un">${snPriv(d,u.id)?`<i class="sn-lk">${si("lock","sm")}</i>`:""}${esc(u.u)}${u.ver?`${SN_VER}`:""}</b><span class="sn-sp"></span>${u.id==="o:scout"&&isAdminAcct()?`<button class="sn-ib" data-a="snsGo" data-v="scout" aria-label="星探設定">${si("menu")}</button>`:isAdminAcct()&&!u.mid&&!u.npc?`<button class="sn-ib" data-a="snAdmUser" data-v="${u.id}" aria-label="管理">${si("dots")}</button>`:""}`}</header>
    <section class="sn-ph"><span class="sn-pav"><button class="sn-hu" data-a="${see&&snHasStory(d,u.id)?"snStory":""}" data-v="${u.id}" data-o="1">${snAv(u,96,snHasStory(d,u.id),snStorySeen(d,u.id),snStoryCf(d,u.id))}</button>${mine?`<button class="sn-padd" data-a="snNewP" data-v="story" aria-label="新增限時動態">${si("plusP")}</button>`:snGrpAvCan(u.id)?`<label class="sn-gav${snHasStory(d,u.id)?" st":""}" aria-label="換團體頭像"><i>${si("cam")}</i><input type="file" accept="image/*" id="snGAvIn" data-v="${u.id}"></label>`:""}</span><div class="sn-phr">${u.name?`<b class="sn-pnm">${esc(u.name)}</b>`:""}<div class="sn-stat"><span><b>${snN(P.length)||0}</b>貼文</span><button data-a="snFl" data-v="${u.id}" data-k="fol"><b>${snN(base+snFollowers(d,u.id))||0}</b>位粉絲</button><button data-a="snFl" data-v="${u.id}" data-k="ing"><b>${snN(snFol(d,u.id).length)||0}</b>追蹤中</button></div></div></section>
    <div class="sn-bio">${u.co?(u.cat===""?"":`<p class="sn-cat">${esc(u.cat||"娛樂公司")}</p>`):u.gid?`<p class="sn-cat">音樂家／樂團</p>`:u.id&&u.id.startsWith("m:")?`<p class="sn-cat">藝人</p>`:""}${u.bio?`<p>${esc(u.bio)}</p>`:""}${isAdminAcct()&&(snGrpAv(u.id)||{}).by?(()=>{ const a=snGrpAv(u.id), t=new Date(a.ts); return `<p class="sn-gavb">頭像是 ${esc(realName(a.by)||(ACCOUNTS[a.by]||{}).name||acctUser(a.by))} 換的・${t.getMonth()+1}/${t.getDate()} ${t.getHours()}:${String(t.getMinutes()).padStart(2,"0")}</p>`; })():""}${!mine?(()=>{ const mu=snFol(d,me).filter(x=>x!==u.id&&(d.fol[x]||[]).includes(u.id)).map(snUser).filter(Boolean); return mu.length?`<button class="sn-mut" data-a="snFl" data-v="${u.id}" data-k="fol"><span class="sn-lbav">${mu.slice(0,3).map(x=>snAv(x,30)).join("")}</span><span><b>${mu.slice(0,2).map(x=>esc(x.u)).join("、")}</b>${mu.length>2?`和另外 ${mu.length-2} 人`:""}都在追蹤</span></button>`:""; })():""}</div>
    <div class="sn-btns">${mine?`<button data-a="snsGo" data-v="edit">編輯個人檔案</button><button data-a="snShareMe">分享個人檔案</button><button class="sn-bi ${ui.snSugOpen===u.id?"on":""}" data-a="snSugTg" data-v="${u.id}" aria-label="探索用戶"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><circle cx="9" cy="8" r="4"/><path d="M1.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5z"/><path d="M19 8v6M16 11h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`:`<button class="${fo||snReqd(d,u.id)?"":"pri"}" data-a="snFollow" data-v="${u.id}">${fo?`追蹤中 ${si("chev","sm")}`:snReqd(d,u.id)?"已要求":"追蹤"}</button><button data-a="snsGo" data-v="thread" data-id="${u.id}">發訊息</button>`}</div>
    ${ui.snSugOpen===u.id?snSugHtml(d,"探索用戶"):""}
    ${hls.length||mine?`<div class="sn-hls">${mine?`<button data-a="snHlNew"><span class="sn-hlc add">${si("plusP")}</span><small>新增</small></button>`:""}${hls.map(h=>`<button data-a="snHl" data-v="${u.id}" data-id="${h.id}"><span class="sn-hlc">${snStThumb(d,h.items[0],u.g)}</span><small>${esc(h.title)}</small></button>`).join("")}</div>`:""}
    ${see?"":lockH}${see?`<nav class="sn-pt">${[["grid","gridD","貼文"],["reels","reels2","Reels"],["tagged","tag","被標註"]].map(([k,ic,l])=>`<button class="${tab===k?"on":""}" data-a="snsPTab" data-v="${k}" aria-label="${l}">${si(ic)}</button>`).join("")}</nav>
    ${tab==="saved"?`<div class="sn-fmode">已儲存</div>${((d.col||{})[me]||[]).length?`<nav class="sn-colf">${((d.col||{})[me]||[]).map(c=>`<button class="${ui.snColF===c.id?"on":""}" data-a="snColF" data-v="${c.id}">${esc(c.name)}<em>${c.items.length}</em></button>`).join("")}</nav>`:""}`:""}
    <main class="sn-grid ${tab==="reels"?"reels":""}">${list.length?list.map(p=>`<button data-a="snsGo" data-v="${tab==="reels"?"reels":"post"}" data-id="${p.id}">${tab==="reels"?`<img class="sn-img" data-mid="${(p.media[0]||{}).poster||""}" alt=""><i class="sn-rv">${si("heart","sm")} ${fmtW(snLikes(d,p))}</i>`:snThumb(p,snUser(p.uid))}</button>`).join(""):empty}</main>`:""}`; }

function snEdit(d){ const me=snMeId(), u=snUser(me);
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="取消">${si("back")}</button><b>編輯個人檔案</b><span class="sn-sp"></span><button class="sn-next" data-a="snEditOk">完成</button></header>
    <div class="sn-edav"><label>${snAv(u,86)}<span>編輯大頭貼照</span><input type="file" accept="image/*" id="snAvIn"></label></div>
    <div class="sn-edb"><label class="sn-fb2"><small>名稱</small><input id="snNIn" maxlength="30" value="${esc(u.name||"")}" placeholder="名稱" autocomplete="off"></label>
      <label class="sn-fb2"><small>用戶名稱</small><input id="snUIn" name="sn-handle" value="${esc(u.u)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
      <label class="sn-fb2"><small>簡介</small><textarea id="snBioIn" rows="3" maxlength="150" placeholder="簡介">${esc(u.bio||"")}</textarea></label></div>
    <div class="sn-edf"><button class="sn-prv ${snForcePriv(me)?"lock":""}" data-a="snPrivT"><span>私人帳號${snForcePriv(me)?`<small>出道後，舊帳號只能是私人帳號</small>`:""}</span><i class="sn-sw ${snPriv(d,me)?"on":""}"></i></button></div>`; }
function snNew(d){ const dr=ui.snDraft||(ui.snDraft={media:[],cap:"",mode:route().id==="story"?"story":route().id==="sub"?"sub":"post"}), n=dr.media.length, subU=dr.mode==="sub"?snUser(snSubTo((session()||{}).member)):null;
  return `<header class="sn-top"><button class="sn-ib" data-a="snNewX" aria-label="取消">${si("x")}</button><b>${dr.mode==="story"?"新增限時動態":dr.mode==="sub"?"投稿":"新貼文"}</b><span class="sn-sp"></span><button class="sn-next" data-a="snPost" ${n||dr.alb?"":"disabled"}>${dr.mode==="sub"?"送出":"分享"}</button></header>
    ${(()=>{ const lk=!subU&&svSnLock(); const gp=!subU&&!lk&&dr.mode==="post"&&svSnGrp(); if(gp){ const on=dr.as===gp.as, gu=snUser(gp.as)||{}; return `<div class="sn-asg"><span>發文帳號</span><button data-a="snAsG" data-v="" class="${on?"":"on"}">我的帳號</button><button data-a="snAsG" data-v="${gp.as}" class="${on?"on":""}">${esc(gu.u||gp.name)}</button>${on?`<small>會寫上是你發的・團體帳號由出道組成員一起經營</small>`:""}</div>`; } return lk?`<div class="sn-subto">${snAv(snUser(lk.as),28)}<span>會用 <b>${esc(lk.name)}</b> 的帳號發布（下面寫上你的名字）。節目播出期間，個人帳號暫停使用。</span></div>`:""; })()}
    ${subU?`<div class="sn-subto">${snAv(subU,28)}<span>投稿到 <b>${esc(subU.u)}</b>，公司審核後會用官方帳號發布（會加上你的名字）</span></div>`:""}${isAdminAcct()&&dr.mode==="post"?`<label class="sn-asr"><span>發文身分</span><select id="snAs"><option value="">自己（${esc(snUser(snMeId()).u)}）</option>${snOfAccs().map(snUser).filter(Boolean).map(x=>`<option value="${esc(x.id)}" ${dr.as===x.id?"selected":""}>${esc(x.u)}（${esc(x.name)}）</option>`).join("")}</select></label>`:""}
    ${dr.mode==="post"&&!n&&snAlbSongs().length?(dr.alb?`<div class="sn-media sn-cdm">${cdBox(dr.alb.gid,dr.alb.title)}</div><button class="sn-albpick" data-a="snAlbPick">💿 換一張專輯<small>改回照片：點這裡選「不用專輯」</small></button>`:`<button class="sn-albpick" data-a="snAlbPick">💿 發專輯貼文<small>貼文會是一個會轉的 CD 盒</small></button>`):""}
    ${dr.alb&&!n?"":n?`<div class="sn-media"><div class="sn-car">${dr.media.map(x=>`<div class="sn-sl">${x.type==="video"?`<video class="sn-img" src="${x.url||""}" playsinline muted loop autoplay></video><em class="sn-vdur">${fmtDur(x.dur)}</em>`:`<img class="sn-img" data-mid="${x.mid}" alt="">`}</div>`).join("")}</div>${n>1?`<em class="sn-cnt">1/${n}</em>`:""}</div>`:`<label class="sn-pick">${si("cam")}<b>從相簿選擇</b><small>${dr.mode==="story"?`一張照片或 ${SN_VMAX} 秒內的影片`:`最多 10 張・影片 ${SN_VMAX} 秒內`}</small><input type="file" accept="image/*,video/*" ${dr.mode==="story"?"":"multiple"} id="snFile"></label>`}
    ${n&&dr.mode!=="story"&&n<10&&!dr.media.some(m=>m.type==="video")?`<label class="sn-addm">＋ 再加相片<input type="file" accept="image/*" multiple id="snFile"></label>`:""}
    ${dr.mode==="story"?"":`<textarea id="snCap" class="sn-cap" placeholder="輸入說明文字…">${esc(dr.cap)}</textarea>${dr.mode==="sub"?"":`<button class="sn-tagr" data-a="snTagPick">${si("tag","sm")}<span>標註人物</span><em>${(dr.tags||[]).map(snUser).filter(Boolean).map(x=>esc(x.u)).join("、")}</em>${si("chev","sm")}</button>`}`}
    ${dr.mode==="story"?`<div class="sn-aud"><button class="${dr.aud!=="cf"?"on":""}" data-a="snAud" data-v="all">${snAv(snUser(snMeId()),24)}你的限時動態</button><button class="cf ${dr.aud==="cf"?"on":""}" data-a="snAud" data-v="cf"><i>${si("star","sm")}</i>摯友</button></div>`:""}
    ${dr.mode==="sub"?"":dr.mus?`<div class="sn-musr"><button class="sn-musb on" data-a="snMusAdd">${si("music","sm")}<span>${esc(snMusLabel(dr.mus))}</span></button><button class="sn-ib" data-a="snMusDel" aria-label="移除音樂">${si("x")}</button></div>`:`<button class="sn-musb" data-a="snMusAdd">${si("music","sm")}<span>加入音樂</span>${si("chev","sm")}</button>`}
    ${dr.mode==="sub"?"":`<nav class="sn-mode"><button class="${dr.mode==="post"?"on":""}" data-a="snMode" data-v="post">貼文</button><button class="${dr.mode==="story"?"on":""}" data-a="snMode" data-v="story">限時動態</button></nav>`}`; }
function snDmList(d){ const me=snMeId(), q=nz((ui.snDmQ||"").trim()), TH=dmThreads(); d.dm=Object.fromEntries(TH.map(x=>[x.id,x.t])); const ids=TH.map(x=>x.id);
  const list=(q?snAllUsers().filter(u=>u.id!==me&&(nz(u.u).includes(q)||nz(u.name).includes(q))).map(u=>u.id):ids).map(snUser).filter(Boolean);
  return `<header class="sn-top"><b class="sn-un">${esc(snUser(me).u)}<i class="sn-chv dn">${si("chev","sm")}</i></b><span class="sn-sp"></span><button class="sn-ib" data-a="snDmNew" aria-label="新訊息">${si("compose")}</button></header>
    ${ui.scAs&&me===ui.scAs?(()=>{ const ac=typeof scAcc==="function"&&scAcc(me); return `<div class="sn-scas"><span>這是星探帳號 <b>${esc((snUser(me)||{}).u||"")}</b>${ac&&ac.co?`（${esc(ac.co)}）`:""} 的私訊</span><button data-a="scAsOff">回星探頁</button></div>`; })():""}
    <label class="sn-q in">${si("search")}<input id="snDmQ" placeholder="搜尋" autocomplete="off" value="${esc(ui.snDmQ||"")}"></label>

    <div class="sn-dmh"><b>訊息</b></div>
    <main class="sn-dml">${list.length?list.map(u=>{ const t=d.dm[u.id]||[], last=t[t.length-1], un=last&&last.from!==me&&!last.read, nUn=un?t.filter(x=>x.from!==me&&!x.read).length:0, at=snLastAct(d,u.id,t), on=at&&Date.now()-at<5*60000, act=snActTxt(at);
      const sub=un?`${nUn>1?`${Math.min(nUn,4)}${nUn>4?"+":""} 則新訊息`:esc((last.del?"收回了一則訊息":last.text||"分享了一則貼文").slice(0,24))}・${snAgoS(last.ts)}`:act&&(!last||at>last.ts)?act:last?(last.from===me?`已傳送・${snAgoS(last.ts)}`:`${esc((last.text||"分享了一則貼文").slice(0,24))}・${snAgoS(last.ts)}`):esc(u.u);
      return `<button class="sn-dmr" data-a="snsGo" data-v="thread" data-id="${u.id}"><span class="sn-dmav">${snAv(u,56)}${on?`<i class="sn-onl"></i>`:""}</span><span><b class="${un?"un":""}">${esc(u.name||u.u)}</b><small class="${un?"un":""}">${sub}</small></span>${un?`<i class="sn-dot"></i>`:""}</button>`; }).join(""):`<p class="sn-none">還沒有訊息</p>`}</main>`; }

/* 私訊聊天室（照 Instagram）：上面圓形返回鍵＋頭貼名字＋電話、視訊；對方泡泡灰、自己紫藍漸層；相隔一小時以上中間顯示時間；輸入框裡面左邊相機、右邊麥克風／相片／貼圖／＋，打字後變傳送鍵 */
function snThread(d,id){ const me=snMeId(), u=snUser(id); if(!u) return snDmList(d); const t=dmGet(id); if(t.length&&t[t.length-1].from!==me&&!t[t.length-1].read&&!(dmSet(id).rs||[]).includes(me)){ t.forEach(x=>{ if(x.from!==me) x.read=true; }); S.set(dmKey(me,id),t); }
  const at=snLastAct(d,u.id,t), act=snActTxt(at);
  const ts=x=>{ const a=new Date(x), n=new Date(); return `${a.getFullYear()!==n.getFullYear()?a.getFullYear()+"年":""}${a.getMonth()+1}月${a.getDate()}日 ${String(a.getHours()).padStart(2,"0")}:${String(a.getMinutes()).padStart(2,"0")}`; };
  const rows=t.map((x,i)=>{ const mine=x.from===me, prev=t[i-1], next=t[i+1], gap=!prev||x.ts-prev.ts>3600e3, lastOf=!next||next.from!==x.from||next.ts-x.ts>3600e3;
    const scQ=x.scout===1&&!mine&&typeof scGet==="function"?(()=>{ const sc=scGet(); return sc.by[me]===x.from&&!sc.resp[me]&&!sc.decl[me]&&me.startsWith("u:")&&!t.slice(i+1).some(y=>y.scout===1)?`<div class="sn-scq"><button data-a="scResp" data-v="yes" data-by="${esc(x.from)}">我有興趣！</button><button class="no" data-a="scResp" data-v="no" data-by="${esc(x.from)}">不了，謝謝</button></div>`:""; })():"";
    const bub=x.del?`<div class="sn-bub ${mine?"me":""} sn-bdel">${mine?"你":esc((snUser(x.from)||{}).u||"對方")}收回了一則訊息</div>`:`<div class="sn-bub ${mine?"me":""} ${x.mid?"pic":""}${(x.lk||[]).length?" lkd":""}" data-a="snDmTap" data-v="${u.id}" data-i="${i}" data-snlp="1">${x.post?`<button class="sn-bpost" data-a="snsGo" data-v="post" data-id="${x.post}">${si("send","sm")} 分享了一則貼文</button>`:x.mid?`<img class="sn-img" data-mid="${x.mid}" alt="" style="aspect-ratio:${x.w||3}/${x.h||4}">`:esc(x.text)}${(x.lk||[]).length?`<i class="sn-blk">❤️</i>`:""}</div>`;
    return `${gap&&x.ts?`<div class="sn-dts">${ts(x.ts)}</div>`:""}${x.story?`<small class="sn-bst ${mine?"me":""}">${mine?"你回覆了對方的限時動態":"回覆了你的限時動態"}</small>`:""}<div class="sn-brow ${mine?"me":""} ${lastOf?"last":""}">${mine?"":`<span class="sn-bav">${lastOf?snAv(u,28):""}</span>`}${bub}</div>${scQ}`; }).join("");
  return `<header class="sn-top sn-dmtop"><button class="sn-gb" data-a="back" aria-label="返回">${si("back")}</button><button class="sn-hu" data-a="snDmSet" data-id="${u.id}">${snAv(u,32)}<span class="sn-pu"><b>${esc(dmNick(u.id,id)||u.name||u.u)}${u.ver?SN_VER:""}<i class="sn-chv">${si("chev","sm")}</i></b><small>${esc(act||u.u)}</small></span></button><span class="sn-sp"></span><button class="sn-gb" data-a="snCallX" aria-label="語音通話">${si("phone")}</button><button class="sn-gb" data-a="snCallX" aria-label="視訊通話">${si("vcam")}</button></header>
    ${ui.scAs&&me===ui.scAs?(()=>{ const ac=typeof scAcc==="function"&&scAcc(me), sc=scGet(), yes=(sc.resp[u.id]||{}).r==="yes"&&!sc.decl[u.id]&&!scCoOf(u.id); return `<div class="sn-scas"><span>你正在用 <b>${esc((snUser(me)||{}).u||"")}</b>${ac&&ac.co?`（${esc(ac.co)} 星探）`:""} 回覆</span>${yes?`<button class="ok" data-a="scAgree" data-v="${esc(u.id)}">同意簽約</button>`:""}<button data-a="scAsOff">回星探頁</button></div>`; })():""}
    <main class="sn-thread-b ${dmSet(id).th?"dmth-"+esc(dmSet(id).th):""}">${t.length?`<div class="sn-dmhead">${snAv(u,86)}<b>${esc(u.name||u.u)}${u.ver?SN_VER:""}</b><small>${esc(u.u)}・HAECHU</small><button data-a="snsGo" data-v="profile" data-id="${u.id}">查看個人檔案</button></div>`+rows+(t[t.length-1].from===me&&t[t.length-1].read?`<small class="sn-seen">已查看</small>`:""):`<div class="sn-dmhead">${snAv(u,86)}<b>${esc(u.name||u.u)}${u.ver?SN_VER:""}</b><small>${esc(u.u)}・HAECHU</small><button data-a="snsGo" data-v="profile" data-id="${u.id}">查看個人檔案</button></div>`}</main>
    ${(dmSet(id).bl||[]).length?`<div class="sn-dmblk">${(dmSet(id).bl||[]).includes(me)?`你已封鎖這個帳號<button data-a="snDmTg" data-id="${id}" data-v="bl">解除封鎖</button>`:"無法傳送訊息給這個帳號"}</div>`:""}<form class="sn-dmf ig${(dmSet(id).bl||[]).length?" blk":""}" id="snDmForm" data-id="${u.id}"><div class="sn-dmp"><label class="sn-dmpic" aria-label="相機">${si("cam","sm")}<input type="file" accept="image/*" id="snDmPic" data-id="${u.id}"></label><textarea rows="1" class="ag" id="snDmIn" placeholder="發送訊息……" autocomplete="off"></textarea>
      <span class="sn-dmic"><button type="button" data-a="snCallX" aria-label="語音訊息">${si("mic")}</button><label aria-label="相片">${si("img")}<input type="file" accept="image/*" class="sn-dmpic2" data-id="${u.id}"></label><button type="button" data-a="snDmStk" aria-label="貼圖">${si("stk")}</button><button type="button" data-a="snDmPlus" aria-label="更多">${si("plusC")}</button></span>
      <button type="submit" class="sn-dmsend" aria-label="傳送">${si("arrowUp")}</button></div></form>`; }
function snNotifList(d){ const me=snMeId(), mine=d.posts.filter(p=>p.uid===me), L=[];
  mine.forEach(p=>{ (d.likes[p.id]||[]).filter(x=>x!==me).forEach(x=>L.push({uid:x,t:"說你的貼文讚。",p:p.id,ts:((d.lkAt||{})[p.id]||{})[x]||p.ts+60e3})); (d.cms[p.id]||[]).filter(c=>c.uid!==me).forEach(c=>L.push({uid:c.uid,t:`留言：${c.text}`,p:p.id,ts:c.ts})); });

  const myU=(snUser(me)||{}).u||"";
  d.posts.forEach(p=>{ if(p.uid!==me&&(p.tags||[]).includes(me)) L.push({uid:p.uid,t:"在貼文中標註了你。",p:p.id,ts:p.ts}); if(p.uid!==me&&myU&&new RegExp("@"+myU.replace(/[.]/g,"\\.")+"(?![a-z0-9._])","i").test(p.cap||"")) L.push({uid:p.uid,t:"在貼文中提到你。",p:p.id,ts:p.ts+1});
    const C=d.cms[p.id]||[]; C.forEach(c=>{ if(c.uid===me) return; const par=c.re&&C.find(x=>x.id===c.re); if(par&&par.uid===me&&p.uid!==me) L.push({uid:c.uid,t:`回覆了你的留言：${c.text}`,p:p.id,ts:c.ts}); else if(p.uid!==me&&myU&&c.text.toLowerCase().includes("@"+myU)) L.push({uid:c.uid,t:`在留言中提到你：${c.text}`,p:p.id,ts:c.ts}); (c.lk||[]).length; }); });
  (d.stories||[]).forEach(s=>{ if(s.del) return; if(s.post&&s.uid!==me&&mine.some(p=>p.id===s.post)) L.push({uid:s.uid,t:"把你的貼文加到限時動態。",p:s.post,ts:s.ts}); if(s.uid!==me&&(s.ment||[]).some(m=>m.u===me)) L.push({uid:s.uid,t:"在限時動態中提到你。",ts:s.ts}); });
  Object.keys(d.fol).filter(k=>k!==me&&(d.fol[k]||[]).includes(me)).forEach(k=>L.push({uid:k,t:"開始追蹤你。",ts:((d.folAt||{})[k]||{})[me]||0}));
  return L.sort((a,b)=>b.ts-a.ts); }
function snNotif(d){ const me=snMeId(), L=snNotifList(d); (d.ntSeen=d.ntSeen||{})[me]=Date.now(); snSave(d);
  const day=Date.now()-864e5, wk=Date.now()-7*864e5, grp=[["今天",L.filter(x=>x.ts>=day)],["這週",L.filter(x=>x.ts<day&&x.ts>=wk)],["更早",L.filter(x=>x.ts<wk)]].filter(g=>g[1].length);
  const row=x=>{ const u=snUser(x.uid); if(!u) return ""; return `<div class="sn-ntr"><button class="sn-hu" data-a="snsGo" data-v="profile" data-id="${u.id}">${snAv(u,44)}</button><p><b>${esc(u.u)}</b> ${esc(x.t)} <small>${x.ts?snsAgo(x.ts):""}</small></p>${x.p?`<button class="sn-ntp" data-a="snsGo" data-v="post" data-id="${x.p}">${(()=>{ const pp=d.posts.find(p=>p.id===x.p); return pp?snThumb(pp,snUser(pp.uid)):snPic(x.p,u.g,"fill"); })()}</button>`:x.t==="開始追蹤你。"?`<button class="sn-fb ${snFol(d,me).includes(u.id)?"":"pri"}" data-a="snFollow" data-v="${u.id}">${snFol(d,me).includes(u.id)?"追蹤中":"回追"}</button>`:""}</div>`; };
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b>通知</b><span class="sn-sp"></span></header>
    <main class="sn-nt">${(()=>{ const R=((d.req||{})[me]||[]).map(snUser).filter(Boolean); return R.length?`<h3 class="sn-nth">追蹤要求</h3>${R.map(u=>`<div class="sn-ntr"><button class="sn-hu" data-a="snsGo" data-v="profile" data-id="${u.id}">${snAv(u,44)}</button><p><b>${esc(u.u)}</b> 想要追蹤你。</p><button class="sn-fb pri" data-a="snReqOk" data-v="${u.id}">確認</button><button class="sn-fb" data-a="snReqNo" data-v="${u.id}">刪除</button></div>`).join("")}`:""; })()}${grp.length?grp.map(([t,g])=>`<h3 class="sn-nth">${t}</h3>${g.map(row).join("")}`).join(""):`<p class="sn-none">還沒有通知</p>`}</main>`; }

/* 留言 */
function snOpenCm(id){ const d=snDB(), p=d.posts.find(x=>x.id===id); if(!p) return; const me=snMeId(), L=d.cms[id]||[], srt=ui.snCmSort==="top"?"top":"new", old=layer.querySelector("#snCmIn"), draft=old&&layer.querySelector(".sn-sh.cm")?old.value:null, cl0=layer.querySelector(".sn-sh.cm .sn-cl"), cly=cl0?cl0.scrollTop:0, reopen=!!cl0; const fk=AN.snap(cl0);
  const ids=new Set(L.map(c=>c.id)), lkN=c=>(c.lk||[]).length;
  const row=(c,sub)=>{ const u=snUser(c.uid); if(!u) return ""; const lk=c.lk||[], mine=c.uid===me;
    return `<div class="sn-cr ${sub?"sub":""}" data-k="${c.id}"><button class="sn-cav" data-a="snsGo" data-v="profile" data-id="${u.id}" aria-label="${esc(u.u)}">${snAv(u,sub?28:38)}</button><div class="sn-cb"><p class="sn-cu"><button class="sn-cun" data-a="snsGo" data-v="profile" data-id="${u.id}">${esc(u.u)}${u.ver?SN_VER:""}</button><time>${snsAgo(c.ts)}</time></p><p class="sn-ct">${mine?snRich(c.text):snRichH(trT("s:"+c.id,c.text,"","span"))}</p>
      <div class="sn-ca"><button data-a="snCmRe" data-id="${id}" data-v="${c.re&&ids.has(c.re)?c.re:c.id}" data-u="${esc(u.u)}">回覆</button>${mine||isAdminAcct()?`<button data-a="snCmDel" data-id="${id}" data-v="${c.id}">${mine?"刪除":"隱藏"}</button>`:""}</div></div>
      <button class="sn-clk ${lk.includes(me)?"on":""}" data-a="snCmLk" data-id="${id}" data-v="${c.id}" aria-label="讚">${si("heart")}${lk.length?`<small>${fmt(lk.length)}</small>`:""}</button></div>`; };
  const top=L.filter(c=>!c.re||!ids.has(c.re)).sort((a,b)=>srt==="top"?(lkN(b)-lkN(a))||(b.ts-a.ts):(b.ts-a.ts));
  setLayer(`<div class="sn-shw" data-a="tCloseLayer"><div class="sn-sh cm" role="dialog" aria-label="留言"><i class="sn-grab"></i><div class="sn-cl">${ui.snCmCap===id&&p.cap?(()=>{ const au=snUser(p.uid)||{}; return `<div class="sn-capb"><button class="sn-capu" data-a="snsGo" data-v="profile" data-id="${au.id||""}">${snAv(au,32)}<b>${esc(au.u||"")}</b>${au.ver?SN_VER:""}</button><p class="sn-capt">${snRich(p.cap)}</p><time>${snsAgo(p.ts)}</time></div>`; })():""}
    ${L.length?`<button class="sn-sort" data-a="snCmSort" data-id="${id}">${srt==="top"?"熱門":"最新"} ${si("chev","sm")}</button>`:""}
    ${L.length?top.map(c=>row(c)+L.filter(k=>k.re===c.id).sort((a,b)=>a.ts-b.ts).map(k=>row(k,1)).join("")).join(""):`<p class="sn-none">還沒有留言<br><small>開始對話吧。</small></p>`}</div>
    ${ui.snRe&&ui.snRe.p===id?`<div class="sn-reb"><span>正在回覆 ${esc(ui.snRe.u)}</span><button data-a="snCmReX" data-id="${id}" aria-label="取消">${si("x","sm")}</button></div>`:""}
    <div class="sn-cemo">${["❤️","🙌","🔥","👏","😢","😍","😮","😂"].map(x=>`<button data-a="snCmEmo" data-v="${x}">${x}</button>`).join("")}</div>
    <form class="sn-cf" id="snCmForm" data-id="${id}">${snAv(snUser(me),40)}<div class="sn-cpill"><textarea rows="1" class="ag" id="snCmIn" placeholder="你對此有何看法？" autocomplete="off">${draft!=null?esc(draft):ui.snRe&&ui.snRe.p===id?"@"+esc(ui.snRe.u)+" ":""}</textarea><button type="submit" class="sn-csend" aria-label="發佈"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></div></form></div></div>`,"sncm");
  if(reopen){ const w=layer.querySelector(".sn-shw"); if(w){ w.classList.add("open"); const sh=w.querySelector(".sn-sh"); if(sh) sh.style.transition="none"; const c=w.querySelector(".sn-cl"); if(c){ c.scrollTop=cly; AN.flip(c,fk); } } } else requestAnimationFrame(()=>{ const w=layer.querySelector(".sn-shw"); if(w) w.classList.add("open"); }); }
/* 留言的「排序方式」：疊在留言面板上面，不把留言面板關掉（跟 IG 一樣） */
function snCmSortSheet(id){ const w=layer.querySelector(".sn-shw"); if(!w) return; const old=w.querySelector(".sn-shw.sub"); if(old) old.remove(); const top=ui.snCmSort==="top";
  w.insertAdjacentHTML("beforeend",`<div class="sn-shw sub" data-a="snCmSortX"><div class="sn-sh srt" role="dialog" aria-label="排序方式"><i class="sn-grab"></i><div class="sn-cmh"><b>排序方式</b></div><div class="srt-g"><button data-a="snCmSortSet" data-v="new" data-id="${id}"><span>最新</span>${top?"":si("check","sm")}</button><button data-a="snCmSortSet" data-v="top" data-id="${id}"><span>熱門</span>${top?si("check","sm"):""}</button></div></div></div>`);
  requestAnimationFrame(()=>{ const s2=w.querySelector(".sn-shw.sub"); if(s2) s2.classList.add("open"); }); }
/* 限時動態 */
/* 從首頁那排點：看完會接著看下一個人；從個人檔案點：只看這個人 */
function snOpenStory(uid,only){ try{ if(snMusCur&&!String(snMusCur).startsWith("st:")) snMusStop(); }catch(e){} const d=snDB(); const order=only?[uid]:[uid,...[...new Set(snActiveStories(d).map(s=>s.uid))].filter(x=>x!==uid&&snFol(d,snMeId()).includes(x))];
  ui.snStory={order,ui:0,si:0}; snShowStory(); }
function snShowStory(){ const st=ui.snStory; if(!st) return; const d=snDB(); const uid=st.order[st.ui]; if(!uid){ ui.snStory=null; clearTimeout(ui.snStT); snMusStop(); snStClose(); return; }
  const list=st.list?st.list:snActiveStories(d).filter(s=>s.uid===uid).sort((a,b)=>a.ts-b.ts); if(!list.length){ st.ui++; st.si=0; return snShowStory(); } if(st.si>=list.length){ st.ui++; st.si=0; return snShowStory(); }
  const s=list[st.si], u=snUser(uid), me=snMeId(); d.seen[me]=d.seen[me]||{}; d.seen[me][s.id]=1; snSave(d);
  setLayer(`<div class="sn-story" role="dialog" aria-label="限時動態"><div class="sn-sbar">${list.map((x,i)=>`<i><u class="${i<st.si?"done":i===st.si?"run":""}"></u></i>`).join("")}</div>
    <header class="sn-sh2">${snAv(u,32)}<b>${esc(u.u)}</b><small>${st.title?esc(st.title):snsAgo(s.ts)}</small>${s.mus&&s.mus.mid?`<small class="sn-smus">${snMusTag(s.mus,"s:"+s.id,s.uid)}</small>`:""}<span class="sn-sp"></span>${s.cf?`<em class="sn-scf">摯友</em>`:""}${s.vid?`<button class="sn-ib" data-a="snSnd" aria-label="聲音">${snSndIc()}</button>`:""}${!st.list&&(uid===me||isAdminAcct())?`<button class="sn-ib" data-a="snStMore" data-v="${s.id}" aria-label="更多">${si("dots")}</button>`:st.hid&&uid===me?`<button class="sn-ib" data-a="snHlDel" data-v="${st.hid}" aria-label="刪除精選">${si("dots")}</button>`:""}<button class="sn-ib" data-a="snStoryX" aria-label="關閉">${si("x")}</button></header>
    <div class="sn-simg">${s.mid&&s.vid?`${s.vid.poster?`<img class="sn-img sn-spo" data-mid="${s.vid.poster}" alt="">`:""}<video class="sn-img sn-svid" playsinline webkit-playsinline ${s.vid.poster?`data-pmid="${s.vid.poster}"`:""}></video>${s.ov?`<img class="sn-sov" data-mid="${s.ov}" alt="">`:""}${stViewLayer(s)}`:s.mid?`<img class="sn-img sn-sim" alt="">${stViewLayer(s)}`:s.post?snStoryPost(d,s.post):snPic(s.pic,u.g,"fill")}</div>
    <button class="sn-sprev" data-a="snStoryNav" data-v="-1" aria-label="上一則"></button><button class="sn-snext" data-a="snStoryNav" data-v="1" aria-label="下一則"></button>
    ${uid===me&&!st.list?(()=>{ const V=Object.keys(d.seen).filter(x=>x!==me&&(d.seen[x]||{})[s.id]).map(snUser).filter(Boolean); return `<div class="sn-sft"><button data-a="snStViews" data-v="${s.id}"><span class="sn-sfav">${V.length?V.slice(0,3).map(u=>snAv(u,22)).join(""):si("user")}</span><small>動態</small></button><button data-a="snHlNew"><span>${si("heart")}</span><small>精選</small></button><button data-a="snStMore" data-v="${s.id}"><span>${si("dots")}</span><small>更多</small></button></div>`; })():uid!==me&&!uid.startsWith("o:")?`<div class="sn-sre"><div class="sn-semo">${["😂","😮","😍","😢","👏","🔥"].map(x=>`<button data-a="snStReact" data-v="${x}" data-u="${uid}" data-id="${s.id}">${x}</button>`).join("")}</div><form id="snStReF" data-u="${uid}" data-id="${s.id}"><textarea rows="1" class="ag" id="snStReIn" placeholder="傳送訊息……" autocomplete="off"></textarea><button type="submit" class="sn-ssend">${si("send","sm")}</button><button type="button" class="sn-shrt ${((d.slk||{})[s.id]||[]).includes(me)?"on":""}" data-a="snStHeart" data-u="${uid}" data-id="${s.id}" aria-label="喜歡">${si("heart")}</button></form></div>`:""}</div>`,"snstory");
  snStAnim(st,uid);
  hydrateMedia(layer); clearTimeout(ui.snStT); if(s.mus&&s.mus.mid) snMusPlay(s.mus.mid,"st:"+s.id); else if(snMusCur) snMusStop();
  /* 照片／影片還沒下載好：先轉圈、等下載好才開始倒數；剛發的還在上傳就多試幾次（不會黑一片） */
  const stGet=(mid,el,cb)=>{ let k=0; const go=()=>mediaSrc(mid).then(u=>{ if(!el.isConnected||ui.snStory!==st) return; if(u) return cb(u); if(++k<5) return setTimeout(go,2500); const w=el.closest(".sn-simg"); if(w) w.classList.add("sn-sfail"); ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },2500); }); go(); };
  const sim=layer.querySelector(".sn-sim"); if(sim){ stGet(s.mid,sim,u=>{ const w=sim.closest(".sn-simg"); sim.onload=()=>{ if(w) w.classList.add("sn-sok"); if(ui.snStory===st){ clearTimeout(ui.snStT); ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },5000); } }; sim.src=u; }); return; }
  if(s.vid){ const v=layer.querySelector(".sn-svid"); if(v){ if(v.dataset.pmid) mediaSrc(v.dataset.pmid).then(u=>{ if(u&&!v.poster) v.poster=u; }); stGet(s.mid,v,u=>{ if(!v.isConnected) return; const w=v.closest(".sn-simg"); v.onplaying=()=>{ v.classList.add("on"); if(w) w.classList.add("sn-sok"); };   /* 真的開始播才顯示（之前先放封面＋轉圈，不會黑一下） */ v.onloadedmetadata=()=>{ if(ui.snStory!==st) return; const bar=layer.querySelector(".sn-sbar u.run"); if(bar){ bar.classList.remove("run"); bar.style.width="0%"; }   /* 灰條照影片實際播到哪裡跑（卡住就停、播完才換下一則） */
      const tick=()=>{ if(ui.snStory!==st||!v.isConnected) return; if(bar&&isFinite(v.duration)&&v.duration>0) bar.style.width=Math.min(100,v.currentTime/v.duration*100)+"%"; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      clearTimeout(ui.snStT); const sec=isFinite(v.duration)&&v.duration>0?Math.min(61,v.duration):15; ui.snStT=setTimeout(()=>{ if(ui.snStory===st&&v.isConnected&&v.paused&&!document.querySelector(".sn-stpop")){ st.si++; snShowStory(); } },(sec+20)*1000); };
    v.onended=()=>{ if(ui.snStory===st&&!document.querySelector(".sn-stpop")){ clearTimeout(ui.snStT); st.si++; snShowStory(); } }; v.src=u; v.muted=!!(s.mus&&s.mus.mid); v.play().catch(()=>{ v.muted=true; v.play().catch(()=>snVidTap(v)); }); }); }
    { const bar=layer.querySelector(".sn-sbar u.run"); if(bar) bar.style.setProperty("--ps","paused"); }   /* 影片：長度讀到之前先停住，讀到後照影片長度跑 */
    ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },Math.max(3,Math.min(61,s.vid.dur||15))*1000+4000); return; }
  ui.snStT=setTimeout(()=>{ if(ui.snStory===st){ st.si++; snShowStory(); } },5000); }
/* 分享到限時動態的貼文：跟 IG 一樣是一張貼文卡，點了可以看原本的貼文 */
function snStoryPost(d,pid){ const p=d.posts.find(x=>x.id===pid), a=p&&snUser(p.uid); if(!p||!a) return `<div class="sn-spost gone"><b>這則貼文已刪除</b></div>`; const m=p.media&&p.media[0];
  return `<div class="sn-spost" style="--sg:${grad(a.g||0)}"><button class="sn-spc" data-a="snStoryPost" data-id="${p.id}"><span class="sn-spu">${snAv(a,26)}<b>${esc(a.u)}${a.ver?`${SN_VER}`:""}</b></span><span class="sn-spm">${m?`<img class="sn-img" data-mid="${m.poster||m.mid}" alt="">${m.type==="video"?`<i class="sn-ri">${si("reels2","sm")}</i>`:""}`:snPic(p.id,a.g,"fill")}</span>${p.cap?`<span class="sn-spcap"><b>${esc(a.u)}</b> ${esc(p.cap.slice(0,60))}</span>`:""}</button></div>`; }
/* 分享到私訊 */
function snOpenShare(id){ const d=snDB(), me=snMeId(), fol=snFol(d,me), th=dmThreads().map(x=>x.id), A=snAllUsers().filter(u=>u.id!==me&&!u.off), rk=u=>(th.includes(u.id)?0:fol.includes(u.id)?1:2), U=A.sort((a,b)=>rk(a)-rk(b)).slice(0,30);
  setLayer(`<div class="sn-shw" data-a="tCloseLayer"><div class="sn-sh snsr" role="dialog" aria-label="分享"><i class="sn-grab"></i><label class="snsr-q">${si("search")}<input id="snSrQ" placeholder="搜尋" autocomplete="off"></label>
    <div class="snsr-g">${U.map(u=>{ const at=snLastAct(d,u.id), on=at&&Date.now()-at<5*60000; return `<button class="snsr-u" data-a="snShareTo" data-id="${id}" data-v="${u.id}" data-q="${esc((u.u+" "+(u.name||"")).toLowerCase())}"><span class="snsr-av">${snAv(u,72)}${on?`<i class="sn-onl"></i>`:""}</span><small>${esc(u.name||u.u)}</small></button>`; }).join("")}</div>
    <div class="snsr-act"><button data-a="snToStory" data-id="${id}"><i>${si("plus")}</i><small>新增到限時動態</small></button>${navigator.share?`<button data-a="snNatShare" data-id="${id}"><i><svg class="si" viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/></svg></i><small>分享到……</small></button>`:""}<button data-a="snCopyLink" data-id="${id}"><i>${si("link")}</i><small>複製連結</small></button><button data-a="snsGo" data-v="dm"><i>${si("send")}</i><small>訊息</small></button></div></div></div>`,"snsh");
  requestAnimationFrame(()=>{ const w=layer.querySelector(".sn-shw"); if(w) w.classList.add("open"); }); }
function snFakeReply(uid){ return; if(!uid.startsWith("f:")&&!uid.startsWith("m:")) return; const R=["哈哈真的！","好喔～💜","我也這麼覺得","等等回你！","太可愛了吧 🥹"];
  setTimeout(()=>{ const d=snDB(); (d.dm[uid]=d.dm[uid]||[]).push({from:uid,text:R[Math.random()*R.length|0],ts:Date.now()}); snSave(d); if(route().sub==="sns"&&route().p==="thread"&&route().id===uid){ render(); } },2200+Math.random()*2000); }
async function snAddFiles(files){ const dr=ui.snDraft; if(!dr) return; for(const f of files){ if(f.type.startsWith("video/")||/\.(mov|mp4|m4v|webm)$/i.test(f.name||"")){ await snAddVideo(f); return; } if(!f.type.startsWith("image/")) continue; if(dr.media.some(m=>m.type==="video")){ toast("影片要單獨發一則貼文"); break; } if(dr.media.length>=(dr.mode==="story"?1:10)) break; try{ const {blob,w,h}=await prepPhoto(f), id="sn"+Date.now()+dr.media.length; await MDB.put(id,blob); dr.media.push({mid:id,w,h}); }catch(e){ toast("這張照片讀不出來"); } } render(); if(dr.mode==="story"&&dr.media.length) stEdOpen(); }
let snTapT=0;
/* 任何重畫（別人的新資料、定時檢查…）都把 SNS 的捲動位置放回去：iPhone 上換掉內容的當下設 scrollTop 常常沒用，下一格畫面再補一次 */
/* 手指最後一次碰螢幕的時間：之後才補的「放回原位置」就不做，不然會跟手指搶、畫面亂跳 */
let SN_FINGER=0; ["touchstart","touchmove","wheel"].forEach(ev=>document.addEventListener(ev,()=>{ SN_FINGER=Date.now(); },{passive:true,capture:true}));
{ let lastH=""; const R0=render; render=function(){ const h=location.hash, same=lastH===h, sn=document.querySelector(".sn"), sy=sn&&same?sn.scrollTop:0; const r=R0.apply(this,arguments); lastH=location.hash;   /* same：同一頁重畫才保留位置；換頁時舊頁的位置不能帶到新頁（以前會把新頁直接捲到最底） */
    /* 11/12：換頁後新的那頁一畫好就馬上放到對的位置（往前＝最上面、返回＝原本的位置），不會先閃一下錯的位置再跳 */
    try{ if(window.SN_PEND&&SN_PEND.h===location.hash&&Date.now()-SN_PEND.t<1500){ SN_PEND.apply(); } }catch(e){}
    try{ const sp=ui.snPop; if(sp&&Date.now()-sp.ts<600&&location.hash===h){ const el=document.querySelector(`#snp-${CSS.escape(sp.id)} .sn-heart`); if(el&&!el.classList.contains("pop")){ el.classList.add("pop"); } } }catch(e){}
    if(sy>0&&location.hash===h){ const t0=Date.now(), fix=()=>{ if(SN_FINGER>t0) return; const s2=document.querySelector(".sn"); if(s2&&Math.abs(s2.scrollTop-sy)>2) s2.scrollTop=sy; }; fix(); requestAnimationFrame(fix); setTimeout(fix,80); setTimeout(fix,250); } return r; }; }
/* SNS 換頁：新頁從最上面開始；按返回回到原本滑到的位置（跟 IG 一樣） */
{ const SNPOS={}; let navAt=0; const sc=()=>document.querySelector(".sn")||document.scrollingElement, isSn=h=>/\/sns(\?|$)/.test(h||"");
  document.addEventListener("scroll",e=>{ if(Date.now()-navAt<400||!isSn(location.hash)) return; const t=e.target; if(t===document||(t.classList&&t.classList.contains("sn"))) SNPOS[location.hash]=(t===document?document.scrollingElement:t).scrollTop; },{passive:true,capture:true});
  /* 貼文頁第一次進來：停在點的那一則（上面還有他比較新的貼文，往上滑就看得到，跟 IG 一樣） */
  const postY=()=>{ const m=/[?&]p=post&id=([^&]+)/.exec(location.hash), el=sc(); if(!m||!el) return 0; const a=document.getElementById("snp-"+decodeURIComponent(m[1])), hd=document.querySelector(".sn-pvh"); if(!a) return 0; return Math.max(0,Math.round(el.scrollTop+a.getBoundingClientRect().top-(hd?hd.getBoundingClientRect().bottom:0))); };
  addEventListener("hashchange",()=>{ if(!isSn(location.hash)) return; navAt=Date.now(); const fwd=performance.now()-(ui.navFwd||0)<300; if(fwd) delete SNPOS[location.hash]; const t0=navAt, saved=fwd?null:SNPOS[location.hash], go=()=>{ if(SN_FINGER>t0) return; const el=sc(), th=/[?&]p=thread/.test(location.hash), y=th&&el?el.scrollHeight-el.clientHeight:saved!=null?saved:postY(); if(el&&Math.abs(el.scrollTop-y)>2) el.scrollTop=y; };   /* 12/24 私訊聊天室：進來一律停在最新一則（原本會被拉回最上面） */ window.SN_PEND={h:location.hash,t:Date.now(),apply:go}; go(); requestAnimationFrame(go); setTimeout(go,60); setTimeout(go,200); setTimeout(go,380); }); }
function snHeartPop(id){ ui.snPop={id,ts:Date.now()}; const el=document.querySelector(`#snp-${CSS.escape(id)} .sn-heart`)||[...document.querySelectorAll(".sn-reel1")].find(r=>r.querySelector(`[data-id="${id}"]`))?.querySelector(".sn-heart"); if(!el) return; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
/* 按讚後只改畫面上需要改的地方（愛心、數字、誰說讚那行），不重畫整頁（重畫會閃、會跳） */
function snLikeUI(id){ const d=snDB(), me=snMeId(), p=(d.posts||[]).find(x=>x.id===id); if(!p) return false; const on=(d.likes[id]||[]).includes(me), n=snN(snLikes(d,p));
  document.querySelectorAll(`[data-a="snLike"][data-id="${CSS.escape(id)}"]`).forEach(b=>{ b.classList.toggle("liked",on); const c=b.querySelector("b,small"); if(c) c.textContent=n; });
  const post=document.getElementById("snp-"+id); if(post){ const m=post.querySelector(".sn-meta"), old=m&&m.querySelector(".sn-lb"), h=snLikedBy(d,p); if(m){ AN.aa(m); if(old&&h) AN.still(m,()=>{ old.outerHTML=h; }); else if(old) old.remove(); else if(h) m.insertAdjacentHTML("afterbegin",h); } } return true; }
function snLikeBump(id){ document.querySelectorAll(`[data-a="snLike"][data-id="${CSS.escape(id)}"] .si`).forEach(el=>{ el.classList.remove("bump"); void el.getBoundingClientRect(); el.classList.add("bump"); }); }
/* 連點兩下：貼文的照片、文字、空白處都可以（按鈕、連結除外），跟 IG 一樣 */
function snDblLike(id){ const d=snDB(), had=(d.likes[id]||[]).includes(snMeId()); snToggleLike(id,true); if(!snLikeUI(id)){ const y=window.scrollY; render(); window.scrollTo(0,y); } snHeartPop(id); hap(12); if(!had){ document.querySelectorAll(`[data-a="snLike"][data-id="${CSS.escape(id)}"]`).forEach(b=>{ if(AN.ok()) AN.heart(b); else snLikeBump(id); }); } }
document.addEventListener("click",e=>{ const post=e.target.closest&&e.target.closest(".sn-post"); if(!post) return; const a=e.target.closest("[data-a],a,button,input,textarea,video"); if(a&&post.contains(a)) return;
  const id=post.id.replace(/^snp-/,""), now=Date.now(); if(now-snTapT<320&&ui.snTapId===id){ snTapT=0; snDblLike(id); } else { snTapT=now; ui.snTapId=id; } });
const snRO=()=>{ try{ return session().role!=="artist"&&typeof svSnLock==="function"&&!!svSnLock(); }catch(e){ return false; } };   /* 11/25 參賽中的練習生：SNS 只能看 */
function snToggleLike(id,force){ if(snRO()){ toast("節目播出期間，個人帳號暫停使用"); return; } const d=snDB(), me=snMeId(), L=d.likes[id]=d.likes[id]||[], i=L.indexOf(me); if(i>=0&&!force) L.splice(i,1); else if(i<0){ L.push(me); ((d.lkAt=d.lkAt||{})[id]=d.lkAt[id]||{})[me]=Date.now(); } snSave(d); }   /* 11/25 記下按讚時間，通知才顯示對的時間 */

/* ===== 一次性整理（管理員的手機做一次，大家共用）：
   藝人帳號：名稱、簡介、追蹤、精選全部恢復預設（藝人自己發的貼文留著）
   一般帳號：用戶名稱是登入帳號的換掉、追蹤清單拿掉不存在的帳號；發過的東西都留著
   有藝人身分的帳號 → 以前的一般帳號變成私帳（私人帳號） */
function snFix1(){ try{ if(!isAdminAcct()||S.get("daisuki_sn_fix1",false)) return; if(HB_ON&&HB.ver[snKey("posts")]==null&&HB.ver[snKey("fol")]==null) return;
  const d=snDB(), ok=id=>!!(id&&!id.startsWith("f:")&&snUser(id));
  Object.keys(d.prof).forEach(id=>{ if(id.startsWith("m:")) delete d.prof[id]; else if(id.startsWith("u:")){ const e=id.slice(2), pr=d.prof[id]; if(pr&&pr.u&&(pr.u===e||pr.u===e.split("@")[0]||pr.u===e.replace(/[^a-z0-9._]/g,""))) delete pr.u; } });
  Object.keys(d.fol).forEach(id=>{ if(!ok(id)){ delete d.fol[id]; return; } if(id.startsWith("m:")){ const m=MEMBERS[id.slice(2)]; d.fol[id]=m?Object.keys(MEMBERS).filter(x=>!MEMBERS[x].official&&MEMBERS[x].group===m.group&&"m:"+x!==id).map(x=>"m:"+x):[]; } else d.fol[id]=[...new Set(d.fol[id].filter(ok))]; });
  Object.keys(d.hl||{}).forEach(id=>{ if(id.startsWith("m:")||!ok(id)) delete d.hl[id]; });
  snPDel(d,p=>!ok(p.uid),"系統整理（帳號不存在）"); d.posts=d.posts.map(p=>{ if(p.del) return p; const q={...p}; delete q.base; return q; }); d.stories=d.stories.map(s=>ok(s.uid)||s.del?s:snStDel(s));
  const pid=new Set(d.posts.map(p=>p.id)); Object.keys(d.rp||{}).forEach(k=>{ d.rp[k]=(d.rp[k]||[]).filter(x=>pid.has(x.id)); });
  Object.keys(ACCOUNTS).forEach(e=>{ const a=ACCOUNTS[e]; if(a&&a.member&&MEMBERS[a.member]){ const id="u:"+String(e).toLowerCase(); (d.prof[id]=d.prof[id]||{}).priv=true; } });
  snSave(d); S.set("daisuki_sn_fix1",Date.now()); }catch(e){} }
/* 11/12：以前那次整理把「管理員的粉絲帳號」也一起設成私人帳號 → 今天限時動態照私人帳號規則藏起來後，別人就看不到管理員發的限動（看起來像被刪掉）。
   管理員的粉絲帳號改回公開（只做一次；之後管理員自己要設私人還是可以） */
function snFix2(){ try{ if(!isAdminAcct()||S.get("daisuki_sn_fix2",false)) return; if(HB_ON&&HB.ver[snKey("prof")]==null&&HB.ver[snKey("posts")]==null) return;
  const d=snDB(); let ch=false; Object.keys(ACCOUNTS).forEach(e=>{ const a=ACCOUNTS[e]; if(!a||a.role!=="admin") return; const id="u:"+String(e).toLowerCase(), pr=d.prof[id]; if(pr&&pr.priv){ pr.priv=false; ch=true; } });
  if(ch) snSave(d); S.set("daisuki_sn_fix2",Date.now()); }catch(e){} }
setTimeout(function snFixGo(){ if(typeof session==="function"&&session()&&(!HB_ON||HB.tok&&Object.keys(HB.ver||{}).length)) snFix1(), snFix2(); else setTimeout(snFixGo,5000); },7000);
/* ===== #標籤頁、粉絲／追蹤中名單、最近搜尋 ===== */
function snTagPage(d,tag){ const t=String(tag||"").toLowerCase(), P=d.posts.filter(p=>snTagsOf(p).includes(t)&&snCanSee(d,p.uid)&&!(snPriv(d,p.uid)&&p.uid!==snMeId()&&!snFol(d,snMeId()).includes(p.uid))).sort((a,b)=>snLikes(d,b)-snLikes(d,a));
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b>#${esc(t)}</b><span class="sn-sp"></span></header>
    <section class="sn-taghd"><span class="sn-hash big">#</span><div><b>#${esc(t)}</b><small>${fmt(P.length)} 則貼文</small></div></section>
    <main class="sn-grid ex">${P.map(p=>`<button data-a="snsGo" data-v="post" data-id="${p.id}">${snThumb(p,snUser(p.uid))}</button>`).join("")||`<div class="sn-empty"><span>${si("search")}</span><b>還沒有貼文</b></div>`}</main>`; }
function snFlPage(d,id){ const me=snMeId(), u=snUser(id)||snUser(me), k=ui.snFlK||"fol", see=snCanSee(d,u.id);
  let L=k==="fol"?Object.keys(d.fol).filter(x=>(d.fol[x]||[]).includes(u.id)):snFol(d,u.id).slice(); const q=nz((ui.snFlQ||"").trim()), own=u.id===me&&k==="ing";
  /* 自己的追蹤中：較少互動（很少按讚）、最常出現在動態（最近發文最多）、排序 */
  const lk=x=>d.posts.filter(p=>p.uid===x&&(d.likes[p.id]||[]).includes(me)).length, act=x=>d.posts.filter(p=>p.uid===x&&p.ts>Date.now()-30*864e5).length, at=x=>((d.folAt||{})[me]||{})[x]||0;
  const least=own?L.filter(x=>lk(x)<=1).slice(0,50):[], most=own?L.filter(x=>act(x)>0).sort((a,b)=>act(b)-act(a)).slice(0,50):[];
  if(own&&ui.snFlCat==="least") L=least; if(own&&ui.snFlCat==="most") L=most;
  const so=ui.snFlSort||"def"; if(own) L=so==="new"?L.slice().sort((a,b)=>at(b)-at(a)):so==="old"?L.slice().sort((a,b)=>at(a)-at(b)):L.slice().reverse();
  const U=L.map(snUser).filter(x=>x&&(!q||nz(x.u).includes(q)||nz(x.name).includes(q)));
  const fo=snFol(d,me);
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b>${esc(u.u)}</b><span class="sn-sp"></span></header>
    <nav class="sn-flt"><button class="${k==="fol"?"on":""}" data-a="snFlK" data-v="fol">${fmt(snFollowers(d,u.id))} 粉絲</button><button class="${k==="ing"?"on":""}" data-a="snFlK" data-v="ing">${fmt(snFol(d,u.id).length)} 追蹤中</button></nav>
    ${see&&own?`<div class="sn-flc">${!ui.snFlCat||ui.snFlCat==="least"?`<button class="${ui.snFlCat==="least"?"on":""}" data-a="snFlCat" data-v="least"><span><b>較少互動</b><small>${fmt(least.length)} 個帳號</small></span>${ui.snFlCat==="least"?si("x","sm"):si("chevR","sm")}</button>`:""}${!ui.snFlCat||ui.snFlCat==="most"?`<button class="${ui.snFlCat==="most"?"on":""}" data-a="snFlCat" data-v="most"><span><b>最常出現在動態</b><small>${fmt(most.length)} 個帳號</small></span>${ui.snFlCat==="most"?si("x","sm"):si("chevR","sm")}</button>`:""}</div>
      <div class="sn-fls"><b>排序方式：${{def:"預設",new:"最新追蹤",old:"最早追蹤"}[so]}</b><button data-a="snFlSort" aria-label="排序">⇅</button></div>`:""}
    ${see?`<main class="sn-ul">${U.map(x=>`<div class="sn-flr"><button class="sn-ur" data-a="snsGo" data-v="profile" data-id="${x.id}">${snAv(x,44)}<span><b>${esc(x.u)}${x.ver?`${SN_VER}`:""}</b><small>${esc(x.name)}</small></span></button>${x.id===me?"":`<button class="sn-fb ${fo.includes(x.id)?"":"pri"}" data-a="snFollow" data-v="${x.id}">${fo.includes(x.id)?"追蹤中":snReqd(d,x.id)?"已要求":"追蹤"}</button>`}${u.id===me&&k==="fol"?`<button class="sn-fb" data-a="snFlRm" data-v="${x.id}">移除</button>`:""}</div>`).join("")||`<p class="sn-none">${k==="fol"?"還沒有粉絲":"還沒有追蹤任何人"}</p>`}</main>`
      :`<div class="sn-empty sn-lock"><span>${si("lock")}</span><b>此個人檔案不公開</b></div>`}`; }
const snRecKey=()=>"hc_snrec_"+snMeId();
function snRecent(){ try{ return JSON.parse(localStorage.getItem(snRecKey())||"[]").slice(0,12); }catch(e){ return []; } }
function snRecAdd(id){ try{ const L=snRecent().filter(x=>x!==id); L.unshift(id); localStorage.setItem(snRecKey(),JSON.stringify(L.slice(0,12))); }catch(e){} }
/* 推薦帳號那一排（首頁、自己的個人檔案都用） */
/* 最後上線：這個人最近一次發文、限動、留言、傳訊息的時間（IG 的「3 小時前在線上」） */
function snLastAct(d,uid,th){ let t=0; (d.posts||[]).forEach(p=>{ if(p.uid===uid&&!p.del&&p.ts>t) t=p.ts; }); (d.stories||[]).forEach(x=>{ if(x.uid===uid&&!x.del&&x.ts>t) t=x.ts; });
  Object.values(d.cms||{}).forEach(L=>(L||[]).forEach(c=>{ if(c&&c.uid===uid&&c.ts>t) t=c.ts; })); (th||[]).forEach(m=>{ if(m.from===uid&&m.ts>t) t=m.ts; }); return t; }
function snActTxt(ts){ if(!ts) return ""; const m=(Date.now()-ts)/60000; if(m<5) return "目前在線上"; if(m<60) return `${Math.floor(m)} 分鐘前在線上`; if(m<1440) return `${Math.floor(m/60)} 小時前在線上`; if(m<2880) return "昨天在線上"; return ""; }
const snAgoS=ts=>{ const m=Math.floor((Date.now()-ts)/60000); return m<60?`${Math.max(1,m)} 分鐘`:m<1440?`${Math.floor(m/60)} 小時`:m<10080?`${Math.floor(m/1440)} 天`:`${Math.floor(m/10080)} 週`; };
const snMutual=(d,id)=>{ const me=snMeId(); return snFol(d,me).filter(x=>(d.fol[x]||[]).includes(id)).length; };
/* 推薦卡：跟 IG 一樣大頭貼、共同朋友的小頭像 */

