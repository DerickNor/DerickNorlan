import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/inter";
import "./styles/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// A hello for anyone who opens the console
console.log(
  "%c Derick Norlan %c iOS developer · try the Konami code on the hero ↑↑↓↓←→←→BA",
  "background:#3d8bff;color:#fff;padding:4px 8px;border-radius:6px 0 0 6px;font-weight:600",
  "background:#0f1624;color:#9ec5ff;padding:4px 8px;border-radius:0 6px 6px 0",
);
console.log("Source: https://github.com/DerickNor/DerickNorlan");
