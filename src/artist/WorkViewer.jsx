import { useEffect, useRef } from 'react'
import { ArrowIcon, BackIcon, CloseIcon } from '../components/Icons.jsx'
import './WorkViewer.css'

const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype

function isOutside(event, element) {
  const rect = element.getBoundingClientRect()
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
}

const workLabels = { item: 'Робота', previous: 'Попередня', next: 'Наступна' }

export default function WorkViewer({ works, index, styleById, onChange, onClose, labels = workLabels }) {
  const dialogRef = useRef(null)
  const pressedOutside = useRef(false)
  const work = index === null ? null : works[index]
  const total = works.length

  useEffect(() => {
    const dialog = dialogRef.current
    if (work && !dialog.open) dialog.showModal()
    if (!work && dialog.open) dialog.close()
  }, [work])

  const step = (delta) => onChange((index + delta + total) % total)

  const handleKeyDown = (event) => {
    if (total < 2) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    }
  }

  const fallbackDismiss = supportsClosedBy
    ? {}
    : {
        onPointerDown: (event) => {
          pressedOutside.current = isOutside(event, dialogRef.current.firstElementChild)
        },
        onPointerUp: (event) => {
          if (pressedOutside.current && isOutside(event, dialogRef.current.firstElementChild)) dialogRef.current.close()
        },
      }

  const styleName = work ? styleById.get(work.style)?.name : null

  return (
    <dialog
      ref={dialogRef}
      className="work-viewer"
      closedby="any"
      aria-labelledby="work-viewer-title"
      onClose={onClose}
      onKeyDown={handleKeyDown}
      {...fallbackDismiss}
    >
      {work && (
        <div className="work-viewer-frame">
          <div className="work-viewer-bar">
            <p className="code work-viewer-counter">
              <span className="visually-hidden">{labels.item} </span>
              {index + 1} / {total}
            </p>
            <button type="button" className="work-viewer-close" onClick={() => dialogRef.current.close()}>
              <CloseIcon />
              <span className="visually-hidden">Закрити перегляд</span>
            </button>
          </div>
          <div className="work-viewer-stage">
            <img key={work.id} src={work.image} alt={work.alt ?? work.title} className="work-viewer-image" decoding="async" />
          </div>
          <div className="work-viewer-info">
            <h1 id="work-viewer-title" className="work-viewer-title">{work.title}</h1>
            {styleName && <p className="code work-viewer-style" lang="en">{styleName}</p>}
            {work.description && <p className="work-viewer-text">{work.description}</p>}
          </div>
          {total > 1 && (
            <div className="work-viewer-nav">
              <button type="button" className="work-viewer-step" onClick={() => step(-1)}>
                <BackIcon />
                <span>{labels.previous}</span>
              </button>
              <button type="button" className="work-viewer-step" onClick={() => step(1)}>
                <span>{labels.next}</span>
                <ArrowIcon />
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
