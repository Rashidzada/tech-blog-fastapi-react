import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { z } from 'zod'

import { getErrorMessage } from '@/api/client'
import { GoogleAuthButton } from '@/components/GoogleAuthButton'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const schema = z
  .object({
    full_name: z.string().min(2),
    username: z.string().min(3),
    email: z.string().email(),
    password: z.string().min(8),
    confirm_password: z.string().min(8),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

const fieldClasses = 'rounded-[1.25rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

export function RegisterPage() {
  const navigate = useNavigate()
  const registerAccount = useAuthStore((state) => state.register)
  const googleAuth = useAuthStore((state) => state.googleAuth)
  const showToast = useUiStore((state) => state.showToast)
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: '',
      username: '',
      email: '',
      password: '',
      confirm_password: '',
    },
  })

  async function onSubmit(values) {
    try {
      setError('')
      const response = await registerAccount(values)
      showToast({
        title: `Welcome to TeachBlog, ${response.user.full_name}.`,
        description: 'Your account is ready. You can now comment, review posts, and manage your profile.',
      })
      navigate('/profile')
    } catch (submitError) {
      const message = getErrorMessage(submitError, 'Unable to create your account.')
      setError(message)
      showToast({
        title: 'Registration failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function handleGoogleSuccess(credential) {
    setError('')
    const response = await googleAuth(credential)
    showToast({
      title: `Welcome to TeachBlog, ${response.user.full_name}.`,
      description: 'Your account is ready and you signed up with Google successfully.',
    })
    navigate(response.user.is_admin ? '/admin' : '/profile')
  }

  function handleGoogleError(message) {
    setError(message)
    showToast({
      title: 'Google sign-up failed.',
      description: message,
      tone: 'error',
    })
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <div className="rounded-[2rem] border border-ink/10 bg-white/85 p-8 shadow-editorial">
        <p className="text-xs uppercase tracking-[0.35em] text-moss/70">Register</p>
        <h1 className="mt-4 font-display text-4xl text-ink">Create your TeachBlog account.</h1>

        <div className="mt-8 grid gap-4">
          <GoogleAuthButton
            mode="signup"
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
          />
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-ink/35">
            <span className="h-px flex-1 bg-ink/10" />
            Or
            <span className="h-px flex-1 bg-ink/10" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 md:grid-cols-2">
          <input {...register('full_name')} placeholder="Full name" className={`${fieldClasses} md:col-span-2`} />
          {errors.full_name ? <p className="text-sm text-red-600 md:col-span-2">{errors.full_name.message}</p> : null}
          <input {...register('username')} placeholder="Username" className={fieldClasses} />
          <input {...register('email')} placeholder="Email address" className={fieldClasses} />
          {errors.username ? <p className="text-sm text-red-600">{errors.username.message}</p> : null}
          {errors.email ? <p className="text-sm text-red-600">{errors.email.message}</p> : null}
          <input type="password" {...register('password')} placeholder="Password" className={fieldClasses} />
          <input type="password" {...register('confirm_password')} placeholder="Confirm password" className={fieldClasses} />
          {errors.password ? <p className="text-sm text-red-600">{errors.password.message}</p> : null}
          {errors.confirm_password ? <p className="text-sm text-red-600">{errors.confirm_password.message}</p> : null}
          {error ? <p className="text-sm text-red-600 md:col-span-2">{error}</p> : null}
          <button type="submit" disabled={isSubmitting} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream disabled:opacity-60 md:col-span-2">
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-sm text-ink/65">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-moss">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
