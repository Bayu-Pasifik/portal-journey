import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mask } from '@react-three/drei'
import type { Mesh, MeshBasicMaterial } from 'three'
import { PORTAL_Y, WORLDS, maskId, portalZ } from '../lib/worlds'
import { useJourney } from '../store/useJourney'
import { PortalShimmer } from './PortalShimmer'

const SX = 0.75 // elips vertikal
const R = 4

/** Portal k: cincin emisif + bidang mask yang menampilkan dunia k+1. */
export function Portal({ index }: { index: number }) {
  const ring = useRef<Mesh>(null)
  const mat = useRef<MeshBasicMaterial>(null)
  const active = useJourney((s) => s.active)
  const accent = WORLDS[index + 1].theme.accent

  useFrame(({ clock }) => {
    const pulse = 1 + Math.sin(clock.elapsedTime * 2.2) * 0.04
    ring.current?.scale.set(SX * pulse, pulse, 1)
    mat.current?.color.set(accent).multiplyScalar(1.8)
  })

  // hanya portal milik dunia aktif yang tampil
  if (index !== active) return null

  return (
    <group position={[0, PORTAL_Y, portalZ(index)]}>
      <Mask id={maskId(index)} scale={[SX, 1, 1]}>
        <circleGeometry args={[R, 64]} />
      </Mask>
      <group scale={[SX, 1, 1]}>
        <PortalShimmer color={accent} radius={R} />
      </group>
      <mesh ref={ring} scale={[SX, 1, 1]}>
        <torusGeometry args={[R, 0.18, 16, 96]} />
        <meshBasicMaterial ref={mat} color={accent} toneMapped={false} />
      </mesh>
    </group>
  )
}
