import axios from 'axios'

import { getStoredAuth } from '@/utils/authStorage'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
})

api.interceptors.request.use((config) => {
  const { accessToken } = getStoredAuth()

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

export function getErrorMessage(error, fallback = 'Something went wrong.') {
  return error?.response?.data?.detail || fallback
}
