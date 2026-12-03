import { useState } from 'react'
import { AlertIcon, EyeIcon, EyeOffIcon } from '../components/Icons.jsx'

export default function AuthField({ name, label, error, hint, optional = false, type = 'text', ...input }) {
  const [revealed, setRevealed] = useState(false)
  const id = `field-${name}`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const isPassword = type === 'password'
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="field-optional"> · необовʼязково</span>}
      </label>
      <div className={isPassword ? 'field-control field-control--password' : 'field-control'}>
        <input
          id={id}
          name={name}
          type={isPassword && revealed ? 'text' : type}
          className="field-input"
          required={!optional}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            className="field-reveal"
            aria-controls={id}
            aria-pressed={revealed}
            onClick={() => setRevealed((value) => !value)}
          >
            {revealed ? <EyeOffIcon /> : <EyeIcon />}
            <span className="visually-hidden">Показати пароль</span>
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          <AlertIcon />
          <span>{error}</span>
        </p>
      )}
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
    </div>
  )
}
