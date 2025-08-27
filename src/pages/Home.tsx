// src/pages/Home.tsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listProblems } from "../lib/api";
import type { Problem } from "../lib/types";
import ProblemSearch from "../components/ProblemSearch";
import ProblemCard from "../components/ProblemCard";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [problems, setProblems] = useState<Problem[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const p = await listProblems("?ordering=-id");
        setProblems(Array.isArray(p) ? p : p.results ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const recent = useMemo(() => problems.slice(0, 6), [problems]);

  return (
    <div className="container stack" dir="rtl">
      {/* ===== Hero ===== */}
      <section className="hero card glass" style={{ padding: 0, overflow: "hidden" }}>
        {/* BG accents */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(120% 80% at 90% -20%, rgba(93,170,255,.22) 0%, rgba(93,170,255,0) 60%)," +
              "radial-gradient(80% 80% at 10% 0%, rgba(137,110,255,.18) 0%, rgba(137,110,255,0) 60%)",
            filter: "saturate(120%)",
          }}
        />
        <div className="stack" style={{ padding: "22px 18px 14px" }}>
          <div className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
            <div className="stack" style={{ gap: 6 }}>
              <h1 style={{ margin: 0, fontWeight: 900, letterSpacing: ".1px" }}>
                مشکل دستگاهتو راحت پیدا کن
              </h1>
              <p className="muted" style={{ margin: 0, fontSize: "1.02rem" }}>
                جستجو کن، نتیجه‌ها همین‌جا میاد و با <strong>ویزارد تصویری</strong> قدم‌به‌قدم جلو برو.
              </p>
            </div>
            <Link to="/problems" className="btn btn-primary pill" style={{ whiteSpace: "nowrap" }}>
              مشاهده همه مشکلات
            </Link>
          </div>

          {/* Search bar */}
          <div
            className="searchbar"
            style={{
              marginTop: 12,
              padding: 10,
              background: "var(--card)",
              borderRadius: 16,
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow)",
            }}
          >
            <ProblemSearch />
          </div>

          {/* Quick facts */}
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <Chip text="🚀 رایگان و بدون ثبت‌نام" />
            <Chip text="🧭 ویزارد فلوچارتی مرحله‌ای" />
            <Chip text="🛠️ مناسب تعمیرکار و کاربر" />
          </div>
        </div>
      </section>

      {/* ===== Recent Problems ===== */}
      <section className="card section" style={{ overflow: "hidden" }}>
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div className="page-title" style={{ margin: 0 }}>
            <h3 style={{ margin: 0 }}>مشکلات اخیر</h3>
          </div>
          <Link to="/problems" className="btn pill">
            همه مشکلات
          </Link>
        </div>

        {loading ? (
          <GridSkeleton count={6} />
        ) : recent.length === 0 ? (
          <EmptyState
            title="فعلاً مشکلی ثبت نشده"
            desc="به‌زودی مشکلات بیشتری اضافه می‌شود."
            cta={{ to: "/problems", label: "رفتن به همه مشکلات" }}
          />
        ) : (
          <div className="prob-grid" style={{ marginTop: 12 }}>
            {recent.map((p) => (
              <ProblemCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------- Mini components ---------- */

function Chip({ text }: { text: string }) {
  return (
    <span
      className="quick-chip"
      style={{
        borderRadius: 999,
        padding: "8px 12px",
        fontWeight: 800,
        border: "1px solid var(--border)",
        background:
          "linear-gradient(180deg, color-mix(in oklab, var(--muted) 70%, transparent), var(--muted))",
      }}
    >
      {text}
    </span>
  );
}

function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="prob-grid" style={{ marginTop: 12 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" style={{ padding: 14, borderRadius: 16 }}>
          <div className="skeleton" style={{ height: 18, width: "60%", marginBottom: 14 }} />
          <div className="row" style={{ gap: 8, marginBottom: 10 }}>
            <div className="skeleton" style={{ height: 22, width: 72, borderRadius: 999 }} />
            <div className="skeleton" style={{ height: 22, width: 110, borderRadius: 999 }} />
            <div className="skeleton" style={{ height: 22, width: 90, borderRadius: 999 }} />
          </div>
          <div className="skeleton" style={{ height: 38, width: "36%", borderRadius: 12, marginInlineStart: "auto" }} />
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  title,
  desc,
  cta,
}: {
  title: string;
  desc?: string;
  cta?: { to: string; label: string };
}) {
  return (
    <div
      className="card"
      style={{
        textAlign: "center",
        borderStyle: "dashed",
        borderColor: "var(--border)",
        background:
          "linear-gradient(180deg, color-mix(in oklab, var(--card) 86%, transparent), var(--card))",
        padding: 28,
        borderRadius: 16,
        marginTop: 12,
      }}
    >
      <div style={{ fontSize: 38, lineHeight: 1 }}>🪄</div>
      <h4 style={{ margin: "6px 0 8px", fontWeight: 900 }}>{title}</h4>
      {desc && <p className="muted" style={{ margin: 0 }}>{desc}</p>}
      {cta && (
        <div style={{ marginTop: 14 }}>
          <Link to={cta.to} className="btn pill">
            {cta.label}
          </Link>
        </div>
      )}
    </div>
  );
}
