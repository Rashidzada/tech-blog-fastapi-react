export function formatDate(value) {
  if (!value) {
    return 'Unscheduled'
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}

export function resolveAssetUrl(path) {
  if (!path) {
    return null
  }

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
  const origin = new URL(apiUrl).origin
  return `${origin}${path}`
}

export function readingLabel(minutes) {
  return `${minutes} min read`
}
