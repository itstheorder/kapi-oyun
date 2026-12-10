# web/

Sadece web sitesine (Vercel) eklenen hazır sayfalar. Mobil uygulamaya girmez
(Capacitor yalnızca dist/ klasörünü alır; bu klasör dist'e vercel.json'daki
buildCommand ile, `npm run build` bittikten sonra kopyalanır).

## v1/  ->  kapi-oyun.vercel.app/v1

Oyunun ilk tam sürümü (commit e01b4f8, "v15": dört mekan, Klinik, final ve üç son), derlenmiş hali.
Kaynak koda dokunulmaz; yeniden üretmek için:

    git worktree add /tmp/v1 e01b4f8 && cd /tmp/v1
    # kayıt anahtarları ana oyunla çakışmasın:
    sed -i 's/"kapi-save"/"kapi-v1-save"/' src/game/save.ts
    sed -i 's/"kapi-settings"/"kapi-v1-settings"/' src/audio.ts
    # index.html'deki ./ bağlantıları /v1/, manifest start_url/scope = /v1/ yapılır
    npm ci && npx vite build --base /v1/

Kayıt: v1 yalnızca `kapi-v1-save` ve `kapi-v1-settings` anahtarlarını kullanır.
Ana oyunun `kapi-save`, `kapi-settings`, `kapi-unlock`, `kapi-lang` anahtarlarına
ve demonun `kapi-demo-save` anahtarına dokunmaz.
