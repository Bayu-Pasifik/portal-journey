import { Canvas } from '@react-three/fiber'

export default function App() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
      <color attach="background" args={['#07070c']} />
      <mesh>
        <torusGeometry args={[1.2, 0.1, 16, 64]} />
        <meshBasicMaterial color="#38e8ff" />
      </mesh>
    </Canvas>
  )
}
