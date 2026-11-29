import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { galleryDir, captionsPath, readGallery } from './scripts/gallery-data.mjs'

const virtualGalleryId = 'virtual:gallery-items'
const resolvedGalleryId = `\0${virtualGalleryId}`

function galleryManifestPlugin() {
  return {
    name: 'gallery-manifest',
    resolveId(id: string) {
      return id === virtualGalleryId ? resolvedGalleryId : undefined
    },
    load(id: string) {
      return id === resolvedGalleryId ? `export default ${JSON.stringify(readGallery())}` : undefined
    },
    configureServer(server: { watcher: { on: (event: string, callback: (file: string) => void) => void }; moduleGraph: { getModuleById: (id: string) => unknown; invalidateModule: (module: unknown) => void }; ws: { send: (payload: { type: string; path: string }) => void } }) {
      const refresh = (file: string) => {
        if (!file.startsWith(galleryDir) && file !== captionsPath) return
        const module = server.moduleGraph.getModuleById(resolvedGalleryId)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload', path: '*' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
      server.watcher.on('change', refresh)
    },
  }
}

export default defineConfig({
  plugins: [react(), galleryManifestPlugin()],
  assetsInclude: ['**/*.glb'],
  // Standalone production hostname: jojo.entropyfield.com.
  base: '/',
})
