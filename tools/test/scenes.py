import time,json,sys
from playwright.sync_api import sync_playwright
import os; base=json.load(open(os.environ.get('SAVE',os.path.join(os.path.dirname(os.path.abspath(__file__)),'fixtures','klinik_mid.json'))))
out=os.environ.get('OUT','shots')
os.makedirs(out,exist_ok=True)
def run(pg, save, clicks, name, until=None):
    pg.goto("http://localhost:8765/index.html"); time.sleep(0.3)
    pg.evaluate("s=>localStorage.setItem('kapi-save',s)",json.dumps(save)); pg.reload(); time.sleep(0.5); pg.click("text=Devam et"); time.sleep(0.9)
    for _ in range(12):
        if pg.locator(".shop-screen").count(): pg.click(".shop-screen .big-btn"); time.sleep(0.8)
        elif pg.locator(".bills").count(): pg.click(".bills .big-btn"); time.sleep(0.8)
        else: break
    shots=0
    for k in range(clicks+1):
        txt = pg.locator(".scene-text").inner_text() if pg.locator(".scene-text").count() else ""
        if until is None or any(u in txt for u in until):
            time.sleep(0.9); pg.screenshot(path=f"{out}/{name}_{k:02d}.png"); shots+=1
        if pg.locator(".choice-btn:not([disabled])").count(): 
            pg.screenshot(path=f"{out}/{name}_{k:02d}_choice.png"); pg.locator(".choice-btn:not([disabled])").first.click()
        else: pg.click(".scene")
        time.sleep(0.35)
    return shots
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
    which=sys.argv[1]
    if which=="venues":
        for cp,nm in [({"at":"locaIntro"},"loca"),({"at":"bortieIntro"},"bortie"),({"at":"klinikIntro"},"klinik")]:
            s=dict(base); s["cp"]=cp; run(pg,s,0,nm)
        s=dict(base); s["cp"]={"at":"intro"}; run(pg,s,18,"arka",until=["Bilirim orayı"])
    if which=="k1":
        s=dict(base); s["cp"]={"at":"after","venue":"klinik","n":1,"extra":0}; run(pg,s,3,"k1")
    if which=="k4":
        s=dict(base); s["cp"]={"at":"after","venue":"klinik","n":4,"extra":0}; run(pg,s,14,"k4")
    if which=="fin":
        s=dict(base); s["cp"]={"at":"after","venue":"klinik","n":6,"extra":0}
        s["flags"]=dict(s["flags"], **json.loads(sys.argv[2]) if len(sys.argv)>2 else {})
        run(pg,s,60,"fin")
    b.close()
