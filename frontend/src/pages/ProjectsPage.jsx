import { motion } from "framer-motion"
import { useState } from "react"
import toast from "react-hot-toast"
import Modal from "../components/common/Modal"
import GlassCard from "../components/ui/GlassCard"
import { useApp } from "../context/AppContext"
const MotionArticle = motion.article

export default function ProjectsPage() {
  const { projects, users, addProject, deleteProject, isAdmin } = useApp()
  const members = users.filter((u) => u.role === "member")

  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [selectedMembers, setSelectedMembers] = useState([])

  function toggleMember(id) {
    setSelectedMembers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  async function createProject(event) {
    event.preventDefault()
    if (!name.trim() || !description.trim()) {
      toast.error("Project name and description are required")
      return
    }

    try {
      await addProject({ name, description, members: selectedMembers })
      toast.success("Project created")
      setName("")
      setDescription("")
      setSelectedMembers([])
      setOpen(false)
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function onDeleteProject(projectId) {
    try {
      await deleteProject(projectId)
      toast.success("Project deleted")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Projects</h2>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-400"
          >
            + New Project
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <MotionArticle
            key={project.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -6 }}
            className="rounded-2xl border border-white/30 bg-white/80 p-4 shadow-lg shadow-slate-900/8 backdrop-blur-md transition dark:border-slate-700/60 dark:bg-slate-950/70"
          >
            <h3 className="font-semibold text-slate-900 dark:text-white">{project.name}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{project.description}</p>
            <p className="mt-2 text-xs text-slate-500">Members: {project.members.length}</p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onDeleteProject(project.id)}
                className="mt-3 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-medium text-white transition hover:scale-[1.02] hover:bg-rose-600"
              >
                Delete
              </button>
            )}
          </MotionArticle>
        ))}
      </div>

      <Modal title="Create Project" open={open} onClose={() => setOpen(false)}>
        <GlassCard className="space-y-4 border border-slate-200 bg-slate-50 p-0 shadow-none dark:border-slate-700 dark:bg-slate-950" hover={false}>
        <form onSubmit={createProject} className="space-y-4">
          <input
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <textarea
            placeholder="Project description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <div>
            <p className="mb-2 text-sm font-medium">Assign Members</p>
            <div className="grid grid-cols-2 gap-2">
              {members.map((member) => (
                <label key={member.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selectedMembers.includes(member.id)} onChange={() => toggleMember(member.id)} />
                  {member.name}
                </label>
              ))}
            </div>
          </div>
          <button className="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white">Save</button>
        </form>
        </GlassCard>
      </Modal>
    </section>
  )
}
