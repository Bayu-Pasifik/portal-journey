import { Canvas } from '@react-three/fiber'
import { Experience } from './scenes/Experience'
import { Hud } from './ui/Hud'
import { ScrollLayer } from './ui/ScrollLayer'
import { Loader } from './ui/Loader'
import { ProgressRail } from './ui/ProgressRail'
import { TitleCard } from './ui/TitleCard'
import { AudioToggle, CTAButton, SkipButton } from './ui/Controls'
import { AudioController } from './ui/AudioController'

export default function App() {
  return (
    <>
      <Canvas camera={{ position: [2.2, 1.8, 8], fov: 50 }} gl={{ stencil: true, antialias: true }} dpr={[1, 1.5]}>
        <Experience />
      </Canvas>
      <ScrollLayer />
      <Hud />
      <TitleCard />
      <ProgressRail />
      <AudioToggle />
      <SkipButton />
      <CTAButton />
      <div className="brand">Portal Journey</div>
      <Loader />
      <AudioController />
    </>
  )
}
