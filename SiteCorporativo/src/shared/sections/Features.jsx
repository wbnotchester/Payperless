import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import Icon from '../components/Icon.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { FEATURES } from '../data/content.js'
import './Features.css'

export default function Features({ showHeading = true, showLink = true }) {
  return (
    <section className="section section--white features" id="solucao">
      <div className="container">
        {showHeading && (
          <div className="features__head">
            <SectionHeading
              label="Solução e funcionalidades"
              title="Uma plataforma que lê, organiza e explica os seus documentos."
              text="Do recibo amarrotado ao contrato em PDF, cada documento passa a ser informação estruturada, pesquisável e útil."
            />
            {showLink && (
              <Link to="/solucao" className="text-link features__link">
                Ver a solução em detalhe
                <ArrowRight size={16} />
              </Link>
            )}
          </div>
        )}

        <ul className="features__grid">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="feature-card">
              <span className="feature-card__icon">
                <Icon name={feature.icon} size={24} />
              </span>
              <h3 className="feature-card__title">{feature.title}</h3>
              <p className="feature-card__text">{feature.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
