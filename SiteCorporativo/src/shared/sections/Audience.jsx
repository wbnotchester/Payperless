import React from 'react'
import { Check } from 'lucide-react'

import Icon from '../components/Icon.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { AUDIENCES } from '../data/content.js'
import './Audience.css'

export default function Audience() {
  return (
    <section className="section audience" id="publico">
      <div className="container">
        <SectionHeading
          label="Para quem"
          title="Feita para quem não tem tempo a perder com papelada."
          text="A mesma tecnologia, adaptada a três realidades diferentes."
        />

        <ul className="audience__grid">
          {AUDIENCES.map((segment) => (
            <li key={segment.title} className="audience__item">
              <span className="audience__icon">
                <Icon name={segment.icon} size={24} />
              </span>
              <h3 className="audience__title">{segment.title}</h3>
              <p className="audience__text">{segment.text}</p>
              <ul className="audience__points">
                {segment.points.map((point) => (
                  <li key={point}>
                    <Check size={16} strokeWidth={2.25} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
