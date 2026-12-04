import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function DeleteDialog({ sketch, pending, failed, onConfirm, onClose }) {
  return (
    <ConfirmDialog
      open={Boolean(sketch)}
      title="Видалити ескіз?"
      text={sketch ? `«${sketch.prompt}» зникне з «Моїх ескізів» назавжди.` : ''}
      confirmLabel="Видалити"
      pendingLabel="Видаляємо…"
      failedText="Не вдалося видалити ескіз. Спробуйте ще раз."
      pending={pending}
      failed={failed}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
