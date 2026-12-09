import { bootNative } from "./native";

// Uygulamada önce kayıt geri yüklenir (src/native.ts), sonra oyun açılır. Webde bootNative hemen döner.
// Oyun parçası yüklenemezse index.html'deki açılış güvencesi hata ekranını gösterir (siyah ekran kalmasın).
const fail = (e: unknown) => (window as unknown as { __kapiFail?: (e: unknown) => void }).__kapiFail?.(e);
bootNative()
  .finally(() => import("./start"))
  .catch(fail);
