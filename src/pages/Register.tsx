// src/pages/Register.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, loginApi, setTokens } from "../lib/api";

export default function Register() {
  const nav = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");

  const [showPass, setShowPass]     = useState(false);
  const [showConfirm, setShowConfirm]= useState(false);
  const [capsOn, setCapsOn]         = useState(false);

  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState<string | null>(null);

  useEffect(() => { document.title = "ثبت‌نام | اپ تعمیرات"; }, []);

  // قدرت رمز خیلی ساده
  const passStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return Math.min(score, 4);
  }, [password]);

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState?.("CapsLock"));
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!username || !password) { setErr("نام کاربری و رمز عبور الزامی است."); return; }
    if (password.length < 6) { setErr("رمز باید حداقل ۶ کاراکتر باشد."); return; }
    if (password !== confirm) { setErr("تکرار رمز یکسان نیست."); return; }

    try {
      setLoading(true);
      await registerUser({ username, email, password });

      // ورود خودکار پس از ثبت‌نام
      const tokens = await loginApi(username, password);
      setTokens(tokens.access, tokens.refresh);

      nav("/", { replace: true });
    } catch (e: any) {
      try {
        const j = JSON.parse(e?.message || "{}");
        // @ts-ignore
        setErr(j?.detail || Object.values(j)[0]?.[0] || "ثبت‌نام ناموفق بود.");
      } catch {
        setErr(e?.message || "ثبت‌نام ناموفق بود.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen" dir="rtl">
      <form onSubmit={onSubmit} className="login-card">
        <div className="login-accent" aria-hidden />
        <div className="login-header">
          <div className="login-logo">🧰</div>
          <h2>ایجاد حساب کاربری</h2>
          <p className="muted">لطفاً اطلاعات خود را وارد کنید</p>
        </div>

        {err && <div className="alert alert-error">{err}</div>}

        <label className="field">
          <span className="label">نام کاربری</span>
          <div className="input-wrap">
            <span className="input-ico">👤</span>
            <input
              className="input input-with-ico"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="username"
              autoComplete="username"
              autoFocus
            />
            {username && (
              <button type="button" className="input-action" onClick={() => setUsername("")} aria-label="پاک‌کردن">×</button>
            )}
          </div>
        </label>

        <label className="field">
          <span className="label">ایمیل (اختیاری)</span>
          <div className="input-wrap">
            <span className="input-ico">✉️</span>
            <input
              className="input input-with-ico"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {email && (
              <button type="button" className="input-action" onClick={() => setEmail("")} aria-label="پاک‌کردن">×</button>
            )}
          </div>
        </label>

        <label className="field">
          <span className="label">رمز عبور</span>
          <div className="input-wrap">
            <span className="input-ico">🔒</span>
            <input
              className="input input-with-ico"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyUp={onKey}
              onKeyDown={onKey}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPass(p => !p)}
              aria-label={showPass ? "مخفی‌کردن رمز" : "نمایش رمز"}
              title={showPass ? "مخفی‌کردن رمز" : "نمایش رمز"}
            >
              {showPass ? "🙈" : "👁️"}
            </button>
          </div>
          {capsOn && <small className="caps-warn">CapsLock روشن است</small>}

          {/* نوار قدرت رمز */}
          <div className="pass-meter" aria-hidden>
            <span data-active={passStrength >= 1} />
            <span data-active={passStrength >= 2} />
            <span data-active={passStrength >= 3} />
            <span data-active={passStrength >= 4} />
          </div>
        </label>

        <label className="field">
          <span className="label">تکرار رمز عبور</span>
          <div className="input-wrap">
            <span className="input-ico">✅</span>
            <input
              className="input input-with-ico"
              type={showConfirm ? "text" : "password"}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowConfirm(s => !s)}
              aria-label={showConfirm ? "مخفی‌کردن" : "نمایش"}
              title={showConfirm ? "مخفی‌کردن" : "نمایش"}
            >
              {showConfirm ? "🙈" : "👁️"}
            </button>
          </div>
          {confirm && confirm !== password && (
            <small className="caps-warn">تکرار رمز با رمز یکسان نیست</small>
          )}
        </label>

        <button className="btn btn-primary lg" disabled={loading || !username || !password || !confirm}>
          {loading ? (
            <span className="btn-loading">
              <svg viewBox="0 0 24 24" className="spin" aria-hidden>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" opacity=".25"/>
                <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
              </svg>
              در حال ایجاد حساب…
            </span>
          ) : "ثبت‌نام"}
        </button>

        <div className="login-footer">
          <span className="muted">حساب دارید؟ </span>
          <Link to="/login" className="link-strong">وارد شوید</Link>
        </div>
      </form>
    </div>
  );
}
