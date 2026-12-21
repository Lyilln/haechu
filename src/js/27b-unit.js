/* ===== 12/21 小分隊（UNIT）、成員 SOLO（不退團） =====
   ・分身團：roster 裡的團多了 parent（本團）、kind（unit／msolo）、mems（成員 id，就是本團那幾個人，同一個帳號）
   ・各自有：歌、打歌、官方 SNS、專輯、卡包、宣傳；共用：TIE（一個人一個房間）、個人貼文
   ・藝人切換「現在用哪個身分」：FOC、申請回歸、我的小卡、我的 SHOP 都跟著切（存在這支手機） */
const grpSubs=gid=>GROUPS.filter(g=>g&&g.parent===gid&&!g.npc);
const myGids=mid=>{ const m=MEMBERS[mid]; if(!m) return []; return [m.group,...GROUPS.filter(g=>g&&g.parent&&(g.mems||[]).includes(mid)).map(g=>g.id)]; };
function artGid(mid){ const m=MEMBERS[mid]; if(!m) return null; let v=""; try{ v=localStorage.getItem("hc_actg_"+mid)||""; }catch(e){} return v&&myGids(mid).includes(v)?v:m.group; }
function artSwitch(mid){ const L=myGids(mid); if(L.length<2) return ""; const cur=artGid(mid);
  return `<div class="ugs" role="tablist" aria-label="現在用哪個身分">${L.map(id=>{ const g=groupOf(id)||{}; return `<button class="ugs-b ${id===cur?"on":""}" role="tab" aria-selected="${id===cur}" data-a="actG" data-v="${id}" data-m="${mid}">${esc(g.name||"")}<small>${g.kind==="unit"?"小分隊":g.kind==="msolo"?"SOLO":"本團"}</small></button>`; }).join("")}</div><p class="ugs-t">申請回歸、放小卡、看收入，都跟著上面選的身分</p>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="actG"]'); if(!t) return; e.stopImmediatePropagation(); try{ localStorage.setItem("hc_actg_"+t.dataset.m,t.dataset.v); }catch(er){} const g=groupOf(t.dataset.v); toast(`現在用「${g?g.name:""}」的身分`); const y=window.scrollY; render(); window.scrollTo(0,y); },true);
/* 粉絲：本團頁面（Home 最上面）一排小分隊、SOLO；分身團頁面寫是誰的小分隊 */
function grpSubsHtml(gid){ const g=groupOf(gid); if(!g) return ""; if(g.parent){ const p=groupOf(g.parent); return p?`<button class="ugp" data-a="pdGrp" data-v="${p.id}">${g.kind==="msolo"?"SOLO":"小分隊"}・${esc(p.name)} ›</button>`:""; }
  const L=grpSubs(gid); return L.length?`<div class="ugr"><span class="ugr-h">小分隊・SOLO</span>${L.map(u=>`<button class="ugr-b" data-a="pdGrp" data-v="${u.id}">${esc(u.name)}<small>${u.kind==="msolo"?"SOLO":hrMembers(u.id).map(m=>stageNm(m)).join("・")}</small></button>`).join("")}</div>`:""; }
