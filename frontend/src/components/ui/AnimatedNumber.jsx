import { useEffect, useState } from 'react'

export default function AnimatedNumber({ value, duration = 700, suffix = '' }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let rafId
    const startValue = display
    const target = Number(value) || 0
    const start = performance.now()

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(startValue + (target - startValue) * eased)
      setDisplay(next)
      if (progress < 1) rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration])

  return (
    <span>
      {display}
      {suffix}
    </span>
  )
}

