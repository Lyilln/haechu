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
