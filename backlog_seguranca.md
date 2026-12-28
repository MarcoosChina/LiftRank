# backlog_seguranca.md

## LiftRank — Backlog de segurança e privacidade

**Criado em:** 16/12/2026\
**Atualizado em:** 28/12/2026\
**Origem:** `IDEIAS_seguranca.md` (plano) + auditoria do código\
**Objetivo:** transformar o plano em tarefas executáveis, com urgência,
status e critério de conclusão.

> Este backlog não substitui o plano nem parecer jurídico. Ele organiza
> o que fazer, em que ordem e por quê. A urgência considera o risco real
> do LiftRank **hoje**: app offline, SQLite local, sem backend, sem
> pagamentos e sem IA.

## Próximo a fazer

> **S-05 — Preencher "Segurança dos dados" no Play Console** · `P0` · esforço `S` · `⛔ bloqueado`
> Motivo: depende do seu acesso ao Play Console e do AAB de produção. As
> respostas estão preparadas no item S-05 abaixo, a política está publicada
> e a página web de exclusão já está no ar. As três URLs públicas
> (`privacidade.html`, `termos.html` e `excluir-conta.html`) foram
> conferidas em 28/12/2026 e respondem HTTP 200, com títulos e links
> internos corretos; o checklist consolidado do que depende do Console/AAB
> e das validações manuais no aparelho está em "Checklist de fechamento
> pré-lançamento". Enquanto o Console não estiver
> disponível, não há item P0–P2 desbloqueado para executar; as decisões e
> processos acionáveis pré-lançamento (restauração de backup, licenças,
> gestão de vulnerabilidades, contas do mantenedor, revisão de código,
> revisão jurídica e registro de riscos) estão na seção "Decisões e processos
> antes do lançamento" do mesmo checklist. O S-22
> (avaliar criptografia do SQLite/SQLCipher) foi concluído: decisão
> registrada em `decisao_criptografia_sqlite.md` v1.0 de **não adotar o
> SQLCipher agora**, mantendo os controles compensatórios, com risco
> residual aceito e gatilhos de revisão; sem alteração de código do app, e o
> `mapa_dados_lgpd.md` passou para a v1.4. Com isso o P2 está completo
> (8/8) e o próximo passo é o S-05 (Play Console) quando houver acesso; o
> P3 (S-23 a S-27) é condicional/futuro. O S-21 (remover a coluna legada
> `password`) foi concluído: schema v6 reconstrói `users` sem a coluna
> preservando contas/treinos/FKs, o fallback de texto puro saiu do login e
> da troca de senha, a migração v5 → v6 é coberta por teste real com SQLite
> em memória e o `mapa_dados_lgpd.md` passou para a v1.3. O S-19
> (procedimento de resposta a incidentes) foi concluído em
> `plano_resposta_incidentes.md` (v1.0), com identificação, contenção,
> avaliação, comunicação à ANPD/titulares quando aplicável, correção,
> encerramento e ficha-modelo; o mapa de dados foi atualizado para a v1.2.
> O S-18 (retenção e descarte) foi concluído:
> a regra formal está na seção 7 do `mapa_dados_lgpd.md` (v1.1) e na
> Política de Privacidade (seção 8), com prazos por categoria
> (conta/treinos até exclusão/limpeza/desinstalação; sessão de conta até
> 7 dias sem uso; tentativas de login até sucesso; cache até
> sobrescrita/limpeza; e-mails de suporte até 12 meses após o
> encerramento, salvo dever legal). O S-17 (mapa de dados LGPD formal) foi
> concluído em `mapa_dados_lgpd.md`: inventário por categoria (conta,
> convidado, treino, gamificação, sessão, tentativas de login, exportações
> e suporte), onde fica, finalidade, base legal, retenção, dados
> sensíveis/menores, compartilhamento/terceiros e processo de direitos. O S-16 (expiração de
> sessão) foi concluído: a sessão de conta expira após 7 dias sem uso, o
> último uso é renovado ao abrir/voltar ao app e o modo convidado não
> expira. O S-15 (atraso progressivo após tentativas de login falhas)
> também foi concluído: o contador fica em memória/`kv-store`,
> zera no login bem-sucedido e aplica esperas de 5 s a 30 s a partir da 5ª
> falha seguida, com contagem regressiva na tela e sem bloqueio permanente.
> Os itens P1 foram concluídos: a exportação de backup agora avisa antes de
> gerar, usa arquivos reais com nomes claros (`liftrank-backup-AAAA-MM-DD.json`
> e `liftrank-historico-AAAA-MM-DD.csv`) e a política foi atualizada (S-14).
> A revisão de logs confirmou que todas as 21 chamadas `console.*` do app
> estão restritas a `__DEV__` e não imprimem e-mail, senha, hash ou conteúdo
> de treino (S-13). A auditoria de dependências alinhou o projeto ao SDK 58,
> removeu pacotes sem uso e zerou os alertas críticos, com risco residual
> aceito e monitorado (S-12). O isolamento entre contas ganhou testes de
> integração com SQLite real para leitura e escrita (S-11), a exclusão de
> conta tem testes de cascata e limpeza de sessão (S-10), a política de senha
> foi endurecida (S-09), os Termos de Uso já foram publicados e linkados no
> app (S-08), e a sessão está persistida no SecureStore (S-20).

## Como ler

- **ID:** `S-01` a `S-27` (S = segurança). A numeração segue a ordem de
  prioridade, não a ordem de execução.
- **Urgência:** `P0` bloqueia publicação · `P1` antes do lançamento
  público · `P2` primeiras atualizações · `P3` futuro/condicional.
- **Esforço:** `S` até 1h · `M` 1 a 4h · `L` mais de 4h ou mudança de
  build.
- **Status:** ✅ feito · 🚧 em andamento · ⏳ pendente · ⛔ bloqueado.

### Progresso

| Urgência | Feitos | Total |
|---|---|---|
| P0 | 5 | 6 |
| P1 | 8 | 8 |
| P2 | 8 | 8 |
| P3 | 0 | 5 |
| **Geral** | **21** | **27** |

## Índice

| ID | Tarefa | Urgência | Esforço | Status |
|---|---|---|---|---|
| **S-01** | Desativar o backup automático do Android | P0 | S | ✅ feito (`8fc85f6`) |
| **S-02** | Exclusão de conta dentro do app | P0 | M | ✅ feito (`3ee0cac`) |
| **S-03** | Corrigir a recuperação de senha | P0 | M | ✅ feito (`1fa02d4`) |
| **S-04** | Atualizar a Política de Privacidade | P0 | S | ✅ feito (`6b313ae`) |
| **S-05** | Preencher "Segurança dos dados" no Play Console | P0 | S | ⛔ bloqueado (Play Console) |
| **S-06** | Definir o enquadramento da exclusão de conta | P0 | S/M | ✅ feito (`9801f0a`) |
| **S-07** | Migrar o hash de senha para um KDF lento | P1 | M | ✅ feito (`620670b`, ajustes `9153fc1`, `8a458b9`) |
| **S-08** | Publicar Termos de Uso | P1 | S | ✅ feito (`f9c89e7`) |
| **S-09** | Endurecer a política de senha | P1 | S | ✅ feito (`ff7795e`) |
| **S-10** | Testes de exclusão de conta | P1 | S | ✅ feito (`8b15b32`) |
| **S-11** | Testes de isolamento entre contas | P1 | S | ✅ feito (`6df701b`) |
| **S-12** | Auditoria de dependências | P1 | S | ✅ feito (`022f3c5`) |
| **S-13** | Revisar logs | P1 | S | ✅ feito (revisão registrada) |
| **S-14** | Revisar a exportação de backup | P1 | S | ✅ feito (`e81f7de`) |
| **S-15** | Atraso progressivo após tentativas falhas | P2 | S | ✅ feito (`a373d50`) |
| **S-16** | Expiração de sessão ou bloqueio biométrico | P2 | M | ✅ feito (`af90219`; 7 dias sem uso) |
| **S-17** | Mapa de dados LGPD formal | P2 | M | ✅ feito (`mapa_dados_lgpd.md`) |
| **S-18** | Definir retenção e descarte | P2 | S | ✅ feito (`mapa_dados_lgpd.md` v1.1 + política) |
| **S-19** | Procedimento de resposta a incidentes | P2 | S | ✅ feito (`plano_resposta_incidentes.md`) |
| **S-20** | Migrar a sessão para `expo-secure-store` | P2 | S | ✅ feito (`135a579`) |
| **S-21** | Remover a coluna legada `password` | P2 | S | ✅ feito (schema v6, migração testada) |
| **S-22** | Avaliar criptografia do SQLite (SQLCipher) | P2 | L | ✅ feito (`decisao_criptografia_sqlite.md`) |
| **S-23** | Backend e sincronização (Supabase + RLS) | P3 | L | ⏳ |
| **S-24** | Pagamentos com validação no servidor | P3 | L | ⏳ |
| **S-25** | IA via backend | P3 | L | ⏳ |
| **S-26** | Monitoramento e backups automáticos | P3 | L | ⏳ |
| **S-27** | MFA e privilégios administrativos | P3 | L | ⏳ |

------------------------------------------------------------------------

## P0 — Bloqueia publicação

- [x] **S-01 · Desativar o backup automático do Android** · `P0` · `S` · ✅
  - **Por quê:** `android.allowBackup` não estava definido no `app.json`
    e o padrão do Expo/Android é `true`. O sistema podia copiar o sandbox
    do app (incluindo `liftrank.db` com e-mail, hash de senha e treinos)
    para o Google Drive do usuário.
  - **Risco:** a Política de Privacidade afirma que os dados não vão para
    a nuvem e que "não há backup em nuvem". Sem a correção, isso era
    falso.
  - **O que foi feito:** `"allowBackup": false` em `expo.android` no
    `LiftRankApp/app.json`.
  - **Feito em:** `ef5fb79` (commit) e `8fc85f6` (merge na `main`).
  - **Pronto quando:** build novo sem backup; reinstalar o app não
    restaura dados antigos; política continua correta. → A flag só vale
    em build gerado após o merge; o app já instalado mantém o
    comportamento antigo até atualizar.

- [x] **S-02 · Exclusão de conta dentro do app** · `P0` · `M` · ✅
  - **Por quê:** antes só existia "Sair". A LGPD garante o direito de
    eliminação e o formulário de Segurança dos dados da Play pergunta
    sobre exclusão. O banco já tem `ON DELETE CASCADE`, então a tarefa é
    barata.
  - **O que foi feito:**
    - `deleteUser(db, userId)` em `src/db/repo.ts`: valida o id e executa
      `DELETE FROM users WHERE id = ?` (consulta parametrizada). As
      cascatas removem `plan`, `sessions`, `sets` e `cardio`.
    - `src/db/migrate.ts`: `PRAGMA foreign_keys = ON` passou a rodar em
      toda abertura do banco, antes da checagem de versão. O pragma vale
      por conexão; instalações já na v5 abriam com as FKs desligadas e a
      cascata não funcionaria.
    - `clearAuthSession()` em `src/store/auth-store.ts`: limpa o estado e
      remove a chave `liftrank:auth-session` do `expo-sqlite/kv-store`.
    - Drawer: "Excluir conta" aparece só para conta logada (o modo local
      é `userId = null`, não é uma conta no banco), com dois
      `ConfirmDialog` e aviso de perda definitiva. Erros do banco viram
      alerta e a sessão não é limpa.
    - `delete-user.test.ts`: 7 casos cobrindo id inválido, SQL
      parametrizado, conta inexistente e erro do banco.
  - **Decisão registrada:** não se bloqueia `id = 1`. O "convidado" não
    existe na tabela `users`; a primeira conta cadastrada recebe `id = 1`
    e precisa poder ser excluída. O modo local fica protegido por não
    exibir a opção quando não há sessão.
  - **Feito em:** `3ee0cac` (branch `feature/exclusao-conta`).
  - **Pronto quando:** a conta e todos os treinos somem, o app volta ao
    login, nada sobra no `kv-store` e outro usuário não é afetado. →
    Coberto por tipos, lint e testes unitários; falta conferir o fluxo
    visual em build de teste no aparelho.

- [x] **S-03 · Corrigir a recuperação de senha** · `P0` · `M` · ✅
  - **Por quê:** `forgot-password.tsx` trocava a senha apenas informando o
    e-mail, sem provar posse. Em aparelho compartilhado, qualquer pessoa
    assumia a conta e via o histórico do dono anterior.
  - **O que foi feito:**
    - `changePassword(db, userId, senhaAtual, novaSenha)` em
      `src/db/repo.ts`: verifica a senha atual (hash+salt atual ou conta
      legada), grava novo hash+salt e limpa a coluna legada. `loginUser`
      passou a compartilhar o mesmo verificador.
    - `resetPassword` sem credencial foi **removido** junto com o teste
      antigo; `change-password.test.ts` cobre id inválido, conta ausente,
      senha atual errada, troca correta, conta legada e erro do banco.
    - Nova tela `(tabs)/alterar-senha.tsx`, acessível pelo drawer quando
      logado, com senha atual, nova senha, confirmação e validação de
      mínimo 6 caracteres. Sem sessão, redireciona para o login.
    - `forgot-password.tsx` virou um fluxo honesto: explica que não há
      recuperação por e-mail, indica "Alterar senha" para quem está logado,
      oferece suporte por e-mail e avisa que limpar os dados/desinstalar
      apaga todas as contas e treinos do aparelho.
    - `docs/privacidade.html`: seção 4 atualizada com exclusão de conta,
      troca autenticada de senha e ausência de recuperação por e-mail.
  - **Decisão registrada:** não há botão de apagar conta sem login na tela
    de senha esquecida. Como o app é offline, qualquer pessoa com o e-mail
    de outra poderia apagar os dados dela; o fluxo oferece suporte e o
    caminho seguro (limpar dados do app/reinstalar, com aviso de perda).
  - **Feito em:** `1fa02d4` (branch `bugfix/recuperacao-senha`).
  - **Pronto quando:** não é possível trocar a senha de outra pessoa sem
    a senha atual; o novo fluxo está descrito na política. → Coberto por
    tipos, lint e testes unitários; falta conferir o visual no aparelho
    em build de teste.

- [x] **S-04 · Atualizar a Política de Privacidade** · `P0` · `S` · ✅
  - **Por quê:** depois de S-01, S-02 e S-03 a página ainda não explicava
    o backup do Android desativado, os detalhes da exclusão de conta, os
    riscos da exportação manual, a retenção e o prazo de resposta.
  - **O que foi feito:** `docs/privacidade.html` revisada em 12 seções,
    mantendo o visual e a data de atualização em 16/12/2026:
    - backup automático do Android desativado (`allowBackup: false`) e
      banco SQLite local sem criptografia separada, com a
      responsabilidade de segurança do aparelho;
    - exportação manual JSON/CSV: conteúdo real (inclui nome, e-mail,
      plano, sessões, séries e cardio), uso do seletor de compartilhamento
      do Android e aviso de que o arquivo contém dados pessoais;
    - exclusão de conta com dupla confirmação, o que apaga (conta, plano,
      sessões, séries, cardio e sessão ativa), o que permanece (catálogo
      de exercícios) e que outras contas não são afetadas;
    - senha com hash+salt, troca autenticada com senha atual e ausência
      de recuperação por e-mail;
    - canal de contato (`contato.liftrank@gmail.com`) e prazo de resposta
      de até 5 dias úteis; pedidos formais de direitos LGPD seguem os
      prazos legais (em regra, 15 dias para confirmação/acesso);
    - retenção por categoria (conta/treinos, arquivos exportados e
      mensagens de e-mail), direitos da LGPD e como exercê-los no app,
      crianças e alterações da política; menção ao GitHub Pages como
      hospedagem da página.
  - **Decisão registrada:** a política descreve o comportamento real do
    app sem prometer recuperação de senha, backup em nuvem ou exclusão
    remota que não existem. O prazo de resposta e a retenção por categoria
    passam a orientar também o atendimento no Play Console (S-05).
  - **Feito em:** `6b313ae` (branch `chore/revisar-politica-privacidade`).
  - **Pronto quando:** página publicada no GitHub Pages coerente com o
    app e com o formulário da Play. → HTML validado; URL pública
    `https://marcooschina.github.io/LiftRank/privacidade.html` conferida em
    28/12/2026 (HTTP 200, com links para Termos e exclusão).

- [ ] **S-05 · Preencher "Segurança dos dados" no Play Console** · `P0` · `S` · `⛔`
  - **Por quê:** é obrigatório para publicar e respostas erradas causam
    rejeição.
  - **Bloqueio:** depende do acesso ao Play Console e do build AAB de
    produção; não é executável pelo repositório.
  - **Respostas preparadas para o Console:**
    - **Segurança dos dados:** “nenhum dado coletado” e “nenhum dado
      compartilhado”. O app não transmite dados para fora do aparelho;
      na Play, “coleta” significa transmissão para fora do dispositivo.
      Se o formulário pedir tipos de dados, deixar todos desmarcados.
    - **Criptografia em trânsito:** não se aplica (o app não transmite
      dados); não marcar como prática de segurança se não houver coleta.
    - **Exclusão de dados/contas:** informar que o usuário pode excluir a
      conta dentro do app (**menu → Excluir conta**) e informar a URL web
      `https://marcooschina.github.io/LiftRank/excluir-conta.html`
      (publicada no S-06).
    - **URL da Política de Privacidade:**
      `https://marcooschina.github.io/LiftRank/privacidade.html`.
    - **Anúncios:** não; **acesso ao app:** o modo convidado funciona sem
      conta, então não há credenciais especiais para o revisor.
  - **Pré-requisitos externos:** acesso ao Play Console e AAB de produção
    gerado pelo EAS (`eas.json`, perfil `production`, `buildType:
    app-bundle`); as URLs e o passo a passo estão no "Checklist de fechamento
    pré-lançamento".
  - **Pronto quando:** formulário salvo e aprovado no Console.

- [x] **S-06 · Definir o enquadramento da exclusão de conta** · `P0` · `S`/`M` · ✅
  - **Por quê:** a Play exige exclusão no app **e** um link web quando o
    app permite criar "app account". O FAQ oficial isenta contas criadas
    e operadas **offline**, que é o caso do LiftRank — mas o revisor pode
    não entender a nuance.
  - **Decisão registrada:** escolhida a opção **(b)**: publicar uma página
    web própria mesmo que a conta offline possa se enquadrar na isenção.
    O custo é baixo e evita depender da interpretação do revisor; a
    página explica a exclusão no app, o caminho alternativo para quem não
    consegue entrar (limpar dados/desinstalar), o que é apagado, o que
    acontece com arquivos exportados e o canal de contato.
  - **O que foi feito:**
    - `docs/excluir-conta.html`: página autônoma no mesmo visual da
      política, com passo a passo real do drawer (**Excluir conta** →
      **Continuar** → **Excluir tudo**), aviso de irreversibilidade,
      modo convidado, limpeza de dados no Android, arquivos JSON/CSV e
      contato `contato.liftrank@gmail.com`.
    - `docs/privacidade.html`: seção 7 ganhou link para a página de
      exclusão.
    - HTML das duas páginas validado (tags balanceadas).
  - **URL pública:** `https://marcooschina.github.io/LiftRank/excluir-conta.html`
  - **Feito em:** `9801f0a` (branch `chore/pagina-exclusao-conta`).
  - **Pronto quando:** decisão registrada e, se aplicável, link no ar e
    preenchido no Console. → Página publicada e linkada na política; URL
    conferida em 28/12/2026 (HTTP 200); falta apenas copiar a URL para o
    formulário do Play Console junto com o S-05 (bloqueado por acesso ao
    Console).

------------------------------------------------------------------------

## P1 — Antes do lançamento público

- [x] **S-07 · Migrar o hash de senha para um KDF lento** · `P1` · `M` · ✅
  - **Por quê:** SHA-256 é rápido por design. Se o banco vazar, senhas
    são quebradas em escala. O código já versiona o algoritmo
    (`password_algo`) e `verifyPassword` respeita o valor gravado, então
    a migração pode ser transparente no login.
  - **O que foi feito:**
    - `@noble/hashes` `^2.5.0` instalado via `npx expo install`; algoritmo
      `pbkdf2-sha256-v4` com PBKDF2-HMAC-SHA256 assíncrono
      (`pbkdf2Async`), **10.000 iterações**, salt de 16 bytes em hex,
      chave derivada de 32 bytes e `asyncTick: 50`.
    - `src/db/password.ts`: `PASSWORD_ALGO = 'pbkdf2-sha256-v4'`,
      `LEGACY_PBKDF2_V3_ALGO = 'pbkdf2-sha256-v3'` (50 mil iterações),
      `LEGACY_PBKDF2_V2_ALGO = 'pbkdf2-sha256-v2'` (210 mil iterações),
      `LEGACY_PASSWORD_ALGO = 'sha256-salt-v1'`, validação de salt
      malformado/algoritmo desconhecido e verificação em tempo constante.
    - `src/db/repo.ts`: `loginUser` aceita contas em `pbkdf2-sha256-v3`,
      `pbkdf2-sha256-v2`, `sha256-salt-v1` e texto puro e faz **rehash
      transparente** para o KDF atual no login; senha errada não migra;
      falha ao gravar a migração não impede o login válido.
    - Telas de login e cadastro ganharam estado de carregamento
      (`ENTRANDO...` / `CADASTRANDO...`), evitando toques repetidos que
      iniciariam vários cálculos de KDF ao mesmo tempo.
    - Testes: vetor PBKDF2 conferido com `node:crypto`, verificação dos
      formatos v3, v2 e v1, salt/algoritmo inválidos, migração no login
      (v3, v2, v1, texto puro, algoritmo atual, senha errada e falha de
      gravação).
    - Jest: `transformIgnorePatterns` inclui `@noble/hashes` (pacote ESM).
  - **Decisão registrada:** o `expo-crypto` do SDK 58 não tem PBKDF2
    nativo, então o cálculo roda em JS/Hermes. As 210 mil iterações da
    primeira versão e depois as 50 mil da v3 ainda deixavam o login lento
    no aparelho; o custo foi reduzido para **10 mil iterações** na v4.
    Contas que já migraram para v3 ou v2 continuam válidas e são
    rehashadas no próximo login. É um equilíbrio assumido para app local
    (abaixo da recomendação OWASP); aumentar o custo exige nova versão de
    `PASSWORD_ALGO`, e um KDF nativo no futuro permite subir as iterações
    sem penalizar a interface.
  - **Feito em:** `620670b` (branch `feature/kdf-senha`), ajuste de
    desempenho `9153fc1` (branch `fix/desempenho-login`) e ajuste de custo
    `8a458b9` (branch `fix/pbkdf2-10k`).
  - **Pronto quando:** novas senhas usam o KDF; contas antigas migram no
    login; testes de hash/verificação passam. → `tsc`, `lint` e 56/56
    testes passam; **falta validar visualmente no aparelho/Expo Go** o
    login de uma conta existente e o tempo do KDF (pendência manual).

- [x] **S-08 · Publicar Termos de Uso** · `P1` · `S` · ✅
  - **Por quê:** define regras, limites de responsabilidade e deixa claro
    que XP/nível são gamificação, não medida clínica.
  - **O que foi feito:**
    - `docs/termos.html` no mesmo visual da Política de Privacidade, com
      aceitação, descrição do app local/offline, saúde e gamificação, conta
      e modo convidado (sem recuperação de senha por e-mail), uso adequado,
      dados/backup/exclusão (links para a política e para a página de
      exclusão), disponibilidade e alterações do app, limitação de
      responsabilidade sem afastar direitos do CDC/LGPD, propriedade
      intelectual, encerramento, alterações dos Termos, legislação e
      contato.
    - `TERMS_URL` e `openTermsOfUse()` em
      `LiftRankApp/src/utils/app-links.ts`, apontando para
      `https://marcooschina.github.io/LiftRank/termos.html`.
    - Botão **TERMOS DE USO** na tela Sobre, ao lado da Política de
      Privacidade.
    - Link para os Termos no rodapé de `docs/privacidade.html`.
  - **Decisão registrada:** os Termos descrevem o app real (sem backend,
    sem nuvem, sem pagamentos/assinaturas nesta versão e sem recuperação
    de senha) e não prometem disponibilidade ininterrupta nem excluem
    direitos do consumidor.
  - **Feito em:** `f9c89e7` (branch `feature/termos-de-uso`).
  - **Pronto quando:** página no ar e acessível no app. → HTML validado,
    `tsc`, lint e 78 testes passam; URL pública
    `https://marcooschina.github.io/LiftRank/termos.html` conferida em
    28/12/2026 (HTTP 200, com links para a política e para a página de
    exclusão; pendência de 404 encerrada); falta conferir o botão **TERMOS
    DE USO** no aparelho/Expo Go (pendência manual).

- [x] **S-09 · Endurecer a política de senha** · `P1` · `S` · ✅
  - **Por quê:** o cadastro aceitava qualquer senha não vazia e a troca
    aceitava apenas 6 caracteres. O reset local sem prova de posse já havia
    sido removido no S-03, então a política se aplica ao cadastro e à troca
    de senha.
  - **O que foi feito:**
    - `PASSWORD_MIN_LENGTH = 8` e `validatePassword()` centralizados em
      `LiftRankApp/src/db/password.ts`: recusa senha curta, senhas comuns
      (lista em português/inglês, incluindo `senha123`, `password`, `qwerty`
      etc.), repetição de um único caractere e sequências óbvias (dígitos,
      alfabeto e teclado, também invertidas).
    - `registerUser` e `changePassword` em `LiftRankApp/src/db/repo.ts`
      chamam `validatePassword()` antes de acessar o banco.
    - `signup.tsx` e `alterar-senha.tsx` usam a mesma validação e mostram o
      placeholder “Mínimo 8 caracteres”.
    - `loginUser` **não** aplica a política: contas antigas com senha curta
      continuam entrando e migram de hash no próximo login.
    - Testes novos em `password-policy.test.ts` e `register-user.test.ts`;
      `change-password.test.ts` e `login-user.test.ts` ganharam casos de
      senha fraca/óbvia e de conta legada com senha curta.
  - **Decisão registrada:** a política vale para novas senhas (cadastro e
    troca), sem bloquear contas existentes; não há reset de senha desde o
    S-03.
  - **Feito em:** `ff7795e` (branch `feature/politica-senha`).
  - **Pronto quando:** validação centralizada e coberta por teste. → `tsc`,
    lint e **103/103 testes em 8 suites** passam; **falta validar no
    aparelho/Expo Go** a recusa de senha curta/óbvia no cadastro e na troca
    e o login de conta antiga com senha curta (pendência manual).

- [x] **S-10 · Testes de exclusão de conta** · `P1` · `S` · ✅
  - **Por quê:** os testes de `deleteUser` usavam banco mockado e não
    provavam a cascata real, a preservação de outra conta nem a limpeza da
    sessão no fluxo do drawer.
  - **O que foi feito:**
    - `deleteAccount(db, userId)` em
      `LiftRankApp/src/utils/account-deletion.ts`: chama `deleteUser` e só
      então `useAuthStore.getState().signOut()`; o `app-drawer.tsx` passou a
      usar o helper.
    - `LiftRankApp/src/utils/account-deletion.test.ts`: teste de integração
      com SQLite real em memória (`node:sqlite`), schema v5 via
      `migrateDbIfNeeded` e `PRAGMA foreign_keys = ON`. Cria duas contas com
      plano, sessão, séries e cardio; exclui uma e confere:
      - remoção em cascata de `plan`, `sessions`, `sets` e `cardio`, sem
        linhas órfãs;
      - preservação da outra conta e do catálogo de exercícios;
      - limpeza do estado e do SecureStore (`signOut`);
      - manutenção da sessão e dos dados quando a conta não existe.
  - **Decisão registrada:** o teste usa SQLite real (não mock) para
    comprovar `ON DELETE CASCADE`; a limpeza da sessão ficou centralizada em
    `deleteAccount` e só ocorre após exclusão bem-sucedida.
  - **Feito em:** `8b15b32` (branch `feature/testes-exclusao-conta`).
  - **Pronto quando:** teste passa em `npx jest --ci`. → `tsc`, lint e
    **105/105 testes em 9 suites** passam; **falta validar no
    aparelho/Expo Go** o fluxo de exclusão pelo drawer (dupla confirmação,
    retorno ao login e preservação de outra conta) — pendência manual.

- [x] **S-11 · Testes de isolamento entre contas** · `P1` · `S` · ✅
  - **Por quê:** as consultas SQLite filtram por `user_id`, mas faltava um
    teste específico garantindo que uma conta não lê nem altera dados de
    outra, inclusive nas chamadas que usam o usuário padrão (convidado,
    `user_id = 1`).
  - **O que foi feito:**
    - `LiftRankApp/src/test-utils/sqlite.ts`: helper compartilhado que adapta
      a API assíncrona do `expo-sqlite` ao SQLite real do Node
      (`node:sqlite`), com `createTestDb`, `countRows`, `insertTestUser` e
      suporte a transações. O teste do S-10 foi refatorado para usá-lo, sem
      adaptador duplicado.
    - `LiftRankApp/src/db/account-isolation.test.ts`: dois testes de
      integração com SQLite real em memória, schema v5 criado por
      `migrateDbIfNeeded`:
      - duas contas (usuário padrão 1 e Ana 2) gravam plano, séries e cardio
        no mesmo dia; leitura de plano, séries, cardio, sessões, último set,
        progressão, estatísticas, volume diário e resumo semanal não vaza
        entre elas; chamadas sem `userId` continuam usando o usuário padrão;
      - escritas (`addToPlan`, `addSet`, `addCardio`, `savePlanChanges` e
        `deleteSession`) de uma conta não alteram nem apagam os dados da
        outra;
      - uma conta vazia não enxerga dados de uma conta com registros
        (consultas vazias, `getLastSet` nulo e estatísticas zeradas).
  - **Decisão registrada:** o isolamento é testado no SQLite real, sem mock,
    cobrindo leitura e escrita; o helper de banco de teste fica compartilhado
    entre os testes de integração.
  - **Feito em:** `6df701b` (branch `feature/testes-isolamento-contas`).
  - **Pronto quando:** teste passa e cobre leitura e escrita. → `tsc`, lint
    e **107/107 testes em 10 suites** passam; **falta validar no
    aparelho/Expo Go** a troca entre duas contas na interface e a ausência de
    dados cruzados entre elas (junto com a validação manual do S-10) —
    pendência manual.

- [x] **S-12 · Auditoria de dependências** · `P1` · `S` · ✅
  - **Por quê:** o projeto estava com 21 pacotes desalinhados do SDK 58,
    dependentes diretos sem uso e um alerta crítico no `npm audit`.
  - **O que foi feito:**
    - `npx expo install --fix` alinhou 18 pacotes ao SDK 58 (`expo ~58.1.4`,
      `expo-router ~58.1.1`, `react-native 0.88.2`, `react-native-worklets
      0.13.3` etc.) e adicionou os plugins `expo-sqlite` e `expo-status-bar`
      em `LiftRankApp/app.json`.
    - Removidos os dependentes diretos sem uso `@expo/ui`,
      `expo-auth-session`, `expo-device`, `expo-glass-effect` e
      `expo-system-ui`; `jest`, `jest-expo` e `@types/jest` passaram para
      `devDependencies`.
    - `npm audit fix` resolveu a vulnerabilidade crítica (`cross-spawn`) e as
      correções seguras disponíveis.
  - **Decisão registrada:** restam 35 alertas (19 moderados, 16 altos, 0
    críticos), sendo 14 em `--omit=dev` (2 moderados, 12 altos), todos na
    cadeia de build/config do Expo (`@expo/cli`, `@expo/config-plugins`,
    `xcode`/`plist` etc.); os demais estão em ferramentas de teste
    (`parse5`/`jsdom` via `jest-expo`) e lint/test (`glob`/`minimatch`). As
    correções sugeridas exigem downgrade quebra-galho (`expo@52`,
    `jest@30.4.2`, `jest-expo@47`), então o risco residual foi aceito e
    permanece monitorado.
  - **Feito em:** `022f3c5` (branch `chore/auditoria-dependencias`).
  - **Pronto quando:** sem alertas críticos e `expo-doctor` limpo. →
    `expo-doctor` **20/20**, `expo install --check` limpo, `tsc`, lint e
    **107/107 testes em 10 suites** passam, e `expo export --platform
    android` passa; `expo export --platform web` falha em
    `expo-sqlite/web/worker.ts` (wasm), por isso a validação histórica usa
    Android. **Falta validar no aparelho/Expo Go e no build EAS** o app após
    o upgrade do SDK 58 — pendência manual.

- [x] **S-13 · Revisar logs** · `P1` · `S` · ✅
  - **Por quê:** logs de produção ou com dados sensíveis (e-mail, senha,
    hash, salt, sessão ou conteúdo de treino) vazariam informações no
    logcat/console do aparelho.
  - **O que foi revisado:** todas as **21 chamadas `console.*`** de
    `LiftRankApp/src`:
    - 19 usam `if (__DEV__) console.warn(...)` diretamente;
    - 2 estão em `logSchemaDiagnostics` (`src/db/migrate.ts`), que retorna
      cedo quando `!__DEV__`; imprimem apenas DDL do schema e booleanos de
      constraints legadas;
    - os demais logs recebem apenas objetos de erro de SQLite/SecureStore/Expo
      ou `result.error` da exclusão de conta — nenhum imprime e-mail, senha,
      hash, salt, sessão ou conteúdo de treino;
    - `LiftRankApp/scripts/reset-project.js` tem `console.log`, mas é script
      de desenvolvimento fora do bundle do app.
  - **Decisão registrada:** manter os logs atuais restritos a `__DEV__`, sem
    log estruturado nem de produção; não foi necessária alteração de código.
  - **Feito em:** 21/12/2026 (branch `chore/revisao-logs`, commit de
    documentação; revisão sem alteração de código).
  - **Pronto quando:** revisão concluída e registrada. → revisão manual
    concluída; `tsc`, lint e **107/107 testes em 10 suites** passam.

- [x] **S-14 · Revisar a exportação de backup** · `P1` · `S` · ✅
  - **Por quê:** `exportDatabaseBackup` inclui nome e e-mail em JSON
    (sem hash). É iniciativa do usuário, mas o arquivo contém dados
    pessoais; antes o app compartilhava texto puro (`Share.share`) sem aviso
    nem nome de arquivo.
  - **O que foi feito:**
    - instalados `expo-file-system` (`~58.0.18`) e `expo-sharing`
      (`~58.0.24`) via `npx expo install`, com o plugin `expo-sharing` em
      `app.json`;
    - criado `src/utils/export-files.ts` com `buildExportFileName` (nomes
      `liftrank-backup-AAAA-MM-DD.json` e
      `liftrank-historico-AAAA-MM-DD.csv`, data local) e `shareExportFile`
      (grava em `Paths.cache` com `overwrite` e abre o seletor do Android
      via `Sharing.shareAsync` com MIME `application/json` ou `text/csv`);
    - a tela Stats passou a exibir um `ConfirmDialog` antes de exportar,
      informando que o arquivo contém dados pessoais, o nome do arquivo e
      que, depois de salvo/enviado, fica fora do controle do LiftRank;
      erros de exportação mostram alerta e são logados só em `__DEV__`;
    - botões ficam desabilitados durante a exportação (guarda por ref para
      evitar duplicidade);
    - `docs/privacidade.html` (seção 4) atualizada com o aviso no app, os
      nomes dos arquivos, a cópia temporária no cache privado e a data de
      atualização (22/12/2026).
  - **Decisão registrada:** a cópia temporária permanece no cache privado
    (pode ser apagada pelo sistema e é sobrescrita na próxima exportação do
    mesmo tipo no mesmo dia), para não quebrar o app de destino que ainda
    pode estar lendo o arquivo. Os 2 novos pacotes trazem 1 alerta alto
    adicional do `npm audit` (`expo-sharing` via `@expo/config-plugins`),
    na mesma cadeia de build/config do Expo já aceita e monitorada no S-12:
    agora são 36 alertas (19 moderados, 17 altos, 0 críticos), 15 em
    `--omit=dev` (2 moderados, 13 altos).
  - **Feito em:** `e81f7de` (branch `feature/exportacao-backup`).
  - **Pronto quando:** aviso exibido e política atualizada (S-04). →
    `tsc`, lint e **114/114 testes em 11 suites** passam (7 novos testes do
    helper, com mocks de `expo-file-system` e `expo-sharing`);
    `expo-doctor` 20/20, `expo install --check` limpo e `expo export
    --platform android` passa. **Falta validar no aparelho/Expo Go** o
    aviso, os nomes dos arquivos e o compartilhamento — pendência manual.

------------------------------------------------------------------------

## P2 — Primeiras atualizações

- [x] **S-15 · Atraso progressivo após tentativas de login falhas** · `P2` · `S` · ✅
  - **Por quê:** valor limitado offline (o ataque real seria no arquivo
    do banco), mas protege contra curiosidade em aparelho compartilhado.
  - **O que foi feito:**
    - criado `src/utils/login-throttle.ts` com contador no
      `expo-sqlite/kv-store` (`liftrank.login-attempts.v1`, guardando só
      `failures` e `blockedUntil`, sem senha nem e-mail) e fallback em
      memória se o armazenamento falhar; registro ausente ou inválido volta
      ao estado zerado;
    - atraso crescente depois de 5 falhas seguidas: 5ª → 5 s, 6ª → 10 s,
      7ª → 20 s e 8ª em diante → 30 s (teto), sem bloqueio permanente; o
      contador só zera em login bem-sucedido;
    - a tela de login mostra a contagem regressiva ("Muitas tentativas.
      Tente novamente em Xs."), desabilita o botão ("AGUARDE (Xs)"), impede
      novas chamadas a `loginUser` durante a espera e restaura o cooldown ao
      reabrir a tela; em falha, registra a tentativa; em sucesso, zera o
      contador;
    - `docs/privacidade.html` (seção 6) atualizada com o atraso progressivo
      e o contador local (data 22/12/2026).
  - **Decisão registrada:** o contador é global do aparelho (não por
    e-mail), para não revelar se uma conta existe, e não há bloqueio
    permanente; contas antigas com senha curta continuam entrando quando a
    senha está correta.
  - **Feito em:** `a373d50` (branch `feature/atraso-tentativas-login`).
  - **Pronto quando:** atraso aplicado e testado. → `tsc`, lint e
    **120/120 testes em 12 suites** passam (6 novos testes do helper com
    mock do `kv-store`); `expo-doctor` 20/20, `expo install --check` limpo
    e `expo export --platform android` passa. **Falta validar no
    aparelho/Expo Go** o atraso progressivo e a contagem regressiva no
    login — pendência manual.

- [x] **S-16 · Expiração de sessão ou bloqueio biométrico** · `P2` · `M` · ✅
  - **Por quê:** antes o app reabria logado para sempre. Não há token, mas
    há dados pessoais na tela.
  - **Decisão registrada:** abordagem escolhida em 28/12/2026 — expirar a
    sessão de conta após **7 dias sem uso** (sem biometria/PIN por
    enquanto), em vez de adicionar `expo-local-authentication`; o modo
    convidado não expira.
  - **O que foi feito:**
    - `src/store/auth-store.ts`: o registro de conta no SecureStore agora
      inclui `lastActiveAt` (epoch ms do último uso, sem senha/nome/e-mail);
      sessões do formato anterior sem esse campo continuam válidas e são
      migradas no próximo uso;
    - `SESSION_IDLE_TIMEOUT_MS` (7 dias) e `isAccountSessionExpired`: após
      7 dias completos sem uso, a restauração remove a sessão salva e volta
      ao login sem consultar o banco; dentro do prazo, renova o último uso;
    - ao ir para segundo plano, `touchAuthSession` atualiza o último uso;
      ao voltar ao primeiro plano, `checkAuthSessionExpiry` encerra a
      sessão se expirou ou renova o horário, ligado ao `AppState` em
      `src/app/_layout.tsx`;
    - `docs/privacidade.html` (seção 3) atualizada com a expiração de 7
      dias e o registro mínimo de último uso; data 28/12/2026;
    - patches do SDK 58 alinhados com `npx expo install --fix` (`15f9e19`:
      `expo ~58.1.5`, `expo-router ~58.1.2`, `expo-sqlite ~58.0.20`, entre
      outros) para manter `expo-doctor` 20/20; o `npm audit` passou a
      registrar 24 alertas residuais (20 moderados, 4 altos, 0 críticos),
      sendo 3 moderados de produção (`expo`/`@expo/fingerprint`/`minimatch`)
      e nenhum alto de produção.
  - **Feito em:** `15f9e19` (deps) e `af90219` (código), branch
    `feature/expiracao-sessao`.
  - **Pronto quando:** comportamento definido, implementado e testado. →
    `tsc`, lint e **129/129 testes em 12 suites** passam (9 novos casos em
    `auth-store.test.ts`: expiração no limite de 7 dias, renovação dentro
    do prazo, sessão antiga sem `lastActiveAt`, convidado sem expiração,
    validação de formato, `touchAuthSession` e `checkAuthSessionExpiry`);
    `expo-doctor` 20/20, `expo install --check` limpo e `expo export
    --platform android` passa. **Falta validar no aparelho/Expo Go** a
    expiração após 7 dias e o retorno ao login — pendência manual.

- [x] **S-17 · Mapa de dados LGPD formal** · `P2` · `M` · ✅
  - **O que fazer:** inventário por categoria (conta, treino,
    gamificação), finalidade, base legal, retenção e onde fica.
  - **O que foi feito:** documento interno `mapa_dados_lgpd.md` (fora de
    `docs/`, que é público), conferido contra o schema v5
    (`LiftRankApp/src/db/migrate.ts`), o repositório
    (`LiftRankApp/src/db/repo.ts`), a sessão no SecureStore, o `kv-store` de
    tentativas de login, a exportação em `Paths.cache` e o canal de suporte:
    - inventário em 8 categorias (conta, perfil convidado, treino,
      gamificação derivada em memória, sessão ativa, tentativas de login,
      exportações JSON/CSV e e-mails de suporte), com dados, onde fica,
      finalidade, base legal (arts. 7º, V/IX/II, 18 e 37 da LGPD), retenção
      e descarte atuais;
    - observações fiéis ao app: coluna legada `password` vazia (remoção
      S-21), hash/salt fora da exportação, expiração de 7 dias só para
      conta, backup Android desativado, logs só em `__DEV__`;
    - minimização (lista do que não é coletado), avaliação de dados
      sensíveis (art. 11) e menores (art. 14), consentimento (não usado
      hoje) e cookies/rastreadores (nenhum no app);
    - compartilhamento e terceiros (GitHub Pages, Google Play, Gmail/Google
      e Expo/EAS), controles de segurança, lacunas (S-18 retenção, S-19
      incidentes, S-21 coluna legada, S-22 SQLite) e processo do canal
      `contato.liftrank@gmail.com` para direitos do titular.
  - **Decisão registrada:** documento interno aprovado para uso interno pelo
    mantenedor em 28/12/2026; não é publicado no app/GitHub Pages, não
    substitui parecer jurídico e deve ser revisado quando mudar categoria de
    dado, backend, pagamentos, IA, faixa etária ou fornecedor.
  - **Feito em:** `mapa_dados_lgpd.md` (branch `feature/mapa-dados-lgpd`);
    sem alteração de código do app.
  - **Pronto quando:** documento interno aprovado. → mapa versionado,
    registrado em `backlog_seguranca.md`, `IDEIAS_seguranca.md` e
    `HISTORICO.md`; `tsc`, lint e **129/129 testes em 12 suites** seguem
    passando (validação de regressão, sem mudança de comportamento).

- [x] **S-18 · Definir retenção e descarte** · `P2` · `S` · ✅
  - **O que fazer:** prazos por categoria, o que a exclusão de conta
    apaga e o que a desinstalação elimina.
  - **O que foi feito:**
    - `mapa_dados_lgpd.md` atualizado para a versão 1.1: nova seção 7
      (regra formal de retenção e descarte) com prazo por categoria e
      tabela do efeito de cada ação de descarte; seção 8 e histórico de
      revisões atualizados;
    - regra definida: conta e treinos ficam no aparelho até exclusão da
      conta, apagar os registros, limpar os dados do app ou desinstalar
      (sem retenção pós-exclusão nem cópia para recuperação); sessão de
      conta expira em até 7 dias sem uso e a de convidado só sai no
      logout/limpeza/desinstalação; contador de tentativas zera no login
      bem-sucedido e, sem sucesso, fica até limpar/desinstalar; cópia de
      exportação no cache fica até sobrescrita na próxima exportação do
      mesmo tipo no mesmo dia, limpeza do sistema/app ou desinstalação;
      **mensagens de e-mail do suporte ficam até 12 meses após o
      encerramento da solicitação**, salvo dever legal de conservação;
      backup automático do Android desativado, sem backup em nuvem;
    - exclusão de conta no drawer remove `users` + `plan`, `sessions`,
      `sets` e `cardio` em cascata, limpa a sessão e preserva o catálogo
      `exercises`, outras contas, contador de tentativas e arquivos já
      exportados; limpar os dados/desinstalar remove todos os dados locais
      do app (contas, treinos, sessão, contador e cache), sem afetar
      arquivos salvos fora do app nem e-mails;
    - `docs/privacidade.html`: seção 7 reforça exclusão imediata/definitiva
      e irreversível ao limpar/desinstalar (inclusive outras contas); seção
      8 detalha os prazos por categoria (conta/treinos, sessão de conta e
      convidado, contador de tentativas, arquivos exportados e mensagens
      de e-mail com o prazo de 12 meses); data mantida em 28/12/2026.
  - **Decisão registrada:** prazo de 12 meses para mensagens de e-mail
    após o encerramento do atendimento (salvo obrigação legal/exercício
    regular de direitos); nenhuma retenção pós-exclusão para dados locais;
    sem alteração de código do app.
  - **Feito em:** branch `feature/retencao-descarte` (commit de
    documentação; `mapa_dados_lgpd.md` v1.1 + `docs/privacidade.html`).
  - **Pronto quando:** regra escrita e refletida na política. → regra
    versionada no mapa, Política de Privacidade atualizada, registrada em
    `backlog_seguranca.md`, `IDEIAS_seguranca.md` e `HISTORICO.md`;
    `tsc`, lint e **129/129 testes em 12 suites** seguem passando
    (validação de regressão, sem mudança de comportamento).

- [x] **S-19 · Procedimento de resposta a incidentes** · `P2` · `S` · ✅
  - **O que fazer:** documento curto com identificação, contenção,
    avaliação, correção e comunicação à ANPD quando aplicável.
  - **O que foi feito:** documento interno `plano_resposta_incidentes.md`
    (v1.0, fora de `docs/`, acessível ao mantenedor), fiel ao app
    local/offline:
    - escopo com os canais de risco reais (aparelho do titular, arquivos
      exportados, canal de e-mail, contas do mantenedor/repositório/Pages,
      EAS/Play e dependências), sem logs de produção ou monitoramento;
    - identificação e registro com ficha e classificação baixo/médio/alto;
    - contenção por cenário (revogar sessões/senhas e 2FA, remover conteúdo
      público, rotacionar segredos, pausar distribuição se preciso, orientar
      o titular sobre aparelho/arquivo exportado);
    - avaliação de risco/dano relevante (art. 48 da LGPD), dados sensíveis
      (art. 11), menores (art. 14) e responsabilidade de terceiros;
    - comunicação à ANPD (prazo geral de 3 dias úteis da Resolução CD/ANPD
      nº 15/2024, conferindo regra vigente e aplicabilidade a agente de
      pequeno porte no caso concreto) e aos titulares quando aplicável, com
      registro da decisão de não comunicar;
    - correção/prevenção em branch isolada com validação, encerramento,
      lições aprendidas, retenção do registro e ficha-modelo na seção 8.
  - **Decisão registrada:** documento interno aprovado para uso interno em
    28/12/2026; não é publicado no app/GitHub Pages, não substitui parecer
    jurídico e deve ser revisado se o app ganhar backend, logs de produção,
    pagamentos, IA ou outro operador.
  - **Feito em:** `plano_resposta_incidentes.md`; `mapa_dados_lgpd.md` v1.2
    (seção 8 e referências); branch `feature/resposta-incidentes`; sem
    alteração de código do app.
  - **Pronto quando:** documento acessível ao mantenedor. → procedimento
    versionado e registrado em `backlog_seguranca.md`,
    `IDEIAS_seguranca.md` e `HISTORICO.md`; `tsc`, lint e **129/129 testes
    em 12 suites** seguem passando (validação de regressão, sem mudança de
    comportamento).

- [x] **S-20 · Migrar a sessão para `expo-secure-store`** · `P2` · `S` · ✅
  - **Por quê:** a sessão era persistida pelo `zustand/middleware/persist` no
    `expo-sqlite/kv-store` (SQLite sem criptografia) com nome/e-mail, sem
    restauração explícita nem splash aguardando a validação. O app é local e
    não tem tokens, backend, expiração ou renovação de sessão (S-16 e S-23
    seguem pendentes).
  - **O que foi feito:**
    - `npx expo install expo-secure-store` (`~58.0.4`), com o plugin
      `expo-secure-store` em `LiftRankApp/app.json`.
    - `src/store/auth-store.ts` reescrito: estado explícito
      `loading | unauthenticated | authenticated | guest`; registro mínimo
      versionado no SecureStore — conta
      `{ version: 1, mode: 'account', userId }` e convidado
      `{ version: 1, mode: 'guest' }` — sem senha, hash, nome ou e-mail. O
      nome/e-mail são carregados do SQLite após validar o `userId` com
      `getUserById` (`src/db/repo.ts`). Na web, sem SecureStore, o mesmo
      registro mínimo usa o `kv-store` como fallback.
    - Migração da chave antiga `liftrank:auth-session` do `kv-store`: só
      restaura após validar a conta no SQLite, grava o formato novo no
      SecureStore e remove a chave antiga; sessão antiga inválida ou
      corrompida também é removida. Registro seguro corrompido, versão
      desconhecida, conta inexistente ou falha de leitura/validação → limpa e
      volta ao login.
    - `restoreAuthSession(db)` é idempotente e compartilha uma única promessa
      em chamadas concorrentes, evitando leituras/validações duplicadas.
    - `src/app/_layout.tsx`: splash mantida até fontes + migração do SQLite +
      restauração; `Stack.Protected` bloqueia `(tabs)` sem sessão
      (redireciona ao login) e `(auth)` para conta autenticada (redireciona a
      `/`); `key` por sessão remonta as telas na troca de conta. Convidado
      acessa tabs e também o login/cadastro para entrar numa conta.
    - `login.tsx`, `signup.tsx`, `app-drawer.tsx` (logout e exclusão) e
      `stats.tsx` aguardam `signIn`, `enterGuestMode` ou `signOut`; logout
      limpa o estado em memória e remove SecureStore e chave antiga. Sem
      cache global de consultas, as telas privadas são desmontadas ao sair.
    - `src/store/auth-store.test.ts` (16 casos) e testes de `getUserById` em
      `src/db/repo.test.ts` (6 casos): persistência mínima, restauração de
      conta/convidado, sessão ausente/corrompida/conta inexistente, falhas de
      SecureStore/SQLite, migração legada, concorrência, logout e falha de
      gravação.
  - **Decisão registrada:** persistência sempre ativa para conta e convidado
    (sem checkbox); validação local contra `users`; nenhum token, refresh ou
    expiração simulados. S-16 (expiração/biometria) e S-23 (backend/RLS)
    continuam pendentes.
  - **Feito em:** `135a579` (branch `feature/persistencia-sessao`).
  - **Pronto quando:** a sessão sobrevive a fechar o app/reiniciar o aparelho,
    o logout remove as credenciais e a troca de conta isola os dados. →
    Coberto por `tsc`, lint e 78 testes unitários; **falta validação manual no
    aparelho/Expo Go** (fechar/reabrir, reiniciar, logout, troca de conta,
    convidado e splash sem piscar o login).

- [x] **S-21 · Remover a coluna legada `password`** · `P2` · `S` · ✅
  - **O que fazer:** migração v6 removendo a coluna, após confirmar que
    não há mais contas no formato antigo.
  - **O que foi feito:**
    - `src/db/migrate.ts`: `DATABASE_VERSION` v6 e novo passo
      `removeLegacyPasswordColumn`, que reconstrói `users` sem `password`
      preservando ids, nome, e-mail, hash/salt/algo e `created_at`, com FKs
      desligadas durante a troca e transação com rollback em caso de erro;
      contas que ainda estivessem em texto puro (sem hash) são convertidas
      antes de remover a coluna. O diagnóstico `__DEV__` avisa se a coluna
      legada reaparecer.
    - `src/db/repo.ts`: `registerUser`, `loginUser` e `changePassword` não
      citam mais `password`; `verifyUserPassword` usa apenas hash/salt/algo e
      o fallback de comparação em texto puro foi removido.
    - Testes: `test-utils/sqlite.ts` sem a coluna; `login-user.test.ts`,
      `change-password.test.ts` e `register-user.test.ts` ajustados (os casos
      de conta em texto puro saíram); novo `migrate.test.ts` (2 casos) cobre
      migração v5 → v6 com SQLite real, preservação de contas/plano/sessões/
      séries, FKs, login de conta existente e legada, exclusão em cascata,
      inserção nova e passo idempotente quando a coluna já não existe.
    - `mapa_dados_lgpd.md` v1.3 (schema v6, inventário, seção 8 e histórico),
      `IDEIAS_seguranca.md` (schema v6, tabela `users`, contagem de testes) e
      `HISTORICO.md` (Etapa 24).
  - **Feito em:** branch `feature/remover-coluna-password`; `mapa_dados_lgpd.md`
    v1.3.
  - **Pronto quando:** migração aplicada e testes de login passando. →
    `npx tsc --noEmit`, `npx expo lint` e `npx jest --ci` → **129/129 testes
    em 13 suites**; falta validação manual no aparelho/Expo Go (login com
    conta existente e cadastro novo após atualizar o app sobre um banco v5).

- [x] **S-22 · Avaliar criptografia do SQLite (SQLCipher)** · `P2` · `L` · ✅
  - **Por quê:** o Android já criptografa o armazenamento (FBE) quando o
    aparelho está bloqueado. SQLCipher exigiria build nativo e chave.
  - **O que foi feito:** avaliação de custo/benefício registrada em
    `decisao_criptografia_sqlite.md` v1.0 (documento interno aprovado para
    uso interno em 28/12/2026). O `expo-sqlite ~58.0.20` suporta SQLCipher
    via plugin (`useSQLCipher: true`) em Android, iOS e macOS, mas não no
    Expo Go nem na web; exige build nativo novo (`prebuild`/EAS, não OTA),
    gestão de chave no SecureStore, `PRAGMA key` logo após abrir e
    `PRAGMA cipher_version` para confirmar, migração explícita do banco em
    texto puro existente, tratamento de conexões extras
    (`withExclusiveTransactionAsync` em `savePlanChanges` não herda a
    chave e o `kv-store` abre banco próprio sem chave) e nova matriz de
    testes manuais.
  - **Decisão:** **não adotar o SQLCipher agora**; manter os controles
    compensatórios (armazenamento privado + criptografia do dispositivo,
    `minSdk 24`, `android.allowBackup: false`, PBKDF2+salt, coluna legada
    removida no S-21, sessão no SecureStore, sem backend/nuvem, logs em
    `__DEV__`) e o risco residual aceito (acesso local por aparelho
    desbloqueado/comprometido ou extração dos arquivos privados). Seis
    gatilhos de revisão (dados sensíveis/saúde, backend/pagamentos/IA/nuvem,
    exigência de loja/auditoria/incidente, development builds nativos,
    aumento de base/marketing, revisão anual) e o roteiro caso a decisão mude
    estão no documento.
  - **Docs:** `decisao_criptografia_sqlite.md` v1.0, `mapa_dados_lgpd.md`
    v1.4 (seções 1 e 8, referências e histórico), `backlog_seguranca.md`,
    `IDEIAS_seguranca.md` e `HISTORICO.md` (Etapa 25). `docs/privacidade.html`
    (seção 3) já informava que o banco não é criptografado separadamente e
    permanece correto; `plano_resposta_incidentes.md` não precisou mudar.
  - **Feito em:** branch `feature/avaliar-sqlcipher`;
    `decisao_criptografia_sqlite.md` v1.0.
  - **Pronto quando:** decisão documentada. → Decisão registrada e aprovada
    para uso interno; sem alteração de código do app, `npx tsc --noEmit`,
    `npx expo lint` e `npx jest --ci` → **129/129 testes em 13 suites**;
    sem pendência manual específica do S-22.

------------------------------------------------------------------------

## P3 — Futuro/condicional

- [ ] **S-23 · Backend e sincronização (Supabase + RLS)** · `P3` · `L`
  - **Quando:** só se houver conta entre aparelhos ou sincronização.
  - **O que fazer:** migrar dados, adotar autenticação gerenciada,
    habilitar RLS em todas as tabelas expostas e mover operações
    privilegiadas para o servidor.
  - **Pronto quando:** isolamento entre contas testado com duas contas.

- [ ] **S-24 · Pagamentos com validação no servidor** · `P3` · `L`
  - **Quando:** o modelo comercial estiver definido.
  - **O que fazer:** checkout no provedor, webhooks assinados,
    idempotência, estado da assinatura só no servidor e cancelamento.
  - **Pronto quando:** fluxo completo testado, incluindo falhas.

- [ ] **S-25 · IA via backend** · `P3` · `L`
  - **Quando:** a funcionalidade existir.
  - **O que fazer:** chamadas apenas pelo backend, sem chave no app;
    minimizar dados, limitar custo e documentar o uso.
  - **Pronto quando:** nenhuma chave privada no bundle e limites ativos.

- [ ] **S-26 · Monitoramento e backups automáticos** · `P3` · `L`
  - **Quando:** houver backend/servidor.
  - **O que fazer:** alertas, logs estruturados, backup periódico com
    teste de restauração.
  - **Pronto quando:** restauração testada de ponta a ponta.

- [ ] **S-27 · MFA e privilégios administrativos** · `P3` · `L`
  - **Quando:** existir painel administrativo.
  - **O que fazer:** acesso mínimo, MFA e registro de ações.
  - **Pronto quando:** painel auditável.

------------------------------------------------------------------------

## Fora de escopo por enquanto

Itens do plano que **não** se aplicam ao app atual. Não criar tarefa
enquanto a arquitetura não mudar:

| Item | Motivo |
|---|---|
| Rate limiting de API | Não existe API. |
| CORS, CSP, CSRF | Não há servidor web nem cookies de sessão. |
| RLS | Não há Supabase/PostgreSQL. |
| Criptografia em trânsito | Não há tráfego de dados do app. |
| Backup automático do servidor | Não há servidor; a exportação manual cobre. |
| Contratos com operadores | Único serviço externo é o GitHub Pages (estático). |
| Verificação de e-mail | Exigiria backend ou provedor de e-mail. |
| Logs de produção e alertas | Não há infraestrutura para monitorar. |

------------------------------------------------------------------------

## Rastreabilidade com `IDEIAS_seguranca.md`

| Elementos do plano | Itens deste backlog |
|---|---|
| #1 Autenticação segura | S-03, S-07, S-09, S-15, S-16 |
| #2 Controle de acesso | S-02, S-11 |
| #3 Criptografia / #4 HTTPS | S-22 (avaliado; não adotar SQLCipher agora — ver `decisao_criptografia_sqlite.md`) |
| #5 Hashing de senhas | S-07 |
| #6 SQL Injection | Já resolvido (consultas parametrizadas) |
| #8 Rate limiting | S-15 |
| #10 Dependências | S-12 |
| #11 Política de Privacidade | S-04 |
| #17 Direitos dos titulares | S-02, S-06 |
| #18 Exclusão de dados | S-02 |
| #19 Retenção | S-18 |
| #21 Termos de Uso | S-08 |
| #31 Backups | S-01, S-14 |
| #32 Logs | S-13 |
| #34–#35 Incidentes | S-19 |
| #36 Testes de segurança | S-10, S-11 |
| #39 Vulnerabilidades | S-12 |
| Pagamentos / IA / Supabase | S-23, S-24, S-25 |

------------------------------------------------------------------------

## Ordem de execução sugerida

1. **Fechar o risco de dados na nuvem:** S-01 ✅ → S-04 ✅.
2. **Fechar os fluxos de conta:** S-02 ✅ → S-03 ✅ → S-06 ✅.
3. **Preparar a loja:** S-05 (⛔ bloqueado pelo acesso ao Play Console; URL de exclusão já publicada).
4. **Endurecer:** S-07 ✅ → S-20 ✅ → S-09 ✅ → S-10 ✅ → S-11 ✅ → S-12 ✅ → S-13 ✅ → S-14 ✅ → S-15 ✅ → S-16 ✅ → S-17 ✅ → S-18 ✅ → S-19 ✅ → S-21 ✅ → S-22 ✅ (P1 e P2 completos; S-22 avaliado com decisão de não adotar SQLCipher agora).
5. **Publicar:** S-08 ✅ (Termos publicados e linkados no app; URL conferida em 28/12/2026 — HTTP 200).
6. **Antes de publicar:** fechar as decisões e processos do checklist
   (restauração de backup, licenças, vulnerabilidades, contas do mantenedor,
   revisão de código, revisão jurídica e registro de riscos), o S-05 e as
   validações manuais.
7. **Depois do lançamento:** P3 (S-23 a S-27) conforme prioridade de produto; P2 completo.

## Checklist de fechamento pré-lançamento

Revisado em 28/12/2026. Reúne o que ainda depende de fatores externos ao
repositório (Play Console/AAB e aparelho físico/Expo Go) e as decisões e
processos acionáveis que não são itens P0–P3 do backlog.

### URLs públicas (conferidas em 28/12/2026)

| Página | URL | Resultado |
|---|---|---|
| Política de Privacidade | <https://marcooschina.github.io/LiftRank/privacidade.html> | HTTP 200; título e links para Termos e exclusão corretos |
| Termos de Uso | <https://marcooschina.github.io/LiftRank/termos.html> | HTTP 200; título e links para Política e exclusão corretos (pendência de 404 do S-08 encerrada) |
| Exclusão de conta | <https://marcooschina.github.io/LiftRank/excluir-conta.html> | HTTP 200; título e link para a Política corretos |

> Conferir novamente se houver novo push em `docs/` antes de enviar à loja.

### Play Console e AAB (S-05, bloqueado por acesso externo)

- [ ] Ter acesso ao Play Console (app `com.heymar.liftrank`).
- [ ] Gerar/baixar o AAB de produção pelo EAS (`eas.json`, perfil
  `production`, `buildType: app-bundle`).
- [ ] Play Console → **Segurança dos dados**: “nenhum dado coletado” e
  “nenhum dado compartilhado”; não marcar criptografia em trânsito/práticas
  de segurança; anúncios = não; acesso = o modo convidado funciona sem conta.
- [ ] Play Console → **Exclusão de conta**: informar exclusão no app
  (**menu → Excluir conta**) e a URL
  `https://marcooschina.github.io/LiftRank/excluir-conta.html`.
- [ ] Informar a URL da Política de Privacidade
  (`https://marcooschina.github.io/LiftRank/privacidade.html`) e a dos
  Termos de Uso (`https://marcooschina.github.io/LiftRank/termos.html`) nos
  campos aplicáveis.
- [ ] Revisar a prévia/declarações e salvar/enviar para revisão.
- [ ] Conferir no app publicado os botões de Política e Termos (os links
  públicos já respondem 200).

### Validações manuais no aparelho/Expo Go

Fazer em um aparelho Android (ou build EAS) e, quando possível, em um banco
existente antes de atualizar:

- [ ] **S-20/S-16 (sessão):** login e convidado; fechar/reabrir e reiniciar o
  aparelho mantendo a sessão; logout limpa o SecureStore e volta ao login;
  splash não pisca o login; modo convidado não expira; expiração da conta
  após 7 dias sem uso (lógica coberta em teste; simular no aparelho se
  possível) e retorno ao login.
- [ ] **S-10/S-11/S-20 (contas):** entrar com duas contas diferentes e
  confirmar que plano, histórico e estatísticas não vazam entre elas; excluir
  uma conta pelo drawer (**Excluir conta** → **Continuar** → **Excluir
  tudo**), confirmar retorno ao login e preservação da outra conta.
- [ ] **S-07/S-09 (senha):** login de conta existente e tempo do KDF; recusa
  de senha curta/óbvia no cadastro e na troca; conta antiga com senha curta
  continua entrando; troca de senha exige a senha atual.
- [ ] **S-15 (login):** após 5 falhas seguidas, conferir o atraso progressivo
  (5 s a 30 s), a contagem regressiva e o botão desabilitado; login correto
  zera o contador.
- [ ] **S-14 (exportação):** aviso de confirmação antes de gerar; arquivos
  `liftrank-backup-AAAA-MM-DD.json` e `liftrank-historico-AAAA-MM-DD.csv` no
  cache privado; seletor de compartilhamento abre; dados coerentes.
- [ ] **S-08/Termos e navegação:** botão **TERMOS DE USO** e link da Política
  abrem as URLs no navegador; sem sessão, rotas protegidas redirecionam para
  o login; com sessão, login/cadastro redirecionam para o app (correção
  `0dd919c`).
- [ ] **S-12/SDK 58:** abrir o app após o upgrade do SDK 58 e, quando houver
  build EAS, repetir login, treino, histórico e exportação no build.
- [ ] **S-21 (migração v6):** atualizar o app sobre um banco v5 existente e
  confirmar login com conta existente, cadastro novo e dados preservados.

### Decisões e processos antes do lançamento

Itens acionáveis que não têm código no app atual; cada um deve ser decidido
ou registrado antes de enviar à loja:

- [ ] **Restauração de backup:** hoje o app só exporta JSON/CSV
  (`repo.ts`: `exportDatabaseBackup` e `exportWorkoutsCsv`); não há
  importação/restauração. Decidir entre implementar import/restore ou
  registrar formalmente que o arquivo é apenas exportação (com aviso na
  política/estatísticas, se necessário) e validar manualmente o JSON gerado.
- [ ] **Licenças de terceiros (#29):** conferir e registrar as licenças das
  bibliotecas npm, das fontes `@expo-google-fonts/*` (Barlow, JetBrains
  Mono, Oswald e Press Start 2P — verificar OFL/Apache e avisos exigidos),
  dos ícones/imagens/sons em `assets/` e de qualquer conteúdo de terceiros;
  gerar/guardar o aviso de licenças.
- [ ] **Gestão de vulnerabilidades (#39):** definir cadência de `npm audit`,
  `expo-doctor` e atualização do SDK; revisar periodicamente os alertas
  residuais (24 em 28/12/2026: 20 moderados, 4 altos, 0 críticos; 3
  moderados de produção e nenhum alto em produção) e registrar decisões.
- [ ] **Contas, 2FA e segredos do mantenedor (#38):** ativar 2FA e acesso
  mínimo nas contas GitHub, Expo/EAS, Play Console e e-mail
  `contato.liftrank@gmail.com`; registrar onde ficam credenciais/recuperação.
  O app não tem backend nem segredos no bundle.
- [ ] **Revisão de código e segurança (#37):** definir checklist de revisão
  antes de releases/publicação e se haverá revisão independente; já existe o
  fluxo de branch isolada + revisão de diff + testes.
- [ ] **Revisão jurídica:** validar Política de Privacidade, Termos de Uso e
  `mapa_dados_lgpd.md` com profissional qualificado antes do lançamento (os
  documentos declaram que não substituem parecer jurídico).
- [ ] **Registro consolidado de riscos e decisões de lançamento:** consolidar
  em um documento a decisão do S-22 (não adotar SQLCipher agora, com gatilhos
  e risco residual), o backup apenas de exportação, as pendências manuais
  aceitas e a checklist de lançamento.
- [ ] **Opcional — “Meus dados” / V7:** avaliar tela dedicada para visualizar
  dados da conta e edição de nome/e-mail no app (V7 do backlog visual); hoje a
  consulta é feita pela exportação e a correção pode ser pedida pelo canal de
  suporte.

### Itens sem pendência manual específica

S-01, S-02, S-03, S-04, S-06, S-13, S-17, S-18, S-19 e S-22: cobertos por
código/testes/documentação e, quando aplicável, pelas URLs conferidas acima.
S-23 a S-27 seguem condicionais (P3) e não são pendências do app atual.

## Como atualizar este backlog

1. Ao concluir um item, troque `[ ]` por `[x]` e o status no índice
   para ✅, citando o commit.
2. Atualize a tabela de **Progresso**.
3. Atualize o **Próximo a fazer**.
4. Registre a etapa no `HISTORICO.md`.

## Definição de pronto (geral)

Uma tarefa só fecha quando:

- o comportamento foi implementado e testado no aparelho;
- `npx tsc --noEmit`, `npx expo lint` e `npx jest --ci` passam;
- a Política de Privacidade e o formulário da Play continuam coerentes;
- a decisão foi registrada no `HISTORICO.md` (quando for etapa
  relevante).

## Registro de mudanças

| Data | Mudança |
|---|---|
| 16/12/2026 | Criação do backlog com 27 itens (P0–P3). |
| 16/12/2026 | Índice completo com status, progresso e "próximo a fazer"; S-01 marcado como feito (`8fc85f6`). |
| 16/12/2026 | S-02 concluído (`3ee0cac`): exclusão de conta no drawer, cascata com FK ligada e sessão limpa; próximo é S-03. |
| 16/12/2026 | S-03 concluído (`1fa02d4`): reset sem prova removido, "Alterar senha" exige senha atual, "Esqueci" honesto e política atualizada; próximo é S-04. |
| 16/12/2026 | S-04 concluído (`6b313ae`): política revisada com backup Android, exportação, exclusão, retenção, LGPD e prazos de contato; próximo é S-05. |
| 16/12/2026 | S-06 concluído (`9801f0a`): página web de exclusão publicada e linkada na política; S-05 segue bloqueado pelo Play Console, com respostas preparadas; próximo executável é S-07. |
| 16/12/2026 | S-07 concluído (`620670b`): senhas novas em PBKDF2-HMAC-SHA256 e rehash transparente de contas legadas no login; 52 testes passando; próximo executável é S-08. |
| 16/12/2026 | Ajuste de desempenho do S-07 (`9153fc1`): custo reduzido para 50 mil iterações (`pbkdf2-sha256-v3`), contas v2 continuam válidas e migram no login; telas de login/cadastro com estado de carregamento; 54 testes passando. |
| 16/12/2026 | Novo ajuste de custo do S-07 (`8a458b9`): `pbkdf2-sha256-v4` com 10 mil iterações; contas v3/v2/v1 migram no login; 56 testes passando. |
| 18/12/2026 | S-20 concluído (`135a579`): sessão mínima versionada no `expo-secure-store` (conta só `userId`; convidado só modo), migração/remoção do `kv-store`, restauração única validada no SQLite, splash sem piscar login, `Stack.Protected` e limpeza no logout; 78 testes passando; próximo executável é S-08. |
| 21/12/2026 | S-08 concluído (`f9c89e7`): Termos de Uso publicados em `docs/termos.html`, link no rodapé da política e botão na tela Sobre; 78 testes passando; próximo executável é S-09. |
| 21/12/2026 | S-09 concluído (`ff7795e`): política de senha com mínimo de 8 caracteres e bloqueio de senhas comuns/óbvias no cadastro e na troca, sem bloquear login de contas antigas; 103 testes passando em 8 suites; próximo executável é S-10. |
| 21/12/2026 | S-10 concluído (`8b15b32`): teste de integração com SQLite real cobre exclusão em cascata, isolamento entre contas e limpeza da sessão via `deleteAccount`; 105 testes passando em 9 suites; próximo executável é S-11. |
| 21/12/2026 | S-11 concluído (`6df701b`): helper de SQLite real compartilhado e testes de integração cobrem isolamento de leitura e escrita entre contas, usuário padrão e conta vazia; 107 testes passando em 10 suites; próximo executável é S-12. |
| 21/12/2026 | S-12 concluído (`022f3c5`): SDK 58 alinhado (`expo install --fix`), pacotes sem uso removidos, `jest`/`jest-expo`/`@types/jest` em `devDependencies`, 0 vulnerabilidades críticas e 35 residuais aceitas/monitoradas (14 de produção na cadeia de build/config do Expo); `expo-doctor` 20/20, 107 testes passando e `expo export --platform android` ok; próximo executável é S-13. |
| 21/12/2026 | S-13 concluído (revisão sem alteração de código): 21 chamadas `console.*` em `src` revisadas, todas restritas a `__DEV__` e sem e-mail, senha, hash, sessão ou conteúdo de treino; 107 testes passando; próximo executável é S-14. |
| 22/12/2026 | S-14 concluído (`e81f7de`): aviso via `ConfirmDialog` antes de exportar, arquivos reais `liftrank-backup-AAAA-MM-DD.json` e `liftrank-historico-AAAA-MM-DD.csv` no cache privado via `expo-file-system` + `expo-sharing`, política atualizada e 7 testes do helper; 114 testes passando em 11 suites; P1 completo; próximo executável é S-15 (P2). |
| 22/12/2026 | S-15 concluído (`a373d50`): atraso progressivo no login após 5 falhas seguidas (5 s a 30 s, com teto e sem bloqueio permanente), contador em memória/`kv-store` zerado no sucesso, contagem regressiva e botão desabilitado na tela, política atualizada e 6 testes do helper; 120 testes passando em 12 suites; próximo executável é S-16. |
| 28/12/2026 | Patches do SDK 58 alinhados (`15f9e19`, `expo install --fix`) para `expo-doctor` 20/20; `npm audit` passou a 24 alertas residuais (20 moderados, 4 altos, 0 críticos), 3 moderados de produção e nenhum alto em produção. |
| 28/12/2026 | S-16 concluído (`af90219`): sessão de conta expira após 7 dias sem uso (`lastActiveAt` no SecureStore, renovado ao abrir/voltar ao app e ao ir para segundo plano), sessões antigas migram, modo convidado não expira, política atualizada e 9 novos testes; 129 testes passando em 12 suites; próximo executável é S-17. |
| 28/12/2026 | S-17 concluído (`mapa_dados_lgpd.md`, branch `feature/mapa-dados-lgpd`): mapa de dados LGPD interno aprovado para uso interno, com inventário por categoria (conta, convidado, treino, gamificação, sessão, tentativas de login, exportações e suporte), finalidade, base legal, retenção atual, onde fica, dados sensíveis/menores, terceiros e processo de direitos; sem alteração de código; 129 testes seguem passando em 12 suites; próximo executável é S-18 (retenção e descarte). |
| 28/12/2026 | S-18 concluído (branch `feature/retencao-descarte`): regra formal de retenção e descarte no `mapa_dados_lgpd.md` v1.1 (seção 7) e refletida na Política de Privacidade seções 7 e 8 — conta/treinos até exclusão/limpeza/desinstalação sem retenção pós-exclusão, sessão de conta até 7 dias sem uso, tentativas até login bem-sucedido, cache até sobrescrita/limpeza, e-mails de suporte até 12 meses após o encerramento; exclusão de conta em cascata vs. limpeza/desinstalação de todos os dados locais documentadas; sem alteração de código; 129 testes seguem passando em 12 suites; próximo executável é S-19 (resposta a incidentes). |
| 28/12/2026 | S-19 concluído (branch `feature/resposta-incidentes`): procedimento interno de resposta a incidentes em `plano_resposta_incidentes.md` v1.0 (identificação, contenção, avaliação, comunicação à ANPD/titulares quando aplicável, correção, encerramento e ficha-modelo), `mapa_dados_lgpd.md` v1.2 apontando o procedimento; sem alteração de código; 129 testes seguem passando em 12 suites; próximo executável é S-21 (coluna legada `password`). |
| 28/12/2026 | S-21 concluído (branch `feature/remover-coluna-password`): schema v6 remove a coluna legada `password` reconstruindo `users` com dados/FKs preservados, remove o fallback de texto puro do login/troca de senha, adiciona teste de migração v5 → v6 com SQLite real e atualiza `mapa_dados_lgpd.md` para v1.3; 129 testes passando em 13 suites; próximo executável é S-22 (avaliação do SQLCipher). |
| 28/12/2026 | S-22 concluído (branch `feature/avaliar-sqlcipher`): decisão registrada em `decisao_criptografia_sqlite.md` v1.0 — **não adotar o SQLCipher agora** — com análise de custo/benefício no Expo SDK 58 (build nativo, chave no SecureStore, migração do banco em texto puro, `withExclusiveTransactionAsync`/`kv-store`, indisponibilidade no Expo Go/web), controles compensatórios, risco residual aceito, 6 gatilhos de revisão e roteiro alternativo; `mapa_dados_lgpd.md` v1.4; sem alteração de código do app; 129 testes passando em 13 suites; P2 completo (8/8) e geral 21/27; próximo é S-05 (bloqueado pelo Play Console); P3 condicional. |
| 28/12/2026 | Pendências pré-lançamento revisadas (branch `docs/fechar-pendencias-pre-lancamento`): URLs de privacidade, Termos e exclusão conferidas em 28/12/2026 (HTTP 200; pendência de 404 de `termos.html` encerrada), notas de S-04/S-06/S-08 atualizadas e checklist consolidado do Play Console/AAB e das validações manuais no aparelho adicionado; sem alteração de código; 129 testes seguindo em 13 suites. |
| 28/12/2026 | Plano de segurança ajustado ao app real (branch `docs/ajustar-plano-seguranca`): `IDEIAS_seguranca.md` corrigido (processo interno já formalizado no S-17) e itens condicionais/futuros marcados como `[N/A]` hoje no roadmap e no checklist; seção "Decisões e processos antes do lançamento" adicionada a este checklist (restauração de backup, licenças #29, gestão de vulnerabilidades #39, contas/2FA/segredos #38, revisão de código #37, revisão jurídica, registro de riscos e opcional Meus dados/V7); sem alteração de código; 129 testes seguindo em 13 suites. |
