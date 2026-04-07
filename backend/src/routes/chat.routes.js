import express from "express"
import { authRequired } from "../middleware/auth.js"
import { ChatMessage } from "../models/ChatMessage.js"
import { Project } from "../models/Project.js"
import { mapChatMessage } from "../utils/mappers.js"

const router = express.Router()
router.use(authRequired)

async function hasProjectAccess(user, projectId) {
  if (user.role === "admin") return true
  const project = await Project.findById(projectId)
  if (!project) return false
  return project.members.some((m) => String(m) === String(user._id))
}

router.get("/:projectId", async (req, res) => {
  const { projectId } = req.params
  const access = await hasProjectAccess(req.user, projectId)
  if (!access) return res.status(403).json({ message: "No access to this project chat" })

  const messages = await ChatMessage.find({ projectId }).sort({ timestamp: 1 }).limit(500)
  res.json({ messages: messages.map(mapChatMessage) })
})

router.post("/:projectId", async (req, res) => {
  const { projectId } = req.params
  const { message, type = "text" } = req.body

  if (!message?.trim()) {
    return res.status(400).json({ message: "Message is required" })
  }

  const access = await hasProjectAccess(req.user, projectId)
  if (!access) return res.status(403).json({ message: "No access to this project chat" })

  const created = await ChatMessage.create({
    projectId,
    senderId: req.user._id,
    senderName: req.user.name,
    message: message.trim(),
    type,
    timestamp: new Date(),
  })

  res.status(201).json({ message: mapChatMessage(created) })
})

export default router
