// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { AuthProvider } from "./lib/auth";

// ---- Theme bootstrap (before render) ----
const saved = localStorage.getItem("theme");
if (saved === "dark" || saved === "light") {
  document.documentElement.setAttribute("data-theme", saved);
} else {
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", prefersDark ? "dark" : "light");
}

// ---- PWA: register service worker (vite-plugin-pwa) ----
import { registerSW } from "virtual:pwa-register";

// registerSW برمی‌گرده: تابع updateSW
const updateSW = registerSW({
  // اگر بخوای service worker سریع نصب/فعال بشه، true بذار
  immediate: true,

  // وقتی نسخه جدید آماده شد (waiting):
  onNeedRefresh() {
    // اینجا می‌تونی Toast سفارشی نشون بدی؛ فعلاً با confirm ساده:
    const ok = confirm("نسخهٔ جدید آماده است. بروزرسانی شود؟");
    if (ok) {
      // باعث skipWaiting و reload می‌شود
      updateSW();
    }
  },

  // وقتی اپ برای آفلاین آماده شد (اولین نصب موفق):
  onOfflineReady() {
    // می‌تونی یک Toast کوچک نمایش بدهی
    console.log("اپ برای استفاده آفلاین آماده شد ✨");
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
