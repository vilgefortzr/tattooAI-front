import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function DeleteDialog({ sketch, pending, failed, onConfirm, onClose }) {
  const failedText = typeof failed === 'string' ? failed : 'Не вдалося видалити ескіз. Спробуйте ще раз.'
  return (
    <ConfirmDialog
      open={Boolean(sketch)}
      title="Видалити ескіз?"
      text={sketch ? `«${sketch.prompt}» зникне з «Моїх ескізів» назавжди.` : ''}
      confirmLabel="Видалити"
      pendingLabel="Видаляємо…"
      failedText={failedText}
      pending={pending}
      failed={Boolean(failed)}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
