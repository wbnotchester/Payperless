import React, { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

import Logo from './Logo.jsx'
import ProductAccess from './ProductAccess.jsx'
import { NAV_LINKS } from '../data/site.js'
import './Header.css'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header className="header">
      <div className="container header__inner">
        <Logo />

        <nav className="header__nav" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => `header__link${isActive ? ' is-active' : ''}`}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header__actions">
          <ProductAccess compact className="header__product-access" />
          <button type="button" className="header__toggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)} >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={`header__mobile${open ? ' is-open' : ''}`}>
        <nav className="container header__mobile-nav" aria-label="Navegação móvel">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => `header__mobile-link${isActive ? ' is-active' : ''}`} >
              {link.label}
            </NavLink>
          ))}
          <ProductAccess compact className="header__mobile-product-access" />
        </nav>
      </div>
    </header>
  )
}