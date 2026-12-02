import { Cookie, ShieldCheck } from 'lucide-react'

import SiteLayout from '../components/SiteLayout.jsx'
import { COMPANY } from '../data/site.js'
import './CookiesPage.css'

const cookieSections = [
  {
    id: 'o-que-sao',
    title: 'O que são cookies?',
    content: (
      <p>
        Cookies são pequenos ficheiros de texto guardados no dispositivo durante a visita a um
        website. Podem permitir o funcionamento de funcionalidades, memorizar preferências ou
        recolher informação sobre a navegação.
      </p>
    ),
  },
  {
    id: 'categorias',
    title: 'Que tipos de cookies podem ser utilizados?',
    content: (
      <>
        <p>
          As categorias aplicáveis dependem das funcionalidades e dos serviços ativos neste
          website:
        </p>
        <ul>
          <li>
            <strong>Estritamente necessários:</strong> permitem disponibilizar o website e as
            funcionalidades pedidas pelo utilizador, incluindo medidas de segurança.
          </li>
          <li>
            <strong>Preferências:</strong> podem memorizar escolhas, como idioma ou outras
            definições, para melhorar a experiência de navegação.
          </li>
          <li>
            <strong>Estatísticos:</strong> podem ajudar a compreender a utilização do website e a
            melhorar os seus conteúdos.
          </li>
          <li>
            <strong>Marketing:</strong> podem ser utilizados para medir campanhas ou apresentar
            conteúdos promocionais relevantes.
          </li>
        </ul>
        <p>
          Cookies não essenciais, incluindo os de estatística ou marketing, só são utilizados
          mediante consentimento prévio quando exigido pela legislação aplicável. A Paperless não
          utiliza cookies para recolher dados documentais carregados na plataforma.
        </p>
      </>
    ),
  },
  {
    id: 'gestao',
    title: 'Como gerir ou eliminar cookies?',
    content: (
      <>
        <p>
          Pode consultar, bloquear ou eliminar cookies nas definições do navegador que utiliza.
          Estas opções encontram-se normalmente nas secções de privacidade ou segurança.
        </p>
        <p>
          O bloqueio de cookies estritamente necessários poderá afetar o funcionamento de algumas
          funcionalidades. A eliminação de cookies remove também preferências anteriormente
          guardadas.
        </p>
      </>
    ),
  },
  {
    id: 'contactos',
    title: 'Contactos',
    content: (
      <p>
        Para questões sobre a utilização de cookies neste website, contacte a {COMPANY.name} através
        de <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
      </p>
    ),
  },
]

export default function CookiesPage() {
  return (
    <SiteLayout path="/cookies">
      <section className="cookies-hero">
        <div className="container cookies-hero__inner">
          <p className="cookies-hero__eyebrow">
            <Cookie size={18} aria-hidden="true" />
            Informação legal
          </p>
          <h1>Política de Cookies</h1>
          <p className="cookies-hero__intro">
            Saiba como os cookies podem ser utilizados neste website e como pode geri-los.
          </p>
        </div>
      </section>

      <section className="cookies-document" aria-label="Política de cookies">
        <div className="container cookies-document__inner">
          <aside className="cookies-notice">
            <ShieldCheck size={22} aria-hidden="true" />
            <p>
              Os cookies não essenciais dependem do seu consentimento, quando este é exigido. Pode
              gerir as suas preferências nas definições do navegador.
            </p>
          </aside>

          <div className="cookies-content">
            {cookieSections.map((section) => (
              <section key={section.id} id={section.id} className="cookies-section">
                <h2>{section.title}</h2>
                {section.content}
              </section>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  )
}
