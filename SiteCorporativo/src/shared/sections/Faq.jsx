import { ChevronDown } from 'lucide-react'

import SectionHeading from '../components/SectionHeading.jsx'
import './Faq.css'

const FAQ_ITEMS = [
  {
    question: 'Que tipos de documentos e ficheiros posso carregar?',
    answer:
      'O MVP permite carregar faturas, recibos, contratos, comprovativos e outros documentos em PDF, JPEG ou PNG, até 10 MB por ficheiro.',
  },
  {
    question: 'Que informação é extraída dos documentos?',
    answer:
      'O fluxo identifica o tipo de documento, a entidade ou emitente, a data, o valor e a categoria. Também pode consultar o texto reconhecido e verificar os campos antes de os confirmar.',
  },
  {
    question: 'A extração por OCR e Inteligência Artificial já está ativa?',
    answer:
      'Não nesta versão: o OCR e o processamento são simulados para demonstrar o fluxo da aplicação. Os resultados não devem ser interpretados como uma leitura real ou como um serviço de OCR em produção.',
  },
  {
    question: 'Posso corrigir os dados antes de os guardar?',
    answer:
      'Sim. Pode rever e corrigir os campos extraídos, guardar um rascunho e confirmar o documento. Também pode voltar a editar os dados depois da confirmação.',
  },
  {
    question: 'Como posso encontrar um documento?',
    answer:
      'Pode pesquisar por entidade, tipo ou categoria e filtrar por tipo, entidade, categoria, intervalo de datas e estado. A pesquisa por linguagem natural ou pelo texto integral do documento não faz parte deste MVP.',
  },
  {
    question: 'O que mostra o painel de despesas?',
    answer:
      'O painel resume os documentos confirmados: despesas do mês, comparação com o mês anterior, valores por categoria, evolução dos últimos seis meses e documentos confirmados recentemente.',
  },
  {
    question: 'Os documentos por rever já entram nos totais?',
    answer:
      'Não. Só os documentos confirmados com data e valor entram nos totais do painel. Os restantes continuam disponíveis no arquivo para revisão.',
  },
  {
    question: 'Posso carregar documentos reais?',
    answer:
      'Por enquanto, use apenas documentos fictícios ou anonimizados. O backend e o OCR ainda são simulados e a avaliação RGPD do serviço está por concluir. No modo de demonstração, os dados ficam guardados neste browser e as contas de demonstração são isoladas entre si.',
  },
]

export default function Faq() {
  return (
    <section className="section section--white faq" id="faq">
      <div className="container">
        <SectionHeading
          label="Dúvidas frequentes"
          title="Perguntas frequentes"
          text="Respostas sobre as funcionalidades disponíveis e os limites desta versão de demonstração."
        />
        <div className="faq__list">
          {FAQ_ITEMS.map(({ question, answer }) => (
            <details className="faq__item" key={question}>
              <summary className="faq__question">
                <span>{question}</span>
                <ChevronDown className="faq__icon" size={20} aria-hidden="true" />
              </summary>
              <p className="faq__answer">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
