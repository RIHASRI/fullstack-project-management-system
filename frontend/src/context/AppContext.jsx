/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { apiRequest, getToken, setToken } from "../services/apiClient"
import { createSocket, disconnectSocket, getSocket } from "../services/socket"

const AppContext = createContext(null)
const THEME_KEY = "pms_theme"
const SESSION_KEY = "pms_session"

export function AppProvider({ children }) {
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null")
    } catch {
      return null
    }
  })
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "dark")
  const [isBootstrapping, setIsBootstrapping] = useState(true)

  const isAdmin = currentUser?.role === "admin"

  async function refreshAll() {
    const [usersRes, projectsRes, tasksRes] = await Promise.all([
      apiRequest("/users"),
      apiRequest("/projects"),
      apiRequest("/tasks"),
    ])
    setUsers(usersRes.users || [])
    setProjects(projectsRes.projects || [])
    setTasks(tasksRes.tasks || [])
  }

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    let mounted = true
    async function bootstrap() {
      try {
        const token = getToken()
        if (!token) {
          if (mounted) setIsBootstrapping(false)
          return
        }

        const meRes = await apiRequest("/auth/me")
        if (!mounted) return

        setCurrentUser(meRes.user)
        localStorage.setItem(SESSION_KEY, JSON.stringify(meRes.user))
        await refreshAll()
        createSocket(token)
      } catch {
        setToken(null)
        localStorage.removeItem(SESSION_KEY)
        setCurrentUser(null)
      } finally {
        if (mounted) setIsBootstrapping(false)
      }
    }
    bootstrap()
    return () => {
      mounted = false
    }
  }, [])

  async function signup(payload) {
    const res = await apiRequest("/auth/signup", {
      method: "POST",
      body: payload,
    })

    setToken(res.token)
    setCurrentUser(res.user)
    localStorage.setItem(SESSION_KEY, JSON.stringify(res.user))
    await refreshAll()
    createSocket(res.token)
  }

  async function login(email, password) {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    })

    setToken(res.token)
    setCurrentUser(res.user)
    localStorage.setItem(SESSION_KEY, JSON.stringify(res.user))
    await refreshAll()
    createSocket(res.token)
  }

  function logout() {
    disconnectSocket()
    setToken(null)
    localStorage.removeItem(SESSION_KEY)
    setCurrentUser(null)
    setUsers([])
    setProjects([])
    setTasks([])
  }

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }

  async function addMember(payload) {
    const res = await apiRequest("/users", {
      method: "POST",
      body: payload,
    })
    setUsers((prev) => [...prev, res.user])
  }

  async function removeMember(userId) {
    await apiRequest(`/users/${userId}`, { method: "DELETE" })
    await refreshAll()
  }

  async function addProject(payload) {
    const res = await apiRequest("/projects", {
      method: "POST",
      body: payload,
    })
    setProjects((prev) => [res.project, ...prev])
  }

  async function deleteProject(projectId) {
    await apiRequest(`/projects/${projectId}`, { method: "DELETE" })
    setProjects((prev) => prev.filter((p) => p.id !== projectId))
    setTasks((prev) => prev.filter((t) => t.projectId !== projectId))
  }

  async function addTask(payload) {
    const res = await apiRequest("/tasks", {
      method: "POST",
      body: payload,
    })
    setTasks((prev) => [res.task, ...prev])
    return res.task
  }

  async function updateTask(taskId, updates) {
    const res = await apiRequest(`/tasks/${taskId}`, {
      method: "PATCH",
      body: updates,
    })
    setTasks((prev) => prev.map((task) => (task.id === taskId ? res.task : task)))
  }

  async function deleteTask(taskId) {
    await apiRequest(`/tasks/${taskId}`, { method: "DELETE" })
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  const assignedTasks = useMemo(() => {
    if (!currentUser) return []
    return isAdmin ? tasks : tasks.filter((task) => task.assignedTo === currentUser.id)
  }, [tasks, currentUser, isAdmin])

  const value = {
    users,
    projects,
    tasks,
    assignedTasks,
    currentUser,
    isAdmin,
    isBootstrapping,
    theme,
    signup,
    login,
    logout,
    addMember,
    removeMember,
    addProject,
    deleteProject,
    addTask,
    updateTask,
    deleteTask,
    toggleTheme,
    refreshAll,
    getSocket,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}


