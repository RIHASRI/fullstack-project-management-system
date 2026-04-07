import "dotenv/config"
import cors from "cors"
import express from "express"
import http from "http"
import jwt from "jsonwebtoken"
import { Server } from "socket.io"
import { connectDB } from "./config/db.js"
import authRoutes from "./routes/auth.routes.js"
import usersRoutes from "./routes/users.routes.js"
import projectsRoutes from "./routes/projects.routes.js"
import tasksRoutes from "./routes/tasks.routes.js"
import chatRoutes from "./routes/chat.routes.js"
import { ChatMessage } from "./models/ChatMessage.js"
import { Project } from "./models/Project.js"
import { User } from "./models/User.js"
import { mapChatMessage } from "./utils/mappers.js"
import { seedIfEmpty } from "./utils/seed.js"

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: [process.env.CLIENT_URL, "http://localhost:5174", "http://localhost:5173"],
    credentials: true,
  },
})

app.use(
  cors({
    origin: [process.env.CLIENT_URL, "http://localhost:5174", "http://localhost:5173"],
    credentials: true,
  }),
)
app.use(express.json())

app.get("/api/health", (_req, res) => {
  res.json({ ok: true })
})

app.use("/api/auth", authRoutes)
app.use("/api/users", usersRoutes)
app.use("/api/projects", projectsRoutes)
app.use("/api/tasks", tasksRoutes)
app.use("/api/chat", chatRoutes)

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error("Unauthorized"))

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.userId).select("-password")
    if (!user) return next(new Error("Unauthorized"))

    socket.user = user
    next()
  } catch {
    next(new Error("Unauthorized"))
  }
})

io.on("connection", (socket) => {
  socket.on("chat:join", async ({ projectId }) => {
    if (!projectId) return

    if (socket.user.role !== "admin") {
      const project = await Project.findById(projectId)
      const allowed = project?.members.some((m) => String(m) === String(socket.user._id))
      if (!allowed) return
    }

    socket.join(`project:${projectId}`)
  })

  socket.on("chat:leave", ({ projectId }) => {
    if (!projectId) return
    socket.leave(`project:${projectId}`)
  })

  socket.on("chat:send", async ({ projectId, message, type = "text" }) => {
    if (!projectId || !message?.trim()) return

    if (socket.user.role !== "admin") {
      const project = await Project.findById(projectId)
      const allowed = project?.members.some((m) => String(m) === String(socket.user._id))
      if (!allowed) return
    }

    const created = await ChatMessage.create({
      projectId,
      senderId: socket.user._id,
      senderName: socket.user.name,
      message: message.trim(),
      type,
      timestamp: new Date(),
    })

    io.to(`project:${projectId}`).emit("chat:new", mapChatMessage(created))
  })
})

const PORT = Number(process.env.PORT || 4000)

async function start() {
  await connectDB(process.env.MONGO_URI)
  await seedIfEmpty()
  server.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error(err)
  process.exit(1)
})
