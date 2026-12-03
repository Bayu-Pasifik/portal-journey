import { useEffect, useState } from 'react'
import { jumpTo } from '../lib/input'
import { tick } from '../lib/audio'
import { WORLDS } from '../lib/worlds'
import { useJourney } from '../store/useJourney'

export function AudioToggle() {
  const audio = useJourney((s) => s.audio)
  const toggle = useJourney((s) => s.toggleAudio)
  return (
    <button className={`audio ${audio ? 'on' : ''}`} onClick={toggle} aria-pressed={audio} aria-label={audio ? 'Matikan suara' : 'Nyalakan suara'}>
      <span className="eq"><i /><i /><i /><i /></span>
      <span className="audio-label">{audio ? 'Suara aktif' : 'Suara mati'}</span>
    </button>
  )
}

export function SkipButton() {
  const ready = useJourney((s) => s.ready)
  const progress = useJourney((s) => s.progress)
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setLate(true), 3000)
    return () => clearTimeout(t)
  }, [ready])
  if (!late || progress > 0.9) return null
  return (
    <button className="skip" onClick={() => { tick(); jumpTo(1) }}>
      Lompat ke akhir <span aria-hidden="true">&rarr;</span>
    </button>
  )
}

export const REPO_URL = 'https://github.com/Bayu-Pasifik/portal-journey'

export function CTAButton() {
  const active = useJourney((s) => s.active)
  const progress = useJourney((s) => s.progress)
  const last = WORLDS.length - 1
  const show = active === last && progress > 0.93
  return (
    <a className={`cta ${show ? 'show' : ''}`} href={REPO_URL} target="_blank" rel="noreferrer" tabIndex={show ? 0 : -1} aria-hidden={!show} onClick={tick}>
      <span>Lihat proyek di GitHub</span>
    </a>
  )
}
