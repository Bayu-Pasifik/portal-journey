import { CONTENT } from '../lib/content'
import { WORLDS } from '../lib/worlds'
import { useJourney } from '../store/useJourney'

/** Seluruh teks tetap ada di DOM (SEO + pembaca layar) dan perubahan dunia diumumkan. */
export function A11y() {
  const active = useJourney((s) => s.active)
  return (
    <>
      <main className="sr-only">
        <h1>Portal Journey</h1>
        <p>Perjalanan 3D interaktif lewat empat dunia. Gulir untuk menjelajah.</p>
        {WORLDS.map((w) => (
          <section key={w.id}>
            <h2>{w.name}</h2>
            <p>{w.tagline}</p>
            <h3>{CONTENT[w.id].title}</h3>
            <p>{CONTENT[w.id].body}</p>
          </section>
        ))}
      </main>
      <div className="sr-only" aria-live="polite">{`Dunia ${active + 1} dari ${WORLDS.length}: ${WORLDS[active].name}`}</div>
    </>
  )
}

/** Panel bawah untuk layar sempit (menggantikan panel 3D). */
export function Sheet() {
  const active = useJourney((s) => s.active)
  const ready = useJourney((s) => s.ready)
  const w = WORLDS[active]
  const c = CONTENT[w.id]
  return (
    <aside key={w.id} className={`sheet ${ready ? 'show' : ''}`} style={{ ['--accent' as string]: w.theme.accent }} aria-hidden="true">
      <div className="wp-kicker">{c.kicker}</div>
      <h2>{c.title}</h2>
      <p>{c.body}</p>
    </aside>
  )
}
