# Manual de execução do APK Android local e de nuvem — LinkAtletas

**Fechamento da Sprint 3:** 30/11/2026 · **Candidata executável validada:** [`d2c6b8f`](https://github.com/luccalck/linkatletas/tree/d2c6b8ff47dbf564692e1763747132b5633bce3d).

O aplicativo móvel React Native / Expo (`mobile/`, Expo SDK `57.0.30`) compartilha a mesma API REST e as mesmas regras de permissão da aplicação Web, atendendo integralmente aos **três perfis do sistema (`atleta`, `treinador` e `administrador`)** — consulte a [matriz de equivalência Web/Mobile](../../mobile/docs/equivalencia-web-mobile.md).

---

## 1. Artefatos APK validados na candidata `d2c6b8f`

Dois pacotes Android distintos são gerados pelo workflow [`.github/workflows/android.yml`](../../.github/workflows/android.yml), cada um com política de rede e finalidade próprias ([detalhes e acesso aos artefatos](../evidencias/execucoes/sprint-3-2026-11-29/README.md)):

| Arquivo APK | Pacote Android | Destino da API | Hash `SHA-256` validado (`d2c6b8f`) | Validação comprovada |
|---|---|---|---|---|
| **`LinkAtletas-local.apk`** | `br.edu.linkatletas.app.local` | API local no computador via túnel USB (`http://localhost:3001/api`) ou emulador (`10.0.2.2`) | `1a84b6ce8d725a559cd22fe390bb8f308d210f90f56f2542a5158f5d3bb25e7c` | **17/17 etapas integradas aprovadas** nos perfis de atleta, treinador e administrador em emulador Android API 35 (`CI run 46293335857`) |
| **`LinkAtletas.apk`** | `br.edu.linkatletas.app` | API pública HTTPS em Produção (`https://link-atletas.vercel.app/api`) | `3fcc44b18801aa36c3a73b673d22fb1f723d1e4f506ec8c10bcc2d70c94f29a5` | Compilação, instalação em emulador Android API 35 e abertura da tela de login conectada à nuvem HTTPS (`CI run 46293338408`) |

Ambos os APKs incluem binários nativos `arm64-v8a` (aparelhos modernos) e `x86_64` (emuladores) com bundle JavaScript Hermes embutido, dispensando servidor Metro, Expo Go ou conta Expo durante a demonstração.

---

## 2. Executar o `LinkAtletas-local.apk` conectado à API local (USB ou Emulador)

1. **Subir os serviços locais na raiz do repositório** (veja pré-requisitos completos no [manual principal](manual.md)):

   ```powershell
   pnpm install --frozen-lockfile
   if (!(Test-Path .env)) { Copy-Item .env.example .env }
   docker compose up -d --wait
   pnpm db:migrate
   pnpm db:seed
   pnpm dev:all
   ```

2. **Manter o terminal da API aberto** (`http://localhost:3001/api/health` respondendo `200` e Web disponível em `http://localhost:5173`).
3. **Preparar o dispositivo ou emulador Android:**
   - Em aparelho Android com cabo USB: ativar *Opções do desenvolvedor* → *Depuração USB*, conectar ao computador e autorizar a chave RSA na tela do aparelho;
   - Ou iniciar um emulador Android (`API 35` recomendado) pelo Android Studio / SDK.
4. **Instalar, criar o túnel `adb reverse` e abrir o aplicativo** em um segundo terminal na raiz do repositório:

   ```powershell
   pnpm mobile:connect --install "<caminho-do-arquivo>/LinkAtletas-local.apk"
   ```

O script [`scripts/android/connect-android.ts`](../../scripts/android/connect-android.ts):
- Verifica a saúde da API local antes de prosseguir;
- Localiza automaticamente o binário `adb` (no `PATH` ou em `%LOCALAPPDATA%\Android\Sdk\platform-tools`);
- Confirma que há dispositivo autorizado (se houver mais de um conectado, informe `--serial <id>`);
- Instala o APK quando `--install` é informado (nas execuções seguintes, basta rodar `pnpm mobile:connect` sem `--install`);
- Aplica `adb reverse tcp:3001 tcp:3001` (ou a porta definida em `API_PORT`) e inicia o aplicativo.

Após abrir o aplicativo, todas as [contas fictícias locais do seed](manual.md#3-contas-fictícias-locais-e-administração) (`emailatleta@email.com`, `emailtreinador@email.com` e `admin@linkatletas.local`) funcionam diretamente no APK local, permitindo demonstrar a sincronização imediata entre o aplicativo Android e o painel Web no computador. Sempre que reconectar o cabo USB ou reiniciar o emulador, execute `pnpm mobile:connect` novamente para restaurar o túnel `adb reverse`.

---

## 3. Uso do `LinkAtletas.apk` conectado à nuvem HTTPS

- O pacote `LinkAtletas.apk` (`br.edu.linkatletas.app`) comunica-se diretamente por HTTPS com `https://link-atletas.vercel.app/api`, funcionando sem Docker, cabo USB ou computador ligado.
- Como o banco de Produção no Neon é isolado do seed local, **as contas fictícias locais não existem nesse APK**: utilize cadastro próprio de demonstração (atleta ou treinador) ou conta previamente preparada para a Mostra.
- O módulo financeiro permanece em modo acadêmico gratuito (`BILLING_MODE=academic`), sem cobrança real.

---

## 4. Segurança de rede, compilação e limites homologados

- **Restrição estrita de tráfego claro:** o plugin nativo [`mobile/plugins/`](../../mobile/plugins/README.md) restringe HTTP no perfil `local` exclusivamente a `localhost`, `127.0.0.1` e `10.0.2.2` (sem liberar HTTP aberto na rede local nem exigir abertura de portas no firewall do Windows). O perfil padrão de produção aceita **somente `HTTPS`** e recusa domínios de exemplo (`.example`).
- **Segredos apenas no servidor:** variáveis `EXPO_PUBLIC_*` são embutidas no pacote público do cliente; nunca inclua chaves Asaas, S3, SMTP, banco ou `DATA_ENCRYPTION_KEY` no aplicativo móvel.
- **Reprodução automatizada na CI:** no workflow [`android.yml`](../../.github/workflows/android.yml), `mode=build` compila o APK, `mode=startup` valida instalação e tela inicial no emulador, e `mode=integrated` executa o roteiro [`mobile/scripts/verify-roles.py`](../../mobile/scripts/verify-roles.py) nos três perfis contra API, PostgreSQL, Mailpit e SeaweedFS reais isolados.
- **Limites declarados ([continuidade](continuidade.md)):** os APKs utilizam assinatura de desenvolvimento/demonstração acadêmica e foram validados em emulador Android `API 35` (`x86_64`). Homologação presencial em smartphones físicos variados, dispositivos iOS reais (`iPhone`/`iPad`), leitores de tela nativos (`TalkBack`/`VoiceOver`) e publicação oficial na Google Play Store e Apple App Store permanecem evoluções pós-entrega (`FUT-02`).
