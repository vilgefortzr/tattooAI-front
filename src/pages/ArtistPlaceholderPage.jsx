import { useParams } from 'react-router'
import PlaceholderPage from './PlaceholderPage.jsx'

export default function ArtistPlaceholderPage() {
  const { id } = useParams()
  return <PlaceholderPage title={`Майстер №${id}`} lead="Сторінку майстра з портфоліо ще готуємо." />
}
