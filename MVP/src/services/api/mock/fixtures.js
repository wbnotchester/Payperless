// Documentos de exemplo, todos FICTÍCIOS (entidades, NIF e valores inventados).
//
// Servem para três coisas:
//  1. scripts/generate-samples.mjs gera a partir daqui os ficheiros de public/samples/;
//  2. a API simulada usa estas anotações como "resultado do OCR" quando recebe um destes ficheiros;
//  3. o botão "Carregar documentos de exemplo" passa-os pelo fluxo normal (upload → revisão → confirmar).
//
// Também são o embrião do dataset de teste do RT01 (≥ 30 documentos anotados, meta ≥ 85 %).
// Campos com `value: null` simulam um campo que o OCR não identificou (RF07–RF12).
// Este ficheiro não pode usar o alias "@/": é importado pelo script de geração em Node.

/**
 * @typedef {object} SampleField
 * @property {string | number | null} value
 * @property {number} [confidence]
 */

/**
 * @typedef {object} SampleDocument
 * @property {string} name          nome do ficheiro em public/samples/
 * @property {'application/pdf' | 'image/png' | 'image/jpeg'} mimeType
 * @property {boolean} autoConfirm  o carregamento de exemplos confirma-o (simula um documento já revisto)
 * @property {boolean} [fail]       a extração simulada falha (documento ilegível)
 * @property {string[]} lines       texto impresso no documento (e "texto extraído" do OCR)
 * @property {{ type: SampleField, issuer: SampleField, date: SampleField, amountCents: SampleField, category: SampleField }} [fields]
 */

const NOTICE = 'DOCUMENTO FICTÍCIO · apenas para demonstração do Payperless'

const field = (value, confidence) => (value === null ? { value } : { value, confidence })

function electricity(month, day, amountCents, confidence = 0.95) {
  const date = `2026-${month}-${day}`
  const euros = (amountCents / 100).toFixed(2).replace('.', ',')
  return {
    name: `fatura-luz-2026-${month}.pdf`,
    mimeType: 'application/pdf',
    autoConfirm: true,
    lines: [
      'Luz Atlântica, S.A.',
      'NIF 000 000 001 (fictício)',
      `Fatura n.º LA-2026/${month}${day}`,
      `Data de emissão: ${day}/${month}/2026`,
      'Fornecimento de eletricidade - período mensal',
      `Total a pagar: ${euros} €`,
    ],
    fields: {
      type: field('invoice', 0.98),
      issuer: field('Luz Atlântica, S.A.', confidence),
      date: field(date, 0.97),
      amountCents: field(amountCents, 0.96),
      category: field('utilities', 0.9),
    },
  }
}

function rent(month) {
  return {
    name: `recibo-renda-2026-${month}.pdf`,
    mimeType: 'application/pdf',
    autoConfirm: true,
    lines: [
      'Imobiliária Sol Nascente, Lda.',
      'NIF 000 000 002 (fictício)',
      `Recibo de renda n.º SN-${month}/2026`,
      `Data: 01/${month}/2026`,
      'Renda mensal - habitação',
      'Valor recebido: 650,00 €',
    ],
    fields: {
      type: field('receipt', 0.97),
      issuer: field('Imobiliária Sol Nascente, Lda.', 0.94),
      date: field(`2026-${month}-01`, 0.98),
      amountCents: field(65000, 0.99),
      category: field('housing', 0.93),
    },
  }
}

/** @type {SampleDocument[]} */
export const SAMPLE_DOCUMENTS = [
  electricity('07', '06', 7210),
  electricity('08', '05', 7533),
  electricity('09', '05', 6120),
  electricity('10', '06', 5874),
  electricity('11', '05', 6842),
  electricity('12', '01', 7105),
  rent('07'),
  rent('08'),
  rent('09'),
  rent('10'),
  rent('11'),
  rent('12'),
  {
    name: 'fatura-software-2026-09.pdf',
    mimeType: 'application/pdf',
    autoConfirm: true,
    lines: [
      'Nuvem Clara Software, Lda.',
      'NIF 000 000 003 (fictício)',
      'Fatura n.º NC-2026-0915',
      'Data: 15/09/2026',
      'Subscrição anual - editor de documentos',
      'Total: 12,30 €',
    ],
    fields: {
      type: field('invoice', 0.96),
      issuer: field('Nuvem Clara Software, Lda.', 0.91),
      date: field('2026-09-15', 0.95),
      amountCents: field(1230, 0.93),
      category: field('software', 0.82),
    },
  },
  {
    name: 'fatura-farmacia-2026-10.pdf',
    mimeType: 'application/pdf',
    autoConfirm: true,
    lines: [
      'Farmácia Central do Bairro',
      'NIF 000 000 004 (fictício)',
      'Fatura-recibo n.º FC 2026/1022',
      'Data: 22/10/2026',
      'Medicamentos e produtos de saúde',
      'Total: 18,90 €',
    ],
    fields: {
      type: field('invoice', 0.88),
      issuer: field('Farmácia Central do Bairro', 0.9),
      date: field('2026-10-22', 0.94),
      amountCents: field(1890, 0.95),
      category: field('health', 0.92),
    },
  },
  {
    name: 'comprovativo-passe-2026-10.pdf',
    mimeType: 'application/pdf',
    autoConfirm: true,
    lines: [
      'Transportes Metropolitanos do Rio',
      'NIF 000 000 005 (fictício)',
      'Comprovativo de pagamento',
      'Data: 01/10/2026',
      'Passe mensal - outubro',
      'Montante pago: 40,00 €',
    ],
    fields: {
      type: field('proof_of_payment', 0.93),
      issuer: field('Transportes Metropolitanos do Rio', 0.89),
      date: field('2026-10-01', 0.97),
      amountCents: field(4000, 0.98),
      category: field('transport', 0.95),
    },
  },
  {
    name: 'fatura-internet-2026-11.pdf',
    mimeType: 'application/pdf',
    autoConfirm: true,
    lines: [
      'TeleNorte Comunicações, S.A.',
      'NIF 000 000 006 (fictício)',
      'Fatura n.º TN-778120',
      'Data: 12/11/2026',
      'Internet e telefone fixo - novembro',
      'Total a pagar: 39,99 €',
    ],
    fields: {
      type: field('invoice', 0.97),
      issuer: field('TeleNorte Comunicações, S.A.', 0.92),
      date: field('2026-11-12', 0.96),
      amountCents: field(3999, 0.97),
      category: field('utilities', 0.91),
    },
  },
  {
    name: 'talao-supermercado-2026-11.png',
    mimeType: 'image/png',
    autoConfirm: true,
    lines: [
      'Mercado da Esquina',
      'NIF 000 000 007 (fictício)',
      'Talão n.º 0451',
      'Data: 18/11/2026',
      'Compras de mercearia',
      'TOTAL: 47,13 €',
    ],
    fields: {
      type: field('receipt', 0.86),
      issuer: field('Mercado da Esquina', 0.81),
      date: field('2026-11-18', 0.9),
      amountCents: field(4713, 0.88),
      category: field('food', 0.94),
    },
  },
  // Os três seguintes ficam por confirmar, para demonstrar a revisão e o estado "Falhou"
  {
    name: 'contrato-arrendamento.pdf',
    mimeType: 'application/pdf',
    autoConfirm: false,
    lines: [
      'Contrato de arrendamento para habitação',
      'Senhorio: Imobiliária Sol Nascente, Lda.',
      'NIF 000 000 002 (fictício)',
      'Celebrado em 01/07/2026, por 2 anos',
      'Renda mensal conforme cláusula 3.ª',
    ],
    fields: {
      type: field('contract', 0.95),
      issuer: field('Imobiliária Sol Nascente, Lda.', 0.78),
      date: field('2026-07-01', 0.83),
      amountCents: field(null), // um contrato não tem "total a pagar"
      category: field('housing', 0.88),
    },
  },
  {
    name: 'fatura-ginasio-2026-12.pdf',
    mimeType: 'application/pdf',
    autoConfirm: false,
    lines: [
      'Ginásio Forma Viva',
      'NIF 000 000 008 (fictício)',
      'Fatura n.º FV/2026/1201',
      'Data: 01/12/2026',
      'Mensalidade',
      'Total: 35,00 €',
    ],
    fields: {
      type: field('invoice', 0.94),
      issuer: field('Ginásio Forma Viva', 0.87),
      date: field('2026-12-01', 0.92),
      amountCents: field(3500, 0.9),
      category: field(null), // o OCR não conseguiu classificar
    },
  },
  {
    name: 'digitalizacao-ilegivel.jpg',
    mimeType: 'image/jpeg',
    autoConfirm: false,
    fail: true,
    lines: ['(digitalização desfocada e ilegível)'],
  },
]

export const SAMPLE_NOTICE = NOTICE
