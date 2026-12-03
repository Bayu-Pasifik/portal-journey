export const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export type Quality = 'high' | 'medium' | 'low'
export const QUALITY_ORDER: Quality[] = ['high', 'medium', 'low']
/** Pengali jumlah partikel per tingkat kualitas. */
export const PARTICLE_FACTOR: Record<Quality, number> = { high: 1, medium: 0.5, low: 0.25 }
export const DPR: Record<Quality, [number, number]> = { high: [1, 1.5], medium: [1, 1.25], low: [1, 1] }

/** Tebakan awal: layar sentuh/sempit atau perangkat kecil mulai dari 'medium'. PerformanceMonitor menurunkan bila perlu. */
export function initialQuality(): Quality {
  if (typeof window === 'undefined') return 'high'
  const nav = navigator as Navigator & { deviceMemory?: number }
  const small = window.innerWidth < 760 || window.matchMedia('(pointer: coarse)').matches
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4
  return small || weak ? 'medium' : 'high'
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
