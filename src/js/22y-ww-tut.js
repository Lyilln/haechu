/* 12/26 她：開始前先新手教學。第一次玩的沒有「略過」，玩過的才有。
   五頁，要自己動手：翻牌、選號碼。坐下（或當主持人）進到等人房就跳出來，一桌一次。
   玩過＝看完過教學，或坐過已經開始的桌；記在會同步的 WW_TUT，換手機也認得（只補不蓋）。 */
const WW_TUT="daisuki_ww_tut";
function wwVet(){ const me=wwMe(); try{ if((JSON.parse(localStorage.getItem("hc_ww_vet")||"{}")||{})[me]) return true; }catch(e){} if((S.get(WW_TUT,{})||{})[me]) return true;
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf(WW_P)!==0) continue; const r=S.get(k,null); if(r&&r.roles&&r.day&&!(r.pr&&r.id===wwRid())&&(r.mc===me||(r.seats||[]).some(s=>s.u===me))) return true; } }catch(e){} return false; }
function wwTutSeen(id,set){ const k="hc_ww_tu", me=wwMe(); let o={}; try{ o=JSON.parse(localStorage.getItem(k)||"{}")||{}; }catch(e){} if(!set) return !!o[id+"|"+me]; o[id+"|"+me]=Date.now(); const K=Object.keys(o); K.slice(0,-30).forEach(x=>delete o[x]); try{ localStorage.setItem(k,JSON.stringify(o)); }catch(e){} }
function wwTutSeat(id,v){ const me=wwMe(), r=wwGet(id), s=r&&r.seats.find(x=>x.u===me); if(!s||!!s.tg===!!v) return; wwEdit(id,x=>{ const q=x&&x.seats.find(y=>y.u===me); if(!q||!!q.tg===!!v) return false; if(v) q.tg=1; else delete q.tg; return x; }); }
function wwTutOnce(r){ if(document.getElementById("wwTu")||!wwRS()||wwRid()!==r.id) return; const me=wwMe(); if(!r.seats.some(s=>s.u===me)&&!wwIsMc(r)) return; if(wwTutSeen(r.id)){ wwTutSeat(r.id,0); return; } wwTut(r.id); }
const WW_TP=[["你的身分","每場隨機發一張牌，只有你看得到"],["分成兩邊","爆料組混在公司裡，不知道是誰"],["天黑了","有能力的人選一個號碼，沒有就等天亮"],["天亮了","先看昨晚誰出局，再一起聊天找出爆料組"],["投票","最高票的人出局，可以留遺言。平手就沒有人出局"]];
/* 主持人看的是另一套：教你怎麼主持，不是怎麼玩 */
const WW_TM=[["你是主持人","你不用玩，也不拿牌，負責帶大家走流程"],["分成兩邊","爆料組混在公司裡，只有你知道是誰"],["看在等誰","標題下面會寫，做完的人頭像有綠色勾勾"],["照著說就好","不用想台詞，畫面會給你，按「說」就發出去"],["時間到會自己走","你什麼都不按也可以，這兩個是備用的"]];
function wwTut(id){ const vet=wwVet(), mc=wwIsMc(wwGet(id)), cap=!mc&&(wwGet(id)||{}).cap!==0, TP=mc?WW_TM:cap?[...WW_TP.slice(0,4),["選隊長","第一天先選隊長（警長），他的票算 1.5 票"],WW_TP[4]]:WW_TP, el=document.createElement("div"), cw=Math.round(Math.min(200,innerWidth*.5,(innerHeight-330)/1.5)), c2=Math.round(Math.min(136,innerWidth*.35)); el.id="wwTu"; el.className="wwt"; el._r=id; el.setAttribute("role","dialog"); el.setAttribute("aria-label","新手教學"); let p=0;
  const fr=(n,t,v)=>`<div><span class="wwq-f"><u>${n}</u></span><b>${t}</b><small>${v}</small></div>`;
  const body=[()=>`<button class="wwt-cd" data-t="flip" aria-label="翻開身分">${wwCard("man",cw,"")}</button><p class="wwt-d" id="wwTd">點一下牌，翻開看看</p>`,
    ()=>`<div class="wwt-2"><div>${wwCard("trn",c2,"fr-on")}<b>公司</b><small>抓光爆料組就贏</small></div><div>${wwCard("pap",c2,"fr-on")}<b>爆料組</b><small>人數追上公司就贏</small></div></div>`,
    ()=>`<p class="wwt-d" id="wwTd">練習一下：選 <em>4 號</em></p>${wwFanHtml()}`,
    ()=>`<div class="wwt-f"><div class="wwg-hot"><h4>熱搜</h4><div class="wwg-hr"><b>1</b><span>#小雨 被爆料・停止活動</span></div></div><p><b>阿橘</b>3 號昨天都沒講話</p><p><b>Momo</b>我是練習生啦</p><p><b>阿橘</b>練習生會這麼緊張嗎</p></div>`,
    ()=>`<div class="wwt-v">${fr("阿","阿橘","1 票")}${fr("M","Momo","3 票")}${fr("J","Juno","1 票")}</div><p class="wwt-d">然後又天黑，一直到有一邊贏</p>`];
  const st=(n,t,k,g)=>`<div class="wwt-st"><span class="wwq-f"><u>${n}</u>${g?`<span class="wwg-ok">✓</span>`:""}</span><b>${t}</b><small class="${k==="狗仔"?"w":""}">${k}</small></div>`;
  if(cap) body.splice(4,0,()=>`<div class="wwt-v">${fr("阿","阿橘","參選")}${fr("M","Momo","隊長")}${fr("J","Juno","參選")}</div><p class="wwt-d">想當的人按「參選」，其他人投票選一個。<br>隊長出局時，可以把位子交給別人</p>`);
  if(mc){ body[0]=()=>`<div class="wwt-v">${st("阿","阿橘","狗仔")}${st("M","Momo","經紀人")}${st("J","Juno","練習生")}</div><p class="wwt-d">每個人的身分只有你看得到，<em>不要說出去</em></p>`;
    body[2]=()=>`<div class="wwt-v">${st("阿","阿橘","狗仔",1)}${st("M","Momo","經紀人")}${st("J","Juno","練習生")}</div><p class="wwt-d"><em>等 Momo（經紀人）</em></p><p class="wwt-d">就是還差他一個。沒有能力的人不用等</p>`;
    body[3]=()=>`<div class="wwt-m"><button class="wwm-l" data-t="say"><span>天黑請閉眼，有能力的人請開始行動</span><i>說</i></button><p class="wwt-d" id="wwTd">按一次「說」試試看</p></div>`;
    body[4]=()=>`<div class="wwt-k"><div><span class="wwg-rib wwm-b">${wwRib("多給 1 分鐘","m")}</span><p>有人來不及的時候按</p></div><div><span class="wwg-rib wwm-b">${wwRib("直接天亮","m")}</span><p>不想等了才按，沒做完的人會被跳過</p></div></div>`; }
  const ok=v=>{ const b=el.querySelector(".wwt-n"); if(b) b.disabled=!v; };
  const draw=()=>{ el.innerHTML=`<div class="ww-bg" style="background-image:url(${wwImg(!mc&&p>2?"morning":"night")})"></div><div class="wwt-t"><button class="wwg-ib" data-t="back" aria-label="返回">${I.back}</button><span class="ww-dot">${TP.map((_,i)=>`<i class="${i===p?"on":""}"></i>`).join("")}</span>${vet?`<button class="wwt-s" data-t="end">略過</button>`:`<span class="wwt-s"></span>`}</div><div class="wwt-h"><h1>${TP[p][0]}</h1><p>${TP[p][1]}</p></div><div class="wwt-b${p===2&&!mc?" fn":""}">${body[p]()}</div><button class="wwg-btn wwt-n" data-t="next">${p===TP.length-1?"準備好了":"下一步"}</button>`;
    ok(mc?p!==3:p!==0&&p!==2);
    if(p===2&&!mc){ const IT=[1,2,3,4,5,6].map(n=>({u:"t"+n,n})), pick=k=>{ wwFanMount("tut:"+id,IT,k,pick); const y=IT[k].n===4; document.getElementById("wwTd").innerHTML=y?"選好了，正式玩時再按按鈕送出":"再試一次：選 <em>4 號</em>"; ok(y); }; wwFS.key=""; wwFanMount("tut:"+id,IT,-1,pick); } };
  const bye=()=>{ el.classList.add("bye"); setTimeout(()=>{ el.remove(); wwRr(); },260); };
  const end=()=>{ if(el._x) return; el._x=1; const me=wwMe(); wwTutSeen(id,1); try{ const o=JSON.parse(localStorage.getItem("hc_ww_vet")||"{}")||{}; o[me]=1; localStorage.setItem("hc_ww_vet",JSON.stringify(o)); }catch(e){}
    if(!(S.get(WW_TUT,{})||{})[me]) mkEdit(WW_TUT,v=>{ const c=Object.assign({},v||{}); if(c[me]) return false; c[me]=Date.now(); return {v:c}; }).catch(()=>{});
    wwTutSeat(id,0); bye(); };
  el.addEventListener("click",e=>{ const t=e.target.closest("[data-t]"); if(!t||el._x) return; const a=t.dataset.t;
    if(a==="flip"){ t.querySelector(".ww-cd").classList.add("fr-on"); document.getElementById("wwTd").innerHTML="<em>經紀人</em>・每晚查一個人是不是爆料組"; ok(1); }
    else if(a==="say"){ document.getElementById("wwTd").innerHTML="<em>大家都看到了</em>，後面也是這樣帶"; ok(1); }
    else if(a==="next"){ if(p<TP.length-1){ p++; draw(); } else end(); }
    else if(a==="end"&&vet) end();
    else if(a==="back"){ if(p){ p--; draw(); } else { el.remove(); navBackTo(wwLobH()); } } });
  draw(); document.body.appendChild(el); wwTutSeat(id,1); }
/* 「隊友密談」開著的時候，隊友剛說的話也要直接出現（以前要關掉重開） */
function wwWolfLive(r){ const b=document.querySelector("#wwSheet .ww-chat.wolf .ww-msgs"); if(!b) return; const t=document.createElement("template"); t.innerHTML=wwChat(r,"wolf"); const h=t.content.querySelector(".ww-msgs").innerHTML; if(b._h===h) return; const at=b.scrollHeight-b.scrollTop-b.clientHeight<70||!b._h; b._h=h; b.innerHTML=h; if(at) b.scrollTop=b.scrollHeight; }
