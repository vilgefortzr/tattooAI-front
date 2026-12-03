import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import Wordmark from './Wordmark.jsx'
import { CloseIcon, MenuIcon } from './Icons.jsx'
import { accountLinks, primaryLinks } from './navigation.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import './SiteHeader.css'

const MENU_ID = 'site-menu'

function accountItemClass(index) {
  if (index === 0) return 'is-account is-account-start'
  if (index === accountLinks.length - 1) return 'is-account is-account-end'
  return 'is-account'
}

function closeMenu(menu) {
  if (menu?.matches(':popover-open')) menu.hidePopover()
}

export default function SiteHeader() {
  const isWide = useMediaQuery('(min-width: 60em)')
  const menuRef = useRef(null)
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)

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
            {accountLinks.map((link, index) => (
              <li key={link.to} className={accountItemClass(index)}>
                <NavLink to={link.to} onClick={() => closeMenu(menuRef.current)}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
