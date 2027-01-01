"""iPhone 啟動圖：直接拍 src/index.html 裡 <!--SC--> 那段場景的第 0 秒。改了場景就重跑：python3 tools/splash/gen.py"""
import re,os,threading,http.server,functools,io
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open(R+'/src/index.html').read(); sc=s[s.index('<!--SC-->'):s.index('<!--/SC-->')]
L=re.findall(r'device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\).*?href="(splash-v3-[^"]+)"',s)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R)); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,d,f in L:
        pg=b.new_page(viewport={'width':int(w),'height':int(h)},device_scale_factor=int(d)); pg.goto(f'http://127.0.0.1:{sv.server_port}/manifest.webmanifest')
        pg.set_content(f'<base href="http://127.0.0.1:{sv.server_port}/"><body style="margin:0">'+sc+'<style>#hcSc *{animation-play-state:paused!important}#hcSc .se{display:none}</style><script>hcSc("sp")</script>'); pg.wait_for_timeout(400)
        Image.open(io.BytesIO(pg.screenshot())).convert('RGB').quantize(256,dither=Image.Dither.FLOYDSTEINBERG).save(f'{R}/{f}',optimize=True); print(f,os.path.getsize(f'{R}/{f}')//1024,'KB'); pg.close()
    pg=b.new_page(viewport={'width':393,'height':852},device_scale_factor=2); pg.goto(f'http://127.0.0.1:{sv.server_port}/manifest.webmanifest'); pg.set_content(f'<base href="http://127.0.0.1:{sv.server_port}/"><body style="margin:0">'+sc+'<script>hcSc("sp")</script>')
    for i,t in enumerate((450,350,900)): pg.wait_for_timeout(t); pg.screenshot(path=f'/tmp/play/sp{i}.png')
    b.close()
