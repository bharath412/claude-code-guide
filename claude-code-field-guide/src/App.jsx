import { useEffect, useState } from 'react'
import {
  Aperture, BookOpen, ChevronDown, CircleHelp, Command, Cpu, Focus, FolderTree,
  GitBranch, Layers3, Menu, Moon, Network, Play, Search, SlidersHorizontal, Sun,
  Terminal, Type, Zap,
} from 'lucide-react'
import { motion, MotionConfig, useReducedMotion, useSpring } from 'motion/react'
import { chapters } from './content.js'
import { Lab } from './Labs.jsx'
import { ModelLab } from './ModelLab.jsx'
import { Code, CommandLibrary, Faq, Glossary, Inline, SearchDialog } from './Reference.jsx'

const chapterIcons = [Cpu, Layers3, FolderTree, Type, Terminal, SlidersHorizontal, Network, Zap, GitBranch, Command, CircleHelp]
const modules = [
  { title: 'Set the foundation', icon: Layers3, range: [0, 3] },
  { title: 'Work the session', icon: Terminal, range: [3, 6] },
  { title: 'Build a workflow', icon: GitBranch, range: [6, 9] },
]
const chapterLabel = (index) => String(index + 1).padStart(2, '0')

function Brand() {
  return (
    <a className="brand" href="#top">
      <img className="brand-mark" src="/mark.svg" width="34" height="34" alt="" />
      <span><strong>Claude Code</strong>{' '}<small>FIELD GUIDE</small></span>
    </a>
  )
}

function storePreference(name, value) {
  try { localStorage.setItem(`field-guide-${name}`, value) } catch {}
}

function useReadingProgress() {
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(null)

  useEffect(() => {
    let frame = 0
    const sections = chapters.map(({ id }) => document.getElementById(id))
    const header = document.querySelector('.topbar')
    const refresh = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.round(Math.min(100, Math.max(0, window.scrollY / max * 100))) : 0)
      const line = (header?.getBoundingClientRect().height ?? 68) + 116
      let current = null
      for (const section of sections) {
        if (section?.getBoundingClientRect().top > line) break
        if (section) current = section.id
      }
      setActive(current)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(refresh) }
    const resize = new ResizeObserver(queue)
    resize.observe(document.body)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    queue()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  return { progress, active }
}

function Header({ progress, onSearch }) {
  const [theme, setTheme] = useState('dark')
  const [size, setSize] = useState('standard')
  const [focus, setFocus] = useState(false)

  useEffect(() => {
    const root = document.documentElement.dataset
    setTheme(root.theme || 'dark')
    setSize(root.size || 'standard')
    setFocus(root.focus === 'true')
  }, [])

  const preferences = (name, value, update) => {
    update(value)
    document.documentElement.dataset[name] = value
    storePreference(name, value)
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <nav className="header-links" aria-label="Primary">
          <a href="#curriculum">Chapters</a>
          <a href="#commands">Commands</a>
          <a href="#glossary">Glossary</a>
        </nav>
        <div className="header-tools">
          <button type="button" className="search-trigger requires-js" onClick={onSearch} aria-keyshortcuts="Control+k Meta+k">
            <Search size={16} aria-hidden="true" /> <span className="search-label">Search<span className="sr-only"> field guide</span></span> <kbd aria-hidden="true">⌘ K</kbd>
          </button>
          <button type="button" className="icon-button theme-trigger requires-js" onClick={() => preferences('theme', theme === 'dark' ? 'light' : 'dark', setTheme)} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <details className="reader-settings requires-js">
            <summary className="icon-button" aria-label="Reading settings" title="Reading settings"><Type size={18} aria-hidden="true" /></summary>
            <div className="settings-panel">
              <fieldset>
                <legend>Text size</legend>
                <div className="size-options">
                  {[['small', 'Small'], ['standard', 'Standard'], ['large', 'Large']].map(([value, label]) => (
                    <label key={value}>
                      <input type="radio" name="text-size" value={value} checked={size === value} onChange={() => preferences('size', value, setSize)} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="button" className="focus-toggle" aria-pressed={focus} onClick={() => preferences('focus', !focus, setFocus)}>
                <Focus size={17} aria-hidden="true" /> Focus reading <span>{focus ? 'On' : 'Off'}</span>
              </button>
            </div>
          </details>
        </div>
      </div>
      <div className="top-progress requires-js" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
    </header>
  )
}

function Hero() {
  const reducedMotion = useReducedMotion()
  const x = useSpring(0, { stiffness: 125, damping: 28 })
  const y = useSpring(0, { stiffness: 125, damping: 28 })

  function shiftArtwork(event) {
    if (reducedMotion || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 18)
    y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 14)
  }

  return (
    <section className="hero" aria-labelledby="hero-title" onPointerMove={shiftArtwork} onPointerLeave={() => { x.set(0); y.set(0) }}>
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-kicker"><span /> INTERACTIVE MASTERCLASS</p>
          <h1 id="hero-title">Claude Code<br />Field Guide<span>.</span></h1>
          <p className="hero-deck">Choose a model, shape its context, and give it a task you can verify. Practice each step in interactive labs.</p>
          <div className="hero-actions">
            <a className="button primary" href="#models"><Play size={16} aria-hidden="true" /> Start learning</a>
            <a className="button secondary" href="#commands"><Terminal size={17} aria-hidden="true" /> Browse commands</a>
          </div>
        </div>
        <div className="hero-stage" aria-hidden="true">
          <motion.picture style={{ x, y }}>
            <source media="(max-width: 680px)" srcSet="/hero-small.webp" />
            <img src="/hero.webp" alt="" width="1440" height="960" fetchPriority="high" />
          </motion.picture>
          <span className="hero-corner corner-tl" /><span className="hero-corner corner-tr" />
          <span className="hero-corner corner-bl" /><span className="hero-corner corner-br" />
          <span className="stage-caption"><span /> MODEL <i /> CONTEXT <i /> INTENT</span>
        </div>
      </div>
      <div className="hero-footer">
        <span><BookOpen size={15} aria-hidden="true" /> 11 CHAPTERS</span>
        <span><Aperture size={15} aria-hidden="true" /> 9 HANDS-ON LABS</span>
        <a href="#curriculum">Explore the curriculum <ChevronDown size={15} aria-hidden="true" /></a>
      </div>
    </section>
  )
}

function Contents({ progress, active }) {
  const links = chapters.map((chapter, index) => {
    const Icon = chapterIcons[index]
    return (
      <li key={chapter.id}>
        <a href={`#${chapter.id}`} aria-current={active === chapter.id ? 'location' : undefined} onClick={(event) => {
          const menu = event.currentTarget.closest('details')
          if (menu) menu.open = false
        }}>
          <Icon size={15} aria-hidden="true" /><span>{chapter.label}</span>
          <small>{chapterLabel(index)}</small>
        </a>
      </li>
    )
  })

  return (
    <aside className="contents" aria-label="Table of contents">
      <nav className="desktop-contents" aria-label="Chapters">
        <div className="contents-heading"><BookOpen size={15} aria-hidden="true" /> CHAPTERS</div>
        <ol>{links}</ol>
        <div className="rail-progress requires-js">
          <label htmlFor="reading-progress">Reading progress <strong aria-hidden="true">{progress}%</strong></label>
          <progress id="reading-progress" max="100" value={progress} />
        </div>
      </nav>
      <details className="mobile-contents">
        <summary><Menu size={17} aria-hidden="true" /> {chapters.find((chapter) => chapter.id === active)?.label || 'All chapters'} <ChevronDown size={16} aria-hidden="true" /></summary>
        <nav aria-label="Chapters on mobile"><ol>{links}</ol><a className="mobile-glossary" href="#glossary" onClick={(event) => { event.currentTarget.closest('details').open = false }}>Glossary</a></nav>
      </details>
    </aside>
  )
}

function Curriculum() {
  return (
    <section id="curriculum" className="curriculum" aria-labelledby="curriculum-heading" tabIndex={-1}>
      <h2 id="curriculum-heading">The curriculum</h2>
      <p>Follow the path from your first model choice to a repeatable development workflow.</p>
      <div className="course-map">
        {modules.map(({ title, icon: Icon, range }) => (
          <section key={title} className="map-unit">
            <div className="map-title"><Icon size={19} aria-hidden="true" /><h3>{title}</h3></div>
            <ol start={range[0] + 1}>
              {chapters.slice(...range).map((chapter, index) => (
                <li key={chapter.id}><a href={`#${chapter.id}`}><span>{chapterLabel(index + range[0])}</span>{chapter.label}</a></li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </section>
  )
}

function LessonSection({ section }) {
  return (
    <div className="lesson-section">
      <h3>{section.heading}</h3>
      {section.body.map((paragraph, index) => <p key={index}><Inline text={paragraph} /></p>)}
      {section.code && <Code text={section.code} language={section.language} />}
    </div>
  )
}

function Chapter({ chapter, index }) {
  const Icon = chapterIcons[index]
  const [firstSection, ...additional] = chapter.sections
  const hasLab = index < 9
  return (
    <section className="chapter" id={chapter.id} aria-labelledby={`heading-${chapter.id}`} tabIndex={-1}>
      <div className="chapter-heading">
        <div className="chapter-label"><Icon size={16} aria-hidden="true" /> CHAPTER {chapterLabel(index)}</div>
        <h2 id={`heading-${chapter.id}`}>{chapter.title}</h2>
        <p className="chapter-intro"><Inline text={chapter.intro} /></p>
      </div>
      <div className="chapter-reading">{firstSection && <LessonSection section={firstSection} />}</div>
      {hasLab && <div className="chapter-lab">{chapter.id === 'models' ? <ModelLab /> : <Lab id={chapter.id} />}</div>}
      {chapter.id === 'commands' && <CommandLibrary />}
      {chapter.id === 'faq' && <Faq />}
      <div className="chapter-reading">
        {additional.length > 0 && (
          <details className="chapter-details">
            <summary>In practice <ChevronDown size={17} aria-hidden="true" /></summary>
            <div className="chapter-details-body">{additional.map((section) => <LessonSection key={section.heading} section={section} />)}</div>
          </details>
        )}
        <div className="takeaway"><BookOpen size={19} aria-hidden="true" /><div><h3>What to remember</h3><p><Inline text={chapter.takeaway} /></p></div></div>
        {chapter.sources.length > 0 && (
          <div className="citations"><span>Official documentation</span><ul>{chapter.sources.map((source) => <li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul></div>
        )}
      </div>
    </section>
  )
}

export default function App() {
  const { progress, active } = useReadingProgress()
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const keyboard = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header progress={progress} onSearch={() => setSearchOpen(true)} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <div className="course-layout">
          <Contents progress={progress} active={active} />
          <div className="course-content">
            <noscript><p className="static-note">You can read every chapter and example here. Enable JavaScript to run the simulations and use search.</p></noscript>
            <Curriculum />
            {chapters.map((chapter, index) => <Chapter key={chapter.id} chapter={chapter} index={index} />)}
            <Glossary />
          </div>
        </div>
      </main>
      <footer className="site-footer">
        <div><Brand /><p>An independent guide to Claude Code.</p></div>
        <nav aria-label="Footer"><a href="#curriculum">Chapters</a><a href="#commands">Commands</a><a href="https://code.claude.com/docs/en/overview">Claude Code documentation</a></nav>
      </footer>
      <SearchDialog open={searchOpen} close={() => setSearchOpen(false)} />
    </MotionConfig>
  )
}
