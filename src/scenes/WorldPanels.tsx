import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { CONTENT } from '../lib/content'
import { WORLDS, worldZ } from '../lib/worlds'
import { useJourney } from '../store/useJourney'

/** Panel teks yang menempel pada titik 3D di dunia aktif. Muncul saat kamera mendekat. */
export function WorldPanels() {
  const active = useJourney((s) => s.active)
  const def = WORLDS[active]
  const c = CONTENT[def.id]
  const ref = useRef<HTMLDivElement>(null)
  const camera = useThree((s) => s.camera)
  const ready = useJourney((s) => s.ready)

  useFrame(() => {
    const el = ref.current
    if (!el || !c) return
    const z = worldZ(active) + c.anchor[2]
    // dz > 0: kamera masih di depan jangkar; dz < 0: sudah melewatinya
    const dz = camera.position.z - z
    const o = dz >= 0 ? Math.min(1, (16 - dz) / 4) : Math.min(1, (8 + dz) / 6)
    el.style.opacity = String(ready ? Math.max(0, o) : 0)
  })

  if (!c) return null
  return (
    <Html key={def.id} position={[c.anchor[0], c.anchor[1], worldZ(active) + c.anchor[2]]} zIndexRange={[2, 0]} style={{ pointerEvents: 'none' }}>
      <div ref={ref} className={`wp ${c.side}`} style={{ ['--accent' as string]: def.theme.accent, opacity: 0 }}>
        <i className="wp-dot" />
        <i className="wp-line" />
        <div className="wp-card">
          <div className="wp-kicker">{c.kicker}</div>
          <h2>{c.title}</h2>
          <p>{c.body}</p>
        </div>
      </div>
    </Html>
  )
}
