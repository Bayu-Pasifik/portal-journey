import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PARTICLE_FACTOR, reducedMotion } from '../lib/motion'
import { useJourney } from '../store/useJourney'
import { BufferAttribute, BufferGeometry, LineSegments } from 'three'

interface Props {
  count?: number
  area: [number, number, number, number] // xMin, xMax, zMin, zMax
  height?: number
  color?: string
  masked: boolean
  stencil: object
}

/** Hujan: garis vertikal yang jatuh. Posisi diperbarui di CPU (ringan untuk ±700 tetes). */
export function Rain({ count: base = 700, area, height = 26, color = '#9fd8ff', masked, stencil }: Props) {
  const ref = useRef<LineSegments>(null)
  const quality = useJourney((s) => s.quality)
  const count = Math.max(60, Math.round(base * PARTICLE_FACTOR[quality]))
  const { geo, speeds } = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 6)
    const sp = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const x = area[0] + Math.random() * (area[1] - area[0])
      const y = Math.random() * height
      const z = area[2] + Math.random() * (area[3] - area[2])
      pos.set([x, y, z, x, y - 0.9, z], i * 6)
      sp[i] = 18 + Math.random() * 10
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    return { geo: g, speeds: sp }
  }, [count, area, height])

  useFrame((_, dt) => {
    if (reducedMotion) return
    const attr = geo.getAttribute('position') as BufferAttribute
    const a = attr.array as Float32Array
    const d = Math.min(dt, 0.05)
    for (let i = 0; i < count; i++) {
      const o = i * 6
      const fall = speeds[i] * d
      a[o + 1] -= fall
      a[o + 4] -= fall
      if (a[o + 4] < 0) {
        a[o + 1] += height
        a[o + 4] += height
      }
    }
    attr.needsUpdate = true
  })

  return (
    <lineSegments ref={ref} geometry={geo} frustumCulled={false} renderOrder={2}>
      <lineBasicMaterial color={color} transparent opacity={0.35} fog={false} depthWrite={false} {...(masked ? stencil : {})} />
    </lineSegments>
  )
}
