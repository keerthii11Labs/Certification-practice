import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  STORAGE,
  parseStore,
  defaultStore,
  type Cert,
  type Question,
  type Session,
  type Store,
} from '../quiz'
import { base } from '../config'
export function readStore() {
  try {
    return parseStore(localStorage.getItem(STORAGE))
  } catch {
    return defaultStore()
  }
}
export type PracticeContext = {
  bank: Question[]
  store: Store
  setCert: (c: Cert) => void
  save: (s: Session) => void
  update: (id: string, fn: (s: Session) => Session) => void
  persistent: boolean
  loading: boolean
  error: boolean
  reload: () => void
}
const Practice = createContext<PracticeContext | null>(null)
export function usePractice() {
  return useContext(Practice)!
}
export function PracticeProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState(readStore)
  const [persistent, setPersistent] = useState(true)
  const query = useQuery({
    queryKey: ['question-bank', 'pdf3-v3'],
    queryFn: async () => {
      const embedded = document.getElementById('embedded-questions')?.textContent
      let data: unknown
      if (embedded) {
        data = JSON.parse(embedded)
      } else {
        const r = await fetch(base + 'questions.json')
        if (!r.ok) throw new Error('Question bank could not be loaded')
        data = await r.json()
      }
      if (
        !Array.isArray(data) ||
        data.length !== 819 ||
        new Set(data.map((q) => q.id)).size !== 819
      )
        throw new Error('Question bank failed integrity check')
      return data as Question[]
    },
  })
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(store))
      setPersistent(true)
    } catch {
      setPersistent(false)
    }
  }, [store])
  const setCert = (cert: Cert) =>
    setStore((old) => (old.cert === cert && old.open === null ? old : { ...old, cert, open: null }))
  const save = (s: Session) =>
    setStore((old) => ({
      ...old,
      cert: s.cert,
      open: s.id,
      sessions: { ...old.sessions, [s.id]: s },
    }))
  const update = (id: string, fn: (s: Session) => Session) =>
    setStore((old) => {
      const prev = old.sessions[id]
      if (!prev) return old
      const s = fn(prev)
      if (s === prev) return old
      return { ...old, cert: s.cert, open: s.id, sessions: { ...old.sessions, [id]: s } }
    })
  return (
    <Practice.Provider
      value={{
        bank: query.data ?? [],
        store,
        setCert,
        save,
        update,
        persistent,
        loading: query.isPending,
        error: query.isError,
        reload: () => void query.refetch(),
      }}
    >
      {children}
    </Practice.Provider>
  )
}
