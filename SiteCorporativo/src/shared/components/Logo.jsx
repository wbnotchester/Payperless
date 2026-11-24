import React from 'react'
import { Link } from 'react-router-dom'

import { COMPANY } from '../data/site.js'
import './Logo.css'

// Logótipo: símbolo de documentos sobrepostos + nome da empresa.
export default function Logo({ inverted = false, onClick }) {
  return (
    <Link to="/" className={`logo${inverted ? ' logo--inverted' : ''}`} onClick={onClick} aria-label={`${COMPANY.name} — Início`}>
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="9" y="3" width="18" height="22" rx="3.5" fill="#0198F9" />
        <rect x="5" y="7" width="18" height="22" rx="3.5" fill="#0054C5" />
        <rect x="9" y="13" width="10" height="2.2" rx="1.1" fill="#F4F6FB" />
        <rect x="9" y="18" width="7" height="2.2" rx="1.1" fill="#F4F6FB" opacity="0.75" />
      </svg>
      <span className="logo__name">{COMPANY.name}</span>
    </Link>
  )
}
