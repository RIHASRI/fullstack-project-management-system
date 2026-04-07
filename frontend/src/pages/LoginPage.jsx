import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { useApp } from "../context/AppContext"

export default function LoginPage() {
  const { login, currentUser, isBootstrapping } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  if (isBootstrapping) {
    return (
      <div className="grid min-h-svh place-items-center bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    )
  }

  if (currentUser) {
    return <Navigate to="/app/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      await login(email, password)
      toast.success("Login successful")
      navigate("/app/dashboard")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-gradient-to-b from-slate-950 to-slate-900 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-2xl font-semibold text-white">Login</h1>
        <p className="mt-1 text-sm text-slate-400">Use demo admin: admin@pms.com / admin123</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400"
          />
          <button className="w-full rounded-xl bg-indigo-500 py-3 font-semibold text-white hover:bg-indigo-400">Login</button>
        </form>

        <p className="mt-5 text-sm text-slate-400">
          Don&apos;t have an account? <Link to="/signup" className="text-indigo-400 hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  )
}

