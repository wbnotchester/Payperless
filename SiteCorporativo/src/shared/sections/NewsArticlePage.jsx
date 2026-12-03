import { ArrowLeft, CalendarDays, ExternalLink } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'

import SectionHeading from '../components/SectionHeading.jsx'
import SiteLayout from '../components/SiteLayout.jsx'
import { formatDate, NEWS } from '../data/content.js'
import './NewsArticlePage.css'

export default function NewsArticlePage() {
  const { id } = useParams()
  const article = NEWS.find((item) => item.id === id)

  if (!article) return <Navigate to="/noticias" replace />

  return (
    <SiteLayout path={`/noticias/${id}`}>
      <article className="news-article">
        <div className="container news-article__inner">
          <Link to="/noticias" className="text-link news-article__back">
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar às notícias
          </Link>

          <div className="news-article__card">
            <header className="news-article__header">
              <SectionHeading as="h1" label={article.category} title={article.title} text={article.excerpt} />
              <div className="news-article__meta">
                <span>
                  <CalendarDays size={15} aria-hidden="true" />
                  <time dateTime={article.date}>{formatDate(article.date)}</time>
                </span>
                <span>{article.readTime} de leitura</span>
              </div>
              {article.image && <img className="news-article__image" src={article.image} alt="" />}
            </header>

            <div className="news-article__content">
              {article.sections?.map((section) => (
                <section className="news-article__section" key={section.heading}>
                  <h2>{section.heading}</h2>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={`${section.heading}-${index}`}>{paragraph}</p>
                  ))}
                </section>
              ))}

              {article.relatedLinks?.length > 0 && (
                <section className="news-article__sources" aria-labelledby="news-article-sources">
                  <h2 id="news-article-sources">Fontes e leituras relacionadas</h2>
                  <ul>
                    {article.relatedLinks.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${source.title} — ${source.publisher} (abre num novo separador)`}
                        >
                          <span>
                            <strong>{source.title}</strong>
                            <small>{source.publisher}</small>
                          </span>
                          <ExternalLink size={17} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>
      </article>
    </SiteLayout>
  )
}
