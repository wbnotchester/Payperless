# Pedido de Alteração (Change Request) — Antecipação da UI dos WP7 e WP8

> **Para registar no Jira** (tipo: _Change Request_ / _Pedido de Alteração_) e atualizar no **Confluence** (PMP / Cronograma / Matriz de Rastreabilidade), conforme `T2_6` e `docs/decisoes.md`.

---

## Campos prontos a copiar para o Jira

- **Título (Summary):** `[CR-01] Antecipação da interface web dos pacotes WP7 (Arquivo e Pesquisa) e WP8 (Painel de Despesas) para o Incremento 1`
- **Tipo de item:** Pedido de Alteração (_Change Request_)
- **Pacotes de Trabalho afetados:** `WP5` / `WP6` (Fluxo e Revisão), `WP7` (Arquivo, Pesquisa e Detalhe), `WP8` (Painel de Despesas), `WP10` (Testes e Qualidade)
- **Prioridade:** Média
- **Estado sugerido:** Submetido para aprovação / Aprovado pela equipa
- **Documentos de referência:** `T2_6` (Gestão de Alterações), `T2_8` (Cronograma/WBS), `PMP`, `MVP/docs/arquitetura.md`, `MVP/docs/decisoes.md`

---

## Descrição detalhada (para o corpo do ticket Jira / página Confluence)

### 1. Descrição da alteração

No planeamento inicial (`T2_8`), a entrega do Incremento 1 ("30 % do MVP") previa focar-se nas fundações e primeiras camadas técnicas, deixando a construção da interface de consulta/pesquisa de arquivo (**WP7**) e do painel analítico de despesas (**WP8**) para fases posteriores.

A equipa optou pela **Opção A**: antecipar para o Incremento 1 a implementação completa da **interface web (frontend React)** de todo o percurso do utilizador — incluindo os ecrãs dos **WP7** (`DocumentsPage`, filtros, paginação e `DocumentDetailPage`) e **WP8** (`DashboardPage`, KPIs, gráficos por categoria e evolução de 6 meses, e seletores puros) — apoiada numa **API simulada no browser (`VITE_API_MODE=mock`)** que segue estritamente o contrato REST v0.2 (`MVP/docs/api-contract.md`).

### 2. Justificação / Motivação

1. **Demonstração ponta-a-ponta com valor visível (`RT02`):** permite demonstrar já o fluxo completo _"login → carregamento → extração → revisão/correção → arquivo pesquisável → painel de despesas"_ sem ecrãs vazios ou _placeholders_.
2. **Validação antecipada do Contrato da API (`v0.2`):** ao construir já os ecrãs de arquivo e painel contra `src/services/api/contract.js`, ficaram desde já fechados os filtros necessários, paginação, tratamento de erros (`400`, `401`, `404`, `409`, `413`, `415`, `503`) e formato exato de `GET /api/dashboard?month=AAAA-MM`, reduzindo drasticamente o risco de incompatibilidade quando o backend Node.js/MySQL for ligado.
3. **Desbloqueio do trabalho paralelo:** Backend (`Maria Frade`) e OCR/IA (`João Nicolau`) passam a dispor de uma especificação executável (incluindo os testes de `selectors.test.js` e `mock.test.js`) sem dependerem de alterações futuras no frontend (`basta mudar VITE_API_MODE=http`).

### 3. Análise de impacto

| Dimensão          | Impacto                                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Âmbito**        | **Neutro no total do projeto** (sem _scope creep_ funcional). Apenas antecipação temporal das tarefas de UI dos `WP7` e `WP8`. Os requisitos dependentes de servidor ficam classificados como _"UI concluída / aguarda API"_ (PMP l.539).                             |
| **Cronograma**    | As tarefas de interface web de `WP7` e `WP8` passam a concluídas no Incremento 1 (01–02/12/2026), libertando capacidade nas semanas seguintes para a API Node.js/MySQL, integração OCR Mistral (`RF20`), avaliação RGPD (`RF21`), dataset `RT01` e app móvel (`WP9`). |
| **Custo/Esforço** | Absorvido dentro do esforço do Incremento 1 (PRs #5, #6 e #7 já integrados em `main`), sem necessidade de horas extra nas fases seguintes.                                                                                                                            |
| **Qualidade**     | **Positivo:** 138 testes automáticos (Vitest + Testing Library) a passar na CI, teste _smoke_ completo do guião `RT02` e verificação de isolamento entre contas (`RF03`).                                                                                             |
| **Riscos**        | Risco residual de pequenos ajustes na UI caso alguma das decisões `D1`–`D14` seja alterada após revisão de Backend/OCR. **Mitigação:** cada decisão está isolada num único módulo identificado na coluna _"Onde mudar"_ de `MVP/docs/decisoes.md`.                    |

### 4. Ações de seguimento (Checklist de fecho da alteração)

- [ ] Registar este ticket no Jira e associá-lo aos épicos/tarefas dos `WP7` e `WP8`.
- [ ] Atualizar o estado das tarefas de UI de `WP7` e `WP8` no cronograma (`T2_8`) mantendo abertas as respetivas tarefas de servidor/SQL.
- [ ] Registar a decisão na ata/página de controlo de alterações no Confluence.
