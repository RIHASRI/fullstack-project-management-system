import { motion } from "framer-motion"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useApp } from "../context/AppContext"
import GlassCard from "../components/ui/GlassCard"
const MotionCircle = motion.circle
const MotionDiv = motion.div

export default function AnalyticsPage() {
  const { users, tasks, isAdmin, currentUser } = useApp()

  const visibleUsers = isAdmin ? users : users.filter((u) => u.id === currentUser?.id)

  const performanceRows = visibleUsers.map((user) => {
    const assigned = tasks.filter((task) => task.assignedTo === user.id)
    const completed = assigned.filter((task) => task.status === "Completed")
    return {
      name: user.name,
      assigned: assigned.length,
      completed: completed.length,
      completionRate: assigned.length ? Math.round((completed.length / assigned.length) * 100) : 0,
    }
  })

  const total = tasks.length
  const completedTotal = tasks.filter((task) => task.status === "Completed").length
  const completionRate = total ? Math.round((completedTotal / total) * 100) : 0
  const circumference = 2 * Math.PI * 44
  const progressOffset = circumference - (completionRate / 100) * circumference

  return (
    <section className="space-y-6">
      <GlassCard className="p-5" hover={false}>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Analytics & Reports</h2>
        <p className="mt-2 text-sm text-slate-500">Task Completion Rate: <span className="font-semibold text-indigo-600">{completionRate}%</span></p>
        <div className="mt-4 flex items-center gap-6">
          <div className="relative h-24 w-24">
            <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
              <circle cx="50" cy="50" r="44" strokeWidth="10" className="fill-none stroke-slate-200 dark:stroke-slate-800" />
              <MotionCircle
                cx="50"
                cy="50"
                r="44"
                strokeWidth="10"
                strokeLinecap="round"
                className="fill-none stroke-indigo-500"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: progressOffset }}
                transition={{ duration: 0.9 }}
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-lg font-bold text-slate-800 dark:text-slate-100">
              {completionRate}%
            </span>
          </div>
          <div className="flex-1">
            <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <MotionDiv
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
              />
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="overflow-x-auto p-0" hover={false}>
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900/40">
              <tr>
                <th className="px-4 py-3 text-left">Member</th>
                <th className="px-4 py-3 text-left">Assigned</th>
                <th className="px-4 py-3 text-left">Completed</th>
                <th className="px-4 py-3 text-left">Rate</th>
              </tr>
            </thead>
            <tbody>
              {performanceRows.map((row) => (
                <tr key={row.name} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="px-4 py-3">{row.name}</td>
                  <td className="px-4 py-3">{row.assigned}</td>
                  <td className="px-4 py-3">{row.completed}</td>
                  <td className="px-4 py-3">{row.completionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>

        <GlassCard className="p-4" hover={false}>
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Member Performance</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceRows}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="assigned" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}
