import { zodResolver } from '@hookform/resolvers/zod'
import { MessageSquare, PenSquare, Star } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'

import { api, getErrorMessage } from '@/api/client'
import { CommentThread } from '@/components/CommentThread'
import { EmptyState } from '@/components/EmptyState'
import { PostCard } from '@/components/PostCard'
import { ReactionBar } from '@/components/ReactionBar'
import { RatingStars } from '@/components/RatingStars'
import { formatDate, readingLabel, resolveAssetUrl } from '@/utils/formatters'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const commentSchema = z.object({
  content: z.string().min(1),
})

const reviewSchema = z.object({
  rating: z.coerce.number().min(1).max(5),
  review_text: z.string().optional(),
})

const fieldClasses = 'rounded-[1.25rem] border border-ink/10 bg-cream px-4 py-3 text-sm text-ink outline-none'

export function BlogDetailPage() {
  const { slug } = useParams()
  const { user } = useAuthStore()
  const showToast = useUiStore((state) => state.showToast)
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [reviews, setReviews] = useState({ items: [], average_rating: 0, total_reviews: 0 })
  const [relatedPosts, setRelatedPosts] = useState([])
  const [error, setError] = useState('')

  const commentForm = useForm({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: '' },
  })

  const reviewForm = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, review_text: '' },
  })

  async function loadPost() {
    const postResponse = await api.get(`/posts/${slug}`)
    setPost(postResponse.data)

    const [commentResponse, reviewResponse, relatedResponse] = await Promise.all([
      api.get(`/posts/${postResponse.data.id}/comments`),
      api.get(`/posts/${postResponse.data.id}/reviews`),
      api.get('/posts', {
        params: {
          category: postResponse.data.category?.slug,
          page_size: 4,
        },
      }),
    ])

    setComments(commentResponse.data)
    setReviews(reviewResponse.data)
    setRelatedPosts(
      relatedResponse.data.items.filter((item) => item.slug !== postResponse.data.slug).slice(0, 3),
    )
  }

  useEffect(() => {
    if (!slug) return
    loadPost().catch((loadError) => setError(getErrorMessage(loadError)))
  }, [slug])

  const hasReview = useMemo(
    () => reviews.items.some((review) => review.user.id === user?.id),
    [reviews.items, user],
  )

  async function submitComment(values) {
    if (!post) return
    try {
      await api.post(`/posts/${post.id}/comments`, values)
      commentForm.reset()
      await loadPost()
      showToast({
        title: 'Comment posted.',
        description: 'Your comment is now visible in the discussion.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Comment not posted.',
        description: message,
        tone: 'error',
      })
    }
  }

  async function submitReview(values) {
    if (!post) return
    try {
      await api.post(`/posts/${post.id}/reviews`, values)
      reviewForm.reset({ rating: 5, review_text: '' })
      await loadPost()
      showToast({
        title: 'Review submitted.',
        description: 'Thanks for rating this post and sharing your feedback.',
      })
    } catch (submitError) {
      const message = getErrorMessage(submitError)
      setError(message)
      showToast({
        title: 'Review not submitted.',
        description: message,
        tone: 'error',
      })
    }
  }

  if (!post && error) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16">
        <EmptyState title="Post unavailable" description={error} />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16">
        <EmptyState title="Loading article" description="Fetching post details, comments, and reviews." />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="overflow-hidden rounded-[2.5rem] border border-ink/10 bg-white/85 shadow-editorial">
          {resolveAssetUrl(post.featured_image) ? (
            <img src={resolveAssetUrl(post.featured_image)} alt={post.title} className="h-[340px] w-full object-cover" />
          ) : (
            <div className="h-[340px] bg-gradient-to-br from-ember/30 via-gold/25 to-moss/25" />
          )}
          <div className="p-8 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-moss/65">{post.category?.name || 'Editorial'}</p>
            <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">{post.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink/60">
              <span>{post.author?.full_name}</span>
              <span>{formatDate(post.published_at || post.created_at)}</span>
              <span>{readingLabel(post.reading_time)}</span>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <RatingStars value={reviews.average_rating} size={18} />
              <span className="text-sm text-ink/70">
                {reviews.average_rating.toFixed(1)} from {reviews.total_reviews} reviews
              </span>
            </div>
            <ReactionBar
              post={post}
              className="mt-6"
              onUpdate={(reactionData) =>
                setPost((current) => ({
                  ...current,
                  reactions_summary: reactionData.summary,
                  viewer_reaction: reactionData.viewer_reaction,
                }))
              }
            />
            <div className="mt-8 space-y-5 text-base leading-8 text-ink/78">
              {post.content.split('\n').map((paragraph, index) => (
                <p key={`${paragraph.slice(0, 12)}-${index}`}>{paragraph}</p>
              ))}
            </div>
          </div>
        </article>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-ink/10 bg-ink p-8 text-cream shadow-editorial">
            <p className="text-xs uppercase tracking-[0.35em] text-cream/60">Reader feedback</p>
            <div className="mt-5 flex items-center gap-3">
              <RatingStars value={reviews.average_rating} size={20} />
              <span className="text-lg">{reviews.average_rating.toFixed(1)}</span>
            </div>
            <p className="mt-4 text-sm leading-7 text-cream/75">
              Reviews are limited to one per user per post, and comments support nested replies.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-2 text-sm">
                Like {post.reactions_summary?.like || 0}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-2 text-sm">
                Heart {post.reactions_summary?.heart || 0}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-2 text-sm">
                Dislike {post.reactions_summary?.dislike || 0}
              </span>
            </div>
          </div>

          {user ? (
            <>
              {!hasReview ? (
                <form onSubmit={reviewForm.handleSubmit(submitReview)} className="grid gap-4 rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-editorial">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Star size={16} />
                    Add your review
                  </div>
                  <select {...reviewForm.register('rating')} className={fieldClasses}>
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} stars
                      </option>
                    ))}
                  </select>
                  <textarea {...reviewForm.register('review_text')} rows="4" className={fieldClasses} placeholder="Optional written review" />
                  <button type="submit" className="rounded-full border border-ink/10 px-5 py-3 text-sm font-semibold text-ink">
                    Submit review
                  </button>
                </form>
              ) : null}
            </>
          ) : (
            <div className="rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-editorial">
              <p className="font-display text-2xl text-ink">Join the feedback circle</p>
              <p className="mt-3 text-sm leading-7 text-ink/70">
                Sign in to leave a review, react to posts, and take part in the reader discussion.
              </p>
              <Link to="/login" className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream">
                <PenSquare size={16} />
                Sign in
              </Link>
            </div>
          )}
        </aside>
      </div>

      <section className="mt-14 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="rounded-[2rem] border border-ink/10 bg-white/80 p-6 shadow-editorial">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-moss/65">Discussion</p>
                <h2 className="mt-3 font-display text-3xl text-ink">Comments</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/70">
                  Thoughtful readers can reply to each other, edit their own notes, and keep the discussion useful for everyone.
                </p>
              </div>
              <div className="rounded-full bg-ink/5 px-4 py-2 text-sm font-semibold text-ink/70">
                {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
              </div>
            </div>

            {user ? (
              <form onSubmit={commentForm.handleSubmit(submitComment)} className="mt-6 grid gap-4 rounded-[1.5rem] border border-ink/10 bg-cream/55 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <MessageSquare size={16} />
                  Add to the discussion
                </div>
                <textarea
                  {...commentForm.register('content')}
                  rows="4"
                  className={fieldClasses}
                  placeholder="Share an opinion, ask a follow-up question, or help another reader."
                />
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs leading-6 text-ink/55">
                    Keep it clear, respectful, and useful for the next reader.
                  </p>
                  <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream">
                    Post comment
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-6 rounded-[1.5rem] border border-dashed border-ink/15 bg-cream/35 p-5">
                <p className="font-semibold text-ink">Want to reply or start the thread?</p>
                <p className="mt-2 text-sm leading-7 text-ink/68">
                  Sign in to post comments, reply to other readers, and manage your own discussion entries.
                </p>
                <Link to="/login" className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream">
                  <PenSquare size={16} />
                  Sign in to comment
                </Link>
              </div>
            )}
          </div>

          <div className="mt-6">
            {comments.length ? (
              <CommentThread comments={comments} postId={post.id} currentUser={user} onRefresh={loadPost} />
            ) : (
              <EmptyState title="No comments yet" description="Be the first reader to start the conversation." />
            )}
          </div>
        </div>

        <div>
          <h2 className="font-display text-3xl text-ink">Recent reviews</h2>
          <div className="mt-6 space-y-4">
            {reviews.items.length ? (
              reviews.items.map((review) => (
                <div key={review.id} className="rounded-[1.5rem] border border-ink/10 bg-white/80 p-5 shadow-editorial">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-ink">{review.user.full_name}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-ink/45">{formatDate(review.created_at)}</p>
                    </div>
                    <RatingStars value={review.rating} />
                  </div>
                  <p className="mt-4 text-sm leading-7 text-ink/75">{review.review_text || 'No written review provided.'}</p>
                </div>
              ))
            ) : (
              <EmptyState title="No reviews yet" description="Ratings will appear here once readers submit them." />
            )}
          </div>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-3xl text-ink">Related posts</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {relatedPosts.length ? (
            relatedPosts.map((item) => <PostCard key={item.id} post={item} />)
          ) : (
            <EmptyState title="No related stories yet" description="Publish more posts in this category to surface related content." />
          )}
        </div>
      </section>
    </div>
  )
}
