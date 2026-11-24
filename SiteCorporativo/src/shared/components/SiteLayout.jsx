import React, { useEffect } from 'react'
import { MemoryRouter, useInRouterContext, useLocation } from 'react-router-dom'

import Header from './Header.jsx'
import Footer from './Footer.jsx'
import './SiteLayout.css'

// Estrutura comum a todas as páginas: cabeçalho, conteúdo e rodapé.
// Quando a página é aberta sozinha (fora do router principal), cria o seu próprio router.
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
