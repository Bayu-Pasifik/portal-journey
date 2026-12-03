import type { ReactNode } from 'react'
import { GlbWorld } from './GlbWorld'
import { Rain } from '../Rain'
import { Motes } from '../Motes'

const RAIN_AREA: [number, number, number, number] = [-6, 6, -26, 34]

/** Peta id dunia ke komponen. Dunia baru cukup ditambahkan di sini. */
export const WORLD_VIEWS: Record<string, (index: number) => ReactNode> = {
  'void-hub': (i) => (
    <GlbWorld
      index={i}
      model="models/void-hub.glb"
      sky="textures/void-sky.webp"
      effects={(p) => <Motes box={[-22, 22, 0.5, 16, -26, 26]} color="#7ff3ff" count={220} speed={0.35} {...p} />}
    />
  ),
  'neon-district': (i) => (
    <GlbWorld
      index={i}
      model="models/neon-district.glb"
      sky="textures/neon-sky.webp"
      glow="flicker"
      effects={(p) => <Rain area={RAIN_AREA} {...p} />}
    />
  ),
  'crystal-cavern': (i) => (
    <GlbWorld
      index={i}
      model="models/crystal-cavern.glb"
      sky="textures/crystal-sky.webp"
      effects={(p) => <Motes box={[-6, 6, 0.5, 9, -26, 34]} color="#8dfbe6" count={180} speed={0.18} size={0.12} {...p} />}
    />
  ),
  'final-gate': (i) => (
    <GlbWorld
      index={i}
      model="models/final-gate.glb"
      sky="textures/final-sky.webp"
      effects={(p) => <Motes box={[-11, 11, 0.3, 14, -30, 18]} color="#ffe6a3" count={200} speed={0.5} size={0.16} {...p} />}
    />
  ),
}
