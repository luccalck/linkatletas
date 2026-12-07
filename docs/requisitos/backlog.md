# Backlog final da Sprint 3 — LinkAtletas

Este documento acompanha o escopo do MVP e as revisões posteriores à entrega de 30/11/2026. A [tag acadêmica](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final) fixa a versão submetida. A [ERS v3.3](ERS-LinkAtletas.pdf) e a [pasta da Mostra](../mostra/README.md) reúnem os materiais da revisão seguinte.

Demanda SAGA nº 12871 · Ivi-it · ADS, SENAI Félix Guisard · Entrega em 30/11/2026

O atleta encontra treinadores elegíveis, solicita vínculo, recebe uma ficha de treino e registra a execução. Em produção, o cadastro e a renovação do CREF usam a consulta automatizada à listagem pública do CONFEF. O modo acadêmico permite demonstrar o vínculo sem cobrança real.

[Concluídos](#1-concluídos) · [Retirados ou substituídos](#2-retirados-ou-substituídos) · [Futuros](#3-futuros) · [Evidências](#4-como-conferir-a-entrega)

## 1. Concluídos

### Núcleo do MVP

| Frente | O que foi entregue | Onde conferir |
| --- | --- | --- |
| Cadastro e perfil | Atleta e treinador se cadastram, entram e preenchem o perfil. A equipe provisiona o acesso administrativo. | [Casos de autenticação e permissões](../../tests/integration/api.test.ts) |
| Busca e vínculo | O atleta encontra treinadores elegíveis, solicita vínculo e o treinador pode aceitar ou recusar. | [Jornada de ponta a ponta](../../tests/e2e/training-flow.spec.ts) |
| Treino e execução | O treinador publica uma ficha, o atleta registra a execução e o treinador pode consultá-la. | [Jornada de ponta a ponta](../../tests/e2e/training-flow.spec.ts) |
| API, banco e modelos | API própria documentada, esquema PostgreSQL com 13 migrações versionadas e diagramas da solução. | [API](../api/README.md) · [Banco](../banco/README.md) · [Diagramas](../diagramas/README.md) |

### Ampliações e bases entregues

| ID e item | O que entrou na entrega | Limite ou continuação |
| --- | --- | --- |
| **F01** · Aplicativo por perfil | Atleta, treinador e administrador têm áreas próprias. O APK local passou por 17 etapas em emulador. | O APK de nuvem foi verificado até a tela de login. Aparelhos físicos e lojas ficam em FUT-02. |
| **F02** · Conferência de CREF | A consulta automatizada compara nome e número na listagem pública do CONFEF e registra o resultado com vigência. A administração pode suspender ou revogar. A descoberta indica a origem da verificação quando ela está registrada. | A disponibilidade depende da listagem pública. A adoção de um canal institucional fica em FUT-08. [Fluxo de CREF](../api/README.md#configurar-a-consulta-automática-do-cref) |
| **F03** · Financeiro | Configuração de planos, carteira, comissão e carência. O modo acadêmico permite o fluxo sem cobrança. O adaptador Asaas foi testado com provedor HTTP controlado. | Cobrança, repasse e estorno reais dependem de homologação, em FUT-01. |
| **F04** · Encerramento e novos ciclos | Retirada de pedido, encerramento de vínculo e preservação do histórico. | Cancelamento de cobranças reais depende de FUT-01. |
| **F05** · Mídia privada e correção | Envio em partes, acesso autorizado, reprodução parcial e feedback técnico. O vídeo de até 50 MiB foi verificado em integração e no Preview. | A evidência de capacidade do Preview tem escopo próprio. [Ensaio de 50 MiB](../evidencias/nuvem/vercel-preview-50mib-2026-10-26.json) |
| **F06** · Mensagens e notificações | Chat privado, registro de leitura e notificações. Atualização por WebSocket quando disponível, com consulta periódica à API. | Difusão imediata entre instâncias diferentes fica em FUT-05. |
| **F07** · Avaliações | Avaliação por vínculo elegível, resposta do treinador, denúncia e moderação pelo administrador. | A moderação exige decisão humana. |
| **F08** · Privacidade e recuperação de senha | Termos versionados, consentimentos, exportação dos próprios dados, encerramento de conta e recuperação de acesso. | Governança de eventual operação pública e validação de entrega de e-mails ficam em FUT-01. |
| **F09** · Implantação e backup | Site e API publicados, tarefas agendadas e backup cifrado com ensaio de restauração. | O tempo e a perda máxima de dados em recuperação são metas acadêmicas. [Ensaio de restauração](https://github.com/luccalck/linkatletas/actions/runs/46280261025) |
| **F10** · Recomendação de treinadores | Pontuação explicável por critérios de compatibilidade. O ensaio de carga usou uma base isolada com dados sintéticos. | Recomendação preditiva e indicadores avançados ficam em FUT-04. |
| **F11** · Responsividade e acessibilidade | Verificações Web nos três navegadores, cenários de teclado e auditoria automatizada nas telas selecionadas. | Leitores de tela em aparelhos físicos ficam em FUT-02. |
| **A01** · Agenda de consultorias | Agendamento e gestão de conflitos pelo sistema. Os cenários de Google Calendar foram exercitados com autorização controlada. | Homologação em contas reais e sincronização bidirecional ficam em FUT-02 e FUT-03. |
| **A02** · Métricas por modalidade | Catálogo e validação de métricas para as cinco modalidades do MVP. | O painel para gerir o catálogo sem alterar código fica em FUT-06. |
| **A03** · Rascunho de treino | O treinador salva e edita explicitamente um rascunho antes de publicar. | Salvamento contínuo e tratamento de edições simultâneas ficam em FUT-07. |

## 2. Retirados ou substituídos

| Proposta inicial | Decisão final | Motivo |
| --- | --- | --- |
| Reconstruir o back-end ou migrar para MySQL | Retirada. A equipe manteve Node.js, Fastify e PostgreSQL. | A pilha existente já atendia às regras da aplicação e ao modelo relacional. |
| Simular pagamento aprovado, coletar cartão ou autorizar cobrança antes do aceite | Substituída pelo modo acadêmico e pelo checkout externo condicionado à ativação do Asaas após o aceite. | O fluxo torna explícita a gratuidade da demonstração e mantém dados de cartão no provedor. |
| Liberar profissional somente pelo formato do número | Substituída pela conferência da correspondência de nome e número na listagem pública, com registro de origem e vigência. | O formato do número por si só não comprova correspondência cadastral. |
| Usar telas ilustrativas com dados estáticos | Retirada do escopo do produto entregue. | Os fluxos apresentados usam dados persistidos pela API. O histórico das telas permanece no Git. |
| Carregar recursos opcionais de terceiros automaticamente ou incorporar vídeos por iframe | Substituída por fontes locais, escolha de recursos opcionais e links HTTPS validados. | A escolha do usuário controla a ativação dos recursos opcionais. |
| Reservar horário com base no perfil ou penalizar recusa de vínculo | Substituída por recomendação explicável e controle de conflitos na agenda de consultorias. | Preferência de horário e reserva de agenda têm funções distintas. |

## 3. Futuros

As prioridades abaixo seguem o planejamento registrado. Os critérios indicam o que ainda precisaria ser comprovado para considerar cada evolução concluída.

| ID | Prioridade | Evolução | Condição de aceite |
| --- | --- | --- | --- |
| **FUT-01** | P1 | Preparar eventual operação pública e comercial. | Formalizar responsáveis, canal de atendimento e retenção. Comprovar entrega de e-mails em provedores externos e homologar os fluxos financeiros do Asaas. |
| **FUT-02** | P1 | Homologar Android e iOS em aparelhos físicos, leitores de tela, OAuth nativo e distribuição em lojas. | Registrar ensaios em aparelhos reais, inclusive TalkBack e VoiceOver, validar OAuth com contas autorizadas e preparar os pacotes assinados. |
| **FUT-03** | P2 | Sincronizar alterações de consultorias nos dois sentidos com a agenda externa. | Validar consentimento, reagendamento, cancelamento e revogação do acesso sem duplicar eventos. |
| **FUT-04** | P2 | Evoluir a recomendação e os indicadores de acompanhamento. | Usar dados autorizados e representativos, comparar o resultado com a regra atual e preservar a explicação da recomendação. |
| **FUT-05** | P2 | Melhorar a atualização entre instâncias, a observabilidade e a recuperação. | Testar mensagens entre instâncias, medir recuperação e reaplicar exclusões de privacidade antes de reabrir uma base restaurada. |
| **FUT-06** | P2 | Criar painel de gestão de modalidades e de métricas. | Alterar e desativar itens pela interface mantendo o histórico de treinos. |
| **FUT-07** | P2 | Incluir salvamento automático de rascunhos e controle de edições simultâneas. | Comprovar recuperação após falha de conexão e resolução explícita de conflitos. |
| **FUT-08** | P3 | Avaliar um canal institucional para a consulta cadastral de CREF. | Obter acesso documentado, validar as condições de uso e preservar a trilha de decisão e a moderação. |

## 4. Como conferir a entrega

- **Especificação.** Consulte a ERS e a matriz da mesma entrega para relacionar os requisitos ao código e aos casos de teste. [ERS v3.2](../entregas/sprint-3/arquivos/ERS-LinkAtletas-v3.2.pdf) · [Matriz em Excel](Matriz-de-Rastreabilidade-LinkAtletas.xlsx)
- **Código final.** A CI do commit `3568ce3` registrou 528 testes unitários e de integração, 102 execuções Web e 125 testes do aplicativo. [Relatório revisado](../evidencias/relatorio-testes.md) · [GitHub Actions](https://github.com/luccalck/linkatletas/actions/runs/46400909747)
- **Validação complementar.** Os ensaios dos APKs e as verificações detalhadas da candidata `d2c6b8f` permanecem registrados com seus próprios ambientes e resultados. [Evidência do MVP e APKs](../evidencias/execucoes/sprint-3-2026-11-29/mvp.json)
- **Histórico.** A Sprint 1 formalizou a demanda e os modelos. A Sprint 2 implementou o fluxo principal e integrou a nuvem. A Sprint 3 estabilizou a entrega e consolidou as evidências. [Backlog preservado na tag](https://raw.githubusercontent.com/luccalck/linkatletas/sprint3-entrega-final/docs/requisitos/backlog.md) · [Limitações e evolução](../operacao/continuidade.md)
