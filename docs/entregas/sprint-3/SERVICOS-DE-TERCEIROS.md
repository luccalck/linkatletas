# Serviços de terceiros do LinkAtletas

Guia rápido para a banca da Sprint 3. O navegador ou o aplicativo pede dados à API na Vercel. A API guarda os registros relacionais no Neon, os arquivos privados no Tigris e solicita o envio de e-mails ao Brevo. GitHub Actions e cron-job.org executam rotinas diferentes.

| Serviço | Para que serve no LinkAtletas | Onde conferir |
| --- | --- | --- |
| GitHub | Guarda código, documentos, histórico, pull requests e a tag da entrega. O Dependabot acompanha atualizações de dependências. | [Repositório](https://github.com/luccalck/linkatletas) · [Histórico](https://github.com/luccalck/linkatletas/commits/main/) |
| GitHub Actions | Compila e testa o código e o aplicativo. Também agenda o backup cifrado e o monitor independente da recuperação. | [Execuções](https://github.com/luccalck/linkatletas/actions) · [Workflows](../../../.github/workflows/README.md) |
| Vercel | Publica a interface Web e executa a API em HTTPS. O projeto usa ambientes de Preview e Produção. | [Site](https://link-atletas.vercel.app/) · [Guia de implantação](../../operacao/vercel.md) |
| Neon | Hospeda o PostgreSQL. Guarda contas, perfis, vínculos, fichas, execuções, mensagens e referências dos arquivos. | [Health público](https://link-atletas.vercel.app/api/health) · [Operação Neon](../../operacao/neon.md) |
| Tigris | Armazena arquivos privados cifrados em buckets compatíveis com S3. Um bucket separado recebe os backups cifrados. | [Armazenamento e recuperação](../../operacao/neon.md#backup-independente-no-tigris) |
| Brevo | Envia e-mails transacionais por SMTP, como recuperação e alteração de senha. O aceite SMTP é a confirmação de recebimento pelo provedor de envio. | [Evidência do Brevo](../../evidencias/nuvem/brevo-2026-10-26.json) |
| cron-job.org | Aciona periodicamente as tarefas e o monitor da fila de e-mail. A API processa retentativas, limpezas e outras rotinas. | [Filas e tarefas agendadas](../../operacao/neon.md#filas-e-mails-e-escala-a-zero) |
| CONFEF | Fornece a listagem pública usada na consulta automática de nome e CREF. A API do LinkAtletas registra a correspondência e mantém a trilha de verificação. | [Fluxo de CREF](../../api/README.md#configurar-a-consulta-automática-do-cref) |

## Integrações opcionais e escopo de demonstração

| Serviço ou integração | Função e estado |
| --- | --- |
| Google Identity Services e Google Calendar/Meet | A autorização do Google permite acessar a integração opcional de agenda e gerar eventos ou links quando configurada. A agenda interna funciona pelo PostgreSQL. A homologação com conta real exige validação própria. |
| Google Fonts | O navegador pode carregar fontes remotas após a aceitação dos recursos externos opcionais. A interface tem fontes locais para os fluxos essenciais. |
| Asaas | O adaptador prevê checkout, cobrança e repasse. A demonstração usa o modo acadêmico. A ativação comercial depende de homologação. |
| OpenStreetMap | A revisão do [mapa da descoberta](https://github.com/luccalck/linkatletas/pull/63) usa as imagens de fundo do OpenStreetMap ao abrir o mapa. Os pontos dos treinadores vêm da API do LinkAtletas. |
| Expo EAS, Google Play e App Store | O EAS é uma opção de compilação e distribuição do aplicativo. Google Play e App Store são canais previstos. Os bundles e os ensaios de APK têm evidências de compilação e teste próprias. |

## O que roda no computador do grupo

O Docker Compose prepara o PostgreSQL local, o SeaweedFS para arquivos de teste e o Mailpit para capturar e-mails sem enviá-los à internet. O Caddy aparece na implantação alternativa em contêineres. O site público continua operando com os serviços de nuvem quando o computador local é desligado.

Para demonstrar o banco, abra o [health público](https://link-atletas.vercel.app/api/health), salve uma execução na conta de atleta, recarregue e veja o registro pelo treinador. Para demonstrar backup, abra a [evidência de restauração](https://github.com/luccalck/linkatletas/actions/runs/46280261025).

[Detalhes operacionais dos serviços](../../operacao/servicos-externos.md) · [Índice da Sprint 3](README.md)
