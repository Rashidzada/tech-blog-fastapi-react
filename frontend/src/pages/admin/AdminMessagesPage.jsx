import { Inbox, MailCheck, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi'
import { EmptyState } from '@/components/EmptyState'
import { useUiStore } from '@/store/uiStore'
import { formatDate } from '@/utils/formatters'

export function AdminMessagesPage() {
  const [messages, setMessages] = useState([])
  const showToast = useUiStore((state) => state.showToast)
  const confirmAction = useUiStore((state) => state.confirmAction)

  const unreadCount = useMemo(() => messages.filter((message) => !message.is_read).length, [messages])

  async function loadMessages() {
    const { data } = await api.get('/admin/contact-messages')
    setMessages(data)
  }

  useEffect(() => {
    loadMessages().catch(() => undefined)
  }, [])

  async function markRead(messageId) {
    try {
      await api.patch(`/admin/contact-messages/${messageId}/read`)
      await loadMessages()
      showToast({
        title: 'Message marked as read.',
        description: 'The inbox status has been updated successfully.',
      })
    } catch (markReadError) {
      showToast({
        title: 'Message not updated.',
        description: getErrorMessage(markReadError),
        tone: 'error',
      })
    }
  }

  async function deleteMessage(messageId) {
    const accepted = await confirmAction({
      title: 'Delete this message?',
      description:
        'This contact message will be removed from the admin inbox. Please confirm before deleting it.',
      confirmLabel: 'Delete message',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/admin/contact-messages/${messageId}`)
      await loadMessages()
      showToast({
        title: 'Message deleted.',
        description: 'The contact message has been removed successfully.',
      })
    } catch (deleteError) {
      showToast({
        title: 'Message not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Inbox"
        title="Contact messages"
        description="Review incoming messages in a clearer admin inbox with stronger spacing, better status visibility, and easier actions on small and large screens."
        actions={
          <>
            <AdminBadge tone={unreadCount ? 'warning' : 'success'}>
              {unreadCount} unread
            </AdminBadge>
            <AdminBadge tone="muted">{messages.length} total</AdminBadge>
          </>
        }
      />

      <AdminPanel
        title="Inbox stream"
        description="Unread messages stay easy to spot while still keeping each sender and subject readable on narrow layouts."
        meta={<AdminBadge>{messages.length} messages</AdminBadge>}
      >
        <div className="space-y-4">
          {messages.length ? (
            messages.map((message) => (
              <div key={message.id} className="rounded-[1.5rem] border border-ink/10 bg-cream/55 p-4 sm:p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{message.subject}</p>
                      <AdminBadge tone={message.is_read ? 'muted' : 'warning'}>
                        {message.is_read ? 'Read' : 'Unread'}
                      </AdminBadge>
                      <AdminBadge tone="muted">{formatDate(message.created_at)}</AdminBadge>
                    </div>
                    <p className="mt-2 break-all text-sm text-ink/60">
                      {message.name} / {message.email}
                    </p>
                    <p className="mt-4 text-sm leading-7 text-ink/75">{message.message}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 xl:justify-end">
                    {!message.is_read ? (
                      <button
                        type="button"
                        onClick={() => markRead(message.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink/20 hover:bg-white"
                      >
                        <MailCheck size={13} />
                        Mark read
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => deleteMessage(message.id)}
                      className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="Inbox is clear" description="New contact form submissions will appear here once readers reach out from the site." />
          )}
        </div>

        <div className="mt-6 rounded-[1.4rem] border border-ink/10 bg-cream/45 p-4 text-sm leading-7 text-ink/62">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Inbox size={16} />
            Inbox tip
          </div>
          <p className="mt-2">
            Mark handled items as read first, then clear only the messages you no longer need. That keeps the inbox easier to scan for the next admin session.
          </p>
        </div>
      </AdminPanel>
    </div>
  )
}
