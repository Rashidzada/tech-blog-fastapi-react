import clsx from 'clsx'
import { Link } from 'react-router-dom'

export function BrandLogo({
  to = '/',
  inverted = false,
  compact = false,
  subtitle = 'Modern Blog Platform',
  title = 'TeachBlog',
  className = '',
}) {
  const TitleTag = compact ? 'p' : 'p'

  return (
    <Link to={to} className={clsx('flex items-center gap-3', className)}>
      <div
        className={clsx(
          'flex shrink-0 items-center justify-center rounded-[1.15rem] border shadow-sm',
          compact ? 'h-11 w-11 p-2' : 'h-14 w-14 p-3',
          inverted
            ? 'border-white/10 bg-cream/95'
            : 'border-ink/10 bg-white/95',
        )}
      >
        <img
          src="/brand-mark.svg"
          alt="TeachBlog logo"
          className={clsx(compact ? 'h-7 w-7' : 'h-8 w-8')}
        />
      </div>
      <div className="min-w-0">
        <TitleTag
          className={clsx(
            'font-display leading-none',
            compact ? 'text-xl' : 'text-3xl',
            inverted ? 'text-cream' : 'text-ink',
          )}
        >
          {title}
        </TitleTag>
        {subtitle ? (
          <p
            className={clsx(
              'mt-2 text-xs font-semibold uppercase tracking-[0.3em]',
              inverted ? 'text-cream/60' : 'text-moss/60',
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
    </Link>
  )
}
