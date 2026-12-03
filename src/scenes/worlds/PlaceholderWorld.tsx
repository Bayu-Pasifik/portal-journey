import { useMemo } from 'react'
import { useMask } from '@react-three/drei'
import { BackSide } from 'three'
import { WORLDS, maskId, worldZ } from '../../lib/worlds'
import { useJourney } from '../../store/useJourney'

// pseudo-random deterministik agar dunia konsisten antar render
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

/** Dunia placeholder dari primitif. Akan diganti GLB dari Blender di Fase 2–3. */
export function PlaceholderWorld({ index }: { index: number }) {
  const active = useJourney((s) => s.active)
  const stencil = useMask(maskId(index - 1)) // portal yang membuka dunia ini
  const def = WORLDS[index]
  const masked = index === active + 1
  const visible = index === active || masked
  const sp = masked ? stencil : {}

  const props = useMemo(() => {
    const r = rng(index * 977 + 13)
    return Array.from({ length: 28 }, () => {
      const side = r() < 0.5 ? -1 : 1
      return {
        x: side * (4 + r() * 12),
        z: -22 + r() * 40,
        h: 1.5 + r() * 7,
        w: 0.8 + r() * 1.8,
      }
    })
  }, [index])

  if (!visible) return null

  return (
    <group position={[0, 0, worldZ(index)]}>
      {/* langit: tidak menulis depth supaya langit dunia berikutnya bisa tampil lewat portal */}
      <mesh renderOrder={masked ? 1 : -1000}>
        <sphereGeometry args={[70, 32, 16]} />
        <meshBasicMaterial color={def.theme.dominant} side={BackSide} fog={false} depthWrite={false} {...sp} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0}>
        <circleGeometry args={[40, 64]} />
        <meshStandardMaterial color={def.theme.dominant} roughness={0.9} {...sp} />
      </mesh>
      {props.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2, p.z]}>
          {index % 2 === 0 ? <boxGeometry args={[p.w, p.h, p.w]} /> : <coneGeometry args={[p.w, p.h, 5]} />}
          <meshStandardMaterial color={def.theme.dominant} emissive={def.theme.accent} emissiveIntensity={0.35} {...sp} />
        </mesh>
      ))}
      <pointLight position={[0, 6, -4]} color={def.theme.accent} intensity={60} distance={40} />
    </group>
  )
}
