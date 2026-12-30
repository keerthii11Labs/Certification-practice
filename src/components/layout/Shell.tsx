import { Button } from '@/components/ui/button'
import { useEffect } from 'react'
import { Outlet, useRouterState } from '@tanstack/react-router'
import { isCert, type Cert } from '../../quiz'
import { usePractice } from '../../context/PracticeProvider'
import { useGo } from '../../hooks/useGo'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { Footer } from './Footer'
export function Shell() {
  const { store, loading, error, reload, persistent, setCert } = usePractice()
  const go = useGo(),
    path = useRouterState({ select: (s) => s.location.pathname })
  const current = path.startsWith('/track/')
    ? decodeURIComponent(path.split('/')[2] || '')
    : path.startsWith('/session/') || path.startsWith('/results/')
      ? store.sessions[decodeURIComponent(path.split('/')[2] || '')]?.cert
      : store.cert
  const cert = isCert(current || '') ? (current as Cert) : store.cert
  function home(c: Cert) {
    setCert(c)
    go.home(c)
  }
  useEffect(() => {
    document.getElementById('main')?.scrollTo({ top: 0, behavior: 'instant' })
  }, [path])
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header onHome={() => home(cert)} />
      <div className="mx-auto flex min-h-0 w-full max-w-[1640px] flex-1 flex-col lg:flex-row">
        <Sidebar cert={cert} persistent={persistent} onSelect={home} />
        <main
          id="main"
          tabIndex={-1}
          className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 outline-none md:px-9 md:py-8"
        >
          {loading ? (
            <div className="p-12 text-center text-muted" role="status">
              Loading question bank…
            </div>
          ) : error ? (
            <div className="space-y-3 p-12 text-center text-muted">
              <h2>Unable to load questions</h2>
              <p>Please try again.</p>
              <Button variant="default" onClick={reload}>
                Retry
              </Button>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
      <Footer />
    </div>
  )
}
