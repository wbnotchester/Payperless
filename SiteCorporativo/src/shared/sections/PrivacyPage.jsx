import SiteLayout from '../components/SiteLayout.jsx'
import SectionHeading from '../components/SectionHeading.jsx'

const sections = [
  {
    id: 'introducao',
    title: '1. Introdução',
    content: (
      <>
        <p>A Paperless reconhece a importância da privacidade e da proteção dos dados pessoais dos seus utilizadores, comprometendo-se a tratá-los de forma responsável, transparente e segura.</p>
        <p>A presente Política de Privacidade descreve a forma como são recolhidos, utilizados, armazenados e protegidos os dados pessoaisno âmbito da utilização da plataforma Paperless e dos seus serviços.</p>
        <p>O tratamento de dados é realizado em conformidade com o Regulamento (UE) 2016/679 (Regulamento Geral sobre a Proteção de Dados – RGPD) e demais legislação aplicável.</p>
      </>
    ),
  },
  {
    id: 'responsavel',
    title: '2. Responsável pelo tratamento dos dados',
    content: (
      <>
        <p>A Paperless é responsável pelo tratamento dos dados pessoais recolhidos através da sua plataforma e dos seus canais de contacto.</p>
        <p>Para questões relacionadas com a privacidade e proteção de dados, os utilizadores poderão contactar-nos através dos seguintes meios:</p>
        <ul>
          <li>Entidade: Paperless</li>
          <li>Email: [email de contacto]</li>
          <li>Morada: [morada da entidade, caso aplicável]</li>
        </ul>
      </>
    ),
  },
  {
    id: 'dados',
    title: '3. Dados pessoais recolhidos',
    content: (
      <>
        <p>Dependendo da utilização da plataforma, a Paperless poderá recolher e tratar as seguintes categorias de dados:</p>
        <ul>
          <li>
            <strong>Dados de identificação:</strong> nome e outros elementos
            necessários à identificação do utilizador.
          </li>
          <li>
            <strong>Dados de contacto:</strong> endereço de email e outros
            elementos de contacto fornecidos pelo utilizador.
          </li>
          <li>
            <strong>Dados de autenticação:</strong> credenciais e informação
            necessária à gestão e segurança da conta.
          </li>
          <li>
            <strong>Dados documentais:</strong> informação presente em
            faturas, contratos, recibos e outros documentos carregados
            voluntariamente na plataforma.
          </li>
          <li>
            <strong>Dados de utilização:</strong> informação relativa à
            utilização das funcionalidades, operações realizadas e
            interações com a plataforma.
          </li>
        </ul>
        <p>
          Os documentos carregados poderão conter informação financeira,
          contratual, identificativa ou outras informações pessoais.
          A Paperless limita o tratamento desses dados às finalidades
          necessárias à prestação dos seus serviços.
        </p>
      </>
    ),
  },
  {
    id: 'finalidades',
    title: '4. Finalidades do tratamento',
    content: (
      <>
        <p>
          Os dados pessoais são tratados para finalidades específicas,
          legítimas e relacionadas com o funcionamento da plataforma,
          nomeadamente:
        </p>
        <ul>
          <li>Criação, gestão e manutenção das contas dos utilizadores.</li>
          <li>Disponibilização dos serviços de armazenamento documental.</li>
          <li>Leitura, interpretação e classificação automática de documentos.</li>
          <li>Extração e organização de informação relevante.</li>
          <li>Pesquisa, consulta e gestão dos documentos armazenados.</li>
          <li>Garantia da segurança e prevenção de utilizações indevidas.</li>
          <li>Prestação de apoio técnico e resposta a pedidos dos utilizadores.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'ia',
    title: '5. Utilização de inteligência artificial — Mistral AI',
    content: (
      <>
        <p>
          A Paperless integra tecnologia de inteligência artificial
          disponibilizada pela Mistral AI, utilizada para apoiar a leitura,
          interpretação e extração automática de informação presente
          nos documentos carregados pelos utilizadores.
        </p>
        <p>
          Quando um documento é submetido a processamento automático,
          determinados conteúdos poderão ser transmitidos à infraestrutura
          da Mistral AI através de uma interface de programação
          (API), exclusivamente para executar as operações necessárias
          à análise documental.
        </p>
        <p>
          Este processamento permite, por exemplo, identificar elementos
          como datas, valores, entidades emissoras, referências contratuais
          e outras informações relevantes para a organização dos documentos.
        </p>
        <p>
          A utilização desta tecnologia implica o envolvimento de um
          prestador externo no processamento dos dados. A Paperless
          compromete-se a avaliar as condições de tratamento aplicáveis,
          incluindo as garantias contratuais, as medidas de segurança
          e as condições de conservação dos dados estabelecidas com
          o prestador.
        </p>
        <p>
          A inteligência artificial funciona como uma ferramenta de apoio
          à organização e interpretação documental. Os resultados
          produzidos automaticamente poderão conter imprecisões e
          deverão ser verificados pelo utilizador sempre que necessário.
        </p>
        <p>
          Os dados documentais não deverão ser utilizados para finalidades
          incompatíveis com as que justificaram a sua recolha e
          processamento.
        </p>
      </>
    ),
  },
  {
    id: 'partilha',
    title: '6. Partilha de dados com terceiros',
    content: (
      <>
        <p>
          A Paperless não comercializa nem disponibiliza os dados pessoais
          dos seus utilizadores a terceiros para fins publicitários.
        </p>
        <p>
          Poderá existir partilha de dados com prestadores de serviços
          tecnológicos estritamente necessários ao funcionamento da
          plataforma, nomeadamente fornecedores de infraestrutura,
          armazenamento e inteligência artificial.
        </p>
        <p>
          Estes prestadores apenas deverão tratar os dados na medida
          necessária à prestação dos serviços contratados e de acordo
          com as condições e obrigações de proteção de dados aplicáveis.
        </p>
      </>
    ),
  },
  {
    id: 'conservacao',
    title: '7. Conservação dos dados',
    content: (
      <>
        <p>
          Os dados pessoais são conservados apenas durante o período
          necessário ao cumprimento das finalidades para as quais foram
          recolhidos, sem prejuízo de prazos de conservação impostos
          por obrigações legais.
        </p>
        <p>
          Os documentos e respetiva informação permanecem associados
          à conta do utilizador durante o período de utilização do serviço,
          de acordo com as funcionalidades e opções de gestão disponíveis.
        </p>
        <p>
          Os períodos de conservação aplicáveis aos dados processados
          pelos prestadores externos são igualmente considerados,
          tendo em conta as condições contratuais e técnicas estabelecidas.
        </p>
      </>
    ),
  },
  {
    id: 'seguranca',
    title: '8. Segurança e proteção dos dados',
    content: (
      <>
        <p>
          A Paperless adota medidas técnicas e organizacionais destinadas
          a proteger os dados pessoais contra acessos não autorizados,
          perda, destruição, alteração ou divulgação indevida.
        </p>
        <p>
          Estas medidas incluem, de acordo com a infraestrutura
          implementada:
        </p>
        <ul>
          <li>Controlo de acesso às contas dos utilizadores.</li>
          <li>Proteção dos mecanismos de autenticação.</li>
          <li>Utilização de ligações seguras na transmissão de dados.</li>
          <li>Controlo de permissões de acesso à informação.</li>
          <li>Medidas de proteção da infraestrutura e dos sistemas.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'direitos',
    title: '9. Direitos dos titulares dos dados',
    content: (
      <>
        <p>
          Nos termos do RGPD, os utilizadores dispõem de diversos direitos
          relativamente aos seus dados pessoais, incluindo:
        </p>
        <ul>
          <li><strong>Acesso:</strong> obter confirmação sobre o tratamento dos seus dados e aceder aos mesmos.</li>
          <li><strong>Retificação:</strong> solicitar a correção de dados incorretos ou incompletos.</li>
          <li><strong>Apagamento:</strong> solicitar a eliminação dos seus dados, nos termos legalmente aplicáveis.</li>
          <li><strong>Limitação:</strong> solicitar a restrição do tratamento em determinadas circunstâncias.</li>
          <li><strong>Portabilidade:</strong> receber os dados fornecidos num formato estruturado, nos casos previstos no RGPD.</li>
          <li><strong>Oposição:</strong> opor-se a determinados tratamentos de dados pessoais.</li>
          <li><strong>Retirada do consentimento:</strong> retirar o consentimento quando o tratamento tenha essa base legal.</li>
        </ul>
        <p>
          Para exercer estes direitos, os utilizadores poderão contactar
          a Paperless através do endereço de email indicado nesta política.
        </p>
        <p>
          Os utilizadores têm ainda o direito de apresentar reclamação
          junto da Comissão Nacional de Proteção de Dados (CNPD).
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: '10. Cookies',
    content: (
      <>
        <p>
          O website poderá utilizar cookies e tecnologias semelhantes
          para assegurar o seu funcionamento, melhorar a experiência
          de navegação e, quando aplicável, analisar a utilização
          dos seus conteúdos.
        </p>
        <p>
          Os cookies não essenciais apenas deverão ser utilizados
          mediante o consentimento prévio do utilizador, quando exigido
          pela legislação aplicável.
        </p>
      </>
    ),
  },
  {
    id: 'alteracoes',
    title: '11. Alterações à política de privacidade',
    content: (
      <p>
        A Paperless reserva-se o direito de atualizar a presente Política
        de Privacidade sempre que necessário, nomeadamente em consequência
        de alterações legais, técnicas ou funcionais da plataforma.
        A versão atualizada será disponibilizada nesta página,
        acompanhada da respetiva data de revisão.
      </p>
    ),
  },
  {
    id: 'contactos',
    title: '12. Contactos',
    content: (
      <p>
        Para qualquer questão, esclarecimento ou pedido relacionado
        com a presente Política de Privacidade ou com o tratamento
        dos seus dados pessoais, poderá contactar a Paperless através
        de [email de privacidade].
      </p>
    ),
  },
]

function PrivacyPage() {
  return (
    <SiteLayout path="/privacidade">
      <section className="section section--white">
        <div className="container" style={{ maxWidth: '800px' }}>
          <SectionHeading label="Legal" title="Política de Privacidade" text="A sua privacidade é importante para nós. Saiba como a Paperless recolhe, utiliza e protege os seus dados pessoais."/>

          <div className="privacy-meta">
            <p>Última atualização: [data]</p>
            <p>Em vigor desde: [data]</p>
          </div>

          <nav className="privacy-index" aria-label="Índice da política de privacidade">
            <h2>Índice</h2>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="privacy-content">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="privacy-section"
              >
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

export default PrivacyPage
