# Decisão sobre criptografia do SQLite (SQLCipher) — LiftRank

**Versão:** 1.0\
**Data:** 28/12/2026\
**Responsável:** mantenedor do LiftRank\
**Classificação:** documento interno — não é publicado no app nem no GitHub Pages\
**Status:** aprovado para uso interno em 28/12/2026 (S-22); documento técnico, não substitui parecer jurídico\
**Decisão:** **não adotar o SQLCipher agora**; manter os controles atuais e revisar quando os gatilhos da seção 6 ocorrerem.

## 1. Contexto

O LiftRank é um aplicativo local/offline (React Native + Expo SDK 58, foco Android). O banco
`liftrank.db` fica no armazenamento privado do app, em SQLite sem criptografia própria, com schema
v6 (`LiftRankApp/src/db/migrate.ts`). O inventário atual (ver `mapa_dados_lgpd.md`, seção 2) contém:

- conta opcional: nome, e-mail, `id`, `created_at` e credenciais derivadas (`password_hash`,
  `password_salt`, `password_algo`, PBKDF2-HMAC-SHA256 + salt);
- treino: plano semanal, sessões, séries (peso/repetições) e cardio (minutos), além do catálogo
  fixo de exercícios;
- sessão mínima no `expo-secure-store` (`userId`/`data do último uso` ou modo convidado) e
  contador de tentativas de login no `expo-sqlite/kv-store` (`ExpoSQLiteStorage`, sem senha/e-mail);
- exportações manuais JSON/CSV geradas só por ação do titular, em texto puro no cache privado e
  entregues ao seletor de compartilhamento do Android.

Não há backend, nuvem, analytics, anúncios ou cópia remota. O backup automático do Android está
desativado (`android.allowBackup: false` em `LiftRankApp/app.json`) e não há dados clínicos,
biométricos ou antropométricos no inventário atual. O `expo-secure-store` guarda só o registro
mínimo da sessão; senhas nunca são gravadas em texto puro desde o S-07 e a coluna legada
`password` foi removida no S-21.

O S-22 pede avaliar custo/benefício de criptografar o SQLite com SQLCipher e registrar a decisão.

## 2. O que o Expo SDK 58 oferece

Conferido na documentação oficial do `expo-sqlite` para o SDK 58
(`https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/`) e no material da própria versão instalada
(`expo-sqlite` `~58.0.20`, `node_modules/expo-sqlite/skills/expo-sqlite/references/web-and-config.md`):

- O `expo-sqlite` tem suporte **embutido** ao SQLCipher via plugin de configuração:
  `["expo-sqlite", { "useSQLCipher": true }]` em `app.json`.
- SQLCipher é suportado em **Android, iOS e macOS**, mas **não no Expo Go nem na web**. Exige
  `npx expo prebuild`/build nativo novo (EAS Build); não é ativado por OTA em um binário existente.
- É preciso executar `PRAGMA key` **imediatamente após abrir** o banco, antes de qualquer leitura de
  schema ou migração, e confirmar `PRAGMA cipher_version` antes de confiar na criptografia — um
  binário sem SQLCipher ignora `PRAGMA key` sem erro. `PRAGMA key` não aceita parâmetros comuns
  (`?`), então a chave precisa ser validada/escapada com cuidado e nunca registrada em log.
- **Ativar o SQLCipher não criptografa um banco em texto puro existente**: é necessário um
  processo explícito de migração (exportar/copiar para um banco novo criptografado e trocar com
  segurança).
- `withExclusiveTransactionAsync()` abre uma **nova conexão** e não herda o `PRAGMA key` feito na
  conexão original. O app usa esse método em `savePlanChanges` (`LiftRankApp/src/db/repo.ts`).
- O `kv-store` (`ExpoSQLiteStorage`) abre o próprio banco (`ExpoSQLiteStorage`) sem chave; para
  ficar criptografado precisaria do mesmo tratamento ou migração das chaves para outro lugar.

## 3. Benefício esperado (o que o SQLCipher protegeria)

O SQLCipher adiciona criptografia e autenticação ao arquivo do banco (e aos arquivos auxiliares
do SQLite). O ganho real seria defender os dados locais quando alguém obtivesse os arquivos do
banco **sem** passar pelo bloqueio normal do aparelho, por exemplo:

- aparelho **rootado/comprometido** ou com o sandbox do app exposto;
- extração forense/de depuração dos arquivos privados do app;
- cópia indevida do arquivo do banco (o backup do Android já está desativado);
- cenário de aparelho perdido/roubado em que a criptografia do dispositivo fosse contornada.

Em contrapartida, o SQLCipher **não protege** contra:

- aparelho **desbloqueado** com o app em uso ou com acesso à interface (o app precisa decifrar o
  banco para funcionar);
- app comprometido em execução ou atacante com controle total do aparelho/processo, que pode
  acessar a chave no `SecureStore`/memória enquanto o app está aberto;
- arquivos **exportados** pelo titular (JSON/CSV continuam em texto puro no cache e no destino
  escolhido; a política já avisa e o S-14 já exibe aviso antes de exportar);
- capturas de tela, logs (já restritos a `__DEV__` sem dados sensíveis) ou qualquer dado fora do
  banco;
- tráfego de rede, que não existe (sem backend).

**Risco residual atual:** quem tem o aparelho desbloqueado ou comprometido consegue ler os dados
locais de treino e o nome/e-mail da conta. No entanto, são dados de treino local, sem dados
sensíveis de saúde, sem cópia em nuvem, com senha em hash, sessão mínima no `SecureStore`, backup
Android desativado e armazenamento privado do app; em aparelhos Android compatíveis com o SDK 58
(`minSdk 24`), a criptografia do dispositivo (FBE em aparelhos com bloqueio de tela ativo) já
protege o armazenamento com o aparelho bloqueado. Por isso o ganho incremental do SQLCipher é
**defesa em profundidade**, não o fechamento de uma exposição aberta.

## 4. Custo e riscos de adotar agora

| Item | Impacto |
|---|---|
| **Build nativo** | Exige `useSQLCipher: true` no plugin do `expo-sqlite`, `npx expo prebuild` e novos binários EAS (development/preview/production). Não funciona no Expo Go, que hoje é o ambiente usado para validação manual; não é aplicável por OTA. |
| **Web** | SQLCipher não é suportado na web; seria necessário manter caminho separado ou restringir a plataforma. |
| **Gestão da chave** | Gerar chave aleatória por instalação, guardar no `expo-secure-store`/Keystore e aplicá-la em toda conexão antes de qualquer consulta. Se a chave for perdida/corrompida ou o `SecureStore` for redefinido, o banco fica ilegível sem recuperação (perda de dados locais). |
| **Conexões extras** | `savePlanChanges` usa `withExclusiveTransactionAsync` (nova conexão), que não herda o `PRAGMA key`; seria preciso refatorar ou inicializar a chave nessa transação. O `kv-store` também precisaria de chave própria ou migração das chaves (contador de login e chave antiga de sessão). |
| **Migração do banco existente** | Ativar o SQLCipher não criptografa o banco em texto puro: é preciso exportar para um banco novo criptografado, validar schema/dados, trocar os arquivos de forma atômica e remover o banco antigo (`-wal`/`-shm` inclusive), com rollback e risco de perda de dados se falhar no meio. |
| **Testes** | Os testes atuais usam `node:sqlite` (sem SQLCipher). A criptografia só seria verificável em build nativo/aparelho, exigindo matriz manual nova (instalação limpa, atualização sobre banco existente, chave errada/ausente, WAL, exclusão, exportação). |
| **Manutenção** | O build nativo do SQLCipher acompanha as atualizações do SDK e do `expo-sqlite`; qualquer regressão nativa passa a depender de EAS Build/aparelho. |
| **Documentação e política** | Seria preciso atualizar a Política de Privacidade (seção 3, que hoje informa que o banco não é criptografado separadamente), o mapa de dados, o inventário de chaves e este backlog. |

Esforço estimado: **L** (build nativo + gestão de chave + migração + validação manual), com risco
de perda de dados locais durante a migração e de regressão no fluxo de desenvolvimento/testes.

## 5. Decisão

**Não adotar o SQLCipher agora.** O custo e o risco operacional (build nativo, chave, migração do
banco em texto puro, indisponibilidade no Expo Go/web, teste manual extenso) são desproporcionais
ao ganho incremental para o estado atual do LiftRank: dados de treino locais, sem dados sensíveis
de saúde, sem backend/nuvem, com criptografia do dispositivo, backup Android desativado, senha em
hash, sessão no `SecureStore` e logs restritos a `__DEV__`.

A Política de Privacidade continua **correta** ao dizer que o banco não é criptografado
separadamente pelo LiftRank e que a proteção física depende do bloqueio/atualização do aparelho
(`docs/privacidade.html`, seção 3); nenhuma promessa de criptografia é feita.

**Controles compensatórios mantidos hoje:**

- armazenamento privado do app + criptografia do dispositivo (FBE em aparelhos compatíveis, com
  bloqueio de tela ativo; `minSdk 24` no SDK 58);
- backup automático do Android desativado (`android.allowBackup: false`);
- senha com PBKDF2-HMAC-SHA256 + salt por usuário (S-07/S-09), coluna legada `password` removida
  (S-21), atraso progressivo no login (S-15) e sessão mínima no `expo-secure-store` com expiração
  após 7 dias sem uso (S-20/S-16);
- sem backend, nuvem, analytics ou anúncios; exportação manual apenas por ação do titular, com
  aviso na tela, nomes claros de arquivo e destino sob controle do titular (S-14);
- consultas parametrizadas, isolamento por `user_id` testado (S-11) e exclusão em cascata testada
  (S-10); logs só em `__DEV__` e sem dados sensíveis (S-13);
- Política de Privacidade, mapa de dados (`mapa_dados_lgpd.md` v1.4), retenção (S-18) e resposta a
  incidentes (`plano_resposta_incidentes.md`, S-19) documentados.

**Risco residual aceito:** acesso aos dados locais por quem controla o aparelho desbloqueado ou
comprometido (ou extrai os arquivos privados), cientes de que são dados de treino local sem
natureza sensível e sem cópia remota. A decisão é consciente e revisável pelos gatilhos abaixo.

## 6. Gatilhos para revisar esta decisão

Reavaliar o SQLCipher (e registrar nova versão deste documento) se ocorrer qualquer um destes
fatos:

1. O app passar a tratar **dados sensíveis** (art. 11 da LGPD: saúde, biometria, lesões ou dados
   clínicos) ou dados antropométricos, ou coletar dados de crianças/adolescentes com esse perfil.
2. Adoção de **backend/sincronização** (S-23), conta entre aparelhos, **pagamentos** (S-24), **IA**
   (S-25), backup em nuvem ou qualquer armazenamento remoto de dados de treino.
3. Exigência de loja (Google Play), auditoria, revisão de segurança, incidente ou pedido
   justificado de titular que indique criptografia do banco em repouso.
4. Mudança no fluxo de desenvolvimento/teste que passe a usar **development builds** nativos como
   padrão (em vez do Expo Go), ou mudança no `expo-sqlite`/Expo SDK que reduza o custo ou torne o
   SQLCipher obrigatório/recomendado.
5. Aumento relevante da base de usuários, campanha/marketing que mencione segurança ou
   criptografia, ou nova avaliação jurídica/de privacidade que indique a necessidade.
6. Revisão periódica (pelo menos anual) ou antes de novo envio à loja.

## 7. Se a decisão mudar: roteiro mínimo

1. Adicionar `["expo-sqlite", { "useSQLCipher": true }]` em `app.json` (ou por plataforma),
   rodar `npx expo prebuild` e gerar novos binários EAS (development/preview/production); confirmar
   `PRAGMA cipher_version` não nulo e que a validação não depende do Expo Go.
2. Gerar chave aleatória por instalação (32 bytes), guardar no `expo-secure-store` e executar
   `PRAGMA key` logo após abrir o banco, antes de `migrateDbIfNeeded`; nunca logar a chave. Tratar
   `withExclusiveTransactionAsync` em `savePlanChanges` (inicializar a chave na conexão da
   transação ou refatorar para `withTransactionAsync`) e o `kv-store` (chave própria ou migrar os
   valores para armazenamento seguro).
3. Migrar o banco em texto puro existente: criar banco criptografado novo, exportar/copiar os
   dados (`sqlcipher_export` ou API de backup adequada), validar schema v6/contagens/FKs, trocar
   os arquivos de forma atômica e remover antigo + `-wal`/`-shm`; prever rollback e aviso de perda
   de dados se a chave for irrecuperável.
4. Atualizar testes/manual (instalação limpa, atualização sobre v5/v6, chave ausente/errada,
   exclusão, exportação, WAL) e a documentação: `docs/privacidade.html` (seção 3), este documento,
   `mapa_dados_lgpd.md`, `backlog_seguranca.md`, `IDEIAS_seguranca.md` e `HISTORICO.md`.
5. Definir o comportamento na web (SQLCipher não suportado) e só então liberar em produção após
   build EAS e testes em aparelho.

## 8. Referências e histórico de revisões

- Expo SQLite — SDK 58 (configuração do plugin, SQLCipher, `PRAGMA key`, `cipher_version` e
  limitações): <https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/>.
- Material instalado do `expo-sqlite` `~58.0.20`
  (`node_modules/expo-sqlite/skills/expo-sqlite/references/web-and-config.md`): SQLCipher
  indisponível no Expo Go e na web, não criptografa banco existente e não é herdado por
  `withExclusiveTransactionAsync`.
- Código e configuração conferidos: `LiftRankApp/app.json` (`allowBackup: false`, plugin
  `expo-sqlite`), `LiftRankApp/package.json` (`expo-sqlite ~58.0.20`),
  `LiftRankApp/src/app/_layout.tsx` (`SQLiteProvider`), `LiftRankApp/src/db/repo.ts`
  (`savePlanChanges`/`withExclusiveTransactionAsync`), `LiftRankApp/src/db/migrate.ts` (schema v6),
  `LiftRankApp/src/store/auth-store.ts` e `LiftRankApp/src/utils/login-throttle.ts` (`kv-store`).
- `mapa_dados_lgpd.md` v1.4 (inventário e seção 8), `docs/privacidade.html` (seção 3),
  `backlog_seguranca.md` (S-22), `IDEIAS_seguranca.md` (seção 2.1, #3) e `HISTORICO.md`
  (Etapa 25).
- LGPD, Lei nº 13.709/2018, art. 46 (medidas de segurança).

| Versão | Data | Alteração | Aprovação |
|---|---|---|---|
| 1.0 | 28/12/2026 | Versão inicial (S-22): avaliação de custo/benefício do SQLCipher, decisão de não adotar agora, controles compensatórios, risco residual, gatilhos de revisão e roteiro caso a decisão mude. | Mantenedor (uso interno) |
