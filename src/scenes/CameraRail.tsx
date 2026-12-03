import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3, MathUtils, PerspectiveCamera } from 'three'
import { buildRail } from '../lib/rail'
import { PORTAL_COUNT, portalZ } from '../lib/worlds'
import { useJourney } from '../store/useJourney'
import { input } from '../lib/input'
import { reducedMotion } from '../lib/motion'

const look = new Vector3()
const pos = new Vector3()

export function CameraRail() {
  const curve = useMemo(buildRail, [])
  const offset = useRef(0)
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)

  useFrame((_, delta) => {
    offset.current = MathUtils.damp(offset.current, input.scroll, 4, Math.min(delta, 0.1))
    const t = offset.current
    curve.getPointAt(t, pos)
    curve.getPointAt(Math.min(1, t + 0.015), look)
    if (look.distanceToSquared(pos) < 1e-4) curve.getTangentAt(Math.min(t, 0.999), look).add(pos)

    // parallax kecil dari kursor
    if (!reducedMotion) pos.x += input.pointerX * 0.35
    if (!reducedMotion) pos.y += input.pointerY * 0.2
    if (size.width < size.height) {
      const k = Math.max(0.3, size.width / size.height)
      pos.x *= k
      look.x *= k
    }
    camera.position.copy(pos)
    camera.lookAt(look)

    // FOV melebar mendekati portal
    let near = 0
    for (let k = 0; k < PORTAL_COUNT; k++) near = Math.max(near, 1 - Math.min(1, Math.abs(pos.z - portalZ(k)) / 10))
    // layar potret: FOV vertikal lebih lebar agar portal tidak terpotong
    const aspect = size.width / size.height
    const baseFov = aspect < 1 ? MathUtils.lerp(50, 80, Math.min(1, (1 - aspect) / 0.5)) : 50
    camera.fov = MathUtils.lerp(camera.fov, baseFov + (reducedMotion ? 0 : near * 20), 0.1)
    camera.updateProjectionMatrix()

    const store = useJourney.getState()
    if (Math.abs(store.progress - t) > 0.0005) store.setProgress(t)
    let crossed = 0
    for (let k = 0; k < PORTAL_COUNT; k++) if (pos.z < portalZ(k)) crossed++
    if (crossed !== store.active) store.setActive(crossed)
  })
  return null
}
