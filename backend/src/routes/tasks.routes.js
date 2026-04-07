import express from "express"
import { authRequired } from "../middleware/auth.js"
import { Task } from "../models/Task.js"
import { Project } from "../models/Project.js"
import { mapTask } from "../utils/mappers.js"

const router = express.Router()
router.use(authRequired)

async function canAccessProject(user, projectId) {
  if (user.role === "admin") return true
  const project = await Project.findById(projectId)
  if (!project) return false
  return project.members.some((m) => String(m) === String(user._id))
}

router.get("/", async (req, res) => {
  let tasks = await Task.find().sort({ createdAt: -1 })
  if (req.user.role !== "admin") {
    tasks = tasks.filter((t) => String(t.assignedTo) === String(req.user._id))
  }
  res.json({ tasks: tasks.map(mapTask) })
})

router.post("/", async (req, res) => {
  const { title, description = "", assignedTo, status, deadline, projectId } = req.body
  if (!title?.trim() || !assignedTo || !deadline || !projectId) {
    return res.status(400).json({ message: "Missing required task fields" })
  }

  const access = await canAccessProject(req.user, projectId)
  if (!access) return res.status(403).json({ message: "No access to this project" })

  const task = await Task.create({
    title: title.trim(),
    description: String(description || "").trim(),
    assignedTo,
    status: status || "Not Started",
    deadline,
    projectId,
    createdBy: req.user._id,
  })

  res.status(201).json({ task: mapTask(task) })
})

router.patch("/:taskId", async (req, res) => {
  const { taskId } = req.params
  const task = await Task.findById(taskId)
  if (!task) return res.status(404).json({ message: "Task not found" })

  const isAdmin = req.user.role === "admin"
  const isAssignee = String(task.assignedTo) === String(req.user._id)

  if (!isAdmin && !isAssignee) {
    return res.status(403).json({ message: "No permission to edit this task" })
  }

  if (!isAdmin) {
    task.status = req.body.status || task.status
  } else {
    const updates = req.body
    task.title = updates.title?.trim() || task.title
    task.description = updates.description?.trim() ?? task.description
    task.assignedTo = updates.assignedTo || task.assignedTo
    task.status = updates.status || task.status
    task.deadline = updates.deadline || task.deadline
    task.projectId = updates.projectId || task.projectId
  }

  await task.save()
  res.json({ task: mapTask(task) })
})

router.delete("/:taskId", async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only admin can delete tasks" })
  }
  await Task.findByIdAndDelete(req.params.taskId)
  res.json({ ok: true })
})

export default router
