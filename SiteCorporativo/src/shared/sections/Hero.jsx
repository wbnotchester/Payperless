import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import ProductAccess from '../components/ProductAccess.jsx'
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
            Uma plataforma que usa Inteligência Artificial para reconhecer, classificar e extrair a informação de faturas, recibos, contratos e comprovativos, para que encontre tudo pelo conteúdo e acompanhe as suas despesas sem esforço.
          </p>
          <ProductAccess className="hero__product-access" />
          <div className="hero__actions">
            <Link to="/solucao" className="text-link">
              Descobrir a solução <ArrowRight size={16} />
            </Link>
            <Link to="/como-funciona" className="text-link">
              Como funciona <ArrowRight size={16} />
            </Link>
          </div>
          <p className="hero__audience">Pensada para a sua família, ou a sua pequena empresa.</p>
        </div>

        <HeroVisual />
      </div>
    </section>
  )
}
