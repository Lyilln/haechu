/* 12/18 她：GIF 小卡長按整張卡會不見也不會播
   原因：3D 卡沒辦法直接貼 GIF，以前是把 3D 畫布藏起來、露出底下的平面卡播 → 可是平面卡早就被藏起來了，所以整張不見。
   現在自己把 GIF 一格一格解開，畫到一塊畫布上，再把畫布貼到 3D 卡的正面（跟影片卡一樣會跟著卡轉）。
   只在播的時候才解下一格（不會一次把整支 GIF 解進記憶體） */
function gifParse(buf){ const b=new Uint8Array(buf); let p=0; const u8=()=>b[p++], u16=()=>{ const v=b[p]|(b[p+1]<<8); p+=2; return v; };
  if(b.length<13||String.fromCharCode(b[0],b[1],b[2])!=="GIF") return null; p=6;
  const W=u16(), H=u16(), pk=u8(); u8(); u8(); let gct=null; if(pk&0x80){ const n=3*(1<<((pk&7)+1)); gct=b.subarray(p,p+n); p+=n; }
  const F=[]; let gce={delay:10,tr:-1,disp:0};
  while(p<b.length){ const t=u8();
    if(t===0x21){ const l=u8(); if(l===0xF9){ const sz=u8(), f=u8(), d=u16(), ti=u8(); p+=sz-4; u8(); gce={delay:d,tr:(f&1)?ti:-1,disp:(f>>2)&7}; } else { let s; while((s=u8())>0) p+=s; } }
    else if(t===0x2C){ const x=u16(), y=u16(), w=u16(), h=u16(), q=u8(); let ct=gct; if(q&0x80){ const n=3*(1<<((q&7)+1)); ct=b.subarray(p,p+n); p+=n; }
      const ms=u8(), parts=[]; let s, tot=0; while((s=u8())>0){ parts.push(b.subarray(p,p+s)); tot+=s; p+=s; }
      const data=new Uint8Array(tot); let o=0; parts.forEach(pt=>{ data.set(pt,o); o+=pt.length; });
      F.push({x,y,w,h,il:!!(q&0x40),ct,ms,data,delay:Math.max(2,gce.delay||10)*10,tr:gce.tr,disp:gce.disp}); gce={delay:10,tr:-1,disp:0}; }
    else if(t===0x3B) break; else break; }
  return F.length&&W&&H?{W,H,F}:null; }
/* LZW 解出這一格的色號 */
function gifLzw(ms,data,n){ const out=new Uint8Array(n), clr=1<<ms, eoi=clr+1, pre=new Int16Array(4096), suf=new Uint8Array(4096), stk=new Uint8Array(4097);
  let cs=ms+1, cm=(1<<cs)-1, nx=eoi+1, old=-1, first=0, bits=0, acc=0, i=0, o=0;
  for(let k=0;k<clr;k++){ pre[k]=-1; suf[k]=k; }
  while(o<n){ while(bits<cs){ if(i>=data.length) return out; acc|=data[i++]<<bits; bits+=8; } let c=acc&cm; acc>>>=cs; bits-=cs;
    if(c===clr){ cs=ms+1; cm=(1<<cs)-1; nx=eoi+1; old=-1; continue; } if(c===eoi) break;
    if(old<0){ out[o++]=suf[c]; old=c; first=c; continue; }
    const in0=c; let sp=0; if(c>=nx){ stk[sp++]=first; c=old; } while(c>=clr){ stk[sp++]=suf[c]; c=pre[c]; } first=suf[c]; stk[sp++]=first;
    while(sp&&o<n) out[o++]=stk[--sp];
    if(nx<4096){ pre[nx]=old; suf[nx]=first; nx++; if(nx>cm&&cs<12){ cs++; cm=(1<<cs)-1; } } old=in0; }
  return out; }
/* 播放器：畫在 cv 上，onFrame 每換一格叫一次 */
function gifPlayer(G,onFrame){ const cv=document.createElement("canvas"); cv.width=G.W; cv.height=G.H; const x=cv.getContext("2d"), img=x.createImageData(G.W,G.H), px=img.data;
  let fi=-1, t0=0, raf=0, prev=null, saved=null;
  const draw=k=>{ const f=G.F[k], W=G.W;
    if(prev){ if(prev.disp===2){ for(let yy=prev.y;yy<prev.y+prev.h&&yy<G.H;yy++) for(let xx=prev.x;xx<prev.x+prev.w&&xx<W;xx++){ const q=(yy*W+xx)*4; px[q+3]=0; } } else if(prev.disp===3&&saved) px.set(saved); }
    saved=f.disp===3?px.slice(0):null;
    const ix=gifLzw(f.ms,f.data,f.w*f.h), ct=f.ct; if(!ct) return;
    const rows=f.il?(()=>{ const R=[]; [[0,8],[4,8],[2,4],[1,2]].forEach(([s,st])=>{ for(let r=s;r<f.h;r+=st) R.push(r); }); return R; })():null;
    for(let r=0;r<f.h;r++){ const yy=f.y+(rows?rows[r]:r); if(yy>=G.H) continue; for(let c=0;c<f.w;c++){ const xx=f.x+c; if(xx>=W) continue; const ci=ix[r*f.w+c]; if(ci===f.tr) continue; const q=(yy*W+xx)*4, cq=ci*3; px[q]=ct[cq]; px[q+1]=ct[cq+1]; px[q+2]=ct[cq+2]; px[q+3]=255; } }
    x.putImageData(img,0,0); prev=f; };
  const loop=now=>{ if(fi<0||now-t0>=G.F[fi].delay){ fi=(fi+1)%G.F.length; if(fi===0){ px.fill(0); prev=null; saved=null; } t0=now; try{ draw(fi); }catch(e){} onFrame&&onFrame(); } raf=requestAnimationFrame(loop); };
  return {cv,width:G.W,height:G.H,start(){ cancelAnimationFrame(raf); fi=-1; px.fill(0); prev=null; saved=null; raf=requestAnimationFrame(loop); },stop(){ cancelAnimationFrame(raf); }}; }
const GIF_CACHE={};
function gifLoad(url){ if(GIF_CACHE[url]) return GIF_CACHE[url]; return GIF_CACHE[url]=fetch(url).then(r=>r.arrayBuffer()).then(gifParse).catch(()=>null); }
