import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

export interface NavItem {
  id: string
  label: string
  icon: ReactNode
  path: string
}

interface SidebarProps {
  items: NavItem[]
  collapsed: boolean
  onToggle: () => void
  renderBadge?: (item: NavItem) => ReactNode
  footer?: ReactNode
}

export default function Sidebar({
  items,
  collapsed,
  onToggle,
  renderBadge,
  footer,
}: SidebarProps) {
  return (
    <aside
      className={`${
        collapsed ? 'w-[72px]' : 'w-[232px]'
      } bg-[#001529] flex flex-col transition-all duration-300 ease-in-out shrink-0`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-white/10">
        {!collapsed ? (
          <NavLink
            to="/"
            className="flex items-center gap-3 px-4 text-white"
          >
            <div className="w-8 h-8 rounded-lg bg-[#1677ff] flex items-center justify-center text-white font-bold text-sm">
              H
            </div>
            <span className="font-semibold text-base tracking-tight">HRIS</span>
          </NavLink>
        ) : (
          <NavLink
            to="/"
            className="w-8 h-8 rounded-lg bg-[#1677ff] flex items-center justify-center text-white font-bold text-sm"
          >
            H
          </NavLink>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-linear-to-r from-white/5 via-white/10 to-white/5" />

      {/* Nav Items */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              `relative mx-3 my-0.5 flex items-center gap-3 rounded-lg transition-all duration-200 ${
                collapsed ? 'justify-center px-0 py-3' : 'px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-[#1677ff] text-white shadow-lg shadow-blue-500/25'
                  : 'text-white/65 hover:text-white hover:bg-white/8'
              }`
            }
          >
            <span className="shrink-0 leading-none [&>svg]:w-[18px] [&>svg]:h-[18px]">
              {item.icon}
            </span>
            {!collapsed && (
              <span className="text-[13px] font-medium truncate leading-none">
                {item.label}
              </span>
            )}
            {!collapsed && renderBadge?.(item)}
          </NavLink>
        ))}
      </nav>

      {/* Toggle */}
      <button
        onClick={onToggle}
        className="h-10 mx-3 mb-3 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/8 transition-colors text-sm"
      >
        {collapsed ? '▶' : '◀'}
      </button>

      {/* Footer */}
      {!collapsed && footer && (
        <div className="border-t border-white/10 px-4 py-3">{footer}</div>
      )}
    </aside>
  )
}
