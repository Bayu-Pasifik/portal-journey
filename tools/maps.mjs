// Usage: node tools/maps.mjs <input.png> <out-prefix>
// Hasil: <prefix>_albedo.webp, <prefix>_normal.webp (dari luminansi sebagai height), <prefix>_rough.webp
import sharp from 'sharp'

const [input, prefix] = process.argv.slice(2)
const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h } = info
const lum = new Float32Array(w * h)
for (let i = 0; i < w * h; i++) lum[i] = (0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2]) / 255

const at = (x, y) => lum[((y + h) % h) * w + ((x + w) % w)] // wrap agar tetap tileable
const strength = 2.5
const normal = Buffer.alloc(w * h * 3)
const rough = Buffer.alloc(w * h)
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1))
    const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1))
    let nx = -dx * strength, ny = dy * strength, nz = 1
    const len = Math.hypot(nx, ny, nz)
    nx /= len; ny /= len; nz /= len
    const o = (y * w + x) * 3
    normal[o] = Math.round((nx * 0.5 + 0.5) * 255)
    normal[o + 1] = Math.round((ny * 0.5 + 0.5) * 255)
    normal[o + 2] = Math.round((nz * 0.5 + 0.5) * 255)
    rough[y * w + x] = Math.round(Math.min(1, 0.55 + (1 - at(x, y)) * 0.4) * 255)
  }
}
await sharp(input).removeAlpha().webp({ quality: 90 }).toFile(`${prefix}_albedo.webp`)
await sharp(normal, { raw: { width: w, height: h, channels: 3 } }).webp({ lossless: true }).toFile(`${prefix}_normal.webp`)
await sharp(rough, { raw: { width: w, height: h, channels: 1 } }).webp({ quality: 85 }).toFile(`${prefix}_rough.webp`)
console.log(prefix, w + 'x' + h)
