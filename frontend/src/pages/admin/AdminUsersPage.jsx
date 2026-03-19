import { RotateCcw, Search, ShieldCheck, UserPlus2 } from 'lucide-react'
import { useEffect, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi'
import { EmptyState } from '@/components/EmptyState'
import { useUiStore } from '@/store/uiStore'
import { formatDate, resolveAssetUrl } from '@/utils/formatters'

const fieldClasses = 'w-full rounded-[1rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

const emptyForm = {
  full_name: '',
  username: '',
  email: '',
  password: '',
  is_admin: false,
  is_active: true,
  bio: '',
  avatar_url: '',
}

function UserAvatar({ user }) {
  const avatarUrl = resolveAssetUrl(user.avatar_url)

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={user.full_name}
        className="h-12 w-12 rounded-full object-cover ring-1 ring-inset ring-ink/10"
      />
    )
  }

  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-sm font-semibold text-cream">
      {user.full_name.slice(0, 1)}
    </div>
  )
}

export function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const showToast = useUiStore((state) => state.showToast)
  const confirmAction = useUiStore((state) => state.confirmAction)

  async function loadUsers(searchText = search) {
    setIsLoading(true)
    try {
      const { data } = await api.get('/admin/users', {
        params: searchText.trim() ? { search: searchText.trim() } : undefined,
      })
      setUsers(data)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadUsers(search).catch(() => undefined)
    }, 180)

    return () => window.clearTimeout(timer)
  }, [search])

  async function submitUser(event) {
    event.preventDefault()
    try {
      setError('')
      if (editingId) {
        await api.put(`/admin/users/${editingId}`, form)
      } else {
        await api.post('/admin/users', form)
      }
      setForm(emptyForm)
      setEditingId(null)
      await loadUsers(search)
      showToast({
        title: editingId ? 'User updated.' : 'User created.',
        description: editingId
          ? 'The account details were saved successfully.'
          : 'A new user account has been added successfully.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'User action failed.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function deleteUser(userId) {
    const accepted = await confirmAction({
      title: 'Delete this user?',
      description:
        'This will permanently remove the account and related content that depends on it. This action cannot be undone.',
      confirmLabel: 'Delete user',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/admin/users/${userId}`)
      await loadUsers(search)
      showToast({
        title: 'User deleted.',
        description: 'The account has been removed successfully.',
      })
    } catch (deleteError) {
      showToast({
        title: 'User not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  function resetForm() {
    setEditingId(null)
    setError('')
    setForm(emptyForm)
  }

  function startEdit(user) {
    setEditingId(user.id)
    setError('')
    setForm({
      full_name: user.full_name,
      username: user.username,
      email: user.email,
      password: '',
      is_admin: user.is_admin,
      is_active: user.is_active,
      bio: user.bio || '',
      avatar_url: user.avatar_url || '',
    })
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="User management"
        title="Users"
        description="Create accounts, adjust privileges, and keep the reader base clean and active with a layout that works smoothly on every screen size."
        actions={<AdminBadge tone="muted">{users.length} visible users</AdminBadge>}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <AdminPanel
          title={editingId ? 'Edit account' : 'Create account'}
          description="Set identity details, profile content, and access level from one compact form."
          meta={
            editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            ) : null
          }
        >
          <form onSubmit={submitUser} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                value={form.full_name}
                onChange={(event) => setForm({ ...form, full_name: event.target.value })}
                placeholder="Full name"
                className={fieldClasses}
              />
              <input
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                placeholder="Username"
                className={fieldClasses}
              />
            </div>
            <input
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="Email address"
              className={fieldClasses}
            />
            {!editingId ? (
              <input
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="Password"
                type="password"
                className={fieldClasses}
              />
            ) : null}
            <textarea
              value={form.bio}
              onChange={(event) => setForm({ ...form, bio: event.target.value })}
              placeholder="Short bio"
              rows="4"
              className={fieldClasses}
            />
            <input
              value={form.avatar_url}
              onChange={(event) => setForm({ ...form, avatar_url: event.target.value })}
              placeholder="Avatar image URL"
              className={fieldClasses}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-[1.2rem] border border-ink/10 bg-cream/60 px-4 py-4 text-sm text-ink/78">
                <input
                  type="checkbox"
                  checked={form.is_admin}
                  onChange={(event) => setForm({ ...form, is_admin: event.target.checked })}
                />
                <span>
                  <span className="block font-semibold text-ink">Admin role</span>
                  <span className="block text-xs text-ink/55">Can manage the platform.</span>
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-[1.2rem] border border-ink/10 bg-cream/60 px-4 py-4 text-sm text-ink/78">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                />
                <span>
                  <span className="block font-semibold text-ink">Active account</span>
                  <span className="block text-xs text-ink/55">Can log in and interact.</span>
                </span>
              </label>
            </div>

            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition hover:bg-moss"
              >
                <UserPlus2 size={16} />
                {editingId ? 'Update user' : 'Create user'}
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
                >
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>
        </AdminPanel>

        <AdminPanel
          title="User directory"
          description="Search accounts by name, username, or email and manage them without losing context."
          meta={
            <>
              <AdminBadge>{isLoading ? 'Loading' : 'Ready'}</AdminBadge>
              <AdminBadge tone="muted">{users.length} results</AdminBadge>
            </>
          }
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users"
                className="w-full rounded-[1rem] border border-ink/10 bg-cream pl-11 pr-4 py-3 text-sm text-ink outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/20 hover:bg-cream"
            >
              Clear
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {users.length ? (
              users.map((user) => (
                <div key={user.id} className="rounded-[1.5rem] border border-ink/10 bg-cream/55 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-semibold text-ink">{user.full_name}</p>
                            <AdminBadge tone={user.is_admin ? 'warning' : 'default'}>
                              {user.is_admin ? 'Admin' : 'User'}
                            </AdminBadge>
                            <AdminBadge tone={user.is_active ? 'success' : 'danger'}>
                              {user.is_active ? 'Active' : 'Inactive'}
                            </AdminBadge>
                          </div>
                          <p className="mt-1 break-all text-sm text-ink/58">
                            @{user.username} / {user.email}
                          </p>
                          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-ink/42">
                            Joined {formatDate(user.created_at)}
                          </p>
                        </div>
                      </div>
                      {user.bio ? (
                        <p className="mt-4 text-sm leading-7 text-ink/72">{user.bio}</p>
                      ) : (
                        <p className="mt-4 text-sm leading-7 text-ink/48">No bio added for this account yet.</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => startEdit(user)}
                        className="rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(user.id)}
                        className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No matching users" description="Try a different search term or create a new account from the form panel." />
            )}
          </div>

          <div className="mt-6 rounded-[1.4rem] border border-ink/10 bg-cream/45 p-4 text-sm leading-7 text-ink/62">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck size={16} />
              Admin note
            </div>
            <p className="mt-2">
              Leave the logged-in admin account active, and avoid deleting accounts that still own important content unless you are ready to remove the related records too.
            </p>
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
