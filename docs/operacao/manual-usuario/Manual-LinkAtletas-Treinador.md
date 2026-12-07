# Manual do treinador

**LinkAtletas · Versão web**

2 de dezembro de 2026 · Projeto Integrador II, SENAI Félix Guisard

Confirme seu registro profissional, gerencie os vínculos e acompanhe os treinos dos seus atletas.

## Comece por aqui

Acesse [link-atletas.vercel.app](https://link-atletas.vercel.app/) no navegador. Use o menu lateral para trocar de área. No celular, abra o menu no topo.

A demonstração usa contas fictícias. Os preços e planos exibidos no modo acadêmico são exemplos, sem cobrança ou repasse real.

| Quero fazer | Onde encontrar |
| --- | --- |
| Completar o perfil profissional | Perfil profissional |
| Responder solicitações e acompanhar atletas | Alunos e solicitações |
| Publicar fichas e consultar execuções | Treinos |
| Exportar dados ou excluir a conta | Privacidade |

[Solução de problemas](#solução-de-problemas) · [Capítulos do vídeo](#como-usar-o-vídeo) · [Vídeo demonstrativo](Manual-LinkAtletas-Demonstracao.mp4)

O percurso começa no cadastro profissional. Com o perfil verificado, você pode aceitar a solicitação de um atleta, publicar uma ficha e consultar o que ele registrou após o treino.

## 1. Criar conta e confirmar o CREF

1. Abra o [cadastro do treinador](https://link-atletas.vercel.app/login?cadastro=1&perfil=treinador) e confira se **Sou treinador** está selecionado.
2. Preencha **Nome completo** como consta no registro profissional. Em **CREF profissional**, informe o número com a categoria e a UF, no formato exibido pelo formulário, como `123456-G/SP`.
3. Informe o **E-mail** e crie uma **Senha** de pelo menos 8 caracteres. Leia os **Termos de Serviço** e a **Política de Privacidade**. Marque o aceite e selecione **Criar minha conta**.
4. O LinkAtletas consulta a listagem pública do CONFEF e compara o nome encontrado com o que você informou. Apenas o número do registro segue para a consulta. Com os dados confirmados, o cadastro abre a área do treinador.
5. Já tem uma conta? Use **Entrar na plataforma**. Se o perfil ainda precisar de verificação, vá a **Perfil profissional** > **Verificação profissional**, preencha **CREF** e selecione **Consultar CREF**. Quando a consulta for confirmada, o painel mostra **Registro profissional confirmado**.

**Quando o CREF apresentar erro:** reveja o número, a categoria e a UF. Se a mensagem mencionar o nome, use o nome completo da listagem. Se a consulta estiver temporariamente indisponível, tente mais tarde. Se o número estiver vinculado a outra conta que seja sua, volte ao login e use **Esqueci minha senha** para recuperar o acesso. Um perfil suspenso ou revogado pode continuar impedido de receber novas solicitações.

![Campo de CREF no cadastro profissional publicado](imagens/cadastro-treinador.png)

## 2. Completar o perfil profissional

1. Abra **Perfil profissional** e localize **Informações do perfil**.
2. Preencha **Cidade** e **Sobre você**. Selecione suas **Modalidades**, os **Objetivos** que atende, os **Níveis que atende** e a **Disponibilidade**.
3. Escolha o **Formato de atendimento** (online, presencial ou híbrido) e informe o **Preço mensal (R$)**.
4. Selecione **Salvar perfil** e confira a confirmação. As preferências ajudam a busca do atleta a encontrar profissionais compatíveis. A verificação do registro precisa estar vigente para o perfil aparecer na busca e aceitar novos atletas.

Se você atualizar o nome e o registro exigir nova conferência, consulte o CREF novamente no mesmo painel. Em **Visão geral**, veja atletas ativos, treinos publicados e execuções registradas.

## 3. Aceitar ou administrar um vínculo

1. Abra **Alunos e solicitações**. Localize o nome do atleta e confirme que a solicitação está aguardando resposta.
2. Selecione **Aceitar solicitação** para ativar o vínculo. Use **Recusar solicitação** se não for realizar aquele acompanhamento.
3. Quando o vínculo estiver **Ativo**, use **Prescrever treino** no cartão do atleta. O formulário de **Treinos** já abre com o atleta selecionado.
4. Para finalizar um vínculo, selecione **Encerrar vínculo**, informe o **Motivo do encerramento** e conclua em **Confirmar encerramento**. O histórico é preservado. Se houver assinatura, acompanhe a vigência e o cancelamento em **Financeiro**.

Se a solicitação já tiver sido respondida em outra sessão, atualize a lista e confira o estado antes de tentar outra ação. Um vínculo pendente, suspenso ou encerrado não permite publicar treinos novos para aquele atleta.

![Solicitação pendente com as opções do treinador](imagens/aceite-treinador.png)

## 4. Criar, editar e publicar um treino

1. Em **Treinos**, selecione **Novo treino**. Você também pode abrir o editor pelo botão **Prescrever treino** no cartão do atleta.
2. Preencha **Título do treino**, **Atleta**, **Modalidade** e **Data do treino**. Use **Orientações gerais** para instruções que se aplicam à ficha inteira.
3. Em **Bloco 1**, preencha **Nome do exercício** e, quando necessário, **Instruções do exercício**. Inclua séries, repetições, carga, duração ou distância conforme a atividade. Use **Adicionar bloco** para incluir outros exercícios. O campo **Vídeo de referência (URL)** aceita uma referência HTTPS apresentada como texto nos detalhes.
4. Use **Salvar rascunho** para continuar em outro momento. Para disponibilizar a ficha ao atleta, selecione **Publicar treino** e confira **Treino publicado. O atleta já pode acessá-lo.**
5. Para retomar um rascunho ou ajustar a ficha antes de receber uma execução, localize o cartão e selecione **Editar treino**. O botão exige vínculo ativo e fica indisponível após a execução do atleta.

**Exemplo para o ensaio:** título *Corrida de base*, modalidade *Corrida*, um bloco *Corrida confortável* e **Duração (min)** igual a *20*. Use apenas dados fictícios. Se **Novo treino** estiver indisponível, confira se o vínculo está **Ativo** em **Alunos e solicitações** e aguarde o carregamento da lista.

![Editor da ficha de treino com campos e exercícios de demonstração](imagens/editor-treinador.png)

## 5. Ver a execução e enviar correções

1. Volte a **Treinos** e procure a ficha. Quando o atleta salvar o retorno, o cartão mostra **Feedback registrado**.
2. Selecione **Ver detalhes e execução** e localize **Execução do atleta**. Veja os blocos realizados, o esforço percebido de 1 a 10, as observações e as métricas informadas. Confira também a data e a hora da última atualização.
3. Em **Arquivos e correções**, selecione o arquivo privado enviado pelo atleta. Com vínculo ativo, escreva em **Comentário em texto sobre [nome do arquivo]** e selecione **Enviar correção técnica**.
4. Para anexar uma instrução, selecione **Arquivo privado** e **Enviar arquivo**. A tela aceita JPEG, PNG, WebP e PDF de até 10 MiB, além de MP4 e WebM de até 50 MiB. Para vídeo de sua autoria, **Editar descricao e legendas** permite incluir descrição ou transcrição e um arquivo de legendas `.vtt`.

Se o registro ainda não aparecer, confira com o atleta se ele salvou a execução e atualize a tela de **Treinos**. Se um arquivo não abrir, verifique se você está na conta vinculada àquela ficha.

![Resumo da execução do atleta na visão do treinador](imagens/feedback-treinador.png)

## 6. Usar mensagens, agenda e avaliações

- **Mensagens.** Selecione o atleta na lista de conversas, digite em **Sua mensagem** e use **Enviar mensagem**. **Anexo opcional** permite acrescentar um arquivo privado. Se houver mensagens mais antigas, use **Carregar mensagens anteriores**. O histórico fica disponível após o fim do vínculo, mas novos envios exigem vínculo ativo.
- **Agenda e consultorias.** Em **Agendar consultoria**, selecione o vínculo, informe título, objetivo, data e horário e duração (15 a 180 minutos). Se já tiver um endereço de reunião, informe o **Link HTTPS do encontro (opcional)**. Selecione **Agendar consultoria** e confira o cartão na agenda. Use **Reagendar ou cancelar** para alterar o horário com justificativa ou cancelar. Após o horário de início, você pode usar **Marcar concluída**, registrar o que ocorreu e selecionar **Confirmar conclusão**.
- **Google Agenda e Meet.** Quando a integração estiver disponível, habilite-a em **Preferências de cookies**, use **Criar evento Google e Meet** e selecione **Continuar com Google** para autorizar a conexão. O evento é criado na sua conta Google, sem envio automático de convite ao atleta. Ajustes feitos depois no LinkAtletas devem ser replicados na agenda externa. Para entrar em uma reunião já vinculada, use **Abrir encontro online**.
- **Avaliações.** Abra **Avaliações** para ler o retorno. Em uma avaliação sobre seu atendimento, preencha **Sua resposta** e selecione **Responder avaliação**. Caso precise acionar a moderação, use **Denunciar conteúdo**, informe o motivo e envie.
- **Notificações.** Consulte avisos de novidades. Use **Marcar como lida** em um item ou **Marcar todas como lidas** para limpar as pendências de leitura.

## 7. Acompanhar o financeiro

Em **Financeiro**, abra **Configure seu acompanhamento**. Informe o **Nome do plano** e a **Mensalidade (R$)**. Marque **Plano disponível para novas assinaturas**, se esse for o objetivo, e use **Salvar plano**. Na mesma área, você pode consultar **Suas assinaturas** e o **Histórico de pagamentos**.

Na demonstração acadêmica, o sistema não gera cobranças nem repasses reais. A configuração de carteira Asaas aparece na tela, mas só se aplica a repasses quando o provedor estiver ativo. Evite inserir dados financeiros reais no ensaio.

## 8. Gerenciar a conta e a privacidade

- Em **Privacidade**, gerencie os consentimentos opcionais de **Vídeos e dados de performance**, **Informações de saúde** e **Comunicações por e-mail**. Cada preferência é independente dos Termos de Serviço e pode ser revogada.
- Para obter uma cópia dos dados, use **Exportar meus dados**. O arquivo é salvo em JSON. Os links de anexos exigem uma sessão com permissão.
- Para encerrar a conta, abra **Excluir conta**, informe a senha, marque a ciência do encerramento permanente e selecione **Confirmar exclusão**. A operação encerra as sessões e a remoção de arquivos pode continuar em segundo plano. Assinaturas não encerradas ou não conciliadas impedem a exclusão. Consulte a [política de direitos e retenção](https://link-atletas.vercel.app/privacidade#direitos-e-retencao) antes de confirmar.
- Se esquecer a senha, use **Esqueci minha senha** no login, informe o e-mail e selecione **Enviar instruções**. O link recebido é de uso único e vale por 30 minutos. Informe a nova senha duas vezes e selecione **Alterar senha**.

## Solução de problemas

| Situação | O que fazer |
| --- | --- |
| O e-mail de recuperação não chegou | Confira o endereço informado e a caixa de spam. Solicite um novo link se o anterior expirou. Use apenas a mensagem mais recente. |
| O cadastro profissional ficou bloqueado | Revise nome completo, número, categoria e UF. Se a consulta estiver temporariamente indisponível, tente mais tarde. |
| Não consigo publicar um treino | Confira se o vínculo está ativo, se o atleta está selecionado e se cada bloco tem nome. Revise os campos que a tela indicar. |
| A execução não apareceu para o treinador | Confira se o atleta selecionou a ficha correta e concluiu **Salvar execução**. Reabra a ficha no perfil do treinador. |
| Não consigo enviar ou abrir um arquivo | Confira o formato, tamanho e permissões do vínculo. No envio de arquivo de desempenho pelo atleta, revise o consentimento correspondente. |
| A conta não pode ser encerrada | Confira a mensagem de erro. Uma assinatura ainda não encerrada ou conciliada pode bloquear o pedido. Volte a **Financeiro** para verificar a situação. |

Se precisar relatar um erro à equipe do projeto, informe o perfil utilizado, a tela, o horário e o texto da mensagem. Em capturas, esconda senhas, e-mails, registros profissionais e dados de saúde.

## Como usar o vídeo

| Tempo | Capítulo |
| --- | --- |
| 00:00 | Apresentação do manual |
| 00:22 | Cadastro profissional e consulta de CREF |
| 00:50 | Aceite pelo treinador |
| 01:02 | Criação e publicação da ficha |
| 01:33 | Consulta da execução pelo treinador |
| 01:45 | Privacidade e encerramento da conta |
| 01:56 | Acesso ao site |

O vídeo combina telas de cadastro da versão publicada com recortes de uma demonstração Web em ambiente isolado. Os dados e valores apresentados nos recortes são fictícios. O foco é a jornada principal. As demais funções estão nos capítulos do manual.

## Instalação e materiais de referência

- [Manual de instalação, implantação e execução](https://github.com/luccalck/linkatletas/blob/main/docs/operacao/manual.md)
- [Manual de instalação e execução do APK local](https://github.com/luccalck/linkatletas/blob/main/docs/operacao/manual-apk-local.md)
- [Política de Privacidade](https://link-atletas.vercel.app/privacidade#direitos-e-retencao)
- [Testes da versão Web e do aplicativo](https://github.com/luccalck/linkatletas/actions/runs/46903117554)
