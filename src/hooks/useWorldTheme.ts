import { Color } from 'three'
import { PORTAL_COUNT, WORLDS, portalZ, type WorldTheme } from '../lib/worlds'

const WINDOW = 12 // setengah lebar zona transisi di sekitar portal
const smooth = (x: number) => x * x * (3 - 2 * x)

export interface BlendedTheme {
  dominant: Color
  accent: Color
  fog: Color
  bloom: number
}

const scratch: BlendedTheme = { dominant: new Color(), accent: new Color(), fog: new Color(), bloom: 0 }
const tmp = new Color()

const apply = (out: BlendedTheme, t: WorldTheme, f: number) => {
  out.dominant.lerp(tmp.set(t.dominant), f)
  out.accent.lerp(tmp.set(t.accent), f)
  out.fog.lerp(tmp.set(t.fog), f)
  out.bloom += (t.bloom - out.bloom) * f
}

/** Tema yang diinterpolasi berdasarkan posisi z kamera. Tidak mengalokasi per frame. */
export function themeAtZ(z: number, out: BlendedTheme = scratch): BlendedTheme {
  const first = WORLDS[0].theme
  out.dominant.set(first.dominant)
  out.accent.set(first.accent)
  out.fog.set(first.fog)
  out.bloom = first.bloom
  for (let k = 0; k < PORTAL_COUNT; k++) {
    const u = Math.min(1, Math.max(0, (portalZ(k) + WINDOW - z) / (WINDOW * 2)))
    if (u > 0) apply(out, WORLDS[k + 1].theme, smooth(u))
  }
  return out
}
