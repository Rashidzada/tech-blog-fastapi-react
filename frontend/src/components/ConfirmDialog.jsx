import clsx from 'clsx'

import { useUiStore } from '@/store/uiStore'

export function ConfirmDialog() {
  const dialog = useUiStore((state) => state.confirmDialog)
  const resolveConfirm = useUiStore((state) => state.resolveConfirm)

  if (!dialog) {
    return null
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/45 px-6 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[2rem] border border-ink/10 bg-white p-8 shadow-editorial">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-moss/70">
          Please confirm
        </p>
        <h2 className="mt-4 font-display text-3xl text-ink">{dialog.title}</h2>
        <p className="mt-4 text-sm leading-7 text-ink/72">{dialog.description}</p>

        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => resolveConfirm(false)}
            className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink"
          >
            {dialog.cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => resolveConfirm(true)}
            className={clsx(
              'rounded-full px-5 py-3 text-sm font-semibold text-white',
              dialog.tone === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-ink hover:bg-moss',
            )}
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
