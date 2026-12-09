import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { BookOpen, Check, ChevronDown, Copy, ExternalLink, Search, Terminal, X } from 'lucide-react'
import { chapters, commands, faqs, glossary } from './content.js'

const notes = glossary.map((item, index) => ({ ...item, id: `term-${index + 1}` }))
const categories = ['All', ...new Set(commands.map((entry) => entry.category))]
const normalize = (value) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
const searchable = (value, query) => normalize(query).trim().split(/\s+/).every((word) => normalize(value).includes(word))
const commandId = (index) => `command-${index + 1}`
const faqId = (index) => `question-${index + 1}`

const searchIndex = [
  ...chapters.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    detail: chapter.intro,
    type: 'Chapter',
    text: [chapter.label, chapter.takeaway, ...chapter.sections.flatMap(({ heading, body, code }) => [heading, ...body, code])].join(' '),
  })),
  ...commands.map((entry, index) => ({ id: commandId(index), title: entry.command, detail: entry.description, type: 'Command', text: `${entry.category} ${entry.example ?? ''}` })),
  ...faqs.map((entry, index) => ({ id: faqId(index), title: entry.question, detail: entry.answer, type: 'FAQ', text: entry.example ?? '' })),
  ...notes.map((entry) => ({ id: entry.id, title: entry.term, detail: entry.definition, type: 'Glossary', text: entry.example ?? '' })),
]

export function Inline({ text }) {
  return String(text ?? '').split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : <Fragment key={index}>{part}</Fragment>)
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {}
  }
  const previous = document.activeElement
  const input = document.createElement('textarea')
  input.value = text
  input.setAttribute('readonly', '')
  input.style.cssText = 'position:fixed;top:0;left:-10000px'
  const parent = document.querySelector('dialog[open]') ?? document.body
  parent.append(input)
  input.select()
  try {
    if (!document.execCommand('copy')) throw new Error('Clipboard unavailable')
  } finally {
    input.remove()
    previous?.focus({ preventScroll: true })
  }
}

export function CopyButton({ text, label, className = '', idleLabel = 'Copy' }) {
  const [status, setStatus] = useState('')
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    try {
      await copyText(text)
      setStatus('Copied')
    } catch {
      setStatus('Select and copy the text')
    }
    timer.current = setTimeout(() => setStatus(''), 2200)
  }

  return (
    <button className={`copy-button requires-js ${className}`} type="button" onClick={copy} aria-label={label}>
      {status === 'Copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      <span aria-live="polite">{status || idleLabel}</span>
    </button>
  )
}

export function Code({ text, language = 'Example' }) {
  return (
    <div className="code-block">
      <div className="code-head"><span><Terminal size={14} aria-hidden="true" /> {language}</span><CopyButton text={text} label="Copy code example" /></div>
      <pre tabIndex={0}><code>{text}</code></pre>
    </div>
  )
}

function Source({ source }) {
  return source && <a className="source-link" href={source.url}>{source.label} <ExternalLink size={13} aria-hidden="true" /></a>
}

export function CommandLibrary() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const inputId = useId()
  const display = commands.map((entry, index) => ({ ...entry, id: commandId(index) })).filter((entry) =>
    (category === 'All' || category === entry.category) && searchable(`${entry.command} ${entry.description} ${entry.example ?? ''}`, query),
  )

  useEffect(() => {
    const reveal = (event) => {
      if (event.detail?.startsWith('command-')) {
        setQuery('')
        setCategory('All')
      }
    }
    window.addEventListener('field-guide:reveal', reveal)
    return () => window.removeEventListener('field-guide:reveal', reveal)
  }, [])

  return (
    <div className="reference-panel">
      <div className="reference-controls requires-js">
        <label className="input-label" htmlFor={inputId}><Search size={17} aria-hidden="true" /><input id={inputId} type="search" aria-label="Filter commands" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter commands" /></label>
        <div className="filter-controls" role="group" aria-label="Command category">
          {categories.map((item) => <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
      </div>
      <p className="reference-count" aria-live="polite">{display.length} {display.length === 1 ? 'entry' : 'entries'}</p>
      {display.length === 0 && <p className="empty-state">No commands match. Try a shorter phrase or select all categories.</p>}
      <ul className="command-list">
        {display.map((entry) => (
          <li key={entry.id} id={entry.id} tabIndex={-1}>
            <div>
              <div className="command-title"><code>{entry.command}</code><span>{entry.category}</span></div>
              <p><Inline text={entry.description} /></p>
              {entry.example && <code className="command-example">{entry.example}</code>}
              <Source source={entry.source} />
            </div>
            <CopyButton text={entry.example ?? entry.command} label={entry.example ? `Copy example: ${entry.example}` : `Copy ${entry.command}`} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Faq() {
  return (
    <div className="question-list">
      {faqs.map((entry, index) => (
        <details key={entry.question} id={faqId(index)}>
          <summary>{entry.question}<ChevronDown size={19} aria-hidden="true" /></summary>
          <div className="question-answer">
            <p><Inline text={entry.answer} /></p>
            {entry.example && <Code text={entry.example} />}
            <Source source={entry.source} />
          </div>
        </details>
      ))}
    </div>
  )
}

export function Glossary() {
  const [query, setQuery] = useState('')
  const terms = notes.filter((item) => searchable(`${item.term} ${item.definition} ${item.example ?? ''}`, query))

  useEffect(() => {
    const reveal = (event) => { if (event.detail?.startsWith('term-')) setQuery('') }
    window.addEventListener('field-guide:reveal', reveal)
    return () => window.removeEventListener('field-guide:reveal', reveal)
  }, [])

  return (
    <section className="chapter glossary" id="glossary" aria-labelledby="glossary-heading" tabIndex={-1}>
      <div className="chapter-label"><BookOpen size={16} aria-hidden="true" /> REFERENCE</div>
      <h2 id="glossary-heading">Glossary</h2>
      <p className="chapter-intro">Look up the vocabulary used throughout the guide.</p>
      <div className="reference-panel">
        <div className="reference-controls requires-js">
          <label className="input-label"><Search size={17} aria-hidden="true" /><input type="search" aria-label="Filter glossary" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter terms" /></label>
        </div>
        <p className="reference-count" aria-live="polite">{terms.length} {terms.length === 1 ? 'term' : 'terms'}</p>
        <div className="question-list glossary-list">
          {terms.map((term) => (
            <details key={term.id} id={term.id}>
              <summary>{term.term}<ChevronDown size={17} aria-hidden="true" /></summary>
              <div className="question-answer">
                <p><Inline text={term.definition} /></p>
                {term.example && <p className="glossary-example"><Inline text={term.example} /></p>}
              </div>
            </details>
          ))}
        </div>
        {!terms.length && <p className="empty-state">No matching terms.</p>}
      </div>
    </section>
  )
}

function findResults(query) {
  const term = normalize(query).trim()
  if (!term) return searchIndex.filter((item) => item.type === 'Chapter').slice(0, 7)

  return searchIndex.flatMap((item) => {
    if (!searchable(`${item.title} ${item.detail} ${item.text}`, term)) return []
    const title = normalize(item.title)
    let score = 1
    if (title === term) score = 8
    else if (title.startsWith(term)) score = 5
    else if (title.includes(term)) score = 3
    else if (normalize(item.detail).includes(term)) score = 2
    return [{ ...item, score }]
  }).sort((a, b) => b.score - a.score).slice(0, 24)
}

export function SearchDialog({ open, close }) {
  const dialog = useRef()
  const input = useRef()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const results = findResults(query)
  const selectedResult = results[selected]

  useEffect(() => {
    const modal = dialog.current
    if (open && !modal.open) {
      setQuery('')
      setSelected(0)
      modal.showModal()
      input.current.focus()
    } else if (!open && modal.open) {
      modal.close()
    }
  }, [open])

  useEffect(() => {
    if (open) document.getElementById('search-active')?.scrollIntoView({ block: 'nearest' })
  }, [open, query, selected])

  function select(item) {
    if (!item) return
    dialog.current.close()
    close()
    window.dispatchEvent(new CustomEvent('field-guide:reveal', { detail: item.id }))
    requestAnimationFrame(() => {
      const target = document.getElementById(item.id)
      if (!target) return
      if (target instanceof HTMLDetailsElement) target.open = true
      if (window.location.hash === `#${item.id}`) {
        target.scrollIntoView({ block: 'start' })
      } else {
        window.location.hash = item.id
      }
      const focus = target.querySelector(':scope > summary') ?? target
      focus.focus({ preventScroll: true })
    })
  }

  function keyboard(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!results.length) return
      setSelected((current) => (current + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
    } else if (event.key === 'Enter' && selectedResult) {
      event.preventDefault()
      select(selectedResult)
    }
  }

  return (
    <dialog className="search-dialog" ref={dialog} aria-labelledby="search-heading"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === dialog.current) close() }}>
      <div className="search-inner">
        <h2 id="search-heading" className="sr-only">Search the field guide</h2>
        <div className="dialog-top">
          <Search size={21} aria-hidden="true" />
          <input type="search" ref={input} placeholder="Search chapters, commands, terms…" aria-label="Search guide content"
            role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls="search-results"
            aria-activedescendant={selectedResult ? 'search-active' : undefined}
            value={query} onKeyDown={keyboard} onChange={(event) => { setQuery(event.target.value); setSelected(0) }} />
          <button type="button" className="icon-button" onClick={close} aria-label="Close search"><X size={20} /></button>
        </div>
        <p className="search-list-title" aria-live="polite">{query.trim() ? `${results.length} matching ${results.length === 1 ? 'result' : 'results'}` : 'Chapters'}</p>
        <ul className="search-results" id="search-results" role="listbox" aria-label="Search results">
          {results.map((item, index) => (
            <li key={item.id} id={index === selected ? 'search-active' : undefined} role="option" aria-selected={index === selected}
              onMouseDown={(event) => event.preventDefault()} onClick={() => select(item)}>
              <div><strong><Inline text={item.title} /></strong><small><Inline text={item.detail} /></small></div><span>{item.type}</span>
            </li>
          ))}
        </ul>
        {!results.length && <p className="empty-state">Try a topic like tokens, hooks, or compaction.</p>}
        <div className="dialog-footer"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Open</span><span><kbd>Esc</kbd> Close</span></div>
      </div>
    </dialog>
  )
}
