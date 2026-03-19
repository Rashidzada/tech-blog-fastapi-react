import { MessageSquareMore, ShieldAlert, Star } from 'lucide-react'
import { useEffect, useState } from 'react'

import { api, getErrorMessage } from '@/api/client'
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi'
import { EmptyState } from '@/components/EmptyState'
import { RatingStars } from '@/components/RatingStars'
import { useUiStore } from '@/store/uiStore'
import { formatDate } from '@/utils/formatters'

export function AdminModerationPage() {
  const [comments, setComments] = useState([])
  const [reviews, setReviews] = useState([])
  const showToast = useUiStore((state) => state.showToast)
  const confirmAction = useUiStore((state) => state.confirmAction)

  async function loadData() {
    const [commentResponse, reviewResponse] = await Promise.all([
      api.get('/admin/comments'),
      api.get('/admin/reviews'),
    ])
    setComments(commentResponse.data)
    setReviews(reviewResponse.data)
  }

  useEffect(() => {
    loadData().catch(() => undefined)
  }, [])

  async function deleteComment(commentId) {
    const accepted = await confirmAction({
      title: 'Delete this comment?',
      description:
        'This will remove the comment from the discussion thread. Please confirm before continuing.',
      confirmLabel: 'Delete comment',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/admin/comments/${commentId}`)
      await loadData()
      showToast({
        title: 'Comment deleted.',
        description: 'The comment has been removed from moderation.',
      })
    } catch (deleteError) {
      showToast({
        title: 'Comment not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  async function deleteReview(reviewId) {
    const accepted = await confirmAction({
      title: 'Delete this review?',
      description:
        'This rating and review text will be removed from the post. Please confirm before deleting it.',
      confirmLabel: 'Delete review',
    })
    if (!accepted) {
      return
    }

    try {
      await api.delete(`/admin/reviews/${reviewId}`)
      await loadData()
      showToast({
        title: 'Review deleted.',
        description: 'The review has been removed successfully.',
      })
    } catch (deleteError) {
      showToast({
        title: 'Review not deleted.',
        description: getErrorMessage(deleteError),
        tone: 'error',
      })
    }
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Moderation"
        title="Comments and reviews"
        description="Review reader feedback in cleaner side-by-side panels that stay usable on small screens and give faster access to moderation actions."
        actions={
          <>
            <AdminBadge>{comments.length} comments</AdminBadge>
            <AdminBadge tone="muted">{reviews.length} reviews</AdminBadge>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminPanel
          title="Comments"
          description="Watch the discussion layer and remove comments that do not belong."
          meta={<AdminBadge>{comments.length} items</AdminBadge>}
        >
          <div className="space-y-4">
            {comments.length ? (
              comments.map((comment) => (
                <div key={comment.id} className="rounded-[1.5rem] border border-ink/10 bg-cream/55 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{comment.user.full_name}</p>
                        <AdminBadge tone="muted">{formatDate(comment.created_at)}</AdminBadge>
                        {comment.replies?.length ? (
                          <AdminBadge>{comment.replies.length} replies</AdminBadge>
                        ) : null}
                      </div>
                      <p className="mt-3 text-sm leading-7 text-ink/72">{comment.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteComment(comment.id)}
                      className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No comments to moderate" description="Reader comments will appear here as soon as new discussion starts on posts." />
            )}
          </div>
        </AdminPanel>

        <AdminPanel
          title="Reviews"
          description="Keep the rating layer trustworthy by removing spam or low-quality reviews when needed."
          meta={<AdminBadge tone="warning">{reviews.length} ratings</AdminBadge>}
        >
          <div className="space-y-4">
            {reviews.length ? (
              reviews.map((review) => (
                <div key={review.id} className="rounded-[1.5rem] border border-ink/10 bg-cream/55 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{review.user.full_name}</p>
                        <AdminBadge tone="muted">{formatDate(review.created_at)}</AdminBadge>
                      </div>
                      <div className="mt-3">
                        <RatingStars value={review.rating} />
                      </div>
                      <p className="mt-3 text-sm leading-7 text-ink/72">
                        {review.review_text || 'No written review provided.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteReview(review.id)}
                      className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No reviews to moderate" description="Reader ratings will appear here when reviews start coming in." />
            )}
          </div>

          <div className="mt-6 rounded-[1.4rem] border border-ink/10 bg-cream/45 p-4 text-sm leading-7 text-ink/62">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <ShieldAlert size={16} />
              Moderation reminder
            </div>
            <p className="mt-2">
              Remove only content that is abusive, spammy, or clearly off-topic so the public discussion still feels open and trustworthy.
            </p>
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
