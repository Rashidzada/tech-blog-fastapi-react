import { Star } from 'lucide-react'

export function RatingStars({ value, size = 16 }) {
  return (
    <div className="flex items-center gap-1 text-gold">
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index < Math.round(value || 0)
        return (
          <Star
            key={index}
            size={size}
            className={filled ? 'fill-current text-gold' : 'text-gold/25'}
          />
        )
      })}
    </div>
  )
}
