import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AlertIcon, CheckIcon, RetryIcon } from '../components/Icons.jsx'

function Elapsed({ startedAt }) {
  const [now, setNow] = useState(startedAt)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return <span className="code sketch-elapsed" aria-hidden="true">{Math.max(0, Math.round((now - startedAt) / 1000))} с</span>
}

function Generating({ startedAt }) {
  return (
    <div className="sketch-generating">
      <span className="sketch-scan" aria-hidden="true" />
      <p className="sketch-generating-text" role="status">
        <span className="sketch-generating-title">Малюємо ескіз</span>
        <span className="sketch-generating-note">Зазвичай це займає близько 10 секунд</span>
      </p>
      <Elapsed startedAt={startedAt} />
    </div>
  )
}

export default function SketchStage({ stageRef, sketch, styleName, generating, startedAt, error, onRetry, saveState, onSave, onRegenerate }) {
  const saved = saveState === 'saved'
  const frameState = generating ? 'busy' : sketch ? (saved ? 'sealed' : 'draft') : 'empty'

  return (
    <section ref={stageRef} className="sketch-stage" aria-labelledby="sketch-stage-title" aria-busy={generating}>
      <h2 id="sketch-stage-title" className="visually-hidden">Результат</h2>
      <div className={`sketch-frame sketch-frame--${frameState}`}>
        {sketch && (
          <img key={sketch.id} src={sketch.image} alt={`Ескіз: ${sketch.prompt}`} className="sketch-image" decoding="async" />
        )}
        {!sketch && !generating && (
          <p className="sketch-empty">
            <span className="code">Тут зʼявиться ескіз</span>
            <span className="sketch-empty-note">Опишіть ідею і натисніть «Створити ескіз»</span>
          </p>
        )}
        {generating && <Generating startedAt={startedAt} />}
      </div>

      {error && (
        <div className="form-alert sketch-alert" role="alert">
          <AlertIcon />
          <span>{error.text}</span>
          {error.retry && (
            <button type="button" className="button button--ghost sketch-alert-retry" onClick={onRetry}>
              <RetryIcon />
              <span>Спробувати ще раз</span>
            </button>
          )}
        </div>
      )}

      {sketch && (
        <div className="sketch-result">
          <div className="sketch-caption">
            <p className="sketch-prompt">{sketch.prompt}</p>
            {styleName && <p className="code sketch-style" lang="en">{styleName}</p>}
          </div>

          {saved ? (
            <p className="sketch-note sketch-note--saved" role="status">
              <CheckIcon />
              <span>
                Збережено в <Link to="/sketches">Мої ескізи</Link>
              </span>
            </p>
          ) : (
            <p className="sketch-note">
              <AlertIcon />
              <span>Ескіз ще не збережено. Якщо створити новий або піти зі сторінки, цей зникне.</span>
            </p>
          )}

          {saveState === 'error' && (
            <p className="form-alert" role="alert">
              <AlertIcon />
              <span>Не вдалося зберегти ескіз. Спробуйте ще раз.</span>
            </p>
          )}

          <div className="sketch-actions">
            {saved && (
              <Link to={`/artists?sketch=${encodeURIComponent(sketch.id)}`} className="button button--steel">
                Надіслати майстру
              </Link>
            )}
            {!saved && (
              <button
                type="button"
                className="button button--steel"
                onClick={onSave}
                aria-disabled={saveState === 'saving' || generating || undefined}
              >
                {saveState === 'saving' ? 'Зберігаємо…' : 'Зберегти'}
              </button>
            )}
            <button type="button" className="button button--ghost" onClick={onRegenerate} aria-disabled={generating || undefined}>
              <RetryIcon />
              <span>Ще варіант</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
