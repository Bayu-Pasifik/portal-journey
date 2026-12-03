import { CatmullRomCurve3, Vector3 } from 'three'
import { PORTAL_COUNT, RAIL_Y, WORLDS, portalZ, worldZ } from './worlds'

export function buildRail() {
  const pts: Vector3[] = []
  WORLDS.forEach((_, i) => {
    const sx = i % 2 === 0 ? 2.2 : -2.2
    pts.push(new Vector3(sx, 1.8, worldZ(i) + 8))
    if (i < PORTAL_COUNT) pts.push(new Vector3(-sx * 0.6, 2.2, worldZ(i) - 4))
    if (i < PORTAL_COUNT) pts.push(new Vector3(0, RAIL_Y, portalZ(i)))
  })
  pts.push(new Vector3(0, RAIL_Y, worldZ(WORLDS.length - 1) - 6))
  return new CatmullRomCurve3(pts, false, 'centripetal')
}

/** Progres scroll (0..1) tempat tiap dunia dimulai, dicari dengan sampling kurva. */
export function worldStartProgress(): number[] {
  const curve = buildRail()
  const out: number[] = []
  const p = new Vector3()
  let cursor = 0
  const N = 4000
  for (let i = 0; i < WORLDS.length; i++) {
    if (i === 0) {
      out.push(0)
      continue
    }
    // dunia i "dimulai" saat portal i-1 ditembus
    const target = portalZ(i - 1)
    for (let k = cursor; k <= N; k++) {
      curve.getPointAt(k / N, p)
      if (p.z <= target) {
        out.push(k / N)
        cursor = k
        break
      }
    }
  }
  return out
}
