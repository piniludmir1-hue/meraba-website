// Generate delivery copies from the two approved masters. Keep the source
// resolution, aspect ratio and composition unchanged for desktop and CMS edits.
const sharp = require('sharp')
const { mkdir, stat } = require('node:fs/promises')
const path = require('node:path')

async function prepare() {
  const root = path.join(__dirname, '..', 'public', 'brand', 'opening')
  const output = path.join(root, 'mobile')
  await mkdir(output, { recursive: true })
  for (const name of ['silver-burgundy', 'clear-teal']) {
    const input = path.join(root, name + '.webp')
    const original = await stat(input)
    for (const width of [1128, 1536]) {
      const target = path.join(output, name + '-' + width + '.webp')
      const info = await sharp(input)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 88, effort: 5, smartSubsample: true })
        .toFile(target)
      if (info.format !== 'webp' || info.width !== width ||
          info.height !== width * 2 / 3 || info.size >= original.size) {
        throw new Error('Unexpected opening image output: ' + path.basename(target))
      }
      console.log(path.basename(target), info.size, 'bytes')
    }
  }
}
prepare().catch(error => {
  console.error(error)
  process.exitCode = 1
})
