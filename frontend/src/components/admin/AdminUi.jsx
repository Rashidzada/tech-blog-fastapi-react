import clsx from 'clsx'

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
  className = '',
}) {
  return (
    <div className={clsx('flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-moss/70">{eyebrow}</p>
        ) : null}
        <h1 className="mt-3 font-display text-3xl text-ink sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-3xl text-sm leading-7 text-ink/68 sm:text-[15px]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}

export function AdminPanel({
  title,
  description,
  meta,
  children,
  className = '',
  contentClassName = '',
}) {
  return (
    <section className={clsx('rounded-[2rem] border border-ink/10 bg-white/82 p-5 shadow-editorial sm:p-6', className)}>
      {title || description || meta ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title ? <h2 className="font-display text-2xl text-ink">{title}</h2> : null}
            {description ? <p className="mt-2 text-sm leading-7 text-ink/65">{description}</p> : null}
          </div>
          {meta ? <div className="flex shrink-0 flex-wrap items-center gap-2">{meta}</div> : null}
        </div>
      ) : null}
      <div className={clsx(title || description || meta ? 'mt-6' : '', contentClassName)}>{children}</div>
    </section>
  )
}

const badgeTones = {
  default: 'bg-ink/5 text-ink/70',
  success: 'bg-moss/10 text-moss',
  warning: 'bg-ember/12 text-ember',
  danger: 'bg-red-50 text-red-600',
  muted: 'bg-white text-ink/58 ring-1 ring-inset ring-ink/10',
}

export function AdminBadge({ children, tone = 'default', className = '' }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em]',
        badgeTones[tone] || badgeTones.default,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function AdminStatCard({ icon: Icon, label, value, hint, className = '' }) {
  return (
    <div className={clsx('rounded-[1.6rem] border border-ink/10 bg-cream/85 p-5 shadow-sm', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink/48">{label}</p>
        {Icon ? (
          <div className="rounded-full bg-white/80 p-2.5 text-ink/70 ring-1 ring-inset ring-ink/8">
            <Icon size={16} />
          </div>
        ) : null}
      </div>
      <p className="mt-4 font-display text-4xl leading-none text-ink">{value}</p>
      {hint ? <p className="mt-3 text-sm leading-6 text-ink/58">{hint}</p> : null}
    </div>
  )
}
