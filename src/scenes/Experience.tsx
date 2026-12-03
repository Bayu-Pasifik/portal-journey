import { Suspense, useEffect, useRef } from 'react'
import { PerformanceMonitor, useGLTF } from '@react-three/drei'
import { PostFx } from './PostFx'
import { WorldPanels } from './WorldPanels'
import { CameraRail } from './CameraRail'
import { Portal } from './Portal'
import { ThemeController } from './ThemeController'
import { ThemeLights } from './ThemeLights'
import { WORLD_VIEWS } from './worlds/registry'
import { PORTAL_COUNT, WORLDS } from '../lib/worlds'
import { assetUrl } from '../lib/toon'
import { useJourney } from '../store/useJourney'

const MODELS = ['void-hub', 'neon-district', 'crystal-cavern', 'final-gate']

export function Experience() {
  const bloom = useRef<{ intensity: number } | null>(null)
  const active = useJourney((s) => s.active)
  const ready = useJourney((s) => s.ready)
  const lowerQuality = useJourney((s) => s.lowerQuality)

  // preload dunia setelah yang akan dibuka berikutnya
  useEffect(() => {
    if (!ready) return
    const next = WORLDS[active + 2]
    if (next && MODELS.includes(next.id)) useGLTF.preload(assetUrl(`models/${next.id}.glb`))
  }, [active, ready])

  return (
    <>
      <PerformanceMonitor onDecline={lowerQuality} />
      <CameraRail />
      <ThemeController
        onBloom={(v) => {
          if (bloom.current) bloom.current.intensity = v
        }}
      />
      <ThemeLights />
      {/* hanya dunia aktif dan berikutnya yang dipasang; yang lain dilepas */}
      {WORLDS.map((w, i) =>
        i === active || (i === active + 1 && ready) ? (
          <Suspense key={w.id} fallback={null}>
            {WORLD_VIEWS[w.id](i)}
          </Suspense>
        ) : null,
      )}
      {Array.from({ length: PORTAL_COUNT }, (_, i) => (
        <Portal key={i} index={i} />
      ))}
      <WorldPanels />
      <PostFx bloomRef={bloom} />
    </>
  )
}
