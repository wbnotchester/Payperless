import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import Icon from '../components/Icon.jsx'
import { STEPS } from '../data/content.js'
import './Steps.css'

export default function Steps({ showLink = true }) {
  return (
    <section className="section steps" id="como-funciona">
      <div className="container">
        <div className="steps__head">
          <p className="steps__label">Como funciona</p>
          <h2 className="steps__title">Do papel à informação em quatro etapas.</h2>
          <p className="steps__text">
            O processo é automático do início ao fim. Só tem de importar os documentos — a plataforma trata do resto.
          </p>
        </div>

        <ol className="steps__list">
          {STEPS.map((step, index) => (
            <li key={step.title} className="step">
              <div className="step__marker">
                <span className="step__number">{index + 1}</span>
                {index < STEPS.length - 1 && (
                  <span className="step__connector">
                    <ArrowRight size={16} />
                  </span>
                )}
              </div>
              <span className="step__icon">
                <Icon name={step.icon} size={22} />
              </span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.text}</p>
              <p className="step__detail">{step.detail}</p>
            </li>
          ))}
        </ol>

        {showLink && (
          <Link to="/como-funciona" className="steps__link">
            Ver o processo em detalhe
            <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </section>
  )
}
