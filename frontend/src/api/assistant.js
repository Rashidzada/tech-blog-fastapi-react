import { api } from '@/api/client'
import { getStoredAuth } from '@/utils/authStorage'

function getAssistantHeaders() {
  const { accessToken } = getStoredAuth()
  const headers = {
    'Content-Type': 'application/json',
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  return headers
}

async function parseStreamError(response) {
  try {
    const payload = await response.json()
    return payload?.detail || 'Snail Bot is unavailable right now.'
  } catch {
    return 'Snail Bot is unavailable right now.'
  }
}

export async function getAssistantConfig() {
  const { data } = await api.get('/assistant/config')
  return data
}

export async function streamAssistantChat(messages, handlers = {}) {
  const response = await fetch(`${api.defaults.baseURL}/assistant/stream`, {
    method: 'POST',
    headers: getAssistantHeaders(),
    body: JSON.stringify({ messages }),
  })

  if (!response.ok || !response.body) {
    throw new Error(await parseStreamError(response))
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done })
    const frames = buffer.split('\n\n')
    buffer = frames.pop() || ''

    for (const frame of frames) {
      const dataLine = frame
        .split('\n')
        .find((line) => line.startsWith('data:'))

      if (!dataLine) {
        continue
      }

      const payload = JSON.parse(dataLine.slice(5).trim())

      if (payload.type === 'meta' && handlers.onMeta) {
        handlers.onMeta(payload)
      }

      if (payload.type === 'delta' && handlers.onDelta) {
        handlers.onDelta(payload.content || '')
      }

      if (payload.type === 'done' && handlers.onDone) {
        handlers.onDone(payload.content || '')
      }

      if (payload.type === 'error') {
        throw new Error(payload.message || 'Snail Bot ran into an error.')
      }
    }

    if (done) {
      break
    }
  }
}
