import { AnimatePresence, motion } from "framer-motion"
import { Bell, LogOut, Menu, Moon, Search, Sun } from "lucide-react"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useApp } from "../../context/AppContext"
const MotionDiv = motion.div

function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return `${parts[0]?.[0] || "U"}${parts[1]?.[0] || ""}`.toUpperCase()
}

export default function Topbar({ onToggleSidebar }) {
  const { currentUser, logout, toggleTheme, theme, tasks } = useApp()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState("")

  const notificationsCount = useMemo(() => {
    const now = new Date()
    return tasks.filter((t) => {
      if (t.status === "Completed") return false
      const diffDays = Math.ceil((new Date(t.deadline) - now) / (1000 * 60 * 60 * 24))
      return diffDays <= 2
    }).length
  }, [tasks])

  function handleLogout() {
    logout()
    navigate("/")
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/30 bg-white/65 px-4 py-3 backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-950/65 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:inline-flex"
            aria-label="Toggle sidebar"
          >
            <Menu size={18} />
          </button>

          <MotionDiv
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative hidden w-64 sm:block md:w-80"
          >
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Search projects, tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 bg-white/85 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100"
            />
          </MotionDiv>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell size={17} />
            {notificationsCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {notificationsCount}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">
                {initials(currentUser?.name)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-100">{currentUser?.name}</span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">{currentUser?.role}</span>
              </span>
            </button>

            <AnimatePresence>
              {menuOpen && (
                <MotionDiv
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="absolute right-0 top-12 z-30 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400">{currentUser?.email}</div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 inline-flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </MotionDiv>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
