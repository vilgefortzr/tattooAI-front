import { useState } from 'react'
import { Link } from 'react-router'
import './Hero.css'

const MOTTO_LINES = ['Від ідеї до ескізу…', '…від ескізу до майстра']
const TYPE_STEP_MS = 75
const CARET_BLINK_MS = 800
const LINE_PAUSE_BLINKS = 2
const LINE_PAUSE_MS = CARET_BLINK_MS * LINE_PAUSE_BLINKS
const TYPE_START_MS = 250

function buildTypedLines(lines) {
  let index = 0
  return lines.map((line) =>
    line.split(' ').map((word) => [...word].map((char) => ({ char, index: index++ }))),
  )
}

const typedLines = buildTypedLines(MOTTO_LINES)
const lineEnds = typedLines.map((words) => words.flat().at(-1).index + 1)

function HeroMotto() {
  return (
    <h1
      id="hero-title"
      className="hero-title"
      style={{
        '--type-step': `${TYPE_STEP_MS}ms`,
        '--type-start': `${TYPE_START_MS}ms`,
        '--line-pause': `${LINE_PAUSE_MS}ms`,
        '--caret-blink': `${CARET_BLINK_MS}ms`,
      }}
    >
      <span className="visually-hidden">{MOTTO_LINES.join(' ')}</span>
      {typedLines.map((words, lineIndex) => (
        <span key={lineIndex} className="hero-title-line" aria-hidden="true" style={{ '--line': lineIndex }}>
          {words.map((chars, wordIndex) => (
            <span key={wordIndex}>
              {wordIndex > 0 && ' '}
              <span className="hero-word">
                {chars.map(({ char, index }) => (
                  <span key={index} className="hero-char" style={{ '--i': index }}>
                    {char}
                  </span>
                ))}
              </span>
            </span>
          ))}
          <span
            className="hero-caret"
            style={{ '--caret-at': lineEnds[lineIndex], '--caret-blinks': lineIndex === typedLines.length - 1 ? 5 : LINE_PAUSE_BLINKS }}
          />
        </span>
      ))}
    </h1>
  )
}

const REEL_COLUMNS = 2
const REEL_PLACEHOLDERS = 6

function splitColumns(works) {
  const size = Math.ceil(works.length / REEL_COLUMNS)
  return Array.from({ length: REEL_COLUMNS }, (_, column) => works.slice(column * size, (column + 1) * size)).filter((column) => column.length > 0)
}

function HeroReelTile({ work, styleName, duplicate, failed, onFail }) {
  return (
    <li className="hero-reel-item" aria-hidden={duplicate || undefined}>
      <Link to={`/artists/${work.artistId}`} className="hero-reel-link" tabIndex={duplicate ? -1 : undefined}>
        {!failed && (
          <img src={work.image} alt={work.title} decoding="async" width="800" height="1000" onError={onFail} />
        )}
        <span className="hero-reel-caption">
          <span className="hero-reel-artist">{work.artistName}</span>
          {styleName && <span className="hero-reel-style" lang="en">{styleName}</span>}
        </span>
      </Link>
    </li>
  )
}

function HeroReelPlaceholders() {
  return (
    <div className="hero-reel" aria-hidden="true">
      {Array.from({ length: REEL_COLUMNS }, (_, column) => (
        <div key={column} className="hero-reel-col">
          <ul className="hero-reel-track">
            {Array.from({ length: REEL_PLACEHOLDERS }, (_, index) => (
              <li key={index} className="hero-reel-item" />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function HeroReel({ works, styles }) {
  const [failed, setFailed] = useState(() => new Set())
  if (!works) return <HeroReelPlaceholders />
  if (works.length === 0) return null

  const styleById = new Map((styles.data ?? []).map((style) => [style.id, style.name]))
  const markFailed = (id) => setFailed((current) => new Set(current).add(id))

  return (
    <div className="hero-reel">
      {splitColumns(works).map((column, columnIndex) => (
        <div key={columnIndex} className="hero-reel-col">
          <ul className="hero-reel-track" aria-label={columnIndex === 0 ? 'Роботи майстрів' : 'Ще роботи майстрів'}>
            {[false, true].flatMap((duplicate) =>
              column.map((work) => (
                <HeroReelTile
                  key={`${duplicate ? 'copy' : 'main'}-${work.id}`}
                  work={work}
                  styleName={styleById.get(work.style)}
                  duplicate={duplicate}
                  failed={failed.has(work.id)}
                  onFail={() => markFailed(work.id)}
                />
              )),
            )}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function Hero({ works, styles }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <HeroMotto />
        <HeroReel works={works} styles={styles} />
      </div>
      <div className="tape-seam hero-seam" aria-hidden="true" />
    </section>
  )
}
