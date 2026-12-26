import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/font.generated.css";
import "./styles/game.css";
import "./styles/title.css";
import "./styles/computer.css";
import "./styles/beyond.css";
import "./uncounted/uncounted.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
