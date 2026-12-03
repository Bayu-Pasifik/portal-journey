import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scenes/Experience'
import { Hud } from './ui/Hud'
import { ScrollLayer } from './ui/ScrollLayer'
import { Loader } from './ui/Loader'
import { ProgressRail } from './ui/ProgressRail'
import { TitleCard } from './ui/TitleCard'
import { AudioToggle, CTAButton, SkipButton } from './ui/Controls'
import { AudioController } from './ui/AudioController'
import { A11y, Sheet } from './ui/A11y'
import { Boundary } from './ui/Boundary'
import { Fallback } from './ui/Fallback'
import { DPR, webglAvailable } from './lib/motion'
import { useJourney } from './store/useJourney'

export default function App() {
  const quality = useJourney((s) => s.quality)
  const gl = useMemo(webglAvailable, [])
  if (!gl) return <Fallback reason="WebGL tidak tersedia" />

  return (
    <Boundary fallback={(e) => <Fallback reason={e.message.slice(0, 80)} />}>
      <Canvas camera={{ position: [2.2, 1.8, 8], fov: 50 }} gl={{ stencil: true, antialias: quality !== 'low' }} dpr={DPR[quality]}>
        <Experience />
      </Canvas>
      <ScrollLayer />
      <Hud />
      <TitleCard />
      <ProgressRail />
      <AudioToggle />
      <SkipButton />
      <CTAButton />
      <Sheet />
      <A11y />
      <div className="brand">Portal Journey</div>
      <Loader />
      <AudioController />
    </Boundary>
  )
}
