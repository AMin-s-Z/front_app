import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function AdminRoute() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="container"><div className="card">در حال بررسی ورود…</div></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />;
  if (!user.isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
