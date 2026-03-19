import { FilePenLine, LayoutDashboard, Mail, MessageSquare, PenBox, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel, AdminStatCard } from '@/components/admin/AdminUi'
import { EmptyState } from '@/components/EmptyState'
import { formatDate } from '@/utils/formatters'

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setDashboard(data)).catch(() => undefined)
  }, [])

  const stats = [
    {
      label: 'Users',
      value: dashboard?.total_users || 0,
      icon: Users,
      hint: 'Accounts currently available across the platform.',
    },
    {
      label: 'Posts',
      value: dashboard?.total_posts || 0,
      icon: PenBox,
      hint: 'Published and draft blog entries in your workspace.',
    },
    {
      label: 'Comments',
      value: dashboard?.total_comments || 0,
      icon: MessageSquare,
      hint: 'Reader discussion entries waiting in the archive.',
    },
    {
      label: 'Reviews',
      value: dashboard?.total_reviews || 0,
      icon: LayoutDashboard,
      hint: 'Ratings and written review signals from readers.',
    },
    {
      label: 'Messages',
      value: dashboard?.total_contact_messages || 0,
      icon: Mail,
      hint: 'Contact form conversations received by the team.',
    },
  ]

  const quickLinks = [
    {
      to: '/admin/posts',
      title: 'Manage posts',
      description: 'Publish, update, and organize blog content.',
      icon: PenBox,
    },
    {
      to: '/admin/messages',
      title: 'Check inbox',
      description: 'Respond faster to new contact messages.',
      icon: Mail,
    },
    {
      to: '/admin/about',
      title: 'Update About page',
      description: 'Keep the public brand story current and polished.',
      icon: FilePenLine,
    },
  ]

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Overview"
        title="Admin dashboard"
        description="A cleaner control center for publishing, moderation, reader feedback, and inbox activity across the whole TeachBlog site."
        actions={
          <AdminBadge tone="muted">
            {dashboard?.latest_activity?.length || 0} recent updates
          </AdminBadge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => (
          <AdminStatCard
            key={item.label}
            label={item.label}
            value={item.value}
            icon={item.icon}
            hint={item.hint}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <AdminPanel
          title="Latest activity"
          description="Recent publishing and feedback events surfaced in one timeline."
          meta={<AdminBadge>{dashboard?.latest_activity?.length || 0} items</AdminBadge>}
        >
          {(dashboard?.latest_activity || []).length ? (
            <div className="space-y-3">
              {dashboard.latest_activity.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="flex flex-col gap-3 rounded-[1.4rem] border border-ink/10 bg-cream/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-sm text-ink/58">{formatDate(item.timestamp)}</p>
                  </div>
                  <AdminBadge tone={item.type === 'review' ? 'warning' : 'default'} className="self-start sm:self-center">
                    {item.type}
                  </AdminBadge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent activity" description="New posts and reviews will appear here as the admin workspace becomes active." />
          )}
        </AdminPanel>

        <AdminPanel
          title="Quick actions"
          description="Jump into the admin areas you are most likely to use next."
        >
          <div className="grid gap-3">
            {quickLinks.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-start gap-4 rounded-[1.4rem] border border-ink/10 bg-cream/60 px-4 py-4 transition hover:border-ink/20 hover:bg-white"
                >
                  <div className="rounded-full bg-white p-3 text-ink ring-1 ring-inset ring-ink/8">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-ink/62">{item.description}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
