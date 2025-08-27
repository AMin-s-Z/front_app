import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function Navbar(){
  const { pathname } = useLocation()
  const { user } = useAuth()

  const Tab = ({ to, label }: { to:string; label:string }) => (
    <Link to={to} className={`tab ${pathname===to || pathname.startsWith(to + '/') ? 'active':''}`}>{label}</Link>
  )

  return (
    <div className="nav">
      <div className="container nav-inner">
        <div className="brand">Repair ⚙️</div>

        <div className="tabs">
          <Tab to="/" label="خانه" />
          <Tab to="/problems" label="مشکل‌ها" />
          {user?.isAdmin && (
            <>
              <Tab to="/dashboard" label="داشبورد" />
              <Tab to="/brands" label="برندها" />
              <Tab to="/categories" label="دسته‌ها" />
              <Tab to="/models" label="مدل‌ها" />
            </>
          )}
          {user && <Tab to="/profile" label="پروفایل" />}
        </div>
      </div>
    </div>
  )
}
