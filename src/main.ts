import "leaflet/dist/leaflet.css";
import "./styles/main.css";
import "./styles/cutscenes.css";
import "./styles/comic_theme.css";
import "./styles/rpg.css";
import "./styles/auth_admin.css";
import { bootstrapApp } from "./ui/app";

declare global {
  interface Window {
    VE: Record<string, unknown>;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.VE = bootstrapApp();
});
