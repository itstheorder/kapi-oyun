import os; os.makedirs("shots", exist_ok=True)
import time,json
from playwright.sync_api import sync_playwright
base=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fixtures','klinik_mid.json'))); base["cp"]={"at":"night","venue":"klinik","n":2,"extra":0}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
    pg.goto("http://localhost:8765/index.html"); time.sleep(0.3)
    pg.evaluate("s=>localStorage.setItem('kapi-save',s)",json.dumps(base)); pg.reload(); time.sleep(0.5); pg.click("text=Devam et"); time.sleep(3.4)
    for _ in range(5):
        if pg.locator(".door-top .coach").count(): pg.click(".door-top .coach"); time.sleep(0.3)
    pg.screenshot(path="shots/sw0.png")
    box=pg.locator(".guest").bounding_box(); cx=box["x"]+box["width"]/2; cy=box["y"]+box["height"]*0.6
    pg.mouse.move(cx,cy); pg.mouse.down()
    for k in range(1,9): pg.mouse.move(cx+k*7,cy); time.sleep(0.016)
    time.sleep(0.1); pg.screenshot(path="shots/sw1.png")
    for k in range(9,20): pg.mouse.move(cx+k*7,cy); time.sleep(0.016)
    pg.screenshot(path="shots/sw2.png")
    pg.mouse.up(); time.sleep(0.15); pg.screenshot(path="shots/sw3.png"); time.sleep(0.2); pg.screenshot(path="shots/sw4.png")
    print(pg.evaluate("getComputedStyle(document.querySelector('.stage')).getPropertyValue('--dx')"))
    # FPS ölçümü: sürükleme sırasında kare süreleri
    time.sleep(2.5)
    for _ in range(5):
        if pg.locator(".door-top .coach, .door-top .citation").count(): pg.click(".door-top .coach, .door-top .citation"); time.sleep(0.3)
    time.sleep(1)
    box=pg.locator(".guest").bounding_box(); cx=box["x"]+box["width"]/2; cy=box["y"]+box["height"]*0.6
    pg.evaluate("window.__f=[];(function l(t){window.__f.push(t); if(window.__f.length<400) requestAnimationFrame(l)})(performance.now())")
    pg.mouse.move(cx,cy); pg.mouse.down()
    for k in range(60): pg.mouse.move(cx-k*1.2,cy); time.sleep(0.008)
    pg.mouse.move(cx-30,cy); pg.mouse.up()
    time.sleep(0.5)
    f=pg.evaluate("window.__f"); d=[f[i+1]-f[i] for i in range(len(f)-1)]
    print("frames",len(d),"max ms",round(max(d),1),"avg",round(sum(d)/len(d),1))
    b.close()
