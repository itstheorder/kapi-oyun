import os
import time, json
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/index.html"
errs = []
def save(pg): return json.loads(pg.evaluate("localStorage.getItem('kapi-save')") or "null")
def setsave(pg, s): pg.evaluate("s => localStorage.setItem('kapi-save', JSON.stringify(s))", s)
def reload(pg): pg.reload(); time.sleep(0.9)
def title_text(pg): return pg.locator(".screen.title").inner_text().replace("\n", " | ")
def cont(pg): pg.click(".screen.title .big-btn"); time.sleep(0.9)  # "Devam et" ya da bitmiş oyunda "Sonu tekrar gör"
def through_scenes(pg, until):
    for _ in range(160):
        if pg.locator(until).count(): return True
        if pg.locator(".fader.out").count(): time.sleep(0.2); continue
        if pg.locator(".choice-btn").count():
            pg.locator(".choice-btn:not([disabled])").first.click()
        elif pg.locator(".scene").count():
            try: pg.click(".scene", timeout=600)
            except Exception: pass
        elif pg.locator(".shop-screen").count():
            pg.click(".shop-screen .big-btn")
        elif pg.locator(".bills").count():
            pg.click(".bills .big-btn")
        elif pg.locator(".choice-btn").count():
            pg.locator(".choice-btn:not([disabled])").first.click()
        elif pg.locator(".phone-screen").count():
            time.sleep(1); 
            if pg.locator("text=Devam").count(): pg.click("text=Devam")
        time.sleep(0.3)
    return pg.locator(until).count() > 0
def st(pg): return json.loads(pg.evaluate("JSON.stringify(window.__kapi || null)") or "null")
def decide_some(pg, n):
    done = 0; t0 = time.time()
    while done < n and time.time() - t0 < 120:
        s = st(pg)
        if not pg.locator(".night").count(): break
        if not s or not s.get("party") or s.get("anim") or s.get("intro"):
            if pg.locator(".door-top .coach, .door-top .citation").count():
                try: pg.click(".door-top .coach, .door-top .citation", timeout=400)
                except Exception: pass
            time.sleep(0.3); continue
        P = s["party"]
        # mesaj kutusu sahnenin üstünde durur (misafirin balonunu örtebilir): oyuncu gibi önce mesajı geç
        if pg.locator(".door-top .coach, .door-top .citation").count():
            try: pg.click(".door-top .coach, .door-top .citation", timeout=400)
            except Exception: pass
            time.sleep(0.3); continue
        if P.get("mustRead"):
            for _ in range(len(P["lines"])):
                try: pg.click(".bubble", timeout=400)
                except Exception: pass
                time.sleep(0.08)
        ok = all(x["card"] and not x["fakeId"] and x["age"] >= 18 and not x["drunk"] for x in P["members"])
        pg.keyboard.press("ArrowRight" if ok else "ArrowLeft"); done += 1; time.sleep(0.75)
    return done
res = []
def check(name, cond, extra=""):
    res.append(("OK " if cond else "FAIL ") + name + (" :: " + str(extra) if extra else ""))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); time.sleep(0.8)
    pg.evaluate("localStorage.clear()"); reload(pg)
    check("ilk açılış kayıtsız", pg.locator("text=Başla").count() == 1)
    pg.click("text=Başla"); time.sleep(0.8)
    pg.fill("input", "Emir"); pg.click("text=Devam"); time.sleep(0.8)
    pg.locator(".pick-card").nth(2).click(); pg.click("text=Bu benim"); time.sleep(1)
    s = save(pg); check("seçimden sonra kayıt", s and s["cp"]["at"] == "intro" and s["look"] == 2, s and s["cp"])
    reload(pg); check("yenileyince Devam et", "Devam et" in title_text(pg), title_text(pg))
    pg.screenshot(path="/home/claude/test/save/title.png")
    cont(pg); check("intro sahnesine dönüş", pg.locator(".scene").count() == 1)
    through_scenes(pg, ".night"); time.sleep(0.3)
    s = save(pg); check("gece 1 kaydı", s["cp"] == {"at": "night", "venue": "arkasoda", "n": 1, "extra": 0}, s["cp"])
    time.sleep(2.3); decide_some(pg, 4)
    reload(pg); check("gece ortası yenileme etiketi", "1. gece" in title_text(pg), title_text(pg))
    cont(pg); time.sleep(0.4)
    check("gece 1 baştan", pg.locator(".night").count() == 1 and pg.locator(".hud-clock").inner_text() == "23:00", pg.locator(".hud-clock").inner_text() if pg.locator(".hud-clock").count() else "")
    time.sleep(2.3); decide_some(pg, 40)
    for _ in range(20):
        if pg.locator(".summary").count(): break
        time.sleep(0.4)
    s = save(pg); k1 = s["kasa"]
    check("gece sonu kaydı", s["cp"]["at"] == "after" and s["cp"]["n"] == 1 and k1 > 0, (s["cp"], k1))
    reload(pg); check("gece sonrası etiketi", "1. gecenin sonrası" in title_text(pg), title_text(pg))
    cont(pg)
    check("1. geceden sonra dükkan", pg.locator(".shop-screen").count() == 1)
    pg.click(".shop-screen .big-btn"); time.sleep(0.8)
    check("sahneye dönüş (Defne'nin odası)", "odası" in pg.locator(".scene").inner_text(), pg.locator(".scene").inner_text()[:80])
    through_scenes(pg, ".night"); time.sleep(0.3)
    s = save(pg); check("kasa iki kez sayılmadı", s["kasa"] == k1 and s["cp"]["n"] == 2, (s["kasa"], k1, s["cp"]))
    # Loca geçişi
    base = dict(s); base.update({"cp": {"at": "after", "venue": "arkasoda", "n": 6, "extra": 0}, "kasa": 244000, "rep": 90, "history": []})
    setsave(pg, base); reload(pg); cont(pg)
    through_scenes(pg, "text=Rıza seni çok övdü")
    s = save(pg); check("Loca'ya geçişte sıfırlama", s["cp"] == {"at": "locaIntro"} and s["kasa"] == 0 and s["rep"] == 50 and len(s["history"]) == 1, (s["cp"], s["kasa"], s["rep"], s["history"]))
    reload(pg); check("Loca geçiş etiketi", "Loca'ya geçiş" in title_text(pg), title_text(pg)); cont(pg)
    through_scenes(pg, ".night"); time.sleep(0.3)
    s = save(pg); check("Loca 1. gece, geçmiş tek kayıt", s["cp"] == {"at": "night", "venue": "loca", "n": 1, "extra": 0} and len(s["history"]) == 1 and s["kasa"] == 0, (s["cp"], s["history"], s["kasa"]))
    # başarısız mekan: ekstra vardiya
    fail = dict(s); fail.update({"cp": {"at": "after", "venue": "loca", "n": 6, "extra": 0}, "kasa": 5000, "rep": 60})
    setsave(pg, fail); reload(pg); cont(pg)
    through_scenes(pg, ".screen.extra")
    s = save(pg); check("ekstra vardiya kapısı kaydı", s["cp"] == {"at": "gate", "venue": "loca"}, s["cp"])
    reload(pg); cont(pg); check("kapıya dönüş", pg.locator(".screen.extra").count() == 1)
    pg.screenshot(path="/tmp/gate_dbg.png"); pg.click("text=Vardiyaya başla", timeout=5000); time.sleep(1)
    s = save(pg); check("ekstra gece kaydı", s["cp"] == {"at": "night", "venue": "loca", "n": 0, "extra": 1} and s["ext"] == 1, (s["cp"], s["ext"]))
    # final
    win = dict(s); win.update({"cp": {"at": "after", "venue": "loca", "n": 6, "extra": 0}, "kasa": 520000, "rep": 92, "ext": 0})
    setsave(pg, win); reload(pg); cont(pg)
    through_scenes(pg, "text=Ben Kerem")
    s = save(pg); check("Bortie'ye geçiş", s["cp"] == {"at": "bortieIntro"} and [h["title"] for h in s["history"]] == ["Arka Soda", "Loca"] and s["kasa"] == 0, (s["cp"], s["history"]))
    win2 = dict(s); win2.update({"cp": {"at": "after", "venue": "bortie", "n": 6, "extra": 0}, "kasa": 960000, "rep": 92, "ext": 0, "paid": ["bortie-6"]})
    setsave(pg, win2); reload(pg); cont(pg)
    through_scenes(pg, "text=Ben Leyla")
    s = save(pg); check("Klinik'e geçiş", s["cp"] == {"at": "klinikIntro"} and [h["title"] for h in s["history"]] == ["Arka Soda", "Loca", "Bortie"] and s["kasa"] == 0, (s["cp"], s["history"]))
    fin = dict(s); fin.update({"cp": {"at": "after", "venue": "klinik", "n": 6, "extra": 0}, "kasa": 300000, "paid": fin["paid"] + ["klinik-6"], "cep": 160000})
    setsave(pg, fin); reload(pg); cont(pg); time.sleep(0.8)
    check("finale dönüş", "Yeni yılın ilk sabahı" in pg.locator(".scene").inner_text(), pg.locator(".scene").inner_text()[:60])
    reload(pg); cont(pg); time.sleep(0.8)
    through_scenes(pg, ".screen.end")
    s = save(pg); check("son ekran kaydı", s["cp"] == {"at": "end"} and [h["title"] for h in s["history"]] == ["Arka Soda", "Loca", "Bortie", "Klinik"] and s["flags"].get("son"), (s["cp"], s["history"], s["flags"].get("son")))
    reload(pg); cont(pg); check("sona dönüş", pg.locator(".screen.end").count() == 1)
    # fatura bir kez ödenir: ödedikten sonra yenile, fatura tekrar gelmemeli
    bill = dict(s); bill.update({"cp": {"at": "after", "venue": "arkasoda", "n": 3, "extra": 0}, "cep": 36000, "debt": 0, "paid": []})
    setsave(pg, bill); reload(pg); cont(pg); time.sleep(0.5)
    check("3. gece sonrası fatura ekranı", pg.locator(".bills").count() == 1)
    pg.click(".bills .big-btn"); time.sleep(1)
    check("faturadan sonra dükkan", pg.locator(".shop-screen").count() == 1)
    pg.locator(".shop-screen .seg-btn").first.click(); time.sleep(0.3)
    s2b = save(pg); check("UV alındı", s2b["gear"] == ["uv"] and s2b["cep"] == 4000, (s2b["gear"], s2b["cep"]))
    pg.click(".shop-screen .big-btn"); time.sleep(1)
    s2 = save(pg); s2["cep"] += 10000; check("fatura ödendi, kayıtta", s2["cep"] == 14000 and "arkasoda-3" in s2["paid"], (s2["cep"], s2["paid"]))
    reload(pg); cont(pg); time.sleep(0.5)
    check("yenileyince fatura tekrar gelmez", pg.locator(".bills").count() == 0 and pg.locator(".phone-screen").count() == 1)
    s3 = save(pg); check("cep aynı kaldı", s3["cep"] == 4000, s3["cep"])
    # eksik para: Süleyman borcu
    bill2 = dict(s3); bill2.update({"cp": {"at": "after", "venue": "arkasoda", "n": 6, "extra": 0}, "cep": 8000, "debt": 0, "paid": ["arkasoda-3"], "kasa": 280000, "rep": 90})
    setsave(pg, bill2); reload(pg); cont(pg); time.sleep(0.5)
    pg.click(".bills .big-btn"); time.sleep(1)
    s4 = save(pg); check("eksik para borca yazıldı", s4["cep"] == 0 and s4["debt"] == 16000, (s4["cep"], s4["debt"]))
    setsave(pg, s); reload(pg); cont(pg)
    pg.click("text=Baştan oyna"); time.sleep(1)
    check("baştan oyna kaydı siler", save(pg) is None and pg.locator("text=Başla").count() == 1)
    # yeni oyun onayı
    setsave(pg, win); reload(pg)
    pg.click("text=Yeni oyun"); time.sleep(0.3)
    check("yeni oyun onay ister", "Emin misin" in title_text(pg) and save(pg) is not None)
    pg.screenshot(path="/home/claude/test/save/confirm.png")
    pg.click("text=Emin misin"); time.sleep(0.8)
    check("onay sonrası isim ekranı, kayıt duruyor", pg.locator("input").count() == 1 and save(pg) is not None)
    old = dict(win); old.update({"v": 2, "cp": {"at": "end"}, "kasa": 130000, "rep": 92}); old.pop("gear", None)
    old["history"] = [{"title": "Arka Soda", "kasa": 60000, "rep": 90, "nights": 6}, {"title": "Loca", "kasa": 130000, "rep": 92, "nights": 6}]
    setsave(pg, old); reload(pg)
    check("eski kayıt etiketi", "Bortie" in title_text(pg), title_text(pg)); cont(pg)
    check("eski kayıt Bortie girişine", "Maslak" in pg.locator(".scene").inner_text(), pg.locator(".scene").inner_text()[:60])
    s5 = save(pg); check("eski kayıt sıfırlandı", s5["kasa"] == 0 and len(s5["history"]) == 2 and s5["gear"] == [], (s5["kasa"], s5["history"]))
    v3 = dict(old); v3.update({"v": 3, "cp": {"at": "end"}, "kasa": 250000, "gear": ["uv"]})
    v3["history"] = old["history"] + [{"title": "Bortie", "kasa": 250000, "rep": 90, "nights": 6}]
    setsave(pg, v3); reload(pg)
    check("v3 kaydı Klinik'e", "Klinik" in title_text(pg), title_text(pg)); cont(pg)
    s6 = save(pg); check("v3 kaydı sıfırlandı", s6["kasa"] == 0 and len(s6["history"]) == 3 and s6["bribeTotal"] == 0, (s6["kasa"], len(s6["history"])))
    v4 = dict(win); v4.update({"v": 4, "cp": {"at": "night", "venue": "klinik", "n": 4, "extra": 0}, "cep": 25000, "kasa": 100000, "debt": 1000, "bribeTotal": 3000, "flags": {}, "warned": []})
    v4["history"] = [{"title": "Arka Soda", "kasa": 60000, "rep": 90, "nights": 6}]
    setsave(pg, v4); reload(pg); cont(pg); time.sleep(0.5)
    s7 = save(pg); check("v4 parası 4 katına çıktı", s7["cep"] == 100000 and s7["kasa"] == 400000 and s7["debt"] == 4000 and s7["bribeTotal"] == 12000 and s7["history"][0]["kasa"] == 240000, (s7["cep"], s7["kasa"], s7["debt"]))
    check("v4 Klinik oyuncusu senedi dükkanda görür, kaydırma öğretimi yok", s7["flags"].get("senet_k2") == "sonra" and "swipe" in s7["warned"], (s7["flags"], s7["warned"]))
    # bozuk kayıt
    pg.evaluate("localStorage.setItem('kapi-save', '{bozuk')"); reload(pg)
    check("bozuk kayıtta çökmez", pg.locator("text=Başla").count() == 1)
    b.close()
print("\n".join(res)); print("ERRS", errs)
