import {
  createRootRoute,
  createRoute,
  createRouter,
  createHashHistory,
  redirect,
} from '@tanstack/react-router'
import { isCert } from './quiz'
import { readStore, usePractice } from './context/PracticeProvider'
import { Quiz } from './pages/Quiz'
import { Results } from './pages/Results'
import { Missing } from './pages/Missing'
import { Shell } from './components/layout/Shell'
import { Dashboard } from './pages/Dashboard'
const rootRoute = createRootRoute({ component: Shell, notFoundComponent: Missing })
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    const st = readStore()
    if (st.open && st.sessions[st.open]) {
      const s = st.sessions[st.open]
      throw redirect({
        to: s.finished ? '/results/$sessionId' : '/session/$sessionId',
        params: { sessionId: s.id },
      })
    }
    throw redirect({ to: '/track/$trackId', params: { trackId: st.cert } })
  },
})
const trackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/track/$trackId',
  component: function TrackPage() {
    const { trackId } = trackRoute.useParams()
    return isCert(trackId) ? <Dashboard key={trackId} cert={trackId} /> : <Missing />
  },
})
const sessionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/session/$sessionId',
  component: function SessionPage() {
    const { sessionId } = sessionRoute.useParams(),
      { store } = usePractice()
    const s = store.sessions[sessionId]
    return s ? <Quiz key={sessionId} session={s} /> : <Missing />
  },
})
const resultRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/results/$sessionId',
  component: function ResultPage() {
    const { sessionId } = resultRoute.useParams(),
      { store } = usePractice()
    const s = store.sessions[sessionId]
    return !s ? (
      <Missing />
    ) : s.finished ? (
      <Results key={sessionId} session={s} />
    ) : (
      <Quiz key={sessionId} session={s} />
    )
  },
})
export const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, trackRoute, sessionRoute, resultRoute]),
  history: createHashHistory(),
})
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
