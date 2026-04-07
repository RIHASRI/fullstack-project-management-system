import ChatSidebar from './ChatSidebar'
import ChatWindow from './ChatWindow'

export default function ChatLayout({
  projects,
  activeProjectId,
  onSelectProject,
  unreadByProjectId,
  lastMessageByProjectId,
  currentUser,
  users,
  activeProject,
  activeMembers,
  messages,
  typingUserName,
  onSendMessage,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[22rem_1fr] lg:items-stretch">
      <div className="lg:h-[calc(100svh-13rem)]">
        <ChatSidebar
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={onSelectProject}
          unreadByProjectId={unreadByProjectId}
          lastMessageByProjectId={lastMessageByProjectId}
        />
      </div>

      <div className="lg:h-[calc(100svh-13rem)]">
        {activeProject ? (
          <ChatWindow
            project={activeProject}
            members={activeMembers}
            users={users}
            currentUser={currentUser}
            messages={messages}
            typingUserName={typingUserName}
            onSendMessage={onSendMessage}
          />
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-950">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Select a project to start chatting.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

