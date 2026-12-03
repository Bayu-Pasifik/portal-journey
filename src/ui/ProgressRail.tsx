import { useMemo } from 'react'
import { WORLDS } from '../lib/worlds'
import { worldStartProgress } from '../lib/rail'
import { jumpTo } from '../lib/input'
import { tick } from '../lib/audio'
import { useJourney } from '../store/useJourney'

export function ProgressRail() {
  const active = useJourney((s) => s.active)
  const progress = useJourney((s) => s.progress)
  const starts = useMemo(worldStartProgress, [])
  return (
    <nav className="rail" aria-label="Navigasi dunia">
      <div className="rail-line"><i style={{ transform: `scaleY(${progress})` }} /></div>
      {WORLDS.map((w, i) => (
        <button
          key={w.id}
          className={`rail-dot ${i === active ? 'on' : ''} ${i < active ? 'past' : ''}`}
          style={{ top: `${starts[i] * 100}%`, ['--accent' as string]: w.theme.accent }}
          aria-label={`Ke dunia ${i + 1}: ${w.name}`}
          aria-current={i === active ? 'step' : undefined}
          onClick={() => {
            tick()
            jumpTo(starts[i])
          }}
        >
          <span>{w.name}</span>
        </button>
      ))}
    </nav>
  )
}
