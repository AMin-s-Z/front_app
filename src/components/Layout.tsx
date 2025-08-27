import { Outlet } from "react-router-dom";
import BottomNav from "../components/BottomNav";

export default function Layout() {
  return (
    <>
      {/* هدر حذف شد */}
      <main className="app-main" dir="rtl">
        <Outlet />
      </main>
      <BottomNav />
    </>
  );
}
