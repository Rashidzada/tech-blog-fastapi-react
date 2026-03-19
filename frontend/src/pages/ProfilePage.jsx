import { zodResolver } from '@hookform/resolvers/zod'
import { Upload } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { z } from 'zod'

import { api, getErrorMessage } from '@/api/client'
import { resolveAssetUrl } from '@/utils/formatters'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const profileSchema = z.object({
  full_name: z.string().min(2),
  username: z.string().min(3),
  bio: z.string().max(1200).optional(),
  avatar_url: z.string().optional(),
})

const passwordSchema = z
  .object({
    current_password: z.string().min(8),
    new_password: z.string().min(8),
    confirm_new_password: z.string().min(8),
  })
  .refine((data) => data.new_password === data.confirm_new_password, {
    message: 'Passwords do not match',
    path: ['confirm_new_password'],
  })

const fieldClasses = 'rounded-[1.25rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

export function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [error, setError] = useState('')
  const showToast = useUiStore((state) => state.showToast)

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name || '',
      username: user?.username || '',
      bio: user?.bio || '',
      avatar_url: user?.avatar_url || '',
    },
  })

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_new_password: '',
    },
  })

  useEffect(() => {
    profileForm.reset({
      full_name: user?.full_name || '',
      username: user?.username || '',
      bio: user?.bio || '',
      avatar_url: user?.avatar_url || '',
    })
  }, [profileForm, user])

  async function onProfileSubmit(values) {
    try {
      setError('')
      const { data } = await api.put('/users/me', values)
      updateUser(data)
      showToast({
        title: 'Profile updated.',
        description: 'Your profile details have been saved successfully.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Profile update failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function onPasswordSubmit(values) {
    try {
      setError('')
      await api.put('/users/me/password', values)
      passwordForm.reset()
      showToast({
        title: 'Password updated.',
        description: 'Your new password is now active.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Password update failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function uploadAvatar(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const payload = new FormData()
    payload.append('file', file)
    payload.append('kind', 'avatars')

    try {
      const { data } = await api.post('/uploads/image', payload)
      profileForm.setValue('avatar_url', data.url)
      showToast({
        title: 'Avatar uploaded.',
        description: 'Your new avatar is ready to save with the profile form.',
      })
    } catch (uploadError) {
      const message = getErrorMessage(uploadError)
      setError(message)
      showToast({
        title: 'Avatar upload failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[2rem] border border-ink/10 bg-ink p-8 text-cream shadow-editorial">
          <p className="text-xs uppercase tracking-[0.35em] text-cream/60">Profile</p>
          <h1 className="mt-4 font-display text-4xl">{user?.full_name}</h1>
          <p className="mt-3 text-sm text-cream/75">@{user?.username}</p>
          <div className="mt-8">
            {resolveAssetUrl(profileForm.watch('avatar_url')) ? (
              <img
                src={resolveAssetUrl(profileForm.watch('avatar_url'))}
                alt={user?.full_name}
                className="h-28 w-28 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/10 text-3xl font-semibold">
                {user?.full_name?.slice(0, 1)}
              </div>
            )}
          </div>
          <p className="mt-8 text-sm leading-8 text-cream/78">
            Joined as a registered user with access to comments, reviews, and personal profile settings.
          </p>
        </div>

        <div className="space-y-8">
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="grid gap-4 rounded-[2rem] border border-ink/10 bg-white/80 p-8 shadow-editorial">
            <h2 className="font-display text-3xl text-ink">Update profile</h2>
            <input {...profileForm.register('full_name')} className={fieldClasses} placeholder="Full name" />
            <input {...profileForm.register('username')} className={fieldClasses} placeholder="Username" />
            <textarea {...profileForm.register('bio')} rows="5" className={fieldClasses} placeholder="Short bio" />
            <input {...profileForm.register('avatar_url')} className={fieldClasses} placeholder="Avatar URL" />
            <label className="inline-flex cursor-pointer items-center gap-3 rounded-full border border-ink/10 px-4 py-3 text-sm font-semibold text-ink">
              <Upload size={16} />
              Upload avatar
              <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button type="submit" className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream">
              Save profile
            </button>
          </form>

          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="grid gap-4 rounded-[2rem] border border-ink/10 bg-white/80 p-8 shadow-editorial">
            <h2 className="font-display text-3xl text-ink">Change password</h2>
            <input type="password" {...passwordForm.register('current_password')} className={fieldClasses} placeholder="Current password" />
            <input type="password" {...passwordForm.register('new_password')} className={fieldClasses} placeholder="New password" />
            <input type="password" {...passwordForm.register('confirm_new_password')} className={fieldClasses} placeholder="Confirm new password" />
            <button type="submit" className="rounded-full border border-ink/10 px-6 py-3 text-sm font-semibold text-ink">
              Update password
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
