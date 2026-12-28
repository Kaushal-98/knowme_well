import { useEffect, useState } from 'react'

export default function GitHub({ user }) {
  const [days, setDays] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!user) return
    // Free public API that reads your GitHub contribution calendar.
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => setDays(d.contributions))
      .catch(() => setFailed(true))
  }, [user])

  if (!user) return <p className="muted">Add your GitHub username in src/data.js to show your activity.</p>
  if (failed) return <p className="muted">Activity could not load. <a href={`https://github.com/${user}`}>View it on GitHub</a></p>
  if (!days) return <p className="muted">Loading activity</p>

  const pad = new Date(days[0].date).getUTCDay()
  return (
    <>
      <p className="muted gh-head">
        <span>GitHub Activity - {days.reduce((n, d) => n + d.count, 0)} in the last year</span>
        <a href={`https://github.com/${user}`}>@{user}</a>
      </p>
      <div className="graph-wrap">
        <div className="weekdays"><span>Mon</span><span>Wed</span><span>Fri</span></div>
        <div className="graph">
        {Array.from({ length: pad }, (_, i) => <i key={i} className="pad" />)}
        {days.map(d => <i key={d.date} className={`l${d.level}`} title={`${d.count} on ${d.date}`} />)}
        </div>
      </div>
    </>
  )
}
