import { useState } from "react"
import toast from "react-hot-toast"
import { useApp } from "../context/AppContext"

export default function MembersPage() {
  const { users, currentUser, addMember, removeMember } = useApp()
  const [form, setForm] = useState({ name: "", email: "", role: "member", password: "member123" })

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleAdd(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and email are required")
      return
    }
    try {
      await addMember(form)
      setForm({ name: "", email: "", role: "member", password: "member123" })
      toast.success("Member added")
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function onRemove(userId) {
    try {
      await removeMember(userId)
      toast.success("Member removed")
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <section className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Member Management</h2>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 md:grid-cols-5">
        <input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Name" className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        <input value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="Email" className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        <select value={form.role} onChange={(e) => updateField("role", e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <input value={form.password} onChange={(e) => updateField("password", e.target.value)} placeholder="Password" className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        <button className="rounded-lg bg-indigo-500 px-3 py-2 font-medium text-white hover:bg-indigo-400">Add</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/40">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${user.role === "admin" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-700"}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {user.id !== currentUser.id && (
                    <button onClick={() => onRemove(user.id)} className="rounded bg-rose-500 px-2 py-1 text-xs text-white hover:bg-rose-600">
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
