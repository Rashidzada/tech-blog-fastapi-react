import clsx from 'clsx'
import {
  ArrowUpRight,
  FilePenLine,
  LayoutDashboard,
  Mail,
  MessageSquare,
  PenBox,
  ShieldCheck,
  Shapes,
  Users,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useEffect } from 'react'

import { BrandLogo } from '@/components/BrandLogo'
import { useAuthStore } from '@/store/authStore'

const items = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/posts', label: 'Posts', icon: PenBox },
  { to: '/admin/taxonomy', label: 'Taxonomy', icon: Shapes },
  { to: '/admin/moderation', label: 'Moderation', icon: MessageSquare },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/about', label: 'About', icon: FilePenLine },
]

export function AdminLayout() {
  const initialize = useAuthStore((state) => state.initialize)
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <div className="min-h-screen bg-grain px-3 py-4 text-ink sm:px-4 sm:py-6 md:px-6">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6">
        <aside className="h-fit rounded-[2rem] border border-ink/10 bg-white/82 p-5 shadow-editorial lg:sticky lg:top-6 lg:p-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-moss/70">Admin Console</p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
              >
                View Site
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <BrandLogo
              to="/admin"
              title="TeachBlog"
              subtitle="Publishing Control"
            />

            <div className="rounded-[1.4rem] bg-cream/70 p-4 ring-1 ring-inset ring-ink/8">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-ink p-2.5 text-cream">
                  <ShieldCheck size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss/70">Signed in as</p>
                  <p className="truncate text-sm font-semibold text-ink">{user?.full_name || 'Administrator'}</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-ink/62">
                Manage content, readers, inbox messages, and the public site experience from one place.
              </p>
            </div>
          </div>

          <nav className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:grid lg:gap-2 lg:overflow-visible lg:pb-0">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  end={item.end}
                  to={item.to}
                  className={({ isActive }) =>
                    clsx(
                      'inline-flex min-w-fit items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition lg:w-full',
                      isActive
                        ? 'bg-ink text-cream shadow-sm'
                        : 'bg-white/65 text-ink/70 ring-1 ring-inset ring-ink/8 hover:bg-ink/5 hover:text-ink',
                    )
                  }
                >
                  <Icon size={16} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </aside>

        <div className="min-w-0 rounded-[2rem] border border-ink/10 bg-white/74 p-4 shadow-editorial sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
