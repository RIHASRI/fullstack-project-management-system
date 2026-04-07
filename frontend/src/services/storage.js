import { buildSampleTasks, SAMPLE_PROJECTS, SAMPLE_USERS } from "../data/sampleData"

const KEYS = {
  users: "pms_users",
  projects: "pms_projects",
  tasks: "pms_tasks",
  session: "pms_session",
}

export function initializeStorage() {
  const users = getArray(KEYS.users)
  if (users.length > 0) return

  const seededProjects = SAMPLE_PROJECTS.map((p) => ({ ...p }))
  const seededUsers = SAMPLE_USERS.map((u) => ({
    ...u,
    password: String(u.password),
    email: String(u.email).toLowerCase(),
  }))

  seededProjects.forEach((project) => {
    project.members = seededUsers
      .filter((u) => u.role === "member")
      .map((u) => u.id)
  })

  const seededTasks = buildSampleTasks(seededUsers, seededProjects)

  setArray(KEYS.users, seededUsers)
  setArray(KEYS.projects, seededProjects)
  setArray(KEYS.tasks, seededTasks)
}

export function getArray(key) {
  try {
    const value = localStorage.getItem(key)
    if (!value) return []
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function setArray(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function getObject(key) {
  try {
    const value = localStorage.getItem(key)
    if (!value) return null
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function setObject(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function removeKey(key) {
  localStorage.removeItem(key)
}

export const STORAGE_KEYS = KEYS
