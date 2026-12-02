# Registo de uso de IA

Ferramentas de IA usadas no desenvolvimento do MVP web, para transparência perante os docentes.

| Data       | Ferramenta           | Para quê                                                                                                                                                                   | Revisão humana                                            |
| ---------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 19/11/2026 | Claude (Claude Code) | Leitura dos documentos do projeto e dos mockups; análise do âmbito do incremento ("30% do MVP"), design system e plano de commits (`analise/ANALISE_MVP_30.md`)            | A validar pela equipa (decisões em aberto, §9 da análise) |
| 20/11/2026 | Claude (Claude Code) | Blocos M0 e M1: fundação, tokens, primitivas, contrato da API, API simulada, login                                                                                         | PR #1 e PR #2 revistos e integrados                       |
| 01/12/2026 | Claude (Claude Code) | Blocos M2, M3 e M4: carregamento, extração simulada, revisão, arquivo, detalhe, painel, exemplos, testes e esta documentação                                               | A rever nos PR de cada bloco                              |
| 02/12/2026 | Gemini (Antigravity) | Revisão de código dos PR #5, #6 e #7; repetição dos testes automáticos e manuais M01–M08; parecer do contrato API e decisões D1–D14; workflow de deploy/RGPD e minuta Jira | A validar pela equipa antes de submissão final            |

## Como se identifica no código

- Os commits feitos com ajuda de IA têm a linha `Co-Authored-By: Claude …` na mensagem.
- Nenhum documento real foi enviado a serviços de IA: os documentos de exemplo são fictícios e o
  OCR deste incremento é simulado.

## Regras que a equipa segue

- Todo o código gerado passa por revisão de outro membro no PR, como o resto do código.
- As decisões de produto e de âmbito ficam com a equipa (ver `docs/decisoes.md`).
- Nada de dados pessoais ou documentos reais em prompts.
