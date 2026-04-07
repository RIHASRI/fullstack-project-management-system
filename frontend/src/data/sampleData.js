export const SAMPLE_USERS = [
  {
    id: crypto.randomUUID(),
    name: "System Admin",
    email: "admin@pms.com",
    password: "admin123",
    role: "admin",
  },
  {
    id: crypto.randomUUID(),
    name: "John Member",
    email: "member@pms.com",
    password: "member123",
    role: "member",
  },
]

export const SAMPLE_PROJECTS = [
  {
    id: crypto.randomUUID(),
    name: "Website Redesign",
    description: "Revamp landing page and improve responsiveness.",
    members: [],
  },
  {
    id: crypto.randomUUID(),
    name: "Mobile API",
    description: "Prepare API endpoints for mobile app release.",
    members: [],
  },
]

export function buildSampleTasks(users, projects) {
  const member = users.find((u) => u.role === "member")
  const admin = users.find((u) => u.role === "admin")
  const firstProject = projects[0]
  const secondProject = projects[1]

  return [
    {
      id: crypto.randomUUID(),
      title: "Create wireframes",
      description: "Draft wireframes for homepage and pricing.",
      assignedTo: member?.id ?? "",
      status: "In Progress",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString().slice(0, 10),
      projectId: firstProject?.id ?? "",
      createdBy: admin?.id ?? "",
    },
    {
      id: crypto.randomUUID(),
      title: "Set API auth",
      description: "Implement JWT auth middleware.",
      assignedTo: member?.id ?? "",
      status: "Not Started",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1).toISOString().slice(0, 10),
      projectId: secondProject?.id ?? "",
      createdBy: admin?.id ?? "",
    },
    {
      id: crypto.randomUUID(),
      title: "Deploy staging",
      description: "Deploy latest version to staging.",
      assignedTo: admin?.id ?? "",
      status: "Completed",
      deadline: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString().slice(0, 10),
      projectId: firstProject?.id ?? "",
      createdBy: admin?.id ?? "",
    },
  ]
}
