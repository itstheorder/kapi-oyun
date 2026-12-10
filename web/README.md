# web/

Sadece web sitesine (Vercel) eklenen hazır sayfalar. Mobil uygulamaya girmez
(Capacitor yalnızca dist/ klasörünü alır; bu klasör dist'e vercel.json'daki
buildCommand ile, `npm run build` bittikten sonra kopyalanır).

## v1/  ->  kapi-oyun.vercel.app/v1

Oyunun repodaki ilk sürümü (commit 4d0b300, "KAPI prototip v8"), derlenmiş hali.
Kaynak koda dokunulmaz; yeniden üretmek için:

    git worktree add /tmp/v1 4d0b300 && cd /tmp/v1
    # kayıt anahtarları ana oyunla çakışmasın:
    sed -i 's/"kapi-save"/"kapi-v1-save"/' src/game/save.ts
    sed -i 's/"kapi-settings"/"kapi-v1-settings"/' src/audio.ts
    npm ci && npx vite build --base /v1/
    # dist/index.html'deki ./ bağlantıları /v1/ yapılır, manifest start_url/scope = /v1/

Kayıt: v1 yalnızca `kapi-v1-save` ve `kapi-v1-settings` anahtarlarını kullanır.
Ana oyunun `kapi-save`, `kapi-settings`, `kapi-unlock`, `kapi-lang` anahtarlarına
ve demonun `kapi-demo-save` anahtarına dokunmaz.
