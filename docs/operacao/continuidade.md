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

## Evoluções e validações externas

- **CREF:** a conferência atual é manual pelo administrador, conforme a ERS. Automatizar exige uma fonte autorizada e uma nova decisão da equipe.
- **Financeiro:** os cenários automatizados usam um provedor controlado. Cobranças e split reais dependem de credenciais e homologação externa; não são comprovados por esses testes.
- **Aplicativo e Google:** consultar o [índice da documentação móvel](../../mobile/README.md) para implementação, testes e limites de OAuth e dispositivos. A validação real pendente deve ser registrada por quem a executar.
- **Distribuição:** homologação em aparelhos físicos e publicação em lojas exigem dispositivos, contas e assinatura adequados. Compilar um APK não comprova esses passos.
- **Acessibilidade móvel:** validar cadastro, consulta aos Termos e à Política de Privacidade, conferência do CREF, agenda e barra de navegação com TalkBack em Android e VoiceOver em iOS. Os testes de componentes conferem a semântica declarada, enquanto o ensaio em dispositivo avalia o uso com tecnologia assistiva.

Prioridades e itens futuros estão no [backlog](../requisitos/backlog.md); dependências e alternativas estão no [guia de serviços externos](servicos-externos.md).
