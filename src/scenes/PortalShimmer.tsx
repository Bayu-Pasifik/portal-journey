import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, ShaderMaterial } from 'three'

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const frag = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  // cincin riak merambat keluar + gelombang tepi bergerigi
  float ripple = sin(r * 22.0 - uTime * 3.2 + sin(a * 5.0 + uTime) * 0.6) * 0.5 + 0.5;
  float body = smoothstep(0.15, 1.0, r) * ripple * 0.16;
  float rim = smoothstep(0.78, 1.0, r) * (0.55 + 0.25 * sin(uTime * 2.0 + a * 3.0));
  float alpha = (body + rim) * (1.0 - smoothstep(0.985, 1.0, r));
  gl_FragColor = vec4(uColor * 1.6, alpha);
}`

/** Lapisan riak di atas bidang portal. Hanya efek tambahan; stencil mask tetap di Portal. */
export function PortalShimmer({ color, radius }: { color: string; radius: number }) {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: { uTime: { value: 0 }, uColor: { value: new Color(color) } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [color],
  )
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <mesh renderOrder={3} position-z={0.02} material={mat}>
      <circleGeometry args={[radius, 64]} />
    </mesh>
  )
}
