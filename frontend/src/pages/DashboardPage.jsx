import { motion } from "framer-motion"
import { useEffect, useMemo } from "react"
import toast from "react-hot-toast"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import StatusBadge from "../components/common/StatusBadge"
import AnimatedNumber from "../components/ui/AnimatedNumber"
import GlassCard from "../components/ui/GlassCard"
import { useApp } from "../context/AppContext"
const MotionDiv = motion.div

function daysUntil(deadline) {
  const now = new Date()
  const target = new Date(deadline)
  const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24))
  return diff
}

export default function DashboardPage() {
  const { assignedTasks } = useApp()

  const completed = assignedTasks.filter((t) => t.status === "Completed").length
  const pending = assignedTasks.length - completed
  const percent = assignedTasks.length === 0 ? 0 : Math.round((completed / assignedTasks.length) * 100)

  const grouped = useMemo(() => {
    const counts = { "Not Started": 0, "In Progress": 0, Completed: 0 }
    assignedTasks.forEach((task) => {
      counts[task.status] += 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [assignedTasks])

  useEffect(() => {
    assignedTasks.forEach((task) => {
      const remain = daysUntil(task.deadline)
      if (remain <= 2 && remain >= 0 && task.status !== "Completed") {
        toast(`Task '${task.title}' is due soon`, { icon: "⏰" })
      }
    })
  }, [assignedTasks])

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Tasks" value={assignedTasks.length} />
        <MetricCard title="Completed" value={completed} className="text-emerald-600" />
        <MetricCard title="Pending" value={pending} className="text-amber-600" />
        <MetricCard title="Completion Rate" value={`${percent}%`} className="text-indigo-600" />
      </div>

      <GlassCard className="p-5" hover={false} delay={0.05}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-white">Progress</h3>
          <span className="text-sm text-slate-500">{percent}% completed</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <MotionDiv
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
          />
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-5" hover={false} delay={0.08}>
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Tasks by Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={grouped}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-5" hover={false} delay={0.12}>
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Upcoming Deadlines</h3>
          <div className="space-y-3">
            {assignedTasks.slice(0, 6).map((task) => {
              const remain = daysUntil(task.deadline)
              const overdue = remain < 0 && task.status !== "Completed"
              const dueSoon = remain <= 2 && remain >= 0 && task.status !== "Completed"
              return (
                <MotionDiv
                  key={task.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl border border-slate-200 p-3 dark:border-slate-700 ${overdue ? "animate-shake ring-1 ring-rose-300 dark:ring-rose-800" : dueSoon ? "animate-pulse-soft" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{task.title}</p>
                    <StatusBadge status={task.status} />
                  </div>
                  <p className={`mt-1 text-xs ${overdue ? "text-rose-500" : dueSoon ? "text-amber-500" : "text-slate-500"}`}>
                    Deadline: {task.deadline} {overdue ? "(Overdue)" : dueSoon ? "(Due Soon)" : ""}
                  </p>
                </MotionDiv>
              )
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

function MetricCard({ title, value, className = "" }) {
  return (
    <GlassCard className="p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <p className={`mt-1 text-2xl font-bold ${className}`}>
        {typeof value === "number" ? <AnimatedNumber value={value} /> : value}
      </p>
    </GlassCard>
  )
}
