import { motion } from "framer-motion"
const MotionDiv = motion.div

export default function MessageBubble({ message, isCurrentUser }) {
  if (message.type === 'system') {
    return (
      <MotionDiv
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="my-3 flex justify-center"
      >
        <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
          {message.message}
        </div>
      </MotionDiv>
    )
  }

  return (
    <MotionDiv
      initial={{ opacity: 0, x: isCurrentUser ? 18 : -18, y: 8 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`my-2 flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 shadow-sm ring-1 ring-slate-200 ${
          isCurrentUser
            ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white ring-indigo-500/40'
            : 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-800'
        }`}
      >
        {!isCurrentUser && (
          <div className="mb-1 text-xs font-semibold opacity-80">
            {message.senderName}
          </div>
        )}

        <div className="break-words text-sm leading-relaxed">{message.message}</div>

        <div
          className={`mt-1 text-[11px] ${
            isCurrentUser ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </MotionDiv>
  )
}

