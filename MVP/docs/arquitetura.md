# Arquitetura do MVP web (incremento 1, "30% do MVP")

> Estado em 01/12/2026: blocos M0–M3 feitos; M4 com testes e documentação feitos e deploy por fazer.
> Plano e justificação: `analise/ANALISE_MVP_30.md` (fora deste repositório, na pasta da equipa).

## Em uma frase

Todo o percurso do utilizador no browser (login → carregar → rever e corrigir → arquivo e pesquisa
→ detalhe → painel) está feito em React, sobre uma **API simulada no próprio browser** que cumpre o
mesmo contrato que a futura API Node.js/MySQL. Trocar uma pela outra é mudar uma variável de
ambiente.

## O que é real e o que é simulado

| Parte                                                     | Neste incremento                                                      | Real (fases seguintes)                                                           |
| --------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Ecrãs, navegação, validação de formulários                | **Real**                                                              | —                                                                                |
| Validação do ficheiro (extensão, MIME, assinatura, 10 MB) | **Real** no browser; repetida na API simulada                         | Obrigatória no servidor (RF06)                                                   |
| Contrato da API (`docs/api-contract.md`)                  | **Real** (proposta v0.2)                                              | Implementado pelo backend Node.js                                                |
| Autenticação                                              | Simulada: 2 contas demo, token opaco guardado no `localStorage`       | API Node.js + MySQL (RF01–RF03)                                                  |
| Isolamento entre contas                                   | Simulado na API mock (404 para documentos de outra conta)             | No servidor, testado com 2 contas (10.3)                                         |
| Armazenamento dos metadados                               | `localStorage` do browser                                             | MySQL (RF16)                                                                     |
| Armazenamento dos originais                               | IndexedDB do browser                                                  | Object storage privado (RF15)                                                    |
| OCR/IA                                                    | **Simulado**: anotações dos exemplos ou palpite pelo nome do ficheiro | Adaptador Mistral atrás de uma interface (RF20), depois da avaliação RGPD (RF21) |
| Cálculos do painel                                        | Funções puras em `features/dashboard/selectors.js`                    | SQL no backend, com o mesmo resultado                                            |

Consequência para o critério de "feito" (PMP l.539): os requisitos com parte de servidor ficam como
**"UI concluída / aguarda API"**. Nenhum ecrã mostra valores escritos no código: o painel só usa o
que a API devolve (RQ01 fica verificável quando houver MySQL).

## Camadas

```
pages/            um componente por rota; compõe features e componentes
  └─ features/    lógica de cada área (auth, documents, upload, dashboard, samples)
       └─ services/api/client.js   escolhe a implementação: mock ou http
            ├─ mock/   API simulada (localStorage + IndexedDB, latência, falhas, OCR simulado)
            └─ http/   cliente REST para a API Node.js
components/ui/    primitivas do design system (Button, Field, Card, Tabs, Pagination, Alert…)
lib/              utilitários sem React: formatação pt-PT, dinheiro, validação de ficheiros…
```

- Os ecrãs importam só `api` de `services/api/client.js`. Não sabem qual implementação está ativa.
- `services/api/contract.js` tem os tipos (JSDoc), as taxonomias, os limites e o `ApiError`.
- `lib/useResource.js` faz os pedidos dos ecrãs: mantém o resultado anterior enquanto chega o
  seguinte (sem "piscar" ao filtrar ou no polling). Não se usou TanStack Query (previsto na análise)
  porque o hook cobre o que este incremento precisa sem mais uma dependência.

## Mudar para a API real

```bash
# .env.local
VITE_API_MODE=http
VITE_API_URL=https://api.exemplo.pt/api
```

O cliente HTTP (`services/api/http/index.js`) já envia `Authorization: Bearer <token>`, faz upload
em `multipart/form-data`, converte erros `{ error: { code, message, details } }` em `ApiError` e
limpa o token num `401`.

## Fluxo de um documento

```
upload ──► processing ──► needs_review ──► confirmed
               │                ▲   │          │
               └──► failed      │   └─ PATCH ──┘ (corrigir antes ou depois de confirmar)
```

1. **Carregar** (`/app/upload`): o browser valida o ficheiro e envia-o. A API valida outra vez e
   cria o documento em `processing`.
2. **Extração**: na API simulada termina ao fim de `VITE_MOCK_PROCESSING_MS` (2,5 s por omissão).
   A página de revisão pergunta o estado a cada segundo.
3. **Rever** (`/app/documents/:id/review`): os campos vêm pré-preenchidos; cada um mostra se foi
   extraído (com a confiança), se a confiança é baixa (< 80 %) ou se não foi identificado.
4. **Confirmar**: só os confirmados contam no painel e no filtro "Confirmado".

## Painel

- `GET /api/dashboard?month=AAAA-MM` (formato no contrato).
- Cada documento conta no mês da **data do documento**, não no mês em que foi carregado.
- Gráficos em HTML/CSS, sem biblioteca: barras por categoria (um só tom, valores escritos) e
  colunas dos 6 meses (ênfase no mês escolhido, tooltip por rato e teclado, vista em tabela).
  As duas cores foram validadas sobre o cartão branco (`--color-chart-*` em `styles/index.css`).

## Documentos de exemplo

- Definidos e anotados em `services/api/mock/fixtures.js` (20 documentos, entidades e NIF
  fictícios). `npm run samples` gera os ficheiros em `public/samples/` (os PNG/JPEG usam `sips`,
  só em macOS; os ficheiros gerados estão versionados).
- O botão "Carregar documentos de exemplo" passa-os pelo fluxo normal da API: 17 ficam
  confirmados, 2 por rever e 1 falha. Nada é escrito diretamente no armazenamento.
- São também o início do dataset do RT01 (≥ 30 documentos anotados; meta ≥ 85 % em emitente, data
  e valor): faltam 10+ documentos e a medição com o OCR real.

## Segurança e privacidade (estado atual)

- Sem segredos no código nem em variáveis `VITE_` (que vão para o browser) (RF22).
- O token fica no `localStorage`. Na API real, preferir expiração curta; se o backend usar
  cookies, `HttpOnly` + `SameSite` e o cliente HTTP muda pouco.
- O destino depois do login só aceita caminhos internos `/app…` (evita open redirect).
- Pré-visualização do original por URL `blob:` local, revogado ao sair da página.
- Aviso permanente "Modo demonstração" e indicação para usar só documentos fictícios até à
  avaliação RGPD do OCR (RF21).

## Limites conhecidos

- Os dados da API simulada ficam só neste browser; limpar os dados do site apaga tudo.
- Sem registo de conta, recuperação de palavra-passe, eliminação de documentos, exportação ou
  modo escuro (não especificados, ver ANALISE §2.5).
- Sem deploy público ainda (M4, commit 21): falta escolher o alojamento com a checklist RGPD.
- A app móvel (React Native, WP9) não faz parte deste incremento; o contrato serve as duas.
