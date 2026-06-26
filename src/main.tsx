import React from "react";
import ReactDOM from "react-dom/client";
import "./main.css";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { MainWindow } from "./windows/MainWindow";
import { OverlayWindow } from "./windows/OverlayWindow";

const label = getCurrentWindow().label;

if (label === "overlay") {
  document.body.style.background = "transparent";
  document.documentElement.style.background = "transparent";
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    {label === "overlay" ? <OverlayWindow /> : <MainWindow />}
  </React.StrictMode>,
);
