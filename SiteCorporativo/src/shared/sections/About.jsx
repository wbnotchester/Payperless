import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import Icon from '../components/Icon.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { VALUES } from '../data/content.js'
import './About.css'

export default function About({ showHeading = true }) {
  return (
    <section className="section about" id="sobre-nos">
      <div className="container">
        {showHeading && (
          <SectionHeading
            label="Sobre Nós"
            title="Tecnologia ao serviço da organização do dia a dia."
            text="Somos uma empresa tecnológica focada em tornar a gestão documental acessível a todos — não apenas a grandes organizações."
          />
        )}

        <div className="about__statements">
          <article className="about__statement about__statement--mission">
            <h3 className="about__statement-label">Missão</h3>
            <p className="about__statement-text">
              Reduzir a dispersão de documentos físicos e digitais, ajudando pessoas, famílias e pequenas empresas a
              organizar, encontrar e compreender a sua informação de forma simples e automática.
            </p>
          </article>
          <article className="about__statement">
            <h3 className="about__statement-label">Visão</h3>
            <p className="about__statement-text">
              Um dia a dia sem papelada perdida, em que cada documento é encontrado em segundos e cada despesa é
              compreendida sem esforço.
            </p>
          </article>
        </div>

        <h3 className="about__values-title">Os nossos valores</h3>
        <ul className="about__values">
          {VALUES.map((value) => (
            <li key={value.title} className="about__value">
              <span className="about__value-icon">
                <Icon name={value.icon} size={20} />
              </span>
              <h4 className="about__value-title">{value.title}</h4>
              <p className="about__value-text">{value.text}</p>
            </li>
          ))}
        </ul>

        {showHeading && (
          <Link to="/sobre-nos" className="text-link about__more">
            Saber mais sobre nós
            <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </section>
  )
}
