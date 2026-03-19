import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { useAuthStore } from '@/store/authStore'

export function MainLayout() {
  const initialize = useAuthStore((state) => state.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <div className="min-h-screen bg-grain text-ink">
      <Header />
      <main className="pb-20">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
