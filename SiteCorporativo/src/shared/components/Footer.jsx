import React from 'react'
import { Link } from 'react-router-dom'
import { Camera, Globe, Mail, Phone, Play, Users } from 'lucide-react'

import Logo from './Logo.jsx'
import { COMPANY, NAV_LINKS, SOCIAL_LINKS } from '../data/site.js'
import './Footer.css'

const SOCIAL_ICONS = { linkedin: Users, instagram: Camera, facebook: Globe, youtube: Play }

const SOLUTION_LINKS = [
  { label: 'Funcionalidades', to: '/solucao' },
  { label: 'Para quem', to: '/solucao#publico' },
  { label: 'Como funciona', to: '/como-funciona' },
  { label: 'Perguntas frequentes', to: '/como-funciona#faq' },
]

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo inverted />
            <p className="footer__tagline">
              Gestão inteligente de documentos com OCR e Inteligência Artificial, para pessoas, famílias e pequenas
              empresas.
            </p>
            <ul className="footer__social">
              {SOCIAL_LINKS.map((s) => {
                const SocialIcon = SOCIAL_ICONS[s.icon]
                return (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                      <SocialIcon size={18} />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          <nav className="footer__col" aria-label="Navegação do rodapé">
            <h3 className="footer__heading">Navegação</h3>
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col">
            <h3 className="footer__heading">Solução</h3>
            <ul>
              {SOLUTION_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Contactos</h3>
            <ul>
              <li>
                <a href={`mailto:${COMPANY.email}`} className="footer__contact">
                  <Mail size={16} />
                  {COMPANY.email}
                </a>
              </li>
              <li>
                <a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`} className="footer__contact">
                  <Phone size={16} />
                  {COMPANY.phone}
                </a>
              </li>
              <li className="footer__muted">{COMPANY.address}</li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            © {year} {COMPANY.name}. Todos os direitos reservados.
          </p>
          <div className="footer__legal">
            <Link to="/privacidade">Política de Privacidade</Link>
            <Link to="/privacidade#cookies">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
