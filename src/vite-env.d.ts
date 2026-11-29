/// <reference types="vite/client" />

declare module '*.glb'
declare module '*.png'

declare module 'virtual:gallery-items' {
  const items: Array<{ id: string; file: string; image: string; title: string; caption: string }>
  export default items
}
