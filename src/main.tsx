import { createRoot } from "react-dom/client";
import "@fontsource/baloo-2/latin-500.css";
import "@fontsource/baloo-2/latin-ext-500.css";
import "@fontsource/baloo-2/latin-600.css";
import "@fontsource/baloo-2/latin-ext-600.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-ext-700.css";
import "./styles.css";
import App from "./App";
import Gallery from "./components/Gallery";
import { renderCrowdWav } from "./crowd";
// sadece ses testi için
(window as unknown as { __crowdWav: typeof renderCrowdWav }).__crowdWav = renderCrowdWav;

createRoot(document.getElementById("root")!).render(location.hash === "#galeri" ? <Gallery /> : <App />);
