import os; os.makedirs("shots", exist_ok=True)
import time,json
from playwright.sync_api import sync_playwright
from PIL import Image
base=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fixtures','klinik_mid.json')))
crops=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
    for cp in [{"at":"night","venue":"klinik","n":2,"extra":0},{"at":"night","venue":"arkasoda","n":2,"extra":0}]:
        s=dict(base); s["cp"]=cp
        pg.goto("http://localhost:8765/index.html"); time.sleep(0.3)
        pg.evaluate("s=>localStorage.setItem('kapi-save',s)",json.dumps(s)); pg.reload(); time.sleep(0.5); pg.click("text=Devam et"); time.sleep(3.2)
        n=0; t0=time.time()
        while n<5 and time.time()-t0<40:
            if pg.locator(".door-top .coach, .door-top .citation").count():
                try: pg.click(".door-top .coach, .door-top .citation", timeout=500)
                except Exception: pass
                time.sleep(0.3); continue
            if not pg.locator(".bubble").count(): time.sleep(0.3); continue
            time.sleep(0.5)
            bb=pg.locator(".bubble").bounding_box()
            pg.screenshot(path=f"/tmp/t{len(crops)}.png")
            crops.append((f"/tmp/t{len(crops)}.png",bb))
            st=pg.evaluate("JSON.stringify(window.__kapi.party && window.__kapi.party.lines.length)")
            for _ in range(int(st or 1)): 
                try: pg.click(".bubble",timeout=500)
                except Exception: pass
                time.sleep(0.15)
            pg.keyboard.press("ArrowLeft"); time.sleep(1.2); n+=1
    b.close()
ims=[]
for f,bb in crops:
    im=Image.open(f); x0=max(0,int(bb["x"]*2)-30); y0=int(bb["y"]*2)-50
    ims.append(im.crop((x0,y0,x0+640,y0+50+int(bb["height"]*2)+20)))
H=sum(i.height for i in ims); o=Image.new("RGB",(640,H)); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height
o.save("shots/tags.png"); print(len(ims))
