import { motion } from "framer-motion"
const MotionSpan = motion.span

const CLASS_BY_STATUS = {
  "Not Started": "bg-slate-200/80 text-slate-700 dark:bg-slate-700/70 dark:text-slate-200",
  "In Progress": "bg-amber-200/80 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
  Completed: "bg-emerald-200/80 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
}

export default function StatusBadge({ status }) {
  const cls = CLASS_BY_STATUS[status] ?? CLASS_BY_STATUS["Not Started"]
  return (
    <MotionSpan
      layout
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-300 ${cls}`}
    >
      {status}
    </MotionSpan>
  )
}
