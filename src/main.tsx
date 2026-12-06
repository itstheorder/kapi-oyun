import { createRoot } from "react-dom/client";
import "@fontsource/rubik/latin-500.css";
import "@fontsource/rubik/latin-ext-500.css";
import "@fontsource/rubik/latin-800.css";
import "@fontsource/rubik/latin-ext-800.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-ext-500.css";
import "./styles.css";
import App from "./App";
import Gallery from "./components/Gallery";

createRoot(document.getElementById("root")!).render(location.hash === "#galeri" ? <Gallery /> : <App />);
