import { FilePenLine, Save } from 'lucide-react'
import { useEffect, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi'
import { useUiStore } from '@/store/uiStore'

const fieldClasses = 'w-full rounded-[1rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

export function AdminAboutPage() {
  const [form, setForm] = useState({
    title: '',
    content: '',
    mission: '',
    vision: '',
    team_info: '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const showToast = useUiStore((state) => state.showToast)

  useEffect(() => {
    api
      .get('/about')
      .then(({ data }) =>
        setForm({
          title: data.title || '',
          content: data.content || '',
          mission: data.mission || '',
          vision: data.vision || '',
          team_info: data.team_info || '',
        }),
      )
      .catch(() => undefined)
  }, [])

  async function submit(event) {
    event.preventDefault()
    try {
      setMessage('')
      setError('')
      await api.put('/admin/about', form)
      setMessage('About page updated.')
      showToast({
        title: 'About page updated.',
        description: 'Your public site content has been saved successfully.',
      })
    } catch (submitError) {
      const nextError = getErrorMessage(submitError)
      setError(nextError)
      showToast({
        title: 'About page not updated.',
        description: nextError,
        tone: 'error',
      })
    }
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Site content"
        title="About page"
        description="Edit the public brand story in a cleaner writing workspace with grouped sections that stay readable on both mobile and desktop."
        actions={
          message ? <AdminBadge tone="success">Saved</AdminBadge> : <AdminBadge tone="muted">Draft</AdminBadge>
        }
      />

      <AdminPanel
        title="About content editor"
        description="Shape how visitors understand the platform, the mission, and the team behind the publication."
      >
        <form onSubmit={submit} className="grid gap-4">
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Title"
            className={fieldClasses}
          />
          <textarea
            value={form.content}
            onChange={(event) => setForm({ ...form, content: event.target.value })}
            rows="7"
            placeholder="Main introduction content"
            className={fieldClasses}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <textarea
              value={form.mission}
              onChange={(event) => setForm({ ...form, mission: event.target.value })}
              rows="5"
              placeholder="Mission"
              className={fieldClasses}
            />
            <textarea
              value={form.vision}
              onChange={(event) => setForm({ ...form, vision: event.target.value })}
              rows="5"
              placeholder="Vision"
              className={fieldClasses}
            />
          </div>
          <textarea
            value={form.team_info}
            onChange={(event) => setForm({ ...form, team_info: event.target.value })}
            rows="5"
            placeholder="Team information"
            className={fieldClasses}
          />

          <div className="rounded-[1.4rem] border border-ink/10 bg-cream/45 p-4 text-sm leading-7 text-ink/62">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <FilePenLine size={16} />
              Content note
            </div>
            <p className="mt-2">
              Keep this page concise and credible. Visitors usually scan the introduction first, then mission, vision, and team details.
            </p>
          </div>

          {message ? <p className="text-sm text-moss">{message}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition hover:bg-moss"
            >
              <Save size={16} />
              Save About page
            </button>
          </div>
        </form>
      </AdminPanel>
    </div>
  )
}
