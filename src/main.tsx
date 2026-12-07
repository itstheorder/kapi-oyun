import { createRoot } from "react-dom/client";
import "./fonts/baloo.css";
import "./styles.css";
import App from "./App";
import Gallery from "./components/Gallery";
import { renderCrowdWav } from "./crowd";
// sadece ses testi için
(window as unknown as { __crowdWav: typeof renderCrowdWav }).__crowdWav = renderCrowdWav;

createRoot(document.getElementById("root")!).render(location.hash === "#galeri" ? <Gallery /> : <App />);
