import { useEffect, useRef, useState } from 'react'
import { hasUnitsChoice, setUnits } from './units.js'

export default function UnitsPrompt() {
  const [open, setOpen] = useState(() => !hasUnitsChoice())
  const first = useRef(null)
  const last = useRef(null)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    first.current?.focus()
    const onKey = (e) => {
      if (e.key !== 'Tab' || !first.current || !last.current) return
      if (e.shiftKey && document.activeElement === first.current) {
        e.preventDefault()
        last.current.focus()
      } else if (!e.shiftKey && document.activeElement === last.current) {
        e.preventDefault()
        first.current.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!open) return null

  const choose = (u) => {
    setUnits(u)
    setOpen(false)
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-night/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="units-prompt-title"
        aria-describedby="units-prompt-desc"
        className="w-full max-w-md border-t-4 border-highlight bg-white p-6 text-ink shadow-2xl sm:p-8"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-brand">OPEL Tools</p>
        <h2 id="units-prompt-title" className="mt-3 font-display text-4xl uppercase leading-none">
          How should we show measurements?
        </h2>
        <p id="units-prompt-desc" className="mt-4 text-sm leading-relaxed text-ink-muted">
          Specifications can be shown in US units (inches, pounds) or metric (millimetres, kilograms). You can change this anytime from the header.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            ref={first}
            type="button"
            onClick={() => choose('us')}
            className="bg-highlight px-4 py-3 text-sm font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
          >
            US
          </button>
          <button
            ref={last}
            type="button"
            onClick={() => choose('metric')}
            className="bg-night px-4 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-brand"
          >
            Metric
          </button>
        </div>
      </div>
    </div>
  )
}
