import { createServer } from 'node:http'
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { randomUUID, createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readGallery, captionsPath } from './gallery-data.mjs'
import { publishGallery } from './gallery-publish.mjs'

const token = randomUUID()
const port = Number(process.env.GALLERY_EDITOR_PORT || 5191)
const origin = `http://127.0.0.1:${port}`
const exec = promisify(execFile)
let uploading = false
let publication = { running: false, state: 'idle', message: '' }
const reply = (res, value, status=200) => { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(value)) }
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.headers.host !== `127.0.0.1:${port}`) { res.writeHead(403).end(); return }
  const url = new URL(req.url, origin)
  try {
    if (req.method === 'POST') {
      if (req.headers.origin !== origin || req.headers['x-editor-token'] !== token) { res.writeHead(403).end(); return }
      if (publication.running || uploading) { reply(res,{error:'An upload or publication is in progress. Please wait.'},409); return }
    }
    if (req.method === 'GET' && url.pathname === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(readFileSync(new URL('./gallery-editor.html', import.meta.url), 'utf8').replace('__TOKEN__', token))
    } else if (req.method === 'GET' && url.pathname === '/photos') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify(readGallery()))
    } else if (req.method === 'GET' && url.pathname.startsWith('/assets/gallery/')) {
      // Serve only known manifest images, never an arbitrary requested file path.
      const photo = readGallery().find(item => item.image === url.pathname)
      if (!photo) { res.writeHead(404).end(); return }
      res.setHeader('Content-Type', photo.image.endsWith('.webp') ? 'image/webp' : /\.png$/i.test(photo.image) ? 'image/png' : 'image/jpeg')
      res.end(readFileSync(`public${decodeURIComponent(photo.image)}`))
    } else if (req.method === 'GET' && url.pathname === '/publication') {
      reply(res,publication)
    } else if (req.method === 'POST' && url.pathname === '/publish') {
      publication={running:true,state:'running',message:'Preparing publication…'}
      reply(res,publication,202)
      publishGallery(message=>{publication.message=message})
        .then(revision=>{publication={running:false,state:'success',message:`Published successfully · ${revision.slice(0,7)}`}})
        .catch(error=>{publication={running:false,state:'error',message:error.message}})
    } else if (req.method === 'POST' && url.pathname === '/upload') {
      uploading=true
      let temp, output
      try {
        const name=path.basename(url.searchParams.get('name')||'photo.jpg')
        if(!/\.(jpe?g|png|webp|avif)$/i.test(name)) { reply(res,{error:'Choose JPG, PNG, WebP or AVIF photographs.'},400); return }
        const chunks=[];let size=0
        for await(const chunk of req) { size+=chunk.length;if(size>30*1024*1024){reply(res,{error:'Each photograph must be under 30 MB.'},413);return}chunks.push(chunk) }
        const data=Buffer.concat(chunks), hash=createHash('sha256').update(data).digest('hex').slice(0,20)
        const file=`photo-${hash}.webp`, destination=path.resolve('public/assets/gallery',file)
        if(existsSync(destination)){reply(res,{file,duplicate:true});return}
        const originals=path.resolve('work/gallery-originals');mkdirSync(originals,{recursive:true})
        temp=path.join(originals,`${hash}.upload`);output=path.join(originals,`${hash}.webp.tmp`)
        writeFileSync(temp,data)
        try { await exec('python3',[fileURLToPath(new URL('./import-gallery.py',import.meta.url)),temp,output],{timeout:60000}) }
        catch { reply(res,{error:'This image could not be converted. Try exporting it as a JPG or PNG.'},400);return }
        renameSync(temp,path.join(originals,`${hash}-${name}`));temp=null
        renameSync(output,destination);output=null
        const captions=JSON.parse(readFileSync(captionsPath,'utf8'));captions[file]=''
        writeFileSync(`${captionsPath}.tmp`,JSON.stringify(captions,null,2)+'\n');renameSync(`${captionsPath}.tmp`,captionsPath)
        reply(res,{file,originalBytes:size,webpBytes:readFileSync(destination).length})
      } finally { if(temp)rmSync(temp,{force:true});if(output)rmSync(output,{force:true});uploading=false }
    } else if (req.method === 'POST' && url.pathname === '/caption') {
      if (req.headers.origin !== origin || req.headers['x-editor-token'] !== token) { res.writeHead(403).end(); return }
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (Buffer.byteLength(body) > 8192) { res.writeHead(413).end(); return }
      }
      const { file, caption } = JSON.parse(body)
      if (!readGallery().some(photo => photo.file === file) || typeof caption !== 'string' || caption.length > 600) { res.writeHead(400).end('Invalid caption'); return }
      const captions = JSON.parse(readFileSync(captionsPath, 'utf8'))
      captions[file] = caption.trim()
      writeFileSync(`${captionsPath}.tmp`, JSON.stringify(captions, null, 2) + '\n')
      renameSync(`${captionsPath}.tmp`, captionsPath)
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ caption: captions[file] }))
    } else { res.writeHead(404).end() }
  } catch (error) {
    res.writeHead(500).end('Could not complete request. Your saved captions are unchanged unless saving completed.')
    console.error(error.message)
  }
}).listen(port, '127.0.0.1', () => console.log(`Gallery editor: ${origin}`))
