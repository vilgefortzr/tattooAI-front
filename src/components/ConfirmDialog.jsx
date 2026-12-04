import { useEffect, useId, useRef } from 'react'
import { AlertIcon } from './Icons.jsx'
import './ConfirmDialog.css'

export default function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  pendingLabel,
  cancelLabel = 'Скасувати',
  failedText,
  pending,
  failed,
  onConfirm,
  onClose,
  children,
}) {
  const dialogRef = useRef(null)
  const id = useId()
  const titleId = `${id}-title`
  const textId = `${id}-text`

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const handleCancel = (event) => {
    if (pending) event.preventDefault()
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      closedby="any"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={handleCancel}
      onClose={onClose}
    >
      {open && (
        <form method="dialog" className="confirm-dialog-body" onSubmit={(event) => {
          event.preventDefault()
          onConfirm()
        }}>
          <h2 id={titleId} className="confirm-dialog-title">{title}</h2>
          <p id={textId} className="confirm-dialog-text">{text}</p>
          {children}
          {failed && (
            <p className="form-alert" role="alert">
              <AlertIcon />
              <span>{failedText}</span>
            </p>
          )}
          <div className="confirm-dialog-actions">
            <button type="button" className="button button--ghost" autoFocus={!children} onClick={() => !pending && dialogRef.current.close()}>
              {cancelLabel}
            </button>
            <button type="submit" className="button button--steel" aria-disabled={pending || undefined}>
              {pending ? pendingLabel : confirmLabel}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
