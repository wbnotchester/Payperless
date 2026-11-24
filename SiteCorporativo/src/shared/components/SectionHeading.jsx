import React from 'react'

import './SectionHeading.css'

// Cabeçalho de secção reutilizável: etiqueta opcional, título e descrição.
export default function SectionHeading({ label, title, text, align = 'left', as = 'h2', children }) {
  const Tag = as
  return (
    <div className={`section-heading section-heading--${align}`}>
      {label && <p className="section-heading__label">{label}</p>}
      <Tag className="section-heading__title">{title}</Tag>
      {text && <p className="section-heading__text">{text}</p>}
      {children}
    </div>
  )
}
