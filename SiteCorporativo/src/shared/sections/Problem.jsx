import React from 'react'

import Icon from '../components/Icon.jsx'
import { PROBLEMS } from '../data/content.js'
import './Problem.css'

export default function Problem() {
  return (
    <section className="section section--white problem" id="problema">
      <div className="container problem__inner">
        <div className="problem__intro">
          <p className="problem__label">O problema</p>
          <h2 className="problem__title">Os documentos importantes estão em todo o lado — e por isso em lado nenhum.</h2>
          <p className="problem__text">
            Entre o papel e o digital, a informação de que precisamos para gerir a casa ou o negócio fica fragmentada.
            O resultado é sempre o mesmo: tempo perdido e decisões tomadas sem a visão completa.
          </p>
        </div>

        <ul className="problem__list">
          {PROBLEMS.map((item) => (
            <li key={item.title} className="problem__item">
              <span className="problem__icon">
                <Icon name={item.icon} />
              </span>
              <div>
                <h3 className="problem__item-title">{item.title}</h3>
                <p className="problem__item-text">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
