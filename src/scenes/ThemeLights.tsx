import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { PointLight } from 'three'
import { themeAtZ } from '../hooks/useWorldTheme'

/** Jumlah lampu konstan agar shader tidak dikompilasi ulang saat dunia berganti. */
export function ThemeLights() {
  const camera = useThree((s) => s.camera)
  const a = useRef<PointLight>(null)
  const b = useRef<PointLight>(null)
  useFrame(() => {
    const t = themeAtZ(camera.position.z)
    const z = camera.position.z
    a.current?.position.set(-3.5, 5, z - 4)
    b.current?.position.set(3.5, 5, z - 10)
    a.current?.color.copy(t.accent)
    b.current?.color.copy(t.accent).offsetHSL(0.5, 0, 0)
  })
  return (
    <>
      <ambientLight intensity={0.9} color="#8a7fc0" />
      <directionalLight position={[3, 10, 6]} intensity={0.6} color="#b8a8ff" />
      <pointLight ref={a} intensity={110} distance={32} decay={1.6} />
      <pointLight ref={b} intensity={90} distance={32} decay={1.6} />
    </>
  )
}
