import { CornerDownRight, PencilLine, Reply, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { useUiStore } from '@/store/uiStore'
import { formatDate, resolveAssetUrl } from '@/utils/formatters'

const fieldClasses =
  'w-full rounded-[1.2rem] border border-ink/10 bg-cream px-4 py-3 text-sm leading-6 text-ink outline-none'

function AvatarBadge({ comment }) {
  const avatar = resolveAssetUrl(comment.user.avatar_url)

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={comment.user.full_name}
        className="h-11 w-11 rounded-full object-cover"
      />
    )
  }

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-moss text-sm font-semibold text-cream">
      {comment.user.full_name.slice(0, 1)}
    </div>
  )
}

function InlineComposer({
  value,
  onChange,
  onSubmit,
  onCancel,
  busy,
  placeholder,
  submitLabel,
}) {
  return (
    <div className="mt-4 rounded-[1.25rem] border border-ink/10 bg-white/85 p-4">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        placeholder={placeholder}
        className={fieldClasses}
      />
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onSubmit}
          disabled={busy || !value.trim()}
          className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream disabled:cursor-not-allowed disabled:opacity-45"
        >
          {busy ? 'Saving...' : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

export function CommentThread({ comments, postId, currentUser, onRefresh }) {
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyContent, setReplyContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const showToast = useUiStore((state) => state.showToast)
  const confirmAction = useUiStore((state) => state.confirmAction)

  function resetInlineState() {
    setReplyingTo(null)
    setReplyContent('')
    setEditingId(null)
    setEditContent('')
    setBusyAction('')
  }

  async function submitReply(parentId) {
    if (!replyContent.trim()) {
      return
    }

    try {
      setBusyAction(`reply-${parentId}`)
      await api.post(`/posts/${postId}/comments`, {
        content: replyContent.trim(),
        parent_id: parentId,
      })
      resetInlineState()
      await onRefresh()
      showToast({
        title: 'Reply posted.',
        description: 'Your reply is now part of the discussion.',
      })
    } catch (error) {
      showToast({
        title: 'Reply not posted.',
        description: getErrorMessage(error, 'Unable to post your reply.'),
        tone: 'error',
      })
    } finally {
      setBusyAction('')
    }
  }

  async function submitEdit(commentId) {
    if (!editContent.trim()) {
      return
    }

    try {
      setBusyAction(`edit-${commentId}`)
      await api.put(`/comments/${commentId}`, {
        content: editContent.trim(),
      })
      resetInlineState()
      await onRefresh()
      showToast({
        title: 'Comment updated.',
        description: 'Your changes are now visible in the discussion.',
      })
    } catch (error) {
      showToast({
        title: 'Comment not updated.',
        description: getErrorMessage(error, 'Unable to update your comment.'),
        tone: 'error',
      })
    } finally {
      setBusyAction('')
    }
  }

  async function removeComment(commentId) {
    const accepted = await confirmAction({
      title: 'Delete this comment?',
      description:
        'This will remove the comment and any nested replies attached to it.',
      confirmLabel: 'Delete comment',
    })

    if (!accepted) {
      return
    }

    try {
      setBusyAction(`delete-${commentId}`)
      await api.delete(`/comments/${commentId}`)
      resetInlineState()
      await onRefresh()
      showToast({
        title: 'Comment deleted.',
        description: 'The comment has been removed successfully.',
      })
    } catch (error) {
      showToast({
        title: 'Comment not deleted.',
        description: getErrorMessage(error, 'Unable to delete this comment.'),
        tone: 'error',
      })
    } finally {
      setBusyAction('')
    }
  }

  function startReply(commentId) {
    setEditingId(null)
    setEditContent('')
    setReplyingTo(commentId)
    setReplyContent('')
  }

  function startEdit(comment) {
    setReplyingTo(null)
    setReplyContent('')
    setEditingId(comment.id)
    setEditContent(comment.content)
  }

  function renderComment(comment, depth = 0) {
    const isOwner =
      currentUser &&
      (currentUser.id === comment.user.id || currentUser.is_admin)
    const canReply = Boolean(currentUser) && depth < 2
    const showReplyComposer = replyingTo === comment.id
    const showEditComposer = editingId === comment.id
    const hasReplies = Boolean(comment.replies?.length)

    return (
      <div key={comment.id} className={depth ? 'pl-5' : ''}>
        <article className="rounded-[1.5rem] border border-ink/10 bg-white/80 p-5 shadow-editorial">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <AvatarBadge comment={comment} />
              <div>
                <p className="font-semibold text-ink">{comment.user.full_name}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-ink/45">
                  {formatDate(comment.created_at)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 text-xs font-semibold">
              {canReply ? (
                <button
                  type="button"
                  onClick={() => startReply(comment.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-ink/10 px-3 py-2 text-ink/70 transition hover:border-ink/20 hover:text-ink"
                >
                  <Reply size={13} />
                  Reply
                </button>
              ) : null}
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => startEdit(comment)}
                  className="inline-flex items-center gap-1 rounded-full border border-ink/10 px-3 py-2 text-ink/70 transition hover:border-ink/20 hover:text-ink"
                >
                  <PencilLine size={13} />
                  Edit
                </button>
              ) : null}
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => removeComment(comment.id)}
                  disabled={busyAction === `delete-${comment.id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              ) : null}
            </div>
          </div>

          {showEditComposer ? (
            <InlineComposer
              value={editContent}
              onChange={setEditContent}
              onSubmit={() => submitEdit(comment.id)}
              onCancel={resetInlineState}
              busy={busyAction === `edit-${comment.id}`}
              placeholder="Refine your comment"
              submitLabel="Save changes"
            />
          ) : (
            <p className="mt-4 text-sm leading-8 text-ink/78">{comment.content}</p>
          )}

          {showReplyComposer ? (
            <InlineComposer
              value={replyContent}
              onChange={setReplyContent}
              onSubmit={() => submitReply(comment.id)}
              onCancel={resetInlineState}
              busy={busyAction === `reply-${comment.id}`}
              placeholder={`Reply to ${comment.user.full_name}`}
              submitLabel="Post reply"
            />
          ) : null}
        </article>

        {hasReplies ? (
          <div className="mt-4 space-y-4 border-l border-ink/10 pl-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-ink/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">
              <CornerDownRight size={12} />
              {comment.replies.length} {comment.replies.length === 1 ? 'Reply' : 'Replies'}
            </div>
            {comment.replies.map((reply) => renderComment(reply, depth + 1))}
          </div>
        ) : null}
      </div>
    )
  }

  return <div className="space-y-5">{comments.map((comment) => renderComment(comment))}</div>
}
