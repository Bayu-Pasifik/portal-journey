import { useRef } from 'react'
import { WORLDS } from '../lib/worlds'
import { useJourney } from '../store/useJourney'

export function Hud() {
  const active = useJourney((s) => s.active)
  const progress = useJourney((s) => s.progress)
  const w = WORLDS[active]
  const first = useRef(active)
  return (
    <div className="hud" data-testid="hud" data-world={active} data-progress={progress.toFixed(3)}>
      <span className="hud-num">{String(active + 1).padStart(2, "0")}</span>
      <span className="hud-name">{w.name}</span>
      {active !== first.current && <div key={active} className="flash" />}
    </div>
  )
}
