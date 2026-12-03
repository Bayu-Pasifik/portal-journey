import { Canvas } from '@react-three/fiber'
import { Experience } from './scenes/Experience'
import { Hud } from './ui/Hud'
import { ScrollLayer } from './ui/ScrollLayer'

export default function App() {
  return (
    <>
      <Canvas camera={{ position: [2.2, 1.8, 8], fov: 50 }} gl={{ stencil: true, antialias: true }} dpr={[1, 1.5]}>
        <Experience />
      </Canvas>
      <ScrollLayer />
      <Hud />
    </>
  )
}
