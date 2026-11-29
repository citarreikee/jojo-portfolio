import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

export const galleryDir = path.resolve('public/assets/gallery')
export const captionsPath = path.resolve('content/gallery.json')
export function readGallery() {
  const captions = JSON.parse(fs.readFileSync(captionsPath, 'utf8'))
  return fs.readdirSync(galleryDir)
    .filter(file => /\.(png|jpe?g|webp|avif|gif)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((file, index) => ({
      id: `photo-${createHash('sha256').update(file).digest('hex').slice(0, 12)}`,
      file,
      title: `Gallery photograph ${index + 1}`,
      caption: typeof captions[file] === 'string' ? captions[file].trim() : '',
      image: fs.existsSync(path.join(galleryDir, 'webp', `${file}.webp`))
        ? `/assets/gallery/webp/${encodeURIComponent(file)}.webp`
        : `/assets/gallery/${encodeURIComponent(file)}`,
    }))
}
