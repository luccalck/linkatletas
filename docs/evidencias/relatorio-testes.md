# Relatório de testes da Sprint 3 — LinkAtletas

**Versão entregue** · tag `sprint3-entrega-final`, commit `3568ce3` · **Execução de 30/11/2026 aprovada.** [Código testado](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final) · [Execução no GitHub Actions](https://github.com/luccalck/linkatletas/actions/runs/46400909747)

## Resultados do código final

| Teste | Resultado | O que foi verificado |
| --- | --- | --- |
| Unitário | **212 de 212** | Regras e componentes individuais, como validação de dados e interpretação dos contratos da API. |
| Integração da API | **316 de 316** | A API com PostgreSQL e serviços de teste, incluindo permissões por perfil, CREF manual, vínculo entre atleta e treinador, treino e persistência. |
| Ponta a ponta na Web | **34 de 34 em cada navegador** | Ações reais na interface e cenários com respostas controladas. Foram 34 cenários repetidos em Chromium, Firefox e WebKit, totalizando **102 execuções**. |
| Aplicativo | **125 de 125** | Telas, navegação por perfil e comunicação com a API em testes automatizados, com dependências controladas conforme o caso. |

Unitários e integração somam **528 testes no Vitest**. O GitHub Actions usa a contagem do Vitest para essas duas linhas e registra Web e aplicativo em etapas próprias.

## Exemplos do que passou

| Caso | Ação testada | Resultado esperado | Resultado observado |
| --- | --- | --- | --- |
| Cadastro inválido · integração | Tentar criar administrador pelo cadastro público e enviar senha fraca. | As tentativas são recusadas. | O teste confirmou as duas recusas. |
| CREF · integração | Enviar comprovação fictícia, aprovar como administrador e tentar aprovar usando o perfil de atleta. | Gravar a decisão administrativa na auditoria e recusar a ação do atleta. | A aprovação foi gravada com auditoria e o perfil de atleta foi impedido de aprovar. A consulta ao conselho é manual. |
| Treino · Web e integração | Cadastrar, aprovar, criar vínculo, publicar ficha e registrar execução. Em um teste de integração, recriar a aplicação. | A execução deve estar disponível depois da gravação e continuar disponível após recriar a aplicação. | A jornada passou nos três navegadores. A integração confirmou que sessão, vínculo, ficha e execução permaneceram disponíveis. |

Para localizar esses resultados, abra a [planilha de casos da versão final](casos-ci-final.csv) e filtre a coluna **Caso** por `senha fraca`, `aprovação administrativa`, `atleta aprovar CREF`, `execução persistida` ou `recriar a aplicação`. Cada linha identifica o arquivo do teste, a suíte, o ambiente e o resultado. São **630 linhas**, correspondentes aos 528 testes Vitest e às 102 execuções Web. A contagem do aplicativo aparece na etapa **Native application checks and bundles** do [GitHub Actions](https://github.com/luccalck/linkatletas/actions/runs/46400909747).

## Evidências complementares e alcance

- **Android.** A candidata `d2c6b8f` passou por 17 etapas em emulador com o APK local, cobrindo atleta, treinador e administrador. O APK configurado para a nuvem foi conferido até a tela de login. [Ensaio integrado](https://github.com/luccalck/linkatletas/actions/runs/46293335857) · [Ensaio de inicialização](https://github.com/luccalck/linkatletas/actions/runs/46293338408)
- **Persistência e operação.** Os ensaios complementares da candidata incluem gravação e leitura após reinício, carga em base isolada e restauração de backup. O resumo registra o ambiente e as condições da medição. [Resumo das evidências](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/docs/evidencias/execucoes/sprint-3-2026-11-29/resumo.json)
- **Histórico e limites.** Os 523 testes Vitest registrados no relatório de 29/11 pertencem à candidata `d2c6b8f`. Os 528 acima pertencem à entrega `3568ce3`. A auditoria da candidata registra uma falha Web na primeira tentativa, a aprovação na segunda e o ajuste na espera do teste. OAuth real, cobrança externa, leitores de tela em aparelhos físicos e homologação integral no iOS ficaram fora do ensaio. [Relatório detalhado da candidata](#sprint-3--versão-candidata)

---

## Sprint 3 — versão candidata

**Data das verificações** 29/11/2026 · **Código testado** [`d2c6b8f`](https://github.com/luccalck/linkatletas/tree/d2c6b8ff47dbf564692e1763747132b5633bce3d). O MVP foi auditado nesse SHA. O fechamento da submissão deve referenciar esse código e a versão do pacote documental.

**Para avaliar** · Use a tabela abaixo para identificar o resultado de cada suíte. A seção de casos mostra as condições e as asserções representativas. O CSV lista pelo nome todos os testes e etapas selecionados para o relatório, inclusive os executados em cada navegador. [Casos executados em CSV](execucoes/sprint-3-2026-11-29/casos-executados.csv) · [Resumo em JSON](execucoes/sprint-3-2026-11-29/resumo.json) · [Procedência e acesso às evidências](execucoes/sprint-3-2026-11-29/README.md)

### Resultados por ambiente

| Suíte | Ambiente | Resultado | O que foi verificado |
|---|---|---|---|
| Unitários | GitHub Actions, Vitest com dependências controladas conforme o caso | **207 de 207**, em 33 arquivos | Contratos, matching, validações, autorização, cifra, tarefas e lógica de backup. |
| Integração | GitHub Actions, API própria com PostgreSQL `_test`, Mailpit e S3 compatível em Docker | **316 de 316**, em 17 arquivos | Contas, papéis, CREF manual, vínculo, treino, arquivos, interações, financeiro acadêmico, privacidade e regras do banco. |
| Web E2E e interface | GitHub Actions, Playwright com integração local ou respostas controladas nos cenários de regressão | **34 cenários por navegador**. Chromium **34/34**, Firefox **34/34**, WebKit **34/34** | Fluxo completo, responsividade, erros, atalhos de navegação, acessibilidade, integrações e regressões. São **102 execuções** de 34 cenários, sem falhas, pulos ou casos instáveis na tentativa aprovada. |
| Aplicativo · testes e bundle | Vitest com API e componentes controlados e build em CI | **125 de 125**, em 9 arquivos, na CI e em reexecução local. Tipagem, checagem e bundles Android e iOS aprovados na CI. | Navegação, telas por papel, contratos da API, hooks, dependências e recursos externos simulados. A reexecução local emitiu avisos de depreciação de `react-test-renderer`. |
| Android · APK local da candidata | Emulador API 35, API e PostgreSQL 17 isolados | **17 de 17 etapas** em `d2c6b8f` | Jornada de atleta, treinador e administrador. [Execução integrada](https://github.com/luccalck/linkatletas/actions/runs/46293335857) |
| Android · APK nuvem da candidata | Emulador API 35 com URL pública configurada | **Instalação e tela de login verificadas** em `d2c6b8f` | Inicialização e exibição da tela. [Execução de inicialização](https://github.com/luccalck/linkatletas/actions/runs/46293338408) |
| API e persistência · verificação complementar | API por HTTP e PostgreSQL local isolado | Cadastro **201**, gravação e nova leitura **200**. Valor recuperado em nova instância e confirmado no SQL. | Prova de persistência da versão candidata, com dados fictícios. Os 115 testes focados do banco reexecutam parte da cobertura e ficam fora das contagens da CI. |
| TLS e backup | Pilha local da CI e workflow separado de produção | TLS local **1.3**, health **200**, perfil preservado após reinício. Restauração isolada local e do snapshot cifrado de produção aprovadas. | TLS local com certificado confiado explicitamente, restauração de banco e arquivos, leitura de dados cifrados e validação de exclusões posteriores no ensaio local. [Backup e restauração de produção](https://github.com/luccalck/linkatletas/actions/runs/46280261025) |
| Carga do matching | HTTP loopback, API e PostgreSQL 17 em instância isolada, 500 treinadores fictícios | **200 HTTP 200** com concorrência 10. **p95 166,92 ms** e **p99 191,28 ms**. | Mesma consulta e conjunto sintético, medidos em 29/11. Os indicadores descrevem esse ambiente. [Medição](execucoes/sprint-3-2026-11-29/resumo.json) |

Unitários e integração somam **523/523** na mesma execução Vitest. Desktops e dispositivos móveis da suíte Web são tamanhos de tela simulados. A recuperação de senha usa captura de e-mail no Mailpit. API significa o serviço próprio do LinkAtletas, que registra a conferência **manual** de CREF pela administração. [Tentativa aprovada da CI](https://github.com/luccalck/linkatletas/actions/runs/46274819651/attempts/2)

### Reteste da primeira tentativa

A primeira tentativa da mesma CI aprovou os 523 testes Vitest e **101 de 102 execuções Web**. Uma asserção falhou em Chromium no caso de publicação, resposta, denúncia, moderação e edição de avaliação após encerramento do vínculo. A segunda tentativa no mesmo SHA aprovou o caso e a suíte inteira. As duas tentativas estão registradas separadamente e a revisão encontrou uma condição de corrida no teste. A leitura da API podia ocorrer enquanto a edição ainda estava em andamento. O ajuste faz o teste aguardar a resposta do `PUT` e conferir o texto na avaliação exibida antes de comparar o registro da API. O teste ajustado passou **três vezes em cada navegador**, totalizando **9 de 9** em PostgreSQL isolado. A tipagem dos testes também passou. A reexecução da jornada, do login, da privacidade e da acessibilidade passou em **15 de 15 execuções**, cinco por navegador. [Commit do teste](https://github.com/luccalck/linkatletas/commit/524eb8c804c88217f30b34375fa34448642d49a1) · [Reteste](execucoes/sprint-3-2026-11-29/mvp.json) · [Tentativa 1](https://github.com/luccalck/linkatletas/actions/runs/46274819651/attempts/1) · [Tentativa 2](https://github.com/luccalck/linkatletas/actions/runs/46274819651/attempts/2)

### Casos representativos e rastreabilidade

IDs conferidos e sincronizados com a [ERS final (`v3.1`)](../requisitos/ERS-LinkAtletas.pdf) e a [matriz de rastreabilidade final](../requisitos/rastreabilidade.md). Use a coluna de código para a asserção completa e o [CSV](execucoes/sprint-3-2026-11-29/casos-executados.csv) para localizar o nome e resultado de cada execução.

| Requisito e caso | Pré-condição e ação | Resultado esperado | Resultado observado e evidência |
|---|---|---|---|
| RF-01, RF-02, RF-05 · cadastro e sessão | Visitante tenta criar conta com papel administrativo ou senha fraca. Atleta cadastrado entra com a senha correta. | Cadastro inválido recusado. Conta válida recebe sessão. A senha fica em hash com sal. | Aprovado na integração. [Casos de autenticação](../../tests/integration/api.test.ts) |
| RF-03, RF-04, RF-A05 · conferência manual do CREF | Treinador envia comprovação fictícia. Administrador analisa. Atleta tenta abrir a fila administrativa. | Decisão registrada e auditada. Atleta recebe recusa. Treinador ainda não aprovado fica fora da descoberta. | Aprovado na integração, incluindo recusa HTTP 403 e persistência da decisão. [Casos de CREF e papéis](../../tests/integration/api.test.ts) |
| RF-06 a RF-10 e RF-14 a RF-18 · jornada do treino | Atleta e treinador elegível com dados fictícios. Buscar, solicitar e aceitar vínculo, publicar treino e registrar a execução. | Treino chega ao atleta correto e a execução fica gravada. | Jornada aprovada em Chromium, Firefox e WebKit. [Fluxo de treino](../../tests/e2e/training-flow.spec.ts) |
| RF-19, RF-A02 e RF-A03 · interações | Duas sessões vinculadas trocam mensagens e mudam um compromisso. Caso adicional simula a autorização do Google Calendar e a troca de conta. | Entrega e persistência dentro do vínculo. A outra conta precisa de nova autorização no cenário simulado. | Aprovado em integração e navegador. [Interações](../../tests/integration/interactions.test.ts) · [Google controlado](../../tests/e2e/google-session.spec.ts) |
| RF-20, RF-21, RF-A08 · avaliação | Vínculo elegível. Atleta avalia, treinador responde e administração trata denúncia. | Ações autorizadas persistem e a moderação é aplicada. | Aprovado nos três navegadores na segunda tentativa. [Fluxo e asserções](../../tests/e2e/interface-api-actions.spec.ts) |
| RF-11 a RF-13, RF-24 · financeiro acadêmico | Treinador edita plano e carteira com ambiente em modo acadêmico. | Parâmetros ficam gravados e o fluxo não inicia cobrança externa. | Aprovado no cenário web. Adaptador também tem testes com respostas externas controladas. [Interface](../../tests/e2e/interface-api-actions.spec.ts) · [Integração financeira](../../tests/integration/billing.test.ts) |
| RF-A04, RNF-01 e RNF-02 · privacidade | Conta fictícia com dados de saúde e consentimentos. Consultar, rever consentimento e pedir exportação ou encerramento. | Escopo de acesso respeitado e ações refletidas nos dados. | Aprovação na integração e no navegador. [Privacidade integrada](../../tests/integration/platform.test.ts) · [Privacidade na interface](../../tests/e2e/interface-api-actions.spec.ts) |
| Acessibilidade e responsividade · quatro perfis | Rotas públicas e telas selecionadas autenticadas em desktop e mobile. Operar controles por teclado. | Páginas auditadas atendem às regras automatizadas selecionadas e o foco retorna ao controle no cenário de navegação. | Aprovado em Chromium, Firefox e WebKit. A inspeção de contraste anterior registrou 13 de 13 pares dentro do limite medido. [Axe e teclado](../../tests/e2e/privacy-accessibility.spec.ts) · [Resumo](execucoes/sprint-3-2026-11-29/resumo.json) |
| RF-A06 · navegação móvel por papel | Sessões controladas de atleta, treinador e administrador em testes de componentes. | Cada papel vê apenas seu menu e as operações previstas. | Casos aprovados nos testes móveis. [Telas nativas](../../mobile/tests/screens.test.tsx) · [Ensaio integrado da candidata](https://github.com/luccalck/linkatletas/actions/runs/46293335857) |
| RF-A07 · infraestrutura | Instância local com tráfego sintético e ensaio separado de restauração. | Respostas HTTP sem erro na carga e dados recuperáveis no destino isolado. | 200 de 200 requisições HTTP 200 e ensaios de recuperação aprovados. [Script de carga](../../scripts/verificacao/load-matching.ts) · [Medição](execucoes/sprint-3-2026-11-29/resumo.json) · [Restauração](https://github.com/luccalck/linkatletas/actions/runs/46280261025) |

### Evidências do MVP e dos APKs

- A jornada local com Chromium e serviços Docker registrou **10 etapas** e zero erros de página. O percurso combinou ações de interface e chamadas à API para conferir cadastro com Termos, CREF manual, vínculo, treino, execução, mídia privada, feedback e persistência após recarregar. O seed restaurou o cenário de demonstração fictício. [Evidências consolidadas](execucoes/sprint-3-2026-11-29/mvp.json)
- Produção respondeu 200 em sete endereços públicos. A CSP foi observada em `/`, `/privacidade` e `/termos`. Todos os endereços conferidos devolveram `X-Frame-Options: DENY`. Os logs da Vercel registraram **12 chamadas do cron-job.org com HTTP 200**, em intervalos de cerca de 15 minutos. O disparo manual autenticado fica identificado à parte. [Health publicado](https://link-atletas.vercel.app/api/health) · [Extrato da auditoria](execucoes/sprint-3-2026-11-29/mvp.json)
- Para demonstrar os três perfis no Android, a referência é o **`LinkAtletas-local.apk`** com serviços locais. Seu SHA-256 é `1a84b6ce8d725a559cd22fe390bb8f308d210f90f56f2542a5158f5d3bb25e7c`. O **`LinkAtletas.apk`** aponta para a nuvem e foi validado até a tela de login, com SHA-256 `3fcc44b18801aa36c3a73b673d22fb1f723d1e4f506ec8c10bcc2d70c94f29a5`. Os hashes foram reconferidos nos arquivos baixados. Ambos contêm bibliotecas `arm64-v8a` e `x86_64`. O ensaio de instalação usou emulador `x86_64`. [Artefatos e acesso](execucoes/sprint-3-2026-11-29/README.md)

### Limites e envio

- Google OAuth real, cobrança externa, leitores de tela em aparelhos físicos e homologação integral de iOS permanecem fora do ensaio. O contraste e a simulação anterior de texto a 200% são evidências históricas. A conferência de 320 px da candidata cobre as telas iniciais dos três perfis.
- Os links do código, do relatório e dos resultados entram no pacote final. Caso a entrega inclua o APK, use o binário cujo hash consta aqui e anexe-o pelo canal da turma se o avaliador não puder baixar o artefato do GitHub Actions.
- Reexecutar os casos afetados se o código executável do MVP mudar após esta auditoria. O ajuste do teste de avaliações não altera o produto nem os binários identificados.

## Histórico de 28/10/2026

Referência de unidade/API e navegador: execução de 28/10/2026. Este documento foi organizado a partir dos resultados preservados; não representa uma nova execução.

### Escopo e resultados

| Conjunto | Resultado e significado | Fonte |
|---|---|---|
| Unidade e integração/API | 215 casos aprovados; 0 reprovados; 0 pendentes. Casos individuais estão abaixo. | [Vitest](execucoes/server-2026-10-28/vitest-results.json) |
| Navegador | 5 cenários repetidos em Chromium, Firefox e WebKit, totalizando 15 execuções aprovadas. | [Playwright](execucoes/server-2026-10-28/playwright-results.json) |
| Backup e restauração | Ensaio separado; consultar o resultado e seu ambiente. | [Backup](execucoes/server-2026-10-28/backup-restore.json) |
| HTTPS em contêineres | Ensaio separado do deployment da Vercel. | [TLS](execucoes/server-2026-10-28/production-tls.json) |
| Produção | Conferências remotas específicas, sem equivalência com a suíte completa. | [Produção](execucoes/server-2026-10-28/producao.json) |

Commit de referência: `34a153d8cd5bb08b99da21910a2a8c65cdd3078f`. [Execução da CI](https://github.com/DaviSouza78/LinkAtletas/actions/runs/40632347453). Ambiente: GitHub Actions com PostgreSQL, SMTP capturado e S3 isolados.

### Como interpretar

- API significa a API própria Node/Fastify do LinkAtletas; não há integração automática com uma API de CREF. A conferência de CREF é manual pelo administrador.
- Uma aprovação significa que a asserção passou naquela execução; não é percentual de cobertura ou garantia de ausência de bugs.
- Unidade/API, navegador e aplicativo são conjuntos distintos. Reexecuções não devem ser somadas como novos casos.
- O adaptador financeiro é verificado com provedor HTTP controlado; isso não comprova cobranças ou split reais.
- Arquivos locais ainda não publicados e testes apenas escritos não integram automaticamente estas contagens.

### Casos de unidade e integração

Os nomes abaixo foram extraídos do JSON Vitest. O código contém preparação, ação e asserções de cada caso.

#### integration/api.test.ts

[Código](../../tests/integration/api.test.ts) · 20 casos registrados.

| Caso | Resultado |
|---|---|
| API integrada com PostgreSQL exclusivo de testes não cria administrador pelo cadastro público nem aceita senha fraca | passed |
| API integrada com PostgreSQL exclusivo de testes impede e-mail duplicado sem distinguir maiúsculas e senha incorreta | passed |
| API integrada com PostgreSQL exclusivo de testes exige sessão e rejeita cookie inválido | passed |
| API integrada com PostgreSQL exclusivo de testes não autentica sessão que ultrapassou a validade persistida | passed |
| API integrada com PostgreSQL exclusivo de testes autentica com senha correta e armazena somente hash com sal | passed |
| API integrada com PostgreSQL exclusivo de testes protege mutações contra origem ausente e externa | passed |
| API integrada com PostgreSQL exclusivo de testes valida perfil e não permite a atleta aprovar CREF | passed |
| API integrada com PostgreSQL exclusivo de testes oculta treinador ainda não aprovado e impede sua contratação | passed |
| API integrada com PostgreSQL exclusivo de testes submete comprovação e registra aprovação administrativa com auditoria | passed |
| API integrada com PostgreSQL exclusivo de testes mantém profissional reprovado fora dos resultados | passed |
| API integrada com PostgreSQL exclusivo de testes retorna recomendação calculada e respeita filtros | passed |
| API integrada com PostgreSQL exclusivo de testes revalida elegibilidade ao contratar diretamente sem passar pela descoberta | passed |
| API integrada com PostgreSQL exclusivo de testes cria solicitação pendente, bloqueia duplicata e aceite por terceiros | passed |
| API integrada com PostgreSQL exclusivo de testes aceita uma única vez mesmo com requisições simultâneas | passed |
| API integrada com PostgreSQL exclusivo de testes valida a prescrição e protege o rascunho | passed |
| API integrada com PostgreSQL exclusivo de testes publica e mostra a ficha somente ao atleta do vínculo | passed |
| API integrada com PostgreSQL exclusivo de testes rejeita métricas desconhecidas, fora dos limites e blocos inexistentes | passed |
| API integrada com PostgreSQL exclusivo de testes grava e atualiza uma única execução visível ao treinador | passed |
| API integrada com PostgreSQL exclusivo de testes preserva sessão, vínculo, ficha e execução ao recriar a aplicação | passed |
| API integrada com PostgreSQL exclusivo de testes encerra sessão e invalida o cookie anterior | passed |

#### integration/billing.test.ts

[Código](../../tests/integration/billing.test.ts) · 18 casos registrados.

| Caso | Resultado |
|---|---|
| Billing: controlled HTTP provider contract (not Asaas sandbox) refuses checkout for unavailable coach: suspended | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) refuses checkout for unavailable coach: expired | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) refuses checkout for unavailable coach: disabled | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) keeps academic access explicit and denies a foreign actor | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) validates ownership, whole cents, receiver wallet and audited admin settings | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) creates exactly one hosted recurring checkout under simultaneous requests and keeps unpaid access blocked | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) does not let admin or another coach cancel a private subscription | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) authenticates webhook before persistence; minimizes card data and consumes duplicate event only once | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) ignores old and regressive unpaid events without reducing the paid period | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) does not mix events from a production endpoint with sandbox subscriptions | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) preserves paid access during confirmed cancellation, idempotence and immutable history | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) withdraws a pending cycle idempotently, refusing outsiders and new writes | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) records uncertain checkout responses without blindly issuing another provider operation | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) preserves a definitely refused attempt and permits a new contract cycle after configuration is corrected | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) enforces grace expiry, professional suspension and denies further prescriptions | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) keeps failed cancellation pending, reconciles by safe GET and does not issue a second DELETE | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) retains unmatched authenticated events for reconciliation instead of crediting an unrelated account | passed |
| Billing: controlled HTTP provider contract (not Asaas sandbox) treats provider timeout as an uncertain result with no retry in the adapter | passed |

#### integration/interactions.test.ts

[Código](../../tests/integration/interactions.test.ts) · 13 casos registrados.

| Caso | Resultado |
|---|---|
| Comunicação, avaliações e agenda persistidas nega conversa a terceiro e visitantes, valida mensagem vazia e anexo alheio | passed |
| Comunicação, avaliações e agenda persistidas persiste mensagens cifradas, mantém ordem e pagina sem perda/duplicação | passed |
| Comunicação, avaliações e agenda persistidas confirma leitura até o cursor e conserva mensagens posteriores não lidas | passed |
| Comunicação, avaliações e agenda persistidas publica para duas sessões autenticadas após gravação e fecha sessão revogada | passed |
| Comunicação, avaliações e agenda persistidas recusa upgrade WebSocket anônimo e com origem indevida | passed |
| Comunicação, avaliações e agenda persistidas notificações pertencem ao destinatário e não são marcadas por terceiros | passed |
| Comunicação, avaliações e agenda persistidas avalia apenas depois de sete dias e impede duplicação por vínculo | passed |
| Comunicação, avaliações e agenda persistidas permite edição só ao autor e resposta só ao treinador avaliado | passed |
| Comunicação, avaliações e agenda persistidas denúncia e moderação auditada removem todo conteúdo da publicação/média | passed |
| Comunicação, avaliações e agenda persistidas agenda persistida cifra descrição e isola dados por vínculo | passed |
| Comunicação, avaliações e agenda persistidas bloqueia conflitos do treinador entre diferentes vínculos e horários passados | passed |
| Comunicação, avaliações e agenda persistidas reagenda, registra histórico e cancela sem criar evento externo fictício | passed |
| Comunicação, avaliações e agenda persistidas histórico sobrevive recriação da API e contrato encerrado recusa novas interações | passed |

#### integration/permissions.test.ts

[Código](../../tests/integration/permissions.test.ts) · 92 casos registrados.

| Caso | Resultado |
|---|---|
| Matriz de papeis e isolamento entre contas 'GET' '/profiles/me' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/profiles/me' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/verifications' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/verifications' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/admin/verifications' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PATCH' '/admin/verifications/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PATCH' '/admin/coaches/{id}/verification' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/coaches' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/contracts' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/contracts' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PATCH' '/contracts/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/contracts/{id}/cancel' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/workouts' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/workouts' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/workouts/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/workouts/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/workouts/{id}/execution' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/metrics' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/dashboard' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/privacy/consents' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/privacy/consents' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/privacy/health' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/privacy/health' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/privacy/export' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/privacy/delete' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/admin/privacy/requests' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/media/uploads' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/media/uploads/{id}/parts/{part}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'DELETE' '/media/uploads/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/media/uploads/{id}/complete' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/media' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/media' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/media/{id}/content' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'DELETE' '/media/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/media/{id}/feedback' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/contracts/{id}/messages' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/contracts/{id}/messages' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/contracts/{id}/messages/read' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/notifications' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/notifications' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/reviews' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/reviews' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/reviews/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/reviews/{id}/reply' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/reviews/{id}/report' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/admin/reviews' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PATCH' '/admin/reviews/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/consultations' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/consultations' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PATCH' '/consultations/{id}' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/consultations/{id}/history' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/consultations/{id}/google-event' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/admin/billing/jobs' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/admin/billing/reconcile' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/billing/config' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/billing/wallet' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/billing/wallet' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/billing/plan' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PUT' '/billing/plan' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/billing/plans' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'PATCH' '/admin/billing/settings' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/billing/checkout' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'GET' '/billing/summary' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas 'POST' '/billing/subscriptions/{id}/cancel' exige autenticacao e respeita os papeis | passed |
| Matriz de papeis e isolamento entre contas inventaria todas as operacoes REST documentadas sem deixar rotas novas fora da matriz | passed |
| Matriz de papeis e isolamento entre contas todos os papeis autenticados consultam apenas suas listas e dados proprios | passed |
| Matriz de papeis e isolamento entre contas titulares dos dois papeis atualizam o proprio perfil sem promover privilegios | passed |
| Matriz de papeis e isolamento entre contas admin nao recebe acesso implicito a treinos, mensagens ou agenda privados | passed |
| Matriz de papeis e isolamento entre contas somente o treinador do pedido aceita ou recusa o vinculo | passed |
| Matriz de papeis e isolamento entre contas rascunho fica exclusivo do treinador e execucao exclusiva do atleta correto | passed |
| Matriz de papeis e isolamento entre contas atleta e treinador enviam mensagens mas terceiros nao marcam notificacoes alheias | passed |
| Matriz de papeis e isolamento entre contas saude e consentimentos sao proprios inclusive para treinador e administrador | passed |
| Matriz de papeis e isolamento entre contas somente autor edita avaliacao, treinador correto responde e admin modera | passed |
| Matriz de papeis e isolamento entre contas ambos participantes gerenciam consultoria sem duplicar evento externo | passed |
| Matriz de papeis e isolamento entre contas planos e carteiras pertencem ao treinador e configuracao financeira ao admin | passed |
| Matriz de papeis e isolamento entre contas arquivos de performance e orientacao respeitam papeis, vinculo e titularidade | passed |
| Matriz de papeis e isolamento entre contas comprovacao profissional e privada entre treinador titular e administrador | passed |
| Matriz de papeis e isolamento entre contas nao publica planos nem aceita solicitacao para treinador expired | passed |
| Matriz de papeis e isolamento entre contas nao publica planos nem aceita solicitacao para treinador disabled | passed |
| Matriz de papeis e isolamento entre contas upload multipart atende atleta e treinador e apenas o dono aborta envio parcial | passed |
| Matriz de papeis e isolamento entre contas recusa solicitacao direta para treinador expired | passed |
| Matriz de papeis e isolamento entre contas recusa solicitacao direta para treinador disabled | passed |
| Matriz de papeis e isolamento entre contas treinador com aprovacao vencida nao aceita um pedido antigo | passed |
| Matriz de papeis e isolamento entre contas vinculo encerrado bloqueia escritas novas para atleta e treinador | passed |
| Matriz de papeis e isolamento entre contas sessao de athlete expira, logout revoga e encerramento bloqueia toda a API privada | passed |
| Matriz de papeis e isolamento entre contas sessao de coach expira, logout revoga e encerramento bloqueia toda a API privada | passed |
| Matriz de papeis e isolamento entre contas sessao de admin expira, logout revoga e encerramento bloqueia toda a API privada | passed |
| Matriz de papeis e isolamento entre contas jornada completa de atleta e treinador na modalidade Corrida | passed |
| Matriz de papeis e isolamento entre contas jornada completa de atleta e treinador na modalidade Musculação | passed |
| Matriz de papeis e isolamento entre contas jornada completa de atleta e treinador na modalidade Natação | passed |
| Matriz de papeis e isolamento entre contas jornada completa de atleta e treinador na modalidade Ciclismo | passed |
| Matriz de papeis e isolamento entre contas jornada completa de atleta e treinador na modalidade Triatlo | passed |

#### integration/platform.test.ts

[Código](../../tests/integration/platform.test.ts) · 13 casos registrados.

| Caso | Resultado |
|---|---|
| Plataforma, SMTP e S3 reais locais Bearer permite mutação nativa, cookie continua exigindo Origin | passed |
| Plataforma, SMTP e S3 reais locais saúde exige consentimento, cifra e exporta exclusivamente os dados próprios | passed |
| Plataforma, SMTP e S3 reais locais upload exige consentimento e recusa assinatura falsa/extensão indevida | passed |
| Plataforma, SMTP e S3 reais locais S3 contém bytes cifrados, bucket é privado e download autorizado recupera original | passed |
| Plataforma, SMTP e S3 reais locais envio em partes preserva arquivo grande, impede terceiro e finaliza sem duplicar | passed |
| Plataforma, SMTP e S3 reais locais video no limite de 50 MiB atravessa partes e retorna em stream | passed |
| Plataforma, SMTP e S3 reais locais partes invalidas, sessao expirada e assinatura falsa sao recusadas | passed |
| Plataforma, SMTP e S3 reais locais feedback é privado e revogação elimina mídia do S3 e impede download | passed |
| Plataforma, SMTP e S3 reais locais execução mantém notas e métricas cifradas em SQL | passed |
| Plataforma, SMTP e S3 reais locais expiração e suspensão profissional removem descoberta e registram auditoria | passed |
| Plataforma, SMTP e S3 reais locais recuperação envia via SMTP, token só tem hash SQL, uso único e invalida sessões | passed |
| Plataforma, SMTP e S3 reais locais token expirado falha e logout Bearer invalida a sessão | passed |
| Plataforma, SMTP e S3 reais locais exclusão reautentica, anonimiza e invalida a conta | passed |

#### integration/privacy-races.test.ts

[Código](../../tests/integration/privacy-races.test.ts) · 3 casos registrados.

| Caso | Resultado |
|---|---|
| Operações simultâneas não recriam dados eliminados edição de perfil já autenticada aguarda e recusa conta encerrada | passed |
| Operações simultâneas não recriam dados eliminados login com senha antiga não cria sessão após a troca concorrente | passed |
| Operações simultâneas não recriam dados eliminados feedback aguardando arquivo eliminado não é recriado | passed |

#### integration/vercel-runtime.test.ts

[Código](../../tests/integration/vercel-runtime.test.ts) · 4 casos registrados.

| Caso | Resultado |
|---|---|
| entrada de producao da vercel exporta um handler sem abrir outra porta durante a importacao | passed |
| entrada de producao da vercel serve a interface e uma rota interna do navegador | passed |
| entrada de producao da vercel preserva a API no mesmo servidor sem devolver o HTML | passed |
| entrada de producao da vercel protege o agendador no servidor de producao | passed |

#### unit/backup-key.test.ts

[Código](../../tests/unit/backup-key.test.ts) · 2 casos registrados.

| Caso | Resultado |
|---|---|
| chave original do backup local usa a chave existente quando a variavel do exemplo esta vazia | passed |
| chave original do backup local recusa uma chave configurada invalida sem substituir o arquivo existente | passed |

#### unit/crypto.test.ts

[Código](../../tests/unit/crypto.test.ts) · 2 casos registrados.

| Caso | Resultado |
|---|---|
| AES-256-GCM privado preserva Unicode, varia o IV e não armazena conteúdo em claro | passed |
| AES-256-GCM privado rejeita bytes adulterados | passed |

#### unit/mail-cleanup.test.ts

[Código](../../tests/unit/mail-cleanup.test.ts) · 2 casos registrados.

| Caso | Resultado |
|---|---|
| liberacao do transporte SMTP fecha transporte quando nao existem mensagens pendentes | passed |
| liberacao do transporte SMTP fecha transporte e preserva a falha quando o banco esta indisponivel | passed |

#### unit/matching.test.ts

[Código](../../tests/unit/matching.test.ts) · 13 casos registrados.

| Caso | Resultado |
|---|---|
| recomendação explicável de profissionais soma os pesos documentados até 100 e informa os critérios | passed |
| recomendação explicável de profissionais exclui treinador pending | passed |
| recomendação explicável de profissionais exclui treinador rejected | passed |
| recomendação explicável de profissionais exclui treinador unsubmitted | passed |
| recomendação explicável de profissionais exige modalidade esportiva em comum | passed |
| recomendação explicável de profissionais exige mesma cidade para atendimento presencial | passed |
| recomendação explicável de profissionais permite cidades distintas para atendimento online | passed |
| recomendação explicável de profissionais não recomenda treinador exclusivamente presencial de outra cidade para atleta híbrido | passed |
| recomendação explicável de profissionais retira apenas o peso do critério incompatível: {"goals":[]} | passed |
| recomendação explicável de profissionais retira apenas o peso do critério incompatível: {"levels":[]} | passed |
| recomendação explicável de profissionais retira apenas o peso do critério incompatível: {"price":201} | passed |
| recomendação explicável de profissionais retira apenas o peso do critério incompatível: {"availability":[]} | passed |
| recomendação explicável de profissionais não atribui pontos a critérios ausentes no perfil do atleta | passed |

#### unit/runtime-jobs.test.ts

[Código](../../tests/unit/runtime-jobs.test.ts) · 2 casos registrados.

| Caso | Resultado |
|---|---|
| agendamento do runtime intervalo local utiliza o executor com trava e fecha seu pool | passed |
| agendamento do runtime modo Vercel registra o cron sem iniciar intervalo local | passed |

#### unit/scheduled.test.ts

[Código](../../tests/unit/scheduled.test.ts) · 10 casos registrados.

| Caso | Resultado |
|---|---|
| tarefas agendadas recusa acesso sem autorizacao: undefined | passed |
| tarefas agendadas recusa acesso sem autorizacao: curta | passed |
| tarefas agendadas recusa acesso sem autorizacao: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa | passed |
| tarefas agendadas recusa token incorreto: Bearer errada | passed |
| tarefas agendadas recusa token incorreto: Bearer bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb | passed |
| tarefas agendadas executa somente com o segredo correto | passed |
| tarefas agendadas evita outra execucao enquanto a trava esta ocupada | passed |
| tarefas agendadas mantem a trava dentro de uma transacao ate concluir o trabalho | passed |
| tarefas agendadas libera a trava mesmo quando o trabalho falha | passed |
| tarefas agendadas descarta a conexao quando nao consegue encerrar a transacao | passed |

#### unit/static-security.test.ts

[Código](../../tests/unit/static-security.test.ts) · 5 casos registrados.

| Caso | Resultado |
|---|---|
| arquivos estaticos e autorizacao mantem o acesso ao arquivo publico | passed |
| arquivos estaticos e autorizacao nao expoe arquivo fora da raiz publica: /files/../private.txt | passed |
| arquivos estaticos e autorizacao nao expoe arquivo fora da raiz publica: /files/%2e%2e/private.txt | passed |
| arquivos estaticos e autorizacao nao expoe arquivo fora da raiz publica: /files/..%2fprivate.txt | passed |
| arquivos estaticos e autorizacao nao expoe arquivo fora da raiz publica: /files/..%5cprivate.txt | passed |

#### unit/transaction.test.ts

[Código](../../tests/unit/transaction.test.ts) · 4 casos registrados.

| Caso | Resultado |
|---|---|
| transacao PostgreSQL confirma operacao e devolve conexao utilizavel | passed |
| transacao PostgreSQL desfaz operacao sem substituir o erro original | passed |
| transacao PostgreSQL descarta conexao quando rollback falha e preserva a causa original | passed |
| transacao PostgreSQL descarta conexao quando commit e rollback falham | passed |

#### unit/workout-reference.test.ts

[Código](../../tests/unit/workout-reference.test.ts) · 12 casos registrados.

| Caso | Resultado |
|---|---|
| referencia externa do treino aceita HTTPS como dado sem alterar o texto | passed |
| referencia externa do treino permite omitir a referencia | passed |
| referencia externa do treino rejeita referencia insegura: "javascript:alert(1)" | passed |
| referencia externa do treino rejeita referencia insegura: "data:text/html,<script>alert(1)</script>" | passed |
| referencia externa do treino rejeita referencia insegura: "http://example.com/video" | passed |
| referencia externa do treino rejeita referencia insegura: "https://user:password@example.com/video" | passed |
| referencia externa do treino rejeita referencia insegura: "https://example.com/\nvideo" | passed |
| referencia externa do treino rejeita referencia insegura: "https://example.com/<script>" | passed |
| referencia externa do treino rejeita referencia insegura: "https://example.com/\"onclick=" | passed |
| referencia externa do treino rejeita referencia insegura: "https://example.com/\\video" | passed |
| referencia externa do treino rejeita referencia insegura: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" | passed |
| referencia externa do treino rejeita referencia insegura: {"href":"https://example.com/video"} | passed |

### Cenários de navegador

| Cenário | Navegador | Resultado |
|---|---|---|
| chat ao vivo → agenda → avaliação → consentimento e mídia → financeiro | chromium | passed |
| recuperação pela interface usa SMTP local e permite senha nova | chromium | passed |
| telas ampliadas têm acesso por teclado, responsividade e auditoria axe | chromium | passed |
| chat ao vivo → agenda → avaliação → consentimento e mídia → financeiro | firefox | passed |
| recuperação pela interface usa SMTP local e permite senha nova | firefox | passed |
| telas ampliadas têm acesso por teclado, responsividade e auditoria axe | firefox | passed |
| chat ao vivo → agenda → avaliação → consentimento e mídia → financeiro | webkit | passed |
| recuperação pela interface usa SMTP local e permite senha nova | webkit | passed |
| telas ampliadas têm acesso por teclado, responsividade e auditoria axe | webkit | passed |
| login informa erro real e mantém formulário utilizável em celular | chromium | passed |
| cadastro → aprovação → contratação → publicação → execução persistida | chromium | passed |
| login informa erro real e mantém formulário utilizável em celular | firefox | passed |
| cadastro → aprovação → contratação → publicação → execução persistida | firefox | passed |
| login informa erro real e mantém formulário utilizável em celular | webkit | passed |
| cadastro → aprovação → contratação → publicação → execução persistida | webkit | passed |

### Aplicativo e casos citados na ERS

Os resultados posteriores do aplicativo estão na [documentação móvel](../../mobile/docs/equivalencia-web-mobile.md) e nas [evidências Android](../../mobile/docs/evidencias/android/README.md). Não confundir compilação, inicialização em emulador, jornada integrada e autorização real de uma conta Google.

Os arquivos [vitest-results.json](vitest-results.json) e [android-integrated-result.json](android-integrated-result.json) na entrada desta pasta correspondem às execuções anteriores citadas na ERS fornecida. Foram preservados para rastrear aquelas afirmações; não compõem os 215 casos acima.

[Índice das evidências](README.md) · [Código dos testes](../../tests/README.md)
