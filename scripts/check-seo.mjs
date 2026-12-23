import assert from 'node:assert/strict'
import {readFile,access} from 'node:fs/promises'
import {readGallery} from './gallery-data.mjs'
const sitemap=await readFile('dist/sitemap.xml','utf8')
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
assert.equal(urls.length,10)
for(const url of urls){
 const path=new URL(url).pathname
 const html=await readFile(`dist${path}index.html`,'utf8')
 assert.ok(html.includes(`<link rel="canonical" href="${url}"`),`canonical: ${url}`)
 assert.ok(!html.includes('noindex'),`indexability: ${url}`)
 assert.ok(html.includes('<h1'),`heading: ${url}`)
 assert.ok(!/Show review notes|REVIEW NOTE|revision-toggle/.test(html),'review UI removed')
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]))
 assert.ok(schemas.length,`structured data: ${url}`)
 for(const [,target] of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){
  await access('dist'+decodeURIComponent(target)+(target.endsWith('/')?'index.html':''))
 }
}
const home=await readFile('dist/index.html','utf8')
assert.ok(home.includes('I build AI that reaches beyond the screen'))
assert.ok(home.includes('mailto:citarreikee@gmail.com'))
assert.ok(home.includes('/notes/'))
const robots=await readFile('dist/robots.txt','utf8')
assert.ok(robots.includes('Sitemap: https://jojo.entropyfield.com/sitemap.xml'))
const galleryHtml=await readFile('dist/gallery/index.html','utf8')
const gallerySchema=JSON.parse(galleryHtml.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
const gallery=readGallery()
assert.equal(gallerySchema.mainEntity.length,gallery.length)
assert.equal((galleryHtml.match(/<figcaption>/g)||[]).length,gallery.filter(p=>p.caption).length)
const llms=await readFile('dist/llms.txt','utf8')
for(const p of gallery){
 const image=gallerySchema.mainEntity.find(i=>i.url.endsWith('#'+p.id))
 assert.equal(image.caption,p.caption||undefined)
 if(p.caption)assert.ok(llms.includes(p.caption.replace(/\s+/g,' ')))
}
assert.ok(home.includes('href="/gallery/"'))
console.log('SEO checks passed: 10 static pages, gallery captions/schema, canonical URLs, indexability, local links and no review controls.')
