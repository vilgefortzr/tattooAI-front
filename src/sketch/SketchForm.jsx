import { ChevronIcon, AlertIcon } from '../components/Icons.jsx'

export const PROMPT_LIMIT = 1000

export default function SketchForm({ prompt, onPromptChange, styleId, onStyleChange, styles, promptError, promptRef, pending, hasSketch, onSubmit }) {
  const list = styles.data ?? []
  const selected = list.find((style) => String(style.id) === styleId)
  const describedBy = ['sketch-prompt-count', promptError && 'sketch-prompt-error'].filter(Boolean).join(' ')

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      event.currentTarget.form.requestSubmit()
    }
  }

  return (
    <form className="sketch-form" noValidate onSubmit={onSubmit} aria-labelledby="generate-title">
      <div className="field">
        <label htmlFor="sketch-prompt" className="field-label">Ідея татуювання</label>
        <textarea
          ref={promptRef}
          id="sketch-prompt"
          name="prompt"
          className="field-textarea"
          rows={5}
          maxLength={PROMPT_LIMIT}
          required
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Наприклад: тонка гілка сакури вздовж передпліччя, без тіней"
          aria-invalid={promptError ? 'true' : 'false'}
          aria-describedby={describedBy}
          enterKeyHint="enter"
        />
        <div className="field-meta">
          {promptError && (
            <p id="sketch-prompt-error" className="field-error">
              <AlertIcon />
              <span>{promptError}</span>
            </p>
          )}
          <p id="sketch-prompt-count" className="code field-count">
            {prompt.length} / {PROMPT_LIMIT}
          </p>
        </div>
      </div>

      <div className="field">
        <label htmlFor="sketch-style" className="field-label">
          Стиль
          <span className="field-optional"> · необовʼязково</span>
        </label>
        <div className="field-control">
          <select
            id="sketch-style"
            name="style"
            className="field-select"
            value={styleId}
            onChange={(event) => onStyleChange(event.target.value)}
            aria-describedby={selected?.description || styles.status === 'error' ? 'sketch-style-hint' : undefined}
          >
            <option value="">Без стилю</option>
            {list.map((style) => (
              <option key={style.id} value={String(style.id)}>
                {style.name}
              </option>
            ))}
          </select>
          <ChevronIcon className="field-select-icon" />
        </div>
        {styles.status === 'error' && (
          <p id="sketch-style-hint" className="field-hint">Стилі не завантажились. Ескіз можна створити і без стилю.</p>
        )}
        {styles.status !== 'error' && selected?.description && (
          <p id="sketch-style-hint" className="field-hint">{selected.description}</p>
        )}
      </div>

      <button type="submit" className="button button--steel sketch-submit" aria-disabled={pending || undefined}>
        {pending ? 'Малюємо…' : hasSketch ? 'Створити новий ескіз' : 'Створити ескіз'}
      </button>
    </form>
  )
}
