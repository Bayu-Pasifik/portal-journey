import { useRef } from 'react'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { CameraRail } from './CameraRail'
import { Portal } from './Portal'
import { ThemeController } from './ThemeController'
import { PlaceholderWorld } from './worlds/PlaceholderWorld'
import { PORTAL_COUNT, WORLDS } from '../lib/worlds'

export function Experience() {
  const bloom = useRef<{ intensity: number } | null>(null)

  return (
    <>
      <CameraRail />
      <ThemeController
        onBloom={(v) => {
          if (bloom.current) bloom.current.intensity = v
        }}
      />
      <ambientLight intensity={0.5} />
      {WORLDS.map((_, i) => (
        <PlaceholderWorld key={i} index={i} />
      ))}
      {Array.from({ length: PORTAL_COUNT }, (_, i) => (
        <Portal key={i} index={i} />
      ))}
      {/* stencilBuffer wajib agar mask portal tetap bekerja di dalam composer */}
      <EffectComposer stencilBuffer multisampling={0}>
        <Bloom ref={bloom as never} intensity={0.6} luminanceThreshold={0.6} mipmapBlur />
        <Vignette eskil={false} offset={0.2} darkness={0.7} />
      </EffectComposer>
    </>
  )
}
