import { useEffect, useRef } from 'react'
import { AlertIcon } from '../components/Icons.jsx'

export default function DeleteDialog({ sketch, pending, failed, onConfirm, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (sketch && !dialog.open) dialog.showModal()
    if (!sketch && dialog.open) dialog.close()
  }, [sketch])

  const handleCancel = (event) => {
    if (pending) event.preventDefault()
  }

  return (
    <dialog
      ref={dialogRef}
      className="delete-dialog"
      closedby="any"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-text"
      onCancel={handleCancel}
      onClose={onClose}
    >
      {sketch && (
        <form method="dialog" className="delete-dialog-body" onSubmit={(event) => {
          event.preventDefault()
          onConfirm()
        }}>
          <h2 id="delete-dialog-title" className="delete-dialog-title">Видалити ескіз?</h2>
          <p id="delete-dialog-text" className="delete-dialog-text">
            «{sketch.prompt}» зникне з «Моїх ескізів» назавжди.
          </p>
          {failed && (
            <p className="form-alert" role="alert">
              <AlertIcon />
              <span>Не вдалося видалити ескіз. Спробуйте ще раз.</span>
            </p>
          )}
          <div className="delete-dialog-actions">
            <button type="button" className="button button--ghost" autoFocus onClick={() => !pending && dialogRef.current.close()}>
              Скасувати
            </button>
            <button type="submit" className="button button--steel" aria-disabled={pending || undefined}>
              {pending ? 'Видаляємо…' : 'Видалити'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
