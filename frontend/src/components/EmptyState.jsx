export function EmptyState({ title, description }) {
  return (
    <div className="rounded-[2rem] border border-dashed border-ink/15 bg-white/60 p-8 text-center shadow-editorial">
      <h3 className="font-display text-2xl text-ink">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm text-ink/70">{description}</p>
    </div>
  )
}
