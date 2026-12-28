# Histórico do LiftRank

> Registro das etapas do projeto: o problema, as decisões, o que foi entregue e como foi
> validado. Serve para acompanhar a evolução e para apresentar o projeto no futuro.

## Índice

- [Etapa 01 — Drawer lateral, tela Sobre e política publicada](#etapa-01--drawer-lateral-tela-sobre-e-política-publicada)
- [Etapa 02 — Backlog de segurança e backup do Android desativado](#etapa-02--backlog-de-segurança-e-backup-do-android-desativado)
- [Etapa 03 — Correção das rotas tipadas](#etapa-03--correção-das-rotas-tipadas)
- [Etapa 04 — Exclusão de conta no app (S-02)](#etapa-04--exclusão-de-conta-no-app-s-02)
- [Etapa 05 — Alteração de senha e recuperação honesta (S-03)](#etapa-05--alteração-de-senha-e-recuperação-honesta-s-03)
- [Etapa 06 — Política de Privacidade revisada (S-04)](#etapa-06--política-de-privacidade-revisada-s-04)
- [Etapa 07 — Página web de exclusão de conta (S-06)](#etapa-07--página-web-de-exclusão-de-conta-s-06)
- [Etapa 08 — KDF lento para senhas (S-07)](#etapa-08--kdf-lento-para-senhas-s-07)
- [Etapa 09 — Ajuste de desempenho do login (S-07)](#etapa-09--ajuste-de-desempenho-do-login-s-07)
- [Etapa 10 — PBKDF2 para 10 mil iterações (S-07)](#etapa-10--pbkdf2-para-10-mil-iterações-s-07)
- [Etapa 11 — Sessão persistente no SecureStore (S-20)](#etapa-11--sessão-persistente-no-securestore-s-20)
- [Etapa 12 — Termos de Uso publicados (S-08)](#etapa-12--termos-de-uso-publicados-s-08)
- [Etapa 13 — Política de senha endurecida (S-09)](#etapa-13--política-de-senha-endurecida-s-09)
- [Etapa 14 — Testes de exclusão de conta (S-10)](#etapa-14--testes-de-exclusão-de-conta-s-10)
- [Etapa 15 — Testes de isolamento entre contas (S-11)](#etapa-15--testes-de-isolamento-entre-contas-s-11)
- [Etapa 16 — Auditoria de dependências e SDK 58 (S-12)](#etapa-16--auditoria-de-dependências-e-sdk-58-s-12)
- [Etapa 17 — Revisão de logs (S-13)](#etapa-17--revisão-de-logs-s-13)
- [Etapa 18 — Exportação de backup com arquivos reais (S-14)](#etapa-18--exportação-de-backup-com-arquivos-reais-s-14)
- [Etapa 19 — Atraso progressivo após tentativas de login falhas (S-15)](#etapa-19--atraso-progressivo-após-tentativas-de-login-falhas-s-15)
- [Etapa 20 — Expiração de sessão de conta após 7 dias (S-16)](#etapa-20--expiração-de-sessão-de-conta-após-7-dias-s-16)
- [Etapa 21 — Mapa de dados LGPD formal (S-17)](#etapa-21--mapa-de-dados-lgpd-formal-s-17)
- [Etapa 22 — Retenção e descarte formalizados (S-18)](#etapa-22--retenção-e-descarte-formalizados-s-18)
- [Etapa 23 — Procedimento de resposta a incidentes (S-19)](#etapa-23--procedimento-de-resposta-a-incidentes-s-19)
- [Etapa 24 — Remoção da coluna legada `password` (S-21)](#etapa-24--remoção-da-coluna-legada-password-s-21)
- [Etapa 25 — Avaliação do SQLCipher e decisão de não adotar agora (S-22)](#etapa-25--avaliação-do-sqlcipher-e-decisão-de-não-adotar-agora-s-22)
- [Etapa 26 — Fechamento das pendências pré-lançamento](#etapa-26--fechamento-das-pendências-pré-lançamento)
- [Etapa 27 — Plano de segurança ajustado ao app real](#etapa-27--plano-de-segurança-ajustado-ao-app-real)

---

## Etapa 01 — Drawer lateral, tela Sobre e política publicada

**Período:** dezembro de 2026
**Branch:** `feat/sidebar-drawer`
**Commits:** `531d6f5` (drawer), `21ed6d3` (botão de avaliação), `a0640ed` (correção do botão)
e merge `2b8ef1b`

### 1. O problema

O LiftRank tinha quatro abas fixas (Hoje, Plano, Histórico e Stats), todas de uso frequente.
Faltava um lugar natural para o que é ocasional: conta, suporte e informações do app. Aumentar a
barra inferior com mais itens deixaria a navegação apertada e lenta justamente durante o treino.

### 2. A decisão

Adotamos o modelo de "menu de pausa" dos jogos: as abas continuam no balcão (acesso rápido) e o
drawer guarda o que é usado de vez em quando.

| Onde | O que fica | Frequência |
|---|---|---|
| Barra inferior | Hoje, Plano, Histórico, Stats | Diária |
| Drawer | Conta, Sobre, Privacidade, Feedback | Ocasional |

Decisões que acompanharam:

- **Drawer acima das abas:** `(tabs)/_layout.tsx` passou a ser o Drawer, e
  `(tabs)/(main)/_layout.tsx` mantém o pager e a barra inferior.
- **Telas secundárias em tela cheia:** Sobre abre sem a barra inferior, como uma tela de menu.
- **Sem itens "em breve" no menu:** um menu cheio de funções desabilitadas passa a sensação de
  app incompleto. Por isso o botão de avaliação foi para a tela Sobre, e não para o drawer.
- **Nada de perfil/configurações no MVP:** ficaram para a v2, para não inflar o menu com telas
  vazias.

### 3. O que foi entregue

- **Drawer "menu de pausa":** cabeçalho com avatar do mascote, nome (ou "Convidado"), indicador
  de conta local/modo local, nível e barra de XP reais, recarregados sempre que o menu abre.
- **Atalhos:** Início, Sobre o app, Política de Privacidade, Enviar feedback e Sair/Entrar (com
  confirmação).
- **☰ nas quatro abas:** substituiu a engrenagem da Home; as ações de conta migraram para o
  rodapé do drawer.
- **Tela Sobre:** identidade do app, versão, aviso de dados 100% locais e canais de suporte.
- **Feedback por e-mail:** abre o app de e-mail com assunto e versão preenchidos
  (`contato.liftrank@gmail.com`). Nada é enviado automaticamente.
- **Política de Privacidade:** página web publicada (ver seção 4).
- **Botão "Avaliar o LiftRank":** visível, porém desativado, com a legenda "EM BREVE" (ver
  seção 5).

### 4. Política de Privacidade e GitHub Pages

**O que é o `docs/privacidade.html`.** É uma página web (HTML), não uma tela do app. Explica
quais dados o LiftRank usa, que eles ficam apenas no aparelho, que não há nuvem nem analytics,
como excluir os dados e o contato. O arquivo fica no repositório, dentro de `docs/`.

**O que é o GitHub Pages.** É o serviço gratuito do GitHub que publica arquivos do repositório
como um site estático. Apontando para `main` / `/docs`, o GitHub serve essa pasta como site:

```text
main / docs/privacidade.html
        ↓  GitHub Pages
https://marcooschina.github.io/LiftRank/privacidade.html
```

**Por que isso é necessário.** O Google Play exige uma URL pública de política de privacidade no
cadastro do app, e a App Store também. A mesma URL é usada pelo botão dentro do app e pelo campo
da loja.

**Como foi ativado.** Repositório → **Settings → Pages** → Source: "Deploy from a branch" →
Branch `main`, Folder `/docs` → **Save**. A página ficou no ar em 11/12/2026.

**Manutenção.** Se o app passar a enviar dados (por exemplo, sincronização em nuvem), a política
precisa ser atualizada antes da mudança, porque é ela que vale oficialmente.

### 5. O botão de avaliação

- Fica na tela **Sobre**, no card SUPORTE, entre Feedback e Política de Privacidade.
- Nasceu **desativado e sem ação**, com a legenda "EM BREVE · disponível quando o app for
  publicado".
- **Bug encontrado na validação:** o estado desativado usava texto escuro sobre fundo escuro,
  deixando o rótulo invisível. Correção: texto em cor secundária e borda sutil.
- **Plano para ativar:** instalar `expo-store-review`, chamar `isAvailableAsync()` e
  `requestReview()`, com fallback para a loja. No Android, o pacote já existe
  (`com.heymar.liftrank`); no iOS, faltam o `bundleIdentifier` e o ID da App Store, que só
  existem após a publicação.

### 6. Como foi validado

- `npx tsc --noEmit` — tipos.
- `npx expo lint` — padrões de código.
- `npx jest --ci` — 29/29 testes.
- `npx expo export --platform android` — rotas e imports.
- Teste no aparelho via Expo Go: abrir/fechar o drawer pelo ☰, pela borda, por toque fora e por
  arrasto; voltar do Android fecha o menu sem sair do app; login/cadastro caindo em Hoje;
  convidado × conta; botão desativado na tela Sobre.

### 7. Próximos passos

1. Criar o app no Play Console (`com.heymar.liftrank`) e preencher a ficha da loja.
2. Responder o formulário de Segurança dos dados (dados ficam no dispositivo).
3. Gerar o build de produção (AAB) com EAS.
4. Rodar o teste interno e enviar para revisão.
5. Depois da publicação, ativar o botão de avaliação.

---

## Etapa 02 — Backlog de segurança e backup do Android desativado

**Período:** dezembro de 2026
**Branch:** `chore/atualizar-docs-seguranca`
**Commits:** `ef5fb79` (allowBackup) e merge `8fc85f6`

### 1. O problema

A auditoria de segurança mostrou que o Android copiava os dados do app para o Google Drive por
padrão (`android:allowBackup="true"`), incluindo o banco com e-mail, hash de senha e treinos.
A Política de Privacidade afirma o contrário: que nada sai do aparelho e que não há backup em
nuvem. Além disso, não havia um lugar único que dissesse o que falta em segurança, em que
ordem e por quê.

### 2. A decisão

- **Desativar o backup do sistema** (`android.allowBackup: false`) em vez de reescrever a
  política. Assim a promessa do app continua verdadeira e a exclusão de dados segue definitiva.
- **Criar um backlog** (`backlog_seguranca.md`) com 27 itens em P0–P3, cada um com motivo,
  ação, critério de conclusão e esforço.

### 3. O que foi entregue

- `LiftRankApp/app.json`: `"allowBackup": false`.
- `backlog_seguranca.md`: índice completo, status, próximo item e detalhes dos 27 itens.
- `IDEIAS_seguranca.md`: backup do Android registrado na arquitetura, no checklist e na
  auditoria.
- Este registro.

### 4. Como foi validado

- `npx expo config --type introspect` → `'android:allowBackup': 'false'`.
- `npx expo lint` → sem erros.
- `npx jest --ci` → 29/29.
- `npx tsc --noEmit` → falha **pré-existente** em rotas tipadas
  (`router.replace('/(tabs)')`), registrada para correção separada.
- A flag só vale em build novo; o app já instalado mantém o comportamento antigo até atualizar.

### 5. Próximos passos

1. Corrigir as rotas tipadas (`bugfix/rotas-tipadas`).
2. S-02: exclusão de conta no app.
3. S-03: recuperação de senha com prova de posse.
4. S-04/S-05: política e Segurança dos dados no Play Console.

---

## Etapa 03 — Correção das rotas tipadas

**Período:** dezembro de 2026
**Branch:** `bugfix/rotas-tipadas`
**Commits:** `27adf8a` e merge `ea24602`

### 1. O problema

Depois do refactor do drawer, `npx tsc --noEmit` falhava em quatro pontos
(`login.tsx`, `signup.tsx` e `sobre.tsx`): `router.replace('/(tabs)')` não é uma
rota válida para as rotas tipadas do Expo Router 58. O grupo `(tabs)` tem âncora
em `(main)`, então o caminho público é `/`.

### 2. A decisão

Trocar as quatro chamadas para `router.replace('/')`, sem mexer no código de
navegação nem no layout do drawer.

### 3. O que foi entregue

- `login.tsx` (duas ocorrências), `signup.tsx` e `sobre.tsx` com `router.replace('/')`.
- Validação padrão destravada para as próximas etapas.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 29/29.

### 5. Próximos passos

1. S-02: exclusão de conta no app.
2. S-03: recuperação de senha com prova de posse.

---

## Etapa 04 — Exclusão de conta no app (S-02)

**Período:** dezembro de 2026
**Branch:** `feature/exclusao-conta`
**Commits:** `3ee0cac`

### 1. O problema

O único encerramento de conta era "Sair da conta": os dados continuavam no
aparelho e não havia como o usuário eliminar a própria conta e seus treinos. Isso
contraria o direito de eliminação da LGPD e o requisito de exclusão de conta do
Google Play. Além disso, a cascata `ON DELETE CASCADE` podia não rodar em
instalações já na v5: `PRAGMA foreign_keys = ON` só era executado na primeira
migração e o `PRAGMA` vale por conexão.

### 2. A decisão

- Excluir a conta pelo próprio drawer, com **dupla confirmação** e aviso de perda
  definitiva.
- Usar `DELETE FROM users WHERE id = ?` apoiado nas cascatas do schema (que
  removem `plan`, `sessions`, `sets` e `cardio`).
- Ligar `PRAGMA foreign_keys = ON` em toda abertura do banco, antes da checagem
  de versão.
- Limpar a sessão em memória e remover a chave `liftrank:auth-session` do
  `expo-sqlite/kv-store`.
- **Não bloquear `id = 1`:** o modo convidado não tem linha em `users` (`userId`
  é `null`), e a primeira conta cadastrada recebe `id = 1`; bloqueá-la impediria
  a exclusão justamente de quem mais usa o app com uma única conta. A opção só
  aparece quando há sessão logada.

### 3. O que foi entregue

- `src/db/repo.ts`: `deleteUser(db, userId)` com validação de id, consulta
  parametrizada e tratamento de erros.
- `src/db/migrate.ts`: `PRAGMA foreign_keys = ON` em toda inicialização.
- `src/store/auth-store.ts`: helper `clearAuthSession()` que limpa o estado e
  remove a chave persistida.
- `src/components/app-drawer.tsx`: entrada "Excluir conta" no rodapé quando
  logado, dois `ConfirmDialog` e retorno ao login após a exclusão.
- `src/db/delete-user.test.ts`: 7 testes cobrindo id inválido, SQL parametrizado,
  conta inexistente e erro do banco.
- `backlog_seguranca.md` e `IDEIAS_seguranca.md` atualizados (S-02 concluído).

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 36/36 (7 novos).
- Pendente: conferir o fluxo visual no aparelho em build de teste (EAS).

### 5. Próximos passos

1. S-03: trocar a senha apenas com a senha atual e tornar o "Esqueci minha senha"
   um fluxo honesto (sem recuperação por e-mail).
2. S-04/S-05: atualizar a Política de Privacidade e preencher a Segurança dos
   dados no Play Console.

---

## Etapa 05 — Alteração de senha e recuperação honesta (S-03)

**Período:** dezembro de 2026
**Branch:** `bugfix/recuperacao-senha`
**Commits:** `1fa02d4`

### 1. O problema

A tela "Esqueceu a senha?" trocava a senha só informando o e-mail: em um
aparelho compartilhado, qualquer pessoa podia assumir a conta de outra e ver o
histórico. O app é offline e não envia e-mails, então prometer "recuperação"
era inseguro e desonesto.

### 2. A decisão

- **Trocar senha só autenticado e com a senha atual:** nova tela "Alterar
  senha" no drawer exige a senha atual antes de gravar a nova.
- **Remover `resetPassword` sem credencial** e o teste antigo.
- **Fluxo honesto em "Esqueci minha senha":** explica que não há recuperação
  por e-mail, indica "Alterar senha" para quem está logado, oferece contato
  com o suporte e avisa que limpar os dados/reinstalar apaga todas as contas
  e treinos.
- **Sem botão de apagar conta sem login:** como o app não tem servidor, só o
  e-mail não prova nada; um botão desses permitiria que um terceiro apagasse
  os dados de outra pessoa. O caminho seguro ficou sendo suporte ou limpar os
  dados do app nas configurações do sistema, com aviso claro.
- **Política atualizada** nas seções de armazenamento, senha e exclusão.

### 3. O que foi entregue

- `src/db/repo.ts`: `changePassword(db, userId, senhaAtual, novaSenha)`,
  verificador compartilhado com `loginUser` (inclui conta legada) e remoção de
  `resetPassword`.
- `src/app/(tabs)/alterar-senha.tsx`: tela autenticada com senha atual, nova
  senha, confirmação e redirect para o login sem sessão.
- `src/app/(auth)/forgot-password.tsx`: fluxo explicativo com suporte e
  orientação de recomeço; sem alteração de senha.
- `src/components/app-drawer.tsx` e `(tabs)/_layout.tsx`: entrada "Alterar
  senha" no menu da conta e rota no drawer.
- `src/utils/app-links.ts`: `openSupport()` com assunto de suporte.
- `docs/privacidade.html`: seção 4 atualizada e data de atualização em 16/12/2026.
- `src/db/change-password.test.ts`: 6 testes (substitui o teste de reset).
- Backlog e `IDEIAS_seguranca.md` atualizados (S-03 concluído).

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 42/42.
- Pendente: conferir as telas no aparelho em build de teste (EAS).

### 5. Próximos passos

1. S-04: revisão completa da Política de Privacidade (backup, exportação,
   contato e prazo).
2. S-05: preencher a Segurança dos dados no Play Console.

---

## Etapa 06 — Política de Privacidade revisada (S-04)

**Período:** dezembro de 2026
**Branch:** `chore/revisar-politica-privacidade`
**Commits:** `6b313ae`

### 1. O problema

Depois de S-01, S-02 e S-03, a política publicada ainda não refletia tudo o que
o app fazia: não explicava que o backup automático do Android estava desativado,
não detalhava o que a exclusão de conta apaga, não avisava que os arquivos de
exportação contêm dados pessoais, não definia retenção nem prazo de resposta.
Também precisava ficar coerente com o formulário de Segurança dos dados da Play.

### 2. A decisão

- **Descrever o comportamento real, sem promessas que o app não cumpre:** sem
  recuperação de senha por e-mail, sem nuvem, sem exclusão remota e sem backup
  automático próprio.
- **Explicar o backup do Android:** `allowBackup: false` evita o envio dos dados
  para o backup em nuvem do sistema; o banco SQLite fica na área privada do app
  e não é criptografado separadamente, então a segurança do aparelho importa.
- **Detalhar a exportação manual:** JSON inclui dados da conta e treinos; CSV
  inclui o histórico de séries e cardio; o arquivo sai pelo seletor de
  compartilhamento do Android, sob escolha do usuário. Aviso destacado de que
  contém dados pessoais.
- **Detalhar exclusão de conta:** dupla confirmação; apaga conta, plano,
  sessões, séries e cardio; encerra a sessão; preserva o catálogo de exercícios
  e não afeta outras contas do mesmo aparelho.
- **Canal e prazos:** `contato.liftrank@gmail.com` com resposta em até 5 dias
  úteis; pedidos formais de direitos LGPD seguem os prazos legais (em regra, 15
  dias para confirmação/acesso, prorrogáveis mediante justificativa).
- **Retenção por categoria:** conta/treinos até exclusão, limpeza de dados ou
  desinstalação; arquivos exportados ficam sob controle do usuário; mensagens
  de e-mail apenas pelo tempo necessário ao atendimento e obrigações legais.
- **Direitos da LGPD:** explicar como exercer cada direito diretamente no app e
  quando usar o canal de contato; mencionar o GitHub Pages como hospedagem da
  página.

### 3. O que foi entregue

- `docs/privacidade.html`: revisão completa em 12 seções, mantendo o visual e a
  data de atualização em 16/12/2026.
- `backlog_seguranca.md`: S-04 concluído (`6b313ae`), progresso P0 4/6 e geral
  4/27, próximo item S-05 e registro de mudanças.
- `IDEIAS_seguranca.md`: política revisada, retenção parcialmente definida,
  canal de atendimento com prazo e próximos passos atualizados.
- `HISTORICO.md`: esta Etapa 06 e roteiro de apresentação atualizado.

### 4. Como foi validado

- Estrutura HTML validada (tags balanceadas) via script Node → `HTML_OK`.
- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 42/42.
- Publicação: GitHub Pages atualiza a partir da `main` após o merge; conferir a
  URL pública depois do push.

### 5. Próximos passos

1. S-05: preencher "Segurança dos dados" no Play Console usando as respostas da
   política revisada.
2. S-06: decidir o enquadramento da exclusão de conta e, se necessário, publicar
   o link web de exclusão.
3. Teste manual no aparelho das telas de S-02 e S-03 (pendência registrada).

---

## Etapa 07 — Página web de exclusão de conta (S-06)

**Período:** dezembro de 2026
**Branch:** `chore/pagina-exclusao-conta`
**Commits:** `9801f0a`

### 1. O problema

A Play exige exclusão dentro do app e um link web quando o app permite criar
conta. O LiftRank é offline e já tem exclusão no app desde S-02; o FAQ oficial
pode isentar contas operadas apenas offline, mas o revisor pode não entender a
nuance. Além disso, quem esquece a senha não consegue entrar para excluir a
conta, então a página web precisava explicar o caminho alternativo.

### 2. A decisão

- **Opção (b) do backlog:** publicar uma página web própria de exclusão mesmo
  que a conta offline possa se enquadrar na isenção. O custo é baixo e elimina
  a dependência da interpretação do revisor.
- **Ser honesto sobre o funcionamento offline:** como não há servidor, a página
  não promete exclusão remota; explica o passo a passo no app, o que é apagado
  e que, sem acesso à conta, a saída é limpar os dados do app ou desinstalar
  (apagando todas as contas e treinos do aparelho).
- **Cobrir os detalhes:** modo convidado, o que permanece (catálogo de
  exercícios e outras contas), arquivos JSON/CSV exportados que ficam fora do
  app, retenção de mensagens de e-mail e canal de contato.
- **Linkar na política:** a seção 7 de `docs/privacidade.html` passou a apontar
  para a página de exclusão.

### 3. O que foi entregue

- `docs/excluir-conta.html`: página autônoma no mesmo visual da política, com
  instruções reais do drawer (**Excluir conta** → **Continuar** → **Excluir
  tudo**), aviso de irreversibilidade, alternativa pelo Android, contato
  `contato.liftrank@gmail.com` e link para a política.
- `docs/privacidade.html`: link para a página de exclusão na seção 7.
- `backlog_seguranca.md`: S-06 concluído (`9801f0a`), progresso P0 5/6 e geral
  5/27; S-05 marcado como bloqueado pelo Play Console com as respostas
  preparadas; próximo executável é S-07.
- `IDEIAS_seguranca.md`: URLs, funcionalidades de privacidade atuais, checklist
  e plano incremental atualizados.
- `HISTORICO.md`: esta Etapa 07.

### 4. Como foi validado

- Estrutura HTML de `docs/privacidade.html` e `docs/excluir-conta.html`
  validada (tags balanceadas) → `HTML_OK`.
- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 42/42.
- Publicação: GitHub Pages atualiza a partir da `main` após o merge; URL
  pública conferida depois do push.

### 5. Próximos passos

1. S-05: preencher "Segurança dos dados" no Play Console (bloqueado pelo acesso
   ao Console); as respostas estão preparadas no backlog.
2. Copiar a URL `https://marcooschina.github.io/LiftRank/excluir-conta.html`
   para o formulário de exclusão de conta do Console junto com o S-05.
3. Próximo item executável no repositório: S-07 (KDF lento para senhas).
4. Teste manual no aparelho das telas de S-02 e S-03 (pendência registrada).

---

## Etapa 08 — KDF lento para senhas (S-07)

**Período:** dezembro de 2026
**Branch:** `feature/kdf-senha`
**Commits:** `620670b`

### 1. O problema

As senhas eram armazenadas com SHA-256 + salt (`sha256-salt-v1`). SHA-256 é
rápido por design: se o banco local vazasse, senhas poderiam ser testadas em
escala. O código já versionava o algoritmo em `password_algo`, mas ainda não
havia um KDF lento nem migração automática das contas existentes.

### 2. A decisão

- **PBKDF2-HMAC-SHA256 assíncrono** via `@noble/hashes` (`^2.5.0`, instalado
  com `npx expo install`), compatível com JS/Hermes e sem módulo nativo novo.
- **Custo de 210 mil iterações**, salt de 16 bytes em hex e chave derivada de
  32 bytes (`asyncTick: 10` para não travar a interface). Em benchmark local
  no Node, 100 mil iterações levaram ~143 ms e 210 mil ~315 ms; aumentar o
  custo exige uma nova versão de `PASSWORD_ALGO` para que o rehash aconteça
  no próximo login.
- **Formato novo versionado:** `PASSWORD_ALGO = 'pbkdf2-sha256-v2'`, mantendo
  `LEGACY_PASSWORD_ALGO = 'sha256-salt-v1'` apenas para validar e migrar.
- **Migração transparente:** `loginUser` recalcula o hash com o KDF atual e
  regrava `password_hash`, `password_salt`, `password_algo` e limpa a coluna
  legada `password` quando o login é válido e a conta ainda está em v1 ou em
  texto puro. Senha errada nunca migra; se a gravação da migração falhar, o
  login válido continua funcionando e a próxima tentativa tenta de novo.
- **Rejeição segura:** salt malformado ou algoritmo desconhecido retornam
  `false` na verificação e erro explícito ao gerar hash novo.

### 3. O que foi entregue

- `LiftRankApp/package.json` e `package-lock.json`: dependência
  `@noble/hashes` e `transformIgnorePatterns` do Jest incluindo
  `@noble/hashes` (pacote ESM).
- `LiftRankApp/src/db/password.ts`: PBKDF2 assíncrono, constantes de custo,
  decodificação de salt em hex, compatibilidade com `sha256-salt-v1`,
  validação de formato e comparação em tempo constante.
- `LiftRankApp/src/db/repo.ts`: rehash transparente no `loginUser` para contas
  v1 e texto puro, com proteção para falha de gravação.
- `LiftRankApp/src/db/password.test.ts`: vetor PBKDF2 conferido com
  `node:crypto`, verificação do formato legado, salt/algoritmo inválidos.
- `LiftRankApp/src/db/login-user.test.ts`: testes de migração v1, texto puro,
  conta já atual, senha errada sem migração, falha de gravação e usuário
  inexistente.
- `backlog_seguranca.md`: S-07 concluído (`620670b`), P1 1/8 e geral 6/27;
  próximo executável é S-08.
- `IDEIAS_seguranca.md`: hash atual e checklist atualizados.
- `HISTORICO.md`: esta Etapa 08.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 52/52 (5 suites).
- Vetor PBKDF2 validado contra `node:crypto.pbkdf2Sync`; migração legada
  coberta por testes unitários.
- **Pendência manual:** testar visualmente no aparelho/Expo Go o login de uma
  conta existente (migração) e o tempo de resposta do KDF; nenhuma alteração
  visual de tela foi feita.

### 5. Próximos passos

1. S-05: preencher "Segurança dos dados" no Play Console (bloqueado pelo acesso
   ao Console); as respostas estão preparadas no backlog.
2. Próximo item executável no repositório: S-08 (publicar Termos de Uso).
3. Teste manual no aparelho: login com conta existente (S-07) e telas de
   S-02/S-03 (pendências registradas).

---

## Etapa 09 — Ajuste de desempenho do login (S-07)

**Período:** dezembro de 2026
**Branch:** `fix/desempenho-login`
**Commits:** `9153fc1`

### 1. O problema

Depois da Etapa 08, o login passou a demorar demais no aparelho. O custo de
210 mil iterações do PBKDF2 roda em JS/Hermes (o `expo-crypto` do SDK 58 não
tem PBKDF2 nativo), e `asyncTick: 10` devolvia o controle à interface muitas
vezes. Além disso, as telas de login e cadastro não tinham estado de
carregamento: um toque repetido no botão podia iniciar outro login e outro
cálculo de KDF antes do primeiro terminar.

### 2. A decisão

- **Novo custo versionado:** `PASSWORD_ALGO = 'pbkdf2-sha256-v3'` com
  **50.000 iterações** e `asyncTick: 50`, reduzindo o tempo sem perder o
  versionamento transparente.
- **Compatibilidade preservada:** `LEGACY_PBKDF2_ALGO = 'pbkdf2-sha256-v2'`
  (210 mil iterações) continua sendo verificado; contas v2, v1 ou em texto
  puro migram para v3 no próximo login. Se a gravação falhar, o login válido
  continua funcionando.
- **Equilíbrio assumido:** 50 mil iterações é abaixo da recomendação OWASP
  para servidores, mas é um KDF lento de verdade para um app local/offline
  cujo cálculo é todo em JS. Um KDF nativo no futuro permitirá subir o custo
  criando outra versão de `PASSWORD_ALGO`.
- **Feedback e proteção contra toque duplo:** login e cadastro ganharam
  estado de carregamento (`ENTRANDO...` / `CADASTRANDO...`) e botão
  desabilitado durante a operação.

### 3. O que foi entregue

- `LiftRankApp/src/db/password.ts`: v3 com 50 mil iterações, `asyncTick: 50`
  e verificação de v2 (210 mil), v1 e formato legado.
- `LiftRankApp/src/app/(auth)/login.tsx` e `signup.tsx`: estado de
  carregamento, guarda contra toques repetidos e botão desabilitado.
- `LiftRankApp/src/db/password.test.ts` e `login-user.test.ts`: vetor v2,
  migração de v2 para v3 e casos existentes ajustados.
- `backlog_seguranca.md` e `IDEIAS_seguranca.md`: S-07 atualizado para v3,
  compatibilidade v2 e contagem de 54 testes.
- `HISTORICO.md`: esta Etapa 09.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 54/54 (5 suites).
- **Pendência manual:** confirmar no aparelho/Expo Go o tempo de login e a
  migração de uma conta já existente (v2 ou anterior).

### 5. Próximos passos

1. Validar visualmente no aparelho o login após o ajuste.
2. S-05: Play Console (bloqueado pelo acesso); respostas prontas no backlog.
3. Próximo item executável: S-08 (Termos de Uso).

---

## Etapa 10 — PBKDF2 para 10 mil iterações (S-07)

**Período:** dezembro de 2026
**Branch:** `fix/pbkdf2-10k`
**Commits:** `8a458b9`

### 1. O problema

Mesmo depois da Etapa 09, o segundo login (já em v3) continuava demorando
demais no aparelho. O custo de 50 mil iterações ainda era alto em JS/Hermes,
já que o `expo-crypto` do SDK 58 não tem PBKDF2 nativo.

### 2. A decisão

- **Reduzir o custo para 10.000 iterações** em uma nova versão:
  `PASSWORD_ALGO = 'pbkdf2-sha256-v4'`, mantendo `asyncTick: 50`.
- **Manter compatibilidade:** v3 (50 mil), v2 (210 mil), `sha256-salt-v1` e
  texto puro continuam sendo verificados e migram para v4 no login.
- **Assumir o trade-off:** 10 mil iterações é mais fraco que 50 mil e fica
  abaixo da recomendação OWASP, mas ainda é um KDF lento com salt e muito
  melhor que SHA-256 puro. Para um app offline de treino, prioriza-se o login
  utilizável. Um KDF nativo no futuro permite subir o custo com nova versão.
- **Custo financeiro:** zero; nada muda em relação a servidor, rede ou
  dependências pagas.

### 3. O que foi entregue

- `LiftRankApp/src/db/password.ts`: v4 com 10 mil iterações; constantes
  separadas para os custos legados v3 (50 mil) e v2 (210 mil).
- `LiftRankApp/src/db/password.test.ts`: vetor v4 e verificação dos formatos
  v3 e v2.
- `LiftRankApp/src/db/login-user.test.ts`: migração v3 → v4 além dos casos
  v2, v1, texto puro, algoritmo atual, senha errada e falha de gravação.
- `backlog_seguranca.md` e `IDEIAS_seguranca.md`: S-07 atualizado para v4 e
  10 mil iterações; contagem de 56 testes.
- `HISTORICO.md`: esta Etapa 10.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 56/56 (5 suites).
- **Pendência manual:** confirmar no aparelho/Expo Go o tempo do login
  normal e a migração de uma conta existente (v3 ou anterior).

### 5. Próximos passos

1. Validar visualmente no aparelho o login após o ajuste.
2. S-05: Play Console (bloqueado pelo acesso); respostas prontas no backlog.
3. Próximo item executável: S-08 (Termos de Uso).

---

## Etapa 11 — Sessão persistente no SecureStore (S-20)

**Período:** dezembro de 2026
**Branch:** `feature/persistencia-sessao`
**Commits:** `135a579` (código) + commit de documentação

### 1. O problema

A sessão era gravada pelo `zustand/middleware/persist` no
`expo-sqlite/kv-store` (SQLite sem criptografia), incluindo nome e e-mail, e
não havia estado de carregamento explícito. Na abertura, as rotas não eram
protegidas por sessão e a splash escondia apenas quando as fontes
carregavam; logout e exclusão não aguardavam a remoção da sessão. O LiftRank é
local: não há backend, tokens, refresh nem expiração.

### 2. A decisão

- **SecureStore:** instalar `expo-secure-store` (`~58.0.4`) via
  `npx expo install` e registrar o plugin no `app.json`.
- **Registro mínimo e versionado:** conta
  `{ version: 1, mode: 'account', userId }`; convidado
  `{ version: 1, mode: 'guest' }`. Nenhuma senha, hash, nome, e-mail ou token
  no armazenamento persistido; nome/e-mail vêm do SQLite após validar o
  `userId` com `getUserById`.
- **Persistência sempre ativa** para conta e convidado, sem checkbox; na web
  (sem SecureStore), o mesmo registro mínimo usa o `kv-store`.
- **Migração:** ler uma vez `liftrank:auth-session` do `kv-store`, validar a
  conta no SQLite, gravar no SecureStore e remover a chave antiga; registros
  inválidos são descartados.
- **Restauração única:** `restoreAuthSession` idempotente com promessa
  compartilhada; a splash permanece até fontes + SQLite + validação; falha de
  leitura/validação ou conta inexistente leva ao login.
- **Sem simular backend:** não há tokens, refresh ou expiração. S-16
  (expiração/biometria) e S-23 (backend/RLS) continuam pendentes.

### 3. O que foi entregue

- `LiftRankApp/package.json`, `LiftRankApp/package-lock.json` e
  `LiftRankApp/app.json`: `expo-secure-store` e plugin.
- `LiftRankApp/src/store/auth-store.ts`: store explícito, parsers,
  restauração/migração, `signIn`, `enterGuestMode` e `signOut`.
- `LiftRankApp/src/db/repo.ts`: `getUserById`.
- `LiftRankApp/src/app/_layout.tsx`: `SessionGate`, splash, `Stack.Protected`
  e remontagem por sessão.
- `LiftRankApp/src/app/(auth)/login.tsx`, `signup.tsx`,
  `src/components/app-drawer.tsx` e `src/app/(tabs)/(main)/stats.tsx`: fluxos
  aguardam as ações de sessão.
- `LiftRankApp/src/store/auth-store.test.ts` (16 casos) e
  `LiftRankApp/src/db/repo.test.ts` (6 casos de `getUserById`): 22 casos novos.
- `backlog_seguranca.md` (S-20 concluído, progresso 7/27 e P2 1/8),
  `IDEIAS_seguranca.md` e `backlog_mvp.md`: documentação coerente com o app
  real.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 78/78 (6 suites).
- **Pendências manuais no aparelho/Expo Go:** login → fechar app → reabrir
  logado; reiniciar o celular; logout → login; troca de conta sem resíduos;
  modo convidado persistente; splash sem piscar o login. Falha de internet
  não se aplica à restauração local; falhas de SecureStore/SQLite e conta
  inexistente foram cobertas em testes.

### 5. Próximos passos

1. Validar os cenários acima no aparelho/Expo Go.
2. S-05: Play Console (bloqueado); S-08 (Termos de Uso) é o próximo
   executável, seguido de S-09.
3. S-16 (expiração/biometria) e S-23 (backend/RLS) permanecem futuros; nada
   de tokens/refresh simulados.

---

## Etapa 12 — Termos de Uso publicados (S-08)

**Período:** dezembro de 2026
**Branch:** `feature/termos-de-uso`
**Commits:** `f9c89e7` (código e página) + commit de documentação

### 1. O problema

O app já tinha Política de Privacidade e página de exclusão de conta, mas não
tinha Termos de Uso. Faltava deixar explícitas as regras de uso, os limites de
responsabilidade e que XP, níveis e conquistas são gamificação, não medida
clínica. O item S-08 do backlog era o próximo executável depois do S-20.

### 2. A decisão

- **Página estática no GitHub Pages:** criar `docs/termos.html` no mesmo
  visual e estrutura de `docs/privacidade.html`, sem depender do app.
- **Conteúdo fiel ao app real:** app local/offline, modo convidado, conta
  local sem recuperação de senha por e-mail, exportação manual sob
  responsabilidade do usuário, exclusão definitiva, ausência de backend,
  nuvem, anúncios, analytics e pagamentos nesta versão.
- **Saúde e gamificação:** o LiftRank é diário de treinos; não substitui
  orientação profissional e o uso de cargas/equipamentos é responsabilidade
  do usuário.
- **Direitos preservados:** a limitação de responsabilidade não afasta o
  Código de Defesa do Consumidor nem a LGPD.
- **Acesso pelo app:** constante `TERMS_URL` e função `openTermsOfUse()` em
  `src/utils/app-links.ts`; botão **TERMOS DE USO** na tela Sobre e link no
  rodapé da Política de Privacidade.

### 3. O que foi entregue

- `docs/termos.html`: Termos de Uso em 11 seções, com links para a Política
  de Privacidade e para a página de exclusão de conta.
- `docs/privacidade.html`: link para os Termos no rodapé.
- `LiftRankApp/src/utils/app-links.ts`: `TERMS_URL` e `openTermsOfUse()`.
- `LiftRankApp/src/app/(tabs)/sobre.tsx`: botão **TERMOS DE USO** ao lado da
  Política de Privacidade, com tratamento de erro em `__DEV__`.
- `backlog_seguranca.md` (S-08 concluído, progresso 8/27 e P1 2/8, próximo
  executável S-09) e `IDEIAS_seguranca.md`: documentação coerente com o app.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 78/78 (6 suites).
- HTML de `docs/termos.html` e `docs/privacidade.html` validado (tags
  balanceadas).
- **Pendência manual:** após o push, conferir a URL
  `https://marcooschina.github.io/LiftRank/termos.html` no navegador e o
  botão **TERMOS DE USO** no aparelho/Expo Go.

### 5. Próximos passos

1. Conferir a página publicada e o botão no aparelho.
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-09 (endurecer a política de senha), seguido de
   S-10 (testes de exclusão de conta) e S-11 (isolamento entre contas).

---

## Etapa 13 — Política de senha endurecida (S-09)

**Período:** dezembro de 2026
**Branch:** `feature/politica-senha`
**Commits:** `ff7795e` (código e testes) + commit de documentação

### 1. O problema

O cadastro aceitava qualquer senha não vazia e a troca de senha aceitava
apenas 6 caracteres. Faltava uma política mínima centralizada para reduzir
senhas fracas. O reset local sem prova de posse já havia sido removido no
S-03, então a política se aplica ao cadastro e à alteração de senha, sem
bloquear contas antigas.

### 2. A decisão

- **Mínimo de 8 caracteres:** `PASSWORD_MIN_LENGTH = 8` e
  `validatePassword()` centralizados em `src/db/password.ts`.
- **Bloqueio de senhas comuns/óbvias:** lista em português/inglês, repetição
  de um único caractere e sequências óbvias (dígitos, alfabeto e teclado,
  também invertidas).
- **Cadastro e troca:** `registerUser` e `changePassword` validam antes de
  acessar o banco; as telas usam a mesma função e mostram “Mínimo 8
  caracteres”.
- **Login preservado:** `loginUser` não aplica a política para não bloquear
  contas legadas com senha curta; elas continuam entrando e migram de hash no
  próximo login.
- **Documentos públicos:** Política de Privacidade e Termos de Uso passam a
  informar o mínimo de 8 caracteres e o bloqueio de senhas óbvias, mantendo a
  data de atualização em 21/12/2026.

### 3. O que foi entregue

- `LiftRankApp/src/db/password.ts`: `PASSWORD_MIN_LENGTH`, lista de senhas
  comuns, sequências óbvias e `validatePassword()`.
- `LiftRankApp/src/db/repo.ts`: validação em `registerUser` e
  `changePassword`.
- `LiftRankApp/src/app/(auth)/signup.tsx` e
  `LiftRankApp/src/app/(tabs)/alterar-senha.tsx`: validação compartilhada e
  placeholder atualizado.
- `LiftRankApp/src/db/password-policy.test.ts` e `register-user.test.ts`
  (novos); casos adicionados em `change-password.test.ts` e
  `login-user.test.ts`.
- `docs/privacidade.html` e `docs/termos.html`: política de senha
  documentada.
- `backlog_seguranca.md` (S-09 concluído, progresso 9/27 e P1 3/8, próximo
  executável S-10), `IDEIAS_seguranca.md`, `backlog_mvp.md` (descrição do
  T7.2 corrigida) e este histórico.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 103/103 (8 suites).
- **Pendência manual:** validar no aparelho/Expo Go a recusa de senha
  curta/óbvia no cadastro e na troca, e o login de conta antiga com senha
  curta.

### 5. Próximos passos

1. Validar os fluxos de senha no aparelho/Expo Go.
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-10 (testes de exclusão de conta), seguido de
   S-11 (isolamento entre contas).

---

## Etapa 14 — Testes de exclusão de conta (S-10)

**Período:** dezembro de 2026
**Branch:** `feature/testes-exclusao-conta`
**Commits:** `8b15b32` (código e testes) + commit de documentação

### 1. O problema

Os testes de `deleteUser` usavam banco mockado: confirmavam apenas o
`DELETE FROM users WHERE id = ?`, sem provar que o SQLite real removia
`plan`, `sessions`, `sets` e `cardio` em cascata, que outra conta permanecia
intacta ou que a sessão era limpa no fluxo do drawer.

### 2. A decisão

- **Teste de integração com SQLite real:** usar `node:sqlite` em memória no
  Jest, com adaptador mínimo para a API assíncrona do `expo-sqlite` e schema
  v5 criado por `migrateDbIfNeeded` (incluindo `PRAGMA foreign_keys = ON`).
- **Fluxo testável:** extrair `deleteAccount(db, userId)` para
  `src/utils/account-deletion.ts`, que chama `deleteUser` e só então
  `signOut()`; o drawer passou a usar esse helper.
- **Cobertura:** duas contas com plano, sessão, séries e cardio; exclusão de
  uma; verificação de cascata, ausência de linhas órfãs, preservação da outra
  conta e do catálogo, limpeza da sessão e manutenção da sessão em caso de
  falha.

### 3. O que foi entregue

- `LiftRankApp/src/utils/account-deletion.ts`: helper `deleteAccount`
  (exclusão + limpeza de sessão).
- `LiftRankApp/src/components/app-drawer.tsx`: fluxo de exclusão usando o
  helper.
- `LiftRankApp/src/utils/account-deletion.test.ts`: dois casos de integração
  com SQLite real.
- `backlog_seguranca.md` (S-10 concluído, progresso 10/27 e P1 4/8, próximo
  executável S-11), `IDEIAS_seguranca.md` e este histórico.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 105/105 (9 suites).
- **Pendência manual:** validar no aparelho/Expo Go a exclusão de conta pelo
  drawer (dupla confirmação, retorno ao login e preservação de outra conta no
  mesmo aparelho).

### 5. Próximos passos

1. Validar o fluxo de exclusão no aparelho/Expo Go.
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-11 (testes de isolamento entre contas), seguido
   de S-12 (auditoria de dependências).

---

## Etapa 15 — Testes de isolamento entre contas (S-11)

**Período:** dezembro de 2026
**Branch:** `feature/testes-isolamento-contas`
**Commits:** `6df701b` (testes e helper) + commit de documentação

### 1. O problema

As consultas SQLite filtram por `user_id`, mas não havia um teste específico
garantindo que uma conta não lê nem altera os dados de outra. O teste de
exclusão do S-10 também tinha o próprio adaptador de SQLite, que seria
duplicado nos novos testes.

### 2. A decisão

- **Helper compartilhado de banco de teste:** extrair para
  `src/test-utils/sqlite.ts` o adaptador mínimo da API assíncrona do
  `expo-sqlite` sobre o SQLite real do Node (`node:sqlite`), com
  `createTestDb`, `countRows`, `insertTestUser` e suporte a transações.
- **Refatorar o teste do S-10:** `account-deletion.test.ts` passou a usar o
  helper, sem duplicar o adaptador.
- **Teste de integração de isolamento:** `src/db/account-isolation.test.ts`
  cria o schema v5 com `migrateDbIfNeeded` em memória e cobre leitura e
  escrita entre duas contas, o usuário padrão (`user_id = 1`) e uma conta
  vazia.
- **Escritas incluídas:** além das consultas, os testes exercitam
  `addToPlan`, `addSet`, `addCardio`, `savePlanChanges` e `deleteSession`
  para provar que uma conta não altera nem apaga dados da outra.

### 3. O que foi entregue

- `LiftRankApp/src/test-utils/sqlite.ts`: adaptador compartilhado para testes
  de integração com SQLite real.
- `LiftRankApp/src/utils/account-deletion.test.ts`: refatorado para usar o
  helper.
- `LiftRankApp/src/db/account-isolation.test.ts`: dois testes de integração
  com SQLite real:
  - isolamento de plano, séries, cardio, sessões, último set, progressão,
    estatísticas, volume diário e resumo semanal entre duas contas, incluindo
    chamadas sem `userId` (usuário padrão) e escritas que não afetam a outra
    conta;
  - conta vazia sem vazamento de dados de uma conta com registros.
- `backlog_seguranca.md` (S-11 concluído, progresso 11/27 e P1 5/8, próximo
  executável S-12), `IDEIAS_seguranca.md` e este histórico.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 107/107 (10 suites).
- **Pendência manual:** validar no aparelho/Expo Go a troca entre duas contas
  na interface e a ausência de dados cruzados entre elas, junto com a
  validação manual do fluxo de exclusão do S-10.

### 5. Próximos passos

1. Validar no aparelho/Expo Go a troca de contas e o fluxo de exclusão.
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-12 (auditoria de dependências), seguido de
   S-13 (revisão de logs).

---

## Etapa 16 — Auditoria de dependências e SDK 58 (S-12)

**Período:** dezembro de 2026
**Branch:** `chore/auditoria-dependencias`
**Commits:** `022f3c5` (dependências) + commit de documentação

### 1. O problema

O `npx expo-doctor` acusava 21 pacotes desalinhados do SDK 58, havia
dependentes diretos sem uso e o `npm audit` listava 47 alertas, incluindo
uma vulnerabilidade crítica (`cross-spawn`). Ferramentas de teste (`jest`,
`jest-expo` e `@types/jest`) estavam em `dependencies`, indo para o bundle
de produção sem necessidade.

### 2. A decisão

- **Alinhar o SDK 58:** rodar `npx expo install --fix`, que atualizou 18
  pacotes (`expo ~58.1.4`, `expo-router ~58.1.1`, `react-native 0.88.2`,
  `react-native-worklets 0.13.3` etc.) e adicionou os plugins `expo-sqlite`
  e `expo-status-bar` em `app.json`.
- **Remover pacotes sem uso:** `@expo/ui`, `expo-auth-session`,
  `expo-device`, `expo-glass-effect` e `expo-system-ui` não eram importados
  pelo app e foram desinstalados.
- **Mover ferramentas de teste:** `jest`, `jest-expo` e `@types/jest`
  passaram para `devDependencies`.
- **Corrigir o que é seguro:** `npm audit fix` resolveu o alerta crítico
  (`cross-spawn`) e as correções compatíveis.
- **Aceitar o risco residual:** as correções restantes sugeridas pelo
  `npm audit` exigiriam downgrade quebra-galho (`expo@52`, `jest@30.4.2`,
  `jest-expo@47`). Restam 35 alertas (19 moderados, 16 altos, 0 críticos),
  sendo 14 em `--omit=dev` (2 moderados, 12 altos), todos na cadeia de
  build/config do Expo (`@expo/cli`, `@expo/config-plugins`,
  `xcode`/`plist` etc.); os demais estão em ferramentas de teste
  (`parse5`/`jsdom` via `jest-expo`) e lint/test (`glob`/`minimatch`). O
  risco foi aceito e deve ser monitorado a cada atualização do SDK.

### 3. O que foi entregue

- `LiftRankApp/package.json` e `LiftRankApp/package-lock.json`: SDK 58
  alinhado, pacotes sem uso removidos e ferramentas de teste em
  `devDependencies`.
- `LiftRankApp/app.json`: plugins `expo-sqlite` e `expo-status-bar`.
- `backlog_seguranca.md` (S-12 concluído, progresso 12/27 e P1 6/8, próximo
  executável S-13), `IDEIAS_seguranca.md` e este histórico.

### 4. Como foi validado

- `npx expo-doctor` → 20/20 checks passed.
- `npx expo install --check` → dependências atualizadas.
- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 107/107 (10 suites).
- `npx expo export --platform android` → passou.
- `npm audit` → 0 críticas, 35 residuais (19 moderados, 16 altos); 14 em
  `--omit=dev` na cadeia de build/config do Expo.
- **Observação:** `npx expo export --platform web` falha em
  `expo-sqlite/web/worker.ts` (wasm); a validação histórica usa Android.
- **Pendência manual:** validar o app no aparelho/Expo Go e gerar um build
  EAS após o upgrade do SDK 58.

### 5. Próximos passos

1. Validar no aparelho/Expo Go e no build EAS o app após o upgrade do SDK 58.
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-13 (revisão de logs), seguido de S-14
   (revisão da exportação de backup).

---

## Etapa 17 — Revisão de logs (S-13)

**Período:** dezembro de 2026
**Branch:** `chore/revisao-logs`
**Commits:** commit de documentação (revisão sem alteração de código)

### 1. O problema

Logs de produção ou com dados sensíveis (e-mail, senha, hash, salt, sessão
ou conteúdo de treino) vazariam informações no logcat/console do aparelho.
Era preciso confirmar que o app não registra esses dados e que todo log
some no build de produção.

### 2. A decisão

- **Revisar todas as chamadas `console.*` do app:** foram encontradas 21 em
  `LiftRankApp/src`.
- **Manter o padrão existente:** 19 já usavam `if (__DEV__) console.warn(...)`
  e as outras 2 ficam em `logSchemaDiagnostics` (`src/db/migrate.ts`), que
  retorna cedo quando `!__DEV__` e imprime apenas DDL do schema e booleanos
  de constraints legadas.
- **Sem alteração de código:** os argumentos dos logs são objetos de erro de
  SQLite/SecureStore/Expo ou `result.error` da exclusão de conta; nenhum
  imprime e-mail, senha, hash, salt, sessão ou conteúdo de treino.
- **Script de desenvolvimento:** `LiftRankApp/scripts/reset-project.js` usa
  `console.log`, mas não faz parte do bundle do app.

### 3. O que foi entregue

- Revisão registrada em `backlog_seguranca.md` (S-13 concluído, progresso
  13/27 e P1 7/8, próximo executável S-14), `IDEIAS_seguranca.md` e neste
  histórico.
- Nenhuma alteração de código foi necessária.

### 4. Como foi validado

- Revisão manual de todas as ocorrências de `console.*` e `__DEV__` em
  `LiftRankApp/src`.
- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 107/107 (10 suites).

### 5. Próximos passos

1. Validar no aparelho/Expo Go e no build EAS o app após o upgrade do SDK 58.
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-14 (revisão da exportação de backup), seguido
   dos itens P2.

---

## Etapa 18 — Exportação de backup com arquivos reais (S-14)

**Período:** dezembro de 2026
**Branch:** `feature/exportacao-backup`
**Commits:** `e81f7de` (código) + commit de documentação

### 1. O problema

A exportação na tela Stats usava `Share.share({ title, message })` com o
JSON/CSV como texto puro. Não havia aviso de que o backup inclui nome e
e-mail nem nome de arquivo real com extensão; o usuário podia compartilhar
dados pessoais sem perceber, e o destino recebia texto em vez de um arquivo.

### 2. A decisão

- **Avisar antes de exportar:** a tela Stats exibe um `ConfirmDialog` com
  título específico, nome do arquivo e aviso de que o conteúdo contém dados
  pessoais e, depois de salvo/enviado, fica fora do controle do LiftRank.
- **Gerar arquivo real com nome claro:** `expo-file-system` (`File` e
  `Paths.cache`) + `expo-sharing` (`shareAsync`) em
  `src/utils/export-files.ts`, com `liftrank-backup-AAAA-MM-DD.json`
  (`application/json`) e `liftrank-historico-AAAA-MM-DD.csv` (`text/csv`),
  usando a data local.
- **Cópia temporária no cache privado:** `file.create({ overwrite: true })`,
  `file.write(content)` e `shareAsync`; o arquivo permanece no cache (pode
  ser apagado pelo sistema e é sobrescrito na próxima exportação do mesmo
  tipo no mesmo dia) para não quebrar o destino que ainda pode estar lendo.
- **Erros e duplicidade:** falha mostra alerta na tela, com log apenas em
  `__DEV__`; botões ficam desabilitados e uma ref evita exportações
  simultâneas.
- **Política:** seção 4 de `docs/privacidade.html` atualizada com o aviso no
  app, os nomes dos arquivos, a cópia temporária no cache privado e a data
  de atualização (22/12/2026).

### 3. O que foi entregue

- `LiftRankApp/src/utils/export-files.ts`: `buildExportFileName` e
  `shareExportFile`.
- `LiftRankApp/src/utils/export-files.test.ts`: 7 testes com mocks de
  `expo-file-system` e `expo-sharing`.
- `LiftRankApp/src/app/(tabs)/(main)/stats.tsx`: `ConfirmDialog`, exportação
  via arquivo, alerta de erro e bloqueio de duplicidade.
- `LiftRankApp/package.json`, `package-lock.json` e `app.json`:
  `expo-file-system ~58.0.18`, `expo-sharing ~58.0.24` e plugin
  `expo-sharing`.
- `docs/privacidade.html`: seção 4 e data de atualização.
- `backlog_seguranca.md` (S-14 concluído, progresso 14/27 e P1 8/8, próximo
  executável S-15), `IDEIAS_seguranca.md` e este histórico.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 114/114 (11 suites).
- `npx expo-doctor` → 20/20 checks passed.
- `npx expo install --check` → dependências atualizadas.
- `npx expo export --platform android` → passou.
- `npm audit` → 0 críticas, 36 residuais (19 moderados, 17 altos); 15 em
  `--omit=dev` (2 moderados, 13 altos). O novo alerta é `expo-sharing` na
  mesma cadeia `@expo/config-plugins` do Expo já aceita e monitorada no
  S-12.
- **Pendência manual:** validar no aparelho/Expo Go o aviso, os nomes dos
  arquivos e o compartilhamento.

### 5. Próximos passos

1. Validar no aparelho/Expo Go o aviso, os nomes dos arquivos e o
   compartilhamento, além das pendências manuais anteriores (S-20, S-07,
   S-08, S-09, S-10, S-11, S-12).
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-15 (atraso progressivo após tentativas
   falhas), seguido de S-16 (expiração de sessão ou bloqueio biométrico).

---

## Etapa 19 — Atraso progressivo após tentativas de login falhas (S-15)

**Período:** dezembro de 2026
**Branch:** `feature/atraso-tentativas-login`
**Commits:** `a373d50` (código) + commit de documentação

### 1. O problema

O login local não limitava tentativas erradas: em um aparelho compartilhado,
alguém podia testar senhas repetidamente sem nenhuma espera. O risco real
continua sendo o arquivo do banco (o app é offline), mas o atraso progressivo
dificulta a curiosidade e o teste manual de senhas na tela.

### 2. A decisão

- **Contador em memória/`kv-store`:** `src/utils/login-throttle.ts` guarda
  `failures` e `blockedUntil` em `liftrank.login-attempts.v1` (sem senha nem
  e-mail), com fallback em memória se o `kv-store` falhar; registro ausente ou
  inválido volta ao estado zerado.
- **Atraso crescente com teto:** só começa depois de 5 falhas seguidas —
  5ª → 5 s, 6ª → 10 s, 7ª → 20 s e 8ª em diante → 30 s — sem bloqueio
  permanente. O contador só zera em login bem-sucedido e é global do aparelho
  (não por e-mail), para não revelar se uma conta existe.
- **Contagem regressiva na tela:** a tela de login mostra "Muitas tentativas.
  Tente novamente em Xs.", desabilita o botão ("AGUARDE (Xs)"), impede novas
  chamadas a `loginUser` durante a espera e restaura o cooldown ao reabrir a
  tela.
- **Política:** seção 6 de `docs/privacidade.html` atualizada com o atraso
  progressivo, o contador local e a ausência de bloqueio permanente (data
  22/12/2026).

### 3. O que foi entregue

- `LiftRankApp/src/utils/login-throttle.ts`: `parseLoginAttemptState`,
  `getLoginDelayMs`, `getLoginThrottleState`, `getLoginRemainingDelayMs`,
  `recordFailedLoginAttempt` e `resetLoginAttempts`.
- `LiftRankApp/src/utils/login-throttle.test.ts`: 6 testes com mock do
  `kv-store` cobrindo atraso crescente/teto, contagem e persistência, tempo
  restante, reset, registro corrompido/ausente e fallback em memória.
- `LiftRankApp/src/app/(auth)/login.tsx`: integração do cooldown, contagem
  regressiva, bloqueio do botão, registro de falhas e reset no sucesso.
- `docs/privacidade.html`: seção 6.
- `backlog_seguranca.md` (S-15 concluído, progresso 15/27 e P2 2/8, próximo
  executável S-16), `IDEIAS_seguranca.md` e este histórico.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 120/120 (12 suites).
- `npx expo-doctor` → 20/20 checks passed.
- `npx expo install --check` → dependências atualizadas.
- `npx expo export --platform android` → passou.
- **Pendência manual:** validar no aparelho/Expo Go o atraso progressivo e a
  contagem regressiva no login.

### 5. Próximos passos

1. Validar no aparelho/Expo Go o atraso progressivo e a contagem regressiva,
   além das pendências manuais anteriores (S-20, S-07, S-08, S-09, S-10,
   S-11, S-12, S-14).
2. S-05: Play Console (bloqueado pelo acesso).
3. Próximo item executável: S-16 (expiração de sessão ou bloqueio
   biométrico), seguido de S-17 (mapa de dados LGPD formal).

---

## Etapa 20 — Expiração de sessão de conta após 7 dias (S-16)

**Período:** dezembro de 2026
**Branch:** `feature/expiracao-sessao`
**Commits:** `15f9e19` (deps) + `af90219` (código) + commit de documentação

### 1. O problema

A sessão de conta ficava salva no SecureStore e o app reabria logado para
sempre. Não há token nem backend, mas a tela mostra dados pessoais (nome,
e-mail, treinos e histórico); em um aparelho compartilhado, bastava abrir o
app para ver tudo. Havia também desalinhamento de patches do SDK 58 acusado
pelo `expo-doctor`.

### 2. A decisão

- **Opção escolhida:** expirar a sessão de conta após **7 dias sem uso**, sem
  biometria/PIN por enquanto (não adicionar `expo-local-authentication`). O
  modo convidado não tem senha e não expira.
- **Registro mínimo:** o registro de conta no SecureStore continua
  `version: 1`, `mode: 'account'`, `userId`, agora com `lastActiveAt` (epoch
  ms do último uso, sem nome/e-mail/senha). Sessões antigas sem esse campo
  continuam válidas e são migradas com o horário atual no próximo uso.
- **Limite:** `SESSION_IDLE_TIMEOUT_MS` (7 dias em ms) e
  `isAccountSessionExpired(lastActiveAt, now)`: expira quando
  `now - lastActiveAt >= 7 dias`; restauração expirada remove a sessão e volta
  ao login sem consultar o banco; dentro do prazo, renova o último uso.
- **Ciclo de vida:** ao ir para segundo plano, `touchAuthSession` atualiza o
  último uso; ao voltar para o primeiro plano, `checkAuthSessionExpiry`
  encerra a sessão (via `signOut`) se expirou ou renova o horário. Ligado ao
  `AppState` em `src/app/_layout.tsx`, só enquanto `status === 'authenticated'`.
- **Sem backend:** a expiração é local; não simula tokens, refresh ou
  expiração remota.
- **Dependências:** `npx expo install --fix` alinhou patches do SDK 58
  (`expo ~58.1.5`, `expo-linking ~58.0.18`, `expo-router ~58.1.2`,
  `expo-sharing ~58.0.25`, `expo-splash-screen ~58.0.16`,
  `expo-sqlite ~58.0.20`, `jest-expo ~58.0.18`) e devolveu `expo-doctor`
  20/20.
- **Política:** seção 3 de `docs/privacidade.html` ganhou o parágrafo sobre o
  registro mínimo (identificador local + último uso), a expiração em 7 dias e
  o convidado sem expiração; data atualizada para 28/12/2026.

### 3. O que foi entregue

- `LiftRankApp/src/store/auth-store.ts`: `SESSION_IDLE_TIMEOUT_MS`,
  `isAccountSessionExpired`, `lastActiveAt` no registro de conta,
  `touchAuthSession` e `checkAuthSessionExpiry`; restauração com expiração e
  migração de sessão antiga.
- `LiftRankApp/src/store/auth-store.test.ts`: 25 testes no arquivo (9 novos),
  cobrindo gravação de `lastActiveAt`, renovação dentro do prazo, expiração no
  limite de 7 dias, sessão antiga sem `lastActiveAt`, convidado sem expiração,
  validação de formato, `touchAuthSession` e `checkAuthSessionExpiry`.
- `LiftRankApp/src/app/_layout.tsx`: listener de `AppState` no `SessionGate`
  chamando `checkAuthSessionExpiry`/`touchAuthSession`.
- `LiftRankApp/package.json` e `package-lock.json`: patches do SDK 58.
- `docs/privacidade.html`: seção 3 e data.
- `backlog_seguranca.md` (S-16 concluído, progresso 16/27 e P2 3/8, próximo
  executável S-17), `IDEIAS_seguranca.md` e este histórico.

### 4. Como foi validado

- `npx tsc --noEmit` → exit 0.
- `npx expo lint` → exit 0.
- `npx jest --ci` → 129/129 (12 suites).
- `npx expo-doctor` → 20/20 checks passed.
- `npx expo install --check` → dependências atualizadas.
- `npx expo export --platform android` → passou.
- `npm audit` → 0 críticas, 24 residuais (20 moderados, 4 altos); 3 em
  `--omit=dev` (3 moderados, 0 altos: `expo`/`@expo/fingerprint`/`minimatch`).
  Os altos restantes ficam em ferramentas de teste (`jsdom`/`parse5`); a
  correção sugerida para produção ainda é downgrade para `expo@52`, então o
  risco residual foi aceito e monitorado.
- **Pendência manual:** validar no aparelho/Expo Go a expiração após 7 dias e
  o retorno ao login (além das pendências anteriores: S-20, S-07, S-08, S-09,
  S-10, S-11, S-12, S-14 e S-15).

### 5. Próximos passos

1. Validar no aparelho/Expo Go a expiração da sessão após 7 dias e o retorno
   ao login, além das pendências manuais anteriores.
2. S-05: Play Console (bloqueado pelo acesso ao Play Console/AAB).
3. Próximo item executável: S-17 (mapa de dados LGPD formal), seguido de
   S-18 (retenção e descarte).

---

## Etapa 21 — Mapa de dados LGPD formal (S-17)

**Período:** dezembro de 2026
**Branch:** `feature/mapa-dados-lgpd`
**Commits:** commit de documentação desta branch (sem alteração de código do app)

### 1. O problema

O LiftRank já tinha Política de Privacidade, Termos, exclusão de conta,
exportação manual, logs restritos e sessão mínima, mas o tratamento de dados
estava descrito de forma espalhada em `IDEIAS_seguranca.md` e na política.
Faltava um inventário interno formal por categoria — conta, treino,
gamificação, sessão, seguranças locais, exportações e suporte — com finalidade,
base legal, onde cada dado fica, retenção atual e como o titular exerce seus
direitos. O item S-17 pedia "documento interno aprovado".

### 2. A decisão

- **Documento interno, fora de `docs/`:** `mapa_dados_lgpd.md` na raiz do
  repositório; a pasta `docs/` é publicada no GitHub Pages, e o mapa é de
  uso interno/operacional. O documento é técnico e não substitui parecer
  jurídico.
- **Fiel ao app real:** cada linha do inventário foi conferida no schema v5
  (`LiftRankApp/src/db/migrate.ts`), no repositório (`repo.ts`), na sessão do
  SecureStore, no `kv-store` de tentativas de login, na exportação em
  `Paths.cache`, no canal de suporte e no `app.json` (`allowBackup: false`).
- **Bases legais indicadas por operação:** execução de contrato/procedimentos
  preliminares (art. 7º, V) para conta, treino, sessão e atendimento;
  legítimo interesse (art. 7º, IX) para segurança do login local (hash,
  atraso progressivo e expiração); obrigação legal/regulatória (art. 7º, II)
  para solicitações formais da LGPD. Consentimento (art. 7º, I) não é usado
  hoje, não há cookies/rastreadores próprios e o mapa também vale como
  registro simplificado das operações (art. 37).
- **Gamificação sem armazenamento próprio:** XP, nível e sequência são
  derivados em memória de `sets`/`sessions` (`computeLevel`), não existem
  tabela ou coluna específicas.
- **Dados sensíveis e menores:** o app não coleta dados clínicos,
  antropométricos, biométricos nem de pagamento; treino é dado pessoal, não
  automaticamente sensível. Novas categorias de saúde (art. 11) ou público
  adolescente/criança (art. 14) exigem reavaliação antes do lançamento.
- **Terceiros e lacunas explícitas:** GitHub Pages, Google Play, Gmail/Google
  e Expo/EAS aparecem listados sem receberem dados de treino/conta do app;
  retenção detalhada fica para o S-18, incidentes para o S-19, remoção da
  coluna legada `password` para o S-21 e SQLCipher para o S-22.
- **Aprovação:** documento interno aprovado para uso interno pelo mantenedor
  em 28/12/2026 (S-17).

### 3. O que foi entregue

- `mapa_dados_lgpd.md`: inventário em 8 categorias (conta, perfil convidado,
  treino, gamificação, sessão ativa, tentativas de login, exportações JSON/CSV
  e e-mails de suporte), com dados, onde fica, finalidade, base legal,
  retenção/descarte atuais, minimização, dados sensíveis/menores,
  compartilhamento e terceiros, direitos do titular com processo do canal,
  controles de segurança/lacunas e histórico de revisões.
- `backlog_seguranca.md`: S-17 concluído, progresso 17/27 e P2 4/8, próximo
  executável S-18, roteiro e registro de 28/12 atualizados.
- `IDEIAS_seguranca.md`: seção 2.2 (#12–#17, #19, #20), Fase 1, Fase 4,
  checklist LGPD, riscos, resumo e próximos passos atualizados.
- Este histórico (Etapa 21).

### 4. Como foi validado

- Revisão cruzada do documento com o schema v5, funções de exportação,
  chaves de sessão/tentativas de login, links/canal de suporte e
  `app.json`.
- Sem alteração de código do app: `npx tsc --noEmit`, `npx expo lint` e
  `npx jest --ci` → 129/129 (12 suites) continuam passando.
- **Pendência manual:** nenhuma específica do S-17; seguem as pendências
  manuais anteriores (S-20, S-07, S-08, S-09, S-10, S-11, S-12, S-14, S-15 e
  S-16).

### 5. Próximos passos

1. S-18: definir retenção e descarte por categoria, com prazos e reflexo na
   Política de Privacidade.
2. S-19: procedimento de resposta a incidentes.
3. S-05: Play Console (bloqueado pelo acesso ao Play Console/AAB); validar
   as pendências manuais no aparelho/Expo Go.

---

## Etapa 22 — Retenção e descarte formalizados (S-18)

**Período:** dezembro de 2026
**Branch:** `feature/retencao-descarte`
**Commits:** commit de documentação desta branch (sem alteração de código do app)

### 1. O problema

O mapa de dados do S-17 registrava a retenção atual de cada categoria, mas
faltava uma regra formal com prazos objetivos e efeitos detalhados de cada
ação de descarte. A Política de Privacidade também dizia apenas que as
mensagens de e-mail ficavam "pelo tempo necessário para responder",
sem um prazo concreto. O S-18 pedia prazos por categoria, o que a exclusão
de conta apaga e o que a desinstalação elimina, refletido na política.

### 2. A decisão

- **Conta e treinos:** ficam no aparelho até o titular excluir a conta,
  apagar os registros, limpar os dados do app ou desinstalar. A exclusão da
  conta remove `users` + `plan`, `sessions`, `sets` e `cardio` em cascata e
  limpa a sessão; preserva o catálogo `exercises`, outras contas, o contador
  de tentativas e arquivos já exportados. Não há retenção pós-exclusão nem
  cópia para recuperação.
- **Limpar dados/desinstalar:** remove todos os dados locais do app naquele
  aparelho (todas as contas, treinos, sessão, contador de tentativas e
  cache), sem afetar arquivos salvos fora do app nem e-mails. Backup
  automático do Android desativado e sem backup em nuvem → irreversível.
- **Sessão:** conta expira em até 7 dias sem uso (S-16) e também sai no
  logout/exclusão; convidado não expira e só sai no logout/limpeza.
- **Tentativas de login:** zerado no login bem-sucedido; sem sucesso, fica
  no aparelho até limpar os dados ou desinstalar.
- **Cache de exportação:** cópia temporária sobrescrita na próxima
  exportação do mesmo tipo no mesmo dia ou apagada pelo sistema/limpeza;
  depois de salva/compartilhada, fica sob controle do titular.
- **E-mails de suporte/privacidade:** mantidos durante o atendimento e por
  até **12 meses após o encerramento da solicitação**; depois, excluídos da
  caixa de entrada e da lixeira, salvo dever legal de conservação ou
  exercício regular de direitos.
- **Política:** seções 7 e 8 de `docs/privacidade.html` atualizadas (data
  mantida em 28/12/2026), com a exclusão imediata/definitiva e os prazos por
  categoria. O mapa interno foi para a versão 1.1 (seção 7 com tabelas de
  prazo e de efeitos de descarte).

### 3. O que foi entregue

- `mapa_dados_lgpd.md` v1.1: seção 7 "Regra de retenção e descarte (S-18)"
  (7.1 prazo por categoria e 7.2 efeito de cada ação de descarte), seção 8
  e histórico de revisões atualizados.
- `docs/privacidade.html`: seção 7 reforçada e seção 8 reescrita com os
  prazos por categoria (conta/treinos, sessão, contador de tentativas,
  arquivos exportados e mensagens de e-mail).
- `backlog_seguranca.md`: S-18 concluído, progresso 18/27 e P2 5/8, próximo
  executável S-19, roteiro e registro de 28/12 atualizados.
- `IDEIAS_seguranca.md`: seção 2.2 (#19), Fase 4, checklist LGPD, riscos,
  resumo e próximos passos atualizados.
- Este histórico (Etapa 22).

### 4. Como foi validado

- Revisão cruzada da regra com o código já existente: cascata de
  `deleteUser` (`src/db/repo.ts`), `account-deletion.ts`, limpeza da sessão
  no SecureStore (`auth-store.ts`), contador em `login-throttle.ts`, cache
  de exportação em `export-files.ts` e `allowBackup: false` em `app.json`.
- Sem alteração de código do app: `npx tsc --noEmit`, `npx expo lint` e
  `npx jest --ci` → 129/129 (12 suites) continuam passando.
- **Pendência manual:** nenhuma específica do S-18; seguem as pendências
  manuais anteriores (S-20, S-07, S-08, S-09, S-10, S-11, S-12, S-14, S-15 e
  S-16).

### 5. Próximos passos

1. S-19: procedimento de resposta a incidentes (identificação, contenção,
   avaliação, correção e comunicação à ANPD/titular quando aplicável).
2. S-21 (coluna legada `password`) e S-22 (avaliação do SQLCipher).
3. S-05: Play Console (bloqueado pelo acesso ao Play Console/AAB); validar
   as pendências manuais no aparelho/Expo Go.

---

## Etapa 23 — Procedimento de resposta a incidentes (S-19)

**Período:** dezembro de 2026
**Branch:** `feature/resposta-incidentes`
**Commits:** commit de documentação desta branch (sem alteração de código do app)

### 1. O problema

O LiftRank já tinha Política de Privacidade, Termos, mapa de dados LGPD
(`mapa_dados_lgpd.md` v1.1), retenção/descarte formalizados e canal de
atendimento, mas não havia um procedimento escrito para o mantenedor agir
diante de um incidente de segurança ou de dados pessoais. O S-19 pedia um
documento curto com identificação, contenção, avaliação, correção e
comunicação à ANPD quando aplicável, acessível ao mantenedor.

### 2. A decisão

- **Documento interno:** `plano_resposta_incidentes.md` na raiz, fora de
  `docs/` (que é público no GitHub Pages), versionado como v1.0 e aprovado
  para uso interno em 28/12/2026. É um documento técnico/operacional e não
  substitui parecer jurídico.
- **Proporcional ao app real:** como o LiftRank é local/offline e não tem
  backend, logs de produção nem monitoramento, os canais de risco listados
  são o aparelho do titular, os arquivos exportados por ele, o canal de
  e-mail de suporte, as contas do mantenedor/repositório/Pages, EAS/Play e
  as dependências do app.
- **Etapas fechadas:** identificação e registro com ficha e classificação
  (baixo/médio/alto); contenção por cenário (revogar sessões/senhas e 2FA,
  remover conteúdo público, rotacionar segredos, pausar distribuição se
  necessário e orientar o titular sobre aparelho/arquivo); avaliação de
  risco/dano relevante (art. 48 da LGPD), dados sensíveis (art. 11) e
  menores (art. 14); correção/prevenção em branch isolada com validação;
  encerramento, lições aprendidas e retenção mínima do registro.
- **Comunicação:** à ANPD quando houver risco/dano relevante, citando o
  prazo geral de 3 dias úteis da Resolução CD/ANPD nº 15/2024 e a
  necessidade de conferir a regra vigente e a aplicabilidade a agente de
  pequeno porte no caso concreto; aos titulares quando aplicável; e registro
  fundamentado quando a decisão for não comunicar.
- **Ficha-modelo:** seção 8 do documento, com campos essenciais sem copiar
  senhas, hashes, tokens ou dados de treino.

### 3. O que foi entregue

- `plano_resposta_incidentes.md` v1.0: escopo/canais de risco,
  identificação e registro, contenção, avaliação, comunicação à
  ANPD/titulares, correção e prevenção, encerramento/lições aprendidas,
  ficha-modelo e referências.
- `mapa_dados_lgpd.md` v1.2: seção 8 aponta o procedimento (em vez de
  "será formalizado no S-19"), referências e histórico de revisões.
- `backlog_seguranca.md`: S-19 concluído, progresso 19/27 e P2 6/8, próximo
  executável S-21, roteiro e registro de 28/12 atualizados.
- `IDEIAS_seguranca.md`: #34/#35, Fase 4/5, checklist de operação, riscos,
  resumo e próximos passos atualizados.
- Este histórico (Etapa 23).

### 4. Como foi validado

- Revisão cruzada do procedimento com o app real: `mapa_dados_lgpd.md`
  (inventário, seção 7 e canais de terceiros), `docs/privacidade.html`
  (seções 8–10), ausência de backend/logs de produção e canais oficiais
  (`contato.liftrank@gmail.com`, GitHub Pages, Play Console, ANPD).
- Sem alteração de código do app: `npx tsc --noEmit`, `npx expo lint` e
  `npx jest --ci` → 129/129 (12 suites) continuam passando.
- **Pendência manual:** nenhuma específica do S-19; seguem as pendências
  manuais anteriores (S-20, S-07, S-08, S-09, S-10, S-11, S-12, S-14, S-15 e
  S-16).

### 5. Próximos passos

1. S-21: remover a coluna legada `password` (vazia após a migração v4).
2. S-22: avaliar criptografia do SQLite (SQLCipher).
3. S-05: Play Console (bloqueado pelo acesso ao Play Console/AAB); validar
   as pendências manuais no aparelho/Expo Go.

---

## Etapa 24 — Remoção da coluna legada `password` (S-21)

**Período:** dezembro de 2026
**Branch:** `feature/remover-coluna-password`
**Commits:** commit de código, testes e documentação desta branch

### 1. O problema

O schema ainda mantinha a coluna `users.password` desde a v1, mesmo depois
de a migração v4 converter as senhas para hash + salt e esvaziá-la. A
coluna não era mais usada por contas novas, mas `registerUser`,
`loginUser`, `changePassword` e os testes continuavam a referenciá-la, e o
`repo.ts` ainda aceitava login por comparação em texto puro como fallback.

### 2. A decisão

- **Schema v6 sem reescrever o histórico:** `DATABASE_VERSION` passou de 5
  para 6 e as etapas v1–v5 continuam intactas; instalações novas executam
  v1 → v6 e terminam sem a coluna.
- **Reconstrução segura de `users`:** `removeLegacyPasswordColumn` desliga
  `PRAGMA foreign_keys` (fora da transação), cria `users_v6` com `id`,
  `name`, `email UNIQUE COLLATE NOCASE`, `password_hash`, `password_salt`,
  `password_algo` e `created_at`, copia os dados preservando ids, remove a
  tabela antiga, renomeia e religa as FKs; em erro, faz rollback. Como
  `plan` e `sessions` referenciam `users(id)`, os ids e vínculos são
  mantidos.
- **Confirmação do pré-requisito:** antes de remover, contas que ainda
  estivessem com `password <> ''` e sem hash são convertidas para
  PBKDF2-HMAC-SHA256; contas reais já haviam sido migradas na v4.
- **Fim do fallback de texto puro:** `verifyUserPassword` passou a validar
  somente hash/salt/algo; os `SELECT`/`INSERT`/`UPDATE` de
  `registerUser`, `loginUser` e `changePassword` deixaram de citar
  `password`.
- **Diagnóstico em desenvolvimento:** `logSchemaDiagnostics` (restrito a
  `__DEV__`) passou a avisar se a coluna legada reaparecer em `users`.

### 3. O que foi entregue

- `LiftRankApp/src/db/migrate.ts`: schema v6 e `removeLegacyPasswordColumn`.
- `LiftRankApp/src/db/repo.ts`: remoção de todas as referências SQL à coluna
  e do fallback de senha em texto puro.
- `LiftRankApp/src/test-utils/sqlite.ts`: `insertTestUser` sem a coluna.
- `LiftRankApp/src/db/login-user.test.ts`, `change-password.test.ts` e
  `register-user.test.ts`: fixtures e asserts ajustados; casos de conta em
  texto puro removidos; verificação de que o SQL não usa `password`.
- `LiftRankApp/src/db/migrate.test.ts` (novo): migração v5 → v6 com SQLite
  real em memória cobrindo remoção da coluna, preservação de conta/plano/
  sessão/séries, FKs, login de conta existente e de conta legada, cadastro
  novo, exclusão em cascata e passo idempotente quando a coluna já não
  existe.
- `mapa_dados_lgpd.md` v1.3 (schema v6, inventário, seção 8 e histórico),
  `backlog_seguranca.md` (S-21 concluído, progresso 20/27 e P2 7/8, próximo
  executável S-22) e `IDEIAS_seguranca.md` (schema v6, tabela `users`,
  contagem de testes e resumo).

### 4. Como foi validado

- `npx tsc --noEmit`, `npx expo lint` e `npx jest --ci` → **129/129 testes
  em 13 suites** (antes 129 em 12; 2 casos de texto puro removidos e 2 de
  migração adicionados).
- A migração real foi exercitada com `node:sqlite` em um banco que começa
  na v6, é rebaixado para v5 com a coluna `password` e uma conta legada em
  texto puro, e então migra para v6; também cobre banco já sem a coluna.
- **Pendência manual:** validar no aparelho/Expo Go a atualização sobre um
  banco v5 existente (login com conta existente e cadastro novo); seguem as
  pendências manuais anteriores (S-20, S-07, S-08, S-09, S-10, S-11, S-12,
  S-14, S-15 e S-16).

### 5. Próximos passos

1. S-22: avaliar criptografia do SQLite (SQLCipher) e registrar a decisão.
2. S-05: Play Console (bloqueado pelo acesso ao Play Console/AAB); validar
   as pendências manuais no aparelho/Expo Go.
3. P3 (S-23 a S-27) fica para depois do lançamento, conforme prioridade de
   produto.

---

## Etapa 25 — Avaliação do SQLCipher e decisão de não adotar agora (S-22)

**Período:** dezembro de 2026
**Branch:** `feature/avaliar-sqlcipher`
**Commits:** commit de documentação desta branch (sem alteração de código do app)

### 1. O problema

O LiftRank guarda os dados locais em `liftrank.db` (SQLite, schema v6) sem
criptografia própria do arquivo. O S-22 pedia avaliar o custo/benefício de
adotar o SQLCipher (criptografia em repouso do SQLite) e registrar a decisão,
considerando que o Android já aplica criptografia do dispositivo (FBE) com o
aparelho bloqueado e que o app não tem backend/nuvem.

### 2. A decisão

- **Não adotar o SQLCipher agora:** o custo/risco operacional (build nativo,
  gestão de chave, migração do banco em texto puro, indisponibilidade no
  Expo Go/web, testes manuais extensos) é desproporcional ao ganho
  incremental para o estado atual (dados de treino locais, sem dados
  sensíveis de saúde, sem backend/nuvem).
- **Análise baseada no app real e no SDK 58:** `expo-sqlite ~58.0.20` tem
  SQLCipher via plugin `useSQLCipher: true` em Android/iOS/macOS, mas não no
  Expo Go nem na web; exige `prebuild`/build nativo novo (não OTA),
  `PRAGMA key` logo após abrir + `PRAGMA cipher_version`, não criptografa
  banco em texto puro existente, e conexões extras
  (`withExclusiveTransactionAsync` em `savePlanChanges` e o
  `kv-store`/`ExpoSQLiteStorage`) não herdam a chave.
- **Controles compensatórios mantidos:** armazenamento privado + criptografia
  do dispositivo (`minSdk 24`), `android.allowBackup: false`,
  PBKDF2-HMAC-SHA256 + salt, coluna legada `password` removida (S-21), sessão
  no `expo-secure-store`, atraso progressivo no login, sem
  backend/nuvem/analytics, exportação manual com aviso e logs restritos a
  `__DEV__`.
- **Risco residual aceito e revisável:** acesso local por aparelho
  desbloqueado/comprometido ou extração dos arquivos privados, ciente de que
  são dados de treino local sem cópia remota. Seis gatilhos de revisão
  (dados sensíveis/saúde, backend/pagamentos/IA/nuvem, exigência de
  loja/auditoria/incidente, development builds nativos, aumento de
  base/marketing, revisão anual) e roteiro mínimo caso a decisão mude foram
  registrados.
- **Política continua correta:** `docs/privacidade.html` (seção 3) já informa
  que o banco não é criptografado separadamente pelo LiftRank e que a
  proteção física depende do bloqueio/atualização do aparelho; nenhuma
  promessa de criptografia foi adicionada.

### 3. O que foi entregue

- `decisao_criptografia_sqlite.md` v1.0 (novo, interno): contexto, recursos
  do Expo SDK 58, benefício esperado, custos/riscos, decisão, controles
  compensatórios, risco residual, gatilhos de revisão e roteiro caso a
  decisão mude.
- `mapa_dados_lgpd.md` v1.4: seção 1 e seção 8 apontam a decisão,
  referências e histórico.
- `backlog_seguranca.md`: S-22 concluído, progresso 21/27 e P2 8/8 (P2
  completo); próximo executável S-05 (bloqueado pelo Play Console); P3
  condicional; rastreabilidade e registro de mudanças atualizados.
- `IDEIAS_seguranca.md`: tabela "o que já existe", #3 Criptografia, Fase 4,
  checklist de segurança, riscos, resumo do plano incremental e próximos
  passos atualizados.
- Este histórico (Etapa 25).

### 4. Como foi validado

- Pesquisa e conferência no `expo-sqlite` do SDK 58 (documentação oficial e
  material instalado em
  `node_modules/expo-sqlite/skills/expo-sqlite/references/web-and-config.md`)
  e no código/configuração do app (`app.json`, `_layout.tsx`,
  `repo.ts`/`savePlanChanges`, `migrate.ts`, `auth-store.ts`,
  `login-throttle.ts`).
- Revisão cruzada com `docs/privacidade.html` (seção 3),
  `mapa_dados_lgpd.md` e `plano_resposta_incidentes.md` (sem alteração
  necessária).
- Sem alteração de código do app: `npx tsc --noEmit`, `npx expo lint` e
  `npx jest --ci` → 129/129 (13 suites) continuam passando.
- **Pendência manual:** nenhuma específica do S-22; seguem as pendências
  manuais anteriores (S-20, S-07, S-08, S-09, S-10, S-11, S-12, S-14, S-15,
  S-16 e S-21).

### 5. Próximos passos

1. S-05: preencher "Segurança dos dados" no Play Console (bloqueado pelo
   acesso ao Play Console/AAB).
2. Validar as pendências manuais no aparelho/Expo Go quando possível.
3. P3 (S-23 a S-27) fica para depois do lançamento, conforme prioridade de
   produto; reavaliar o SQLCipher se algum dos gatilhos de
   `decisao_criptografia_sqlite.md` ocorrer.

---

## Etapa 26 — Fechamento das pendências pré-lançamento

**Período:** dezembro de 2026
**Branch:** `docs/fechar-pendencias-pre-lancamento`
**Commits:** commit de documentação desta branch (sem alteração de código do app)

### 1. O problema

Depois do S-22 não havia item P0–P2 desbloqueado no repositório: o S-05
depende do acesso ao Play Console e do AAB de produção, e o P3 (S-23 a S-27)
segue condicional. Restavam pendências de documentação e conferência externa:
a URL de `termos.html` retornava 404 logo após o push do S-08, e as respostas
do Play Console e as validações manuais no aparelho/Expo Go estavam
espalhadas entre backlog e histórico.

### 2. A decisão

- **Fechar o que dá para verificar do repositório, sem mudar código nem
  arquitetura:** conferir as três páginas públicas, atualizar as notas de
  conferência e consolidar um checklist único para o que depende do Play
  Console/AAB e do aparelho.
- **Não antecipar decisões de produto:** S-23 a S-27 continuam condicionais;
  a próxima ação executável segue sendo o S-05 quando o Console estiver
  acessível.
- **Manter as pendências manuais explícitas:** o checklist não marca como
  feito o que ainda precisa ser testado no aparelho.

### 3. O que foi entregue

- **URLs públicas conferidas em 28/12/2026:** `privacidade.html`,
  `termos.html` e `excluir-conta.html` responderam HTTP 200, com títulos
  corretos e links internos entre si; a pendência de 404 do `termos.html`
  foi encerrada.
- `backlog_seguranca.md`: seção nova **Checklist de fechamento
  pré-lançamento** (URLs, Play Console/AAB e validações manuais por item);
  notas de S-04, S-06 e S-08 atualizadas com a conferência das URLs;
  pré-requisitos externos do S-05; roteiro e registro de mudanças
  atualizados.
- `IDEIAS_seguranca.md`: checklist LGPD com as URLs conferidas e próximos
  passos apontando para o checklist consolidado.
- Este histórico (Etapa 26).

### 4. Como foi validado

- Requisições HTTP às três URLs públicas em 28/12/2026 (status 200, títulos e
  links entre Política, Termos e exclusão).
- Sem alteração de código do app: `npx tsc --noEmit`, `npx expo lint` e
  `npx jest --ci` → 129/129 (13 suites) continuam passando.
- **Pendências manuais mantidas:** S-20, S-07, S-08 (botão Termos no app),
  S-09, S-10, S-11, S-12, S-14, S-15, S-16, S-21 e a validação visual da
  correção de navegação `redirectTo` (`0dd919c`), agora listadas no checklist
  do `backlog_seguranca.md`.

### 5. Próximos passos

1. S-05: preencher "Segurança dos dados" no Play Console e gerar/enviar o AAB
   de produção pelo EAS (bloqueado por acesso externo).
2. Validar no aparelho/Expo Go os itens do checklist de fechamento
   pré-lançamento.
3. P3 (S-23 a S-27) fica para depois do lançamento, conforme prioridade de
   produto.

---

## Etapa 27 — Plano de segurança ajustado ao app real

**Período:** dezembro de 2026
**Branch:** `docs/ajustar-plano-seguranca`
**Commits:** commit de documentação desta branch (sem alteração de código do app)

### 1. O problema

O `IDEIAS_seguranca.md` ainda listava como pendências vários itens de
backend, pagamentos, IA e operação que não se aplicam ao app atual (local,
offline e sem backend), o que fazia o checklist parecer ter dezenas de
bloqueios pré-lançamento. Também havia uma linha desatualizada dizendo que
faltava formalizar o processo de contato sobre privacidade, embora ele já
estivesse na seção 6 do `mapa_dados_lgpd.md` (S-17). Faltava ainda registrar
no backlog os processos acionáveis que não são itens P0–P3 (restauração de
backup, licenças, gestão de vulnerabilidades, contas do mantenedor, revisão
de código, revisão jurídica e registro de riscos).

### 2. A decisão

- **Separar o que é pendência real do que é condicional/futuro:** itens que
  só existem com backend/sincronização, pagamentos, IA ou operadores passam a
  `[N/A]` (não se aplica hoje), sem marcar como feito o que não existe.
- **Manter como pendentes os processos acionáveis pré-lançamento**, agora
  consolidados no checklist do `backlog_seguranca.md` com o que já existe no
  código (ex.: exportação JSON/CSV sem import/restore).
- **Corrigir a informação desatualizada** apontando para o processo já
  formalizado no mapa LGPD (S-17).

### 3. O que foi entregue

- `IDEIAS_seguranca.md`:
  - linha de contato sobre privacidade corrigida (e-mail, prazo e processo
    interno na seção 6 do `mapa_dados_lgpd.md`; consentimento `N/A hoje`);
  - legenda `[N/A]` e ajustes na tabela "O que já existe" (verificação de
    e-mail, backups automáticos, pagamentos/IA e criptografia do SQLite);
  - Fases 1–8 do roadmap com itens condicionais marcados como `[N/A]` e
    notas de escopo; ambientes como `[~]` e requisitos das lojas como `[~]`
    (S-05 preparado, bloqueado pelo Console/AAB);
  - checklist da seção 7 atualizado (MFA, monitoramento e Comercial/IA como
    `[N/A]`; backups/restauração mantidos como pendentes com a decisão sobre
    import/restore).
- `backlog_seguranca.md`: nova subseção **Decisões e processos antes do
  lançamento** no checklist pré-lançamento, além de "Próximo a fazer",
  ordem de execução e registro de mudanças atualizados.
- Este histórico (Etapa 27).

### 4. Como foi validado

- Conferência no código: `LiftRankApp/src/db/repo.ts` tem
  `exportDatabaseBackup` e `exportWorkoutsCsv`, sem fluxo de import/restore;
  o app não tem backend nem segredos no bundle; `package.json` usa fontes
  `@expo-google-fonts/*` e assets locais.
- Sem alteração de código do app: `npx tsc --noEmit`, `npx expo lint` e
  `npx jest --ci` → 129/129 (13 suites) continuam passando.
- **Pendências mantidas:** decisões/processos do checklist, validações
  manuais no aparelho/Expo Go e S-05 (Play Console/AAB).

### 5. Próximos passos

1. Fechar as decisões e processos pré-lançamento do checklist (começando por
   decidir sobre restauração de backup e registrar riscos/licenças).
2. S-05: Play Console + AAB de produção (bloqueado por acesso externo) e
   validações manuais no aparelho.
3. P3 (S-23 a S-27) permanece condicional/futuro até decisão de produto.

---

## Roteiro rápido de apresentação

1. **Problema:** só havia as quatro abas; faltava um lugar para conta e suporte.
2. **Decisão:** menu de pausa — abas para o dia a dia, drawer para o ocasional.
3. **Implementação:** drawer, tela Sobre, privacidade publicada e botão de avaliação preparado.
4. **Validação:** tipos, lint e 129 testes (13 suites).
5. **Próximo passo:** fechar as decisões e processos do checklist no `backlog_seguranca.md` (restauração de backup, licenças, vulnerabilidades, contas do mantenedor, revisão de código, revisão jurídica e registro de riscos), preencher o Play Console (S-05) e validar as pendências manuais no aparelho; URLs públicas conferidas em 200, SQLCipher avaliado no S-22 (não adotar agora), itens condicionais marcados como N/A hoje e P3 (S-23 a S-27) fica para depois do lançamento.

## Glossário rápido

| Termo | O que é |
|---|---|
| **Drawer** | Menu lateral que desliza da borda da tela. |
| **HTML** | Linguagem de páginas web; o `privacidade.html` é uma página. |
| **GitHub Pages** | Hospedagem gratuita do GitHub para arquivos estáticos. |
| **EAS** | Serviço da Expo que gera o build do app na nuvem. |
| **AAB** | Formato de pacote exigido pelo Google Play. |
| **allowBackup** | Flag do Android que permite ao sistema copiar os dados do app para o Google Drive. |
| **Cascata (ON DELETE CASCADE)** | Regra do banco que apaga os filhos (treinos, séries) quando o pai (usuário) é apagado. |
| **PRAGMA foreign_keys** | Chave do SQLite que liga a checagem de chaves estrangeiras; vale por conexão. |
| **KDF** | Função de derivação de chave; transforma a senha em hash devagar de propósito para dificultar ataques. |
| **PBKDF2** | KDF lento com salt e muitas iterações (aqui, PBKDF2-HMAC-SHA256 com 10 mil iterações na v4; contas v3 com 50 mil e v2 com 210 mil migram no login). |
| **SecureStore** | Armazenamento criptografado do Expo para dados sensíveis no aparelho; aqui guarda só o registro mínimo da sessão. |
| **Splash Screen** | Tela de abertura nativa, mantida até fontes, banco e sessão estarem prontos. |
| **Stack.Protected** | Guarda de rotas do Expo Router que redireciona quando o usuário não pode acessar o grupo. |
| **Expiração por inatividade** | Encerramento automático da sessão de conta após 7 dias sem uso (S-16); o modo convidado não expira. |

---

## Modelo para as próximas etapas

> Copie o bloco abaixo ao registrar uma nova etapa.

```markdown
## Etapa NN — Título curto

**Período:** ...
**Branch:** ...
**Commits:** ...

### 1. O problema

### 2. A decisão

### 3. O que foi entregue

### 4. Como foi validado

### 5. Próximos passos
```
