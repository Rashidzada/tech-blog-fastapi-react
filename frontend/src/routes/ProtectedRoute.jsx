import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuthStore } from '@/store/authStore'

export function ProtectedRoute({ adminOnly = false }) {
  const { initialized, user } = useAuthStore()
  const location = useLocation()

  if (!initialized) {
    return (
      <div className="mx-auto flex min-h-[40vh] max-w-6xl items-center justify-center px-6">
        <div className="rounded-full border border-ink/10 bg-white/70 px-5 py-2 text-sm text-ink/70 shadow-editorial">
          Loading session...
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate replace to="/login" state={{ from: location.pathname }} />
  }

  if (adminOnly && !user.is_admin) {
    return <Navigate replace to="/" />
  }

  return <Outlet />
}
