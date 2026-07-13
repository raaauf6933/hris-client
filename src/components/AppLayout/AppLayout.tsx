import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar, { type NavItem } from '../Sidebar'

interface AppLayoutProps {
  navItems: NavItem[]
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
  renderNavBadge?: (item: NavItem) => ReactNode
  headerTitle?: string
  headerActions?: ReactNode
  sidebarFooter?: ReactNode
  children: ReactNode
}

export default function AppLayout({
  navItems,
  sidebarCollapsed,
  onToggleSidebar,
  renderNavBadge,
  headerTitle,
  headerActions,
  sidebarFooter,
  children,
}: AppLayoutProps) {
  const location = useLocation()
  const activeLabel = navItems.find((n) => n.path === location.pathname)?.label

  return (
    <div className="h-screen flex bg-[#f5f5f5]">
      {/* Sidebar */}
      <Sidebar
        items={navItems}
        collapsed={sidebarCollapsed}
        onToggle={onToggleSidebar}
        renderBadge={renderNavBadge}
        footer={sidebarFooter}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white flex items-center px-6 shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.04)] relative z-10">
          <h2 className="text-sm font-semibold text-[#262626] tracking-tight">
            {headerTitle ?? activeLabel}
          </h2>
          {headerActions && (
            <div className="ml-auto flex items-center gap-3">
              {headerActions}
            </div>
          )}
        </header>

        {/* View Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
