import { Button } from '@/components/ui/button'

import { logoUrl } from '../../config'
export function Header({ onHome }: { onHome: () => void }) {
  return (
    <header className="flex h-16 shrink-0 lg:h-[76px] items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-8">
      <button
        className="flex min-w-0 items-center gap-3 bg-transparent p-0 text-ink"
        onClick={onHome}
        aria-label="Home"
      >
        <img className="h-10 w-24 object-contain sm:w-32" src={logoUrl} alt="i11Labs" />
        <span className="hidden h-7 w-px bg-line sm:block" />
        <span className="hidden text-sm font-semibold sm:block">Certification practice</span>
      </button>
      <div className="flex items-center gap-4">
        <span className="hidden text-xs text-muted md:block">Internal learning resource</span>
        <Button variant="outline" size="sm" onClick={onHome}>
          Dashboard
        </Button>
      </div>
    </header>
  )
}
