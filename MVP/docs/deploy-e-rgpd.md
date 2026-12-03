# Decisão de alojamento (deploy) e checklist RGPD — Incremento 1

> **Âmbito:** publicação da aplicação web estática do MVP (`MVP/`, sobre API simulada `VITE_API_MODE=mock`).
> **Referências do projeto:** `T2_1` (checklist RGPD), `T3_3` (alojamento), `T1_3` l.298, `RF21`–`RF23`.

## 1. Comparação e escolha do alojamento

| Critério                     | **GitHub Pages (Escolhido)**                                      | Cloudflare Pages                     | Vercel / Netlify (Free)              |
| ---------------------------- | ----------------------------------------------------------------- | ------------------------------------ | ------------------------------------ |
| Integração com o repositório | Nativa no mesmo repositório GitHub (`actions/deploy-pages`)       | Requer conta externa e ligação OAuth | Requer conta externa e ligação OAuth |
| Custo e manutenção           | Gratuito, sem contas adicionais para a equipa                     | Gratuito                             | Gratuito (uso não comercial)         |
| HTTPS obrigatório (`RF23`)   | Sim (`*.github.io` com TLS gerido e HSTS)                         | Sim                                  | Sim                                  |
| Subprocessadores adicionais  | Nenhum novo (a equipa já utiliza GitHub)                          | Novo subprocessador (Cloudflare)     | Novo subprocessador (Vercel/Netlify) |
| Suporte a SPA (React Router) | `VITE_BASE_PATH=/Paperless/` + cópia `dist/index.html → 404.html` | `_redirects` nativo                  | `vercel.json` / `_redirects`         |

**Decisão:** publicar o frontend do Incremento 1 em **GitHub Pages**, alinhado com o previsto em `T3_3` e `docs/decisoes.md`.
Quando o backend Node.js + MySQL e o adaptador OCR forem publicados nas fases seguintes, o alojamento da API e da base de dados terá avaliação própria.

## 2. Configuração técnica preparada

1. **[`MVP/vite.config.js`](../vite.config.js)** — lê `process.env.VITE_BASE_PATH || '/'`, mantendo `/` em desenvolvimento local e nos testes, e usando `/Paperless/` no build de produção do GitHub Pages.
2. **Rotas e recursos estáticos** — [`src/app/App.jsx`](../src/app/App.jsx) já usa `basename: import.meta.env.BASE_URL` e [`src/features/samples/loadSamples.js`](../src/features/samples/loadSamples.js) já usa `${import.meta.env.BASE_URL}samples/`.
3. **Fallback de rotas SPA (`404.html`)** — o workflow copia `dist/index.html` para `dist/404.html`, garantindo que recarregar diretamente rotas como `/Paperless/app/dashboard` ou `/Paperless/app/documents` carrega a aplicação React sem erro de página em branco.
4. **Workflow CI/CD** — [`.github/workflows/deploy-mvp.yml`](../../.github/workflows/deploy-mvp.yml) publica automaticamente em cada _push_ para `main` que toque em `MVP/**` (ou manualmente via `workflow_dispatch`).

### Como ativar no repositório GitHub (1 minuto)

1. Abrir **Settings → Pages** no repositório `wbnotchester/Paperless`.
2. Em **Build and deployment → Source**, selecionar **GitHub Actions**.
3. Fazer merge/push do workflow `.github/workflows/deploy-mvp.yml` para `main` (ou executar manualmente em **Actions → Deploy MVP (GitHub Pages) → Run workflow**).
4. O endereço publicado ficará em: `https://wbnotchester.github.io/Paperless/`.

## 3. Checklist RGPD para publicação do Incremento 1 (`T2_1`)

| #   | Controlo / Requisito RGPD                                            | Estado | Evidência / Medida aplicada neste incremento                                                                                                        |
| --- | -------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| G01 | **Minimização e ausência de dados pessoais reais (`RF21`)**          | ✅     | Aviso permanente no topo (`DemoBanner`) e alerta na página `Carregar` indicando o uso exclusivo de documentos fictícios até concluir o `RF21`.      |
| G02 | **Armazenamento estritamente local no browser**                      | ✅     | Nenhum documento carregado sai do dispositivo do utilizador: metadados ficam em `localStorage` e ficheiros em `IndexedDB` do próprio browser.       |
| G03 | **Sem envio para IA/OCR externo nesta fase (`RF20`/`RF21`)**         | ✅     | `VITE_API_MODE=mock` usa apenas extração simulada local (`services/api/mock/extraction.js`); zero chamadas à API da Mistral AI.                     |
| G04 | **Cifra em trânsito (`RF23`)**                                       | ✅     | GitHub Pages serve todo o tráfego exclusivamente sobre HTTPS/TLS.                                                                                   |
| G05 | **Ausência de segredos expostos no cliente (`RF22`)**                | ✅     | Nenhuma chave de API, credencial real ou segredo presente no repositório ou em variáveis `VITE_*`.                                                  |
| G06 | **Sem pedidos a CDNs de terceiros (ex.: Google Fonts)**              | ✅     | Fontes _self-hosted_ via `@fontsource` empacotadas no bundle (`Plus Jakarta Sans`, `Inter`, `Geist Mono`), evitando fuga de IP a terceiros.         |
| G07 | **Sem cookies de rastreio ou analítica invasiva**                    | ✅     | Não são usados Google Analytics, pixels publicitários nem cookies de terceiros; apenas armazenamento técnico local da sessão demo.                  |
| G08 | **Registo técnico de acessos do alojamento (logs de IP/CDN)**        | ✅     | O GitHub Pages (GitHub/Fastly) processa o endereço IP apenas para entrega HTTP e mitigação de abuso/DDoS, nos termos da _GitHub Privacy Statement_. |
| G09 | **Comunicação rigorosa sem falsas alegações (`T1_3` l.298)**         | ✅     | Não é afirmada certificação formal nem alojamento exclusivo na UE (a CDN do GitHub Pages é global; para dados reais futuros reavaliar região UE).   |
| G10 | **Facilidade de apagamento pelo utilizador (direito ao apagamento)** | ✅     | Como os dados residem apenas no browser local, limpar os dados do site no navegador elimina 100 % dos documentos e sessões de demonstração.         |

> **Nota para o Incremento 2 (Backend real + Mistral AI):** antes de ativar `VITE_API_MODE=http` com documentos reais, é obrigatório concluir a avaliação de impacto/conformidade RGPD do fornecedor de OCR (`RF21`, tarefa `6.1` — contrato DPA, retenção zero para treino de modelos e região de processamento na UE) e alojar a API/MySQL/Object Storage em região europeia (UE/EEE).
