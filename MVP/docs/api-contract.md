# Contrato da API REST do Payperless

> **Estado:** proposta v0.2 (blocos M1–M3), para revisão por Backend (Maria Frade) e OCR/IA (João Nicolau).
> **Mudanças da v0.2:** extração assíncrona (`processing` + polling), `409 conflict`, `400` para
> ficheiro vazio, assinatura do ficheiro validada no servidor e formato de `GET /api/dashboard`.
> O frontend já usa este contrato através de uma API simulada (`VITE_API_MODE=mock`). Quando o
> backend Node.js existir, basta `VITE_API_MODE=http` e `VITE_API_URL`, sem mudar os ecrãs.
> Fonte de verdade no código: [`src/services/api/contract.js`](../src/services/api/contract.js).

## Regras gerais

- **Formato:** JSON sobre HTTPS (RF23). Datas de calendário em `AAAA-MM-DD`; instantes em ISO 8601 UTC.
- **Dinheiro:** sempre **cêntimos inteiros** (`amountCents`), moeda `EUR`. Nunca floats.
- **Autenticação:** `Authorization: Bearer <token>`. O mesmo token serve à web e à app React Native.
- **Isolamento entre contas (RF03):** cada pedido só vê documentos da conta do token. Um documento de
  outra conta devolve **404** (não 403), para não revelar que existe.
- **Erros:** corpo `{ "error": { "code": "...", "message": "...", "details": ... } }`.

| HTTP | `code`                   | Quando                                                                                                        |
| ---- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| 400  | `validation_error`       | Campos inválidos (ver `details`), ficheiro vazio, ou confirmar um documento que ainda não pode ser confirmado |
| 401  | `invalid_credentials`    | Email ou palavra-passe errados                                                                                |
| 401  | `unauthorized`           | Sem token, token inválido ou expirado                                                                         |
| 404  | `not_found`              | Não existe ou pertence a outra conta                                                                          |
| 409  | `conflict`               | Corrigir (`PATCH`) um documento ainda `processing`                                                            |
| 413  | `file_too_large`         | Ficheiro acima de 10 MB                                                                                       |
| 415  | `unsupported_media_type` | Formato não suportado, ou conteúdo que não corresponde à extensão                                             |
| 503  | `network_error`          | Serviço indisponível (o mock simula este caso)                                                                |

## Modelo

### `User`

```json
{ "id": "u_ana", "name": "Ana Silva", "email": "ana@demo.payperless.pt" }
```

### `PaperDocument`

```json
{
  "id": "d_8f2c…",
  "ownerId": "u_ana",
  "file": { "name": "fatura-edp.pdf", "mimeType": "application/pdf", "sizeBytes": 182340 },
  "status": "needs_review",
  "extraction": {
    "text": "EDP Comercial … Total a pagar 54,20 €",
    "type": { "value": "invoice", "status": "extracted", "confidence": 0.97 },
    "issuer": { "value": "EDP Comercial", "status": "extracted", "confidence": 0.93 },
    "date": { "value": "2026-11-03", "status": "extracted" },
    "amountCents": { "value": 5420, "status": "extracted" },
    "category": { "value": null, "status": "not_identified" }
  },
  "type": "invoice",
  "issuer": "EDP Comercial",
  "date": "2026-11-03",
  "amountCents": 5420,
  "currency": "EUR",
  "category": null,
  "manuallyCorrected": false,
  "createdAt": "2026-11-20T15:02:11Z",
  "updatedAt": "2026-11-20T15:02:14Z",
  "confirmedAt": null
}
```

- `extraction` guarda o resultado **bruto** do OCR/IA (RF07–RF12). Um campo não identificado tem
  `value: null` e `status: "not_identified"`.
- `type`, `issuer`, `date`, `amountCents`, `category` são os valores **atuais** (pré-preenchidos com a
  extração e corrigíveis pelo utilizador, RF13–RF14). `manuallyCorrected` passa a `true` se algum mudar.
- **Estados:** `processing` → `needs_review` → `confirmed`; ou `processing` → `failed`.
- **O painel e o arquivo "confirmado" só contam `confirmed`** (T2_9 WP8, PMP l.146).

### Taxonomias (proposta, a fechar)

| `type`             | Rótulo       |
| ------------------ | ------------ |
| `invoice`          | Fatura       |
| `receipt`          | Recibo       |
| `contract`         | Contrato     |
| `proof_of_payment` | Comprovativo |
| `other`            | Outro        |

`category`: `housing` Habitação · `utilities` Água, luz e telecomunicações · `food` Alimentação ·
`transport` Transportes · `health` Saúde · `education` Educação · `software` Software e serviços ·
`leisure` Lazer · `other` Outros.

## Endpoints

### Autenticação

| Método | Caminho            | Corpo                 | Resposta              |
| ------ | ------------------ | --------------------- | --------------------- |
| POST   | `/api/auth/login`  | `{ email, password }` | `200 { token, user }` |
| POST   | `/api/auth/logout` | —                     | `204`                 |
| GET    | `/api/auth/me`     | —                     | `200 User`            |

Registo de conta e recuperação de palavra-passe **não estão especificados** (ANALISE §2.5).

### Documentos

| Método | Caminho                      | Descrição                                                                     |
| ------ | ---------------------------- | ----------------------------------------------------------------------------- |
| POST   | `/api/documents`             | `multipart/form-data` com `file`. Valida (RF06) e cria em `processing`; `201` |
| GET    | `/api/documents`             | Lista paginada da conta (RF17) com filtros (RF18)                             |
| GET    | `/api/documents/:id`         | Um documento                                                                  |
| PATCH  | `/api/documents/:id`         | Corrige `type`, `issuer`, `date`, `amountCents`, `category`                   |
| POST   | `/api/documents/:id/confirm` | Confirma: `status → confirmed`, guarda o original (RF15, RF16)                |
| GET    | `/api/documents/:id/file`    | Devolve o ficheiro original (binário, só ao dono)                             |

**Validação do upload (RF05, RF06):** PDF, JPEG ou PNG; até 10 MB; verificar extensão, MIME **e**
assinatura do ficheiro (`%PDF`, `FF D8 FF`, `89 50 4E 47 0D 0A 1A 0A`). Rejeições com 400 (vazio),
413 (tamanho) ou 415 (formato/conteúdo) e mensagem clara. O browser também valida
(`src/lib/fileValidation.js`), mas só para avisar mais cedo: o servidor é que decide.

**Extração assíncrona (proposta):** o `POST` responde logo com o documento em `processing` e
`extraction: null`. O OCR/IA corre em segundo plano; quando termina, o documento passa a
`needs_review` (campos pré-preenchidos com a extração) ou a `failed`. O cliente faz polling de
`GET /api/documents/:id` (a web pergunta a cada 1 s). Enquanto está em `processing`:
`PATCH` → `409 conflict` e `confirm` → `400 validation_error`. Um documento `failed` não pode ser
confirmado: o utilizador carrega outro ficheiro.

**Filtros de `GET /api/documents`** (query string, todos opcionais):

| Parâmetro  | Exemplo      | Nota                                                                              |
| ---------- | ------------ | --------------------------------------------------------------------------------- |
| `q`        | `edp`        | Pesquisa sem acentos em entidade, nome do ficheiro e rótulos PT de tipo/categoria |
| `type`     | `invoice`    |                                                                                   |
| `category` | `utilities`  |                                                                                   |
| `issuer`   | `EDP`        | Contém (sem distinguir maiúsculas)                                                |
| `from`     | `2026-11-01` | Data do documento ≥ (inclusive)                                                   |
| `to`       | `2026-11-30` | Data do documento ≤ (inclusive)                                                   |
| `status`   | `confirmed`  |                                                                                   |
| `page`     | `1`          | Começa em 1                                                                       |
| `pageSize` | `10`         | Máximo 50                                                                         |

Resposta: `{ "items": PaperDocument[], "total": 42, "page": 1, "pageSize": 10 }`, ordenada por
`createdAt` descendente.

**Regras do `PATCH`:** valores inválidos → `400 validation_error` com `details` por campo
(`amountCents` inteiro ≥ 0; `date` AAAA-MM-DD válida; `type`/`category` dentro das taxonomias).

### Painel

`GET /api/dashboard?month=AAAA-MM` (mês obrigatório; inválido → `400`). Só conta documentos
`confirmed` da conta do token, **pelo mês da data do documento** (`date`). Confirmados sem `date` ou
sem `amountCents` não entram nos totais e são contados em `incomplete`.

```json
{
  "month": "2026-11",
  "totalCents": 80554,
  "documentCount": 4,
  "previousMonth": "2026-10",
  "previousTotalCents": 76764,
  "byCategory": [
    { "category": "housing", "totalCents": 65000, "count": 1 },
    { "category": "utilities", "totalCents": 10841, "count": 2 },
    { "category": null, "totalCents": 4713, "count": 1 }
  ],
  "monthly": [{ "month": "2026-06", "totalCents": 0, "count": 0 }, "… 6 meses, o último é month"],
  "counts": { "confirmed": 17, "needs_review": 2, "processing": 0, "failed": 1 },
  "incomplete": 0,
  "recent": ["PaperDocument × 5 (últimos confirmados, por confirmedAt)"]
}
```

- `byCategory`: maior primeiro; `category: null` ("sem categoria") sempre no fim.
- `counts` é de todos os meses (alimenta "Documentos confirmados" e "Por rever").
- A especificação executável está em `src/features/dashboard/selectors.js` e nos seus testes: o
  backend deve devolver o mesmo para os mesmos dados (tarefa 8.4).

## Questões para Backend e OCR/IA

1. Mecanismo de token: JWT com expiração ou token opaco em tabela de sessões?
2. A extração corre em fila (`processing` + polling, como propõe a v0.2) ou de forma síncrona no
   `POST /api/documents`? A interface já suporta as duas: se for síncrona, o `POST` devolve logo
   `needs_review`.
3. As taxonomias acima servem ao modelo do Mistral, ou o OCR devolve outros valores?
4. Limite de 10 MB e formatos (o mockup fala em 25 MB e TIFF; T2_3 diz 10 MB).
5. Um documento confirmado com `type: contract` deve contar nas despesas do painel? Hoje conta tudo
   o que tem valor (ver `docs/decisoes.md`).

### Parecer técnico da revisão (02/12/2026)

1. **Token (`POST /api/auth/login`):** recomenda-se **token opaco aleatório (256 bits)** guardado como hash `SHA-256` numa tabela `sessions (token_hash, user_id, expires_at, revoked_at)` em MySQL. Cumpre de forma imediata o requisito `T03` (_terminar sessão invalida logo o token com `401`_), serve igualmente web e React Native, e dispensa listas negras de JWT.
2. **Extração assíncrona vs. síncrona:** manter **`201 Created` em `processing` + polling de `GET /api/documents/:id`**. As chamadas de OCR/LLM na Mistral podem levar 2–10 s em PDFs multi-página, o que arriscaria _timeouts_ num `POST` bloqueante; além disso, como a UI também aceita `needs_review` imediato, o backend mantém total flexibilidade.
3. **Taxonomias no adaptador Mistral (`RF20`):** usar _Structured Outputs_ (`response_format` com JSON Schema estrito) restringindo `type` aos 5 enums e `category` aos 9 enums (ou `null` quando incerto). Qualquer valor fora do enum devolvido pelo modelo deve ser normalizado pelo adaptador para `null` (`status: "not_identified"`).
4. **Limite e formatos (`10 MB`, `PDF`/`JPEG`/`PNG` sem `TIFF`):** manter **10 MB** (alinhado com `T2_3`) e excluir `TIFF`, pois os browsers não renderizam `TIFF` nativamente em `<img>`/`<iframe>` no componente `FilePreview`.
5. **Contratos no painel:** manter `amountCents: null` por omissão na extração de contratos (`D5`) e, no cálculo SQL/JS do painel, filtrar adicionalmente `type <> 'contract'` para evitar que um contrato editado manualmente infle os gastos mensais.
6. **Nota de otimização futura (`GET /api/documents`):** atualmente o `DocumentsPage` faz 6 pedidos `pageSize=1` para obter os totais por tab de tipo; no backend Node.js vale incluir opcionalmente `countsByType` na resposta da listagem para reduzir a 1 _query_ por filtro.
