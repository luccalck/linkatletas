# Evidências da candidata da Sprint 3 · 29/11/2026

[Relatório e casos representativos](../../relatorio-testes.md) · [Código no SHA testado](https://github.com/luccalck/linkatletas/tree/d2c6b8ff47dbf564692e1763747132b5633bce3d)

| Arquivo | Conteúdo | Origem |
|---|---|---|
| [casos-executados.csv](casos-executados.csv) | Nome, arquivo, projeto de navegador ou dispositivo, resultado e duração por execução. Pode ser aberto no GitHub ou em planilha. | Vitest e Playwright da tentativa 2, Vitest mobile local e etapas dos ensaios Android da candidata e histórico. |
| [mvp.json](mvp.json) | Passos da jornada, estados de demonstração, ambiente publicado, chamadas do cron e APKs. | Verificação complementar e runs Android do SHA candidato. |
| [resumo.json](resumo.json) | Contagens por suíte, registro da tentativa inicial, escopo Android, carga, acessibilidade, backup e TLS. | Dados consolidados dos resultados estruturados. |

## Como conferir

- O artefato `test-evidence` da [tentativa 2](https://github.com/luccalck/linkatletas/actions/runs/46274819651/attempts/2) tem ID `15316037486`. Os arquivos de execução são `docs/evidencias/api/ci-vitest.json` e `docs/evidencias/web/playwright-results.json` dentro do ZIP. A [tentativa 1](https://github.com/luccalck/linkatletas/actions/runs/46274819651/attempts/1) tem artefato `15315684348`.
- Os APKs da candidata estão nos artefatos `LinkAtletas-APK-local` da [execução integrada](https://github.com/luccalck/linkatletas/actions/runs/46293335857) e `LinkAtletas-APK-cloud` da [execução de inicialização](https://github.com/luccalck/linkatletas/actions/runs/46293338408). Use [os hashes do manifesto](mvp.json) para conferir os binários.
- O [ensaio Android anterior](https://github.com/luccalck/linkatletas/actions/runs/46173093759) traz `roles-result.json` em `LinkAtletas-Android-integrated-evidence`. As etapas dele aparecem no grupo **Android histórico** do CSV, com seu próprio SHA. Diversos cenários do CSV descrevem a mesma operação em ambientes distintos.
- A [rotina de backup de produção](https://github.com/luccalck/linkatletas/actions/runs/46280261025) e o [monitor da cópia](https://github.com/luccalck/linkatletas/actions/runs/46291421777) têm execuções próprias. O ensaio de carga do dia foi feito em loopback e base dedicada com dados sintéticos.
- Para localizar uma asserção, use a coluna **Arquivo** e o nome do caso. Nos casos Web, **Linha no relatório** indica a posição anotada pelo Playwright para o SHA testado. Os valores de duração pertencem às respectivas execuções e não são tempos de resposta do produto.
- Os artefatos da CI podem expirar e o GitHub pode exigir login para baixá-los. Os arquivos versionados desta pasta preservam os resultados essenciais junto à documentação e podem acompanhar o pacote quando o avaliador não tiver acesso ao download da CI.

Os extratos usam resultados e metadados selecionados. Logs brutos, traces, capturas e dados de configuração dos ambientes ficam fora deste conjunto.

Na revisão dos arquivos já versionados, a URL PostgreSQL detectada no JSON histórico aponta para loopback. A captura histórica da área administrativa contém um nome de exibição e ficou fora da seleção da candidata. Antes da submissão, revisar também qualquer nova captura ou anexo incluído após a validação do MVP.
