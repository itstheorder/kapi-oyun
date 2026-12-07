import os
import base64,io,wave,time
import numpy as np
from playwright.sync_api import sync_playwright
def get(url):
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        pg=b.new_page(); pg.goto(url); time.sleep(0.5)
        s=pg.evaluate("window.__crowdWav(15)",); b.close(); return base64.b64decode(s)
def metrics(raw,name):
    w=wave.open(io.BytesIO(raw)); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).mean(1)/32768
    open(f"{name}.wav","wb").write(raw)
    sr=44100; X=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/sr)
    band=lambda a,b: X[(f>=a)&(f<b)].sum()/X.sum()*100
    rms=20*np.log10(np.sqrt((x**2).mean())+1e-9)
    # pürüzlülük: 20-80 Hz arası genlik dalgalanması (vızıltı/titreşim hissi)
    env=np.abs(x); E=np.abs(np.fft.rfft(env-env.mean()))**2; fe=np.fft.rfftfreq(len(env),1/sr)
    rough=E[(fe>=20)&(fe<150)].sum()/E[(fe>=0.5)&(fe<150)].sum()*100
    cent=(f*X).sum()/X.sum()
    print(f"{name}: rms {rms:.1f} dB, centroid {cent:.0f} Hz, <300 {band(0,300):.0f}%, 300-800 {band(300,800):.0f}%, 800-2k {band(800,2000):.0f}%, >2k {band(2000,22050):.1f}%, pürüz {rough:.0f}%")
metrics(get("http://localhost:8766/index.html"),"crowd_old")
metrics(get("http://localhost:8765/index.html"),"crowd_new")
