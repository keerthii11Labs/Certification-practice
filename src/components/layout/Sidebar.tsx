import { TRACKS, type Cert } from '../../quiz'
export function Sidebar({
  cert,
  persistent,
  onSelect,
}: {
  cert: Cert
  persistent: boolean
  onSelect: (c: Cert) => void
}) {
  return (
    <aside className="flex min-w-0 shrink-0 flex-col gap-3 lg:w-64 lg:overflow-y-auto border-b border-line bg-white p-3 lg:border-r lg:border-b-0 lg:px-5 lg:py-8">
      <div className="hidden px-2 text-xs font-bold text-muted lg:block">Certification tracks</div>
      <nav aria-label="Certification tracks" className="flex gap-2 overflow-x-auto lg:flex-col">
        {TRACKS.map((t) => {
          const on = cert === t.id
          return (
            <button
              key={t.id}
              className={
                'flex w-56 shrink-0 items-center gap-3 rounded-lg border p-2.5 text-left text-ink lg:w-full ' +
                (on
                  ? 'border-brand/25 bg-brand-soft'
                  : 'border-transparent bg-transparent hover:bg-page')
              }
              aria-current={on ? 'page' : undefined}
              onClick={() => onSelect(t.id)}
            >
              <span
                className={
                  'grid size-9 shrink-0 place-items-center rounded-lg text-xs font-bold ' +
                  (on ? 'bg-brand text-white' : 'bg-page text-muted')
                }
              >
                {t.short}
              </span>
              <span>
                <span className="block text-sm font-semibold leading-snug">{t.name}</span>
                <span className="block text-xs text-muted">{t.code}</span>
              </span>
            </button>
          )
        })}
      </nav>
      <div className="mt-auto hidden pt-6 text-xs text-muted lg:block">
        <div className="rounded-lg bg-page p-3">
          <strong className="text-ink">Independent study material</strong>
          <p>Original training questions, not official exam items.</p>
        </div>
      </div>
      <p className={'text-xs text-muted ' + (persistent ? 'hidden lg:block' : '')}>
        {persistent
          ? 'Progress is saved in this browser.'
          : 'Browser storage unavailable. Progress lasts only until refresh.'}
      </p>
    </aside>
  )
}
