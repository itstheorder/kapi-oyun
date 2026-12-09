import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts/baloo.css";
import "./styles.css";
import App from "./App";
import Gallery from "./components/Gallery";
import { renderCrowdWav } from "./crowd";
import { sound } from "./audio";
// sadece ses testi için
(window as unknown as { __crowdWav: typeof renderCrowdWav }).__crowdWav = renderCrowdWav;

// Çizim sırasında hata olursa ekran kararmasın: index.html'deki hata ekranı açılır. Kayda dokunmaz.
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    (window as unknown as { __kapiFail?: (e: unknown) => void }).__kapiFail?.(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function mount() {
  // uygulamada ses ayarları geri yüklenmiş olabilir (src/native.ts)
  sound.reloadSettings();
  createRoot(document.getElementById("root")!).render(<Guard>{location.hash === "#galeri" ? <Gallery /> : <App />}</Guard>);
}
