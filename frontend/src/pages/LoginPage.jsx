import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { z } from 'zod'

import { getErrorMessage } from '@/api/client'
import { GoogleAuthButton } from '@/components/GoogleAuthButton'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const schema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(8),
})

const fieldClasses = 'rounded-[1.25rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((state) => state.login)
  const googleAuth = useAuthStore((state) => state.googleAuth)
  const showToast = useUiStore((state) => state.showToast)
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { identifier: '', password: '' },
  })

  async function onSubmit(values) {
    try {
      setError('')
      const response = await login(values)
      showToast({
        title: `Welcome back, ${response.user.full_name}.`,
        description: response.user.is_admin
          ? 'Your admin dashboard is ready.'
          : 'Your profile and latest activity are ready.',
      })
      const target = location.state?.from || (response.user.is_admin ? '/admin' : '/profile')
      navigate(target)
    } catch (submitError) {
      const message = getErrorMessage(submitError, 'Unable to sign in.')
      setError(message)
      showToast({
        title: 'Login failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function handleGoogleSuccess(credential) {
    setError('')
    const response = await googleAuth(credential)
    showToast({
      title: `Welcome back, ${response.user.full_name}.`,
      description: response.user.is_admin
        ? 'Your admin dashboard is ready.'
        : 'You have signed in with Google successfully.',
    })
    const target = location.state?.from || (response.user.is_admin ? '/admin' : '/profile')
    navigate(target)
  }

  function handleGoogleError(message) {
    setError(message)
    showToast({
      title: 'Google sign-in failed.',
      description: message,
      tone: 'error',
    })
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-[2rem] border border-ink/10 bg-white/85 p-8 shadow-editorial">
        <p className="text-xs uppercase tracking-[0.35em] text-moss/70">Login</p>
        <h1 className="mt-4 font-display text-4xl text-ink">Welcome back.</h1>
        <p className="mt-3 text-sm text-ink/70">Sign in with your username or email and continue where you left off.</p>

        <div className="mt-8 grid gap-4">
          <GoogleAuthButton
            mode="signin"
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
          />
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-ink/35">
            <span className="h-px flex-1 bg-ink/10" />
            Or
            <span className="h-px flex-1 bg-ink/10" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4">
          <input {...register('identifier')} placeholder="Username or email" className={fieldClasses} />
          {errors.identifier ? <p className="text-sm text-red-600">{errors.identifier.message}</p> : null}
          <input type="password" {...register('password')} placeholder="Password" className={fieldClasses} />
          {errors.password ? <p className="text-sm text-red-600">{errors.password.message}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button type="submit" disabled={isSubmitting} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream disabled:opacity-60">
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-sm text-ink/65">
          No account yet?{' '}
          <Link to="/register" className="font-semibold text-moss">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
