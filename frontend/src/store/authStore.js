import { create } from 'zustand'

import { api } from '@/api/client'
import { clearStoredAuth, getStoredAuth, persistAuth } from '@/utils/authStorage'

const emptyState = {
  user: null,
  accessToken: null,
  refreshToken: null,
}

export const useAuthStore = create((set, get) => ({
  ...emptyState,
  initialized: false,
  setSession: (authResponse) => {
    const session = {
      user: authResponse.user,
      accessToken: authResponse.access_token,
      refreshToken: authResponse.refresh_token,
    }

    persistAuth(session)
    set({ ...session })
  },
  initialize: async () => {
    if (get().initialized) {
      return
    }

    const stored = getStoredAuth()
    if (!stored.accessToken || !stored.refreshToken) {
      set({ initialized: true })
      return
    }

    set({ ...stored })

    try {
      const { data } = await api.get('/auth/me')
      persistAuth({ ...stored, user: data })
      set({ user: data, initialized: true })
      return
    } catch {
      try {
        const { data } = await api.post('/auth/refresh', {
          refresh_token: stored.refreshToken,
        })
        const session = {
          user: data.user,
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
        }
        persistAuth(session)
        set({ ...session, initialized: true })
        return
      } catch {
        clearStoredAuth()
        set({ ...emptyState, initialized: true })
      }
    }
  },
  login: async (values) => {
    const { data } = await api.post('/auth/login', values)
    get().setSession(data)
    return data
  },
  googleAuth: async (credential) => {
    const { data } = await api.post('/auth/google', { credential })
    get().setSession(data)
    return data
  },
  register: async (values) => {
    const { data } = await api.post('/auth/register', values)
    get().setSession(data)
    return data
  },
  logout: async () => {
    const { refreshToken } = get()

    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refresh_token: refreshToken })
      }
    } catch {
      // Ignore logout API failures and clear client state regardless.
    }

    clearStoredAuth()
    set({ ...emptyState })
  },
  updateUser: (user) => {
    const state = get()
    const next = {
      user,
      accessToken: state.accessToken,
      refreshToken: state.refreshToken,
    }
    persistAuth(next)
    set({ user })
  },
}))
