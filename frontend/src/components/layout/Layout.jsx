import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { pageTransition, pageVariants } from "../../animations/transitions"
import MobileBottomNav from "./MobileBottomNav"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"
const MotionDiv = motion.div

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <div className="relative flex min-h-svh bg-gradient-to-br from-indigo-50 via-sky-50 to-violet-50 transition-colors dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Sidebar collapsed={collapsed} />
      <div className="flex flex-1 flex-col">
        <Topbar collapsed={collapsed} onToggleSidebar={() => setCollapsed((v) => !v)} />
        <main className="p-4 pb-24 sm:p-6 sm:pb-24 lg:pb-6">
          <AnimatePresence mode="wait">
            <MotionDiv
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
            >
              <Outlet />
            </MotionDiv>
          </AnimatePresence>
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}
