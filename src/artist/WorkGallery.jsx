import { useState } from 'react'
import { EmptyPanel } from '../components/StatusPanel.jsx'
import WorkViewer from './WorkViewer.jsx'
import { formatWorks } from '../lib/plural.js'
import './WorkGallery.css'

function WorkTile({ work, styleName, failed, onFail, onOpen }) {
  return (
    <li>
      <button type="button" className="work-tile" onClick={onOpen} aria-haspopup="dialog">
        <span className="work-tile-well">
          {!failed && (
            <img
              src={work.image}
              alt=""
              loading="lazy"
              decoding="async"
              width="800"
              height="1000"
              onError={onFail}
            />
          )}
        </span>
        <span className="work-tile-caption">
          <span className="work-tile-title">{work.title}</span>
          {styleName && <span className="code work-tile-style" lang="en">{styleName}</span>}
        </span>
      </button>
    </li>
  )
}

export default function WorkGallery({ works, styleById, artistName }) {
  const [openIndex, setOpenIndex] = useState(null)
  const [failed, setFailed] = useState(() => new Set())
  const list = works.filter((work) => work.image)

  return (
    <section className="work-gallery" aria-labelledby="works-title">
      <div className="work-gallery-head">
        <h2 id="works-title" className="section-title">Роботи</h2>
        {list.length > 0 && <p className="code work-gallery-count">{formatWorks(list.length)}</p>}
      </div>

      {list.length === 0 ? (
        <EmptyPanel title="Роботи ще не додані">
          <p className="status-panel-text">{artistName} ще готує портфоліо. Ескіз можна почати вже зараз.</p>
        </EmptyPanel>
      ) : (
        <>
          <ul className="work-grid">
            {list.map((work, index) => (
              <WorkTile
                key={work.id}
                work={work}
                styleName={styleById.get(work.style)?.name}
                failed={failed.has(work.id)}
                onFail={() => setFailed((current) => new Set(current).add(work.id))}
                onOpen={() => setOpenIndex(index)}
              />
            ))}
          </ul>
          <WorkViewer
            works={list}
            index={openIndex}
            styleById={styleById}
            onChange={setOpenIndex}
            onClose={() => setOpenIndex(null)}
          />
        </>
      )}
    </section>
  )
}
