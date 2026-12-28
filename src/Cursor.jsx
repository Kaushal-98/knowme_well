import { useEffect, useRef } from 'react'
import { me } from './data'

// Original pixel ninja. The normal mouse pointer stays visible.
const art = [
  '...kkkk...', '..kkkkkk..', '..ksssskk.', '..sessesk.', '..kkkkkk..',
  'rrrrrrrr..', 'r.kbbbbk..', '..sbyybs..', '...kkkk...', '..kk..kk..',
]
const colors = { k: '#3b4266', s: '#ffd9b3', e: '#111111', r: '#ff3b30', b: '#565f91', y: '#ffc83d' }

const draw = (rows, top) => rows.flatMap((row, j) => [...row].map((ch, i) =>
  colors[ch] && <rect key={`${i}-${j}`} x={i} y={j + top} width="1" height="1" fill={colors[ch]} />))

export default function Cursor() {
  const buddy = useRef(null), canvas = useRef(null)

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const c = canvas.current, g = c.getContext('2d')
    let x = 90, y = innerHeight * 0.6, bx = x, by = y, face = 1
    let frame, last = performance.now(), trail = []
    let moved = 0
    const WAIT = 350 // ms the mouse must rest before the buddy comes

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      c.width = innerWidth * dpr; c.height = innerHeight * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const move = e => { x = e.clientX; y = e.clientY; moved = performance.now() }

    // A jagged line through the points; "jitter" controls how wild it is.
    const bolt = (points, jitter, color, width) => {
      g.strokeStyle = color; g.lineWidth = width; g.beginPath()
      points.forEach((p, i) => {
        const j = i === 0 || i === points.length - 1 ? 0 : jitter
        const px = p.x + (Math.random() - 0.5) * j, py = p.y + (Math.random() - 0.5) * j
        i ? g.lineTo(px, py) : g.moveTo(px, py)
      })
      g.stroke()
    }

    const tick = now => {
      const dt = Math.min(now - last, 50); last = now
      // Same speed on 60Hz and 144Hz screens. Lower 55 = faster follow.
      const k = still ? 1 : 1 - Math.exp(-dt / 55)
      const tx = x + 20, ty = y + 16
      const go = now - moved > WAIT
      if (Math.abs(tx - bx) > 6) face = tx > bx ? 1 : -1
      const d = Math.hypot(tx - bx, ty - by)
      const running = go && !still && d > 4
      if (go && d > 0) {
        // Capped speed, so the run is long enough to see.
        const step = still ? d : Math.min(d * k, 0.6 * dt)
        bx += ((tx - bx) / d) * step; by += ((ty - by) / d) * step
      }
      buddy.current.dataset.pose = running ? (Math.floor(now / 90) % 2 ? 'a' : 'b') : 'stand'

      if (go && !still && Math.hypot(tx - bx, ty - by) > 3) trail.push({ x: bx, y: by, t: now })
      trail = trail.filter(p => now - p.t < 180)

      g.clearRect(0, 0, innerWidth, innerHeight)
      g.lineCap = g.lineJoin = 'round'
      if (trail.length > 1) {
        bolt(trail, 8, 'rgba(234,163,46,.18)', 5)
        bolt(trail, 7, '#ffd76a', 1.3)
      }
      buddy.current.style.transform = `translate3d(${bx - 16}px, ${by - 16 - (running ? Math.abs(Math.sin(now / 90)) * 4 : 0)}px, 0) scaleX(${face}) rotate(${running ? 12 : 0}deg)`
      frame = requestAnimationFrame(tick)
    }

    size()
    addEventListener('resize', size)
    addEventListener('pointermove', move, { passive: true })
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', size)
      removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <div className="cursor" aria-hidden="true">
      <canvas ref={canvas} />
      <style>{`
        .buddy .pose { display: none; }
        .buddy[data-pose='stand'] .stand, .buddy[data-pose='a'] .a, .buddy[data-pose='b'] .b { display: inline; }
      `}</style>
      <div ref={buddy} className="buddy" data-pose="stand">
        {me.buddy ? <img src={me.buddy} alt="" width="34" /> : (
          <svg viewBox="0 0 10 10" width="32" height="32" shapeRendering="crispEdges">
            {draw(art.slice(0, 9), 0)}
            <g className="pose stand">{draw(['..kk..kk..'], 9)}</g>
            <g className="pose a">{draw(['.kk....kk.'], 9)}</g>
            <g className="pose b">{draw(['....kk....'], 9)}</g>
          </svg>
        )}
      </div>
    </div>
  )
}