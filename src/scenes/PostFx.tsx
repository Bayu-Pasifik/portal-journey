import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Vector2 } from 'three'
import { useJourney } from '../store/useJourney'
import { reducedMotion } from '../lib/motion'

/** Bloom (diatur tema), vinyet, dan chromatic aberration yang melonjak sesaat saat menembus portal. */
export function PostFx({ bloomRef }: { bloomRef: React.MutableRefObject<{ intensity: number } | null> }) {
  const quality = useJourney((s) => s.quality)
  const offset = useRef(new Vector2(0, 0))
  const kick = useRef(0)
  const first = useRef(true)

  useEffect(
    () =>
      useJourney.subscribe((s, prev) => {
        if (s.active !== prev.active) kick.current = 1
      }),
    [],
  )

  useFrame((_, dt) => {
    if (first.current) {
      first.current = false
      kick.current = 0
    }
    kick.current = Math.max(0, kick.current - dt * 2.2)
    const k = reducedMotion ? 0 : kick.current * kick.current
    offset.current.set(0.012 * k, 0.008 * k)
  })

  // kualitas rendah: tanpa postprocessing sama sekali
  if (quality === 'low') return null

  // stencilBuffer wajib agar mask portal tetap bekerja di dalam composer
  return (
    <EffectComposer stencilBuffer multisampling={0}>
      <Bloom ref={bloomRef as never} intensity={0.6} luminanceThreshold={0.6} mipmapBlur={quality === 'high'} />
      {quality === 'high' ? <ChromaticAberration offset={offset.current} radialModulation={false} modulationOffset={0} /> : <></>}
      <Vignette eskil={false} offset={0.2} darkness={0.7} />
    </EffectComposer>
  )
}
