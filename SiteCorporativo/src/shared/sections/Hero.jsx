import React from 'react'
import { ArrowRight } from 'lucide-react'

import Button from '../components/Button.jsx'
import HeroVisual from './HeroVisual.jsx'
import './Hero.css'

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="container hero__inner">
        <div className="hero__copy">
          <h1 className="hero__title">
            Todos os seus documentos. <span className="hero__title-accent">Num só lugar.</span> Sem complicações.
          </h1>
          <p className="hero__lead">
            Uma plataforma que usa OCR e Inteligência Artificial para reconhecer, classificar e extrair a informação de
            faturas, recibos, contratos e comprovativos — para que encontre tudo pelo conteúdo e acompanhe as suas
            despesas sem esforço.
          </p>
          <div className="hero__actions">
            <Button to="/solucao" size="lg">
              Descobrir a solução
              <ArrowRight size={18} />
            </Button>
            <Button to="/como-funciona" variant="secondary" size="lg">
              Como funciona
            </Button>
          </div>
          <p className="hero__audience">Pensada para pessoas singulares, famílias e pequenas empresas.</p>
        </div>

        <HeroVisual />
      </div>
    </section>
  )
}
