import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { PARTICLE_FACTOR, reducedMotion } from '../lib/motion'
import { useJourney } from '../store/useJourney'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three'

let dot: CanvasTexture | null = null
const dotTexture = () => {
  if (dot) return dot
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 32, 32)
  dot = new CanvasTexture(c)
  dot.colorSpace = SRGBColorSpace
  return dot
}

interface Props {
  count?: number
  box: [number, number, number, number, number, number] // xMin,xMax,yMin,yMax,zMin,zMax (lokal dunia)
  color: string
  size?: number
  speed?: number // + naik, - turun
  masked: boolean
  stencil: object
}

/** Debu/spora melayang. Posisi diperbarui di CPU. */
export function Motes({ count: base = 160, box, color, size = 0.14, speed = 0.25, masked, stencil }: Props) {
  const quality = useJourney((s) => s.quality)
  const count = Math.max(20, Math.round(base * PARTICLE_FACTOR[quality]))
  const { geo, drift } = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const dr = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = box[0] + Math.random() * (box[1] - box[0])
      pos[i * 3 + 1] = box[2] + Math.random() * (box[3] - box[2])
      pos[i * 3 + 2] = box[4] + Math.random() * (box[5] - box[4])
      dr[i * 2] = Math.random() * 6.28
      dr[i * 2 + 1] = 0.3 + Math.random() * 0.7
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    return { geo: g, drift: dr }
  }, [count, box])

  useFrame(({ clock }, dt) => {
    if (reducedMotion) return
    const attr = geo.getAttribute('position') as BufferAttribute
    const a = attr.array as Float32Array
    const t = clock.elapsedTime
    const d = Math.min(dt, 0.05)
    const h = box[3] - box[2]
    for (let i = 0; i < count; i++) {
      const o = i * 3
      a[o + 1] += speed * drift[i * 2 + 1] * d
      a[o] += Math.sin(t * 0.4 + drift[i * 2]) * 0.2 * d
      if (a[o + 1] > box[3]) a[o + 1] -= h
      else if (a[o + 1] < box[2]) a[o + 1] += h
    }
    attr.needsUpdate = true
  })

  return (
    <points geometry={geo} frustumCulled={false} renderOrder={2}>
      <pointsMaterial
        color={color}
        size={size}
        map={dotTexture()}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        fog={false}
        toneMapped={false}
        {...(masked ? stencil : {})}
      />
    </points>
  )
}
