# Limitações e propostas de evolução — LinkAtletas

Sprint 3 · Demanda SAGA nº 12871 · SENAI Félix Guisard · 30/11/2026

O LinkAtletas é um MVP acadêmico. A demonstração usa contas e dados fictícios para mostrar a busca de treinador, o vínculo, a ficha de treino e o registro da execução. Este documento orienta o que apresentar e o que precisaria ser validado antes de ampliar o uso. [Código final `3568ce3`](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final) · [Backlog final](../requisitos/backlog.md) · [Relatório de testes](../evidencias/relatorio-testes.md)

## 1. Limitações da entrega

| Tema | O que funciona hoje | Limite e impacto prático |
| --- | --- | --- |
| CREF | Quando ativa, a consulta do cadastro ou perfil compara nome e número na listagem pública e registra a confirmação automaticamente. O sistema retira da busca perfis vencidos, suspensos ou revogados. | A consulta depende da disponibilidade do portal e da execução de Chromium no servidor. O resultado confirma listagem e correspondência cadastral. Prova de identidade e regularidade profissional exigem evidências adicionais. **FUT-08**. [API e fluxo de CREF](../api/README.md) |
| Cobrança | O modo acadêmico permite demonstrar o vínculo sem cobrança. O adaptador de pagamento foi exercitado com respostas controladas. | Cobrança, repasse e estorno reais aguardam homologação do Asaas. **FUT-01**. |
| E-mails | A recuperação de senha usa captura local no Mailpit. Na nuvem, o Brevo aceitou o envio testado, e a fila permite retentativas. | O aceite SMTP comprova o recebimento pelo serviço de envio. A chegada à caixa principal de provedores externos precisa de teste próprio. **FUT-01**. [Registro do Brevo](../evidencias/nuvem/brevo-2026-10-26.json) |
| Agenda e Google | Agendar, reagendar e cancelar consultorias funciona pela agenda interna. O usuário pode informar um link HTTPS. As verificações automatizadas da integração Google usaram autorização controlada. | Geração de eventos e links externos em contas reais e sincronização nos dois sentidos precisam de homologação. **FUT-02 e FUT-03**. |
| Aplicativo e acessibilidade | O APK local da candidata `d2c6b8f` percorreu 17 etapas em emulador com os três perfis. O APK de nuvem foi verificado até a tela de login. A Web passou por cenários selecionados de teclado e acessibilidade automatizada. | Testes em aparelhos físicos Android e iOS, avaliação com TalkBack e VoiceOver e distribuição em lojas seguem como evolução. **FUT-02**. [Evidências dos APKs](../evidencias/execucoes/sprint-3-2026-11-29/README.md) |
| Atualização de mensagens | Mensagens persistem pela API. Quando a conexão em tempo real estiver indisponível, os clientes atualizam os dados periodicamente. | A atualização pode levar alguns segundos em produção. Difusão imediata entre instâncias requer um serviço compartilhado. **FUT-05**. |
| Arquivos privados | A API exige sessão e autorização, divide envios grandes em partes e armazena os objetos cifrados. O envio de 50 MiB foi comprovado em integração e no Preview. | A capacidade verificada no Preview tem escopo próprio. A validação de formato cobre os tipos aceitos. A inspeção antivírus e a gestão de tráfego de mídia em maior escala ficam em **FUT-05**. [Ensaio no Preview](../evidencias/nuvem/vercel-preview-50mib-2026-10-26.json) |
| Backup e recuperação | Há backup diário cifrado, monitor independente e ensaio de restauração isolada. Em 30/11/2026, a inspeção do painel do Tigris confirmou a regra ativa de expiração de **sete dias** para o prefixo `neon/` do bucket privado de backup de produção. | A janela de cópia é limitada. O objetivo de perda máxima de 24 horas e recuperação em 60 minutos é uma meta acadêmica. Antes de reabrir uma base restaurada, é necessário reaplicar as exclusões de privacidade posteriores à cópia. **FUT-05**. [Ensaio de restauração](https://github.com/luccalck/linkatletas/actions/runs/46280261025) · [Monitor de backup](https://github.com/luccalck/linkatletas/actions/runs/46379695962) · [Procedimento Neon](neon.md#reaplicação-de-exclusões-após-restauração) |
| Privacidade fora da conta | Usuários que têm acesso à conta podem gerenciar consentimentos, exportar seus dados e solicitar encerramento. A recuperação de senha oferece um caminho para retomar o acesso. | O atendimento a titulares sem acesso, o canal externo e a designação de responsáveis serão avaliados antes de eventual operação com usuários reais. A consulta institucional foi adiada no escopo acadêmico. **FUT-01**. |
| Recomendação | O sistema explica a compatibilidade com critérios de modalidade, objetivos, nível, orçamento e disponibilidade. | A pontuação usa regras definidas pela equipe. Calibração com dados representativos e indicadores avançados ficam em **FUT-04**. |

## 2. Evoluções propostas

As prioridades seguem o backlog. Cada verificação indica a evidência esperada para aceitar a evolução. [Backlog final](../requisitos/backlog.md#3-futuros)

| ID e prioridade | Proposta | Como validar |
| --- | --- | --- |
| **FUT-01 · P1** | Preparar eventual uso público. Definir responsáveis, canal de atendimento e política de retenção. Homologar e-mail transacional e operação financeira. | Registrar as decisões da equipe e responsáveis. Comprovar recebimento em caixas externas e testar cobrança, conciliação, repasse e estorno no ambiente apropriado do provedor. |
| **FUT-02 · P1** | Validar o aplicativo em aparelhos Android e iOS, incluindo recursos assistivos, OAuth nativo e distribuição. | Registrar os testes de cadastro, treino e privacidade com TalkBack e VoiceOver em aparelhos físicos. Conferir o consentimento Google com contas autorizadas e os pacotes assinados. |
| **FUT-03 · P2** | Sincronizar a agenda interna com o Google Calendar nos dois sentidos. | Testar criação, reagendamento, cancelamento e revogação de acesso sem duplicar eventos. |
| **FUT-04 · P2** | Calibrar a recomendação e ampliar indicadores de evolução do treino. | Comparar com a pontuação atual em dados autorizados e representativos. Medir resultados e preservar a explicação da recomendação. |
| **FUT-05 · P2** | Distribuir eventos entre instâncias, melhorar a observabilidade, ampliar a capacidade de mídia e a recuperação. | Demonstrar propagação entre instâncias, alertas operacionais, ensaio de mídia em carga controlada e restauração isolada com reaplicação das exclusões. |
| **FUT-06 · P2** | Oferecer gestão administrativa de modalidades e métricas. | Criar, alterar e desativar itens pela interface e conferir a preservação de fichas e execuções existentes. |
| **FUT-07 · P2** | Adicionar salvamento automático e tratar edições simultâneas de rascunhos. | Simular perda de conexão e edições concorrentes. Conferir recuperação e resolução explícita do conflito. |
| **FUT-08 · P3** | Avaliar um canal institucional como alternativa à consulta automatizada da listagem pública do CONFEF. | Obter acesso documentado, conferir dados de teste com a fonte oficial e preservar a auditoria e a revisão humana em divergências. |

## 3. Rotinas de continuidade

- **Restauração.** Restaurar em ambiente isolado. Verificar a cópia, reaplicar as exclusões posteriores à data do backup e só então reabrir o ambiente. [Procedimento Neon](neon.md#reaplicação-de-exclusões-após-restauração)
- **Versões dos Termos e da Política.** Coordenar a atualização entre Web, API e aplicativo. Em Preview, conferir o aceite dos Termos vigentes, a recusa da versão antiga no cadastro e a preservação do histórico de consentimentos. [Documentos versionados](../../shared/legal.ts)
- **Encerramento de conta.** O fluxo diferencia remoção de acesso, anonimização, limpeza assíncrona de arquivos e referências mínimas preservadas. A restauração de backup tem procedimento próprio para evitar reintroduzir dados já excluídos. [Matriz técnica de retenção e procedimento de atendimento](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/docs/operacao/continuidade.md#34-matriz-de-retenção-no-encerramento-de-conta)
- **Operação e acesso.** Manter segredos nos provedores ou em arquivos locais ignorados pelo Git. Conferir o estado das filas e as verificações do backup no ambiente correspondente. [Serviços externos](servicos-externos.md) · [Implantação na Vercel](vercel.md)
