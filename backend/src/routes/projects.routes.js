import express from "express"
import { authRequired, adminOnly } from "../middleware/auth.js"
import { Project } from "../models/Project.js"
import { Task } from "../models/Task.js"
import { mapProject } from "../utils/mappers.js"

const router = express.Router()
router.use(authRequired)

router.get("/", async (req, res) => {
  let projects = await Project.find().sort({ createdAt: -1 })
  if (req.user.role !== "admin") {
    projects = projects.filter((p) => p.members.some((m) => String(m) === String(req.user._id)))
  }
  res.json({ projects: projects.map(mapProject) })
})

router.post("/", adminOnly, async (req, res) => {
  const { name, description, members = [] } = req.body
  if (!name?.trim() || !description?.trim()) {
    return res.status(400).json({ message: "Project name and description are required" })
  }

  const project = await Project.create({
    name: name.trim(),
    description: description.trim(),
    members,
  })

  res.status(201).json({ project: mapProject(project) })
})

router.delete("/:projectId", adminOnly, async (req, res) => {
  const { projectId } = req.params
  await Project.findByIdAndDelete(projectId)
  await Task.deleteMany({ projectId })
  res.json({ ok: true })
})

export default router
