import { useEffect, useRef, useState } from 'react'
export function Timer({ endAt, onExpire }: { endAt: number; onExpire: () => void }) {
  const [now, setNow] = useState(Date.now)
  const ref = useRef(onExpire)
  ref.current = onExpire
  useEffect(() => {
    const tick = () => {
      const n = Date.now()
      setNow(n)
      if (n >= endAt) ref.current()
    }
    tick()
    const i = setInterval(tick, 250)
    return () => clearInterval(i)
  }, [endAt])
  const left = Math.max(0, endAt - now),
    s = Math.ceil(left / 1000),
    str = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
      .map((n, i) => (i ? String(n).padStart(2, '0') : String(n)))
      .join(':')
  return (
    <div
      className={
        'whitespace-nowrap rounded-lg border bg-white px-3 py-2 font-bold tabular-nums ' +
        (left < 300000 ? 'text-brand' : '')
      }
      role="timer"
    >
      Time left: {str}
    </div>
  )
}
