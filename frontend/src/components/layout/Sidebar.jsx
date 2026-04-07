import { AnimatePresence, motion } from "framer-motion"
import { BarChart3, ClipboardList, FolderKanban, LayoutDashboard, MessageSquare, PanelLeftClose, PanelLeftOpen, Users } from "lucide-react"
import { NavLink } from "react-router-dom"
import { useApp } from "../../context/AppContext"
const MotionAside = motion.aside
const MotionSpan = motion.span

const NAV_ITEMS = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/projects", label: "Projects", icon: FolderKanban },
  { to: "/app/tasks", label: "Tasks", icon: ClipboardList },
  { to: "/app/chat", label: "Chat", icon: MessageSquare },
  { to: "/app/members", label: "Members", icon: Users, adminOnly: true },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
]

export default function Sidebar({ collapsed }) {
  const { isAdmin } = useApp()

  return (
    <MotionAside
      animate={{ width: collapsed ? 88 : 260 }}
      transition={{ type: "spring", damping: 22, stiffness: 220 }}
      className="hidden min-h-svh border-r border-white/30 bg-white/70 px-3 py-6 backdrop-blur-xl dark:border-slate-700/60 dark:bg-slate-950/70 lg:block"
    >
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-black text-white shadow-lg">
          PMS
        </div>
        {!collapsed && <h2 className="text-lg font-bold text-slate-900 dark:text-white">Workspace</h2>}
      </div>

      <nav className="space-y-1">
        {NAV_ITEMS.filter((item) => (item.adminOnly ? isAdmin : true)).map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800/60"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <MotionSpan
                      layoutId="activeSidebarTab"
                      className="absolute inset-0 rounded-xl bg-indigo-100 dark:bg-indigo-500/20"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                    />
                  )}
                  <span className="relative z-10">
                    <Icon size={16} />
                  </span>
                  <AnimatePresence>
                    {!collapsed && (
                      <MotionSpan
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        className="relative z-10"
                      >
                        {item.label}
                      </MotionSpan>
                    )}
                  </AnimatePresence>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-6 px-2 text-xs text-slate-400">
        {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
      </div>
    </MotionAside>
  )
}
