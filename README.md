# LinkAtletas

O LinkAtletas conecta atletas a treinadores. A plataforma reúne a busca por profissionais, a contratação, as fichas de treino e o acompanhamento de resultados em um só lugar. Ela atende à demanda SAGA nº 12871, proposta pela **Ivi-it**, sobre a dificuldade de encontrar profissionais adequados e acompanhar treinos com informações espalhadas em planilhas e mensagens.

Projeto Integrador Interdisciplinar II do curso de Análise e Desenvolvimento de Sistemas da Faculdade de Tecnologia SENAI Félix Guisard, em 2026.

[Abrir aplicação](https://link-atletas.vercel.app/) · [Swagger público](https://link-atletas.vercel.app/api/docs/) · [Índice da documentação](docs/README.md) · [Repositório](https://github.com/luccalck/linkatletas)

## Por onde começar

| Objetivo | Caminho |
| --- | --- |
| Demonstrar no congresso | [Aplicação Web](https://link-atletas.vercel.app/) · [Contas e roteiro de demonstração](docs/operacao/manual.md#6-roteiro-sugerido-de-demonstra%C3%A7%C3%A3o-local-10-etapas) · [Manual do APK Android](docs/operacao/manual-apk-local.md) |
| Instalar e executar | [Instalação rápida](#executar-localmente) · [Manual completo](docs/operacao/manual.md) · [Guia do aplicativo](mobile/README.md) |
| Avaliar a Sprint 3 | [Pacote versionado](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final/docs) · [ERS v3.1 em PDF](docs/requisitos/ERS-LinkAtletas.pdf) · [Relatório de testes](docs/evidencias/relatorio-testes.md) · [CI da revisão do pacote](https://github.com/luccalck/linkatletas/actions/runs/46400909747) |

A tag `sprint3-entrega-final` fixa o pacote técnico em `3568ce3`. O relatório identifica os cenários executados na candidata anterior `d2c6b8f`, incluindo os ensaios do APK. A CI vinculada à tag registrou **528 testes Vitest, 102 execuções Web e 125 testes do aplicativo**.

## Escopo do MVP

A Web responsiva e o aplicativo Android consomem a mesma API, que aplica as permissões e persiste os dados no PostgreSQL.

| Perfil | Fluxos principais |
| --- | --- |
| Atleta | Criar conta, preencher preferências esportivas, encontrar treinadores, solicitar vínculo, executar treinos, registrar evolução, conversar e enviar mídia privada mediante consentimento. |
| Treinador | Criar perfil profissional, solicitar análise do CREF, decidir vínculos, prescrever treinos, acompanhar execuções e enviar feedback. |
| Administrador | Usar uma conta provisionada pela equipe para conferir o CREF manualmente, moderar avaliações e acompanhar rotinas administrativas. |

A área autenticada de Privacidade permite gerir consentimentos, exportar os próprios dados e solicitar encerramento de conta. Os resultados de acessibilidade descrevem o escopo ensaiado em navegadores e cenários selecionados. O APK local foi validado nos três perfis em emulador. O APK de nuvem teve a inicialização e a tela de login verificadas. [Política de Privacidade](https://link-atletas.vercel.app/privacidade) · [Evidências do MVP](docs/evidencias/execucoes/sprint-3-2026-11-29/mvp.json) · [Equivalência Web e Android](mobile/docs/equivalencia-web-mobile.md)

O modo financeiro acadêmico **não realiza cobranças nem repasses reais**. A apresentação usa contas e dados fictícios. Homologação comercial, publicação em lojas, testes em aparelhos físicos e atendimento de privacidade fora da conta ficam para eventual evolução. [Continuidade e limitações](docs/operacao/continuidade.md)

## Arquitetura

| Camada | Tecnologias e serviços |
| --- | --- |
| Web | React, TypeScript e Vite |
| API | Node.js 24, Fastify, Zod e OpenAPI 3.0.3 |
| Aplicativo | React Native e Expo |
| Desenvolvimento local | Docker Compose com PostgreSQL, SeaweedFS para S3 e Mailpit para captura de e-mails |
| Infraestrutura publicada | Vercel para Web e API, Neon PostgreSQL, Tigris S3 privado, Brevo SMTP e cron-job.org para tarefas agendadas |
| Verificação | Vitest, Playwright, axe e GitHub Actions |

[Diagramas](docs/diagramas/README.md) · [Dicionário de dados](docs/banco/dicionario-dados.md) · [Serviços externos e ambientes](docs/operacao/servicos-externos.md)

```text
src/                 interface Web
server/              API, persistência, migrações e tarefas
shared/              contratos e regras compartilhados
mobile/              aplicativo, testes e guias Android
tests/               suítes unitárias, de integração e Web
infra/               configuração de S3 e HTTPS locais
scripts/             automação de banco, operação e verificação
docs/                entregáveis, manuais e evidências
.github/workflows/   CI, verificação do Android e rotinas de backup
```

## Executar localmente

Use Node.js 24, pnpm 10.34.9 e Docker Compose v2 com o Docker em execução. No Windows, prefira um caminho curto para o clone.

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

Em Bash, use `[ -f .env ] || cp .env.example .env` no passo que prepara o ambiente. A Web usa `http://localhost:5173`, o Swagger usa `http://localhost:3001/api/docs/` e o Mailpit usa `http://localhost:8025`. [Instalação completa e diagnóstico](docs/operacao/manual.md)

As contas fictícias criadas por `pnpm db:seed` servem ao banco local. Na nuvem, solicite à equipe as credenciais de demonstração pelo canal combinado. [Contas locais e administração](docs/operacao/manual.md#3-contas-fict%C3%ADcias-locais-e-administra%C3%A7%C3%A3o)

## Verificar o projeto

Na raiz do clone, com os serviços de desenvolvimento ativos:

```powershell
pnpm build
pnpm docs:check
pnpm test
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

Use o banco local de testes indicado em `TEST_DATABASE_URL` e execute as suítes em sequência. O manual explica como preparar esse banco e resolver problemas de portas. [Comandos e pré-requisitos dos testes](docs/operacao/manual.md#4-comandos-de-verifica%C3%A7%C3%A3o-e-testes-automatizados)

Para conferir o pacote móvel:

```powershell
pnpm --dir mobile install --frozen-lockfile
pnpm --dir mobile typecheck
pnpm --dir mobile check
pnpm --dir mobile test
$env:EXPO_PUBLIC_API_URL = 'https://link-atletas.vercel.app/api'
pnpm --dir mobile export
```

O último comando gera os bundles Android e iOS. Para executar o aplicativo nativo e testar a conexão, siga os guias do aplicativo e do APK. [Guia móvel](mobile/README.md) · [Manual do APK](docs/operacao/manual-apk-local.md)

## Equipe

João Gabriel Floriano Olimpio, Miguel Oliveira de Almeida, Lucas Souza Silva, Davi Marcondes Paes de Souza, João Pedro Fonseca Alves de Carvalho e Lucca Castilho Costa. Orientação do professor Wesley Fioreze. [Matriz de integração curricular](docs/requisitos/rastreabilidade.md)
