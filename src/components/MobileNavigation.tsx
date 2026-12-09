import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import useMobile from '../hooks/useMobile'

type Link = { label: string; href: string }

export default function MobileNavigation({ links, socials }: { links: Link[]; socials: Link[] }) {
  const mobile = useMobile()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const overflow = useRef('')
  const [scrolled, setScrolled] = useState(false)

  const close = () => dialog.current?.close()

  useEffect(() => {
    if (!mobile) close()
    return () => {
      if (dialog.current?.open) document.body.style.overflow = overflow.current
    }
  }, [mobile])

  useEffect(() => {
    if (!mobile) return
    const sync = () => setScrolled(window.scrollY > window.innerHeight * 0.68)
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [mobile])

  if (typeof document === 'undefined') return null

  return createPortal(
    <>
      <div className={`mobile-topbar${scrolled ? ' is-scrolled' : ''}`}>
        <a href="#" className="mobile-topbar__brand">
          Jojo
        </a>
        <button
          ref={trigger}
          type="button"
          className="mobile-topbar__trigger"
          aria-label="Open site index"
          aria-haspopup="dialog"
          onClick={() => {
            overflow.current = document.body.style.overflow
            dialog.current?.showModal()
            document.body.style.overflow = 'hidden'
          }}
        >
          <span>Index</span>
          <i className="mobile-topbar__lines" aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={dialog}
        className="mobile-index"
        aria-label="Site index"
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        onClose={() => {
          document.body.style.overflow = overflow.current
          trigger.current?.focus({ preventScroll: true })
        }}
      >
        <header>
          <span>Jojo</span>
          <button autoFocus type="button" onClick={close} aria-label="Close site index">
            Close
          </button>
        </header>
        <nav aria-label="Mobile site index">
          {links.map((link, index) => (
            <a key={link.href} href={link.href} onClick={close}>
              <small>0{index + 1}</small>
              <span>{link.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>
        <footer>
          {socials.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" onClick={close}>
              {link.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </footer>
      </dialog>
    </>,
    document.body,
  )
}
