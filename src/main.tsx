import { createRoot } from "react-dom/client";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-ext-500.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/barlow/latin-ext-700.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-ext-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-ext-700.css";
import "./styles.css";
import App from "./App";
import Gallery from "./components/Gallery";

createRoot(document.getElementById("root")!).render(location.hash === "#galeri" ? <Gallery /> : <App />);
