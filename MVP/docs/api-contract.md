# Contrato da API REST do Payperless

> **Estado:** proposta v0.1 (bloco M1), para revisão por Backend (Maria Frade) e OCR/IA (João Nicolau).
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

| HTTP | `code`                   | Quando                                         |
| ---- | ------------------------ | ---------------------------------------------- |
| 400  | `validation_error`       | Campos inválidos (ver `details`)               |
| 401  | `invalid_credentials`    | Email ou palavra-passe errados                 |
| 401  | `unauthorized`           | Sem token, token inválido ou expirado          |
| 404  | `not_found`              | Não existe ou pertence a outra conta           |
| 413  | `file_too_large`         | Ficheiro acima de 10 MB                        |
| 415  | `unsupported_media_type` | Formato não suportado                          |
| 503  | `network_error`          | Serviço indisponível (o mock simula este caso) |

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

| Método | Caminho                      | Descrição                                                      |
| ------ | ---------------------------- | -------------------------------------------------------------- |
| POST   | `/api/documents`             | `multipart/form-data` com `file`. Valida (RF06) e cria; `201`  |
| GET    | `/api/documents`             | Lista paginada da conta (RF17) com filtros (RF18)              |
| GET    | `/api/documents/:id`         | Um documento                                                   |
| PATCH  | `/api/documents/:id`         | Corrige `type`, `issuer`, `date`, `amountCents`, `category`    |
| POST   | `/api/documents/:id/confirm` | Confirma: `status → confirmed`, guarda o original (RF15, RF16) |
| GET    | `/api/documents/:id/file`    | Devolve o ficheiro original (binário, só ao dono)              |

**Validação do upload (RF05, RF06):** PDF, JPEG ou PNG; até 10 MB; verificar extensão, MIME **e**
assinatura do ficheiro (`%PDF`, `FF D8 FF`, `89 50 4E 47`). Rejeições com 413/415 e mensagem clara.

**Filtros de `GET /api/documents`** (query string, todos opcionais):

| Parâmetro  | Exemplo      | Nota                                   |
| ---------- | ------------ | -------------------------------------- |
| `q`        | `edp`        | Pesquisa em entidade, tipo e categoria |
| `type`     | `invoice`    |                                        |
| `category` | `utilities`  |                                        |
| `issuer`   | `EDP`        | Contém (sem distinguir maiúsculas)     |
| `from`     | `2026-11-01` | Data do documento ≥ (inclusive)        |
| `to`       | `2026-11-30` | Data do documento ≤ (inclusive)        |
| `status`   | `confirmed`  |                                        |
| `page`     | `1`          | Começa em 1                            |
| `pageSize` | `10`         | Máximo 50                              |

Resposta: `{ "items": PaperDocument[], "total": 42, "page": 1, "pageSize": 10 }`, ordenada por
`createdAt` descendente.

**Regras do `PATCH`:** valores inválidos → `400 validation_error` com `details` por campo
(`amountCents` inteiro ≥ 0; `date` AAAA-MM-DD válida; `type`/`category` dentro das taxonomias).

### Painel (bloco M3)

`GET /api/dashboard?from&to` → totais do mês, por categoria, últimos 6 meses e 5 recentes, calculados
só sobre documentos `confirmed`. Formato a fixar no bloco M3.

## Questões para Backend e OCR/IA

1. Mecanismo de token: JWT com expiração ou token opaco em tabela de sessões?
2. A extração corre de forma síncrona no `POST /api/documents` ou em fila (`processing` + polling)?
3. As taxonomias acima servem ao modelo do Mistral, ou o OCR devolve outros valores?
4. Limite de 10 MB e formatos (o mockup fala em 25 MB e TIFF; T2_3 diz 10 MB).
