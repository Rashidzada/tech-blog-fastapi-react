import { useEffect, useState } from 'react'

import { api } from '@/api/client'
import { SectionHeading } from '@/components/SectionHeading'

export function AboutPage() {
  const [about, setAbout] = useState(null)

  useEffect(() => {
    api.get('/about').then(({ data }) => setAbout(data)).catch(() => undefined)
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <SectionHeading
        eyebrow="About"
        title={about?.title || 'TeachBlog'}
        description="This page is editable from the admin console, so public brand copy lives in the backend instead of hard-coded frontend content."
      />

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-[2rem] border border-ink/10 bg-ink p-8 text-cream shadow-editorial md:col-span-2">
          <p className="text-sm leading-8 text-cream/80">{about?.content}</p>
        </div>
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-editorial">
            <p className="text-xs uppercase tracking-[0.3em] text-moss/65">Mission</p>
            <p className="mt-4 text-sm leading-7 text-ink/75">{about?.mission}</p>
          </div>
          <div className="rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-editorial">
            <p className="text-xs uppercase tracking-[0.3em] text-moss/65">Vision</p>
            <p className="mt-4 text-sm leading-7 text-ink/75">{about?.vision}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-[2rem] border border-ink/10 bg-white/80 p-8 shadow-editorial">
        <p className="text-xs uppercase tracking-[0.3em] text-moss/65">Team</p>
        <p className="mt-4 text-sm leading-8 text-ink/75">{about?.team_info}</p>
      </div>
    </div>
  )
}
