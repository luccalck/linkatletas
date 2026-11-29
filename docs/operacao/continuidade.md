# Continuidade e manutenção

Limitações, validações externas e próximos trabalhos do projeto. Este documento complementa o backlog e não registra novos resultados de testes.

## Operação

- Consultar o [registro da implantação](../evidencias/relatorios/implantacao-2026-10-26.md) para serviços configurados, verificações realizadas e limites da demonstração.
- Manter credenciais nos provedores e no ambiente privado. Contas administrativas e redefinição de senha ficam sob responsabilidade de seus titulares.
- Acompanhar as dependências com auditorias dos lockfiles da raiz e do aplicativo; resultados antigos não substituem uma nova análise.
- Definir um canal oficial de atendimento ao titular fora da sessão autenticada, identificar o responsável pelo tratamento, confirmar a necessidade de indicar encarregado e aprovar prazos de retenção por categoria.
- Executar a [reaplicação de exclusões](neon.md#reaplicação-de-exclusões-após-restauração) antes de reabrir um ambiente recuperado.
- Ao publicar uma nova versão dos Termos, distribuir web e APK junto com a API e verificar o cadastro em ambos. Antes de mudanças materiais, a equipe define o aviso a contas existentes, a data de vigência e os casos em que será necessário novo aceite.
- Para solicitações que exijam análise individual, autenticar o titular pelo procedimento aprovado pela equipe, verificar dados de terceiros, documentar eventuais restrições e usar um canal restrito para entregar os arquivos. A área de administração informa a fila de exclusão e os casos de conciliação pendente.

## Rotina de privacidade

### Aceite e atualização de versão

1. Publique o texto versionado e prepare a versão web e o APK com a mesma versão dos Termos antes de promover a API. Em Preview, faça um cadastro com a versão nova e confirme que um cliente antigo recebe a mensagem de atualização. O histórico de versões deve permanecer consultável.
2. Classifique a mudança antes da publicação. Em ajustes editoriais, preserve o aceite vigente. Em mudanças materiais, registre o que mudou, a vigência, o canal e o público do aviso. A equipe responsável pelo tratamento define se existe necessidade de novo aceite ou consentimento e como tratar as contas que ainda não se manifestaram.
3. Valide o aviso na web e no aplicativo e registre data, versão e teste. Preserve a data e a versão já atribuídas aos aceites anteriores.

### Atendimento e entrega individual

1. Registre a solicitação em ambiente restrito e forneça protocolo. Use o canal institucional indicado pela equipe. Evite pedir arquivos ou dados de saúde por e-mail comum. Se a conta estiver disponível, confirme a identidade por sessão autenticada e reautenticação. Para conta encerrada ou inacessível, a equipe responsável deve aprovar o procedimento de verificação antes de distribuir dados.
2. Use a exportação automática para os registros disponíveis. Na análise complementar, limite a entrega aos dados do titular e proteja informações de terceiros e registros sujeitos a restrições. Registre o motivo de cada restrição e encaminhe casos duvidosos à pessoa designada.
3. Se houver arquivos grandes, informe quantidade e tamanho pelo protocolo e use um arquivo protegido ou uma área autenticada, com acesso temporário. Entregue a chave por canal separado quando houver arquivo cifrado. Registre envio e retirada do acesso, sem replicar o conteúdo no chamado.

### Retenção no encerramento

| Categoria | Comportamento implementado | Decisão da equipe antes do uso com dados reais |
| --- | --- | --- |
| Conta, perfil, sessões e saúde | Sessões, redefinições, fila de e-mail e saúde privada são removidas. Conta e perfil são anonimizados na operação. | Confirmar a finalidade e o prazo da referência técnica da conta encerrada. |
| Arquivos, inclusive CREF | A API interrompe o acesso, apaga os nomes dos arquivos ativos e coloca os objetos e partes temporárias na fila de remoção. O CREF e os campos de evidência da verificação são limpos no encerramento. | Fixar prazos de retenção da documentação ativa e das trilhas da conferência. |
| Consultorias e eventos | A plataforma remove a referência e o link do evento da consultoria. A eliminação de uma cópia existente no Google depende da agenda do titular. | Definir a guarda da trilha histórica e orientar os titulares sobre os eventos externos. |
| Histórico operacional e financeiro | Trilhas e referências exigidas para integridade e conciliação permanecem. A conciliação em curso impede concluir o encerramento. | Definir a base, os prazos, o acesso e o processo de descarte de cada trilha, inclusive financeiro, pedidos de privacidade e consentimentos. |
| Backups | A cópia cifrada tem retenção operacional de sete dias. A restauração exige reaplicar exclusões posteriores ao snapshot antes de reabrir o serviço. | Validar se sete dias atendem à finalidade e como preservar evidência quando houver incidente. |

### Aprovações institucionais

Identificar quem decide finalidade e meios do tratamento, verificar a necessidade de designar encarregado, publicar o canal externo autorizado e confirmar o público admitido antes de receber dados reais em escala. Para cada integração, registrar finalidade, dados, retenção, locais de tratamento e salvaguarda aplicável, com base nos contratos e configurações do projeto. A análise comercial volta à pauta se a equipe optar por ativar cobranças reais. [Guia da ANPD sobre encarregado](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_da_atuacao_do_encarregado_anpd.pdf/view) · [Transferência internacional de dados](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados)

## Evoluções e validações externas

- **CREF:** a conferência atual é manual pelo administrador, conforme a ERS. Automatizar exige uma fonte autorizada e uma nova decisão da equipe.
- **Financeiro:** os cenários automatizados usam um provedor controlado. Cobranças e split reais dependem de credenciais e homologação externa; não são comprovados por esses testes.
- **Aplicativo e Google:** consultar o [índice da documentação móvel](../../mobile/README.md) para implementação, testes e limites de OAuth e dispositivos. A validação real pendente deve ser registrada por quem a executar.
- **Distribuição:** homologação em aparelhos físicos e publicação em lojas exigem dispositivos, contas e assinatura adequados. Compilar um APK não comprova esses passos.
- **Acessibilidade móvel:** validar cadastro, consulta aos Termos e à Política de Privacidade, conferência do CREF, agenda e barra de navegação com TalkBack em Android e VoiceOver em iOS. Os testes de componentes conferem a semântica declarada, enquanto o ensaio em dispositivo avalia o uso com tecnologia assistiva.

Prioridades e itens futuros estão no [backlog](../requisitos/backlog.md); dependências e alternativas estão no [guia de serviços externos](servicos-externos.md).
