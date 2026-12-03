import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'
import ArtistsPage from './pages/ArtistsPage.jsx'
import ArtistPage from './pages/ArtistPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import GeneratePage from './pages/GeneratePage.jsx'
import SketchesPage from './pages/SketchesPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="artists" element={<ArtistsPage />} />
        <Route path="artists/:id" element={<ArtistPage />} />
        <Route path="generate" element={<RequireAuth><GeneratePage /></RequireAuth>} />
        <Route path="sketches" element={<RequireAuth><SketchesPage /></RequireAuth>} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<PlaceholderPage title="Сторінку не знайдено" lead="Такої адреси немає. Поверніться на головну або перегляньте майстрів." />} />
      </Route>
    </Routes>
  )
}
