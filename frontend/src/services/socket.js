import { io } from "socket.io-client"

let socket = null

export function createSocket(token) {
  if (socket) {
    socket.disconnect()
    socket = null
  }

  socket = io(import.meta.env.VITE_API_SOCKET_URL || "http://localhost:4000", {
    auth: { token },
    transports: ["websocket"],
  })

  return socket
}

export function getSocket() {
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
