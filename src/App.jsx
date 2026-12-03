import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'
import ArtistsPage from './pages/ArtistsPage.jsx'
import ArtistPage from './pages/ArtistPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="artists" element={<ArtistsPage />} />
        <Route path="artists/:id" element={<ArtistPage />} />
        <Route path="generate" element={<PlaceholderPage title="Створити ескіз" />} />
        <Route path="login" element={<PlaceholderPage title="Вхід" />} />
        <Route path="register" element={<PlaceholderPage title="Реєстрація" />} />
        <Route path="*" element={<PlaceholderPage title="Сторінку не знайдено" lead="Такої адреси немає. Поверніться на головну або перегляньте майстрів." />} />
      </Route>
    </Routes>
  )
}
