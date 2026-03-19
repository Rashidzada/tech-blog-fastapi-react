import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { z } from 'zod'

import { api, getErrorMessage } from '@/api/client'
import { SectionHeading } from '@/components/SectionHeading'
import { useUiStore } from '@/store/uiStore'

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(3),
  message: z.string().min(10),
})

const fieldClasses = 'rounded-[1.25rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none ring-0'

export function ContactPage() {
  const [error, setError] = useState('')
  const showToast = useUiStore((state) => state.showToast)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  })

  async function onSubmit(values) {
    try {
      setError('')
      await api.post('/contact', values)
      reset()
      showToast({
        title: 'Message sent successfully.',
        description: 'Thanks for reaching out. The TeachBlog team will review your message soon.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Message not sent.',
        description: message,
        tone: 'error',
      })
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <SectionHeading
        eyebrow="Contact"
        title="Reach the TeachBlog team"
        description="Messages are stored in PostgreSQL and surfaced in the admin panel so nothing gets buried in static email-only flows."
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-ink/10 bg-ink p-8 text-cream shadow-editorial">
          <p className="font-display text-3xl">Editorial, partnerships, product feedback.</p>
          <p className="mt-4 text-sm leading-8 text-cream/78">
            Use the form for content partnerships, platform questions, bugs, or feature requests. The admin inbox supports read/unread states and deletion.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 rounded-[2rem] border border-ink/10 bg-white/80 p-8 shadow-editorial">
          <input {...register('name')} placeholder="Your name" className={fieldClasses} />
          {errors.name ? <p className="text-sm text-red-600">{errors.name.message}</p> : null}
          <input {...register('email')} placeholder="Email address" className={fieldClasses} />
          {errors.email ? <p className="text-sm text-red-600">{errors.email.message}</p> : null}
          <input {...register('subject')} placeholder="Subject" className={fieldClasses} />
          {errors.subject ? <p className="text-sm text-red-600">{errors.subject.message}</p> : null}
          <textarea {...register('message')} rows="6" placeholder="How can we help?" className={fieldClasses} />
          {errors.message ? <p className="text-sm text-red-600">{errors.message.message}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button type="submit" disabled={isSubmitting} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream disabled:opacity-60">
            {isSubmitting ? 'Sending...' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  )
}
