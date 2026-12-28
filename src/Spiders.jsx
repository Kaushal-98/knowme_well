// Spiders hanging in the side margins. side, spot (0 to 1 across the margin), length, size, seconds.
const spiders = [
  ['left', 0.25, 180, 30, 7], ['left', 0.65, 330, 20, 9],
  ['right', 0.3, 260, 24, 8], ['right', 0.7, 120, 34, 11],
]

export default function Spiders() {
  return (
    <div className="spiders" aria-hidden="true">
      <style>{`
        .spiders { position: fixed; inset: 0; pointer-events: none; z-index: 8; overflow: hidden; color: var(--muted); }
        .spider { position: absolute; top: 0; display: flex; flex-direction: column; align-items: center; transform-origin: top; animation: hang ease-in-out infinite alternate; }
        .spider i { width: 1px; background: currentColor; opacity: .45; }
        .spider svg { margin-top: -4px; }
        @keyframes hang { from { translate: 0 -50px; rotate: 3deg; } to { translate: 0 40px; rotate: -3deg; } }
        @media (max-width: 1150px) { .spiders { display: none; } }
        @media (prefers-reduced-motion: reduce) { .spider { animation: none; } }
      `}</style>
      {spiders.map(([side, spot, length, size, seconds], n) => (
        <div key={n} className="spider" style={{ [side]: `calc((100% - 930px) / 2 * ${spot})`, animationDuration: `${seconds}s` }}>
          <i style={{ height: length }} />
          <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M17 17L9 11 6 3M16 20L7 18 2 12M16 23L7 26 3 34M17 25L11 32 11 38M23 17L31 11 34 3M24 20L33 18 38 12M24 23L33 26 37 34M23 25L29 32 29 38" />
            <circle cx="20" cy="15" r="4" fill="currentColor" />
            <ellipse cx="20" cy="25" rx="7" ry="8" fill="currentColor" />
            <path d="M18 14h.1M22 14h.1" stroke="#ff3b30" />
          </svg>
        </div>
      ))}
    </div>
  )
}