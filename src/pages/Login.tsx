import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as any;

  const [remember, setRemember] = useState(() => !!localStorage.getItem("remember_user"));
  const [username, setUsername] = useState(() => localStorage.getItem("remember_user") || "");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const fallbackPath = useMemo(() => loc?.state?.from?.pathname || "/dashboard", [loc?.state]);

  useEffect(() => { document.title = "ورود | اپ تعمیرات"; }, []);

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState?.("CapsLock"));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null);
    try {
      await login(username.trim(), password);
      if (remember && username.trim()) localStorage.setItem("remember_user", username.trim());
      else localStorage.removeItem("remember_user");
      nav(fallbackPath, { replace: true });
    } catch (e: any) {
      let msg = e?.message || "ورود ناموفق";
      try { msg = JSON.parse(msg).detail || msg; } catch {}
      setErr(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen" dir="rtl">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="login-accent" aria-hidden />
        <div className="login-header">
          <div className="login-logo">⚙️</div>
          <h2>ورود به حساب</h2>
          <p className="muted">برای مدیریت حساب شخصی وارد شوید</p>
        </div>

        {err && <div className="alert alert-error">{err}</div>}

        <label className="field">
          <span className="label">نام کاربری</span>
          <div className="input-wrap">
            <span className="input-ico">👤</span>
            <input
              className="input input-with-ico"
              placeholder="ali123"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              autoComplete="username"
            />
            {username && (
              <button type="button" className="input-action" onClick={() => setUsername("")} aria-label="پاک‌کردن">
                ×
              </button>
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
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={onKey}
              onKeyDown={onKey}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPass(s => !s)}
              aria-label={showPass ? "مخفی‌کردن رمز" : "نمایش رمز"}
              title={showPass ? "مخفی‌کردن رمز" : "نمایش رمز"}
            >
              {showPass ? "🙈" : "👁️"}
            </button>
          </div>
          {capsOn && <small className="caps-warn">CapsLock روشن است</small>}
        </label>

        <div className="login-row">
          <label className="remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>مرا به خاطر بسپار</span>
          </label>
          <button className="btn btn-primary lg" disabled={loading || !username || !password}>
            {loading ? (
              <span className="btn-loading">
                <svg viewBox="0 0 24 24" className="spin" aria-hidden>
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" opacity=".25"/>
                  <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
                </svg>
                در حال ورود…
              </span>
            ) : "ورود"}
          </button>
        </div>

        <div className="login-footer">
          <span className="muted">حساب ندارید؟ </span>
          <Link to="/register" className="link-strong">ثبت‌نام</Link>
        </div>
      </form>
    </div>
  );
}
