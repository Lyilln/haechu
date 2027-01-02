import sys,importlib,io,re
sys.path.insert(0,'/tmp/stk')
from rig import svg
from playwright.sync_api import sync_playwright
from PIL import Image
sp=sys.argv[1]; only=sys.argv[2:]; C=importlib.import_module(sp).C; KS=["hi","love","wink","wow","cry","sleep","cheer","thanks","xa","xb","xc","xd","xe","xf","xg","xh"]
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1300,'height':1300},device_scale_factor=2)
    for k in KS:
        if k not in C or (only and k not in only): continue
        g.set_content(f'<body style="margin:0;background:transparent">{svg(C[k])}</body>'); g.wait_for_timeout(250); q=g.screenshot(omit_background=True)
        while True:   # 連續兩次一樣才算畫完
            g.wait_for_timeout(150); q2=g.screenshot(omit_background=True)
            if q2==q: break
            q=q2
        im=Image.open(io.BytesIO(q)).convert('RGBA')
        bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(bb); n=max(im.size); o=Image.new('RGBA',(n,n),(0,0,0,0)); o.paste(im,((n-im.width)//2,(n-im.height)//2)); o.resize((800,800),Image.LANCZOS).save(f'/tmp/stk/out/{sp}_{k}.png')
    b.close()
import os
S=Image.new('RGB',(4*420,4*420),(207,230,245))
for i,k in enumerate(KS):
    f=f'/tmp/stk/out/{sp}_{k}.png'
    if os.path.exists(f): t=Image.open(f).resize((400,400),Image.LANCZOS); S.paste(t,(i%4*420+10,i//4*420+10),t)
S.save(f'/tmp/stk/{sp}.png')
