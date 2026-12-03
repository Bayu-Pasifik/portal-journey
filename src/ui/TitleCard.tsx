import { WORLDS } from '../lib/worlds'
import { useJourney } from '../store/useJourney'

/** Kartu judul besar saat masuk dunia baru; lalu menyusut ke HUD. */
export function TitleCard() {
  const active = useJourney((s) => s.active)
  const ready = useJourney((s) => s.ready)
  if (!ready) return null
  const w = WORLDS[active]
  return (
    <div key={active} className="title-card" style={{ ['--accent' as string]: w.theme.accent }} aria-hidden="true">
      <div className="tc-num">{String(active + 1).padStart(2, '0')}</div>
      <div className="tc-name">{w.name}</div>
      <div className="tc-tag">{w.tagline}</div>
    </div>
  )
}
