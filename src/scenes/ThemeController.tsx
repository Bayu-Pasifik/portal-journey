import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, Fog } from 'three'
import { themeAtZ } from '../hooks/useWorldTheme'

/** Menerapkan tema terinterpolasi ke fog/latar dan mengembalikan intensitas bloom lewat callback. */
export function ThemeController({ onBloom }: { onBloom: (v: number) => void }) {
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)

  useEffect(() => {
    scene.background = new Color('#07070c')
    scene.fog = new Fog('#0a0615', 8, 55)
    return () => {
      scene.background = null
      scene.fog = null
    }
  }, [scene])

  useFrame(() => {
    const t = themeAtZ(camera.position.z)
    ;(scene.background as Color).copy(t.dominant)
    const fog = scene.fog as Fog
    fog.color.copy(t.fog)
    onBloom(t.bloom)
  })
  return null
}
