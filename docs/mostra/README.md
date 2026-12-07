# Apresentação da Mostra SENAI · LinkAtletas

Projeto Integrador Interdisciplinar II · ADS · SENAI Félix Guisard · Demanda SAGA nº 12871, Ivi-it.

## Abra primeiro

| Material | Uso na apresentação |
| --- | --- |
| **[Apresentação animada em HTML](LinkAtletas-Apresentacao.html)** | Baixe pelo botão **Download raw file** no GitHub e abra o arquivo no navegador. As imagens funcionam offline. Use **← →** para passar, **F** para tela cheia, **N** para notas e **Q** para perguntas da banca. |
| **[Site publicado](https://link-atletas.vercel.app/)** | Demonstração ao vivo com contas fictícias preparadas pela equipe. Abra as sessões de atleta e treinador separadamente. |
| [Pitch narrado, 60 s](LinkAtletas-Pitch-Narrado.mp4) | Vídeo de abertura ou complemento. |
| [Demonstração dos dois perfis, 2min04s](../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4) | Vídeo narrado com dados fictícios. Deixe baixado como contingência. |
| [Contingência curta, 50 s](LinkAtletas-Contingencia.mp4) | Versão animada sem áudio para narrar ao vivo. |
| [Roteiro de bancada](roteiro.md) | Divisão sugerida de falas e preparação. Para a versão atual do CREF e dos testes, use a tabela abaixo e as notas do HTML. |

## Os dez critérios da rubrica, na ordem da banca

| Nº | Critério | Peso | O que mostrar e onde abrir |
| --- | --- | ---: | --- |
| 1 | MVP funcional e estável | 2,0 | No [site](https://link-atletas.vercel.app/), demonstre descoberta → solicitação → aceite → ficha → execução → consulta. Para alternativas, mostre recusa de pedido ou validação de entrada com dados fictícios. Se a rede falhar, abra a [demonstração dos dois perfis](../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4). |
| 2 | Pendências da Sprint 2 resolvidas | 1,0 | Mostre o campo de CREF no [cadastro do treinador](https://link-atletas.vercel.app/login?cadastro=1&perfil=treinador), a decisão da equipe e a [especificação atualizada](../requisitos/ERS-LinkAtletas.pdf). A descrição do [fluxo atual de CREF](../api/README.md#configurar-a-consulta-automática-do-cref), os casos de teste identificados e a evolução do DER ajudam a explicar os ajustes após a devolutiva. |
| 3 | Testes e evidências | 1,5 | Abra a [CI do código revisado](https://github.com/luccalck/linkatletas/actions/runs/46903117554), a [ERS, seção 6](../requisitos/ERS-LinkAtletas.pdf#page=65), e o [relatório da entrega original](../evidencias/relatorio-testes.md). Mostre um caso válido, um inválido e um de limite. Diga qual versão e ambiente produziram a evidência. |
| 4 | Validações, usabilidade e acessibilidade | 1,0 | Mostre o formulário com campos obrigatórios e mensagens de erro. Use Tab e Escape no menu ou em um diálogo. Mostre o [cenário de teclado e privacidade](../../tests/e2e/privacy-accessibility.spec.ts) e uma tela estreita. |
| 5 | Banco de dados e API | 1,0 | Abra o [health do PostgreSQL](https://link-atletas.vercel.app/api/health), o [Swagger](https://link-atletas.vercel.app/api/docs/), o [DER no ERS](../requisitos/ERS-LinkAtletas.pdf#page=63), as [migrations](../../server/db/migrations/) e o [dicionário de dados](../banco/dicionario-dados.md). Demonstre a leitura da ficha pelo atleta depois que o treinador publicar. |
| 6 | ERS, diagramas e rastreabilidade | 1,0 | Abra a [ERS v3.3 em PDF](../requisitos/ERS-LinkAtletas.pdf) ou [Word](../requisitos/ERS-LinkAtletas-editavel.docx), o [capítulo de diagramas](../requisitos/ERS-LinkAtletas.pdf#page=53) e a [matriz em Excel](../requisitos/Matriz-de-Rastreabilidade-LinkAtletas.xlsx). Percorra SAGA 12871 → requisito → implementação → teste. A matriz versionada é a da entrega original e o ERS registra a revisão posterior. |
| 7 | Código final e README | 1,0 | Mostre o [README](../../README.md), o [histórico](https://github.com/luccalck/linkatletas/commits/main/), o [código da tag acadêmica](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final) e o [commit técnico revisado](https://github.com/luccalck/linkatletas/tree/02a2f22df1cc8bc717f3ccbd1f71d5d3dd57c4cb). As [evidências individuais](../evidencias/participacao/README.md) complementam o histórico. |
| 8 | Manual e execução validada | 0,5 | Abra o [manual de instalação e execução](../operacao/manual.md), o [ensaio da implantação na CI](https://github.com/luccalck/linkatletas/actions/runs/46903117554), os [manuais de uso por perfil](../operacao/manual-usuario/README.md) e o [vídeo de contingência](LinkAtletas-Contingencia.mp4). |
| 9 | Backlog final e limitações | 0,5 | Mostre o [backlog da entrega original](../requisitos/backlog.md) com concluídos, substituídos e futuros. Apresente as [limitações e propostas](../operacao/continuidade.md), incluindo cobrança real, homologação móvel e integrações externas. |
| 10 | Prontidão para a Mostra | 0,5 | Abra a [apresentação HTML](LinkAtletas-Apresentacao.html), valide a navegação por teclado e distribua as falas com o [roteiro](roteiro.md). Reserve tempo para a demonstração e para perguntas. |
| | **Total** | **10,0** | |

## Antes de projetar

- Abra o HTML local e deixe o pitch ou a contingência baixados. Os links do GitHub e da Vercel necessitam de internet.
- Separe os acessos de atleta e treinador da demonstração. Use um treinador já elegível, pois a consulta automática depende da listagem pública do CONFEF. Deixe credenciais fora da tela.
- Use **537 casos de unidade e integração, 123 execuções Web e 126 testes do app** ao falar da CI de 02/12 no commit `02a2f22`. A tag acadêmica `3568ce3` tem sua própria bateria e seus próprios totais.
- Para mostrar o banco, use o health e depois publique uma ficha e confira pelo outro perfil. A demonstração usa o modo acadêmico, sem cobrança real.

## Referências e formatos de contingência

[Pacote original da Sprint 3](../entregas/sprint-3/README.md) · [Mapa geral dos entregáveis](../entregas/sprint-3/MAPA-DO-REPOSITORIO.md) · [Roteiro oficial da disciplina](../referencias/Roteiro-professores-original.pdf)

[Slides históricos em PowerPoint](LinkAtletas-Mostra.pptx) · [PDF histórico](LinkAtletas-Mostra.pdf) · [Roteiro de locução do pitch](roteiro-locucao-pitch.md)
