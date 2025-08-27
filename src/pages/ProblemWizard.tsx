// src/pages/ProblemWizard.tsx
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getFirstStep, getStep, listProblems } from "../lib/api";

type Step = {
  id: number;
  question: string;
  is_first_step: boolean;
  next_step_if_yes: number | null;
  next_step_if_no: number | null;
  is_final: boolean;
  solution_text: string;
};

export default function ProblemWizard() {
  const { id: idParam } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // 1) از useParams
  let pid: number | null = Number(idParam);

  // 2) اگر نبود/غیرعددی: از ?id=
  if (!Number.isFinite(pid) || (pid as number) <= 0) {
    const qsId = Number(new URLSearchParams(location.search).get("id") || NaN);
    if (Number.isFinite(qsId) && qsId > 0) pid = qsId;
  }

  // 3) اگر هنوز نبود: از قطعه آخر pathname (برای هر اتفاقی!)
  if (!Number.isFinite(pid) || (pid as number) <= 0) {
    const last = window.location.pathname.split("/").filter(Boolean).pop();
    const lastNum = Number(last);
    if (Number.isFinite(lastNum) && lastNum > 0) pid = lastNum;
  }

  const problemId = Number.isFinite(pid as number) && (pid as number) > 0 ? (pid as number) : null;

  const [step, setStep] = useState<Step | null>(null);
  const [history, setHistory] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [allProblems, setAllProblems] = useState<any[]>([]);

  // وقتی problemId داریم → گام اول
  useEffect(() => {
    if (!problemId) return;
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const s = await getFirstStep(problemId);
        setStep(s);
        setHistory([s]);
      } catch (e: any) {
        setErr(e?.message || "خطا در دریافت گام آغازین");
      } finally {
        setLoading(false);
      }
    })();
  }, [problemId]);

  // وقتی problemId نداریم → لیست مشکلات برای انتخاب
  useEffect(() => {
    if (problemId) return;
    (async () => {
      try {
        const data = await listProblems("?ordering=-id");
        setAllProblems(data?.results || data || []);
      } catch {}
    })();
  }, [problemId]);

  const isFinal = step?.is_final === true;

  const goNext = async (answer: "yes" | "no") => {
    if (!step) return;
    const nextId = answer === "yes" ? step.next_step_if_yes : step.next_step_if_no;
    if (!nextId) {
      setErr("گام بعدی برای این پاسخ تعریف نشده است.");
      return;
    }
    try {
      setLoading(true);
      setErr(null);
      const next = await getStep(nextId);
      setStep(next);
      setHistory((h) => [...h, next]);
    } catch (e: any) {
      setErr(e?.message || "خطا در دریافت گام بعدی");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (history.length <= 1) {
      navigate(-1);
      return;
    }
    const h = history.slice(0, -1);
    setHistory(h);
    setStep(h[h.length - 1]);
  };

  const headerText = useMemo(
    () =>
      problemId
        ? `ویزارد عیب‌یابی (مشکل #${problemId})`
        : "انتخاب مشکل برای شروع ویزارد",
    [problemId]
  );

  // اگر problemId نبود → فقط یک‌بار انتخاب
  if (!problemId) {
    return (
      <div className="container" style={{ maxWidth: 700, margin: "24px auto" }}>
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ marginTop: 0 }}>{headerText}</h2>
          {allProblems.length === 0 ? (
            <div className="empty">مشکلی یافت نشد.</div>
          ) : (
            <select
              style={{
                width: "100%",
                padding: 10,
                borderRadius: 10,
                border: "1px solid #e5e7eb",
              }}
              defaultValue=""
              onChange={(e) => {
                const chosen = Number(e.target.value);
                if (Number.isFinite(chosen) && chosen > 0) {
                  navigate(`/wizard/${chosen}`); // هدایت به مسیر درست
                }
              }}
            >
              <option value="" disabled>
                یک مشکل را انتخاب کنید…
              </option>
              {allProblems.map((p: any) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {p.title}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    );
  }


  // وقتی problemId داریم → خود ویزارد
  const restart = async () => {
  if (!problemId) return;
  try {
    setLoading(true);
    setErr(null);
    const first = await getFirstStep(problemId);
    setHistory([first]);
    setStep(first);
  } catch (e: any) {
    setErr(e?.message || "خطا در شروع مجدد ویزارد");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="container" style={{ maxWidth: 850, margin: "24px auto" }}>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>{headerText}</h2>
          <button className="btn btn-ghost" onClick={goBack}>بازگشت</button>
        </div>

        {loading && <div className="skeleton" style={{ height: 80, marginTop: 16 }} />}

        {err && <div className="alert alert-error" style={{ marginTop: 16 }}>{err}</div>}

        {!loading && step && (
          <div style={{ marginTop: 16 }}>
            {!isFinal ? (
              <>
                <p style={{ fontSize: 18, lineHeight: 1.8 }}>{step.question || "—"}</p>
                <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                  <button className="btn btn-primary" onClick={() => goNext("yes")}>بله</button>
                  <button className="btn btn-secondary" onClick={() => goNext("no")}>خیر</button>
                </div>
              </>
            ) : (
              <div>
                <h3>راه‌حل نهایی</h3>
                <p style={{ fontSize: 18, lineHeight: 1.8 }}>{step.solution_text || "—"}</p>
                <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                  <button className="btn btn-ghost" onClick={goBack}>بازگشت</button>
                  <button className="btn btn-outline" onClick={restart}>
                    شروع دوباره
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!loading && !step && !err && <div style={{ marginTop: 16 }}>چیزی برای نمایش نیست.</div>}
      </div>
    </div>
  );
}
