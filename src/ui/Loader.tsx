import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useJourney } from '../store/useJourney'

export function Loader() {
  const { progress } = useProgress()
  const setReady = useJourney((s) => s.setReady)
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')

  useEffect(() => {
    if (progress < 100 || phase !== 'loading') return
    const t = setTimeout(() => {
      setPhase('leaving')
      setReady()
    }, 500)
    return () => clearTimeout(t)
  }, [progress, phase, setReady])

  // pengaman: jangan menahan pengunjung bila ada aset yang gagal dimuat
  useEffect(() => {
    const t = setTimeout(() => {
      setPhase((p) => (p === 'loading' ? 'leaving' : p))
      setReady()
    }, 12000)
    return () => clearTimeout(t)
  }, [setReady])

  if (phase === 'gone') return null
  return (
    <div className={`loader ${phase === 'leaving' ? 'leaving' : ''}`} onAnimationEnd={() => phase === 'leaving' && setPhase('gone')} role="status" aria-live="polite">
      <div className="loader-num">{Math.round(progress)}<span>%</span></div>
      <div className="loader-label">Membuka portal</div>
      <div className="loader-bar"><i style={{ transform: `scaleX(${progress / 100})` }} /></div>
    </div>
  )
}
