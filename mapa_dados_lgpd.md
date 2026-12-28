# Mapa de dados pessoais — LiftRank (LGPD)

**Versão:** 1.4\
**Data:** 28/12/2026\
**Responsável:** mantenedor do LiftRank\
**Classificação:** documento interno — não é publicado no app nem no GitHub Pages\
**Status:** aprovado para uso interno em 28/12/2026 (S-17; revisões S-18, S-19, S-21 e S-22); documento técnico, não substitui parecer jurídico\
**Canal de privacidade:** contato.liftrank@gmail.com

Este documento registra quais dados pessoais o LiftRank trata, onde ficam, para quê, com qual base
legal, por quanto tempo e como o titular exerce seus direitos. Ele reflete o app real na data acima
e também serve como registro simplificado das operações de tratamento (art. 37 da LGPD) para o
porte atual do aplicativo.

## 1. Resumo e arquitetura de dados

- O LiftRank é um aplicativo **local e offline** (React Native + Expo, Android). Os dados de conta
  e treino ficam em um banco SQLite privado do aplicativo (`liftrank.db`, schema v6) no aparelho.
- **Não há backend, conta em servidor, sincronização em nuvem, anúncios, analytics, rastreadores,
  perfilamento ou IA.** O desenvolvedor não recebe nem acessa remotamente os dados locais de conta
  ou treino.
- O backup automático do Android está **desativado** (`android.allowBackup: false` em
  `LiftRankApp/app.json`). Limpar os dados do aplicativo ou desinstalar remove todos os dados
  locais do LiftRank naquele aparelho, sem cópia em nuvem.
- O banco SQLite fica no armazenamento privado do app e não é criptografado separadamente pelo
  LiftRank; a proteção física depende de o aparelho estar bloqueado/atualizado (o Android aplica
  criptografia do dispositivo quando suportado). O S-22 avaliou o SQLCipher e decidiu **não
  adotá-lo agora**, com controles compensatórios e gatilhos de revisão em
  `decisao_criptografia_sqlite.md`.
- A troca de dados com terceiros só acontece **por ação do titular**: abrir o seletor de
  compartilhamento do Android após exportar JSON/CSV, ou enviar um e-mail de suporte pelo próprio
  app de e-mail. As páginas públicas (Política de Privacidade, Termos e exclusão de conta) são
  estáticas no GitHub Pages e não recebem dados de treino/conta do app (ver seção 5).

## 2. Inventário de dados pessoais

| Categoria | Dados pessoais | Onde fica | Finalidade | Base legal (LGPD) | Retenção e descarte |
|---|---|---|---|---|---|
| **Conta (opcional)** | Nome, e-mail, `id` local, data de criação (`created_at`) e credenciais derivadas: `password_hash`, `password_salt` e `password_algo` (PBKDF2-HMAC-SHA256 com 10 mil iterações + salt por usuário). A senha em texto puro nunca é armazenada; a coluna legada `password` foi removida na migração v6 (S-21). | `liftrank.db` → tabela `users`, no armazenamento privado do app. | Cadastro local opcional, login, exibição do nome no app, alteração de senha, exclusão da conta e atendimento de direitos. | Execução de contrato ou procedimentos preliminares (art. 7º, V) para cadastro/autenticação; legítimo interesse (art. 7º, IX) para segurança do login (hash e atraso progressivo). | Até o titular excluir a conta no app (cascata), apagar os dados do app ou desinstalar. Sem backup automático e sem cópia remota. |
| **Perfil convidado (modo local)** | Nenhum dado de conta (sem nome, e-mail, senha ou hash). Os treinos ficam associados ao identificador local padrão (`user_id = 1`) no aparelho. | `liftrank.db` (`plan`, `sessions`, `sets`, `cardio`) + sessão `{ version: 1, mode: 'guest' }` no SecureStore. | Permitir usar o app sem cadastro. | Execução de contrato (art. 7º, V) na funcionalidade essencial do app; não há envio de dados ao desenvolvedor. | Até o titular limpar os dados do app ou desinstalar; o modo convidado não expira (a sessão só sai no logout/limpeza). |
| **Treino** | Plano semanal (`weekday`, exercício), sessões (`date`, `created_at`), séries (`weight` em kg, `reps`, `created_at`), cardio (`minutes`, `created_at`) e identificadores locais (`id`, `user_id`, `session_id`, `exercise_id`). O catálogo `exercises` (27 exercícios padrão) é fixo do app e não contém dados pessoais. | `liftrank.db` → tabelas `plan`, `sessions`, `sets` e `cardio`, no armazenamento privado do app. | Exibir o treino do dia, registrar e consultar histórico, calcular estatísticas, progressão de carga e resumo semanal. | Execução de contrato (art. 7º, V) — funcionalidade essencial do app; o desenvolvedor não acessa nem recebe esses dados. | Até o titular apagar séries/sessões/exercícios do plano nas telas, excluir a conta (cascata), limpar os dados do app ou desinstalar. |
| **Gamificação** | XP, nível e indicador de sequência (`streak`) **derivados em memória** do volume total e do número de sessões (`computeLevel`); não há tabela nem coluna própria. | Memória durante o uso do app; derivados de `sets` e `sessions`. | Exibir progresso e motivação (HUD, drawer, cartão de evolução). | Execução de contrato (art. 7º, V), a mesma base dos dados de treino; sem armazenamento separado. | Não é armazenado à parte; acompanha a retenção dos treinos que o originam. |
| **Sessão ativa** | `version`, `mode` (`account` ou `guest`), `userId` (só conta) e `lastActiveAt` (epoch ms do último uso, só conta). Sem nome, e-mail ou senha. | `expo-secure-store`, chave `liftrank.auth-session.v1` (Android/iOS). Na web, sem SecureStore, a mesma chave usa o `kv-store` como fallback. A chave legada `liftrank:auth-session` é migrada e removida. | Manter o login entre aberturas do app, validar a conta local contra o SQLite e encerrar a sessão de conta após 7 dias sem uso. | Execução de contrato (art. 7º, V); legítimo interesse (art. 7º, IX) para segurança (expiração por inatividade). | Até logout, exclusão da conta, expiração (7 dias sem uso para conta), limpeza dos dados do app ou desinstalação. O modo convidado não expira. |
| **Controle de tentativas de login** | `failures` (falhas seguidas) e `blockedUntil` (epoch ms). Não guarda e-mail, senha nem identifica a conta. | `expo-sqlite/kv-store`, chave `liftrank.login-attempts.v1` (SQLite local do app), com fallback em memória se a leitura/gravação falhar. | Aplicar atraso progressivo após 5 falhas seguidas (5 s, 10 s, 20 s e, a partir da 8ª, 30 s), sem bloqueio permanente. | Legítimo interesse (art. 7º, IX) na segurança e prevenção a abuso no login local. | Zerado em login bem-sucedido; enquanto não houver sucesso, permanece localmente até limpeza dos dados do app ou desinstalação. |
| **Exportações manuais (JSON/CSV)** | Backup JSON: catálogo de exercícios (não pessoal), plano, sessões, séries, cardio e dados da conta (`id`, nome, e-mail, `created_at` — **sem** hash/salt). CSV: data, exercício, tipo, peso, repetições e duração do cardio. | Cópia temporária no cache privado do app (`Paths.cache`): `liftrank-backup-AAAA-MM-DD.json` e `liftrank-historico-AAAA-MM-DD.csv`. Depois é entregue ao seletor de compartilhamento do Android; o destino escolhido fica fora do controle do LiftRank. | Atender acesso/portabilidade e permitir backup manual a pedido do titular, sempre após aviso e confirmação na tela Stats. | Exercício de direitos do titular (art. 18, II e V) e execução de contrato (art. 7º, V); gerado somente por ação do titular. | Cache: sobrescrito na próxima exportação do mesmo tipo no mesmo dia ou apagado pelo sistema/limpeza de dados/desinstalação. Após salvar/compartilhar, quem decide destino e prazo é o titular; o LiftRank não mantém cópia. |
| **Suporte e privacidade (e-mail)** | Endereço de e-mail do remetente, conteúdo da mensagem e eventuais anexos enviados pelo titular. O app só preenche assunto/assinatura com a versão do app; nada é enviado automaticamente. | Caixa de entrada `contato.liftrank@gmail.com` (Google/Gmail), fora do aparelho e sob controle do mantenedor. | Responder a contatos de suporte e a solicitações de privacidade/direitos previstos na LGPD. | Procedimentos preliminares/execução de contrato (art. 7º, V) para atendimento solicitado pelo titular; cumprimento de obrigação legal/regulatória (art. 7º, II) para solicitações formais da LGPD. | Mantidas durante o atendimento e por até **12 meses após o encerramento da solicitação**; depois são excluídas (inclusive da lixeira), salvo dever legal de conservação (Política de Privacidade, seção 8; regra detalhada na seção 7). |

### 2.1 Observações do inventário

- **Conta e modo convidado:** o cadastro é opcional. O modo convidado não cria registro em
  `users` e não tem senha; ao limpar os dados do app, todos os dados locais (de todas as contas e
  do modo convidado) são removidos.
- **Senha:** só o hash + salt + algoritmo são persistidos. O login migra contas antigas para o KDF
  atual (PBKDF2-HMAC-SHA256, 10 mil iterações) sem pedir nada extra; novas senhas seguem a política
  do S-09 (mínimo de 8 caracteres e bloqueio de senhas comuns/óbvias), enquanto contas antigas com
  senha curta continuam entrando.
- **Exportação:** os nomes dos arquivos usam a data local da exportação; o backup JSON tem
  `version: 2`, `exportedAt` e os blocos `exercises`, `plan`, `sessions`, `sets`, `cardio` e
  `users`. Nem o hash/salt da senha entra na exportação.
- **Sessão:** a expiração de 7 dias só vale para conta; o último uso é atualizado ao abrir/voltar
  ao app e ao ir para segundo plano. O token/refresh remoto não existe porque não há backend
  (S-23).
- **Logs:** não há logs de produção. As chamadas `console.*` do app ficam restritas a `__DEV__` e
  não imprimem dados sensíveis (S-13).

## 3. Finalidades, bases legais, consentimento e cookies

- **Bases legais usadas:** execução de contrato ou procedimentos preliminares (art. 7º, V) para
  conta, treino, sessão e atendimento solicitado; legítimo interesse (art. 7º, IX) para segurança
  do login local (hash, atraso progressivo e expiração de sessão); cumprimento de obrigação
  legal/regulatória (art. 7º, II) para responder a solicitações formais da LGPD.
- **Consentimento (art. 7º, I):** não é usado como base legal para as operações atuais. Não há
  marketing, publicidade, analytics, perfilamento, IA ou compartilhamento comercial. Se o app
  passar a ter alguma finalidade opcional baseada em consentimento, o consentimento deverá ser
  específico e registrado (versão, finalidade, data e revogação), separado das finalidades
  essenciais.
- **Cookies e rastreadores:** o app não usa cookies nem SDKs de rastreamento. As páginas públicas
  são estáticas no GitHub Pages e não têm cookies próprios do LiftRank; o acesso à hospedagem
  segue as políticas do GitHub (ver seção 5).
- **Minimização:** o app trata apenas o necessário para funcionar (conta opcional, treino, sessão
  e seguranças locais). Não são coletados CPF, RG, endereço, telefone, localização, contatos,
  fotos, câmera, microfone, dados de pagamento, identificadores publicitários nem dados
  biométricos.

## 4. Dados sensíveis e menores de idade

- **Dados de saúde (art. 11 da LGPD):** o app não coleta dados clínicos, diagnóstico, condição de
  saúde, biometria, genética, peso, altura, idade ou objetivos. Carga, repetições, plano e duração
  de cardio são dados pessoais de atividade física e não são automaticamente dados sensíveis; o
  app adota postura conservadora e não usa esses dados para inferir condição de saúde nem para
  publicidade. Se forem adicionados campos de saúde, antropométricos ou biométricos, o tratamento
  deverá ser reavaliado antes do lançamento (art. 11, base legal específica e controles
  reforçados).
- **Crianças e adolescentes (art. 14 da LGPD):** o LiftRank não é direcionado a crianças menores
  de 13 anos e não coleta intencionalmente dados desse público (Política de Privacidade, seção
  10). Se o app passar a ser direcionado a adolescentes ou crianças, será preciso avaliar o
  melhor interesse e as salvaguardas do art. 14 antes de qualquer lançamento, sem tratar dados de
  saúde de menores sem análise jurídica específica.
- **Decisões automatizadas:** não há decisões automatizadas com efeitos jurídicos ou
  significativos sobre o titular; XP/nível/sequência são apenas indicadores visuais derivados dos
  próprios treinos.

## 5. Onde os dados ficam, compartilhamento e terceiros

### 5.1 Armazenamento local

| Local | Conteúdo |
|---|---|
| `liftrank.db` (SQLite privado do app) | `users` (conta), `exercises` (catálogo fixo), `plan`, `sessions`, `sets`, `cardio` |
| `expo-secure-store` → `liftrank.auth-session.v1` | registro mínimo da sessão (`version`, `mode`, `userId`, `lastActiveAt`) |
| `expo-sqlite/kv-store` → `liftrank.login-attempts.v1` | contador de falhas e `blockedUntil` |
| Cache privado do app (`Paths.cache`) | cópia temporária dos arquivos JSON/CSV exportados pelo titular |

### 5.2 Compartilhamento e terceiros

- **Não há venda, aluguel, cessão ou compartilhamento comercial de dados pessoais.** O
  desenvolvedor não mantém cópia de treinos ou contas em servidor.
- O titular pode, por ação própria: (a) exportar JSON/CSV e entregar o arquivo ao destino que
  escolher no seletor do Android (arquivos, e-mail, nuvem etc.), fora do controle do LiftRank; ou
  (b) enviar e-mail de suporte/privacidade pelo app de e-mail.
- **Serviços de terceiros envolvidos, sem receberem dados de treino/conta do app:**
  - **GitHub Pages:** hospeda as páginas estáticas públicas (`docs/privacidade.html`,
    `docs/termos.html` e `docs/excluir-conta.html`). O GitHub pode registrar dados de conexão
    (como IP e user-agent) conforme as políticas dele; o LiftRank não controla esses logs.
  - **Google Play:** distribui o aplicativo e trata dados de conta/uso da loja conforme as
    políticas do Google.
  - **Google/Gmail:** hospeda a caixa de entrada do canal de suporte; mensagens enviadas pelo
    titular ficam sujeitas às políticas do provedor.
  - **Expo/EAS:** gera os builds do app na nuvem; não recebe dados pessoais dos usuários em uso.
- **Operadores e transferência internacional:** não há operador de dados de treino/conta. Os
  serviços acima podem processar dados de acesso ou mensagens de e-mail fora do Brasil conforme
  suas próprias políticas; a avaliação formal de contratos/transferência internacional fica para
  a Fase 4 do plano, quando houver backend, pagamentos, IA ou outro operador de dados pessoais.
- **Backup do Android:** desativado no app (`android.allowBackup: false`), portanto o sistema não
  envia o banco para o backup em nuvem do Google Drive.

## 6. Direitos do titular e canal de atendimento

**Canal oficial:** contato.liftrank@gmail.com. Mensagens de suporte/privacidade são respondidas em
até **5 dias úteis**; solicitações formais de direitos previstos na LGPD seguem os prazos legais
(em regra, até 15 dias para confirmação de existência ou acesso, podendo ser prorrogados mediante
justificativa).

Como o app é local, o desenvolvedor não tem acesso remoto aos dados do aparelho; a maior parte dos
direitos é exercida diretamente no app:

| Direito | Como o titular exerce |
|---|---|
| Confirmação e acesso | Consultando as telas do app (Hoje, Plano, Histórico, Stats) ou exportando backup JSON/CSV em Stats; por e-mail, recebe orientação sobre os dados locais. |
| Correção | Editando plano e treinos nas telas do app; a senha pode ser alterada em **Alterar senha** (exige a senha atual). Edição de nome/e-mail ainda não existe no app (V7 do backlog visual); o titular pode orientar-se pelo canal ou excluir e recriar a conta. |
| Portabilidade | Exportando o backup JSON e o histórico CSV em Stats (S-14). |
| Anonimização, bloqueio ou eliminação | Apagando séries, cardio, exercícios do plano ou sessões nas telas; excluindo a conta em **Excluir conta** (dupla confirmação, cascata) ou limpando os dados do app/desinstalando. Também há a página pública `excluir-conta.html`. |
| Informação sobre compartilhamento | Política de Privacidade (seções 2, 4 e 5) e seção 5 deste mapa. |
| Revogação de consentimento | Não se aplica hoje (não há tratamento baseado em consentimento). |

**Processo interno do canal de e-mail:**

1. Ler a solicitação e responder pelo mesmo e-mail em até 5 dias úteis, pedindo apenas as
   informações necessárias para entender o pedido; nunca pedir senha.
2. Como o mantenedor não acessa os dados locais, orientar o titular a usar exportação, edição ou
   exclusão no próprio aparelho, ou informar que a exclusão local é definitiva.
3. Registrar internamente apenas o necessário para acompanhar o pedido (data, tipo de solicitação,
   resposta dada), sem criar base paralela com dados de treino; mensagens de e-mail seguem a
   retenção da seção 2.
4. Responder dentro do prazo legal aplicável ou justificar a prorrogação; se o pedido envolver
   dados sob responsabilidade de terceiro (por exemplo, Google Play), orientar o canal adequado.

## 7. Regra de retenção e descarte (S-18)

Regra formal definida no S-18 e refletida na Política de Privacidade (`docs/privacidade.html`,
seção 8). Os prazos são contados a partir do evento indicado na tabela.

### 7.1 Prazo por categoria

| Categoria | Prazo de retenção | Descarte |
|---|---|---|
| **Conta** (nome, e-mail, hash/salt da senha, `created_at`) | Enquanto a conta existir no aparelho, até a exclusão da conta, limpeza dos dados do app ou desinstalação. | Imediato ao excluir a conta no drawer (cascata) ou limpar/desinstalar; não há retenção posterior nem cópia para recuperação. |
| **Treinos** (`plan`, `sessions`, `sets`, `cardio`) | Enquanto necessários para exibir e manter o histórico no aparelho; até apagar os registros nas telas, excluir a conta, limpar os dados do app ou desinstalar. | Imediato ao apagar a sessão (com séries/cardio em cascata), a série, o cardio ou o item do plano, ao excluir a conta (cascata) ou limpar/desinstalar; sem cópia remota. |
| **Gamificação** (XP, nível, sequência) | Não é armazenada; existe apenas em memória enquanto o app calcula os indicadores. | Nada a descartar à parte; acompanha os treinos que a originam. |
| **Perfil convidado** (modo local, `user_id = 1`) | Enquanto os dados permanecerem no aparelho; o modo convidado não expira. | Apagar séries/sessões/plano nas telas ou limpar os dados do app/desinstalar (remove todas as contas e o modo convidado). |
| **Sessão ativa** (`liftrank.auth-session.v1`) | Conta: no máximo **7 dias sem uso** (expira antes se houver logout ou exclusão da conta). Convidado: até logout, limpeza dos dados ou desinstalação, pois não expira. | Removida do SecureStore automaticamente na expiração de 7 dias, no logout, na exclusão da conta ou ao limpar/desinstalar. |
| **Contador de tentativas de login** (`liftrank.login-attempts.v1`) | Até o próximo login bem-sucedido; se nunca houver sucesso, enquanto os dados do app existirem no aparelho. | Zerado no login bem-sucedido; removido ao limpar os dados do app ou desinstalar. |
| **Exportações manuais** (JSON/CSV no cache) | Cópia temporária no cache privado até ser sobrescrita na próxima exportação do mesmo tipo no mesmo dia, apagada pelo sistema Android por falta de espaço ou removida ao limpar/desinstalar. | Sobrescrita automaticamente; fora do cache, o destino escolhido pelo titular fica sob controle dele, que decide prazo e exclusão. O LiftRank não mantém cópia. |
| **Suporte e privacidade** (mensagens de e-mail) | Até **12 meses após o encerramento do atendimento**, contados da última resposta/conclusão da solicitação. | Excluir da caixa de entrada e da lixeira após o prazo; exceção apenas para dever legal de conservação ou exercício regular de direitos (ex.: defesa em reclamação), registrada no próprio pedido. |
| **Backups** | Não há retenção em nuvem: o backup automático do Android está desativado e o LiftRank não mantém backup próprio. | Não se aplica; a única cópia externa é a exportação manual feita pelo titular. |
| **Logs de acesso às páginas públicas** | Conforme as políticas do GitHub (hospedagem do GitHub Pages), fora do controle do LiftRank. | Responsabilidade do GitHub; o app não envia dados de treino/conta a essas páginas. |

### 7.2 O que cada ação de descarte elimina

| Ação | Efeito |
|---|---|
| Apagar uma sessão no Histórico | Remove a sessão e, por cascata (`ON DELETE CASCADE`), seus `sets` e `cardio`. |
| Apagar série, cardio ou exercício do plano | Remove apenas o registro correspondente. |
| Sair da conta (logout) | Remove a sessão local do SecureStore (e a chave legada); os dados de treino, a conta e o contador de tentativas permanecem. |
| 7 dias sem uso (conta) | A sessão expira e volta ao login; os dados locais permanecem até exclusão/limpeza. |
| Login bem-sucedido | Zera o contador local de tentativas (`liftrank.login-attempts.v1`). |
| Excluir conta no drawer | Remove a conta (`users`) e, em cascata, `plan`, `sessions`, `sets` e `cardio`; limpa a sessão; **não** altera o contador de tentativas; preserva o catálogo `exercises`, outras contas e arquivos já exportados/copiados fora do app. Coberto por teste com SQLite real (S-10). |
| Limpar os dados do app (Configurações do Android) | Remove **todos** os dados locais do app naquele aparelho: todas as contas, todos os treinos, sessões, contador de tentativas, sessão e cache de exportação. Não afeta arquivos já salvos/compartilhados fora do app nem e-mails enviados. Irreversível. |
| Desinstalar o aplicativo | No Android, remove os dados locais do app (banco, SecureStore, `kv-store` e cache), como em "limpar os dados". Não apaga arquivos exportados que estejam em outro local/serviço nem mensagens de e-mail. Sem backup em nuvem, não há restauração. |
| Mensagens de e-mail após 12 meses | Excluir da caixa de entrada e da lixeira; a cópia enviada pelo titular permanece no provedor de e-mail dele, fora do controle do LiftRank. |

**Sem retenção pós-exclusão no LiftRank:** depois de excluir a conta, limpar os dados do app ou
desinstalar, o LiftRank não mantém cópia dos dados locais para recuperação. As únicas retenções
fora do app são os e-mails do canal de suporte (até 12 meses após o encerramento, salvo dever
legal) e eventuais registros de terceiros nas páginas públicas (política do GitHub).

## 8. Controles de segurança, incidentes e lacunas conhecidas

- **Controles já implementados:** senha com PBKDF2-HMAC-SHA256 (10 mil iterações) + salt e
  migração silenciosa de contas antigas (S-07/S-09); atraso progressivo no login (S-15); sessão
  mínima no SecureStore com expiração após 7 dias sem uso (S-20/S-16); exclusão em cascata (S-10);
  isolamento por `user_id` coberto por testes (S-11); logs só em `__DEV__` sem dados sensíveis
  (S-13); aviso antes de exportar e nomes claros de arquivo (S-14); backup Android desativado;
  coluna legada `password` removida do schema na v6 (S-21); decisão de não adotar SQLCipher agora
  registrada no S-22 (`decisao_criptografia_sqlite.md`).
- **Lacunas e riscos monitorados:** banco SQLite sem criptografia própria — o S-22 decidiu não
  adotar SQLCipher agora, mantendo criptografia do dispositivo, `allowBackup: false` e os demais
  controles, com gatilhos de revisão em `decisao_criptografia_sqlite.md`; aparelho
  comprometido/desbloqueado dá acesso aos dados locais; não há verificação de e-mail nem edição de
  nome/e-mail no app (V7); retenção e descarte formalizados no S-18 (seção 7 e Política de
  Privacidade); resposta a incidentes formalizada no S-19 (`plano_resposta_incidentes.md`).
- **Incidentes:** como não há backend nem coleta centralizada, um incidente de dados pessoais
  relevantes dependeria de acesso indevido ao aparelho do titular, a arquivos exportados por ele
  ou ao canal de e-mail/contas do mantenedor. O procedimento de identificação, contenção,
  avaliação, correção e comunicação à ANPD/titular quando aplicável (art. 48 da LGPD) está em
  `plano_resposta_incidentes.md` (S-19), com ficha-modelo de registro.

## 9. Referências e histórico de revisões

- Lei nº 13.709/2018 (LGPD), em especial arts. 7º, 11, 14, 18, 37 e 48.
- `docs/privacidade.html` (S-04, atualizada no S-16 e no S-18), `docs/termos.html` (S-08) e
  `docs/excluir-conta.html` (S-06).
- `plano_resposta_incidentes.md` (S-19), `decisao_criptografia_sqlite.md` (S-22),
  `backlog_seguranca.md` (S-17/S-18/S-19/S-21/S-22), `IDEIAS_seguranca.md` (seções 2.1, 2.2, 2.4,
  3.2 e Fases 4/5) e `HISTORICO.md` (Etapas 21 a 25).
- Código de referência: `LiftRankApp/src/db/migrate.ts`, `LiftRankApp/src/db/repo.ts`,
  `LiftRankApp/src/store/auth-store.ts`, `LiftRankApp/src/utils/login-throttle.ts`,
  `LiftRankApp/src/utils/export-files.ts`, `LiftRankApp/src/utils/app-links.ts`,
  `LiftRankApp/src/utils/account-deletion.ts` e `LiftRankApp/app.json`.

| Versão | Data | Alteração | Aprovação |
|---|---|---|---|
| 1.0 | 28/12/2026 | Versão inicial (S-17): inventário por categoria, finalidades, bases legais, retenção atual, onde fica, compartilhamento, direitos e lacunas (S-18/S-19/S-21/S-22). | Mantenedor (uso interno) |
| 1.1 | 28/12/2026 | Regra formal de retenção e descarte (S-18): prazos por categoria (conta/treinos até exclusão/limpeza/desinstalação; sessão de conta até 7 dias sem uso; tentativas até login bem-sucedido; cache até sobrescrita/limpeza; e-mails até 12 meses após o encerramento, salvo dever legal), efeitos de exclusão/limpeza/desinstalação e Política de Privacidade (seção 8) alinhada. | Mantenedor (uso interno) |
| 1.2 | 28/12/2026 | Resposta a incidentes formalizada (S-19): `plano_resposta_incidentes.md` (identificação, contenção, avaliação, comunicação à ANPD/titulares, correção, encerramento e ficha-modelo); seção 8 atualizada apontando o procedimento. | Mantenedor (uso interno) |
| 1.3 | 28/12/2026 | Remoção da coluna legada `password` (S-21): schema v6 reconstrói `users` sem a coluna (dados/FKs preservados), inventário e seção 8 atualizados; exportação não continha e continua sem hash/salt. | Mantenedor (uso interno) |
| 1.4 | 28/12/2026 | Avaliação do SQLCipher (S-22): decisão de não adotar agora registrada em `decisao_criptografia_sqlite.md`, com controles compensatórios, risco residual e gatilhos de revisão; seção 1 e seção 8 atualizadas. | Mantenedor (uso interno) |

**Revisar este mapa** sempre que houver nova categoria de dado, backend/sincronização, pagamentos,
IA, dados de saúde/antropométricos, mudança de faixa etária, novo fornecedor/operador ou antes de
um novo envio à loja.
