/** Shared native-dialog viewer for the photo wall and the static gallery. */
export function openGallery(items, start = 0, initialLink = false) {
  document.querySelector('.photo-viewer')?.close()
  const dialog = document.createElement('dialog')
  dialog.className = 'photo-viewer'
  dialog.setAttribute('aria-label', 'Gallery photograph')
  dialog.innerHTML = `<div class="photo-viewer-toolbar"><span class="photo-viewer-count"></span><div><button type="button" data-share>Copy link</button><button type="button" data-close aria-label="Close photograph">Close ×</button></div></div><div class="photo-viewer-stage"><button type="button" data-prev aria-label="Previous photograph">←</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" data-next aria-label="Next photograph">→</button></div><p class="photo-viewer-status" role="status"></p>`
  const image=dialog.querySelector('img'),caption=dialog.querySelector('figcaption'),status=dialog.querySelector('[role=status]')
  const prev=dialog.querySelector('[data-prev]'),next=dialog.querySelector('[data-next]')
  const previousFocus=document.activeElement, overflow=document.body.style.overflow
  const oldURL=initialLink?location.pathname+location.search:location.href
  let index=start
  const update=()=>{
    const item=items[index]
    image.src=item.image;image.alt=item.title||'Gallery photograph'
    caption.textContent=item.caption||'';caption.hidden=!item.caption
    dialog.querySelector('.photo-viewer-count').textContent=`${String(index+1).padStart(2,'0')} / ${items.length}`
    prev.disabled=index===0;next.disabled=index===items.length-1;status.textContent=''
    if(location.pathname==='/gallery/'&&item.id)history.replaceState(history.state,'','#'+item.id)
  }
  const move=delta=>{index=Math.max(0,Math.min(items.length-1,index+delta));update()}
  prev.onclick=()=>move(-1);next.onclick=()=>move(1)
  dialog.querySelector('[data-close]').onclick=()=>dialog.close()
  dialog.querySelector('[data-share]').onclick=async()=>{
    const link=new URL('/gallery/#'+items[index].id,location.origin).href
    try{await navigator.clipboard.writeText(link);status.textContent='Link copied.'}catch{status.textContent=link}
  }
  dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1)}})
  dialog.onclick=event=>{if(event.target===dialog||event.target.classList.contains('photo-viewer-stage'))dialog.close()}
  let touch=null
  image.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true})
  image.addEventListener('touchmove',e=>{if(e.touches.length!==1)touch=null},{passive:true})
  image.addEventListener('touchcancel',()=>{touch=null},{passive:true})
  image.addEventListener('touchend',e=>{
    if(touch && e.changedTouches.length===1){
      const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y
      // A vertical scroll or a pinch must not change the photograph.
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5 && (window.visualViewport?.scale||1)<=1.05)move(dx<0?1:-1)
    }
    touch=null
  },{passive:true})
  dialog.addEventListener('close',()=>{document.body.style.overflow=overflow;if(location.pathname==='/gallery/')history.replaceState(history.state,'',oldURL);dialog.remove();previousFocus?.focus?.({preventScroll:true})},{once:true})
  document.body.append(dialog);document.body.style.overflow='hidden';update();dialog.showModal()
  dialog.querySelector('[data-close]').focus({preventScroll:true})
}
const figures=typeof document==='undefined'?[]:[...document.querySelectorAll('[data-gallery-photo]')]
if(figures.length){
 const photos=figures.map(f=>({id:f.id,image:f.querySelector('a').getAttribute('href'),title:f.querySelector('img').alt,caption:f.querySelector('figcaption')?.textContent||''}))
 figures.forEach((f,i)=>f.querySelector('a').addEventListener('click',event=>{event.preventDefault();openGallery(photos,i)}))
 const openLinkedPhoto=()=>{
  const selected=photos.findIndex(p=>'#'+p.id===location.hash)
  if(selected>=0&&!document.querySelector('.photo-viewer'))openGallery(photos,selected,true)
 }
 window.addEventListener('hashchange',openLinkedPhoto)
 openLinkedPhoto()
}
