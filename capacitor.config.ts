import type { CapacitorConfig } from "@capacitor/cli";

// Mobil uygulama (iOS + Android). Web sürümü bundan etkilenmez.
// appId mağazaya ilk yüklemeden sonra değiştirilemez; değişirse oyuncu kayıtları yeni uygulamaya taşınmaz.
const config: CapacitorConfig = {
  appId: "com.itstheorder.kapi",
  appName: "Kapı",
  webDir: "dist",
  backgroundColor: "#14121a",
  ios: { contentInset: "never", backgroundColor: "#14121a" },
  android: { backgroundColor: "#14121a" },
  plugins: {
    SystemBars: { insetsHandling: "css", style: "DARK", initialViewportFitValueHint: "cover" },
  },
};

export default config;
