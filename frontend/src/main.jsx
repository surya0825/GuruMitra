import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Session } from "./context/AuthContext";
import App from "./App";
import "@fontsource-variable/dm-sans";
import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource/dm-serif-display/latin-400-italic.css";
import "./index.css";
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Session>
      <App />
    </Session>
  </BrowserRouter>,
);
