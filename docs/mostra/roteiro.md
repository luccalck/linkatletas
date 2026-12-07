# Roteiro de apresentação — LinkAtletas

Planejamento de **7 minutos**, com **3 min 45 s de demonstração**. A duração é uma proposta da equipe e pode ser reduzida conforme a organização do evento. A troca de sessões deve ocorrer na mesma máquina de projeção.

| Tempo | Conteúdo | Sugestão de divisão para validar no ensaio |
| --- | --- | --- |
| 0:00–1:05 | Slides 1 e 2. Apresentar a equipe, a demanda SAGA nº 12871 da Ivi-it e a dificuldade de conectar atletas e treinadores e acompanhar o treino. | João Gabriel Floriano Olimpio |
| 1:05–2:05 | Slides 3 a 5. Apresentar os papéis, a jornada e o campo do CREF. Explicar a consulta automática e usar um treinador fictício já elegível para a demonstração. | Miguel Oliveira de Almeida |
| 2:05–3:10 | Atleta encontra o treinador aprovado, solicita vínculo e o treinador aceita. | Lucas Souza Silva |
| 3:10–4:50 | Treinador publica a ficha. Atleta executa, salva, recarrega a página e o treinador consulta o registro. | Davi Marcondes Paes de Souza |
| 4:50–5:55 | Slides 6 e 7. Explicar o fluxo Web/Android → API → PostgreSQL e S3 e ligar as decisões às unidades curriculares. | João Pedro Fonseca Alves de Carvalho |
| 5:55–7:00 | Slides 8 a 10. Explicar os testes, as limitações e os próximos passos. Mostrar o QR Code do site. | Lucca Castilho Costa |

## Antes de projetar

Use dados de demonstração autorizados no ambiente escolhido. Abra o atleta e o treinador em perfis separados do navegador, pois duas abas do mesmo perfil compartilham a sessão. Confira o login, a compatibilidade da modalidade, o estado do vínculo e o acesso à ficha. Mantenha o administrador em um terceiro perfil para perguntas e guarde as credenciais fora da projeção. Para ensaiar com registros inteiramente fictícios, use as [contas do ambiente local](../operacao/manual.md#3-contas-fictícias-locais-e-administração).

Antes da fala, abra o [health](https://link-atletas.vercel.app/api/health) e confirme a sessão em cada perfil. Se o vínculo já estiver ativo, apresente a ficha preparada e o registro de execução ou comece a jornada com outro par de teste autorizado. Se faltar acesso ou o CONFEF estiver indisponível, explique a verificação no slide e siga com o [vídeo da jornada](../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4).

## Passos ao vivo

1. **Treinador** · Mostrar no formulário os campos de nome e CREF. Explicar que a API consulta a listagem pública do CONFEF e grava a origem da confirmação. Usar um perfil de demonstração já elegível.
2. **Administrador** · Se a banca pedir, mostrar o histórico de verificações e explicar suspensão e revogação na conta administrativa de demonstração.
3. **Atleta** · Em Descobrir, localizar o treinador e solicitar a contratação.
4. **Treinador** · Em Alunos, aceitar a solicitação desse atleta.
5. **Treinador** · Em Treinos, criar e publicar a ficha de corrida do atleta. Para ganhar tempo, use o título `Corrida de base - 20 minutos`, modalidade Corrida e um exercício de 20 minutos.
6. **Atleta** · Abrir Meu treino, selecionar a ficha publicada, preencher a execução, salvar e recarregar para mostrar o registro persistido.
7. **Treinador** · Voltar a Treinos, abrir os detalhes da ficha e mostrar a execução e a observação do atleta.

Em caso de falha na rede, login ou operação, use a [demonstração narrada dos dois perfis](../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4). O [MP4 curto](LinkAtletas-Contingencia.mp4) de 50 s é uma versão histórica com reconstituição animada. Retome no slide de arquitetura, mostre o QR Code final e siga para perguntas. A demonstração principal é Web. O [APK Android](../operacao/manual-apk-local.md) pode ser mostrado se houver um aparelho preparado.

## Perguntas prováveis

| Pergunta | Resposta para a Mostra |
| --- | --- |
| Como o sistema confere o CREF? | No cadastro, o treinador informa o nome completo e o número do CREF. A plataforma consulta a listagem pública do CONFEF e libera o perfil quando os dados conferem. A administração pode moderar um perfil já verificado. |
| Onde os dados são gravados? | A API grava os registros relacionais no PostgreSQL. Em produção usamos Neon. Arquivos privados vão para o armazenamento S3 compatível, no Tigris. A recarga da ficha na demonstração mostra a persistência. |
| A pontuação recomenda com IA? | O MVP usa uma pontuação explicável baseada nos dados do perfil, como modalidades, objetivos e disponibilidade. |
| Há cobrança ou atendimento profissional real? | A demonstração opera em modo acadêmico, com dados fictícios e sem cobranças ou repasses reais. Validação com profissionais e piloto com usuários reais são etapas futuras. |
| O que foi testado no Android? | A CI de 02/12 verificou 126 testes automatizados do aplicativo. O APK local percorreu 17 etapas no emulador de uma candidata anterior. A captura do vídeo é da Web. Homologação ampla em aparelhos físicos e publicação ficam para o futuro. |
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
- [ ] Escanear o QR Code do último slide a partir da tela projetada. [Aplicação](https://link-atletas.vercel.app/) · [GitHub](https://github.com/luccalck/linkatletas)

## Referências

[Manual de execução](../operacao/manual.md) · [Matriz de rastreabilidade e unidades curriculares](../requisitos/rastreabilidade.md) · [Relatório de testes](../evidencias/relatorio-testes.md) · [Continuidade](../operacao/continuidade.md)
