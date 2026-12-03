import { Suspense, useRef } from 'react'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { CameraRail } from './CameraRail'
import { Portal } from './Portal'
import { ThemeController } from './ThemeController'
import { PlaceholderWorld } from './worlds/PlaceholderWorld'
import { NeonDistrict } from './worlds/NeonDistrict'
import { ThemeLights } from './ThemeLights'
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
      <ThemeLights />
      {WORLDS.map((w, i) => (
        <Suspense key={w.id} fallback={null}>
          {w.id === 'neon-district' ? <NeonDistrict index={i} /> : <PlaceholderWorld index={i} />}
        </Suspense>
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
