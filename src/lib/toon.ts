import { DataTexture, LinearFilter, NearestFilter, RedFormat, UnsignedByteType } from 'three'

/** Gradient map 4 tingkat untuk MeshToonMaterial. */
export const toonGradient = (() => {
  const t = new DataTexture(new Uint8Array([70, 140, 210, 255]), 4, 1, RedFormat, UnsignedByteType)
  t.minFilter = NearestFilter
  t.magFilter = NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
})()

export const assetUrl = (p: string) => `${import.meta.env.BASE_URL}${p}`
export { LinearFilter }
