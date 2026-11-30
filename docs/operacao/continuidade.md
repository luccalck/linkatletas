# Limitações conhecidas, continuidade operacional e propostas de evolução

**Fechamento da Sprint 3:** 29/11/2026 · **Candidata executável validada:** [`d2c6b8f`](https://github.com/luccalck/linkatletas/tree/d2c6b8ff47dbf564692e1763747132b5633bce3d) · **Demanda:** SAGA SENAI nº 12871 (Ivi-it) · **Curso:** ADS — SENAI Félix Guisard.

Este documento registra com transparência todas as limitações técnicas, operacionais, jurídicas e de validação da entrega atual do LinkAtletas, detalhando para cada item o **impacto**, a **alternativa ou mitigação efetivamente implementada** e a **condição necessária para resolução**, além das rotinas de manutenção de privacidade e das propostas concretas de evolução pós-entrega.

Documentos correlatos: [Backlog final](../requisitos/backlog.md) · [Relatório de testes](../evidencias/relatorio-testes.md) · [Serviços externos](servicos-externos.md) · [Operação do Neon](neon.md) · [Implantação na Vercel](vercel.md) · [Equivalência móvel](../../mobile/docs/equivalencia-web-mobile.md).

---

## 1. Registro consolidado das limitações da entrega atual

Nenhuma integração externa, decisão institucional ou homologação em hardware físico deve ser apresentada como concluída sem evidência própria verificada. Na versão candidata `d2c6b8f`, aplicam-se os limites abaixo:

### 1.1 Validação profissional e serviços externos

| Limitação | Impacto na entrega atual | Alternativa / mitigação implementada | Condição para resolução definitiva |
|---|---|---|---|
| **Conferência de CREF exclusivamente manual e documental** | Não há consulta automática em tempo real ao cadastro oficial dos conselhos; a liberação do treinador depende de revisão humana pelo administrador e contas fictícias de demonstração não representam habilitação real. | Fluxo próprio auditado (`POST /api/verifications`, `PATCH /api/admin/verifications/:id` e `PATCH /api/admin/coaches/:id/verification`) com envio de comprovante privado cifrado (`image/*` ou `PDF`), justificativa obrigatória, validade com expiração automática por job e trilhas em `verification_audit` e `administrative_audit`, ocultando perfis não aprovados. | Celebração de convênio institucional e disponibilização de API oficial autorizada pelo Sistema CONFEF/CREFs, preservando revisão humana para exceções (`FUT-08`). |
| **Modo financeiro acadêmico padrão (`BILLING_MODE=academic`)** | Não há cobrança real, captura de meios de pagamento, liquidação bancária de *split* nem execução financeira de estornos na demonstração (`POST /api/billing/checkout` responde `503 BILLING_DISABLED`). | Aviso explícito de gratuidade acadêmica nas telas públicas/autenticadas e nos Termos de Serviço; persistência real de planos, carteiras, comissão e carência; adaptador Asaas de checkout hospedado, webhook autenticado em tempo constante (sem guardar cartão/CPF) e conciliação somente leitura validados em `18/18` testes integrados com provedor HTTP controlado. | Constituição jurídica formal (CNPJ), contratação e homologação em sandbox e produção reais do Asaas com carteiras válidas e implantação do fluxo operacional de estorno/arrependimento do art. 49 do CDC (`FUT-01`). |
| **Entregabilidade final de e-mails no Brevo (`SMTP`)** | O aceite do servidor SMTP e o processamento da fila `mail_outbox` estão verificados, mas a chegada efetiva na caixa principal de provedores externos (Gmail, Outlook etc.) pode sofrer atraso ou filtragem anti-spam sem domínio próprio autenticado. | No desenvolvimento e nos testes automatizados, o Mailpit captura `100%` das mensagens localmente; em nuvem, o envio usa `waitUntil` após o commit, fila cifrada com retentativas a cada `15 min` via `cron-job.org` e monitoramento em `/api/internal/queues` (`503` em degradação). Preview mantém SMTP externo bloqueado por segurança. | Configuração de domínio institucional próprio com registros `SPF`, `DKIM` e `DMARC` verificados no Brevo e ensaio documentado de recebimento em caixas externas reais (`FUT-01`). |
| **Google OAuth / Calendar / Meet sem homologação pública aberta** | A criação real de eventos externos e links do Google Meet depende de projeto OAuth verificado pelo Google e de consentimento real do titular; não está homologada para público aberto nem em aparelhos físicos. | A agenda de consultorias funciona integralmente no PostgreSQL (`consultations` e `consultation_history`) com trava transacional anti-conflito (`pg_advisory_xact_lock`) e campo para link HTTPS manual; o script do Google fica bloqueado até escolha explícita de cookies opcionais e o escopo minimizado (`calendar.events.owned`, sem PII da contraparte) é coberto por testes automatizados controlados. | Verificação oficial da tela de consentimento OAuth no Google Cloud Console (clientes Web, Android com SHA-1 de produção e iOS) e ensaio ponta a ponta em contas reais (`FUT-02`, `FUT-03`). |

### 1.2 Arquitetura, tempo real, arquivos grandes e infraestrutura

| Limitação | Impacto na entrega atual | Alternativa / mitigação implementada | Condição para resolução definitiva |
|---|---|---|---|
| **WebSocket `/api/events` em ambiente serverless** | No servidor Node local/container, `/api/events` mantém sockets persistentes em memória (`WeakMap`); na Vercel serverless (`maxDuration: 300 s`), as instâncias são efêmeras, não sustentam upgrade WebSocket contínuo como processo único e não compartilham memória entre instâncias paralelas. | Todas as escritas ocorrem via rotas REST transacionais antes de qualquer notificação, e os clientes aplicam reconexão combinada com **atualização REST periódica automática** das listas persistidas (**a cada `10 s` na Web** em `usePersistedRefresh.ts` e **a cada `15 s` em primeiro plano no Mobile** em `useRemote.ts`, pausada durante edição de perfil). | Integração de barramento *pub/sub* distribuído ou serviço gerenciado de WebSockets conectado à API (`FUT-05`). |
| **Limites de função serverless em arquivos grandes e concorrência por instância** | Funções serverless impõem limite de payload por requisição HTTP (~`4,5 MiB`) e memória restrita; além disso, o semáforo de `2` operações pesadas simultâneas (`429 MEDIA_BUSY`) atua por instância isolada e a validação de cabeçalho binário não equivale a antivírus. | Envio de arquivos maiores que `3 MiB` (até `50 MiB` para vídeo e `10 MiB` para imagem/PDF) particionado em sessões autenticadas com partes cifradas de no máximo `3 MiB` (`POST /api/media/uploads`), cifra autenticada em blocos (`AES-256-GCM`) permitindo streaming parcial `Range` (`206`/`416`) e expurgo automático de envios incompletos após `1` hora. | Upload multiparte pré-assinado direto ao armazenamento S3 com criptografia autenticada no cliente, controle global distribuído de taxa e fila assíncrona com inspeção antivírus (`FUT-05`). |
| **Janela de 7 dias de backups cifrados, plano Free do Neon e reaplicação de exclusões** | Na auditoria de Produção de 29/11/2026, o Neon estava configurado com histórico de `6 h`, compute de `0,25 CU` e *scale-to-zero* de `5 min`. A rotina de cópias impõe a retenção de `7 dias` no Tigris, com metas acadêmicas de `RPO 24 h` e `RTO 60 min`. A consulta de lifecycle com a credencial do ensaio retornou HTTP 403. A política autônoma do provedor segue sem verificação por essa credencial. [Limpeza após validação da cópia](../../scripts/banco/neon-backup-validation.ts) · [Runbook Neon](neon.md) Caso um snapshot seja restaurado após pedidos recentes de encerramento ou revogação de consentimento, dados já apagados voltariam no banco restaurado. | Backup diário cifrado (`neon-backup.yml`) em bucket isolado com ensaio completo de restauração em PostgreSQL 18 + S3 efêmeros, monitor horário independente (`neon-backup-monitor.yml`, alerta acima de `26 h`), proibição de sobrescrita automática de produção e procedimento obrigatório via `scripts/banco/privacy-replay.ts` para reaplicar exclusões posteriores ao snapshot antes da reabertura ([runbook Neon](neon.md#reaplicação-de-exclusões-após-restauração)). | Migração para plano com *Point-in-Time Recovery* (PITR) ampliado, registro externo imutável em tempo real dos eventos de exclusão e contrato formal de SLA/alertas multicanal (`FUT-05`). |

### 1.3 Governança institucional e jurídica para eventual operação comercial

| Limitação | Impacto na entrega atual | Alternativa / mitigação implementada | Condição para resolução definitiva |
|---|---|---|---|
| **Ausência de pessoa jurídica empresarial, canal externo ao titular e designação formal de controlador/DPO** | Por tratar-se de projeto acadêmico sem fins lucrativos na etapa atual, não há CNPJ empresarial, endereço comercial próprio nem canal externo oficial (como e-mail institucional dedicado de privacidade) para atendimento fora da sessão autenticada. | Transparência explícita em `ACADEMIC_IDENTIFICATION` ([shared/legal.ts](../../shared/legal.ts)) nas páginas públicas `/privacidade` e `/termos` e no app; minimização estrita de dados (sem coleta de CPF, RG, endereço residencial ou cartão); zero pixels/analytics de rastreamento; e painel autenticado completo para exportar dados JSON, gerir/revogar consentimentos e encerrar/anonimizar a conta. | A coordenação da equipe deve encaminhar à instituição a definição do responsável pelo tratamento, dos prazos e do canal externo. Até a designação, solicitações sem sessão dependem desse encaminhamento e o produto informa que ainda não há canal oficial externo. A coordenação acompanha a decisão sem atribuição formal de controlador ou encarregado (`FUT-01`). |

### 1.4 Dispositivos reais, tecnologias assistivas e publicação móvel

| Limitação | Impacto na entrega atual | Alternativa / mitigação implementada | Condição para resolução definitiva |
|---|---|---|---|
| **Alcance de testes automatizados e emulador versus aparelhos físicos, leitores de tela e lojas** | `axe` WCAG 2.2 AA, viewports simulados (`320 px` a desktop), testes de componentes React Native (`125/125`) e ensaios em emulador Android API 35 (`x86_64`) não substituem validação humana com tecnologias assistivas reais, ergonomia tátil em múltiplos fabricantes, execução nativa em iPhone físico nem revisão das lojas oficiais. | Auditoria automatizada aprovada nos 3 motores (`Chromium`, `Firefox` e `WebKit` — `102/102` execuções), `13/13` pares de contraste medidos, navegação completa por teclado e `ConfirmDialog` acessível, textos alternativos e legendas `WebVTT`, além dos dois APKs da candidata `d2c6b8f` verificados em emulador (`LinkAtletas-local.apk` com `17/17` etapas nos 3 perfis e `LinkAtletas.apk` na inicialização HTTPS). | Rodadas presenciais de avaliação com usuários reais utilizando `TalkBack` (Android) e `VoiceOver` (iOS) em aparelhos físicos, assinatura com certificados de produção e homologação nas lojas Google Play Store e Apple App Store (`FUT-02`). |

---

## 2. Propostas concretas de evolução pós-entrega

Em alinhamento direto com a Seção 3 do [backlog final](../requisitos/backlog.md) (`FUT-01` a `FUT-08`), as propostas de evolução da plataforma estão estruturadas em seis frentes técnicas e operacionais:

1. **Homologação comercial, financeira e jurídica (`FUT-01`):**
   - Formalizar controlador, canal externo de atendimento ao titular (inclusive para contas já encerradas) e política definitiva de prazos de guarda legal/fiscal.
   - Autenticar domínio próprio de e-mail transacional (`SPF`, `DKIM`, `DMARC`) no Brevo com monitoramento de *bounces*.
   - Homologar conta empresarial no Asaas (sandbox e produção) com carteiras reais de treinadores, conciliação ativa de *split* e fluxo automatizado de direito de arrependimento em até `7` dias corridos (art. 49 do CDC e Decreto nº 7.962/2013).
2. **Evolução de Ciência de Dados e recomendação assistida por IA (`FUT-04`):**
   - Estruturar pipeline de coleta estatística anonimizada e consentida sobre conversão de solicitações, retenção de vínculos e aderência às fichas executadas (`RN-10`).
   - Calibrar pesos ou treinar modelo supervisionado auditável sobre dataset representativo validado, preservando obrigatoriamente a explicação clara dos motivos da recomendação ao atleta, testes contra viés discriminatório e comparação de precisão/latência frente à regra determinística atual (`p95 = 166,92 ms`).
   - Construir painéis de indicadores longitudinais de carga, volume e evolução esportiva por modalidade (conforme previsto como evolução na seção `1.2.1` da ERS).
3. **Escalabilidade distribuída, mídia direta e observabilidade (`FUT-05`):**
   - Acoplar barramento *pub/sub* distribuído (como Redis/Upstash ou serviço equivalente) ao canal `/api/events` para difusão em tempo real entre múltiplas instâncias serverless.
   - Migrar envios de vídeo de grande porte para upload multiparte pré-assinado direto ao bucket S3 com criptografia autenticada no cliente e fila assíncrona de validação/antivírus.
   - Adicionar telemetria estruturada de latência/erros por rota, alertas operacionais multicanal independentes do GitHub Actions e *Point-in-Time Recovery* contínuo com metas comerciais de `RPO`/`RTO`.
4. **Sincronização bidirecional de agenda externa (`FUT-03`):**
   - Concluir a verificação oficial do aplicativo Google OAuth e expandir o módulo de consultorias para atualizar e cancelar eventos automaticamente no Google Calendar/Meet em ambos os sentidos, tratando revogações de token e remoções externas de forma idempotente.
5. **Ampliação administrativa de modalidades, métricas e prescrição assistida (`FUT-06`, `FUT-07`):**
   - Disponibilizar interface administrativa versionada para criar, editar limites e desativar modalidades esportivas e tipos de métricas (`metric_types`) sem exigir nova migration SQL ou deploy (`A02`), mantendo imutáveis os treinos e execuções históricas.
   - Implementar *autosave* contínuo em segundo plano nos rascunhos de fichas de treino com controle otimista de concorrência (`ETag` / `updated_at`) e resolução acessível de conflitos entre sessões (`A03`).
6. **Usabilidade assistiva com usuários reais e distribuição móvel oficial (`FUT-02`):**
   - Conduzir testes presenciais roteirizados com pessoas usuárias de `TalkBack` em Android e `VoiceOver` em iOS cobrindo cadastro, leitura de Termos/Política, descoberta, prescrição/execução com legendas `WebVTT`, agenda e privacidade.
   - Incorporar notificações *push* nativas (FCM/APNs) para mensagens, convites e vencimentos e publicar os aplicativos assinados na Google Play Store e na Apple App Store.

---

## 3. Rotinas permanentes de operação e privacidade

### 3.1 Cuidados operacionais contínuos

- Consultar o [relatório de testes da Sprint 3](../evidencias/relatorio-testes.md) e o [registro histórico de implantação](../evidencias/relatorios/implantacao-2026-10-26.md) distinguindo a data e o SHA de cada verificação.
- Manter segredos exclusivamente nos provedores e em arquivos locais ignorados pelo Git com ACL restrita. Contas administrativas e redefinições de senha permanecem sob responsabilidade nominal de seus titulares.
- Auditar periodicamente os lockfiles da raiz (`pnpm-lock.yaml`) e do aplicativo móvel (`mobile/pnpm-lock.yaml`).
- Executar obrigatoriamente a [reaplicação de exclusões](neon.md#reaplicação-de-exclusões-após-restauração) antes de reabrir qualquer ambiente restaurado a partir de backup.

### 3.2 Aceite e atualização de versão dos Termos e da Política

1. Publicar o novo texto versionado em `shared/legal.ts` e preparar simultaneamente a interface Web e o aplicativo móvel com a mesma `LEGAL_VERSION` antes de promover a API. Em Preview, validar um cadastro novo e confirmar que clientes com versão anterior recebem `400 TERMS_VERSION_REQUIRED`.
2. Classificar a alteração antes de publicar: em ajustes meramente editoriais, preservar o aceite vigente; em alterações materiais de finalidade, compartilhamento ou condições de uso, registrar o resumo da mudança, a data de vigência, o canal de aviso e a exigência de nova manifestação quando aplicável.
3. Registrar data, versão, commit e evidência de validação na Web e no Mobile, preservando inalterado o histórico em `consent_history`.

### 3.3 Atendimento individual ao titular

1. Enquanto não houver portal externo dedicado, autenticar solicitações pela própria sessão ativa com reautenticação quando exigido. Para contas já encerradas ou inacessíveis, aplicar procedimento formal aprovado pelos responsáveis do projeto antes de fornecer qualquer informação, sem solicitar senhas ou dados sensíveis de saúde por e-mail comum.
2. Utilizar `GET /api/privacy/export` para os registros estruturados do titular e, em análises individuais complementares, filtrar rigorosamente dados de terceiros e segredos operacionais, registrando o fundamento de eventuais restrições.
3. Para entrega manual de anexos volumosos quando aplicável, utilizar meio autenticado e temporário com chave transmitida por canal separado, registrando entrega e expiração do acesso.

### 3.4 Matriz de retenção no encerramento de conta

| Categoria | Comportamento implementado na entrega atual | Decisão institucional necessária antes de uso comercial com dados reais |
|---|---|---|
| Conta, perfil, sessões, preferências e saúde | Sessões, tokens de recuperação, fila de e-mail pendente, `consents`, `notifications` e `private_health` são eliminados imediatamente; `users` (`name='Conta encerrada'`, `email='closed-<uuid>@deleted.local'`, `password_hash=''`, `disabled_at=now()`) e `profiles` (`city`, `bio`, `sports`, `goals`, `levels`, `availability`, `qualification`, `price`, `budget`, `cref`, `verification_expires_at`) são limpos/anonimizados. | Confirmar a finalidade legal e o prazo máximo da referência técnica anonimizada de contas encerradas. |
| Mensagens, execuções e avaliações autorais | O conteúdo de mensagens e comentários técnicos enviados pelo titular é sobrescrito cifrado (`'Conteúdo eliminado pelo titular.'`); execuções limpam `notes`, `metrics` e `private_payload`; avaliações do atleta são ocultadas (`hidden=true`) e limpas, e respostas do treinador são anuladas (`reply=NULL`). | Definir política de comunicação à contraparte de vínculos encerrados sem expor o motivo individual. |
| Arquivos privados, inclusive CREF | A API bloqueia o acesso na hora, limpa metadados/legendas/textos alternativos/feedbacks, apaga `cref` e `evidence` e enfileira objetos e partes temporárias S3 em `privacy_media_cleanup` com retentativa exponencial (`1` a `60 min`); `privacy_requests` só muda de `pending` para `completed` após zerar os objetos pendentes. | Fixar prazos formais de guarda documental ativa e das trilhas administrativas de conferência profissional. |
| Consultorias e eventos externos | A plataforma cancela consultorias vinculadas e limpa descrições privadas, links de reunião e `external_event_id`; eventual cópia já criada na agenda Google pertence à conta externa do usuário. | Definir o prazo de guarda de `consultation_history` e reforçar orientação ao usuário sobre eventos externos próprios. |
| Histórico operacional e financeiro | Trilhas de auditoria (`append-only`) e vínculos/assinaturas conciliados permanecem apenas com referências mínimas; assinaturas não encerradas bloqueiam a exclusão com `409 FINANCIAL_RETENTION` (`status='retained-financial'`). | Aprovar base legal (art. 16 da LGPD), prazos prescricionais/fiscais e rotina de expurgo após o término da obrigação legal. |
| Backups cifrados | Snapshots diários cifrados no Tigris expiram em `7` dias; qualquer restauração exige rodar `privacy-replay.ts` antes da reabertura. | Validar se a janela de `7` dias atende à operação pretendida e definir protocolo de preservação em incidentes de segurança. |

## 4. Diretrizes de transparência para demonstração e Mostra

Em conformidade com as regras 14.3 e 14.4 do roteiro oficial do Projeto Integrador II:
- Apresentar como **concluídos e verificados** apenas os fluxos, métricas e artefatos comprovados na candidata `d2c6b8f` e no [relatório de testes](../evidencias/relatorio-testes.md).
- Deixar explícito aos avaliadores e visitantes que **não há convênio ou API automática com o Sistema CONFEF/CREFs** (a conferência é documental e manual pela administração), que **a demonstração opera em modo financeiro acadêmico sem cobrança real**, que **a recomendação utiliza pontuação determinística explicável** (não IA treinada) e que **ensaios em aparelhos físicos, iOS real, leitores de tela presenciais e publicação em lojas permanecem etapas futuras**.

Referências regulatórias: [Guia da ANPD sobre atuação do encarregado](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_da_atuacao_do_encarregado_anpd.pdf/view) · [Transferência internacional de dados (ANPD)](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados).
