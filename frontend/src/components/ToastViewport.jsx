import clsx from 'clsx'
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react'

import { useUiStore } from '@/store/uiStore'

const toneConfig = {
  success: {
    icon: CheckCircle2,
    wrapper: 'border-moss/15 bg-white text-ink',
    iconClass: 'text-moss',
  },
  error: {
    icon: XCircle,
    wrapper: 'border-red-200 bg-white text-ink',
    iconClass: 'text-red-600',
  },
  warning: {
    icon: TriangleAlert,
    wrapper: 'border-amber-200 bg-white text-ink',
    iconClass: 'text-amber-600',
  },
  info: {
    icon: Info,
    wrapper: 'border-ink/10 bg-white text-ink',
    iconClass: 'text-ink/70',
  },
}

export function ToastViewport() {
  const toasts = useUiStore((state) => state.toasts)
  const dismissToast = useUiStore((state) => state.dismissToast)

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => {
        const config = toneConfig[toast.tone] || toneConfig.info
        const Icon = config.icon

        return (
          <div
            key={toast.id}
            className={clsx(
              'pointer-events-auto rounded-[1.5rem] border p-4 shadow-editorial backdrop-blur-sm',
              config.wrapper,
            )}
          >
            <div className="flex items-start gap-3">
              <div className={clsx('mt-0.5', config.iconClass)}>
                <Icon size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-1 text-sm leading-6 text-ink/70">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-full p-1 text-ink/45 transition hover:bg-ink/5 hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
