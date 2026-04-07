import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { useApp } from "../context/AppContext"

export default function SignupPage() {
  const { signup, currentUser, isBootstrapping } = useApp()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "member",
  })

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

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
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      toast.error("All fields are required")
      return
    }

    try {
      await signup(form)
      toast.success("Account created")
      navigate("/app/dashboard")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-gradient-to-b from-slate-950 to-slate-900 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-2xl font-semibold text-white">Signup</h1>
        <p className="mt-1 text-sm text-slate-400">Create a new account</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400"
          />

          <select
            value={form.role}
            onChange={(e) => updateField("role", e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>

          <button className="w-full rounded-xl bg-indigo-500 py-3 font-semibold text-white hover:bg-indigo-400">Signup</button>
        </form>

        <p className="mt-5 text-sm text-slate-400">
          Already have an account? <Link to="/" className="text-indigo-400 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  )
}
