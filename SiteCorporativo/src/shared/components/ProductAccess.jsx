import { Monitor, Smartphone } from 'lucide-react'
import { useState } from 'react'

import Button from './Button.jsx'
import './ProductAccess.css'

const DESTINATIONS = {
  web: {
    href: '',
    label: 'Plataforma Web',
    message: 'A plataforma web ainda não está disponível. O lançamento será anunciado em breve.',
  },
  mobile: {
    href: '',
    label: 'App móvel',
    message: 'O desenvolvimento da app móvel está planeado para 2027. Avisaremos quando estiver disponível.',
  },
}

export default function ProductAccess({ compact = false, className = '' }) {
  const [notice, setNotice] = useState('')
  const size = compact ? 'sm' : 'lg'

  function renderButton(destination, icon, variant) {
    const Icon = icon
    const content = (
      <>
        <Icon size={compact ? 16 : 18} aria-hidden="true" />
        {destination.label}
        {destination === DESTINATIONS.mobile && <span className="product-access__badge">{compact ? '2027' : 'Planeada para 2027'}</span>}
      </>
    )
    const targetClass = destination === DESTINATIONS.mobile ? 'product-access__button--mobile' : 'product-access__button--web'
    const buttonClass = `product-access__button ${targetClass}`

    if (destination.href) {
      return (
        <Button
          key={destination.label}
          href={destination.href}
          target="_blank"
          rel="noopener noreferrer"
          variant={variant}
          size={size}
          className={buttonClass}
        >
          {content}
        </Button>
      )
    }

    return (
      <Button
        key={destination.label}
        type="button"
        variant={variant}
        size={size}
        className={buttonClass}
        onClick={() => setNotice(destination.message)}
      >
        {content}
      </Button>
    )
  }

  return (
    <div className={`product-access${compact ? ' product-access--compact' : ''} ${className}`.trim()}>
      {renderButton(DESTINATIONS.web, Monitor, 'primary')}
      {renderButton(DESTINATIONS.mobile, Smartphone, 'secondary')}
      {notice && (
        <p className="product-access__notice" role="status" key={notice}>
          {notice}
        </p>
      )}
    </div>
  )
}
