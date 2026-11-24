import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'

import SiteLayout from './shared/components/SiteLayout.jsx'
import SectionHeading from './shared/components/SectionHeading.jsx'
import Hero from './shared/sections/Hero.jsx'
import Problem from './shared/sections/Problem.jsx'
import About from './shared/sections/About.jsx'
import Features from './shared/sections/Features.jsx'
import Steps from './shared/sections/Steps.jsx'
import Audience from './shared/sections/Audience.jsx'
import Testimonials from './shared/sections/Testimonials.jsx'
import NewsGrid from './shared/sections/NewsGrid.jsx'
import CtaBanner from './shared/sections/CtaBanner.jsx'
import ContactSection from './shared/sections/ContactSection.jsx'
import { NEWS } from './shared/data/content.js'
import './App.css'

function HomePage() {
  return (
    <SiteLayout path="/">
      <Hero />
      <Problem />
      <About />
      <Features />
      <Steps />
      <Audience />
      <Testimonials />
      <NewsGrid limit={3} showAllLink />
      <CtaBanner />
      <ContactSection />
    </SiteLayout>
  )
}

function AboutPage() {
  return (
    <SiteLayout path="/sobre-nos">
      <About />
      <Testimonials />
      <CtaBanner />
    </SiteLayout>
  )
}

function SolutionPage() {
  return (
    <SiteLayout path="/solucao">
      <Features />
      <Audience />
      <CtaBanner />
    </SiteLayout>
  )
}

function HowItWorksPage() {
  return (
    <SiteLayout path="/como-funciona">
      <Steps />
      <section className="section section--white" id="faq">
        <div className="container">
          <SectionHeading label="Duvidas frequentes" title="Perguntas frequentes" />
        </div>
      </section>
      <CtaBanner />
    </SiteLayout>
  )
}

function NewsPage() {
  return (
    <SiteLayout path="/noticias">
      <NewsGrid />
    </SiteLayout>
  )
}

function ArticlePage() {
  const { id } = useParams()
  const article = NEWS.find((item) => item.id === id)

  if (!article) return <Navigate to="/noticias" replace />

  return (
    <SiteLayout path={`/noticias/${id}`}>
      <article className="section section--white">
        <div className="container" style={{ maxWidth: '800px' }}>
          <SectionHeading label={article.category} title={article.title} text={article.excerpt} />
          {article.image && (
            <img
              src={article.image}
              alt=""
              style={{ width: '100%', borderRadius: 'var(--radius-lg)', marginTop: '32px' }}
            />
          )}
        </div>
      </article>
    </SiteLayout>
  )
}

function ContactPage() {
  return (
    <SiteLayout path="/contactos">
      <ContactSection />
    </SiteLayout>
  )
}

function PrivacyPage() {
  return (
    <SiteLayout path="/privacidade">
      <section className="section section--white">
        <div className="container" style={{ maxWidth: '800px' }}>
          <SectionHeading
            label="Legal"
            title="Politica de Privacidade"
            text="Esta pagina descreve a utilizacao e protecao dos dados recolhidos pelo website."
          />
        </div>
      </section>
    </SiteLayout>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sobre-nos" element={<AboutPage />} />
        <Route path="/solucao" element={<SolutionPage />} />
        <Route path="/como-funciona" element={<HowItWorksPage />} />
        <Route path="/noticias" element={<NewsPage />} />
        <Route path="/noticias/:id" element={<ArticlePage />} />
        <Route path="/contactos" element={<ContactPage />} />
        <Route path="/privacidade" element={<PrivacyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
