const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api"
const TOKEN_KEY = "pms_token"

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const authToken = token || getToken()
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.message || "Request failed")
  }
  return payload
}

export const apiBaseUrl = API_BASE
