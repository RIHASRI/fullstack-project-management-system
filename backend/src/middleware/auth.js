import jwt from "jsonwebtoken"
import { User } from "../models/User.js"

export async function authRequired(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ""
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null
    if (!token) return res.status(401).json({ message: "Unauthorized" })

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.userId).select("-password")
    if (!user) return res.status(401).json({ message: "Unauthorized" })

    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: "Invalid token" })
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" })
  }
  next()
}
