export function chatStorageKey(projectId) {
  return `pms_chat_${projectId}`
}

export function loadChatMessages(projectId) {
  const key = chatStorageKey(projectId)
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveChatMessages(projectId, messages) {
  const key = chatStorageKey(projectId)
  localStorage.setItem(key, JSON.stringify(messages))
}

export function appendChatMessage(projectId, message) {
  const existing = loadChatMessages(projectId)
  const next = [...existing, message]
  saveChatMessages(projectId, next)
  return next
}
