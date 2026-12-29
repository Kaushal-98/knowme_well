import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Github, Linkedin, Twitter, Mail, FileText, Sun, Moon, MapPin, Quote, Menu, ChevronDown } from 'lucide-react'
import { me, projects, experience, education, skills, friends } from './data'
import Cursor from './Cursor'
import GitHub from './GitHub'
import DotText from './DotText'
import Web from './Web'
import Ninja from './Ninja'
import Certificates from './Certificates'
import Skyline from './Skyline'
import './style.css'

const links = [
  ['GitHub', me.github && `https://github.com/${me.github}`, Github],
  ['LinkedIn', me.linkedin, Linkedin],
  ['Twitter', me.twitter, Twitter],
  ['Email', me.email && `mailto:${me.email}`, Mail],
  ['Resume', me.resume, FileText],
].filter(l => l[1])

const chip = ([label, href, Icon]) => (
  <a key={label} className="chip" href={href} target="_blank" rel="noreferrer"><Icon size={16} />{label}</a>
)

const Section = ({ id, title, children }) => (
  <section id={id}>
    <h2>{title}</h2>
    <div className="body">{children}</div>
  </section>
)

const Entry = ({ title, place, when, text }) => (
  <article className="entry">
    <div><h3>{title}</h3><p className="muted">{place}</p></div>
    <span className="muted">{when}</span>
    {text && <p className="wide">{text}</p>}
  </article>
)

function App() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') || 'dark' } catch { return 'dark' }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* storage blocked */ }
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      setTheme(next)
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || still) return apply()

    document.startViewTransition(apply).ready.then(() => {
      // A circle that grows from the top-right corner until it covers the screen.
      const end = Math.hypot(innerWidth, innerHeight)
      document.documentElement.animate(
        { clipPath: [`circle(0px at 100% 0)`, `circle(${end}px at 100% 0)`] },
        { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <div className="frame">
      <Cursor />
      <Web />
      <nav>
        <a href="#top" className="brand">{me.name.split(' ')[0]} <Ninja /></a>
        <a href="#top" className="home">Home</a>
        <a href="#projects">Projects</a>
        <a href="#experience">Experience</a>
        <details>
          <summary>More <ChevronDown size={14} /></summary>
          <div><a href="#education">Education</a><a href="#skills">Skills</a><a href="#certificates">Certificates</a></div>
        </details>
        <button aria-label="Switch theme" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </nav>

      {/\.(mp4|webm)$/i.test(me.banner) ? (
        <div id="top" className="banner">
          <video src={me.banner} autoPlay muted loop playsInline />
        </div>
      ) : (
        <div id="top" className="banner" style={{ backgroundImage: `url(${me.banner || '/banner.svg'})` }} />
      )}

      <header>
        <div className="avatar">
          {me.photo ? <img src={me.photo} alt={me.name} /> : me.name.split(' ').map(w => w[0]).join('')}
        </div>
        <div>
          <h1>{me.name} <Ninja /></h1>
          <p className="muted">{me.role}</p>
          <p className="muted place"><MapPin size={13} /> {me.location}</p>
        </div>
      </header>

      <main>
        <div className="body intro">
          <p>{me.bio}</p>
          <div className="chips">
            {links.slice(0, 3).map(chip)}
            {links.length > 3 && (
              <details className="more">
                <summary className="chip"><Menu size={14} />More <ChevronDown size={14} /></summary>
                <div className="chips">{links.slice(3).map(chip)}</div>
              </details>
            )}
          </div>
        </div>

        <section><div className="body"><GitHub user={me.github} /></div></section>

        <Section id="projects" title="Projects">
          {projects.map(p => (
            <article className="entry" key={p.name}>
              <h3>{p.name}</h3>
              <span className="actions">
                {p.live && <a href={p.live}>Live site</a>}
                {p.code && <a href={p.code}>Source code</a>}
              </span>
              <p className="wide">{p.text}</p>
              <div className="chips wide">{p.tags.map(t => <span className="chip" key={t}>{t}</span>)}</div>
            </article>
          ))}
        </Section>

        <Section id="experience" title="Experience">{experience.map(e => <Entry key={e.title} {...e} />)}</Section>
        <Section id="education" title="Education">{education.map(e => <Entry key={e.title} {...e} />)}</Section>
        <Section id="skills" title="Skills & Technologies">
          <div className="chips">{skills.map(s => <span className="chip" key={s}>{s}</span>)}</div>
        </Section>
        <section className="quote">
          <Quote size={40} fill="currentColor" aria-hidden="true" />
          <blockquote>“{me.quote}”</blockquote>
          <p>{me.name.split(' ')[0]}</p>
        </section>
        <section><DotText text={me.github || me.name.split(' ')[0].toLowerCase()} /></section>
        <Section id="certificates" title="Certificates"><Certificates /></Section>
      </main>

      <footer>
        <div className="foot">
          <span className="muted">© {new Date().getFullYear()} Portfolio.</span>
          <span className="icons">
            {links.map(([label, href, Icon]) => <a key={label} href={href} aria-label={label}><Icon size={18} /></a>)}
          </span>
        </div>
        {friends.length > 0 && (
          <div className="friends">
            <span className="muted">Friends</span>
            <span>{friends.map(f => <a key={f.name} href={f.url} title={f.name}><img src={f.photo} alt={f.name} /></a>)}</span>
          </div>
        )}
      </footer>
      <Skyline />
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)