import { useEffect, useRef, useState } from 'react'
import { certificates } from './data'
import './certificates.css'

export default function Certificates() {
  const wrap = useRef(null), panel = useRef(null), dialog = useRef(null)
  const [active, setActive] = useState(0)
  const n = certificates.length

  const measure = () => {
    const box = wrap.current.getBoundingClientRect()
    const top = parseFloat(getComputedStyle(panel.current).top) || 0
    return { box, top, total: box.height - panel.current.offsetHeight }
  }

  // Scroll position decides which certificate is in front.
  useEffect(() => {
    if (n < 2) return
    const update = () => {
      const { box, top, total } = measure()
      const p = Math.min(1, Math.max(0, (top - box.top) / total))
      setActive(Math.round(p * (n - 1)))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update) }
  }, [n])

  const go = i => {
    if (i < 0 || i >= n || n < 2) return
    const { box, top, total } = measure()
    scrollTo({ top: scrollY + box.top - top + (total * i) / (n - 1), behavior: 'smooth' })
  }

  if (!n) return <p className="muted">Add your certificates in src/data.js.</p>
  const cert = certificates[active]

  return (
    <div ref={wrap} className="show" style={{ '--n': n }}>
      <div ref={panel} className="show-panel">
        <div className="show-dots">
          {certificates.map((c, i) => (
            <button key={c.title} className={i === active ? 'on' : ''} onClick={() => go(i)} aria-label={c.title} />
          ))}
        </div>

        <div className="show-info" key={cert.title}>
          <h3>{cert.title}</h3>
          <p>{cert.issuer}</p>
          <p className="show-count">{active + 1} of {n}</p>
          <button className="show-btn" onClick={() => dialog.current.showModal()}>View certificate</button>
        </div>

        <div className="show-side">
          <div className="show-cards">
            {certificates.map((c, i) => {
              const k = i - active
              return (
                <button key={c.title} className="show-card" tabIndex={k === 0 ? 0 : -1}
                  onClick={() => (k ? go(i) : dialog.current.showModal())} aria-label={c.title}
                  style={{
                    transform: k <= 0 ? `translateX(${k * 40}%)` : `translateX(${104 + (k - 1) * 45}%) scale(0.45)`,
                    opacity: k < 0 ? 0 : 1, pointerEvents: k < 0 ? 'none' : 'auto',
                  }}>
                  {c.image && <img src={c.image} alt="" />}
                  {!c.image && <span>{c.title}</span>}
                </button>
              )
            })}
          </div>
          <div className="show-arrows">
            <button onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous">←</button>
            <button onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Next">→</button>
          </div>
        </div>
      </div>

      <dialog ref={dialog} className="cert-view">
        {cert.image && <img src={cert.image} alt={cert.title} />}
        <p>{cert.title}, {cert.issuer}</p>
        {cert.link && <a href={cert.link} target="_blank" rel="noreferrer">Verify</a>}
        <button className="show-btn" onClick={() => dialog.current.close()}>Close</button>
      </dialog>
    </div>
  )
}