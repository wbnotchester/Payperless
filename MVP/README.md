# Payperless — MVP web

Aplicação web do Payperless (React + JavaScript + Vite). Este primeiro incremento ("30% do MVP")
constrói o frontend completo sobre uma API simulada que segue o contrato da futura API Node.js/MySQL.

## Correr localmente

Requer Node.js 22.22 ou mais recente (a CI usa Node 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Comando                | O que faz                                          |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                        |
| `npm run build`        | Build de produção em `dist/`                       |
| `npm run preview`      | Serve o build localmente                           |
| `npm run lint`         | ESLint                                             |
| `npm test`             | Testes (Vitest + Testing Library)                  |
| `npm run test:watch`   | Testes em modo watch                               |
| `npm run format`       | Formata o código com Prettier                      |
| `npm run format:check` | Verifica a formatação (corre na CI)                |
| `npm run samples`      | Gera os documentos de exemplo em `public/samples/` |

Em desenvolvimento, a rota **`/ui`** mostra o catálogo de componentes e os tokens de design.

### Contas de demonstração (API simulada)

| Email                      | Palavra-passe |
| -------------------------- | ------------- |
| `ana@demo.payperless.pt`   | `demo1234`    |
| `bruno@demo.payperless.pt` | `demo1234`    |

São fictícias e os dados ficam só no browser (localStorage + IndexedDB). Duas contas servem para
demonstrar o isolamento: o Bruno não vê os documentos da Ana.

Numa conta vazia, o botão **"Carregar documentos de exemplo"** (painel, arquivo ou página de
carregamento) passa 20 documentos fictícios pelo fluxo normal: 17 ficam confirmados, 2 por rever e
1 falha na extração. O guião da demonstração está em [`docs/guiao-demo.md`](docs/guiao-demo.md).

### Configuração (`.env.local`)

Copiar `.env.example` para `.env.local`. Por omissão a app usa a API simulada (`VITE_API_MODE=mock`)
com atraso de 300–1200 ms e extração simulada de 2,5 s (`VITE_MOCK_PROCESSING_MS`). Quando o
backend Node.js existir: `VITE_API_MODE=http` e `VITE_API_URL`.
O contrato está em [`docs/api-contract.md`](docs/api-contract.md).

## Stack

- **React 19** com React Compiler, **Vite 8**, JavaScript
- **Tailwind CSS v4** — tokens em `src/styles/index.css` (`@theme`)
- **React Router** — rotas em `src/app/routes.jsx`
- **lucide-react** — ícones
- Fontes self-hosted via `@fontsource` (Plus Jakarta Sans, Inter, Geist Mono), sem CDN de terceiros

## Estrutura

```
src/
  app/          App, rotas e layouts (MarketingLayout, AppLayout)
  pages/        landing/, auth/, app/ (páginas da aplicação), dev/ (catálogo /ui)
  components/   ui/ (primitivas), layout/ (Sidebar, PageHeader)
  features/     auth/ (sessão), documents/, upload/, dashboard/ (seletores e gráficos), samples/
  services/api/ contrato, API simulada (mock/, com OCR simulado e exemplos) e cliente HTTP (http/)
  lib/          utilitários (formatação pt-PT, dinheiro, validação de ficheiros, useResource)
  styles/       tokens e estilos base
  test/         configuração e ajudas dos testes
public/samples/ documentos de exemplo fictícios (gerados por scripts/generate-samples.mjs)
```

## Rotas

| Rota                        | Página                                                  |
| --------------------------- | ------------------------------------------------------- |
| `/`                         | Landing                                                 |
| `/login`                    | Login                                                   |
| `/app/dashboard`            | Painel (`?month=AAAA-MM`)                               |
| `/app/documents`            | Arquivo (`?type&q&issuer&category&status&from&to&page`) |
| `/app/documents/:id`        | Detalhe                                                 |
| `/app/documents/:id/review` | Revisão                                                 |
| `/app/upload`               | Carregar documento                                      |
| `/ui`                       | Catálogo (só em dev)                                    |

## Design

Os tokens vêm dos mockups do Google Stitch (tema Material 3): primary `#006194`, superfícies
azuladas `#f8f9ff` / `#eff4ff`, texto `#0b1c30`. Desvios conscientes aos mockups, por
acessibilidade: os inputs têm borda `outline` (#707881) e os placeholders usam `on-surface-variant`.

## Estado do incremento

| Bloco                 | Estado                                                   |
| --------------------- | -------------------------------------------------------- |
| M0 Fundação           | ✅ feito                                                 |
| M1 Dados e sessão     | ✅ feito                                                 |
| M2 Fluxo do documento | ✅ feito                                                 |
| M3 Painel             | ✅ feito                                                 |
| M4 Fecho              | testes e documentação feitos; **deploy HTTPS por fazer** |

Os requisitos com parte de servidor ficam "UI concluída / aguarda API": o OCR e o backend são
simulados neste incremento. O que é real e o que é simulado está em
[`docs/arquitetura.md`](docs/arquitetura.md).

## Documentação

| Documento                                                    | Conteúdo                                               |
| ------------------------------------------------------------ | ------------------------------------------------------ |
| [`docs/arquitetura.md`](docs/arquitetura.md)                 | Camadas, o que é simulado, fluxo do documento, limites |
| [`docs/api-contract.md`](docs/api-contract.md)               | Contrato REST (v0.2) para o backend Node.js            |
| [`docs/decisoes.md`](docs/decisoes.md)                       | Decisões deste incremento, para a equipa validar       |
| [`docs/testes-incremento-1.md`](docs/testes-incremento-1.md) | Casos de teste no formato do RF24                      |
| [`docs/guiao-demo.md`](docs/guiao-demo.md)                   | Guião da demonstração (RT02)                           |
| [`docs/registo-uso-ia.md`](docs/registo-uso-ia.md)           | Registo de uso de IA                                   |
