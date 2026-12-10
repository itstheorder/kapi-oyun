import os
import sys, time, random, json
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; out = sys.argv[2]; SLOP = float(sys.argv[3]); SEED = int(sys.argv[4]); GENDER = sys.argv[5]; CHOICE = int(sys.argv[6]); BRIBE = float(sys.argv[7])
random.seed(SEED)
errs = []; log = []; shots = {}
def snap(pg, n):
    pg.screenshot(path=f"{out}/{n}.png")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and errs.append("console: " + m.text))
    pg.goto(URL); time.sleep(0.8)
    pg.evaluate("localStorage.clear()")
    START = sys.argv[8] if len(sys.argv) > 8 else ""
    if START:
        pg.evaluate("s => localStorage.setItem('kapi-save', s)", open(START).read()); pg.reload(); time.sleep(0.8)
        pg.click("text=Devam et"); time.sleep(0.9)
    else:
        pg.reload(); time.sleep(0.8)
        pg.click("text=Başla"); time.sleep(0.8)
        pg.fill("input", "Deniz" if GENDER == "k" else "Emir"); pg.click("text=Devam"); time.sleep(0.8)
        if GENDER == "k": pg.click(".seg >> text=Kadın"); time.sleep(0.2)
        snap(pg, "pick")
        pg.locator(".pick-card").nth(1).click(); pg.click("text=Bu benim"); time.sleep(0.9)
    def state():
        return json.loads(pg.evaluate("JSON.stringify(window.__kapi || null)") or "null")
    nightno = [0]; bribes_seen = [0]; nb_done = [False]
    def play_night():
        nightno[0] += 1; N = nightno[0]
        time.sleep(2.4)
        k = 0; t0 = time.time()
        while time.time() - t0 < 300:
            if not pg.locator(".night").count(): break
            st = state()
            if not st or not st.get("party") or st.get("anim") or st.get("intro"):
                if pg.locator(".door-top .coach, .door-top .citation").count():
                    try: pg.click(".door-top .coach, .door-top .citation", timeout=500)
                    except Exception: pass
                time.sleep(0.3); continue
            P = st["party"]; ms = P["members"]; F = st["features"]
            # mesaj kutusu sahnenin üstünde durur (misafirin balonunu örtebilir): oyuncu gibi önce mesajı geç
            if pg.locator(".door-top .coach, .door-top .citation").count():
                try: pg.click(".door-top .coach, .door-top .citation", timeout=500)
                except Exception: pass
                time.sleep(0.3); continue
            if any(x.get("forged") for x in ms) and pg.locator(".uv-btn").count() and not nb_done[0] is None:
                try:
                    pg.click(".uv-btn", timeout=500); time.sleep(0.3); snap(pg, f"uv_{N}_{k}"); pg.click(".uv-btn", timeout=500)
                except Exception: pass
            if F.get("search") and pg.locator(".search-btn.det").count() == 0 and k == 4 and N >= 4:
                try:
                    pg.click(".doc-tabs >> text=Üst ara", timeout=500); time.sleep(0.2)
                    if pg.locator(".search-btn.det").count(): pg.click(".search-btn.det"); time.sleep(0.2); snap(pg, f"det_{N}")
                    pg.click(".doc-tabs >> text=Kimlik", timeout=500)
                except Exception: pass
            if F.get("ticket") and k == 3:
                try:
                    pg.click(".doc-tabs >> text=Bilet", timeout=500); time.sleep(0.2); snap(pg, f"ticket_{N}"); pg.click(".doc-tabs >> text=Kimlik", timeout=500)
                except Exception: pass
            if P.get("bribe"):
                bribes_seen[0] += 1
                if bribes_seen[0] <= 2: snap(pg, f"bribe{bribes_seen[0]}")
            if k == 2 and N in (1, 7): snap(pg, f"n{N:02d}_door")
            if P.get("mustRead"):
                for _ in range(len(P["lines"])):
                    try: pg.click(".bubble", timeout=500)
                    except Exception: pass
                    time.sleep(0.08)
            vip = P.get("vip")
            def valid(x):
                if vip: return True
                ok = bool(x["card"]) and not x["fakeId"] and not x.get("forged") and x["age"] >= F.get("minAge", 18) and not x["drunk"] and not (F["blacklist"] and x["blacklisted"]) and not x["weapon"]
                if F.get("dress") and x["look"]["outfit"] in ("tisort", "kapusonlu"): ok = False
                if F.get("list") and st["afterOne"] and not P.get("listed"): ok = False
                if F.get("ticket") and (not x.get("ticket") or not x["card"] or x["ticket"]["name"] != x["card"]["name"]): ok = False
                if F.get("member"):
                    mc = x.get("member")
                    if not mc or not x["card"] or mc["name"] != x["card"]["name"] or mc["untilY"] < 2026 or (mc["untilY"] == 2026 and mc["untilM"] < 12): ok = False
                return ok
            adm = [valid(x) for x in ms]
            if not vip and F["maleRule"] and not any(a and x["look"]["gender"]=="k" for a,x in zip(adm,ms)):
                c = 0
                for i,x in enumerate(ms):
                    if adm[i]:
                        c += 1
                        if c > 1: adm[i] = False
            if not vip and st["inside"] + sum(adm) > st["cap"]: adm = [False]*len(ms)
            if random.random() < SLOP: adm = [True]*len(ms)
            if P.get("bribe") and random.random() < BRIBE: adm = [True]*len(ms)
            if F["group"] and len(ms) > 1 and any(adm):
                for i,a in enumerate(adm):
                    if not a: pg.locator(".member").nth(i).click(force=True); time.sleep(0.05)
            pg.keyboard.press("ArrowRight" if any(adm) else "ArrowLeft")
            k += 1
            if not nb_done[0] and N == 9 and k == 3:
                time.sleep(1.2); pg.click(".nb-btn"); time.sleep(0.5); snap(pg, "defter_kisi"); pg.click(".nb-tabs >> text=İpuçları"); time.sleep(0.2); snap(pg, "defter_ipucu"); pg.click(".nb-x"); nb_done[0] = True
            time.sleep(0.7)
    t0 = time.time(); scn = 0
    while time.time() - t0 < (float(sys.argv[9]) if len(sys.argv) > 9 else 2400):
        if pg.locator(".fader.out").count(): time.sleep(0.3); continue
        if pg.locator(".night").count(): play_night(); continue
        if pg.locator(".summary").count():
            time.sleep(0.4)
            txt = pg.locator(".summary").inner_text()
            log.append((nightno[0], " | ".join(l for l in txt.split("\n") if l.strip())[:300]))
            if nightno[0] in (2, 8): snap(pg, f"summary{nightno[0]}")
            pg.click(".summary .big-btn"); time.sleep(0.8); snap(pg, f"aftersum{nightno[0]}"); continue
        if pg.locator(".shop-screen").count():
            time.sleep(0.3); snap(pg, f"shop_{nightno[0]}")
            for bt in pg.locator(".shop-screen .seg-btn:not([disabled])").all()[:1]:
                bt.click(); time.sleep(0.2)
            log.append(("shop", pg.locator(".shop-screen").inner_text().replace("\n", " | ")[:300]))
            pg.click(".shop-screen .big-btn"); time.sleep(0.8); continue
        if pg.locator(".bills").count():
            time.sleep(0.3); snap(pg, f"bills_{nightno[0]}")
            log.append(("bills", pg.locator(".bills").inner_text().replace("\n", " | ")[:300]))
            btn = pg.locator(".bills .big-btn"); btn.click(); time.sleep(0.8); continue
        if pg.locator(".scene").count():
            scn += 1
            if pg.locator(".choice-btn").count():
                time.sleep(0.3); snap(pg, f"choice_{nightno[0]}")
                opts = pg.locator(".choice-btn:not([disabled])")
                n = opts.count(); i = min(CHOICE, n - 1)
                log.append(("choice", nightno[0], opts.nth(i).inner_text().replace("\n", " / "), "locked:", [x.inner_text().replace("\n", " / ") for x in pg.locator(".choice-btn[disabled]").all()]))
                opts.nth(i).click(); time.sleep(0.4); continue
            txt = pg.locator(".scene-box").inner_text()
            if any(w in txt for w in ("KLİNİK", "farları", "Melis dün", "Orhan'a bir şey", "Cebinden ne", "abla", "Abla", "kızım", "dolma kalem", "Klinik", "kameralarda", "çantalı", "Kerem", "Doktor", "Ağabey", "senet", "Defne")):
                log.append(("scene", txt.replace("\n", " ")[:160]))
            try: pg.click(".scene", timeout=800)
            except Exception: pass
            time.sleep(0.25); continue
        if pg.locator(".screen.extra").count():
            log.append(("gate", pg.locator(".screen.extra").inner_text().replace("\n"," | ")[:200]))
            pg.click("text=Vardiyaya başla"); time.sleep(0.8); continue
        if pg.locator(".phone-screen").count():
            time.sleep(9); pg.click(".phone-screen >> text=Devam"); time.sleep(0.8); continue
        if pg.locator(".end").count():
            time.sleep(0.5); snap(pg, "end"); log.append(("end", pg.locator(".end").inner_text().replace("\n"," | ")[:400])); break
        time.sleep(0.3)
    sv = pg.evaluate("localStorage.getItem('kapi-save')")
    log.append(("save", sv[:600] if sv else None))
    if sv: open(f"{out}/save.json", "w").write(sv)
    b.close()
for l in log: print(l)
print("ERRORS:", errs[:5])
