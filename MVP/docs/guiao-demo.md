# Guião de demonstração (RT02)

Percurso "do carregamento até ao painel", cerca de 5 minutos. Está automatizado em
`src/app/smoke.test.jsx`, por isso corre em cada PR.

## Preparar (antes da apresentação)

1. `npm install` e `npm run dev` (ou abrir o endereço publicado, quando houver).
2. Numa janela anónima (dados limpos). A API simulada guarda tudo só neste browser.
3. Ter à mão um ficheiro dos exemplos para arrastar: `public/samples/fatura-ginasio-2026-12.pdf`.

## Percurso

| #   | Fazer                                                              | Dizer                                                                                                            |
| --- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| 1   | Abrir `/`, clicar em "Experimentar a demo"                         | Plataforma para centralizar faturas, recibos e contratos (RB01).                                                 |
| 2   | Clicar em "Usar a conta Ana Silva" e "Entrar"                      | Contas de demonstração; cada conta só vê os seus documentos.                                                     |
| 3   | No painel vazio, clicar em "Carregar documentos de exemplo"        | Documentos fictícios, que passam pelo mesmo fluxo que um carregamento normal: nada é inventado no painel (RQ01). |
| 4   | Mostrar os KPIs, as categorias e os 6 meses; clicar em novembro    | Só contam documentos confirmados, pelo mês da data do documento.                                                 |
| 5   | KPI "Por rever" → "Rever agora"                                    | Dois exemplos ficaram por rever e um falhou, como aconteceria com o OCR real.                                    |
| 6   | Abrir a fatura do ginásio                                          | A categoria não foi identificada; os outros campos mostram a confiança da extração.                              |
| 7   | Escolher "Lazer" e "Confirmar documento"                           | O utilizador revê e corrige antes de guardar (RF13, RF14).                                                       |
| 8   | Voltar ao painel (dezembro)                                        | O total de dezembro subiu 35,00 € e apareceu a categoria Lazer.                                                  |
| 9   | Ir a "Carregar" e arrastar um ficheiro qualquer `.gif`             | Formatos não suportados são rejeitados com uma mensagem clara (RF05).                                            |
| 10  | Arrastar `fatura-ginasio-2026-12.pdf`                              | Validação, "A extrair os dados…" e os campos pré-preenchidos.                                                    |
| 11  | "Documentos": tab Recibos, filtro de categoria, intervalo de datas | Pesquisa por tipo, entidade, data e categoria (RF18).                                                            |
| 12  | Terminar sessão e entrar como Bruno Costa                          | Isolamento entre contas: o Bruno não vê nada da Ana (RF03).                                                      |

## Mensagens a não esquecer

- É uma demonstração: o OCR e o servidor são simulados; o contrato da API está pronto para o
  backend Node.js/MySQL (ver `docs/arquitetura.md`).
- Não afirmar certificações nem alojamento na UE (T1_3 l.298).
- Usar só documentos fictícios até à avaliação RGPD do OCR (RF21).
