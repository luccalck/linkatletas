# Matriz de rastreabilidade final — LinkAtletas

Projeto Integrador · ADS · 2º semestre de 2026 · Demanda SAGA nº 12871

**Arquivo principal para avaliação** · [Matriz de Rastreabilidade em Excel](Matriz-de-Rastreabilidade-LinkAtletas.xlsx)

A matriz mostra como cada disciplina foi aplicada no LinkAtletas. Para conferir uma linha, leia a aplicação e abra a evidência correspondente. A planilha reúne o resumo das disciplinas, o detalhamento de cada uma e os vínculos entre requisitos, código e testes.

## Disciplinas do 2º semestre

| Unidade Curricular | Aplicação no projeto | Evidência para conferir |
| --- | --- | --- |
| Desenvolvimento Back-end | A API recebe a comprovação de CREF e permite que o administrador registre a decisão da conferência manual. Cada perfil tem permissões próprias. | [Documentação da API](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/docs/api/README.md) |
| Frameworks Front-end | A interface Web e o aplicativo apresentam telas e ações de acordo com o perfil. Na Web, o atleta pode receber uma ficha e registrar a execução. | [Teste do fluxo de treino na Web](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/tests/e2e/training-flow.spec.ts) |
| Ciência de Dados | A recomendação de treinadores usa critérios de compatibilidade, como modalidade, objetivos, nível, orçamento e disponibilidade. | [Testes da pontuação de compatibilidade](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/tests/unit/matching.test.ts) |
| Computação em Nuvem | A aplicação está publicada na Vercel, usa PostgreSQL no Neon e tem rotinas de backup e restauração. | [Operação do banco e dos backups](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/docs/operacao/neon.md) |
| Automação Industrial | Conceitos de automação são aplicados em software. O sistema valida métricas de treino e executa tarefas agendadas, como a expiração do CREF e as retentativas de e-mail. | [Testes das tarefas agendadas](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/tests/unit/scheduled.test.ts) |
| Relações Humanas e Cidadania | O projeto inclui gestão de consentimentos, solicitação de exportação de dados e interações acessíveis por teclado nos fluxos avaliados. | [Testes de privacidade e acessibilidade](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/tests/e2e/privacy-accessibility.spec.ts) |
| Eletiva 1 | O projeto articula requisitos, desenvolvimento e validação no fluxo que liga atleta, confirmação profissional, vínculo e execução de treino. | [Relatório de testes](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/docs/evidencias/relatorio-testes.md) |

## Como seguir um requisito até a evidência

Por exemplo, **RF-17** é o registro da execução do treino pelo atleta. Na aba **Requisitos funcionais**, filtre por esse código. A linha indica a implementação, os testes e os casos **CT011** e **CT012**. A aba **Casos de teste** permite procurar esses identificadores. O link **Abrir fontes** leva às referências da linha.

A planilha também inclui as contribuições do primeiro semestre, os requisitos não funcionais, as regras de negócio e os 20 casos da ERS. As linhas que citam `d2c6b8f` usam evidências da candidata de 29/11. A validação do código final, `3568ce3`, tem sua própria execução. [GitHub Actions do código final](https://github.com/luccalck/linkatletas/actions/runs/46400909747)

[Versão detalhada original em Markdown](https://github.com/luccalck/linkatletas/blob/sprint3-entrega-final/docs/requisitos/rastreabilidade.md)
