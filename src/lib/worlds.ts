export interface WorldTheme {
  dominant: string
  accent: string
  fog: string
  bloom: number
}

export interface WorldDef {
  id: string
  name: string
  tagline: string
  theme: WorldTheme
}

// MVP: 4 dunia (lihat docs/PLAN.md §11). Warna dari docs/DESIGN.md §2.
export const WORLDS: WorldDef[] = [
  { id: 'void-hub', name: 'Void Hub', tagline: 'Awal dari segala perjalanan.', theme: { dominant: '#120b26', accent: '#38e8ff', fog: '#0a0615', bloom: 0.6 } },
  { id: 'neon-district', name: 'Neon District', tagline: 'Kota yang tidak pernah tidur.', theme: { dominant: '#1a0a24', accent: '#ff2e93', fog: '#14061c', bloom: 1.1 } },
  { id: 'crystal-cavern', name: 'Crystal Cavern', tagline: 'Sunyi yang berpendar.', theme: { dominant: '#07242b', accent: '#5cf2d6', fog: '#041a20', bloom: 0.9 } },
  { id: 'final-gate', name: 'Final Gate', tagline: 'Pintu terakhir terbuka untukmu.', theme: { dominant: '#17120a', accent: '#ffd56b', fog: '#100c06', bloom: 0.55 } },
]

export const WORLD_SPACING = 40
export const PORTAL_OFFSET = 16 // jarak portal dari pusat dunia (ke arah -z)
export const PORTAL_Y = 4.2 // dasar cincin tepat di atas tanah (R = 4)
export const RAIL_Y = 2.5

export const worldZ = (i: number) => -i * WORLD_SPACING
export const portalZ = (i: number) => worldZ(i) - PORTAL_OFFSET
export const PORTAL_COUNT = WORLDS.length - 1
export const maskId = (portalIndex: number) => portalIndex + 1 // stencil ref 0 dipakai default, jadi mulai dari 1
