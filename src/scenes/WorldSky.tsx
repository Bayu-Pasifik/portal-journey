import { useTexture } from '@react-three/drei'
import { BackSide, MirroredRepeatWrapping, SRGBColorSpace } from 'three'
import { assetUrl } from '../lib/toon'

interface Props {
  color: string
  map?: string
  masked: boolean
  stencil: object
}

/** Kubah langit. Tidak menulis depth supaya langit dunia berikutnya bisa tampil lewat portal. */
export function WorldSky({ color, map, masked, stencil }: Props) {
  return (
    <mesh renderOrder={masked ? 1 : -1000}>
      <sphereGeometry args={[70, 48, 24]} />
      {map ? (
        <TexturedSky url={map} masked={masked} stencil={stencil} />
      ) : (
        <meshBasicMaterial color={color} side={BackSide} fog={false} depthWrite={false} {...(masked ? stencil : {})} />
      )}
    </mesh>
  )
}

function TexturedSky({ url, masked, stencil }: { url: string; masked: boolean; stencil: object }) {
  const tex = useTexture(assetUrl(url), (t) => {
    const x = Array.isArray(t) ? t[0] : t
    x.colorSpace = SRGBColorSpace
    x.wrapS = MirroredRepeatWrapping // tepi kiri-kanan tidak seamless; cermin menyembunyikan sambungan
    x.repeat.set(2, 1)
  })
  return <meshBasicMaterial map={tex} side={BackSide} fog={false} depthWrite={false} toneMapped={false} {...(masked ? stencil : {})} />
}
