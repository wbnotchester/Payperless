import React, { useState } from 'react'
import { ArrowRight, Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'

import SectionHeading from '../components/SectionHeading.jsx'
import { NEWS, NEWS_CATEGORIES, formatDate } from '../data/content.js'
import './NewsGrid.css'

export default function NewsGrid({ limit, showAllLink = false, showHeading = true, filterable = false, featured = false }) {
  const [category, setCategory] = useState('Todas')

  const filtered = category === 'Todas' ? NEWS : NEWS.filter((n) => n.category === category)
  const items = limit ? filtered.slice(0, limit) : filtered
  const [lead, ...rest] = items
  const showLead = featured && category === 'Todas' && lead

  return (
    <section className="section news" id="noticias">
      <div className="container">
        {showHeading && (
          <div className="news__head">
            <SectionHeading
              label="Notícias"
              title="Ideias sobre IA, OCR e organização documental."
              text="Artigos demonstrativos sobre as tecnologias e os hábitos que tornam a gestão de documentos mais simples."
            />
            {showAllLink && (
              <Link to="/noticias" className="text-link news__all">
                Ver todas as notícias
                <ArrowRight size={16} />
              </Link>
            )}
          </div>
        )}

        {filterable && (
          <div className="news__filters" role="tablist" aria-label="Filtrar por categoria">
            {NEWS_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`news__filter${category === cat ? ' is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {showLead && <NewsCard article={lead} variant="lead" />}

        <ul className={`news__grid${showLead ? ' news__grid--two' : ''}`}>
          {(showLead ? rest : items).map((article) => (
            <li key={article.id}>
              <NewsCard article={article} />
            </li>
          ))}
        </ul>

        {items.length === 0 && <p className="news__empty">Ainda não há artigos nesta categoria.</p>}
      </div>
    </section>
  )
}

function NewsCard({ article, variant = 'default' }) {
  return (
    <Link to={`/noticias/${article.id}`} className={`news-card news-card--${variant}`}>
      <div className="news-card__media">
        <img src={article.image} alt="" loading="lazy" />
      </div>
      <div className="news-card__body">
        <div className="news-card__meta">
          <span className="news-card__category">{article.category}</span>
          <span className="news-card__date">
            <Calendar size={14} />
            <time dateTime={article.date}>{formatDate(article.date)}</time>
          </span>
        </div>
        <h3 className="news-card__title">{article.title}</h3>
        <p className="news-card__excerpt">{article.excerpt}</p>
        <span className="news-card__more">
          Ler artigo
          <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  )
}
