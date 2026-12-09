import { bootNative } from "./native";
import { mount } from "./start";

// Oyun tek parça yüklenir (Safari'de ayrı parçanın dinamik yüklenmesi sessizce takılabiliyor).
// Kayıt localStorage'dan ilk çizimde okunur; uygulamada ondan önce Preferences'tan geri yüklenir (src/native.ts).
// Bir şey ters giderse index.html'deki açılış güvencesi hata ekranını gösterir.
type W = { __kapiFail?: (e: unknown) => void; __kapiStep?: (s: string) => void };
const w = window as unknown as W;
w.__kapiStep?.("main");
bootNative()
  .finally(() => {
    w.__kapiStep?.("boot");
    mount();
    w.__kapiStep?.("render");
  })
  .catch((e) => w.__kapiFail?.(e));
