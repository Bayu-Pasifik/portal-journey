import { useEffect, useRef } from 'react'
import { WORLDS } from '../lib/worlds'
import { input } from '../lib/input'

export const PAGES = WORLDS.length * 3

/** Layer scroll native di atas canvas. Hanya mengisi `input.scroll`; kamera meredamnya sendiri. */
export function ScrollLayer() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    input.el = el
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight
      input.scroll = max > 0 ? el.scrollTop / max : 0
    }
    const onMove = (e: PointerEvent) => {
      input.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      input.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove)
    onScroll()
    el.focus({ preventScroll: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div ref={ref} className="scroll-layer" tabIndex={0} aria-label="Gulir untuk menjelajah">
      <div style={{ height: `${PAGES * 100}vh` }} />
    </div>
  )
}
