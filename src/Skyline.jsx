import { useEffect, useRef, useState } from 'react'
import { me } from './data'

const messages = ['morning! the build finally passed', 'welcome to my portfolio', 'one more bug, then sleep']
const H = 96, P = 3, HZ = 52 // height in pixels, pixel size, horizon line

const themes = {
  night: { haze: '#4a2b33', glow: '#a4533f', sun: '#f2a65a', far: '#76566a', front: ['#4b3a4d', '#38303f'], side: '#2c2533', roof: '#6a5261', win: '#26222d', road: '#6b4a50', ground: '#2b2633' },
  morning: { haze: '#5f9fc4', glow: '#ffd9a0', sun: '#fff3b0', far: '#9fb3c8', front: ['#d99a7c', '#b9877f'], side: '#8d6670', roof: '#f0c9a8', win: '#5b7d99', road: '#6d6a75', ground: '#a89a9a' },
}
// Original hooded hero, one character per pixel
const hero = ['....gggg....', '...gggggg...', '...gssssg...', '...gsessg...', '..ggssssgg..', '.ggddddddgg.', 'ggsddyyddsgg', 'g..dddddd..g', '...kk..kk...', '..kkk..kkk..']
const skin = { g: '#2e9e6b', s: '#ffd9b3', e: '#111', d: '#1f5f49', y: '#ffc83d', k: '#15151c' }

export default function Skyline() {
  const ref = useRef(null)
  const [mode, setMode] = useState('night')
  const [msg, setMsg] = useState(0)
  const [towerX, setTowerX] = useState(60)

  useEffect(() => {
    const id = setInterval(() => setMsg(m => (m + 1) % messages.length), 4000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const canvas = ref.current, g = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const c = themes[mode], night = mode === 'night'
    let W, layers, stars, lights, timer, shift = 0

    const box = (t, x, y, w, h, color) => { t.fillStyle = color; t.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
    const poly = (t, color, pts) => { t.fillStyle = color; t.beginPath(); pts.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.fill() }
    const layer = () => { const el = document.createElement('canvas'); el.width = W + 16; el.height = H; return [el, el.getContext('2d')] }

    const build = () => {
      W = Math.ceil(canvas.clientWidth / P)
      canvas.width = W; canvas.height = H
      let seed = 11
      const rand = n => (seed = (seed * 48271) % 2147483647) % n
      const vx = Math.round(W * 0.64), f = 70
      lights = []

      // Back layer: see-through sky, so the page colour shows and there is no hard edge
      const [back, b] = layer()
      const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
      const on = (x, y, amount) => (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16 < amount
      for (let y = 8; y < HZ + 6; y++) for (let x = 0; x < W + 16; x++) {
        const haze = Math.max(0, (y - 14) / (HZ - 14)) ** 1.6
        const glow = Math.max(0, 1 - Math.hypot(x - vx, (y - HZ) * 1.4) / 52)
        if (on(x, y, glow * 1.3)) box(b, x, y, 1, 1, c.glow)
        else if (on(x, y, haze * 0.9)) box(b, x, y, 1, 1, c.haze)
      }
      b.fillStyle = c.sun; b.beginPath(); b.arc(vx, HZ - 6, 12, 0, 7); b.fill()
      // Thin streak clouds
      for (let n = 0; n < Math.ceil(W / 110); n++) {
        const cx = n * 110 + rand(60), cy = 22 + rand(18)
        for (let row = 0; row < 4; row++)
          for (let x = row * 5; x < 46 - row * 3; x += 8) box(b, cx + x, cy + row * 2, 5 + rand(4), 1, c.glow)
      }
      for (let x = 0; x < W + 16; x += 11) { const h = 4 + rand(10); box(b, x, HZ - h, 11, h + 4, c.far) }
      box(b, W * 0.86, HZ - 24, 9, 24, c.far); box(b, W * 0.86 + 4, HZ - 36, 1, 12, c.far)

      // Middle layer: 3D city in one-point perspective
      const [city, m] = layer()
      box(m, 0, HZ + 2, W + 16, H, c.ground)
      const at = (X, Y, z) => [vx + (X * f) / z, HZ + ((1.7 - Y) * f) / z]
      poly(m, c.road, [at(-0.55, 0, 40), at(0.55, 0, 40), at(0.55, 0, 1.3), at(-0.55, 0, 1.3)])
      for (let z = 2; z < 20; z *= 1.25) poly(m, c.sun, [at(-0.03, 0, z * 1.1), at(0.03, 0, z * 1.1), at(0.03, 0, z), at(-0.03, 0, z)])
      for (let z = 18; z > 1.6; z /= 1.2) {
        for (const dir of [-1, 1]) {
          const count = Math.ceil((W * 0.7 * z) / f / 1.1)
          for (let k = count; k >= 0; k--) {
            const near = dir * (0.75 + k * 1.1), farX = near + dir * 0.85
            const h = 0.35 + rand(100) / 90, x1 = Math.min(near, farX), x2 = Math.max(near, farX)
            const d = z * 1.14
            poly(m, c.side, [at(near, 0, z), at(near, h, z), at(near, h, d), at(near, 0, d)])
            poly(m, c.roof, [at(x1, h, z), at(x2, h, z), at(x2, h, d), at(x1, h, d)])
            const [left, top] = at(x1, h, z), [right, bottom] = at(x2, 0, z)
            box(m, left, top, right - left, bottom - top, c.front[rand(2)])
            box(m, left, top, right - left, 1, c.roof)
            for (let y = top + 3; y < Math.min(bottom - 2, H); y += 5) for (let x = left + 2; x < right - 3; x += 5) {
              box(m, x, y, 2, 2, c.win)
              if (night && !rand(11) && x > 0 && x < W) lights.push([x, y, rand(100)])
            }
          }
        }
      }

      // Keep only windows that are not hidden behind a nearer building
      const px = m.getImageData(0, 0, W + 16, H).data
      const [wr, wg, wb] = [1, 3, 5].map(i => parseInt(c.win.slice(i, i + 2), 16))
      lights = lights.filter(([x, y]) => {
        const i = ((Math.round(y) + 1) * (W + 16) + Math.round(x) + 1) * 4
        return px[i] === wr && px[i + 1] === wg && px[i + 2] === wb
      })

      // Front layer: rooftop, water tower, hero
      const [front, r] = layer()
      const tx = Math.round(Math.max(30, W * 0.18)), edge = tx + 45
      poly(r, '#24222c', [[0, 80], [edge, 80], [edge + 30, H], [0, H]])
      poly(r, c.roof, [[0, 80], [edge, 80], [edge + 30, H], [edge + 27, H], [edge - 1, 82], [0, 82]])
      for (let x = 4; x < edge; x += 7) for (let y = 86; y < H; y += 5) box(r, x + rand(3), y, 1, 1, '#4a4555')
      const t = '#1c1a22'
      for (const dx of [-13, -5, 4, 12]) box(r, tx + dx, 68, 2, 12, t)
      box(r, tx - 16, 50, 32, 18, '#3a344c'); box(r, tx + 2, 50, 14, 18, '#7d6670')
      for (let x = -16; x <= 16; x += 5) box(r, tx + x, 50, 1, 18, t)
      for (let y = 55; y < 68; y += 5) box(r, tx - 16, y, 32, 1, t)
      for (let i = 0; i < 8; i++) box(r, tx - 3 - i * 2, 42 + i, 6 + i * 4, 1, i % 2 ? '#4a455c' : '#5d5772')
      box(r, tx - 19, 68, 38, 2, c.roof)
      if (!me.hero) hero.forEach((row, j) => [...row].forEach((ch, i) => skin[ch] && box(r, tx - 12 + i * 2, 24 + j * 2, 2, 2, skin[ch])))

      stars = Array.from({ length: Math.round(W / 6) }, () => [rand(W), rand(34), rand(100)])
      layers = [back, city, front]
      setTowerX(tx)
    }

    const draw = () => {
      const now = still ? 0 : Date.now()
      g.clearRect(0, 0, W, H)
      // Each layer moves a different amount with the mouse, which gives depth
      g.drawImage(layers[0], -8 + Math.round(shift * 2), 0)
      if (night) {
        for (const [x, y, p] of stars) if ((now / 600 + p) % 9 > 1) box(g, x, y, 1, 1, '#9a93a6')
      } else for (const [i, x] of [0.15, 0.45, 0.78].entries()) {
        const cx = (x * W + now / 400) % (W + 40) - 20
        box(g, cx, 14 + i * 8, 26, 4, '#fff'); box(g, cx + 6, 11 + i * 8, 13, 3, '#fff')
      }
      for (let i = 0; i < 7; i++) {
        const x = Math.floor((now / 90 + i * 31) % (W + 60)) - 30
        const y = 16 + (i % 4) * 6 + Math.round(Math.sin(now / 700 + i) * 2)
        const up = Math.floor(now / 220 + i) % 2 ? -1 : 1
        for (const [dx, dy] of [[0, 0], [-1, up], [-2, up], [1, up], [2, up]]) box(g, x + dx, y + dy, 1, 1, night ? '#d8d2de' : '#2b2a35')
      }
      const s = Math.round(shift * 4)
      g.drawImage(layers[1], -8 + s, 0)
      for (const [x, y, p] of lights) if ((now / 2500 + p) % 11 > 2) box(g, x - 8 + s, y, 2, 2, '#f4b65c')
      g.drawImage(layers[2], 0, 0)
    }

    const move = e => { if (!still) shift = e.clientX / innerWidth - 0.5 }
    const resize = () => { build(); draw() }
    resize()
    if (!still) timer = setInterval(draw, 80)
    addEventListener('resize', resize)
    addEventListener('pointermove', move)
    return () => { clearInterval(timer); removeEventListener('resize', resize); removeEventListener('pointermove', move) }
  }, [mode])

  return (
    <div className="skyline">
      <style>{`
        .skyline { position: relative; width: 100vw; margin-left: calc(50% - 50vw); z-index: 8; background: var(--bg); }
        .skyline canvas { display: block; width: 100%; height: ${H * P}px; image-rendering: pixelated; }
        .skyline-say { position: absolute; top: ${14 * P}px; max-width: min(280px, 55vw); padding: 10px 16px; background: #f3efe8; color: #18151c; border: 2px solid #18151c; box-shadow: 4px 4px 0 #d63a30; font: 700 15px/1.35 'Pixelify Sans', monospace; }
        .skyline-img { position: absolute; top: ${22 * P}px; width: ${22 * P}px; height: ${22 * P}px; object-fit: contain; image-rendering: pixelated; }
        .skyline-mode { position: absolute; right: 16px; bottom: 12px; width: 42px; height: 42px; justify-content: center; align-items: center; background: #16141c; color: #fff; border: 2px solid #4a455c; border-radius: 6px; font-size: 22px; }
      `}</style>
      <canvas ref={ref} role="img" aria-label="Pixel art city with flying birds" />
      {me.hero && <img className="skyline-img" src={me.hero} alt="" style={{ left: (towerX - 11) * P }} />}
      <p className="skyline-say" key={msg} style={{ left: (towerX + 15) * P }}>{messages[msg]}</p>
      <button className="skyline-mode" onClick={() => setMode(mode === 'night' ? 'morning' : 'night')}
        aria-label={mode === 'night' ? 'Switch to morning' : 'Switch to night'}>{mode === 'night' ? '☀' : '☾'}</button>
    </div>
  )
}