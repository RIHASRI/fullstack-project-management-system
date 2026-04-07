import { BarChart3, ClipboardList, FolderKanban, LayoutDashboard, MessageSquare, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/projects', label: 'Projects', icon: FolderKanban },
  { to: '/app/tasks', label: 'Tasks', icon: ClipboardList },
  { to: '/app/chat', label: 'Chat', icon: MessageSquare },
  { to: '/app/members', label: 'Members', icon: Users, adminOnly: true },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
]

export default function MobileBottomNav() {
  const { isAdmin } = useApp()
  const items = NAV_ITEMS.filter((item) => (item.adminOnly ? isAdmin : true)).slice(0, 5)

  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-white/30 bg-white/85 p-2 shadow-xl shadow-slate-900/15 backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-900/85 lg:hidden">
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center rounded-xl py-2 text-[11px] font-medium ${
                    isActive
                      ? 'bg-indigo-500 text-white'
                      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon size={15} />
                <span className="mt-1 truncate">{item.label}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

