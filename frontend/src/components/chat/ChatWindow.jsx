import { motion } from "framer-motion"
import { useEffect, useMemo, useRef } from 'react'
import ChatInput from './ChatInput'
import MessageBubble from './MessageBubble'
const MotionSpan = motion.span

function initials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const first = parts[0]?.[0] ?? 'U'
  const last = parts[parts.length - 1]?.[0] ?? ''
  return (first + last).toUpperCase()
}

export default function ChatWindow({
  project,
  members,
  users,
  currentUser,
  messages,
  typingUserName,
  onSendMessage,
}) {
  const endRef = useRef(null)

  const membersUsers = useMemo(() => {
    const memberSet = new Set(members || [])
    return users.filter((u) => memberSet.has(u.id))
  }, [members, users])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages?.length, project?.id])

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-900 dark:text-white">
            {project?.name || 'Project Chat'}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {membersUsers.map((m) => (
              <div key={m.id} className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-500/30">
                  {initials(m.name)}
                </div>
                <span className="hidden text-xs font-medium text-slate-600 dark:text-slate-300 sm:inline">
                  {m.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-right text-xs text-slate-500 dark:text-slate-400">
          {membersUsers.length} member{membersUsers.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 scroll-smooth">
        {(!messages || messages.length === 0) && (
          <div className="mt-10 text-center">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              No messages yet.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Send the first message for this project.
            </p>
          </div>
        )}

        {messages?.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isCurrentUser={msg.senderId === currentUser.id} />
        ))}

        {typingUserName && (
          <div className="my-2 flex justify-start">
            <div className="rounded-2xl bg-slate-100 px-4 py-2 text-xs font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
              <span>{typingUserName} is typing</span>
              <span className="ml-1 inline-flex gap-1 align-middle">
                {[0, 1, 2].map((i) => (
                  <MotionSpan
                    key={i}
                    className="inline-block h-1.5 w-1.5 rounded-full bg-slate-500 dark:bg-slate-300"
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </span>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <ChatInput onSend={onSendMessage} disabled={!project} />
    </div>
  )
}

