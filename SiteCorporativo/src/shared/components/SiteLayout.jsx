import React, { useEffect } from 'react'
import { MemoryRouter, useInRouterContext, useLocation } from 'react-router-dom'

import Header from './Header.jsx'
import Footer from './Footer.jsx'
import './SiteLayout.css'

export default function SiteLayout({ path = '/', children }) {
  const inRouter = useInRouterContext()
  const page = (
    <div className="site">
      <ScrollToTop />
      <Header />
      <main className="site__main">{children}</main>
      <Footer />
    </div>
  )
  if (inRouter) return page
  return <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}
