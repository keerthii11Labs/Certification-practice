export function SectionHead({ title, note }: { title: string; note: string }) {
  return (
    <div className="mt-7 mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h2>{title}</h2>
      <p className="text-sm text-muted">{note}</p>
    </div>
  )
}
