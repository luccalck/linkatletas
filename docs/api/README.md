# API do LinkAtletas

A API REST própria do LinkAtletas atende a interface Web e o aplicativo Android. O contrato utiliza OpenAPI 3.0.3 e registra **68 caminhos**, **83 operações REST**, **23 esquemas reutilizáveis** em `components.schemas` e **3 esquemas de segurança** (`cookieAuth`, `bearerAuth` e `webhookToken`).

A consulta automática pesquisa o registro na página do CONFEF e compara o nome no servidor. A correspondência libera o perfil sem etapa de aprovação administrativa e é registrada com origem `confef`. `GET /api/auth/session` informa `crefLookupRequired: true` quando a consulta está ativa. Divergência retorna 422, registro já vinculado retorna 409 e a indisponibilidade retorna 503. A administração acompanha o histórico e pode suspender ou revogar registros com justificativa.

| Ambiente | Base REST | Swagger | JSON do ambiente |
|---|---|---|---|
| Local | `http://localhost:3001/api` | `/api/docs/` | `/api/openapi.json` |
| Produção | `https://link-atletas.vercel.app/api` | [Swagger publicado](https://link-atletas.vercel.app/api/docs/) | [OpenAPI publicado](https://link-atletas.vercel.app/api/openapi.json) |

O [OpenAPI versionado](openapi.json) descreve o contrato REST. Use a origem sem o sufixo `/api` ao importá-lo em um cliente HTTP, pois os caminhos já incluem esse prefixo. A página inicial do site em `/` fica fora do contrato REST. O Swagger e o JSON públicos acompanham o deployment ativo de Produção.

Contratos compartilhados entre Web, aplicativo e API: [Core](../../shared/contracts.ts) · [Interações](../../shared/interaction-contracts.ts) · [Financeiro](../../shared/billing-contracts.ts) · [Termos e privacidade](../../shared/legal.ts)

## Roteiro de demonstração

1. Abra o Swagger (`/api/docs/`). Em **Operação**, execute `GET /api/health` e confira `200` com `database: "postgresql"`.
2. Em **Conta e privacidade**, execute `GET /api/privacy/terms` e `GET /api/privacy/policy` sem autenticação e confira as versões vigentes dos Termos (`2026-11-27`) e da Política (`2026-11-30`). Em **Autenticação**, abra `POST /api/auth/register` e mostre `termsAccepted: true` e `termsVersion`.
3. Em **Arquivos privados**, abra `POST /api/media`, `PUT /api/media/uploads/{id}/parts/{part}`, `GET /api/media/{id}/content` e `GET /api/media/{id}/captions` para inspecionar `multipart/form-data`, `application/octet-stream`, cabeçalho `Range` (`206` e `416` sem corpo) e retorno `text/vtt`.
4. Na seção **Schemas** ao final do Swagger, confira os modelos estruturados (`AppUser`, `Profile`, `CoachCard`, `Verification`, `Contract`, `MediaAsset`, `Message`, `Review`, `Consultation`, `BillingSubscription`, `LegalDocument` e `ApiError`). Para demonstrar escritas autenticadas, use o ambiente local com as contas fictícias descritas no [manual de operação](../operacao/manual.md); `persistAuthorization` permanece desativado (`false`) no Swagger.

Consultas públicas equivalentes em PowerShell (sem credenciais):

```powershell
$api = 'https://link-atletas.vercel.app/api'
Invoke-RestMethod "$api/health"
(Invoke-RestMethod "$api/privacy/terms").terms.version
Invoke-RestMethod "$api/auth/session"
```

Uma chamada a `GET /api/auth/session` sem cookie ou Bearer retorna `200 {"user":null}`. O navegador e o aplicativo restauram o estado inicial da sessão por esse contrato.

## Sessão, origem, cabeçalhos e erros

- **Sessão Web (`cookieAuth`):** cookie opaco `la_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` em HTTPS, validade de 12 horas). Mutações (`POST`, `PUT`, `PATCH`, `DELETE`) e upgrades WebSocket originados no navegador exigem cabeçalho `Origin` igual a `APP_ORIGIN` ou à mesma origem do servidor; ausências ou divergências retornam `403 INVALID_ORIGIN`.
- **Sessão Nativa (`bearerAuth`):** `Authorization: Bearer <token-opaco-64-hex>` emitido pelas rotas `/api/auth/native/register` e `/api/auth/native/login`, guardado em `Expo SecureStore` no dispositivo. O banco armazena apenas o hash SHA-256 em `sessions`. Uma mutação só dispensa cookie/`Origin` quando traz Bearer válido sem cookie `la_session`, ou quando atinge uma das quatro rotas públicas `/api/auth/native/*` sem cabeçalho `Origin`. Nunca enviar tokens em query string, logs ou variáveis públicas.
- **Cabeçalhos de segurança:** todas as respostas aplicam `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: DENY` e `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`. Rotas `/api/*` definem `Cache-Control: no-store`; rotas de páginas aplicam `Content-Security-Policy` restritiva (`frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`); downloads e legendas de mídia adicionam `Content-Security-Policy: sandbox; default-src 'none'`.
- **Validação e envelope de erro (`ApiError`):** entradas JSON passam por rejeição prévia de bytes nulos (`\u0000`) e passam pelos schemas de cada operação. Campos fora do contrato podem ser rejeitados ou descartados conforme a rota. No webhook do Asaas, campos desconhecidos são descartados. Falhas retornam `{ code, message, fields? }`: `400` entrada inválida, `401` sem sessão/credencial, `403` papel, origem ou consentimento insuficiente, `404` recurso inexistente ou pertencente a terceiro (sem enumerar UUIDs privados), `409` conflito de estado ou unicidade, `413` limite de tamanho, `416` faixa inválida sem corpo, `429` limite de requisições, `502` falha/recusa de gateway externo e `503` integração desabilitada no modo acadêmico.

## Exemplos verificados de requisições e respostas

Os exemplos abaixo utilizam exclusivamente identificadores e dados fictícios, alinhados ao comportamento real dos módulos em `server/modules/`.

### 1. Autenticação Web, Nativa e consulta de sessão

Cadastro Web (`POST /api/auth/register` com `Origin` autorizado) — retorna `201`, emite `Set-Cookie: la_session=...; Path=/; HttpOnly; SameSite=Lax` e grava o aceite contratual versionado `purpose='terms'` em `consent_history`, sem pré-marcar consentimentos opcionais:

```http
POST /api/auth/register HTTP/1.1
Host: localhost:3001
Origin: http://localhost:5173
Content-Type: application/json

{
  "name": "Marina Exemplo",
  "email": "marina.exemplo@linkatletas.local",
  "password": "<senha-ficticia-min-8-caracteres>",
  "role": "athlete",
  "termsAccepted": true,
  "termsVersion": "2026-11-27"
}
```

```json
{
  "user": {
    "id": "00000000-0000-4000-8000-000000000010",
    "name": "Marina Exemplo",
    "email": "marina.exemplo@linkatletas.local",
    "role": "athlete"
  }
}
```

Login no aplicativo Android (`POST /api/auth/native/login`, sem cookie) — retorna `200` com token opaco de 64 caracteres hexadecimais:

```json
{
  "user": {
    "id": "00000000-0000-4000-8000-000000000010",
    "name": "Marina Exemplo",
    "email": "marina.exemplo@linkatletas.local",
    "role": "athlete"
  },
  "token": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "expiresAt": "2026-11-30T04:00:00.000Z"
}
```

### 2. Conferência manual de CREF em ambiente local de demonstração

1. O treinador autenticado (`role: "coach"`) envia o registro e aponta opcionalmente um comprovante privado (`image/*` ou `application/pdf`) previamente enviado com `purpose=verification`:

```http
POST /api/verifications HTTP/1.1
Content-Type: application/json

{
  "cref": "123456-G/SP",
  "qualification": "Bacharelado",
  "evidence": "Registro profissional para corrida de rua e condicionamento.",
  "documentId": "00000000-0000-4000-8000-000000000021"
}
```

2. O administrador autenticado (`role: "admin"`) confere manualmente a documentação e grava a decisão auditada em `PATCH /api/admin/verifications/:id`, atualizando `verifications`, `verification_audit` e `profiles`:

```http
PATCH /api/admin/verifications/00000000-0000-4000-8000-000000000031 HTTP/1.1
Content-Type: application/json

{
  "status": "approved",
  "reason": "Comprovante documental conferido manualmente pela administracao.",
  "expiresAt": "2027-11-29T23:59:59.000Z"
}
```

```json
{
  "verification": {
    "id": "00000000-0000-4000-8000-000000000031",
    "coachId": "00000000-0000-4000-8000-000000000012",
    "coachName": "Carlos Exemplo",
    "cref": "123456-G/SP",
    "qualification": "Bacharelado",
    "evidence": "Registro profissional para corrida de rua e condicionamento.",
    "status": "approved",
    "reason": "Comprovante documental conferido manualmente pela administracao.",
    "submittedAt": "2026-11-29T14:10:00.000Z",
    "reviewedAt": "2026-11-29T14:25:00.000Z",
    "reviewerId": "00000000-0000-4000-8000-000000000001",
    "documentId": "00000000-0000-4000-8000-000000000021",
    "expiresAt": "2027-11-29T23:59:59.000Z",
    "source": "manual",
    "currentStatus": "approved",
    "currentReason": "Comprovante documental conferido manualmente pela administracao."
  }
}
```

### 3. Padronização de erros e isolamento de permissões

- **`400 VALIDATION` (campos inválidos)** ou **`400 TERMS_VERSION_REQUIRED` (versão dos Termos ausente/divergente):**

```json
{
  "code": "VALIDATION",
  "message": "Dados inválidos.",
  "fields": {
    "cref": ["Informe o CREF com número, categoria e UF, por exemplo 123456-G/SP."]
  }
}
```

- **`403 CONSENT_REQUIRED` / `403 FORBIDDEN` / `403 INVALID_ORIGIN` (papel, origem ou consentimento pendente):**

```json
{
  "code": "CONSENT_REQUIRED",
  "message": "Conceda consentimento de saúde antes de registrar os dados."
}
```

- **`404 NOT_FOUND` em recursos privados de terceiros** (por exemplo, atleta tentando ler ficha em rascunho, conversa alheia ou comprovante de CREF de outro treinador) — evita enumeração de recursos privados:

```json
{
  "code": "NOT_FOUND",
  "message": "Arquivo não encontrado."
}
```

### 4. Arquivos privados, faixa parcial (`Range`) e legendas `text/vtt`

- **Upload direto até o limite da rota (`POST /api/media?purpose=performance&resourceId=00000000-0000-4000-8000-000000000041`):** `Content-Type: multipart/form-data` com campo único `file` (validando assinatura binária, MIME, extensão, vínculo ativo e consentimento `performance`), respondendo `201 {"media": {...}}`.
- **Download parcial (`GET /api/media/:id/content` com `Range: bytes=0-1023`):** responde `206 Partial Content` com `Content-Range: bytes 0-1023/1048576`, `Accept-Ranges: bytes` e `Content-Security-Policy: sandbox; default-src 'none'`. Se a faixa for inválida (`Range: bytes=9999999-10000000`), responde `416` com `Content-Range: bytes */1048576` e corpo vazio.
- **Legendas fechadas (`GET /api/media/:id/captions`):** responde `200` com `Content-Type: text/vtt; charset=utf-8` quando o vídeo possui legendas autorizadas, ou `404 NOT_FOUND` quando inexistentes ou fora do vínculo.

## Conta e perfil

| Método e rota | Entrada | Retorno/comportamento |
|---|---|---|
| POST `/auth/register` | `{name,email,password,role:'athlete'\|'coach',termsAccepted:true,termsVersion}` | 201 `{user}`, cookie `la_session`, grava aceite versionado `purpose='terms'` em `consent_history` (sem pré-ativar consentimentos opcionais); cadastro não cria admin |
| POST `/auth/login` | `{email,password}` | 200 `{user}`, cookie `la_session` |
| POST `/auth/native/register` | `{name,email,password,role:'athlete'\|'coach',termsAccepted:true,termsVersion}` | 201 `{user,token,expiresAt}`, sem cookie, grava `purpose='terms'` em `consent_history` |
| POST `/auth/native/login` | `{email,password}` | 200 `{user,token,expiresAt}`, sem cookie |
| GET `/auth/session` | Sessão opcional | 200 `{user:null\|AppUser}` |
| POST `/auth/logout` | `{}` | 200 `{ok:true}`; invalida sessão cookie/Bearer e limpa cookie |
| POST `/auth/forgot-password` | `{email}` | 200 `{ok:true,message}`; resposta genérica e outbox SMTP se conta ativa |
| POST `/auth/reset-password` | `{token,password}` | 200 `{ok:true}`; token de uso único (30 min), invalida sessões e limpa `la_session` |
| POST `/auth/native/forgot-password` | `{email}` | 200 `{ok:true,message}`; mesma recuperação por SMTP para o cliente nativo |
| POST `/auth/native/reset-password` | `{token,password}` | 200 `{ok:true}`; mesma validação de uso único sem iniciar sessão |
| GET/PUT `/profiles/me` | PUT: perfil esportivo `ProfileInput` | 200 `{profile}` com `verificationExpiresAt` quando aplicável; admin não possui perfil esportivo (`403`) |
| GET `/coaches` | `sport`, `query`, `maxPrice`, `mode` opcionais | 200 `{coaches}` aprovados, vigentes e elegíveis, sem expor `email` nem `budget` |

O cadastro exige `termsAccepted: true` e `termsVersion` igual à versão vigente (`2026-11-27`), respondendo `400 TERMS_VERSION_REQUIRED` quando ausente ou desatualizada. [Fluxo de autenticação](../diagramas/sequencia-autenticacao.svg)

O link de redefinição usa `/redefinir-senha#token=...`; o fragmento não trafega na requisição HTTP de navegação. Senhas nunca são enviadas por e-mail, e o ambiente local captura mensagens no Mailpit sem entrega externa.

## Validação profissional, vínculo e treino

Com a consulta automática ativa, o treinador cadastra ou renova o registro em `POST /verifications` com `{cref}`. A correspondência exata habilita a elegibilidade quando o perfil atende aos demais requisitos. O ambiente local de demonstração pode executar o fluxo documental histórico com contas fictícias. [Fluxo documental histórico](../diagramas/sequencia-cref-manual.svg)

| Método e rota | Entrada/retorno |
|---|---|
| GET `/verifications` | 200 `{verifications}` do treinador autenticado (inclui `documentId`, `expiresAt`, `source`, `currentStatus`, `currentReason`) |
| POST `/verifications` | `{cref,qualification?,evidence,documentId?}` -> 201 `{verification}` |
| GET `/admin/verifications` | Admin: 200 `{verifications}` com pendências primeiro, documento e validade |
| PATCH `/admin/verifications/:id` | Admin `{status:'approved'\|'rejected',reason,expiresAt?}` -> 200 `{verification}` auditada |
| PATCH `/admin/coaches/:id/verification` | Admin `{status:'suspended'\|'rejected',reason}` -> 200 `{ok:true}` com auditoria e bloqueio imediato |
| GET/POST `/contracts` | GET: 200 `{contracts}` próprios; POST `{coachId}`: 201 `{contract}` pendente |
| PATCH `/contracts/:id` | Treinador decide `{status:'active'\|'rejected'}` -> 200 `{contract}` |
| POST `/contracts/:id/cancel` | Participante `{reason}` -> 200 `{contract}`; idempotente, respeita financeiro e vigência |
| GET/POST `/workouts` | GET: 200 `{workouts}` autorizados; POST `WorkoutInput`: 201 `{workout}` |
| GET/PUT `/workouts/:id` | 200 `{workout}` autorizado; PUT impede transferir contrato ou editar ficha já executada (`409 WORKOUT_EXECUTED`) |
| PUT `/workouts/:id/execution` | `{completedBlocks,effort,notes,metrics}` -> 200 `{workout}` com notas/métricas cifradas |
| GET `/metrics?sport=Corrida` | 200 `{metrics}` com chave, rótulo, unidade e limites por modalidade |
| GET `/dashboard` | 200 `{contracts,workouts}` autorizados |

## Arquivos privados

Textos e chaves com byte nulo são recusados com `400` antes de alcançar o PostgreSQL. Texto semelhante a SQL ou HTML permanece tratado como dado: consultas parametrizadas e renderização escapada são as defesas aplicadas.

Referências externas de treinos e consultorias exigem `https://` sem credenciais, caracteres de controle, IP literal, host local ou porta alternativa; o servidor não faz requisição de saída para pré-visualizar esses endereços.

Para arquivos maiores que 3 MiB, Web e aplicativo usam sessões de upload cifradas em partes ([Fluxo de upload privado](../diagramas/sequencia-upload-privado.svg)):

| Método e rota | Entrada e comportamento |
|---|---|
| POST `/media/uploads` | JSON `{purpose,resourceId,name,mimeType,size}` (`size` em bytes) -> 201 `{upload:{id,partSize,parts,expiresAt}}` |
| PUT `/media/uploads/:id/parts/:part` | `Content-Type: application/octet-stream`, parte binária do tamanho esperado (índices `0..16`, até 3 MiB por parte) -> 200 `{ok:true}` |
| POST `/media/uploads/:id/complete` | Recompõe partes, valida assinatura/MIME/extensão/limite, revalida autorização e consentimento, grava cifrado e retorna 201 `{media}` (idempotente se já concluído) |
| DELETE `/media/uploads/:id` | Titular cancela a sessão pendente e elimina partes temporárias -> 200 `{ok:true}` |
| POST `/media?purpose=...&resourceId=UUID` | `multipart/form-data` com campo `file` -> 201 `{media}` (`resourceId`: treinador em `verification`, treino em `instruction`/`performance`, contrato em `message`) |
| GET `/media?resourceId=UUID` | 200 `{media:[...com feedback]}` após validar titularidade/vínculo inclusive em lista vazia |
| PUT `/media/:id/accessibility` | Titular de vídeo grava `{alternativeText,captions?}` cifrados (validando cabeçalho e tempos WebVTT) -> 200 `{ok:true}` |
| GET `/media/:id/captions` | Participante autorizado baixa legendas WebVTT (`200 text/vtt; charset=utf-8` ou `404`) |
| GET `/media/:id/content` | Stream cifrado decifrado sob demanda; aceita `Range` (`200`, `206` com `Content-Range`, ou `416` sem corpo) |
| DELETE `/media/:id` | Titular elimina objeto S3, feedbacks e metadados acessíveis -> 200 `{ok:true}` |
| POST `/media/:id/feedback` | Treinador do vínculo ativo registra `{text}` cifrado em mídia `performance` -> 201 `{feedback}` |

Sessões de upload expiram em 1 hora, com limite de 3 envios pendentes por usuário (`429 UPLOAD_LIMIT`). Upload direto e conclusão admitem até 2 operações pesadas simultâneas por instância (`429 MEDIA_BUSY` com `Retry-After: 1`). Limites de formato: JPEG/PNG/WebP/PDF até 10 MiB e MP4/WebM até 50 MiB (`verification` aceita apenas imagem ou PDF). Não há bucket público nem chave S3 exposta ao cliente.

## Comunicação, notificações, avaliações e agenda

| Método e rota | Entrada/retorno |
|---|---|
| GET `/contracts/:id/messages` | Cursor opcional `before=UUID` e `limit=1..100` (padrão 50) -> 200 `{messages,nextCursor}` em ordem cronológica |
| POST `/contracts/:id/messages` | `{text,mediaId?}` em vínculo ativo -> 201 `{message}` cifrada |
| PUT `/contracts/:id/messages/read` | `{throughId?}` marca mensagens recebidas até o cursor/snapshot -> 200 `{ok:true}` |
| GET `/notifications` | 200 `{notifications,unread}` exclusivas do destinatário |
| PUT `/notifications` | `{ids?:UUID[],all?:boolean}` -> 200 `{ok:true}` |
| GET `/reviews?coachId=UUID` | Filtro opcional -> 200 `{reviews,average,count}` sem itens ocultos |
| POST `/reviews` | `{contractId,rating:1..5,text}` após período mínimo de vínculo ativo -> 201 `{review}` |
| PUT `/reviews/:id` | Autor `{rating,text}` -> 200 `{review}` |
| POST `/reviews/:id/reply` | Treinador avaliado `{text}` -> 200 `{review}` |
| POST `/reviews/:id/report` | `{reason}` -> 200 `{ok:true}` |
| GET `/admin/reviews` | Admin -> 200 `{reviews,reports}` |
| PATCH `/admin/reviews/:id` | Admin `{hidden,reason}` -> 200 `{review}` com registro em `review_moderation` |
| GET/POST `/consultations` | GET: 200 `{consultations}`; POST `{contractId,title,description,startsAt,durationMinutes,meetingUrl?}`: 201 `{consultation}` |
| PATCH `/consultations/:id` | `{startsAt?,durationMinutes?,status?,meetingUrl?,reason}` -> 200 `{consultation}` com trava de calendário |
| GET `/consultations/:id/history` | Participante autorizado -> 200 `{history}` |
| POST `/consultations/:id/google-event` | `{eventId,meetingUrl:'https://meet.google.com/...'}` após OAuth explícito -> 200 `{consultation}` |

O canal WebSocket `/api/events` autentica cookie ou Bearer antes do upgrade, exige `Origin` autorizado para clientes Web e publica apenas eventos já persistidos (`ready`, `message`, `notification`, `read`, `consultation`). Escritas ocorrem exclusivamente via REST, e o canal fica fora da listagem REST do Swagger. [Eventos compartilhados](../../shared/interaction-contracts.ts)

## Financeiro

| Método e rota | Entrada/retorno |
|---|---|
| GET `/billing/config` | Sessão autenticada -> 200 `BillingConfig` sem segredos (`mode`, `environment`, `available`, `commissionBps`, `graceDays`) |
| GET/PUT `/billing/wallet` | Treinador: GET 200 `{wallet:null\|BillingWallet}`; PUT `{walletId:UUID}` 200 `{wallet}` |
| GET/PUT `/billing/plan` | Treinador: GET 200 `{plan:null\|BillingPlan}`; PUT `{name,amountCents,active}` 200 `{plan}` |
| GET `/billing/plans?coachId=UUID` | Sessão autenticada -> 200 `{plans}` ativos de treinadores com conta ativa e aprovação vigente |
| PATCH `/admin/billing/settings` | Admin `{commissionBps:0..5000,graceDays:0..30}` -> 200 `{config}` auditado |
| POST `/billing/checkout` | Atleta `{contractId}` -> 200 `{subscription}` com URL hospedada; `409` (`CONTRACT_STATE`, `UNAVAILABLE_COACH`, `PLAN_UNAVAILABLE`), `502` (`CHECKOUT_REFUSED`, `CHECKOUT_UNCERTAIN`) ou `503 BILLING_DISABLED` no modo acadêmico |
| GET `/billing/summary` | 200 `BillingSummary` (`{subscriptions,payments,totals}`) |
| POST `/billing/subscriptions/:id/cancel` | `{reason}` -> 200 `{subscription}` preservando período pago |
| POST `/billing/webhook` | Evento Asaas (`id`, `event`, `dateCreated`) + cabeçalho `asaas-access-token` (`webhookToken`) -> 200 `{received:true}` ou `503` no modo acadêmico |
| GET `/admin/billing/jobs` | Admin -> 200 `{jobs,pendingEvents}` sem payload sensível |
| POST `/admin/billing/reconcile` | Admin -> 200 `{ok:true}` sob auditoria |

A API key do Asaas existe apenas no servidor. O webhook exige token dedicado em `asaas-access-token` verificado em tempo constante (sem alegar assinatura HMAC inexistente no provedor), retém somente os campos previstos no schema do evento e descarta atributos adicionais, como cartão e CPF e registra idempotência por `id`. Em caso de timeout (`502 CHECKOUT_UNCERTAIN`), consulte o resumo e a conciliação antes de nova tentativa.

## Privacidade e Termos

- `GET /privacy/policy` (público): retorna `200 {policy:{version,text,retention}, document:PRIVACY_POLICY_DOCUMENT, terms:TERMS_OF_SERVICE_DOCUMENT}`.
- `GET /privacy/terms` (público): retorna `200 {terms:TERMS_OF_SERVICE_DOCUMENT}`.
- `GET /privacy/consents` e `PUT /privacy/consents` consultam e atualizam as autorizações de performance, saúde, comunicações e localização. A autorização de localização é exclusiva do treinador. Revogar localização remove as coordenadas na mesma atualização. Revogar saúde apaga o registro privado. Revogar performance bloqueia imediatamente novos acessos na API e enfileira a remoção dos objetos no armazenamento.
- `GET /map/location` e `PUT /map/location` leem e gravam a região aproximada do próprio treinador. O corpo da gravação contém `lat` e `lon`. A API exige autorização ativa e arredonda a região a um décimo de grau. `GET /coaches` inclui `mapLocation` somente nos resultados elegíveis que compartilham uma região.
- `GET /profiles/me/preview` retorna somente o resumo do próprio atleta ou treinador. Para atleta, inclui a contagem de treinadores distintos com consultoria concluída.
- `GET /privacy/health` e `PUT /privacy/health`: lê/grava `{notes,heightCm?,weightKg?}` cifrado em repouso e isolado por RLS, exigindo consentimento ativo (`403 CONSENT_REQUIRED` caso ausente).
- `GET /privacy/export`: retorna `200` com pacote JSON estruturado exclusivo do titular (perfil, verificações, vínculos, treinos, execuções, saúde decifrada, consentimentos e histórico, mídias com `downloadPath`, feedbacks decifrados, mensagens enviadas, avaliações, respostas, denúncias, consultorias, notificações e resumo financeiro), sem hashes ou segredos.
- `POST /privacy/delete`: exige `{password}`, reautentica sob trava, registra `status='retained-financial'` com `409 FINANCIAL_RETENTION` se houver assinatura não encerrada, ou anonimiza/elimina dados privados, invalida sessões, limpa `la_session` e retorna `200 {ok:true}`.
- `GET /admin/privacy/requests`: exclusivo para administrador; retorna `200 {requests}` com os campos SQL `id`, `user_id`, `status`, `requested_at`, `completed_at`, `pending_objects` e `cleanup_attempts`.

## Rotas de operação

`GET /api/internal/jobs` dispara tarefas de manutenção sob trava distribuída e `GET /api/internal/queues` verifica a saúde da fila de e-mail (podendo responder `503`). Ambas exigem credencial exclusiva de serviço (`CRON_SECRET`), separada de sessões de usuário e do token Asaas, e permanecem omitidas da especificação pública OpenAPI. [Operação do Neon e filas](../operacao/neon.md) · [Serviços externos](../operacao/servicos-externos.md)

## Atualização e validação do contrato

Execute `pnpm api:export` para regenerar `docs/api/openapi.json` e `pnpm docs:check` para validar links relativos, presença dos endpoints críticos e aderência aos diagramas de sequência. A suíte automatizada compara o arquivo versionado com `/api/openapi.json` e `/api/docs/json` e verifica integridade de esquemas, resumos, tipos MIME e segurança. [Teste do OpenAPI](../../tests/unit/openapi-document.test.ts) · [Especificação oficial OpenAPI 3.0.3](https://spec.openapis.org/oas/v3.0.3.html)

## Fontes dos provedores

[Asaas Checkout](https://docs.asaas.com/docs/introdu%C3%A7%C3%A3o-1), [webhooks](https://docs.asaas.com/docs/about-webhooks), [Google Calendar Events insert](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert), [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/), [Mailpit](https://mailpit.axllent.org/docs/), [SeaweedFS S3](https://github.com/seaweedfs/seaweedfs/blob/master/weed/command/s3.go). Configuração externa permanece sob responsabilidade do proprietário do ambiente; as suítes automatizadas não enviam convites reais nem cobram terceiros.

## Elegibilidade profissional nas operações

Solicitar vínculo exige treinador com conta ativa e aprovação vigente. Aceitar solicitação pendente revalida o estado e o prazo da aprovação profissional (`403 UNVERIFIED` se expirado ou suspenso). O checkout revalida essas condições antes de criar ou retornar assinatura, respondendo `409 UNAVAILABLE_COACH` sem iniciar cobrança caso o profissional esteja inelegível. O catálogo `GET /billing/plans` também filtra contas desativadas e aprovações vencidas.

## Configurar a consulta automática do CREF

Na Vercel, produção e preview ativam a consulta por padrão e o Chromium vem no pacote da função. Para validar localmente, instale Chromium com `pnpm exec playwright install chromium` ou configure `CREF_BROWSER_EXECUTABLE_PATH`, e defina `CREF_LOOKUP_ENABLED=true`. O valor `false` ativa o fluxo documental local ou permite uma reversão operacional. A consulta confirma presença na listagem e correspondência do nome. A fonte pública não fornece por esse fluxo uma certidão de regularidade ou prova de identidade. APKs antigos precisam da atualização para oferecer o campo no cadastro.

A pesquisa reproduz a consulta pública pelo navegador. A disponibilidade e o formato são definidos pelo site do conselho. Se ele bloquear ou ficar indisponível, o cadastro de treinador recebe 503 com orientação de retentativa. O fluxo acadêmico com contas fictícias mantém a automação desativada.
