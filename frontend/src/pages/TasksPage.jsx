import { motion } from "framer-motion"
import { useMemo, useState } from "react"
import toast from "react-hot-toast"
import Modal from "../components/common/Modal"
import StatusBadge from "../components/common/StatusBadge"
import GlassCard from "../components/ui/GlassCard"
import { useApp } from "../context/AppContext"
const MotionTr = motion.tr

const STATUS_OPTIONS = ["Not Started", "In Progress", "Completed"]

function isNearDeadline(deadline) {
  const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24))
  return days <= 2 && days >= 0
}

function isOverdue(deadline, status) {
  return new Date(deadline) < new Date() && status !== "Completed"
}

export default function TasksPage() {
  const {
    users,
    projects,
    currentUser,
    isAdmin,
    tasks,
    assignedTasks,
    addTask,
    updateTask,
    deleteTask,
  } = useApp()

  const members = users.filter((u) => u.role === "member")
  const sourceTasks = isAdmin ? tasks : assignedTasks

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [memberFilter, setMemberFilter] = useState("all")
  const [projectFilter, setProjectFilter] = useState("all")

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: members[0]?.id || currentUser?.id || "",
    status: "Not Started",
    deadline: "",
    projectId: projects[0]?.id || "",
  })

  const filtered = useMemo(() => {
    return sourceTasks.filter((task) => {
      const s = task.title.toLowerCase().includes(search.toLowerCase())
      const st = statusFilter === "all" || task.status === statusFilter
      const m = memberFilter === "all" || task.assignedTo === memberFilter
      const p = projectFilter === "all" || task.projectId === projectFilter
      return s && st && m && p
    })
  }, [sourceTasks, search, statusFilter, memberFilter, projectFilter])

  function updateForm(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function resetForm() {
    setForm({
      title: "",
      description: "",
      assignedTo: members[0]?.id || currentUser?.id || "",
      status: "Not Started",
      deadline: "",
      projectId: projects[0]?.id || "",
    })
  }

  function openCreate() {
    resetForm()
    setEditing(null)
    setOpen(true)
  }

  function openEdit(task) {
    setEditing(task)
    setForm({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo,
      status: task.status,
      deadline: task.deadline,
      projectId: task.projectId,
    })
    setOpen(true)
  }

  async function submitTask(event) {
    event.preventDefault()
    if (!form.title.trim() || !form.deadline || !form.projectId || !form.assignedTo) {
      toast.error("Please fill required task fields")
      return
    }

    try {
      if (editing) {
        await updateTask(editing.id, form)
        toast.success("Task updated")
      } else {
        const created = await addTask(form)
        toast.success("Task created")
        if (created.assignedTo === currentUser.id) {
          toast("Task assigned to you", { icon: "📌" })
        }
      }
    } catch (error) {
      toast.error(error.message)
      return
    }

    setOpen(false)
    setEditing(null)
    resetForm()
  }

  function memberName(id) {
    return users.find((u) => u.id === id)?.name || "Unknown"
  }

  function projectName(id) {
    return projects.find((p) => p.id === id)?.name || "Unknown"
  }

  async function onDeleteTask(taskId) {
    try {
      await deleteTask(taskId)
      toast.success("Task deleted")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Tasks</h2>
        {isAdmin && (
          <button onClick={openCreate} className="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-400">
            + New Task
          </button>
        )}
      </div>

      <GlassCard className="grid gap-3 p-4 md:grid-cols-4" hover={false}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search task title" className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="all">All Members</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>

        <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="all">All Projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>
      </GlassCard>

      <GlassCard className="overflow-x-auto p-0" hover={false}>
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/40">
            <tr>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Project</th>
              <th className="px-4 py-3 text-left">Assignee</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Deadline</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((task) => (
              <MotionTr
                key={task.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-t border-slate-100 transition hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50"
              >
                <td className="px-4 py-3">
                  <p className="font-medium">{task.title}</p>
                  <p className="text-xs text-slate-500">{task.description}</p>
                </td>
                <td className="px-4 py-3">{projectName(task.projectId)}</td>
                <td className="px-4 py-3">{memberName(task.assignedTo)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={task.status} />
                </td>
                <td className="px-4 py-3">
                  <span className={`${isOverdue(task.deadline, task.status) ? "animate-shake text-rose-600 font-semibold" : isNearDeadline(task.deadline) ? "animate-pulse-soft text-amber-600 font-semibold" : ""}`}>
                    {task.deadline}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {(isAdmin || task.assignedTo === currentUser.id) && (
                      <button onClick={() => openEdit(task)} className="rounded bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200 dark:bg-slate-800">Edit</button>
                    )}
                    {isAdmin && (
                      <button onClick={() => onDeleteTask(task.id)} className="rounded bg-rose-500 px-2 py-1 text-xs text-white hover:bg-rose-600">Delete</button>
                    )}
                  </div>
                </td>
              </MotionTr>
            ))}
          </tbody>
        </table>
      </GlassCard>

      <Modal title={editing ? "Edit Task" : "Create Task"} open={open} onClose={() => setOpen(false)}>
        <form onSubmit={submitTask} className="space-y-3">
          <input value={form.title} onChange={(e) => updateForm("title", e.target.value)} placeholder="Title" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
          <textarea value={form.description} onChange={(e) => updateForm("description", e.target.value)} placeholder="Description" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />

          <div className="grid gap-3 md:grid-cols-2">
            <select value={form.assignedTo} onChange={(e) => updateForm("assignedTo", e.target.value)} disabled={!isAdmin} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 disabled:opacity-70">
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>

            <select value={form.status} onChange={(e) => updateForm("status", e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <input type="date" value={form.deadline} onChange={(e) => updateForm("deadline", e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />

            <select value={form.projectId} onChange={(e) => updateForm("projectId", e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>

          <button className="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white">Save Task</button>
        </form>
      </Modal>
    </section>
  )
}

