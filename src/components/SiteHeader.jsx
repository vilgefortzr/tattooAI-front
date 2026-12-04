import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import Wordmark from './Wordmark.jsx'
import { CloseIcon, MenuIcon } from './Icons.jsx'
import { accountLinks, primaryLinks } from './navigation.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import { displayNameOf, isArtist, useAuth } from '../auth/AuthContext.js'
import './SiteHeader.css'

const MENU_ID = 'site-menu'

function accountItemClass(index, count) {
  if (index === 0) return 'is-account is-account-start'
  if (index === count - 1) return 'is-account is-account-end'
  return 'is-account'
}

function closeMenu(menu) {
  if (menu?.matches(':popover-open')) menu.hidePopover()
}

export default function SiteHeader() {
  const isWide = useMediaQuery('(min-width: 60em)')
  const menuRef = useRef(null)
  const location = useLocation()
  const { pathname } = location
  const [isOpen, setIsOpen] = useState(false)
  const { status, user, logout } = useAuth()
  const artist = isArtist(user)
  const accountCount = artist ? 5 : 4

  useEffect(() => {
    const menu = menuRef.current
    if (!menu) return undefined
    const syncOpen = (event) => setIsOpen(event.newState === 'open')
    menu.addEventListener('toggle', syncOpen)
    return () => menu.removeEventListener('toggle', syncOpen)
  }, [])

  useEffect(() => {
    closeMenu(menuRef.current)
  }, [pathname, isWide])

  return (
    <header className={isWide ? 'site-header is-wide' : 'site-header'}>
      <div className="site-header-inner">
        <Wordmark />
        <nav className="site-nav" aria-label="Головна навігація">
          {!isWide && (
            <NavLink to="/generate" className="header-cta">
              <span className="header-cta-verb">Створити</span> ескіз
            </NavLink>
          )}
          <button
            className="menu-button"
            type="button"
            popoverTarget={MENU_ID}
            aria-controls={MENU_ID}
          >
            {isOpen ? <CloseIcon /> : <MenuIcon />}
            <span className="menu-button-label">{isOpen ? 'Закрити' : 'Меню'}</span>
          </button>
          <ul
            id={MENU_ID}
            ref={menuRef}
            className="site-menu"
            popover={isWide ? undefined : 'auto'}
          >
            {primaryLinks.map((link) => (
              <li key={link.to} className={link.to === '/generate' ? 'is-primary' : undefined}>
                {link.to.includes('#') ? (
                  <Link to={link.to} onClick={() => closeMenu(menuRef.current)}>
                    {link.label}
                  </Link>
                ) : (
                  <NavLink to={link.to} onClick={() => closeMenu(menuRef.current)}>
                    {link.label}
                  </NavLink>
                )}
              </li>
            ))}
            {status === 'authenticated' ? (
              <>
                <li className={accountItemClass(0, accountCount)}>
                  <span className="menu-user">
                    <span className="visually-hidden">Ви увійшли як </span>
                    <span className="menu-user-name">{displayNameOf(user)}</span>
                  </span>
                </li>
                {artist && (
                  <li className={accountItemClass(1, accountCount)}>
                    <NavLink to="/artist/requests" onClick={() => closeMenu(menuRef.current)}>
                      Кабінет майстра
                    </NavLink>
                  </li>
                )}
                <li className={accountItemClass(accountCount - 3, accountCount)}>
                  <NavLink to="/requests" onClick={() => closeMenu(menuRef.current)}>
                    Мої заявки
                  </NavLink>
                </li>
                <li className={accountItemClass(accountCount - 2, accountCount)}>
                  <NavLink to="/sketches" onClick={() => closeMenu(menuRef.current)}>
                    Мої ескізи
                  </NavLink>
                </li>
                <li className={accountItemClass(accountCount - 1, accountCount)}>
                  <button
                    type="button"
                    className="menu-action"
                    onClick={() => {
                      closeMenu(menuRef.current)
                      logout()
                    }}
                  >
                    Вийти
                  </button>
                </li>
              </>
            ) : (
              accountLinks.map((link, index) => (
                <li
                  key={link.to}
                  className={`${accountItemClass(index, accountLinks.length)}${status === 'loading' ? ' is-pending' : ''}`}
                  aria-hidden={status === 'loading' || undefined}
                >
                  <NavLink
                    to={link.to}
                    state={{ from: pathname === '/login' || pathname === '/register' ? location.state?.from : location }}
                    tabIndex={status === 'loading' ? -1 : undefined}
                    onClick={() => closeMenu(menuRef.current)}>
                    {link.label}
                  </NavLink>
                </li>
              ))
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}
