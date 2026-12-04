import { AlertIcon } from './Icons.jsx'

export function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="field-error">
      <AlertIcon />
      <span>{message}</span>
    </p>
  )
}

export function FormAlert({ message, className, role = 'alert', children }) {
  if (!message) return null
  return (
    <div className={className ? `form-alert ${className}` : 'form-alert'} role={role}>
      <AlertIcon />
      <span>{message}</span>
      {children}
    </div>
  )
}
