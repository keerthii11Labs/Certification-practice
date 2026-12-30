import { useNavigate } from '@tanstack/react-router'
import { type Cert, type Session } from '../quiz'
export function useGo() {
  const navigate = useNavigate()
  return {
    home: (c: Cert) => void navigate({ to: '/track/$trackId', params: { trackId: c } }),
    quiz: (s: Session) => void navigate({ to: '/session/$sessionId', params: { sessionId: s.id } }),
    results: (s: Session) =>
      void navigate({ to: '/results/$sessionId', params: { sessionId: s.id } }),
  }
}
