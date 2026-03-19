import { create } from 'zustand'

let confirmResolver = null
let toastId = 0

export const useUiStore = create((set, get) => ({
  toasts: [],
  confirmDialog: null,
  showToast: ({
    title,
    description = '',
    tone = 'success',
    duration = 4200,
  }) => {
    const id = ++toastId
    const toast = { id, title, description, tone }

    set((state) => ({ toasts: [...state.toasts, toast] }))

    window.setTimeout(() => {
      get().dismissToast(id)
    }, duration)

    return id
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
  confirmAction: ({
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    tone = 'danger',
  }) =>
    new Promise((resolve) => {
      if (confirmResolver) {
        confirmResolver(false)
      }

      confirmResolver = resolve
      set({
        confirmDialog: {
          title,
          description,
          confirmLabel,
          cancelLabel,
          tone,
        },
      })
    }),
  resolveConfirm: (accepted) => {
    if (confirmResolver) {
      confirmResolver(accepted)
      confirmResolver = null
    }

    set({ confirmDialog: null })
  },
}))
