function formatSnippet(lastMessage) {
  if (!lastMessage) return ''
  if (lastMessage.type === 'system') return lastMessage.message
  return String(lastMessage.message || '')
}

function timeAgo(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const diffMs = Date.now() - d.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function ChatSidebar({
  projects,
  activeProjectId,
  onSelectProject,
  unreadByProjectId,
  lastMessageByProjectId,
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Projects</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Select a room to chat.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {projects.length === 0 ? (
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">No accessible project chats.</p>
        ) : (
          <ul className="space-y-2">
            {projects.map((p) => {
              const isActive = p.id === activeProjectId
              const unread = unreadByProjectId?.[p.id] ?? 0
              const lastMessage = lastMessageByProjectId?.[p.id]

              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                      isActive
                        ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-500/60 dark:bg-indigo-500/10'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-900/50'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{p.name}</div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {formatSnippet(lastMessage) || 'No messages yet'}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="text-[11px] text-slate-400 dark:text-slate-500">{timeAgo(lastMessage?.timestamp)}</div>
                        {unread > 0 ? (
                          <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-indigo-500 px-2 py-0.5 text-[11px] font-bold text-white">
                            {unread}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

