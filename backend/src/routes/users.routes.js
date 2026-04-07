import express from "express"
import { authRequired, adminOnly } from "../middleware/auth.js"
import { User } from "../models/User.js"
import { hashPassword } from "../utils/auth.js"
import { toSafeUser } from "../utils/mappers.js"
import { Project } from "../models/Project.js"
import { Task } from "../models/Task.js"

const router = express.Router()

router.use(authRequired)

router.get("/", async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: 1 })
  res.json({ users: users.map(toSafeUser) })
})

router.post("/", adminOnly, async (req, res) => {
  const { name, email, role = "member", password = "member123" } = req.body
  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ message: "Name and email are required" })
  }

  const exists = await User.findOne({ email: email.trim().toLowerCase() })
  if (exists) return res.status(409).json({ message: "Member email already exists" })

  const hashed = await hashPassword(password)
  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: role === "admin" ? "admin" : "member",
    password: hashed,
  })

  res.status(201).json({ user: toSafeUser(user) })
})

router.delete("/:userId", adminOnly, async (req, res) => {
  const { userId } = req.params
  if (String(req.user._id) === userId) {
    return res.status(400).json({ message: "You cannot remove yourself" })
  }

  await User.findByIdAndDelete(userId)
  await Project.updateMany({}, { $pull: { members: userId } })
  await Task.deleteMany({ assignedTo: userId })

  res.json({ ok: true })
})

export default router
