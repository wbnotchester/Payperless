import { Link } from 'react-router-dom'

import { COMPANY } from '../data/site.js'
import logoImage from '../../../Logo.png'
import './Logo.css'

export default function Logo({ inverted = false, onClick }) {
  return (
    <Link to="/" className={`logo${inverted ? ' logo--inverted' : ''}`} onClick={onClick} aria-label={`${COMPANY.name} — Início`}>
      <img className="logo__mark" src={logoImage} alt="" aria-hidden="true" />
      <span className="logo__name">{COMPANY.name}</span>
    </Link>
  )
}
