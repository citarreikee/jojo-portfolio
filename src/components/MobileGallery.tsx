import { useRef, useState } from 'react'
import type { DriftWallItem } from './DriftWall'
// @ts-ignore Shared with the standalone, prerendered gallery.
import { openGallery } from '../../public/gallery-viewer.js'
import '../../public/gallery-viewer.css'

export default function MobileGallery({ items }: { items: DriftWallItem[] }) {
  const rail = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const preview = items.slice(0, 6)

  return (
    <div className="mobile-gallery">
      <div
        className="mobile-photo-rail"
        ref={rail}
        onScroll={() => {
          if (!rail.current) return
          const cards = [...rail.current.children] as HTMLElement[]
          if (!cards.length) return
          const origin = cards[0].offsetLeft
          const scrollLeft = rail.current.scrollLeft
          const closest = cards.reduce(
            (best, card, i) =>
              Math.abs(card.offsetLeft - origin - scrollLeft) <
              Math.abs(cards[best].offsetLeft - origin - scrollLeft)
                ? i
                : best,
            0,
          )
          setIndex(closest)
        }}
      >
        {preview.map((item, i) => (
          <figure key={item.id || item.image}>
            <button
              type="button"
              onClick={() => openGallery(items, i)}
              aria-label={`Open photograph ${i + 1}: ${item.title || 'Gallery'}`}
            >
              <img src={item.image} alt={item.title || ''} loading="lazy" decoding="async" />
            </button>
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <div className="mobile-gallery-meta">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(preview.length).padStart(2, '0')}
        </span>
        <a href="/gallery/">
          All photographs <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  )
}
