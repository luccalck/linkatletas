# Manual de instalação, execução, implantação e demonstração — LinkAtletas

**Fechamento da Sprint 3:** 30/11/2026 · **Base das evidências históricas:** [`d2c6b8f`](https://github.com/luccalck/linkatletas/tree/d2c6b8ff47dbf564692e1763747132b5633bce3d) · **Produção pública:** [link-atletas.vercel.app](https://link-atletas.vercel.app/).

Este manual descreve passo a passo como instalar, configurar, executar, verificar e demonstrar o LinkAtletas localmente a partir de um clone limpo do zero, além de consolidar os procedimentos de execução móvel, operação em nuvem e backup/restauração.

- Em desenvolvimento e demonstração local, utilize sempre **dados fictícios**.
- O modo financeiro padrão é acadêmico (`BILLING_MODE=academic`), **sem cobrança ou repasse financeiro real**.
- Documentos complementares: [Serviços externos](servicos-externos.md) · [Implantação na Vercel](vercel.md) · [Operação e backup no Neon](neon.md) · [Manual do APK local](manual-apk-local.md) · [Aplicativo móvel (`mobile/`)](../../mobile/README.md) · [Guia da API](../api/README.md) · [Relatório de testes](../evidencias/relatorio-testes.md) · [Continuidade e limitações](continuidade.md).

---

## 1. Pré-requisitos e instalação local do zero

### 1.1 Pré-requisitos de ambiente

| Ferramenta | Versão exigida / validada | Observação |
|---|---|---|
| **Node.js** | `>= 24 < 25` (`24.22.2` na CI e homologação local) | Definido em `engines` do [`package.json`](../../package.json). |
| **pnpm** | `10.x` (fixado em `10.34.9` em `packageManager`) | Ativável com `corepack enable` ou instalação direta do `pnpm`. |
| **Docker** | Docker Desktop (Windows/macOS) ou Docker Engine + Compose v2 (Linux) | Deve estar em execução antes de subir os serviços locais (`db`, `mail`, `storage`). |
| **Git** | `2.40+` | Para clonar o repositório e executar verificações documentais (`pnpm docs:check`). |

### 1.2 Passo a passo em clone limpo

Clone a partir de um diretório de trabalho. No Windows, prefira um caminho curto, como `C:\dev`.

```text
git clone --branch sprint3-entrega-final https://github.com/luccalck/linkatletas.git linkatletas
cd linkatletas
git rev-parse HEAD
```

Compare o SHA com o [pacote versionado](../README.md#pacote-da-sprint-3). A tag é o ponto de reprodução da entrega. Para desenvolver em outra revisão, faça a troca de branch explicitamente.

Se já houver outra instância local, dê um nome exclusivo ao projeto Compose (`COMPOSE_PROJECT_NAME`) e defina portas livres. Use `LINKATLETAS_DB_PORT`, `LINKATLETAS_SMTP_PORT`, `LINKATLETAS_MAIL_UI_PORT` e `LINKATLETAS_S3_PORT` para os serviços Docker. Nas variáveis do processo, ajuste `DATABASE_URL`, `TEST_DATABASE_URL`, `SMTP_PORT` e `S3_ENDPOINT` para essas mesmas portas. Ajuste também `API_PORT`, `VITE_PORT` e `APP_ORIGIN` se Web ou API já estiverem em uso. Mantenha a origem Web e as URLs da demonstração coerentes com as portas escolhidas. Declarações na sessão têm precedência sobre o `.env`.

Na raiz do clone, execute a sequência correspondente ao seu terminal.

**No Windows (PowerShell):**

```powershell
pnpm install --frozen-lockfile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
docker compose up -d --wait
pnpm db:migrate
pnpm db:seed
pnpm dev:all
```

**No Linux ou macOS (Bash/Zsh):**

```bash
pnpm install --frozen-lockfile
[ -f .env ] || cp .env.example .env
docker compose up -d --wait
pnpm db:migrate
pnpm db:seed
pnpm dev:all
```

Regras de segurança dessa sequência:
- A cópia condicional de [`.env.example`](../../.env.example) preserva qualquer `.env` já configurado anteriormente.
- `docker compose up -d --wait` aguarda os *healthchecks* do PostgreSQL 17 (`linkatletas` e `linkatletas_test`), do Mailpit e do SeaweedFS S3 antes de devolver o terminal.
- `pnpm db:migrate` aplica de forma transacional apenas as migrações pendentes (`001` a `013`), validando os checksums das já aplicadas sem apagar volumes.
- `pnpm db:seed` insere as contas e o treino fictícios iniciais de modo idempotente (`ON CONFLICT DO NOTHING`), sem sobrescrever contas existentes.
- Para encerrar a aplicação no terminal, pressione `Ctrl+C`. Para desligar os contêineres preservando os dados gravados, execute `docker compose down` (nunca use `-v` se quiser preservar dados e chaves locais).

---

## 2. Endereços de acesso local

Com `docker compose up -d --wait` e `pnpm dev:all` em execução:

| Serviço | Endereço local | Finalidade |
|---|---|---|
| **Aplicação Web (SPA)** | [http://localhost:5173](http://localhost:5173) | Interface para visitante, atleta, treinador e administrador |
| **API / Swagger UI** | [http://localhost:3001/api/docs](http://localhost:3001/api/docs) | Documentação interativa OpenAPI `3.0.3` (`66` caminhos, `80` operações) |
| **Saúde da API e Banco** | [http://localhost:3001/api/health](http://localhost:3001/api/health) | Confirma disponibilidade HTTP `200` do Fastify e do PostgreSQL |
| **Mailpit (Web UI)** | [http://localhost:8025](http://localhost:8025) *(ou `http://127.0.0.1:8025`)* | Caixa de entrada local para inspecionar e-mails capturados (ex.: recuperação de senha) |
| **Servidor SMTP local** | `127.0.0.1:1025` | Captura local sem envio para a internet |
| **Armazenamento S3 local** | `http://127.0.0.1:8333` | API privada compatível com S3 (SeaweedFS), configurada por [`infra/s3.local.json`](../../infra/s3.local.json) |
| **PostgreSQL local** | `127.0.0.1:54329` | Banco principal `linkatletas` e banco isolado de testes `linkatletas_test` |

Todos os serviços de [`compose.yaml`](../../compose.yaml) ficam restritos ao endereço de *loopback* (`127.0.0.1`). Nunca utilize senhas ou chaves de exemplo locais em ambientes públicos.

---

## 3. Contas fictícias locais e administração

Após executar `pnpm db:seed`, ficam disponíveis localmente os três perfis já configurados (incluindo um vínculo ativo e a ficha publicada *"Corrida de adaptação"* entre Marina e André):

| Perfil | Nome cadastrado | E-mail | Senha local | Situação inicial no seed |
|---|---|---|---|---|
| **Atleta** | Marina Costa | `emailatleta@email.com` | `senhaatleta` | Perfil esportivo preenchido (`Corrida`), vínculo ativo e ficha publicada disponível |
| **Treinador** | André Martins | `emailtreinador@email.com` | `senhatreinador` | Perfil com CREF fictício `DEMO-012345` aprovado para demonstração |
| **Administrador** | Administrador LinkAtletas | `admin@linkatletas.local` | `SenhaAdmin123!` | Acesso às filas de CREF, moderação de avaliações, parâmetros financeiros e privacidade |

> [!IMPORTANT]
> **Uso estritamente local:** as credenciais acima existem apenas no banco local populado por `pnpm db:seed` (que bloqueia execução quando `NODE_ENV=production`). **Elas não existem e não funcionam em Produção (`https://link-atletas.vercel.app`).** Em Produção não há senha administrativa padrão nem auto-cadastro público de administrador.

- Novos atletas e treinadores podem ser cadastrados livremente pela tela de cadastro na Web ou no aplicativo móvel (mediante aceite obrigatório dos Termos de Serviço vigentes).
- Para provisionar ou atualizar um administrador próprio fora do seed, defina `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` somente na sessão local/segura do terminal e execute `pnpm db:admin`.

---

## 4. Comandos de verificação e testes automatizados

### 4.1 Aplicação Web, API e Banco (raiz do repositório)

| Comando | O que verifica | Requisitos prévios |
|---|---|---|
| `pnpm typecheck` | Tipagem estrita TypeScript de `src/`, `server/`, `shared/` e `tests/` | Dependências instaladas |
| `pnpm build` | `typecheck` completo + empacotamento de produção do frontend Vite (`dist/`) | Dependências instaladas |
| `pnpm docs:check` | Integridade de todos os links relativos Markdown, contrato OpenAPI, diagramas e FKs do DER | Dependências instaladas + Git |
| `pnpm api:export` | Regera deterministicamente `docs/api/openapi.json` a partir das rotas registradas | Dependências instaladas |
| `pnpm test` | Suíte Vitest unitária e de integração em `linkatletas_test`. Consulte o total associado ao SHA no relatório de CI | `docker compose up -d --wait` |
| `pnpm test:e2e` | Suíte Playwright (`34` cenários × Chromium, Firefox e WebKit = `102` execuções + `axe` WCAG 2.2 AA) | Containers ativos + browsers instalados (`pnpm exec playwright install chromium firefox webkit`) |
| `pnpm test:load` | Ensaio reproduzível de carga do matchmaking (`500` treinadores, `200` chamadas concorrentes) | Containers ativos ([resultado de referência: `p95 = 166,92 ms`](../evidencias/execucoes/sprint-3-2026-11-29/resumo.json)) |
| `pnpm test:backup` | Ensaio automatizado de backup cifrado, detecção de adulteração e restauração isolada | Containers ativos |
| `pnpm jobs` | Executa pontualmente um ciclo das tarefas periódicas (`mail_outbox`, expiração de CREF, conciliação e limpeza) | Containers ativos + `.env` |

> **Atenção ao banco `_test`:** `pnpm test`, `pnpm test:e2e` e `pnpm test:load` utilizam e recriam estruturas no banco isolado `linkatletas_test` (`TEST_DATABASE_URL`), preservando intacto o banco `linkatletas` da demonstração. **Não execute `pnpm test` e `pnpm test:e2e` ao mesmo tempo em paralelo** contra a mesma instância local para evitar concorrência entre suítes sobre `linkatletas_test`.

### 4.2 Aplicativo móvel React Native / Expo (`mobile/`)

O pacote [`mobile/`](../../mobile/README.md) possui lockfile e dependências próprias:

```powershell
pnpm --dir mobile install --frozen-lockfile
if (!(Test-Path mobile/.env)) { Copy-Item mobile/.env.example mobile/.env }
pnpm --dir mobile typecheck
pnpm --dir mobile check
pnpm --dir mobile test
pnpm --dir mobile export
pnpm --dir mobile start
```

Para instalar e conectar o `LinkAtletas-local.apk` via cabo USB (`adb reverse tcp:3001 tcp:3001`) ou emulador Android nos três perfis, siga o [manual dedicado do APK local](manual-apk-local.md).

---

## 5. Configuração, chaves e guia de diagnóstico (Troubleshooting)

### 5.1 Portas ocupadas (`5173`, `3001`, `54329`, `8025`, `8333`)

- **Múltiplos clones ou *worktrees* na mesma máquina (`Bind for 127.0.0.1:8333/54329 failed: port is already allocated`):** o Docker Compose nomeia a pilha pelo diretório atual; se outro clone do LinkAtletas já estiver com os contêineres `db`/`mail`/`storage` ativos, reutilize a pilha em execução passando `-p linkatletas` (`docker compose -p linkatletas up -d --wait`) ou encerre a pilha anterior (`docker compose down` na outra pasta) antes de subir uma nova.
- **Portas Web/API (`5173` ou `3001`) em uso:** se `pnpm dev:all` acusar porta ocupada, verifique se já há outro terminal executando o projeto e encerre-o com `Ctrl+C`. Para inspecionar no PowerShell qual processo escuta essas portas sem finalizar processos às cegas:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 5173,3001 | Select-Object LocalPort,OwningProcess
Get-Process -Id <PID>
```

Caso precise usar portas alternativas na sessão atual do terminal, mantenha `VITE_PORT` e `APP_ORIGIN` estritamente sincronizados (o proxy do Vite lê `API_PORT` e o servidor valida `APP_ORIGIN` contra CSRF):

```powershell
$env:VITE_PORT = '5175'
$env:API_PORT = '3003'
$env:APP_ORIGIN = 'http://localhost:5175'
pnpm dev:all
```

### 5.2 Isolamento de bancos (`DATABASE_URL` vs. `TEST_DATABASE_URL`)

- Em [`.env.example`](../../.env.example), `DATABASE_URL` aponta para `linkatletas` e `TEST_DATABASE_URL` aponta para `linkatletas_test` (criado automaticamente na inicialização do container por [`server/db/init-test.sql`](../../server/db/init-test.sql)).
- **Nunca aponte `DATABASE_URL` e `TEST_DATABASE_URL` para o mesmo banco**, pois as suítes automatizadas limpam dados de `TEST_DATABASE_URL`.
- Se um container antigo tiver sido criado sem `linkatletas_test`, crie-o sem apagar o banco principal com:
  `docker compose exec db psql -U linkatletas -d postgres -c "CREATE DATABASE linkatletas_test;"`

### 5.3 Chave de criptografia (`.data-key.local` / `DATA_ENCRYPTION_KEY`) e backups

- Quando `DATA_ENCRYPTION_KEY` está vazio em desenvolvimento, o servidor gera automaticamente o arquivo `.data-key.local` (ignorado pelo Git) na primeira operação que cifra dados privados (`AES-256-GCM` em saúde, execuções, mensagens, notas de consultoria, fila de e-mail e mídias S3).
- **Nunca apague nem substitua `.data-key.local` ou `DATA_ENCRYPTION_KEY` para contornar erro de leitura:** sem a chave original, os registros e mídias já gravados tornam-se indecifráveis. Produção exige `DATA_ENCRYPTION_KEY` explícita (32 bytes em base64) guardada fora do Git e preservada junto aos backups.

### 5.4 Diagnóstico rápido de falhas comuns

- **Erro `403` em requisições `POST`/`PUT`/`PATCH`/`DELETE` na Web:** verifique se o endereço aberto no navegador coincide exatamente com `APP_ORIGIN` (incluindo `localhost` vs. `127.0.0.1` e a porta).
- **Falha de conexão com API ou banco:** confirme `docker compose ps` (os 3 serviços devem aparecer `healthy`) e teste `http://localhost:3001/api/health`.
- **Upload de mídia recusado:** confira se o titular concedeu o consentimento específico (`performance` para vídeos/anexos de execução), se o formato/assinatura binária é permitido e se respeita os limites (`50 MiB` para vídeo e `10 MiB` para imagem/PDF).
- **E-mail de recuperação não aparece:** abra o Mailpit local (`http://localhost:8025` ou `http://127.0.0.1:8025`) ou acione `pnpm jobs`; lembre-se de que a API responde genericamente por segurança mesmo quando o e-mail informado não está cadastrado.
- **Exclusão de conta retorna `409 FINANCIAL_RETENTION`:** comportamento esperado da regra `RN-16` quando há assinatura financeira ativa vinculada à conta; cancele/concilie a assinatura antes de concluir o encerramento.

---

## 6. Roteiro sugerido de demonstração local (10 etapas)

1. **Transparência legal, cookies e cadastro:** abrir [http://localhost:5173](http://localhost:5173), demonstrar o banner granular de cookies/recursos externos (ANPD), consultar `/termos` e `/privacidade` e cadastrar um treinador e um atleta confirmando o aceite obrigatório dos Termos (`2026-11-27`).
2. **CREF manual e elegibilidade:** no perfil do novo treinador, preencher dados esportivos e enviar número de CREF com comprovante opcional; mostrar que ele não aparece na descoberta enquanto pendente. Autenticar como administrador (`admin@linkatletas.local`), aprovar com justificativa e demonstrar sua entrada imediata na descoberta.
3. **Matchmaking e vínculo acadêmico:** autenticar como atleta, filtrar treinadores, inspecionar a pontuação explicável (`0–100`) e o portfólio público, solicitar contratação e aceitar pelo treinador, evidenciando o aviso transparente de modo acadêmico sem cobrança real.
4. **Prescrição, rascunho e execução:** como treinador, salvar uma ficha com blocos como rascunho (invisível ao atleta) e em seguida publicá-la; como atleta, registrar blocos concluídos, métricas da modalidade, esforço (`1–10`) e observação cifrada, conferindo o bloqueio de edição da ficha após execução (`409 WORKOUT_EXECUTED`).
5. **Mídia privada cifrada e acessibilidade:** em Privacidade, conceder o consentimento de `performance`, enviar mídia no treino (com texto alternativo/legenda `WebVTT` opcional na orientação) e registrar a correção técnica pelo treinador.
6. **Chat em tempo real:** com atleta e treinador abertos em janelas separadas, trocar mensagens e verificar atualização imediata, confirmação de leitura e persistência cifrada após recarregar.
7. **Agenda de consultorias:** agendar consultoria futura e tentar criar segundo compromisso sobreposto para demonstrar o bloqueio transacional de conflito horário.
8. **Avaliações e moderação:** demonstrar resposta do treinador, denúncia motivada e ocultação/restauração auditada pela administração com recálculo imediato da média pública.
9. **Recuperação de senha:** solicitar redefinição na tela de login, abrir o e-mail capturado no Mailpit (`http://localhost:8025`), redefinir a senha uma única vez e confirmar invalidação do link repetido e de sessões anteriores.
10. **Portabilidade e exclusão LGPD:** exportar os dados próprios em JSON e, usando uma conta fictícia descartável, executar o encerramento mediante confirmação de senha, verificando anonimização e revogação imediata da sessão.

---

## 7. Operação em contêineres TLS, nuvem e recuperação de backup

### 7.1 Ensaio local com proxy HTTPS (Caddy TLS 1.3) e backup/restore local

Para validar a pilha containerizada de produção em loopback, use o arquivo de configuração gerado para esse ensaio. O endpoint local é `https://localhost:8443`.

```powershell
pnpm production:init
docker compose --env-file .env.production.local -f compose.production.yaml up -d --build --wait
pnpm test:tls
```

`pnpm test:smoke` executa o mesmo verificador TLS. Use uma das duas entradas como evidência.

**Backup da pilha de desenvolvimento.** Suba `compose.yaml` com o banco e o S3 locais e execute `pnpm test:backup`. Esse ensaio usa dados fictícios. Os utilitários manuais apontam por padrão para o container `linkatletas-db-1` e o S3 em `127.0.0.1:8333`. Ao usar um projeto Compose alternativo, configure `BACKUP_DB_CONTAINER` e o endpoint S3 correspondente.

**Ensaio de backup da pilha TLS.** Rode em uma pilha local descartável. O verificador insere uma mídia fictícia e para e reinicia o serviço `app` durante a cópia. Aponte explicitamente para a rede privada e para o banco dessa pilha.

```powershell
$env:BACKUP_DOCKER_NETWORK = 'linkatletas-production_default'
$env:BACKUP_DOCKER_ENV_FILE = '.env.production.local'
$env:BACKUP_DB_CONTAINER = 'linkatletas-production-db-1'
node --env-file=.env.production.local --import tsx scripts/verificacao/verify-private-backup.ts
```

Use uma sessão PowerShell dedicada para manter as variáveis do ensaio isoladas. O arquivo de ambiente fornece o bucket, as credenciais e a chave do ensaio. O verificador cria o banco e o bucket sintéticos de restauração e comprova os destinos no resultado.

**Restauração manual em ambiente isolado.** Em [`restore.ts`](../../scripts/banco/restore.ts), a **origem** é o diretório da cópia dentro de `BACKUP_ROOT` (por padrão, `tmp/backups`). Os **destinos** são um banco vazio com sufixo `_test` e um bucket vazio. Antes de chamar o utilitário, identifique explicitamente o banco, o armazenamento e a chave do ambiente do ensaio.

```text
pnpm exec tsx scripts/banco/restore.ts <diretorio-da-copia> <banco_vazio_test> <bucket_vazio>
```

### 7.2 Implantação e operação em nuvem (Vercel + Neon + Tigris + Brevo + `cron-job.org`)

Os procedimentos completos de implantação pública, isolamento entre **Production** e **Preview**, aplicação segura de migrações com conta de manutenção, proteção por Deployment Check (`LinkAtletas - validacao completa`), agendamento a cada `15` minutos e rotina diária de backup cifrado Neon+Tigris com reaplicação obrigatória de exclusões (`privacy-replay.ts`) estão documentados nos guias específicos:
- [Implantação e proteção de ambientes na Vercel](vercel.md)
- [Governança PostgreSQL, migrações, backup diário e recuperação no Neon](neon.md)
- [Mapa de responsabilidades dos serviços externos e integrações opcionais (Asaas / Google)](servicos-externos.md)
