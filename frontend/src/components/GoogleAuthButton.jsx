import { useEffect, useRef, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'

let googleScriptPromise

function loadGoogleScript() {
  if (window.google?.accounts?.id) {
    return Promise.resolve()
  }

  if (googleScriptPromise) {
    return googleScriptPromise
  }

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-gsi="true"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Unable to load Google.')), {
        once: true,
      })
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleGsi = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Unable to load Google.'))
    document.head.appendChild(script)
  })

  return googleScriptPromise
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3 .8 3.7 1.5l2.5-2.4C16.6 3.5 14.5 2.6 12 2.6 6.9 2.6 2.8 6.8 2.8 12s4.1 9.4 9.2 9.4c5.3 0 8.8-3.7 8.8-8.9 0-.6-.1-1-.2-1.4H12Z"
      />
      <path
        fill="#34A853"
        d="M2.8 7.1l3.2 2.3C6.8 7.8 9.1 6 12 6c1.8 0 3 .8 3.7 1.5l2.5-2.4C16.6 3.5 14.5 2.6 12 2.6c-3.5 0-6.6 2-8.2 4.5Z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.4c2.4 0 4.5-.8 6-2.2l-2.8-2.3c-.8.6-1.8 1.1-3.2 1.1-3.8 0-5.1-2.6-5.3-3.8l-3.2 2.5c1.5 2.9 4.6 4.7 8.5 4.7Z"
      />
      <path
        fill="#4285F4"
        d="M20.8 12.5c0-.6-.1-1-.2-1.4H12v3.9h5.4c-.3 1.1-1 2-2 2.8l2.8 2.3c1.7-1.6 2.6-4 2.6-7.6Z"
      />
    </svg>
  )
}

export function GoogleAuthButton({ mode = 'signin', onSuccess, onError }) {
  const containerRef = useRef(null)
  const successRef = useRef(onSuccess)
  const errorRef = useRef(onError)
  const [state, setState] = useState({ loading: true, enabled: false, clientId: null, error: '' })

  useEffect(() => {
    successRef.current = onSuccess
    errorRef.current = onError
  }, [onError, onSuccess])

  useEffect(() => {
    let cancelled = false

    async function setupGoogleButton() {
      try {
        const { data } = await api.get('/auth/google/config')
        if (cancelled) {
          return
        }

        if (!data.enabled || !data.client_id) {
          setState({
            loading: false,
            enabled: false,
            clientId: null,
            error: 'Google sign-in needs a Google client ID in the backend config.',
          })
          return
        }

        setState({ loading: false, enabled: true, clientId: data.client_id, error: '' })
        await loadGoogleScript()

        if (cancelled || !containerRef.current || !window.google?.accounts?.id) {
          return
        }

        containerRef.current.innerHTML = ''
        window.google.accounts.id.initialize({
          client_id: data.client_id,
          callback: async (response) => {
            if (!response?.credential) {
              errorRef.current?.('Google did not return a valid credential.')
              return
            }

            try {
              await successRef.current?.(response.credential)
            } catch (error) {
              errorRef.current?.(getErrorMessage(error, 'Unable to continue with Google.'))
            }
          },
          ux_mode: 'popup',
          auto_select: false,
          cancel_on_tap_outside: true,
          context: mode === 'signup' ? 'signup' : 'signin',
        })
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'signin_with',
          shape: 'pill',
          logo_alignment: 'left',
          width: Math.min(containerRef.current.offsetWidth || 360, 360),
        })
      } catch (error) {
        if (cancelled) {
          return
        }

        setState({
          loading: false,
          enabled: false,
          clientId: null,
          error: getErrorMessage(error, 'Unable to load Google sign-in.'),
        })
      }
    }

    setupGoogleButton()

    return () => {
      cancelled = true
    }
  }, [mode])

  if (state.loading) {
    return <div className="h-11 animate-pulse rounded-full bg-ink/5" />
  }

  if (!state.enabled) {
    return (
      <div className="grid gap-2">
        <button
          type="button"
          disabled
          className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-ink/12 bg-white px-5 py-3 text-sm font-semibold text-ink/55"
        >
          <GoogleIcon />
          Continue with Google
        </button>
        <p className="text-center text-xs text-ink/55">{state.error}</p>
      </div>
    )
  }

  return <div ref={containerRef} className="google-auth-button w-full overflow-hidden rounded-full" />
}
