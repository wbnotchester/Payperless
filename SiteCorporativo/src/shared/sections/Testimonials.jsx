import React from 'react'
import { Info, Quote } from 'lucide-react'

import SectionHeading from '../components/SectionHeading.jsx'
import { TESTIMONIALS } from '../data/content.js'
import './Testimonials.css'

export default function Testimonials() {
  return (
    <section className="section section--white testimonials" id="testemunhos">
      <div className="container">
        <SectionHeading
          label="Testemunhos"
          title="O que esperamos ouvir de quem a utilizar."
          text="Estes testemunhos são exemplos demonstrativos, escritos para ilustrar as necessidades de cada perfil. Não correspondem a clientes reais."
        />

        <p className="testimonials__notice">
          <Info size={16} />
          Exemplos ilustrativos · conteúdo demonstrativo
        </p>

        <ul className="testimonials__grid">
          {TESTIMONIALS.map((item) => (
            <li key={item.persona} className="testimonial">
              <Quote className="testimonial__mark" size={28} strokeWidth={1.5} />
              <blockquote className="testimonial__quote">{item.quote}</blockquote>
              <div className="testimonial__footer">
                <span className="testimonial__avatar">{item.initials}</span>
                <div>
                  <p className="testimonial__persona">{item.persona}</p>
                  <p className="testimonial__role">{item.role}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
