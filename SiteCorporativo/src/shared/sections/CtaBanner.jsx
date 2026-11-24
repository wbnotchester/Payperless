import React from 'react'
import { ArrowRight } from 'lucide-react'

import Button from '../components/Button.jsx'
import './CtaBanner.css'

export default function CtaBanner() {
  return (
    <section className="cta">
      <div className="container">
        <div className="cta__panel">
          <div className="cta__copy">
            <h2 className="cta__title">Está na altura de simplificar a gestão dos seus documentos.</h2>
            <p className="cta__text">
              Fale connosco para saber mais sobre a plataforma, o calendário de lançamento ou como se pode adaptar à sua
              realidade.
            </p>
          </div>
          <div className="cta__actions">
            <Button to="/contactos" variant="light" size="lg">
              Entrar em contacto
              <ArrowRight size={18} />
            </Button>
            <Button to="/como-funciona" variant="ghost-light" size="lg">
              Ver como funciona
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
