import { useEffect, useMemo, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useMask } from '@react-three/drei'
import { Color, EqualStencilFunc, KeepStencilOp, Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, MeshToonMaterial, type Object3D } from 'three'
import { WORLDS, maskId, worldZ } from '../../lib/worlds'
import { assetUrl, toonGradient } from '../../lib/toon'
import { useJourney } from '../../store/useJourney'
import { WorldSky } from '../WorldSky'

type Neon = { mat: MeshBasicMaterial; base: Color; phase: number }
type Converted = { neon: Neon[]; materials: Material[] }

const converted = new WeakMap<Object3D, Converted>()

/** Ubah material standar glTF menjadi toon (permukaan) atau basic berpendar (emisif). */
function toToon(scene: Object3D): Converted {
  const done = converted.get(scene)
  if (done) return done // idempoten: scene hasil useGLTF dipakai ulang antar render
  const neon: Neon[] = []
  const all = new Set<Material>()
  const cache = new Map<Material, Material>()
  scene.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const src = m.material as MeshStandardMaterial
    let out = cache.get(src)
    if (!out) {
      const glow = src.emissive.r + src.emissive.g + src.emissive.b > 0.05
      if (glow) {
        const base = src.emissive.clone().multiplyScalar(Math.max(1, src.emissiveIntensity) * 0.55)
        const b = new MeshBasicMaterial({ color: base.clone(), toneMapped: false })
        neon.push({ mat: b, base, phase: Math.random() * 100 })
        out = b
      } else {
        out = new MeshToonMaterial({
          color: src.color,
          map: src.map,
          normalMap: src.normalMap,
          normalScale: src.normalScale,
          vertexColors: !!m.geometry.getAttribute('color'),
          gradientMap: toonGradient,
        })
      }
      cache.set(src, out)
      all.add(out)
    }
    m.material = out
  })
  const result = { neon, materials: [...all] }
  converted.set(scene, result)
  return result
}

export interface GlbWorldProps {
  index: number
  model: string
  sky?: string
  /** 'flicker' = neon berkedip, 'breathe' = berdenyut pelan, 'none' = statis */
  glow?: 'flicker' | 'breathe' | 'none'
  effects?: (p: { masked: boolean; stencil: object }) => ReactNode
}

export function GlbWorld({ index, model, sky, glow = 'breathe', effects }: GlbWorldProps) {
  const active = useJourney((s) => s.active)
  const gltf = useGLTF(assetUrl(model))
  const stencil = useMask(maskId(index - 1))
  const def = WORLDS[index]
  const masked = index === active + 1
  const visible = index === active || masked

  const { neon, materials } = useMemo(() => toToon(gltf.scene), [gltf.scene])

  // stencil: dunia hanya terlihat lewat portal sebelum ditembus
  useEffect(() => {
    for (const m of materials) {
      m.stencilWrite = masked
      if (masked) {
        m.stencilRef = (stencil as { stencilRef: number }).stencilRef
        m.stencilFunc = EqualStencilFunc
        m.stencilFail = m.stencilZFail = m.stencilZPass = KeepStencilOp
      }
      m.needsUpdate = true
    }
  }, [masked, materials, stencil])

  useFrame(({ clock }) => {
    if (!visible || glow === 'none') return
    const t = clock.elapsedTime
    for (const n of neon) {
      const f =
        glow === 'flicker'
          ? 0.9 + Math.sin(t * 3 + n.phase) * 0.06 + (Math.sin(t * 17 + n.phase * 3) > 0.985 ? -0.5 : 0)
          : 0.92 + Math.sin(t * 1.4 + n.phase) * 0.08
      n.mat.color.copy(n.base).multiplyScalar(f)
    }
  })

  return (
    <group position={[0, 0, worldZ(index)]} visible={visible}>
      <WorldSky color={def.theme.dominant} map={sky} masked={masked} stencil={stencil} />
      <primitive object={gltf.scene} />
      {effects?.({ masked, stencil })}
    </group>
  )
}
