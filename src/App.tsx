// src/App.tsx
import { Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom";
import Layout from "./layout/Layout";

// صفحات عمومی
import Home from "./pages/Home";
import Problems from "./pages/Problems";
import ProblemWizard from "./pages/ProblemWizard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SettingsPage from "./pages/SettingsPage";

// صفحات کاربر
import Profile from "./pages/Profile";

// صفحات ادمین
import Dashboard from "./pages/Dashboard";
import Brands from "./pages/Brands";
import Categories from "./pages/Categories";
import Models from "./pages/Models";
import ProblemFlow from "./pages/ProblemFlow";

import { useAuth } from "./lib/auth";
import AdminRoute from "./components/AdminRoute";

/** لایهٔ محافظ برای کاربر لاگین‌شده */
function ProtectedLayout() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="container"><div className="card">در حال بررسی ورود…</div></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />;
  return <Outlet />;
}

/** لایهٔ محافظ برای ادمین */
function AdminLayout() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="container"><div className="card">در حال بررسی ورود…</div></div>;
  if (!user?.isAdmin) return <Navigate to="/login" replace state={{ from: loc }} />;
  return <Outlet />;
}

export default function App() {
  // @ts-ignore
  return (
    <Routes>
      {/* تمام صفحات داخل Layout (بدون هدر) */}
      <Route element={<Layout />}>
        {/* عمومی */}
        <Route index element={<Home />} />
        <Route path="problems" element={<Problems />} />
        <Route path="wizard/:problemId" element={<ProblemWizard />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="settings" element={<SettingsPage />} />

        {/* نیازمند لاگین */}
        <Route element={<ProtectedLayout />}>
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* فقط ادمین */}
        <Route element={<AdminLayout />}>
          <Route path="admin/dashboard" element={<Dashboard />} />
          <Route path="admin/brands" element={<Brands />} />
          <Route path="admin/categories" element={<Categories />} />
          <Route path="admin/models" element={<Models />} />
          <Route path="admin/problems/:problemId/flow" element={<ProblemFlow />} />
          {/* فقط ادمین */}
          <Route
            path="admin/problems/:problemId/flow"
            element={<AdminRoute><ProblemFlow/></AdminRoute>}
          />
        </Route>
      </Route>

      {/* fallback بیرون از Layout تا داخلش جلوی matchها رو نگیرد */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
