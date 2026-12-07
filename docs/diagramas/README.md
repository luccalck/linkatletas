# Diagramas do LinkAtletas

Para apresentar a solução atual, use o [capítulo 5 da ERS v3.3](../requisitos/ERS-LinkAtletas.pdf#page=53). A [sequência do CREF](../requisitos/ERS-LinkAtletas.pdf#page=58) e a [atividade de verificação profissional](../requisitos/ERS-LinkAtletas.pdf#page=61) mostram a consulta automatizada ao CONFEF e seus desfechos. O capítulo também reúne casos de uso, classes e o [DER da solução](../requisitos/ERS-LinkAtletas.pdf#page=63).

## Fontes da entrega acadêmica de 30/11

Modelos revisados em **29/11/2026** contra a candidata [`d2c6b8f`](https://github.com/luccalck/linkatletas/tree/d2c6b8ff47dbf564692e1763747132b5633bce3d), o [OpenAPI](../api/openapi.json) e o [esquema PostgreSQL exportado](../evidencias/api/database-schema.json).

| Figura | Fonte editável | Exportações |
|---|---|---|
| Casos de uso UML | [PUML](casos-de-uso.puml) | [SVG](casos-de-uso.svg) · [PNG](casos-de-uso.png) |
| Classes · visão para o capítulo 5 | [MMD](classes-resumo.mmd) | [SVG](classes-resumo.svg) · [PNG](classes-resumo.png) |
| Classes · modelo conceitual completo | [MMD](classes.mmd) | [SVG](classes.svg) · [PNG](classes.png) |
| DER · visão para o capítulo 5 | [MMD](der-resumo.mmd) | [SVG](der-resumo.svg) · [PNG](der-resumo.png) |
| DER · modelo físico completo | [MMD](der.mmd) | [SVG](der.svg) · [PNG](der.png) |
| Sequência · contratação e aceite | [MMD](sequencia-contratacao.mmd) | [SVG](sequencia-contratacao.svg) · [PNG](sequencia-contratacao.png) |
| Sequência · treino e correção técnica | [MMD](sequencia-treino.mmd) | [SVG](sequencia-treino.svg) · [PNG](sequencia-treino.png) |
| Sequência · cadastro, autenticação e sessão | [MMD](sequencia-autenticacao.mmd) | [SVG](sequencia-autenticacao.svg) · [PNG](sequencia-autenticacao.png) |
| Sequência · conferência manual do CREF (versão acadêmica v3.2) | [MMD](sequencia-cref-manual.mmd) | [SVG](sequencia-cref-manual.svg) · [PNG](sequencia-cref-manual.png) |
| Sequência · recuperação de senha | [MMD](sequencia-recuperacao.mmd) | [SVG](sequencia-recuperacao.svg) · [PNG](sequencia-recuperacao.png) |
| Sequência · upload e leitura privada | [MMD](sequencia-upload-privado.mmd) | [SVG](sequencia-upload-privado.svg) · [PNG](sequencia-upload-privado.png) |
| Atividade · validação profissional manual (versão acadêmica v3.2) | [MMD](atividade-cref.mmd) | [SVG](atividade-cref.svg) · [PNG](atividade-cref.png) |
| Atividade · acompanhamento esportivo | [MMD](atividade-acompanhamento.mmd) | [SVG](atividade-acompanhamento.svg) · [PNG](atividade-acompanhamento.png) |

## Posição no capítulo 5 da ERS

| Páginas da ERS v3.2 | Figuras |
|---|---|
| 56–57 | Casos de uso e classes em visão resumida |
| 58–63 | Contratação, treino, autenticação, CREF, recuperação de senha e upload privado |
| 64–66 | Atividades de CREF e acompanhamento, seguidas pelo DER resumido |

Os 11 diagramas em PNG desta pasta estão incorporados na [ERS da entrega acadêmica (`v3.2`)](../entregas/sprint-3/arquivos/ERS-LinkAtletas-v3.2.pdf), com referências às exportações SVG. Os dois diagramas de atividade revisados e os modelos completos de classes e DER acompanham aquele PDF como anexos vetoriais.

## Correspondência com a implementação da v3.2

- **Casos de uso.** Os três papéis humanos e os serviços externos são identificados separadamente. A consulta ao conselho é realizada pelo administrador. SMTP, armazenamento S3, Google Agenda e Asaas aparecem nas funções em que participam.
- **Classes.** O modelo expressa conceitos, invariantes e vínculos do domínio. A implementação distribui essas responsabilidades em módulos e SQL explícito. `AsaasClient` e `AsaasError` são classes técnicas reais. O evento financeiro tem referência externa e o job guarda as tentativas. [Adaptador Asaas](../../server/services/asaas.ts)
- **DER.** O modelo físico representa **37 entidades e 50 chaves estrangeiras** das 38 tabelas do esquema. A tabela restante, `schema_migrations`, registra a execução das migrações de forma isolada. A fila `privacy_media_cleanup` aparece no modelo físico. O recorte da ERS apresenta nove entidades. [Dicionário](../banco/dicionario-dados.md) · [Registro das migrações](../../server/db/README.md)
- **Cardinalidades.** A restrição física permite zero ou um perfil por usuário e zero ou um registro de execução por treino. O cadastro cria conta, perfil e aceite dos Termos na mesma transação. A regra de pelo menos um bloco na ficha é aplicada pela API. Vínculos têm ciclos históricos e uma restrição parcial por par. As referências de mídia são resolvidas conforme a finalidade no serviço.
- **Sequências.** O aceite de CREF registra decisão auditada. O aceite do vínculo muda seu estado para ativo e a liberação financeira depende do modo e da conciliação. Na recuperação de senha, o primeiro envio é tentado em segundo plano após o commit, com retentativa pelo agendador. As sequências indicam o comportamento previsto de serviços externos e o relatório registra quais ensaios foram executados. [Relatório de testes](../evidencias/relatorio-testes.md)

## Como atualizar e conferir

- Gere o SVG de casos de uso com `pnpm exec tsx scripts/documentacao/generate-use-cases.ts`.
- Gere os demais SVGs com Mermaid CLI **11.15.0**, usando [mermaid.json](mermaid.json). Exemplo na raiz do projeto.

  ```powershell
  mmdc -i docs/diagramas/der.mmd -o docs/diagramas/der.svg -c docs/diagramas/mermaid.json -b white -I der
  ```

- Rode `pnpm exec tsx scripts/documentacao/render-diagrams.ts` com Chromium do Playwright instalado. O script converte os SVGs em PNGs e atualiza o [manifesto de sincronização](manifesto.json).
- Rode `pnpm docs:check`. A validação compara as chaves, os tipos e as cardinalidades do DER com o snapshot, verifica os métodos e caminhos das sequências no OpenAPI e confere os hashes de fontes e exportações.

[Índice da documentação](../README.md)
