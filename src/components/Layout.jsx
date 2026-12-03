import { Outlet } from 'react-router'
import SiteHeader from './SiteHeader.jsx'
import SiteFooter from './SiteFooter.jsx'
import { useHashScroll } from '../hooks/useHashScroll.js'

export default function Layout() {
  useHashScroll()

  return (
    <>
      <a className="skip-link" href="#main">Перейти до змісту</a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}
