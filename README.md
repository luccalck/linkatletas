# LinkAtletas

O LinkAtletas ajuda atletas a encontrar treinadores compatíveis e acompanhar seus treinos. A plataforma organiza a busca, o vínculo com o treinador, as fichas e o registro da execução em um só lugar. O projeto atende à demanda SAGA nº 12871, proposta pela Ivi-it.

Projeto Integrador Interdisciplinar II de Análise e Desenvolvimento de Sistemas · Faculdade de Tecnologia SENAI Félix Guisard · 2026.

[Apresentação e rubrica da Mostra](docs/mostra/README.md) · [Abrir o site](https://link-atletas.vercel.app/) · [Explorar a API](https://link-atletas.vercel.app/api/docs/) · [Verificar conexão com o banco](https://link-atletas.vercel.app/api/health)

## Por onde começar

| Se você quer | Abra |
| --- | --- |
| Apresentar na Mostra | [Slides animados, vídeos e evidências por critério da rubrica](docs/mostra/README.md). |
| Demonstrar o produto | [Aplicação Web](https://link-atletas.vercel.app/), [manuais de uso](docs/operacao/manual-usuario/README.md) e [roteiro com contas fictícias](docs/operacao/manual.md#6-roteiro-sugerido-de-demonstração-local-10-etapas). |
| Executar o projeto | [Instalação rápida](#executar-localmente), [manual completo](docs/operacao/manual.md) e [guia do aplicativo](mobile/README.md). |
| Avaliar a Sprint 3 | [Pasta da entrega](docs/entregas/sprint-3/README.md), [código da tag](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final), [ERS v3.3](docs/requisitos/ERS-LinkAtletas.pdf), [matriz em Excel](docs/requisitos/Matriz-de-Rastreabilidade-LinkAtletas.xlsx) e [relatório de testes](docs/evidencias/relatorio-testes.md). |

A tag [`sprint3-entrega-final`](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final) fixa a entrega original no commit `3568ce3`. A ERS v3.3 e o [material da Mostra](docs/mostra/README.md) documentam a revisão técnica `02a2f22`, posterior à entrega original.

## Escopo do MVP

| Perfil | Fluxo principal |
| --- | --- |
| Atleta | Preenche o perfil, encontra um treinador, solicita vínculo, consulta fichas, registra a execução e pode enviar mídia privada com consentimento. |
| Treinador | Confirma o registro profissional, decide pedidos de vínculo, publica treinos, acompanha execuções e fornece feedback. |
| Administrador | Acompanha o histórico profissional, modera registros e avaliações. O acesso é provisionado pela equipe. |

A Web responsiva e o aplicativo Android usam a mesma API. Nos ambientes com consulta automática ativa, o cadastro de treinador confirma nome e registro na listagem pública do CONFEF. A API registra a confirmação e aplica a elegibilidade na busca. Pela área de privacidade, o usuário pode gerenciar consentimentos, exportar os próprios dados e encerrar a conta. [Política de Privacidade](https://link-atletas.vercel.app/privacidade) · [Configuração da consulta](docs/api/README.md#configurar-a-consulta-automática-do-cref) · [Equivalência Web e Android](mobile/docs/equivalencia-web-mobile.md)

Na demonstração, use dados fictícios. O modo acadêmico permite demonstrar o vínculo sem cobrança real. A homologação comercial do Asaas, o uso público do Google OAuth/Calendar e os ensaios em iOS e leitores de tela físicos fazem parte das limitações registradas. [Limitações e evolução](docs/operacao/continuidade.md)

## Arquitetura

| Camada | Tecnologias e responsabilidade |
| --- | --- |
| [Web](src/README.md) | React, TypeScript e Vite para a interface responsiva. |
| [API](docs/api/README.md) | Node.js 24, Fastify e Zod para rotas, validação e regras de negócio. OpenAPI descreve os contratos. |
| [Aplicativo](mobile/README.md) | React Native e Expo para a interface nativa. |
| [Dados](docs/banco/README.md) | PostgreSQL para dados relacionais e migrações versionadas. |
| [Serviços publicados](docs/operacao/servicos-externos.md) | Vercel hospeda Web e API, Neon fornece PostgreSQL, Tigris armazena mídia privada, Brevo envia e-mails e cron-job.org dispara tarefas agendadas. |
| [Ambiente local](docs/operacao/manual.md) | Docker Compose inicia PostgreSQL, SeaweedFS para armazenamento e Mailpit para capturar e-mails. |

A implementação fica em `src/`, `server/`, `mobile/` e `shared/`. As suítes ficam em `tests/` e `mobile/tests/`. A operação e a documentação ficam em `infra/`, `scripts/`, `.github/workflows/` e `docs/`.

## Executar localmente

Instale **Git, Node.js 24, pnpm 10.34.9 e Docker com Compose v2**. Deixe o Docker em execução antes de iniciar. Os comandos abaixo usam PowerShell e começam em um clone novo da versão entregue.

```powershell
git clone --branch sprint3-entrega-final https://github.com/luccalck/linkatletas.git
cd linkatletas
pnpm install --frozen-lockfile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
docker compose up -d --wait
pnpm db:migrate
pnpm db:seed
pnpm dev:all
```

Em Bash, substitua o comando que copia o arquivo de ambiente por `[ -f .env ] || cp .env.example .env`. Antes das migrações e do seed, confirme que `DATABASE_URL` aponta para o PostgreSQL local, especialmente ao reutilizar um `.env`. O seed popula a base local com contas fictícias para a demonstração.

Abra a [Web local](http://localhost:5173/), o [Swagger local](http://localhost:3001/api/docs/) ou o [Mailpit](http://localhost:8025/). O manual explica como acessar as contas de demonstração, resolver conflitos de portas e preparar o aplicativo. [Manual de instalação e diagnóstico](docs/operacao/manual.md) · [Manual do APK local](docs/operacao/manual-apk-local.md)

## Verificar o projeto

Na raiz do clone, com os serviços locais em execução, confirme que `TEST_DATABASE_URL` aponta para um banco local com sufixo `_test`. Rode as suítes em sequência. O Playwright inicia sua própria Web e API nas portas de teste.

```powershell
pnpm build
pnpm docs:check
pnpm test
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

Para verificar o aplicativo, execute a instalação e os testes no pacote móvel. O [guia móvel](mobile/README.md) descreve a configuração de ambiente e a geração dos bundles.

```powershell
pnpm --dir mobile install --frozen-lockfile
pnpm --dir mobile typecheck
pnpm --dir mobile check
pnpm --dir mobile test
```

| Evidência | Resultado registrado |
| --- | --- |
| [CI do código final](https://github.com/luccalck/linkatletas/actions/runs/46400909747) · `3568ce3` | 212 testes unitários, 316 de integração, 34 cenários Web em cada um de três navegadores e 125 testes do aplicativo. |
| [Ensaio Android integrado](https://github.com/luccalck/linkatletas/actions/runs/46293335857) · candidata `d2c6b8f` | O APK local passou por 17 etapas em emulador, com os três perfis. |
| [Ensaio do APK de nuvem](https://github.com/luccalck/linkatletas/actions/runs/46293338408) · candidata `d2c6b8f` | Instalação, inicialização e tela de login verificadas em emulador. |

## Documentação complementar

[Índice da documentação](docs/README.md) · [Diagramas UML e DER](docs/diagramas/README.md) · [Contrato OpenAPI](docs/api/openapi.json) · [Backlog final](docs/requisitos/backlog.md) · [Resumo da matriz curricular](docs/requisitos/rastreabilidade.md)

## Equipe

João Gabriel Floriano Olimpio, Miguel Oliveira de Almeida, Lucas Souza Silva, Davi Marcondes Paes de Souza, João Pedro Fonseca Alves de Carvalho e Lucca Castilho Costa. Orientação do professor Wesley Fioreze.
