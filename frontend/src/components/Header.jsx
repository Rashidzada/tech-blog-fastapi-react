import clsx from 'clsx'
import { Menu, PenSquare, Shield, UserCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

import { BrandLogo } from '@/components/BrandLogo'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Blog', to: '/blog' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const confirmAction = useUiStore((state) => state.confirmAction)
  const showToast = useUiStore((state) => state.showToast)

  const navClass = ({ isActive }) =>
    clsx(
      'rounded-full px-4 py-2 text-sm font-semibold transition',
      isActive ? 'bg-ink text-cream' : 'text-ink/70 hover:bg-ink/5 hover:text-ink',
    )

  async function handleLogout() {
    const accepted = await confirmAction({
      title: 'Log out of TeachBlog?',
      description:
        'You will be signed out safely from this browser. You can log back in whenever you are ready.',
      confirmLabel: 'Log out',
    })

    if (!accepted) {
      return
    }

    await logout()
    setOpen(false)
    showToast({
      title: 'Logged out successfully.',
      description: 'You have been signed out safely. See you again soon.',
      tone: 'info',
    })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <BrandLogo compact />

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {user.is_admin ? (
                <Link to="/admin" className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-sm font-semibold text-ink">
                  <Shield size={16} />
                  Admin
                </Link>
              ) : null}
              <Link to="/profile" className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-sm font-semibold text-ink">
                <UserCircle2 size={16} />
                {user.full_name}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-moss px-4 py-2 text-sm font-semibold text-cream"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-ink/75">
                Login
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream">
                <PenSquare size={16} />
                Join now
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-full border border-ink/10 p-3 text-ink md:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          <Menu size={18} />
        </button>
      </div>

      {open ? (
        <div className="border-t border-ink/10 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <Link to="/profile" className="rounded-full px-4 py-2 text-sm font-semibold text-ink" onClick={() => setOpen(false)}>
                  Profile
                </Link>
                {user.is_admin ? (
                  <Link to="/admin" className="rounded-full px-4 py-2 text-sm font-semibold text-ink" onClick={() => setOpen(false)}>
                    Admin
                  </Link>
                ) : null}
                <button type="button" onClick={handleLogout} className="rounded-full bg-moss px-4 py-2 text-sm font-semibold text-cream">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-ink" onClick={() => setOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream" onClick={() => setOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
