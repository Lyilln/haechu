import json,os,sys,numpy as np
from PIL import Image
D='/home/claude/haechu/'; G=json.load(open('/tmp/gl/geo.json')); FS=440; order=['ring','band','neck','tennis','pearl','ear','hoop','bangle','watch','bag','sung','cap','shoe','tote','case','perf','lip','jar','drop','comp','pack','cup','boba','can','btl','burger','pizza','chick','noodle','cake','yog','ice','stick','banana','phone','headp','buds','dryer','pad','pass','pin','tag']
TH=Image.new('RGBA',(7*200,6*200)); D0={}; miss=[]; M=np.array([0xf0,0xc0,0x71])/255
for i,k in enumerate(order):
    fs=[f'/tmp/gl/R/{k}_{f:02d}.png' for f in range(24)]; ms=[f[:-4]+'m.png' for f in fs]
    if not all(os.path.exists(f) for f in fs+ms): miss.append(k); continue
    a0=Image.open(fs[0]).convert('RGBA'); m0=Image.open(ms[0]).convert('RGB').resize((FS,FS)); a=np.asarray(a0)/255.; m=np.asarray(m0)/255.; sel=(m[...,2]>.8)&(a[...,3]>.95); bv,bs=.85,0
    if sel.sum()>80:
        px=a[sel][:,:3]; mx=px.max(1); sa=(mx-px.min(1))/np.maximum(mx,.001); l=px@np.array([.3,.59,.11]); h=sa>.3
        if h.mean()>.3: bv,bs=float(np.percentile(mx[h],60)),float(np.median(sa[h]))
        else: bv=float(np.percentile(l,60))
    D0[k]=[*G[k],[round(bv,3),round(bs,3)]]
    out=f'{D}co/pr/{k}.webp'
    if not os.path.exists(out) or os.path.getmtime(out)<os.path.getmtime(ms[-1]) or 'all' in sys.argv:
        S=Image.new('RGBA',(FS*6,FS*4)); Q=Image.new('RGB',(FS*3,FS*2))
        for f in range(24): S.paste(Image.open(fs[f]).convert('RGBA'),(f%6*FS,f//6*FS)); Q.paste(Image.open(ms[f]).convert('RGB'),(f%6*FS//2,f//6*FS//2))
        S.save(out,quality=84,alpha_quality=90,method=5); Q.save(f'{D}co/pr/{k}m.webp',quality=82,method=5)
    t=a.copy(); w=m[...,:1]*.999; v=(a[...,:3]@np.array([.3,.59,.11]))[...,None]/.8; t[...,:3]=np.clip(a[...,:3]*(1-w)+w*(M*v+np.maximum(0,v-1)*1.1),0,1)
    T=Image.fromarray((t*255).astype('uint8')); T.thumbnail((184,184),Image.LANCZOS); TH.paste(T,(i%7*200+8,i//7*200+8))
TH.save(f'{D}co/pr/thumbs.webp',quality=86,method=6)
import re,time
p=D+'src/lazy/studio.js'; s=open(p).read(); full={k:D0.get(k,[*G[k],[.85,0]]) for k in order}; d='const VER="'+time.strftime('%m%d%H%M')+'", HAS='+json.dumps([k for k in order if k in D0])+', D0='+json.dumps(full,separators=(',',':'))+';'
s=re.sub(r'/\*DATA\*/.*',lambda _:'/*DATA*/ '+d,s); open(p,'w').write(s); print('缺',miss, sum(os.path.getsize(D+'co/pr/'+f) for f in os.listdir(D+'co/pr') if f.endswith('webp'))/1e6)
