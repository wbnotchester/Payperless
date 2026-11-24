import React from 'react'
import { Link } from 'react-router-dom'

import './Button.css'

// Botão reutilizável. Com `to` torna-se uma ligação interna; com `href`, externa.
export default function Button({ to, href, variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const classes = `btn btn--${variant} btn--${size} ${className}`.trim()
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  )
}
