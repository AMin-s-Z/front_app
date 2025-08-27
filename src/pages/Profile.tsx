// src/pages/Profile.tsx
import { useEffect, useState } from "react";
import { me, updateProfile, changePassword } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

type User = {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
  profile: { full_name: string; phone: string };
};

type TabKey = "profile" | "security";

export default function Profile() {
  const [tab, setTab] = useState<TabKey>("profile");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // فرم
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // امنیت
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const { logout } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErr(null);
      try {
        const u = await me();
        // @ts-ignore
        setUser(u);
        setFullName(u?.profile?.full_name || "");
        setPhone(u?.profile?.phone || "");
        setEmail(u?.email || "");
      } catch (e: any) {
        setErr(parseErr(e));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  function parseErr(e: any) {
    try {
      const j = JSON.parse(e?.message || "{}");
      return j?.detail || j?.error || "خطا!";
    } catch {
      return e?.message || "خطا!";
    }
  }

  async function onSaveProfile() {
    setMsg(null);
    setErr(null);
    try {
      setSaving(true);
      await updateProfile({ full_name: fullName, phone, email });
      setMsg("پروفایل با موفقیت ذخیره شد.");
    } catch (e: any) {
      setErr(parseErr(e));
    } finally {
      setSaving(false);
    }
  }

  async function onChangePassword() {
    setMsg(null);
    setErr(null);
    if (!newPass || newPass.length < 6) {
      setErr("رمز جدید باید حداقل ۶ کاراکتر باشد.");
      return;
    }
    if (newPass !== confirmPass) {
      setErr("تکرار رمز جدید مطابقت ندارد.");
      return;
    }
    try {
      setSaving(true);
      await changePassword({ old_password: oldPass, new_password: newPass });
      setMsg("رمز عبور با موفقیت تغییر کرد.");
      setOldPass(""); setNewPass(""); setConfirmPass("");
    } catch (e: any) {
      setErr(parseErr(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 640 }}>
      <div className="card stack" style={{ padding: 20 }}>
        {/* Header + Tabs */}
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontWeight: 900 }}>پروفایل</h2>
            <div className="muted text-sm">
              {user?.username} {user?.is_admin ? "• ادمین" : ""}
            </div>
          </div>
          <div className="seg-tabs">
            <button className={`seg-btn ${tab === "profile" ? "active" : ""}`} onClick={() => setTab("profile")}>
              پروفایل
            </button>
            <button className={`seg-btn ${tab === "security" ? "active" : ""}`} onClick={() => setTab("security")}>
              امنیت
            </button>
          </div>
        </div>

        {loading && <div className="skeleton" style={{ height: 120 }} />}
        {err && <div className="alert alert-error">{err}</div>}
        {msg && <div className="alert alert-success">{msg}</div>}

        {!loading && !err && (
          <>
            {tab === "profile" && (
              <section className="card stack" style={{ padding: 16 }}>
                <div className="form-grid">
                  <Field label="نام و نام خانوادگی">
                    <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="مثلاً: علی رضایی" />
                  </Field>
                  <Field label="شماره تماس">
                    <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xxxxxxxxx" />
                  </Field>
                  <Field label="ایمیل">
                    <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                  </Field>
                  <Field label="نام کاربری" hint="قابل ویرایش نیست">
                    <input className="input" value={user?.username || ""} disabled />
                  </Field>
                </div>

                <div className="row" style={{ justifyContent: "space-between", marginTop: 16 }}>
                  <button
                    className="btn btn-danger"
                    onClick={() => {
                      logout();
                      nav("/login", { replace: true });
                    }}
                  >
                    خروج از حساب
                  </button>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        setFullName(user?.profile?.full_name || "");
                        setPhone(user?.profile?.phone || "");
                        setEmail(user?.email || "");
                        setMsg(null); setErr(null);
                      }}
                    >
                      انصراف
                    </button>
                    <button className="btn btn-primary" disabled={saving} onClick={onSaveProfile}>
                      {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {tab === "security" && (
              <section className="card stack" style={{ padding: 16 }}>
                <div className="form-grid">
                  <Field label="رمز فعلی">
                    <input className="input" type="password" value={oldPass} onChange={(e) => setOldPass(e.target.value)} placeholder="•••••••" />
                  </Field>
                  <Field label="رمز جدید">
                    <input className="input" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="حداقل ۶ کاراکتر" />
                  </Field>
                  <Field label="تکرار رمز جدید">
                    <input className="input" type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="تأیید رمز جدید" />
                  </Field>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                  <button className="btn btn-primary" disabled={saving} onClick={onChangePassword}>
                    {saving ? "..." : "تغییر رمز"}
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="form-field">
      <div className="form-label">
        <span>{label}</span>
        {hint && <small style={{ opacity: .7 }}>{hint}</small>}
      </div>
      <div className="form-control">{children}</div>
    </label>
  );
}
