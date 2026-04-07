import express from "express"
import { User } from "../models/User.js"
import { comparePassword, createToken, hashPassword } from "../utils/auth.js"
import { toSafeUser } from "../utils/mappers.js"
import { authRequired } from "../middleware/auth.js"

const router = express.Router()

router.post("/signup", async (req, res) => {
  const { name, email, password, role = "member" } = req.body
  if (!name?.trim() || !email?.trim() || !password?.trim()) {
    return res.status(400).json({ message: "All fields are required" })
  }

  const exists = await User.findOne({ email: email.trim().toLowerCase() })
  if (exists) return res.status(409).json({ message: "Email already exists" })

  const hashed = await hashPassword(password)
  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashed,
    role: role === "admin" ? "admin" : "member",
  })

  const token = createToken(user._id)
  return res.status(201).json({ token, user: toSafeUser(user) })
})

router.post("/login", async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email: String(email || "").trim().toLowerCase() })
  if (!user) return res.status(401).json({ message: "Invalid credentials" })

  const ok = await comparePassword(password || "", user.password)
  if (!ok) return res.status(401).json({ message: "Invalid credentials" })

  const token = createToken(user._id)
  return res.json({ token, user: toSafeUser(user) })
})

router.get("/me", authRequired, async (req, res) => {
  return res.json({ user: toSafeUser(req.user) })
})

export default router
