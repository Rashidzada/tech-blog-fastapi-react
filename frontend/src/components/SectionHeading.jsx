export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.35em] text-moss/70">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-3xl text-ink md:text-4xl">{title}</h2>
        {description ? <p className="mt-3 text-base text-ink/68">{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  )
}
