import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// "single" modu: tek dosyalık HTML (önizleme / paylaşım için)
// normal build: Vercel ve Capacitor için klasik dist/
export default defineConfig(({ mode }) => ({
  plugins: mode === "single" ? [react(), viteSingleFile()] : [react()],
  base: "./",
  build: {
    outDir: mode === "single" ? "dist-single" : "dist",
    assetsInlineLimit: mode === "single" ? 100_000_000 : 4096,
    // demo.html: sadece Arka Soda (src/edition.ts). Tek dosyalık sürümde sadece tam oyun.
    rollupOptions: mode === "single" ? undefined : { input: { main: "index.html", demo: "demo.html" } },
  },
}));
