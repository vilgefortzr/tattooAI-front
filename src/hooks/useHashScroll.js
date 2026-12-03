import { useEffect } from 'react'
import { useLocation } from 'react-router'

const SETTLE_MS = 2000
const STOP_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown']

export function useHashScroll() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (!hash) return undefined
    const id = decodeURIComponent(hash.slice(1))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let settled = false
    let lastHeight = 0

    const scrollToTarget = (behavior) => {
      const target = document.getElementById(id)
      if (target) target.scrollIntoView({ behavior, block: 'start' })
    }

    const stop = () => {
      settled = true
      observer.disconnect()
      clearTimeout(timer)
      STOP_EVENTS.forEach((type) => window.removeEventListener(type, stop))
    }

    const observer = new ResizeObserver(() => {
      const height = document.body.scrollHeight
      if (settled || height === lastHeight) return
      lastHeight = height
      scrollToTarget('auto')
    })

    const frame = requestAnimationFrame(() => {
      scrollToTarget(reduceMotion ? 'auto' : 'smooth')
      lastHeight = document.body.scrollHeight
      observer.observe(document.body)
    })
    const timer = setTimeout(stop, SETTLE_MS)
    STOP_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }))

    return () => {
      cancelAnimationFrame(frame)
      stop()
    }
  }, [hash, key])
}
