import { useState, useMemo } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Bell, LogOut } from 'lucide-react'
import Badge from './components/Badge'
import AppLayout from './components/AppLayout'
import type { NavItem } from './components/Sidebar'
import LoginView from './views/login'
import { notifications as allNotifications } from './data/audit'
import { getCurrentUser, logout } from './data/auth'
import { getRoutesForRole, type RouteConfig } from './data/routeConfig'

const roleLabel: Record<string, string> = {
  admin: 'System Admin', hr: 'HR Admin', manager: 'Manager', employee: 'Employee',
}

function toNavItem(r: RouteConfig): NavItem {
  return { id: r.path.slice(1) || 'dashboard', label: r.label, icon: r.icon, path: r.path }
}

function AppRoutes() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [notifications] = useState(allNotifications.filter((n) => !n.read))
  const navigate = useNavigate()
  const user = getCurrentUser()!

  const routes = useMemo(() => getRoutesForRole(user.role), [user.role])
  // Filter hidden routes from nav, sort more-specific paths first for matching
  const navItems = useMemo(
    () => routes.filter((r) => !r.hideFromNav).map(toNavItem),
    [routes],
  )
  // Sort: longer paths first so /employees/new matches before /employees
  const sortedRoutes = useMemo(
    () => [...routes].sort((a, b) => b.path.length - a.path.length),
    [routes],
  )

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const renderNavBadge = (item: NavItem) => {
    if (item.id === 'leave') {
      const count = notifications.filter((n) => n.link === '/leave').length
      if (count > 0) return <Badge variant="warning" size="sm">{count}</Badge>
    }
    return null
  }

  const initials = user.username[0].toUpperCase()

  return (
    <AppLayout
      navItems={navItems}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
      renderNavBadge={renderNavBadge}
      headerActions={
        <>
          <button className="relative w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f5f5f5] transition-colors">
            <Bell size={16} className="text-[#595959]" />
            {notifications.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-[#ff4d4f] text-white text-[10px] rounded-full flex items-center justify-center font-semibold px-1 leading-none shadow-sm shadow-red-500/30">
                {notifications.length}
              </span>
            )}
          </button>
          <div className="flex items-center gap-2.5 ml-1 pl-3 border-l border-[#f0f0f0]">
            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#1677ff] to-[#69b1ff] flex items-center justify-center text-white text-[13px] font-semibold">
              {initials}
            </div>
            <span className="text-[13px] text-[#262626] font-medium hidden sm:block">
              {user.username}
            </span>
            <button
              onClick={handleLogout}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#f0f0f0] text-[#bfbfbf] hover:text-[#ff4d4f] transition-colors"
              title="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </>
      }
      sidebarFooter={
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#1677ff] to-[#69b1ff] flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-white truncate leading-tight">{user.username}</p>
            <p className="text-[11px] text-white/45 truncate leading-tight">
              {roleLabel[user.role] ?? user.role}
            </p>
          </div>
        </div>
      }
    >
      <Routes>
        {sortedRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={<r.view />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  )
}

function App() {
  useLocation() // subscribe so auth re-evaluates on navigate
  const user = getCurrentUser()

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginView />} />
      <Route path="/*" element={user ? <AppRoutes /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
