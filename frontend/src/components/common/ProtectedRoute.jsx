import { Navigate, useLocation } from "react-router-dom"
import { useApp } from "../../context/AppContext"

export default function ProtectedRoute({ children, role }) {
  const { currentUser, isBootstrapping } = useApp()
  const location = useLocation()

  if (isBootstrapping) {
    return (
      <div className="grid min-h-[30vh] place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    )
  }

  if (!currentUser) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }

  if (role && currentUser.role !== role) {
    return <Navigate to="/app/dashboard" replace />
  }

  return children
}
