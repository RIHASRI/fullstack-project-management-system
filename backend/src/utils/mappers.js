export function toSafeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export function mapProject(project) {
  return {
    id: String(project._id),
    name: project.name,
    description: project.description,
    members: (project.members || []).map((m) => String(m)),
  }
}

export function mapTask(task) {
  return {
    id: String(task._id),
    title: task.title,
    description: task.description,
    assignedTo: String(task.assignedTo),
    status: task.status,
    deadline: task.deadline,
    projectId: String(task.projectId),
    createdBy: String(task.createdBy),
  }
}

export function mapChatMessage(message) {
  return {
    id: String(message._id),
    projectId: String(message.projectId),
    senderId: String(message.senderId),
    senderName: message.senderName,
    message: message.message,
    type: message.type,
    timestamp: message.timestamp,
  }
}
