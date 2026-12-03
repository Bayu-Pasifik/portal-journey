import { useEffect } from 'react'
import { useJourney } from '../store/useJourney'
import { setEnabled, setWorld, whoosh } from '../lib/audio'

const KEY = 'portal-journey:audio'

/** Menjalankan audio sesuai store. Preferensi tersimpan, tetapi baru berbunyi setelah interaksi pertama. */
export function AudioController() {
  const audio = useJourney((s) => s.audio)
  const active = useJourney((s) => s.active)

  useEffect(() => {
    if (localStorage.getItem(KEY) !== 'on') return
    const resume = () => {
      if (!useJourney.getState().audio) useJourney.getState().toggleAudio()
    }
    window.addEventListener('pointerdown', resume, { once: true })
    window.addEventListener('keydown', resume, { once: true })
    return () => {
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
    }
  }, [])

  useEffect(() => {
    setEnabled(audio)
    localStorage.setItem(KEY, audio ? 'on' : 'off')
  }, [audio])

  useEffect(() => {
    setWorld(active)
    if (active > 0) whoosh()
  }, [active])

  return null
}
