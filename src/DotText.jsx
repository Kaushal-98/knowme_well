import { useEffect, useRef } from 'react'

// Text drawn as dots that scatter away from the mouse and drift back.
export default function DotText({ text }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d')
    let dots = [], mx = -999, my = -999, frame, w, h
    const build = () => {
      w = c.clientWidth; h = c.clientHeight; c.width = w; c.height = h
      let size = 130
      do { g.font = `700 ${size}px Geist, sans-serif`; size -= 4 } while (g.measureText(text).width > w - 48 && size > 24)
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'
      g.fillText(text, w / 2, h / 2)
      const px = g.getImageData(0, 0, w, h).data
      dots = []
      for (let y = 2; y < h; y += 5) for (let x = 2; x < w; x += 5)
        if (px[(y * w + x) * 4 + 3] > 128) dots.push({ x, y, ox: x, oy: y })
    }
    const tick = () => {
      g.clearRect(0, 0, w, h)
      g.fillStyle = '#85858e'
      g.beginPath()
      for (const d of dots) {
        const dist = Math.hypot(d.x - mx, d.y - my)
        if (dist < 55 && dist > 0) { d.x += ((d.x - mx) / dist) * 6; d.y += ((d.y - my) / dist) * 6 }
        d.x += (d.ox - d.x) * 0.06; d.y += (d.oy - d.y) * 0.06
        g.moveTo(d.x + 1.7, d.y); g.arc(d.x, d.y, 1.7, 0, 7)
      }
      g.fill()
      frame = requestAnimationFrame(tick)
    }
    const move = e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top }
    document.fonts.ready.then(() => { build(); tick() })
    addEventListener('pointermove', move)
    addEventListener('resize', build)
    return () => { cancelAnimationFrame(frame); frame = 0; removeEventListener('pointermove', move); removeEventListener('resize', build) }
  }, [text])
  return <canvas ref={ref} className="dots" role="img" aria-label={text} />
}
