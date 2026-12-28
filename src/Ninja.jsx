import { me } from './data'

const art = [
  '...kkkk...', '..kkkkkk..', '..ksssskk.', '..sessesk.', '..kkkkkk..',
  'rrrrrrrr..', 'r.kbbbbk..', '..sbyybs..', '...kkkk...', '..kk..kk..',
]
const colors = { k: '#3b4266', s: '#ffd9b3', e: '#111111', r: '#ff3b30', b: '#565f91', y: '#ffc83d' }

// Character shown after your name. Uses your own image if `buddy` is set in data.js.
export default function Ninja() {
  if (me.nameChar) return <img className="name-char" src={me.nameChar} alt="" />
  return (
    <svg className="name-char" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      {art.flatMap((row, j) => [...row].map((c, i) =>
        colors[c] && <rect key={`${i}-${j}`} x={i} y={j} width="1" height="1" fill={colors[c]} />))}
    </svg>
  )
}