// src/pages/SettingsPage.tsx
import { useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";
type Lang = "fa" | "en";

export default function SettingsPage() {
  // --- load saved
  const savedTheme = useMemo(() => (localStorage.getItem("theme") as Theme) || "light", []);
  const savedLang  = useMemo(() => (localStorage.getItem("lang") as Lang) || "fa", []);
  const savedDense = useMemo(() => localStorage.getItem("dense")==="1", []);

  const [theme, setTheme] = useState<Theme>(savedTheme);
  const [lang, setLang]   = useState<Lang>(savedLang);
  const [dense, setDense] = useState<boolean>(savedDense);

  // --- apply instantly
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "fa" ? "rtl" : "ltr");
    localStorage.setItem("lang", lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dense", dense);
    localStorage.setItem("dense", dense ? "1" : "0");
  }, [dense]);

  const resetAll = () => {
    setTheme("light");
    setLang("fa");
    setDense(false);
  };

  return (
    <div className="container" dir={lang === "fa" ? "rtl" : "ltr"} style={{ paddingBottom: "96px" }}>
      {/* Title */}
      <div className="page-title" style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", gap:10 }}>
        <h2 style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{fontSize:26}}>⚙️</span>
          <span>تنظیمات</span>
        </h2>
        <small className="muted">تغییرات به‌صورت آنی ذخیره می‌شوند</small>
      </div>

      {/* Cards Grid */}
      <div className="grid" style={{ gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))" }}>
        {/* THEME */}
        <SettingCard
          icon={<SunMoonIcon />}
          title="حالت نمایش"
          desc="ظاهر روشن یا تیره برنامه را انتخاب کن."
        >
          <div className="row" style={{ gap:12, alignItems:"center", flexWrap:"wrap" }}>
            <ThemePreview
              label="روشن"
              active={theme === "light"}
              onClick={() => setTheme("light")}
              gradient="linear-gradient(135deg,#fff 0%,#f2f6ff 60%,#e8eefc 100%)"
              ringColor="rgba(37,99,235,.35)"
              dotBg="#111"
            />
            <ThemePreview
              label="تاریک"
              active={theme === "dark"}
              onClick={() => setTheme("dark")}
              gradient="linear-gradient(135deg,#0b0c0f 0%,#12141a 60%,#1a1f2b 100%)"
              ringColor="rgba(59,130,246,.35)"
              dotBg="#fff"
            />
          </div>
        </SettingCard>

        {/* LANGUAGE */}
        <SettingCard
          icon={<LangIcon />}
          title="زبان"
          desc="زبان رابط کاربری و چیدمان راست‌به‌چپ/چپ‌به‌راست."
        >
          <div className="seg" role="tablist" aria-label="language">
            <button
              className={`seg-btn ${lang === "fa" ? "active" : ""}`}
              onClick={() => setLang("fa")}
              role="tab" aria-selected={lang === "fa"}
            >
              🇮🇷 فارسی
            </button>
            <button
              className={`seg-btn ${lang === "en" ? "active" : ""}`}
              onClick={() => setLang("en")}
              role="tab" aria-selected={lang === "en"}
            >
              🇬🇧 English
            </button>
          </div>
        </SettingCard>

        {/* DENSE */}
        <SettingCard
          icon={<CompactIcon />}
          title="حالت فشرده (Compact)"
          desc="فاصله‌ها کمتر می‌شود و محتوا جمع‌وجورتر نمایش داده می‌شود."
        >
          <label className="switch" style={{ userSelect:"none" }}>
            <input
              type="checkbox"
              checked={dense}
              onChange={(e) => setDense(e.target.checked)}
            />
            <span>{dense ? "فعال" : "غیرفعال"}</span>
          </label>
        </SettingCard>
      </div>

      {/* Footer Actions */}
      <div className="row" style={{ marginTop:16, justifyContent:"space-between" }}>
        <p className="muted" style={{ margin:0, fontSize:12 }}>
          تنظیمات روی همین دستگاه ذخیره می‌شود.
        </p>
        <button className="btn secondary" onClick={resetAll} aria-label="بازنشانی همه تنظیمات">
          بازنشانی به پیش‌فرض‌ها
        </button>
      </div>
    </div>
  );
}

/* ---------- Small Building Blocks ---------- */

function SettingCard({
  icon, title, desc, children,
}: { icon: React.ReactNode; title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="card" style={{
      padding: 16,
      display: "grid",
      gap: 12,
      borderRadius: 16,
      border: "1px solid var(--border)",
      background: "var(--card)",
      boxShadow: "var(--shadow)",
    }}>
      <div className="row" style={{ alignItems: "center", gap: 10 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          display: "grid", placeItems: "center",
          background: "var(--muted, #111827)",
          border: "1px solid var(--border)",
        }}>
          {icon}
        </div>
        <div>
          <div style={{ fontWeight: 900 }}>{title}</div>
          <div className="muted" style={{ fontSize: 12 }}>{desc}</div>
        </div>
      </div>
      <div>{children}</div>
    </div>
  );
}

function ThemePreview({
  label, active, onClick, gradient, ringColor, dotBg,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  gradient: string;
  ringColor: string;
  dotBg: string;
}) {
  return (
    <button
      onClick={onClick}
      className="btn"
      aria-pressed={active}
      style={{
        padding: 0,
        width: 160,
        height: 100,
        borderRadius: 14,
        overflow: "hidden",
        position: "relative",
        border: active ? `2px solid var(--primary)` : "1px solid var(--border)",
        background: "transparent",
      }}
    >
      <div style={{
        position:"absolute", inset:0, background: gradient,
        display:"grid", placeItems:"center",
      }}>
        <div style={{
          width: "70%", height: "58%",
          borderRadius: 12, border: "1px solid rgba(0,0,0,.08)",
          background: "rgba(255,255,255,.18)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,.12)",
          display:"grid", gridTemplateRows:"1fr 1fr", gap: 6, padding: 8,
        }}>
          <div style={{
            borderRadius: 10, height: 10, background: "rgba(0,0,0,.15)",
            boxShadow:"0 1px 0 rgba(255,255,255,.2) inset",
            opacity:.6,
          }} />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
            <div style={{ borderRadius:10, height:12, background: "rgba(0,0,0,.12)", opacity:.6 }} />
            <div style={{ borderRadius:10, height:12, background: "rgba(0,0,0,.12)", opacity:.4 }} />
          </div>
        </div>
      </div>
      {active && (
        <span
          aria-hidden
          style={{
            position:"absolute", inset: -4, borderRadius: 16,
            boxShadow:`0 0 0 6px ${ringColor}`,
          }}
        />
      )}
      <span style={{
        position:"absolute", bottom:8, insetInline:8,
        fontWeight:800, fontSize:12, display:"flex", alignItems:"center", gap:8,
        padding:"6px 10px", borderRadius:10,
        background:"rgba(0,0,0,.18)",
        color:"#fff",
        backdropFilter:"blur(6px)",
      }}>
        <span style={{
          width:8, height:8, borderRadius:999, background: dotBg,
          boxShadow:"0 0 0 2px rgba(255,255,255,.45)",
        }} />
        {label}
      </span>
    </button>
  );
}

/* ---------- Tiny SVG Icons (stroke: currentColor) ---------- */

function SunMoonIcon(){
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M3 12h2M19 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6"/>
    </svg>
  );
}
function LangIcon(){
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M3 5h8M7 5c0 6 6 10 6 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M13 19l2-6 2 6m-3-2h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}
function CompactIcon(){
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="5" width="16" height="4" rx="2" stroke="currentColor" strokeWidth="1.6"/>
      <rect x="4" y="15" width="16" height="4" rx="2" stroke="currentColor" strokeWidth="1.6"/>
    </svg>
  );
}
