import { ArrowUpRight, Calendar, MessageSquareMore } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ReactionBar } from '@/components/ReactionBar'
import { RatingStars } from '@/components/RatingStars'
import { formatDate, readingLabel, resolveAssetUrl } from '@/utils/formatters'

export function PostCard({ post, featured = false }) {
  const imageUrl = resolveAssetUrl(post.featured_image)

  return (
    <article
      className={`group overflow-hidden rounded-[2rem] border border-ink/10 bg-white/80 shadow-editorial transition duration-300 hover:-translate-y-1 ${
        featured ? 'grid gap-6 lg:grid-cols-[1.4fr_1fr]' : 'flex h-full flex-col'
      }`}
    >
      <div className={`relative ${featured ? 'min-h-[320px]' : 'min-h-[220px]'}`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-ember/30 via-gold/20 to-moss/25" />
        )}
        <div className="absolute left-5 top-5 rounded-full bg-cream/95 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-moss shadow-sm">
          {post.category?.name || 'Editorial'}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.25em] text-ink/50">
          <span>{formatDate(post.published_at || post.created_at)}</span>
          <span>{readingLabel(post.reading_time)}</span>
        </div>
        <h3 className="mt-4 font-display text-2xl text-ink md:text-3xl">{post.title}</h3>
        <p className="mt-4 flex-1 text-sm leading-7 text-ink/70">
          {post.excerpt || post.content.slice(0, 180)}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-ink/60">
          <div className="flex items-center gap-2">
            <Calendar size={16} />
            <span>{post.author?.full_name || 'TeachBlog'}</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquareMore size={16} />
            <span>{post.total_reviews} reviews</span>
          </div>
        </div>

        <ReactionBar post={post} compact className="mt-5" />

        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RatingStars value={post.average_rating} />
            <span className="text-sm text-ink/60">{post.average_rating.toFixed(1)}</span>
          </div>
          <Link
            to={`/blog/${post.slug}`}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream transition hover:bg-moss"
          >
            Read article
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  )
}
