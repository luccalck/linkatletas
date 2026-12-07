# Entrega final da Sprint 3 — LinkAtletas

Projeto Integrador Interdisciplinar II · ADS · SENAI Félix Guisard · Demanda SAGA nº 12871

Use este índice para abrir a apresentação, a demonstração e as evidências da banca. A entrega acadêmica original está na tag [`sprint3-entrega-final` (`3568ce3`)](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final). Na tabela, os links em `arquivos/` correspondem aos arquivos do pacote original.

## Abra nesta ordem para apresentar

1. **Abertura.** [Slides animados em HTML](../../mostra/LinkAtletas-Apresentacao.html) · [Pitch narrado de 60 s](../../mostra/LinkAtletas-Pitch-Narrado.mp4) · [Roteiro de bancada](../../mostra/roteiro.md)
2. **Demonstração.** [Site publicado](https://link-atletas.vercel.app/) · [Vídeo do fluxo de atleta e treinador](../../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4)
3. **Especificação.** [ERS v3.3 em PDF](../../requisitos/ERS-LinkAtletas.pdf) · [Word editável](../../requisitos/ERS-LinkAtletas-editavel.docx) · [Diagramas no capítulo 5](../../requisitos/ERS-LinkAtletas.pdf#page=53) · [Matriz em Excel](../../requisitos/Matriz-de-Rastreabilidade-LinkAtletas.xlsx)
4. **Banco, API e testes.** [PostgreSQL conectado](https://link-atletas.vercel.app/api/health) · [Swagger](https://link-atletas.vercel.app/api/docs/) · [Relatório de testes](../../evidencias/relatorio-testes.md) · [CI da revisão da Mostra](https://github.com/luccalck/linkatletas/actions/runs/47898036738)
5. **Código e infraestrutura.** [Código na main](https://github.com/luccalck/linkatletas/tree/main) · [Histórico de commits](https://github.com/luccalck/linkatletas/commits/main/) · [Serviços de terceiros e suas funções](SERVICOS-DE-TERCEIROS.md)

Baixe o HTML e os vídeos antes de projetar. Abra o HTML no navegador e use **← →** para avançar, **F** para tela cheia, **N** para notas e **Q** para perguntas. Use o vídeo dos dois perfis como contingência do fluxo ao vivo. Para ver o que mostrar em cada critério, abra a [rubrica organizada na pasta da Mostra](../../mostra/README.md).

## Manuais por perfil

| Material | Versão para abrir |
| --- | --- |
| Manual do atleta | [PDF](../../operacao/manual-usuario/Manual-LinkAtletas-Atleta.pdf) · [Markdown](../../operacao/manual-usuario/Manual-LinkAtletas-Atleta.md) |
| Manual do treinador | [PDF](../../operacao/manual-usuario/Manual-LinkAtletas-Treinador.pdf) · [Markdown](../../operacao/manual-usuario/Manual-LinkAtletas-Treinador.md) |
| Demonstração dos dois perfis | [Vídeo narrado, 2min04s](../../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4) |
| Instalação e execução | [Manual do ambiente local](../../operacao/manual.md) · [Implantação na Vercel](../../operacao/vercel.md) · [Manual do APK local](../../operacao/manual-apk-local.md) |

## Os 14 entregáveis da Sprint 3

[Mapa dos entregáveis no repositório](MAPA-DO-REPOSITORIO.md)

| Nº | Entregável | Material |
| --- | --- | --- |
| 1 | MVP funcional e estável | [Aplicação publicada](https://link-atletas.vercel.app/) · [Evidência da jornada](../../evidencias/execucoes/sprint-3-2026-11-29/mvp.json) |
| 2 | Código-fonte final versionado | [Tag da Sprint 3](https://github.com/luccalck/linkatletas/tree/sprint3-entrega-final) · [CI do código final](https://github.com/luccalck/linkatletas/actions/runs/46400909747) |
| 3 | ERS final | [PDF v3.3 para a Mostra](../../requisitos/ERS-LinkAtletas.pdf) · [Word editável v3.3](../../requisitos/ERS-LinkAtletas-editavel.docx) · [PDF v3.2 original](arquivos/ERS-LinkAtletas-v3.2.pdf) · [Word v3.2 original](arquivos/ERS-LinkAtletas-v3.2-editavel.docx) |
| 4 | Diagramas atualizados | [Capítulo 5 da ERS v3.3](../../requisitos/ERS-LinkAtletas.pdf#page=53) · [DER na página 63](../../requisitos/ERS-LinkAtletas.pdf#page=63) · [Catálogo de fontes e exportações](../../diagramas/README.md) |
| 5 | Banco de dados | [Dicionário de dados](../../banco/dicionario-dados.md) · [Migrações](../../../server/db/migrations/) · [Esquema exportado da main](../../evidencias/api/database-schema.json) · [Conexão publicada](https://link-atletas.vercel.app/api/health) |
| 6 | Documentação da API | [Guia](../../api/README.md) · [OpenAPI da main](../../api/openapi.json) · [Swagger publicado](https://link-atletas.vercel.app/api/docs/) |
| 7 | Relatório e evidências de testes | [Relatório](../../evidencias/relatorio-testes.md) · [Casos da entrega original em CSV](arquivos/casos-ci-final.csv) · [CI da revisão da Mostra](https://github.com/luccalck/linkatletas/actions/runs/47898036738) · [Execuções por commit](https://github.com/luccalck/linkatletas/actions) |
| 8 | Matriz de rastreabilidade e Unidades Curriculares | [Matriz em Excel](arquivos/Matriz-de-Rastreabilidade-LinkAtletas.xlsx) · [Resumo em Markdown](../../requisitos/rastreabilidade.md) |
| 9 | Manual de instalação, implantação ou execução | [Manual completo](../../operacao/manual.md) · [Implantação](../../operacao/vercel.md) · [Manuais dos usuários](#manuais-por-perfil) |
| 10 | README completo | [README principal](../../../README.md) |
| 11 | Backlog final | [Concluídos, retirados e futuros](../../requisitos/backlog.md) |
| 12 | Limitações e propostas de evolução | [Registro de continuidade](../../operacao/continuidade.md) |
| 13 | Apresentação da Mostra | [Slides animados](../../mostra/LinkAtletas-Apresentacao.html) · [Pitch narrado](../../mostra/LinkAtletas-Pitch-Narrado.mp4) · [Locução](../../mostra/roteiro-locucao-pitch.md) · [Roteiro](../../mostra/roteiro.md) · [Vídeo dos dois perfis](../../operacao/manual-usuario/Manual-LinkAtletas-Demonstracao.mp4) · [Slides em PDF do pacote original](arquivos/LinkAtletas-Mostra.pdf) · [PowerPoint original](arquivos/LinkAtletas-Mostra.pptx) |
| 14 | Evidências de participação individual | [Índice dos seis relatórios individuais](../../evidencias/participacao/README.md) |

A demonstração usa dados fictícios e funciona no modo financeiro acadêmico. Cada integrante deve conferir seu material antes do envio individual. O ensaio conjunto e a conferência da bancada fazem parte da preparação da Mostra.
