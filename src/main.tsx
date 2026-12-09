import { bootNative } from "./native";

// Uygulamada önce kayıt geri yüklenir (src/native.ts), sonra oyun açılır. Webde bootNative hemen döner.
bootNative().finally(() => import("./start"));
