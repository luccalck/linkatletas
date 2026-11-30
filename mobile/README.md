# LinkAtletas — aplicativo móvel

Cliente React Native/Expo da mesma API Node/PostgreSQL, com sessão e navegação por perfil de atleta, treinador e administrador. Não há servidor nem banco de dados próprio no aplicativo. A ampliação dos perfis está descrita no [plano de equivalência web/mobile](docs/equivalencia-web-mobile.md), incluindo diferenças e verificações ainda necessárias.

API pública: `https://link-atletas.vercel.app/api`. Na candidata final da Sprint 3 (`d2c6b8f`), foram aprovados **125/125 testes móveis** (`9` arquivos), **17/17 etapas integradas** nos três perfis no `LinkAtletas-local.apk` (`CI 46293335857`) e a inicialização HTTPS do `LinkAtletas.apk` conectado à nuvem (`CI 46293338408`) — veja o [resumo e hashes dos artefatos](../docs/evidencias/execucoes/sprint-3-2026-11-29/README.md) e o [ensaio histórico de outubro](../docs/evidencias/android/android-nuvem-2026-10-26.json). Execução em emulador não comprova homologação em aparelhos físicos variados, iOS real ou publicação nas lojas.

## Organização

| Pasta | Responsabilidade |
|---|---|
| [src](src/README.md) | Código da interface, com telas por assunto, componentes, hooks, configuração, utilitários e transporte HTTP. |
| [tests](tests/README.md) | Testes de configuração, sessão, transporte e arquivos, com dependências nativas controladas. |
| [plugins](plugins/README.md) | Configuração nativa de rede para diferenciar APK local de produção. |
| [scripts](scripts/README.md) | Conferência reproduzível das dependências do SDK instalado. |
| [patches](patches/README.md) | Correção reproduzível de segurança para dependência transitiva sem release corrigido. |
| [docs/equivalencia-web-mobile.md](docs/equivalencia-web-mobile.md) | Escopo, comparação com a web, etapas implementadas, testes e pendências. |

| Arquivo da raiz | Função |
|---|---|
| [index.ts](index.ts) | Registra o componente principal no Expo. |
| [App.tsx](App.tsx) | Compõe sessão, navegação por abas e estrutura visual do aplicativo. |
| [app.config.ts](app.config.ts) | Configuração Expo única: identidade, versão, plugins e perfis local/normal. Substitui o antigo `app.json`. |
| [metro.config.cjs](metro.config.cjs) | Permite ao bundler resolver os contratos de `../shared`. |
| [package.json](package.json) e [pnpm-lock.yaml](pnpm-lock.yaml) | Comandos, dependências exatas e instalação reproduzível do aplicativo. O pacote móvel tem dependências próprias. |
| [tsconfig.json](tsconfig.json) e [vitest.config.ts](vitest.config.ts) | Escopo de tipos e execução dos testes móveis. |
| [.env.example](.env.example) | Exemplo de endereço público da API; não contém credenciais de serviços. |
| [.gitignore](.gitignore) | Exclui dependências, ambiente local, bundles e projetos nativos gerados. |

As antigas telas agrupadas em `CoreScreens`, `InteractionScreens` e `AccountScreens` foram distribuídas por assunto. A [lista das telas](src/screens/README.md) mostra onde encontrar cada funcionalidade. As regras de permissão e os dados permanecem na API; a organização das pastas não concede acesso adicional.

`node_modules`, `.expo`, `dist`, `android` e `ios` são dependências, estado local ou saídas geradas e ficam fora do Git. Não remover dependências ou projetos nativos locais como se fossem arquivos inúteis: podem ser necessários para executar/compilar, e alterações nativas manuais devem ser conferidas antes de regenerar.

## Instalação e execução

Pré-requisitos: Node.js `>= 24 < 25` (`24.22.2` na CI) e `pnpm 10.x` (fixado em `10.34.9` via `packageManager`). Para conectar à API local, suba os serviços na raiz, aplique migrações e inicie a API conforme o [manual principal](../docs/operacao/manual.md). Para usar a API pública HTTPS, o Docker local não é necessário. Execute a partir deste diretório (`mobile/`):

```powershell
pnpm install --frozen-lockfile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
pnpm start
```

Variáveis públicas suportadas em [`.env.example`](.env.example) (nenhum segredo privado deve usar prefixo `EXPO_PUBLIC_`):

| Variável | Função | Exemplo / Regra |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | URL base completa da API terminada em `/api` | `http://10.0.2.2:3001/api` (emulador Android), `http://localhost:3001/api` (`adb reverse` / iOS Sim) ou `https://link-atletas.vercel.app/api` (Produção) |
| `EXPO_PUBLIC_BUILD_PROFILE` | Seleciona política de rede do pacote compilado | `local` somente para o `LinkAtletas-local.apk` (restrito a loopback/emulador); vazio em builds HTTPS normais |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Client ID OAuth 2.0 público (Web) para integração opcional de agenda | Opcional; exige configuração correspondente no Google Cloud ([OAuth nativo](docs/oauth-nativo.md)) |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Client ID OAuth 2.0 público (iOS) para builds Apple futuros | Opcional; permanece vazio quando não homologado |

Para o APK local standalone, utilize preferencialmente o túnel USB/ADB: `pnpm mobile:connect` na raiz verifica a saúde da API, configura `adb reverse tcp:3001 tcp:3001` e abre o aplicativo — consulte o [manual do APK](../docs/operacao/manual-apk-local.md). Não é necessário expor API, banco ou S3 à rede local.

Use um development build ou APK próprio: o módulo de autorização Google nativa não está disponível no Expo Go. A compilação nativa local usa `pnpm android` (JDK/Android SDK) ou `pnpm ios` (Mac/Xcode). A disponibilidade do ambiente nativo precisa ser conferida separadamente; os comandos de tipos e exportação não o substituem. Compilação/distribuição EAS depende de conta e credenciais; nenhum aplicativo foi enviado às lojas.

## Verificações reproduzíveis

```powershell
pnpm typecheck
pnpm check
pnpm test
$env:EXPO_PUBLIC_API_URL = 'https://link-atletas.vercel.app/api'
pnpm export
```

`pnpm check` confere as versões exatas instaladas e a matriz nativa do SDK fixado no lockfile. `pnpm check:updates` consulta as recomendações online do Expo; um patch novo deve ser avaliado, recompilado e testado antes de substituir o APK validado. A consulta de atualizações é separada da checagem reproduzível de compatibilidade.

Use HTTPS real no perfil normal antes de distribuir e remova `EXPO_PUBLIC_BUILD_PROFILE=local` desse ambiente. Builds de produção recusam chamadas HTTP e mostram erro de configuração; desenvolvimento pode usar a rede local. O perfil `local` possui exceção restrita a loopback/emulador, descrita no manual do APK. O Metro precisa de `metro.config.cjs` para resolver o catálogo compartilhado em `../shared`.

O export gera bundles Hermes Android/iOS em `dist/`, ignorado pelo Git. Geração de bundles e testes do transporte com módulos nativos controlados não comprovam execução em dispositivo, APK/IPA, leitura de tela ou homologação nas lojas. Veja [evidências](docs/evidencias/android/README.md).

Há um APK **LinkAtletas Local**, pacote separado com HTTP limitado a loopback/emulador e conexão por USB, compilado com Expo 57.0.30: [manual](../docs/operacao/manual-apk-local.md), [evidências e limites](docs/evidencias/android/README.md). O perfil normal exige HTTPS real e assinatura de distribuição para lojas.

## Funcionalidades

- Login dos três perfis, cadastro público de atleta/treinador, restauração de sessão, logout, recuperação e redefinição de senha.
- Perfil, preferências de matchmaking, descoberta e solicitação/encerramento de vínculos.
- Treinos publicados, blocos realizados, esforço, métricas por modalidade e notas ao treinador.
- Envio de performance mediante consentimento, arquivos privados, download/compartilhamento explícito e correções recebidas.
- Chat com WebSocket autenticado por cabeçalho, reconexão, histórico paginado e confirmação de leitura.
- Agenda com agendamento, reagendamento, cancelamento e histórico; abertura de reunião externa já vinculada.
- Avaliações elegíveis, edição, leitura de resposta e pedido de moderação.
- Notificações persistidas, financeiro e acesso ao checkout hospedado somente quando configurado.
- Consentimentos versionados, dados privados de saúde, exportação e solicitação de exclusão com senha.
- Treinador: cadastro, perfil/preço/CREF, decisão dos vínculos, rascunho/edição/publicação de treinos, orientação privada e feedback, respostas a avaliações e plano/carteira.
- Administrador: conferência manual de CREF, aprovação/recusa/suspensão/revogação, moderação de avaliações, regras financeiras, pedidos de privacidade e avisos.

Os três perfis são derivados da sessão autenticada; o cadastro público permite somente atleta e treinador. Cada perfil visualiza seus destinos, e a API mantém a autorização por recurso. Treinos executados não são editados. As listas persistidas são atualizadas a cada 15 segundos somente em primeiro plano e ao retornar ao aplicativo; a proteção de formulários evita recargas periódicas durante edição de perfil.

Recuperação: o e-mail enviado contém o link web seguro de redefinição. O usuário pode abri-lo no navegador ou copiar o token após `token=` para a tela “Redefinir senha” do aplicativo. O esquema `linkatletas` está reservado para integração futura; não há universal links homologados. O aplicativo possui integracao nativa de autorizacao Google e criacao de evento/Meet, ainda em validacao real. Exige build proprio, clientes Google por plataforma e acesso autorizado ao Calendar; Expo Go nao inclui o modulo nativo. Consulte [OAuth nativo](docs/oauth-nativo.md) para configuracao e limites. Informar/abrir reuniao HTTPS continua disponivel sem conectar Google.

## Sessão e arquivos privados

Somente o token opaco é armazenado no SecureStore; senha e chaves de serviços não são persistidas. HTTP utiliza `Authorization: Bearer`, e WebSocket usa cabeçalho nativo. Tokens nunca são enviados em query string. Sessões invalidadas pelo servidor retornam à entrada. Senha incorreta na confirmação de exclusão permite nova tentativa sem encerrar uma sessão válida.

Compartilhar um arquivo ou exportação cria uma cópia transitória no cache privado, abre a folha de compartilhamento do sistema e remove a cópia após a ação. Destinos selecionados pelo usuário podem manter suas próprias cópias. Segredos Asaas, S3, SMTP e de criptografia pertencem exclusivamente ao servidor; não use prefixo `EXPO_PUBLIC_` para eles.

Referências de versão e segurança: [Expo SDK](https://docs.expo.dev/versions/latest/), [SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/), [compilação local](https://docs.expo.dev/guides/local-app-overview/).
