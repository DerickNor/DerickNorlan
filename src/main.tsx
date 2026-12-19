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
  "background:#7c5cff;color:#fff;padding:4px 8px;border-radius:6px 0 0 6px;font-weight:600",
  "background:#16141f;color:#c9bbff;padding:4px 8px;border-radius:0 6px 6px 0",
);
console.log("Source: https://github.com/DerickNor/DerickNorlan");
