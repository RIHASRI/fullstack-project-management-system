import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import ChatLayout from '../components/chat/ChatLayout'
import { apiRequest } from '../services/apiClient'
import { useApp } from '../context/AppContext'

export default function ChatPage() {
  const { users, projects, currentUser, isAdmin, getSocket } = useApp()

  const accessibleProjects = useMemo(() => {
    if (!currentUser) return []
    if (isAdmin) return projects
    return projects.filter((p) => (p.members || []).includes(currentUser.id))
  }, [projects, currentUser, isAdmin])

  const [activeProjectId, setActiveProjectId] = useState(null)
  const [messagesByProjectId, setMessagesByProjectId] = useState({})
  const [unreadByProjectId, setUnreadByProjectId] = useState({})
  const unreadRef = useRef(unreadByProjectId)
  const typingUserName = null

  // Load history for accessible projects
  useEffect(() => {
    if (!currentUser || accessibleProjects.length === 0) return
    let cancelled = false

    async function loadAll() {
      const entries = await Promise.all(
        accessibleProjects.map(async (project) => {
          const res = await apiRequest(`/chat/${project.id}`)
          return [project.id, res.messages || []]
        }),
      )
      if (cancelled) return
      setMessagesByProjectId(Object.fromEntries(entries))
    }

    loadAll().catch((error) => {
      toast.error(error.message)
    })

    return () => {
      cancelled = true
    }
  }, [accessibleProjects, currentUser])

  const activeProject = useMemo(
    () => accessibleProjects.find((p) => p.id === (activeProjectId || accessibleProjects[0]?.id)) || null,
    [accessibleProjects, activeProjectId]
  )

  const activeMembers = useMemo(() => activeProject?.members || [], [activeProject])

  const activeMessages = useMemo(() => messagesByProjectId[activeProject?.id] || [], [messagesByProjectId, activeProject?.id])

  const lastMessageByProjectId = useMemo(() => {
    const lastMap = {}
    Object.entries(messagesByProjectId || {}).forEach(([pid, msgs]) => {
      const arr = Array.isArray(msgs) ? msgs : []
      lastMap[pid] = arr.length ? arr[arr.length - 1] : null
    })
    return lastMap
  }, [messagesByProjectId])

  useEffect(() => {
    unreadRef.current = unreadByProjectId
  }, [unreadByProjectId])

  const selectedProjectId = activeProject?.id || null

  function selectProject(projectId) {
    setActiveProjectId(projectId)
    setUnreadByProjectId((prev) => ({ ...prev, [projectId]: 0 }))
  }

  function sendMessage(text) {
    if (!selectedProjectId || !currentUser) return
    const socket = getSocket()
    if (!socket) return
    socket.emit('chat:send', { projectId: selectedProjectId, message: text, type: 'text' })
  }

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    function onNewMessage(message) {
      setMessagesByProjectId((prev) => {
        const existing = prev[message.projectId] || []
        if (existing.some((m) => m.id === message.id)) return prev
        return { ...prev, [message.projectId]: [...existing, message] }
      })

      if (message.projectId !== selectedProjectId) {
        const prevCount = unreadRef.current?.[message.projectId] ?? 0
        if (prevCount === 0) {
          const projectName = projects.find((p) => p.id === message.projectId)?.name || 'Project'
          toast(`${projectName}: new message`)
        }
        setUnreadByProjectId((prev) => ({
          ...prev,
          [message.projectId]: (prev[message.projectId] ?? 0) + 1,
        }))
      }
    }

    socket.on('chat:new', onNewMessage)
    return () => {
      socket.off('chat:new', onNewMessage)
    }
  }, [selectedProjectId, getSocket, projects])

  useEffect(() => {
    const socket = getSocket()
    if (!socket || !selectedProjectId) return
    socket.emit('chat:join', { projectId: selectedProjectId })
    return () => {
      socket.emit('chat:leave', { projectId: selectedProjectId })
    }
  }, [selectedProjectId, getSocket])

  if (!currentUser) return null

  if (!isAdmin && accessibleProjects.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-950">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          You don’t have access to any project chats.
        </p>
      </div>
    )
  }

  return (
    <ChatLayout
      projects={accessibleProjects}
      activeProjectId={selectedProjectId}
      onSelectProject={selectProject}
      unreadByProjectId={unreadByProjectId}
      lastMessageByProjectId={lastMessageByProjectId}
      currentUser={currentUser}
      users={users}
      activeProject={activeProject}
      activeMembers={activeMembers}
      messages={activeMessages}
      typingUserName={typingUserName}
      onSendMessage={sendMessage}
    />
  )
}

