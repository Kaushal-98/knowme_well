// Spider web in the top-right corner of the screen.
const angles = [0, 18, 36, 54, 72, 90]
const rings = [45, 90, 140, 195, 250]
// A point at distance r from the corner, at the given angle
const at = (r, deg) => {
  const a = (deg * Math.PI) / 180
  return `${(300 - r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`
}

export default function Web() {
  const rays = angles.map(a => `M300 0L${at(290, a)}`).join('')
  // Each thread between two rays sags towards the corner
  const threads = rings.map(r => `M${at(r, 0)}` + angles.slice(1).map(a => `Q${at(r * 0.84, a - 9)} ${at(r, a)}`).join('')).join('')

  return (
    <svg aria-hidden="true" viewBox="0 0 300 300" fill="none" stroke="var(--muted)" strokeWidth="1.2"
      style={{ position: 'fixed', top: 0, right: 0, width: 'clamp(120px, 20vw, 150px)', opacity: 0.4, pointerEvents: 'none', zIndex: 9 }}>
      <path d={rays + threads} />
    </svg>
  )
}