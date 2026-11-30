# Documentação e diagramas

| Arquivo | Função |
|---|---|
| [check-docs.ts](check-docs.ts) | Confere links de todos os Markdown versionados ou ainda não ignorados pelo Git, OpenAPI, tipos, chaves e cardinalidades do DER, chamadas das sequências e sincronização das imagens. |
| [export-openapi.ts](export-openapi.ts) | Exporta o contrato da API própria para `docs/api/openapi.json` ou `API_DOCS_DIR`. |
| [generate-use-cases.ts](generate-use-cases.ts) | Converte o subconjunto PlantUML do projeto para SVG; não é um renderizador genérico. |
| [render-use-cases.ts](render-use-cases.ts) | Exporta apenas o PNG do diagrama de casos de uso para conferência pontual. |
| [render-diagrams.ts](render-diagrams.ts) | Exporta todos os PNGs a partir dos SVGs e registra os hashes de fonte, SVG e PNG. |

Executar `pnpm docs:check` e `pnpm api:export` na raiz. A conferência utiliza o esquema exportado e não consulta diretamente o banco implantado. As renderizações exigem Chromium instalado pelo Playwright. O [guia dos diagramas](../../docs/diagramas/README.md) descreve a geração dos SVGs.

Os geradores das versões antigas da ERS foram retirados para evitar a recriação de conteúdo superado. O documento oficial está em [ERS-LinkAtletas.pdf](../../docs/requisitos/ERS-LinkAtletas.pdf).

[Scripts](../README.md)
