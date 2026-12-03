// Usage: node tools/optimize-glb.mjs <in.glb> <out.glb> [sceneName]
// Hanya menyimpan scene bernama sceneName, lalu dedup/prune, kompres tekstur (webp) dan mesh (meshopt).
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup, prune, textureCompress, meshopt, weld, quantize } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'

const [input, output, keep] = process.argv.slice(2)
await MeshoptEncoder.ready
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })

const doc = await io.read(input)
const root = doc.getRoot()
if (keep) {
  const scenes = root.listScenes()
  const target = scenes.find((s) => s.getName() === keep)
  if (!target) throw new Error(`scene '${keep}' tidak ada: ${scenes.map((s) => s.getName())}`)
  root.setDefaultScene(target)
  scenes.filter((s) => s !== target).forEach((s) => s.dispose())
}
await doc.transform(
  prune(),
  dedup(),
  weld(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }),
  quantize({ quantizePosition: 14, quantizeTexcoord: 14, quantizeNormal: 10 }),
  meshopt({ encoder: MeshoptEncoder, level: 'high' }),
)
// webp harus bukan 'required' agar dipahami loader modern; three mendukungnya, jadi dibiarkan.
await io.write(output, doc)
console.log('ok', output)
