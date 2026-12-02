# Roteiro de apresentação — LinkAtletas

Planejamento de **7 minutos**, com **3 min 45 s de demonstração**. A duração é uma proposta da equipe e pode ser reduzida conforme a organização do evento. A troca de sessões deve ocorrer na mesma máquina de projeção.

| Tempo | Conteúdo | Sugestão de divisão para validar no ensaio |
| --- | --- | --- |
| 0:00–1:05 | Slides 1 e 2. Apresentar a equipe, a demanda SAGA nº 12871 da Ivi-it e a dificuldade de conectar atletas e treinadores e acompanhar o treino. | João Gabriel Floriano Olimpio |
| 1:05–2:05 | Slide 3 e navegador. Treinador fictício envia o cadastro. Administrador abre a fila e registra a análise manual. | Miguel Oliveira de Almeida |
| 2:05–3:10 | Atleta encontra o treinador aprovado, solicita vínculo e o treinador aceita. | Lucas Souza Silva |
| 3:10–4:50 | Treinador publica a ficha. Atleta executa, salva, recarrega a página e o treinador consulta o registro. | Davi Marcondes Paes de Souza |
| 4:50–5:55 | Slides 4 e 5. Explicar o fluxo Web/Android → API → PostgreSQL e S3 e ligar as decisões às unidades curriculares. | João Pedro Fonseca Alves de Carvalho |
| 5:55–7:00 | Slides 6 e 7. Explicar os testes, as limitações e os próximos passos. Mostrar os QR Codes. | Lucca Castilho Costa |

## Antes de projetar

Use contas e dados fictícios dedicados. Abra três sessões separadas da Web, uma por perfil. Prepare o perfil do treinador sem aprovação, o atleta com preferências esportivas compatíveis e a sessão administrativa já autenticada. Caso haja ensaio anterior, escolha um novo par de contas ou restaure o estado da demonstração local para evitar vínculo duplicado. Guarde as credenciais em meio privado acessível à equipe. Use o [manual](../operacao/manual.md#3-contas-fictícias-locais-e-administração) para as contas do ambiente local.

## Passos ao vivo

1. **Treinador** · No perfil profissional, enviar o registro fictício para análise e mostrar o estado de espera.
2. **Administrador** · Na fila de verificações, localizar o treinador fictício, registrar a justificativa e aprovar. Explicar que o procedimento é documental e manual. A aprovação da demonstração usa dados fictícios.
3. **Atleta** · Em Descobrir, recarregar após a aprovação, localizar o treinador e solicitar a contratação.
4. **Treinador** · Em Alunos, aceitar a solicitação desse atleta.
5. **Treinador** · Em Treinos, criar e publicar a ficha de corrida do atleta. Para ganhar tempo, use o título `Corrida de base - 20 minutos`, modalidade Corrida e um exercício de 20 minutos.
6. **Atleta** · Abrir Meu treino, selecionar a ficha publicada, preencher a execução, salvar e recarregar para mostrar o registro persistido.
7. **Treinador** · Voltar a Treinos, abrir os detalhes da ficha e mostrar a execução e a observação do atleta.

Em caso de falha na rede, login ou operação, passar para o [MP4 local](LinkAtletas-Contingencia.mp4) de 50 s. A reconstituição animada do site com dados fictícios acompanha o envio para análise, o vínculo e a execução do treino. A equipe pode comentar o fluxo durante a reprodução. Retome nos slides de arquitetura, valide o QR na última tela e siga para perguntas. A demonstração principal é Web. O [APK Android](../operacao/manual-apk-local.md) pode ser mostrado se houver um aparelho preparado.

## Perguntas prováveis

| Pergunta | Resposta para a Mostra |
| --- | --- |
| Como o sistema confere o CREF? | No cadastro, o treinador informa o nome completo e o número do CREF. A plataforma consulta a listagem pública do CONFEF e libera o perfil quando os dados conferem. A administração pode moderar um perfil já verificado. |
| Onde os dados são gravados? | A API grava os registros relacionais no PostgreSQL. Em produção usamos Neon. Arquivos privados vão para o armazenamento S3 compatível, no Tigris. A recarga da ficha na demonstração mostra a persistência. |
| A pontuação recomenda com IA? | O MVP usa uma pontuação explicável baseada nos dados do perfil, como modalidades, objetivos e disponibilidade. |
| Há cobrança ou atendimento profissional real? | A demonstração opera em modo acadêmico, com dados fictícios e sem cobranças ou repasses reais. Validação com profissionais e piloto com usuários reais são etapas futuras. |
| O que foi testado no Android? | A CI verificou 125 testes móveis. O APK local percorreu 17 etapas no emulador da candidata. A captura do vídeo é da Web. Homologação ampla em aparelhos físicos e publicação ficam para o futuro. |
| Como vocês trataram privacidade e acessibilidade? | O MVP oferece consentimentos, exportação e encerramento de conta no painel autenticado. Os ensaios de acessibilidade cobrem cenários definidos. Um canal fora da conta será avaliado para eventual operação com usuários reais. |
| Houve apoio de IA? | Cada integrante deve indicar quais atividades da sua participação tiveram apoio e explicar como validou o resultado. As decisões, as verificações e a responsabilidade pela entrega são da equipe. |

## Ensaio coletivo e bancada

- [ ] Confirmar a divisão sugerida e ensaiar os sete minutos com os seis integrantes. Cada pessoa deve conseguir explicar o problema, o fluxo, uma decisão técnica, um teste e a sua própria participação.
- [ ] Registrar data, duração medida, participantes presentes, transições que atrasaram e correções feitas.
- [ ] Conferir notebooks, carregadores, HDMI, adaptadores e extensões na bancada real. Testar projeção em tela cheia e leitura dos slides à distância.
- [ ] Copiar os slides, o PDF e o MP4 para o notebook principal e o reserva. Abrir o vídeo a partir do disco em ambos e conferir a reprodução sem internet.
- [ ] Validar os três logins fictícios e deixar as sessões prontas antes da projeção.
- [ ] Revalidar o fallback local quando o uso de Docker/WSL for retomado.
- [ ] Caso o Android faça parte da demonstração, carregar o celular, instalar o APK e validar a conexão.
- [ ] Escanear os dois QR Codes a partir da tela projetada ou de uma cópia impressa. [Aplicação](https://link-atletas.vercel.app/) · [GitHub](https://github.com/luccalck/linkatletas)

## Referências

[Manual de execução](../operacao/manual.md) · [Matriz de rastreabilidade e unidades curriculares](../requisitos/rastreabilidade.md) · [Relatório de testes](../evidencias/relatorio-testes.md) · [Continuidade](../operacao/continuidade.md)
