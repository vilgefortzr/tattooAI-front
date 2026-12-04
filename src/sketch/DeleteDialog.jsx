import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function DeleteDialog({ sketch, pending, error, onConfirm, onClose }) {
  return (
    <ConfirmDialog
      open={Boolean(sketch)}
      title="Видалити ескіз?"
      text={sketch ? `«${sketch.prompt}» зникне з «Моїх ескізів» назавжди.` : ''}
      confirmLabel="Видалити"
      pendingLabel="Видаляємо…"
      error={error}
      pending={pending}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
