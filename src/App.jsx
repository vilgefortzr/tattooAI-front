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
import RequestsPage from './pages/RequestsPage.jsx'
import NewRequestPage from './pages/NewRequestPage.jsx'
import RequestPage from './pages/RequestPage.jsx'
import RequireArtist from './auth/RequireArtist.jsx'
import ArtistRequestsPage from './pages/ArtistRequestsPage.jsx'
import ArtistRequestPage from './pages/ArtistRequestPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="artists" element={<ArtistsPage />} />
        <Route path="artists/:id" element={<ArtistPage />} />
        <Route path="generate" element={<RequireAuth><GeneratePage /></RequireAuth>} />
        <Route path="sketches" element={<RequireAuth><SketchesPage /></RequireAuth>} />
        <Route path="requests" element={<RequireAuth><RequestsPage /></RequireAuth>} />
        <Route path="requests/new" element={<RequireAuth><NewRequestPage /></RequireAuth>} />
        <Route path="requests/:id" element={<RequireAuth><RequestPage /></RequireAuth>} />
        <Route path="artist/requests" element={<RequireArtist><ArtistRequestsPage /></RequireArtist>} />
        <Route path="artist/requests/:id" element={<RequireArtist><ArtistRequestPage /></RequireArtist>} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<PlaceholderPage title="Сторінку не знайдено" lead="Такої адреси немає. Поверніться на головну або перегляньте майстрів." />} />
      </Route>
    </Routes>
  )
}
