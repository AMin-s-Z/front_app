import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const initial = (localStorage.getItem("theme") as "dark" | "light" | null) ??
    (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const [theme, setTheme] = useState<"dark" | "light">(initial);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <button
      className="btn btn-outline"
      onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      title="تغییر تم"
      aria-label="تغییر تم"
    >
      {theme === "dark" ? "☀️ روشن" : "🌙 تاریک"}
    </button>
  );
}
