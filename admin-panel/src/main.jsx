import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./admin.css";
import App from "./App.jsx";

// ---- Light / Dark toggle (optional) ----
// Without this block the panel still follows the device theme automatically.
const MOON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const SUN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

function setupThemeToggle() {
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;

  const isDark = () =>
    root.dataset.theme === "dark" ||
    (!root.dataset.theme &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "theme-toggle";

  const paint = () => {
    button.innerHTML = isDark() ? SUN : MOON;
    button.setAttribute(
      "aria-label",
      isDark() ? "Switch to light mode" : "Switch to dark mode",
    );
  };

  button.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
    paint();
  });

  document.body.appendChild(button);
  paint();
}

setupThemeToggle();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
