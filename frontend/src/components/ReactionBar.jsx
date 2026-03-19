import clsx from 'clsx'
import { Heart, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { api, getErrorMessage } from '@/api/client'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

const reactionConfig = [
  {
    key: 'like',
    label: 'Like',
    icon: ThumbsUp,
    activeClasses: 'border-moss bg-moss text-cream',
  },
  {
    key: 'heart',
    label: 'Heart',
    icon: Heart,
    activeClasses: 'border-rose-500 bg-rose-500 text-white',
  },
  {
    key: 'dislike',
    label: 'Dislike',
    icon: ThumbsDown,
    activeClasses: 'border-slate-500 bg-slate-600 text-white',
  },
]

const emptySummary = { like: 0, heart: 0, dislike: 0 }

export function ReactionBar({ post, compact = false, onUpdate, className = '' }) {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const showToast = useUiStore((state) => state.showToast)
  const [reactionState, setReactionState] = useState({
    summary: post.reactions_summary || emptySummary,
    viewer_reaction: post.viewer_reaction || null,
  })
  const [loadingType, setLoadingType] = useState(null)

  useEffect(() => {
    setReactionState({
      summary: post.reactions_summary || emptySummary,
      viewer_reaction: post.viewer_reaction || null,
    })
  }, [post.id, post.reactions_summary, post.viewer_reaction])

  async function handleReaction(reactionType) {
    if (!user) {
      showToast({
        title: 'Please sign in to react.',
        description: 'Likes, hearts, and dislikes are available to logged-in readers.',
        tone: 'info',
      })
      navigate('/login')
      return
    }

    if (user.is_admin) {
      showToast({
        title: 'Admins cannot react to posts.',
        description:
          'You manage the blog and backend content here. Likes, hearts, and dislikes are reserved for regular users.',
        tone: 'info',
      })
      return
    }

    try {
      setLoadingType(reactionType)
      const { data } = await api.post(`/posts/${post.id}/reactions`, {
        reaction_type: reactionType,
      })
      setReactionState(data)
      onUpdate?.(data)
    } catch (error) {
      showToast({
        title: 'Reaction not updated.',
        description: getErrorMessage(error, 'Unable to update reaction.'),
        tone: 'error',
      })
    } finally {
      setLoadingType(null)
    }
  }

  return (
    <div className={clsx('flex flex-wrap gap-2', className)}>
      {reactionConfig.map(({ key, label, icon: Icon, activeClasses }) => {
        const isActive = reactionState.viewer_reaction === key
        return (
          <button
            key={key}
            type="button"
            onClick={() => handleReaction(key)}
            disabled={loadingType === key}
            className={clsx(
              'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition',
              compact ? 'text-xs' : 'text-sm',
              isActive
                ? activeClasses
                : 'border-ink/10 bg-white text-ink hover:border-ink/25 hover:bg-cream',
              loadingType === key && 'opacity-70',
            )}
            aria-pressed={isActive}
            title={label}
          >
            <Icon size={compact ? 14 : 16} className={key === 'heart' && isActive ? 'fill-current' : ''} />
            <span>{reactionState.summary[key] || 0}</span>
          </button>
        )
      })}
    </div>
  )
}
