import { WORLDS } from '../lib/worlds'
import { CONTENT } from '../lib/content'
import { assetUrl } from '../lib/toon'
import { REPO_URL } from './Controls'

/** Versi statis bila WebGL tidak tersedia atau scene gagal dimuat. */
export function Fallback({ reason }: { reason: string }) {
  return (
    <main className="fb" style={{ ['--accent' as string]: '#38e8ff' }}>
      <header>
        <p className="fb-kicker">Portal Journey</p>
        <h1>Perjalanan lewat empat dunia</h1>
        <p className="fb-note">Versi 3D tidak dapat dijalankan di perangkat ini ({reason}). Berikut ringkasannya.</p>
      </header>
      {WORLDS.map((w, i) => {
        const c = CONTENT[w.id]
        return (
          <section key={w.id} style={{ ['--accent' as string]: w.theme.accent }}>
            <img src={assetUrl(`fallback/${w.id}.webp`)} alt={`Tampilan dunia ${w.name}`} loading="lazy" width={960} height={540} />
            <div>
              <p className="fb-kicker">{String(i + 1).padStart(2, '0')} / {w.name}</p>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
            </div>
          </section>
        )
      })}
      <a className="fb-cta" href={REPO_URL} target="_blank" rel="noreferrer">Lihat proyek di GitHub</a>
    </main>
  )
}
