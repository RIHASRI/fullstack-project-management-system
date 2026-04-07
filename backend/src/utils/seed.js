import { User } from "../models/User.js"
import { Project } from "../models/Project.js"
import { Task } from "../models/Task.js"
import { hashPassword } from "./auth.js"

export async function seedIfEmpty() {
  const usersCount = await User.countDocuments()
  if (usersCount > 0) return

  const admin = await User.create({
    name: "System Admin",
    email: "admin@pms.com",
    password: await hashPassword("admin123"),
    role: "admin",
  })

  const member = await User.create({
    name: "John Member",
    email: "member@pms.com",
    password: await hashPassword("member123"),
    role: "member",
  })

  const projectA = await Project.create({
    name: "Website Redesign",
    description: "Revamp landing page and improve responsiveness.",
    members: [member._id],
  })

  const projectB = await Project.create({
    name: "Mobile API",
    description: "Prepare API endpoints for mobile app release.",
    members: [member._id],
  })

  const now = Date.now()
  const d1 = new Date(now + 86400000).toISOString().slice(0, 10)
  const d2 = new Date(now + 172800000).toISOString().slice(0, 10)
  const d3 = new Date(now - 86400000).toISOString().slice(0, 10)

  await Task.insertMany([
    {
      title: "Create wireframes",
      description: "Draft wireframes for homepage and pricing.",
      assignedTo: member._id,
      status: "In Progress",
      deadline: d2,
      projectId: projectA._id,
      createdBy: admin._id,
    },
    {
      title: "Set API auth",
      description: "Implement JWT auth middleware.",
      assignedTo: member._id,
      status: "Not Started",
      deadline: d1,
      projectId: projectB._id,
      createdBy: admin._id,
    },
    {
      title: "Deploy staging",
      description: "Deploy latest version to staging.",
      assignedTo: admin._id,
      status: "Completed",
      deadline: d3,
      projectId: projectA._id,
      createdBy: admin._id,
    },
  ])

  console.log("Seed data initialized")
}
