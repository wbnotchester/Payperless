import React from 'react'
import { Check, Search, ScanLine } from 'lucide-react'

import './HeroVisual.css'

// Ilustração do hero: uma fatura a ser lida por OCR, com os dados extraídos ao lado.
export default function HeroVisual() {
  return (
    <div className="hv" aria-hidden="true">
      <div className="hv__search">
        <Search size={18} />
        <span className="hv__search-text">fatura da luz de março</span>
        <span className="hv__search-count">1 resultado</span>
      </div>

      <div className="hv__stage">
        <div className="hv__doc">
          <div className="hv__doc-head">
            <div>
              <p className="hv__doc-type">Fatura</p>
              <p className="hv__doc-num">FT 2025/0318</p>
            </div>
            <span className="hv__doc-logo" />
          </div>
          <div className="hv__lines">
            <span style={{ width: '72%' }} />
            <span style={{ width: '54%' }} />
            <span style={{ width: '64%' }} />
          </div>
          <div className="hv__table">
            <div className="hv__row">
              <span style={{ width: '46%' }} />
              <span className="hv__row-val" />
            </div>
            <div className="hv__row">
              <span style={{ width: '38%' }} />
              <span className="hv__row-val" />
            </div>
            <div className="hv__row">
              <span style={{ width: '52%' }} />
              <span className="hv__row-val" />
            </div>
          </div>
          <div className="hv__total">
            <span>Total</span>
            <strong>64,90 €</strong>
          </div>
          <div className="hv__beam" />
        </div>

        <div className="hv__panel">
          <div className="hv__panel-head">
            <ScanLine size={16} />
            <span>Dados extraídos</span>
          </div>
          <dl className="hv__fields">
            <div>
              <dt>Fornecedor</dt>
              <dd>Energia Exemplo, S.A.</dd>
            </div>
            <div>
              <dt>Data</dt>
              <dd>18/03/2025</dd>
            </div>
            <div>
              <dt>Valor</dt>
              <dd>64,90 €</dd>
            </div>
            <div>
              <dt>IVA</dt>
              <dd>12,14 €</dd>
            </div>
          </dl>
          <div className="hv__category">
            <span className="hv__chip">Casa · Energia</span>
            <span className="hv__ok">
              <Check size={14} strokeWidth={2.5} />
              Arquivado
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
