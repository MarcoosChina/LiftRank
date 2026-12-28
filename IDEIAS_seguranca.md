# IDEIAS_seguranca.md

## LiftRank --- Plano de segurança, privacidade e conformidade

**Status do projeto:** em desenvolvimento (uso local)\
**Plataforma:** React Native + Expo (SDK 58)\
**Navegação:** Expo Router 58 (confirmado)\
**Backend/banco:** sem backend; SQLite local (`expo-sqlite`, arquivo `liftrank.db`)\
**Autenticação atual:** login local em SQLite (PBKDF2-HMAC-SHA256 com 10 mil iterações + salt por usuário; contas antigas migram no login; sessão mínima em `expo-secure-store`, sem tokens/backend, com expiração após 7 dias sem uso)\
**Hospedagem/distribuição:** builds no EAS (AAB para Android); sem backend hospedado; política de privacidade no GitHub Pages\
**Pagamentos:** assinatura planejada (não implementada)\
**IA:** integração planejada (não implementada)\
**Política de Privacidade:** publicada em <https://marcooschina.github.io/LiftRank/privacidade.html\>\
**Exclusão de conta (web):** publicada em <https://marcooschina.github.io/LiftRank/excluir-conta.html\>
**Objetivo deste documento:** consolidar os pontos discutidos sobre
segurança, LGPD, operação e preparação para publicação do LiftRank.

> Este documento é um plano de trabalho e uma lista de recomendações.
> Não representa certificação de segurança nem parecer jurídico. As
> decisões sobre bases legais, contratos, políticas e obrigações legais
> devem ser validadas com profissional qualificado, considerando o
> funcionamento real do aplicativo e os fornecedores escolhidos.

------------------------------------------------------------------------

## 0. Arquitetura atual confirmada (auditoria)

Esta seção substitui a antiga suposição de que o backend "ainda não seria
identificado". A arquitetura abaixo foi conferida diretamente no código do
projeto.

| Camada | Como está hoje | Observação |
| --- | --- | --- |
| Aplicativo | React Native 0.88 + React 19.3 + Expo SDK 58 | TypeScript |
| Navegação | **Expo Router 58** (Stack, Drawer e TopTabs) | Rotas em `src/app/` |
| Banco | **SQLite local** via `expo-sqlite` (`liftrank.db`) | Dados no aparelho |
| Tabelas | `users`, `exercises`, `plan`, `sessions`, `sets`, `cardio` | Schema v6, WAL, FKs |
| Sessão | **`expo-secure-store`**, chave `liftrank.auth-session.v1` (Android/iOS; fallback mínimo web no `kv-store`) | Registro versionado; sem token remoto; sessão de conta expira após 7 dias sem uso (S-16) |
| Autenticação | Login local (PBKDF2-HMAC-SHA256 + salt por usuário) | Sem e-mail verificado |
| Backup do sistema | **Desativado** (`android.allowBackup: false`) | Android não copia o banco para o Google Drive |
| Backend | **Nenhum** | Sem API, sem nuvem |
| Build | **EAS Build** (perfis development/preview/production) | Produção = AAB |
| Distribuição | Google Play | Ainda não publicada |
| Política de Privacidade | **GitHub Pages** (`main` / `docs`) | Publicada e revisada em 16/12/2026 (S-04) |
| Página de exclusão de conta | **GitHub Pages** (`main` / `docs`) | Publicada em 16/12/2026 (S-06) |

```text
App (Expo + React Native + Expo Router)
        │
        ├── Dados ──────────► SQLite local (liftrank.db)
        ├── Sessão ─────────► expo-secure-store (registro mínimo; fallback web no kv-store)
        └── Páginas ────────► GitHub Pages (docs/privacidade.html e docs/excluir-conta.html)

Sem backend, sem banco na nuvem e sem serviço de autenticação externo. A
sessão local não é token remoto: guarda só modo e `userId` (conta) ou modo
convidado.
```

### O que já existe e o que ainda não existe

| Tema | Situação |
| --- | --- |
| Política de Privacidade publicada | ✅ |
| Página web de exclusão de conta publicada | ✅ (S-06) |
| Consultas SQL parametrizadas | ✅ |
| Senha com hash + salt (nunca texto puro) | ✅ |
| Isolamento por usuário (`user_id`) nas consultas locais | ✅ local; RLS de servidor é `N/A hoje` (condicional ao S-23) |
| Sessão em armazenamento seguro (`expo-secure-store`) | ✅ (S-20/S-16), expira após 7 dias sem uso (token/renovação com backend fica para S-23) |
| Backup do sistema (Android) desativado | ✅ |
| Verificação de e-mail | `N/A hoje` — login local sem e-mail verificado; condicional ao backend (S-23) |
| Exclusão de conta | ✅ (drawer, dupla confirmação, cascata) |
| Rate limiting / bloqueio de tentativas | ✅ (S-15; atraso progressivo no login local, sem backend) |
| Criptografia do SQLite em repouso | Decisão S-22: **não adotar o SQLCipher agora** (risco residual aceito e controles compensatórios; ver `decisao_criptografia_sqlite.md`) |
| Exportação de backup | ✅ manual JSON/CSV; **importação/restauração no app não existe** (decisão registrada no backlog) |
| Backups automáticos (servidor) | `N/A hoje` — condicional ao S-26 |
| Termos de Uso | ✅ (S-08) |
| Pagamentos e IA | `N/A hoje` (planejados; condicionais ao S-24 e S-25) |

> `N/A hoje` significa que o item não se aplica ao app atual (local, offline e
> sem backend); ele só volta a valer se o produto adotar backend,
> sincronização, pagamentos, IA ou operadores.

------------------------------------------------------------------------

## 1. Direção recomendada de arquitetura

O projeto **já usa** React Native + Expo com Expo Router e SQLite local.
A tabela abaixo separa o que está confirmado do que é apenas recomendação
para uma eventual evolução.

| Componente | Hoje (confirmado) | Recomendado / futuro |
| --- | --- | --- |
| Aplicativo | React Native + Expo | — |
| Navegação | **Expo Router 58** | — |
| Banco | **SQLite local (`liftrank.db`)** | Avaliar Supabase/PostgreSQL se houver conta entre aparelhos |
| Autenticação | **Login local (PBKDF2-HMAC-SHA256 + salt)** | Avaliar Supabase Auth (ou outro provedor) |
| Autorização | Filtro por `user_id` nas consultas SQLite | RLS no banco, se adotar Supabase |
| Operações privilegiadas | Calculadas no próprio app (ex.: XP/nível) | Edge Functions/backend para integridade |
| Armazenamento sensível | **`expo-secure-store`** (Android/iOS; fallback mínimo web no `kv-store`) | — |
| Build e distribuição | **EAS Build** (produção = AAB) | Publicação nas lojas |
| Pagamentos | Não implementado | Provedor externo + webhooks no servidor |
| IA | Não implementado | Provedor externo via backend |

**Importante:** Expo Router, SQLite, EAS Build e `expo-secure-store` são
tecnologias **confirmadas** no projeto. Supabase, RLS, Edge Functions,
pagamentos e IA são **recomendações futuras**, não o que existe hoje. O
SecureStore (S-20) guarda só o registro mínimo da sessão; a migração para
backend gerenciado só faz sentido se surgir necessidade de conta entre
aparelhos; hoje os dados são locais por decisão de produto.

### Cuidados específicos do Expo

1. A sessão fica em `expo-secure-store` (Android/iOS) como registro mínimo
    versionado (conta: só `userId`; convidado: só o modo), sem senha, hash,
    nome, e-mail ou token; nome e e-mail são lidos do SQLite após validar a
    conta. Na web, sem SecureStore, o mesmo registro mínimo usa o `kv-store`;
    a chave antiga `liftrank:auth-session` é migrada e removida. Se surgir
    autenticação com token/backend (S-23), não guardar tokens em
    AsyncStorage/kv-store desprotegido e implementar renovação/expiração no
    servidor.
2. Variáveis com prefixo `EXPO_PUBLIC_` são incorporadas ao aplicativo
    e não podem conter segredos. **Hoje não há variáveis `EXPO_PUBLIC_`
    no projeto.**
3. Nunca colocar no aplicativo chaves administrativas, `service_role`,
    segredos de pagamento ou chaves privadas de IA.
4. **Exclusão de conta:** implementada no drawer (S-02), com dupla
    confirmação, cascata no SQLite e limpeza da sessão. A troca de senha
    exige a senha atual (S-03), o reset sem credencial foi removido e novas
    senhas exigem mínimo de 8 caracteres e não podem ser comuns ou óbvias
    (S-09). A política revisada (S-04) descreve exclusão, backup Android,
    exportação, retenção e prazos de contato. A página web
    `docs/excluir-conta.html` foi publicada (S-06) e linkada na política;
    falta apenas informar a URL no Play Console junto com o S-05.
5. O `eas.json` já tem perfis `development`, `preview` e `production`,
    mas ainda não há separação de segredos/ambientes.

------------------------------------------------------------------------

## 2. Os 40 elementos: avaliação para o LiftRank

As prioridades abaixo são orientativas. "Obrigatório" significa
requisito fundamental ou obrigação que pode decorrer da legislação e do
contexto; a aplicabilidade exata precisa ser confirmada. "Condicional"
depende de funcionalidades e tecnologias adotadas.

### 2.1 Segurança e proteção

| Nº | Elemento | Prioridade | Implementação prevista |
| --- | --- | --- | --- |
| 1 | Autenticação segura | Essencial | Login seguro, recuperação de conta, verificação de e-mail quando aplicável e gerenciamento de sessões. Avaliar substituir o login próprio por autenticação gerenciada. |
| 2 | Controle de acesso | Essencial | Cada usuário só pode consultar e alterar seus próprios dados. Aplicar autorização no backend/banco, não apenas na interface. |
| 3 | Criptografia de dados | Essencial | Usar criptografia em trânsito e em repouso oferecida/configurada nos serviços. Avaliar proteção adicional para dados especialmente sensíveis. |
| 4 | HTTPS / TLS | Essencial | Toda comunicação externa deve utilizar HTTPS/TLS. |
| 5 | Hashing de senhas | Essencial se mantiver login próprio | Nunca armazenar senhas em texto puro. Usar algoritmo moderno de hashing de senhas, como Argon2id ou bcrypt, com parâmetros atualizados. Se usar Auth gerenciado, delegar essa função ao provedor. |
| 6 | SQL Injection | Essencial | Consultas parametrizadas, validação de entradas e uso seguro do banco/ORM. |
| 7 | XSS / CSRF | Recomendado / condicional | XSS: validar e tratar conteúdo exibido, evitar HTML não confiável. CSRF: avaliar conforme o mecanismo de autenticação e uso de cookies; não aplicar mecanicamente a fluxos que não dependem de cookies. |
| 8 | Rate Limiting | Essencial | Limitar tentativas de login, recuperação de senha, APIs, operações caras e chamadas de IA. |
| 9 | Proteção de APIs | Essencial | Autenticação, autorização por recurso, validação de entrada, limites de uso e segredos apenas no servidor. |
| 10 | Auditoria de dependências | Essencial | Verificar bibliotecas vulneráveis, atualizar dependências e remover pacotes desnecessários. |

#### Situação atual do LiftRank — 2.1

- **#1 Autenticação segura:** login local funciona e a sessão é persistida no
  `expo-secure-store` (S-20); o login aplica atraso progressivo após 5 falhas
  seguidas (S-15) e a sessão de conta expira após 7 dias sem uso (S-16), mas
  **não há** verificação de e-mail nem renovação por token (não há backend).
  Novas senhas exigem mínimo de 8 caracteres e bloqueio de senhas comuns/óbvias
  no cadastro e na troca (S-09); contas antigas com senha curta continuam
  entrando. Sem backend/tokens, a sessão é só o vínculo local validado
  contra `users`.
- **#2 Controle de acesso:** as consultas filtram por `user_id` no
  SQLite; como não há backend, não existe autorização imposta pelo
  servidor. O convidado usa `user_id = 1`.
- **#3 Criptografia:** não há tráfego de dados para servidores (não há
  API); o SQLite **não é criptografado em repouso**. O S-22 avaliou o
  SQLCipher e decidiu **não adotá-lo agora**
  (`decisao_criptografia_sqlite.md` v1.0): mantém criptografia do dispositivo
  + armazenamento privado, `android.allowBackup: false`, senha em hash,
  sessão no SecureStore e os demais controles, com risco residual aceito e
  gatilhos de revisão (dados sensíveis, backend/pagamentos/IA/nuvem,
  exigência de loja/auditoria/incidente, development builds nativos, aumento
  de base/marketing, revisão anual).
- **#4 HTTPS/TLS:** a única URL externa é a política no GitHub Pages
  (HTTPS).
- **#5 Hashing de senhas:** ✅ **PBKDF2-HMAC-SHA256 + salt por usuário**
  (`pbkdf2-sha256-v4`, 10 mil iterações, via `@noble/hashes`; S-07).
  Contas em `pbkdf2-sha256-v3` (50 mil iterações), `pbkdf2-sha256-v2`
  (210 mil), `sha256-salt-v1` ou texto puro continuam entrando e são
  migradas com rehash transparente no login. Não é Argon2id/bcrypt; 10 mil
  é um equilíbrio assumido para JS/Hermes porque o `expo-crypto` do SDK 58
  não tem PBKDF2 nativo, e aumentar o custo exige nova versão de algoritmo.
- **#6 SQL Injection:** ✅ as consultas usam parâmetros (`?`).
- **#8 Rate limiting:** ✅ no login local (S-15, `a373d50`): após 5 falhas
  seguidas, atraso progressivo de 5 s a 30 s (com teto e sem bloqueio
  permanente), contador em memória/`kv-store` zerado no sucesso e
  contagem regressiva na tela. Não há API/backend para limitar.
- **#9 Proteção de APIs:** não se aplica — não há API.
- **#10 Auditoria de dependências:** ✅ feita no S-12 (`022f3c5`):
  `expo-doctor` 20/20, SDK 58 alinhado, pacotes sem uso removidos e **0
  vulnerabilidades críticas**. Os patches do SDK 58 foram alinhados no S-16
  (`15f9e19`) e o `npm audit` atual passou a registrar 24 alertas residuais
  (20 moderados, 4 altos), sendo 3 de produção (3 moderados, 0 altos) em
  `expo`/`@expo/fingerprint`/`minimatch` e os demais em ferramentas de
  teste/lint (`jsdom`/`parse5` etc.). As correções sugeridas para produção
  ainda exigem downgrade quebra-galho (`expo@52`), então o risco residual
  foi aceito e deve ser monitorado a cada atualização do SDK.

**Exemplos de isolamento que devem ser testados:**

- Usuário A não consegue ler o histórico do usuário B.
- Usuário A não consegue alterar o XP, nível ou conquistas de B.
- Alterar um identificador enviado na requisição não permite acessar
  dados de outra conta.
- Nenhuma operação sensível confia apenas em validações feitas no
  aplicativo.

> **Hoje:** o isolamento é local, feito nas consultas SQLite por `user_id`.
> Os testes de integração com SQLite real (S-11, `6df701b`) cobrem leitura e
> escrita entre duas contas, o usuário padrão (`user_id = 1`) e uma conta
> vazia; falta validar a troca de contas na interface no aparelho.

### 2.2 LGPD e privacidade

| Nº | Elemento | Prioridade | Implementação prevista |
| --- | --- | --- | --- |
| 11 | Política de Privacidade | Essencial | Explicar dados tratados, finalidades, bases legais, compartilhamentos, retenção, direitos e canais de contato. |
| 12 | Bases legais | Essencial | Mapear a base legal por finalidade. Não usar consentimento como justificativa automática para todo tratamento. Avaliar com cuidado dados pessoais sensíveis. |
| 13 | Minimização de dados | Essencial | Coletar apenas dados necessários. Evitar CPF, endereço, telefone e localização precisa se não forem necessários. |
| 14 | Finalidades documentadas | Essencial | Registrar por que cada categoria de dado é coletada e utilizada. |
| 15 | Gestão de consentimento | Condicional | Quando consentimento for a base legal aplicável, registrar sua versão, finalidade, data e revogação. Separar consentimentos opcionais. |
| 16 | Política de Cookies | Condicional | Avaliar se o aplicativo, páginas web ou ferramentas integradas utilizam cookies ou tecnologias semelhantes. Documentar e obter escolhas quando exigido. |
| 17 | Direitos dos titulares | Essencial | Criar canal e processo para atender direitos previstos na LGPD, como confirmação, acesso, correção, informação e demais direitos aplicáveis. |
| 18 | Exclusão de dados | Essencial | Oferecer solicitação de exclusão da conta e tratar dados associados, observadas hipóteses legais de conservação. |
| 19 | Retenção de dados | Essencial | Definir prazos e critérios de retenção, descarte e anonimização por categoria de dados. |
| 20 | Contratos com operadores | Quando houver operadores | Avaliar fornecedores de hospedagem, banco, autenticação, e-mail, pagamentos, analytics e IA; formalizar obrigações de proteção de dados e transferências internacionais quando aplicável. |

#### Situação atual do LiftRank — 2.2

- **#11 Política de Privacidade:** ✅ publicada em
  `https://marcooschina.github.io/LiftRank/privacidade.html` e revisada
  em 16/12/2026 (S-04): cobre backup Android desativado, exportação
  manual, exclusão, retenção, direitos LGPD e prazos de contato.
- **#12–#16 Bases legais, minimização, finalidades, consentimento e
  cookies:** ✅ formalizados no mapa interno `mapa_dados_lgpd.md` (S-17):
  bases legais por operação (art. 7º, V/IX/II), finalidades, minimização
  (o que o app não coleta), consentimento não usado hoje e ausência de
  cookies/rastreadores próprios.
- **#17 Direitos dos titulares:** ✅ canal
  `contato.liftrank@gmail.com`, prazo de resposta de até 5 dias úteis,
  orientação na política e processo interno formalizado no
  `mapa_dados_lgpd.md` (S-17), seção 6.
- **#18 Exclusão de dados:** ✅ exclusão de conta no drawer remove o
  usuário e apaga plano, sessões, séries e cardio em cascata; também há
  exclusão de sessões de treino, logout e página web de exclusão (S-06).
  Cascata, isolamento e limpeza de sessão cobertos por teste com SQLite
  real (S-10, `8b15b32`).
- **#19 Retenção:** ✅ formalizada no `mapa_dados_lgpd.md` v1.1, seção 7
  (S-18) e refletida na Política de Privacidade, seção 8: conta/treinos até
  exclusão/limpeza/desinstalação sem retenção pós-exclusão; sessão de conta
  até 7 dias sem uso; tentativas de login até login bem-sucedido; cache de
  exportação até sobrescrita/limpeza; e-mails de suporte até 12 meses após
  o encerramento, salvo dever legal.
- **#20 Contratos com operadores:** hoje não há operador de dados de
  treino/conta; o `mapa_dados_lgpd.md` (S-17, seção 5) lista os terceiros
  envolvidos sem dados do app (GitHub Pages, Google Play, Gmail/Google e
  Expo/EAS); avaliação formal de contratos/transferência internacional fica
  para quando houver operador ou backend.

#### Categorias de dados previstas

| Categoria | Exemplos | Cuidados |
| --- | --- | --- |
| Conta | E-mail, identificador de usuário, credenciais gerenciadas | Acesso restrito; não armazenar senha em texto puro. |
| Treino | Exercícios, séries, cargas, repetições, datas | Isolamento por usuário e coleta limitada ao necessário. |
| Gamificação | XP, níveis, conquistas, streaks | Integridade: valores importantes calculados no servidor. |
| Dados opcionais | Peso, altura, idade ou objetivos | Justificar necessidade e finalidade; tornar opcionais quando possível. |
| Saúde | Condições ou informações relacionadas à saúde | Podem ser dados pessoais sensíveis; avaliar artigo 11 da LGPD e controles reforçados. |
| Pagamento | Identificadores de assinatura e estado de cobrança | Preferir provedor; não armazenar dados completos de cartão. |
| IA | Dados enviados para análise ou recomendações | Minimizar, evitar identificadores diretos e avaliar retenção/uso pelo fornecedor. |

Dados de treino associados a uma pessoa são dados pessoais. Nem todo
dado de treino é automaticamente dado pessoal sensível, mas informações
sobre saúde e dados biométricos nas condições legais podem ser
sensíveis. Adotar abordagem conservadora e avaliar o contexto real.

**Menores de idade:** definir se o LiftRank aceitará crianças ou
adolescentes. Se aceitar, avaliar especificamente o artigo 14 da LGPD, o
melhor interesse e salvaguardas apropriadas. Não liberar tratamento de
dados de saúde de menores sem análise jurídica específica.

#### Funcionalidades de privacidade no aplicativo

**Hoje** não existe uma área "Configurações → Privacidade". O que existe:

- Tela **Sobre** com link para a Política de Privacidade publicada.
- **Sair da conta** (drawer), que encerra a sessão local e remove o registro
  do SecureStore.
- **Alterar senha** (drawer), autenticada e exigindo a senha atual.
- **Excluir conta** (drawer), com dupla confirmação, cascata no SQLite e
  limpeza da sessão.
- **Exportação manual** de backup JSON e de CSV na tela Stats, com aviso
  de dados pessoais via `ConfirmDialog`, arquivos reais
  `liftrank-backup-AAAA-MM-DD.json` e `liftrank-historico-AAAA-MM-DD.csv`
  gravados no cache privado e entregues ao seletor do Android (S-14).
- **Página web de exclusão de conta** publicada (S-06), com instruções e
  contato.

**Ainda falta** (recomendado):

- **Meus dados:** tela dedicada para visualizar as informações da conta
  (hoje os dados podem ser consultados pela exportação); edição de
  nome/e-mail (V7 do backlog visual) está registrada como opcional no
  backlog de segurança.
- **Gerenciar consentimentos:** `N/A hoje` — consentimento não é a base
  legal usada; entra quando essa for a base legal aplicável.
- **Contato sobre privacidade:** já formalizado — e-mail
  `contato.liftrank@gmail.com`, prazo de até 5 dias úteis e processo interno
  na seção 6 do `mapa_dados_lgpd.md` (S-17), refletido na Política de
  Privacidade (S-04).

A exclusão não deve apenas ocultar o perfil. Definir o tratamento no
banco principal, serviços integrados, fornecedores e backups. Documentar
eventuais dados que precisem ser conservados por obrigação legal ou
exercício regular de direitos.

### 2.3 Consumidor e negócios

| Nº | Elemento | Prioridade | Implementação prevista |
| --- | --- | --- | --- |
| 21 | Termos de Uso | Essencial | Definir regras, responsabilidades, condições e limites do serviço. |
| 22 | Transparência de preços | Condicional | Exibir preços, período, renovação e condições antes da contratação. |
| 23 | Cobranças transparentes | Condicional | Informar valor, periodicidade, forma de cobrança e renovação. |
| 24 | Cancelamento de assinaturas | Condicional | Oferecer fluxo claro e acessível, respeitando regras legais e das lojas. |
| 25 | Política de reembolso | Condicional | Explicar procedimentos sem limitar direitos previstos na legislação. |
| 26 | Identificação do fornecedor | Essencial quando aplicável | Identificar o fornecedor e oferecer canais de atendimento e informações exigidas. |
| 27 | Publicidade transparente | Condicional | Identificar anúncios, patrocínios e conteúdo publicitário. |
| 28 | Depoimentos autênticos | Condicional | Não fabricar avaliações, depoimentos ou resultados. |
| 29 | Licenças de uso | Essencial | Conferir licenças de bibliotecas, fontes, ícones, imagens, músicas e conteúdos de terceiros. |
| 30 | Transparência sobre IA | Condicional | Informar quando IA for utilizada, suas finalidades, limitações e tratamento de dados relevante. |

Cuidados de produto:

- Não prometer resultados físicos ou de saúde.
- Explicar que XP, níveis e conquistas são elementos de gamificação, não
  medidas clínicas.
- Recomendações de IA não devem ser apresentadas como diagnóstico ou
  substituto de profissional de saúde.
- Informar limitações relevantes e permitir que o usuário entenda quando
  está interagindo com IA.

### 2.4 Produção e responsabilidade

| Nº | Elemento | Prioridade | Implementação prevista |
| --- | --- | --- | --- |
| 31 | Backups automatizados | Essencial na operação | Backups periódicos, protegidos, separados do ambiente principal e com testes de restauração. |
| 32 | Logs seguros | Essencial na operação | Registrar eventos relevantes sem gravar senhas, tokens, segredos ou dados pessoais desnecessários. |
| 33 | Monitoramento de ameaças | Recomendado | Alertas para falhas, tentativas suspeitas, abuso e anomalias. |
| 34 | Resposta a incidentes | Essencial na operação | Procedimento para identificar, conter, investigar, corrigir e documentar incidentes. |
| 35 | Notificação de incidentes | Quando aplicável | Avaliar risco ou dano relevante e cumprir os deveres e prazos de comunicação aplicáveis à ANPD e aos titulares. |
| 36 | Testes de segurança | Recomendado | Testar autenticação, autorização, APIs, banco, recuperação de conta e isolamento entre usuários. |
| 37 | Revisão de código | Recomendado | Revisar alterações e proteger o processo de publicação. |
| 38 | Privilégios administrativos | Essencial na operação | Acesso mínimo necessário, MFA para administradores e registro de ações privilegiadas. |
| 39 | Gestão de vulnerabilidades | Essencial na operação | Monitorar alertas, priorizar correções e manter dependências e serviços atualizados. |
| 40 | Auditoria de conformidade | Recomendado | Revisar periodicamente segurança, privacidade, fornecedores, documentos e processos. |

#### Situação atual do LiftRank — 2.4

- **#31 Backups automatizados:** ❌ não existem. Há **exportação manual**
  de backup do banco e CSV na tela Stats (`exportDatabaseBackup` e
  `exportWorkoutsCsv`), com aviso prévio, nomes claros
  (`liftrank-backup-AAAA-MM-DD.json` / `liftrank-historico-AAAA-MM-DD.csv`)
  e cópia temporária no cache privado compartilhada pelo seletor do Android
  (S-14). O **backup do sistema Android** é outro assunto: foi desativado
  (`android.allowBackup: false`) para o banco não ser copiado ao Google
  Drive.
- **#32 Logs seguros:** ✅ revisados no S-13 (21 chamadas `console.*` em
  `src`, todas restritas a `__DEV__` e sem e-mail, senha, hash, salt, sessão
  ou conteúdo de treino). Não há log estruturado nem de produção.
- **#33 Monitoramento:** ❌ não existe.
- **#34 Resposta a incidentes:** ✅ formalizada no
  `plano_resposta_incidentes.md` (S-19): identificação/registro, contenção,
  avaliação, correção, encerramento e ficha-modelo.
- **#35 Notificação de incidentes:** ✅ critérios e processo no
  `plano_resposta_incidentes.md` (S-19): avaliação de risco/dano relevante
  (art. 48 da LGPD), comunicação à ANPD (prazo geral de 3 dias úteis da
  Resolução CD/ANPD nº 15/2024, conferindo a regra vigente no caso
  concreto) e aos titulares quando aplicável, com registro da decisão.
- **#36 Testes de segurança:** há 129 testes (`jest`) em 13 suites, `tsc`,
  `lint` e `expo export --platform android`, incluindo testes de integração
  com SQLite real para exclusão de conta (S-10) e isolamento entre contas
  (S-11), testes unitários do helper de exportação (S-14), do atraso
  progressivo do login (S-15) e da expiração de sessão (S-16); **não há**
  testes de autorização de backend (não há backend). A auditoria de
  dependências (S-12) deixou `expo-doctor` 20/20 e 0 vulnerabilidades
  críticas, com 24 alertas residuais aceitos e monitorados (3 moderados de
  produção, nenhum alto de produção).
- **#37 Revisão de código:** há fluxo de branch/merge definido no
  `CONVENTIONS.md`.
- **#38 Privilégios administrativos:** não há painel/admin nem backend.

#### Backups

- Definir frequência e retenção de acordo com o risco e a necessidade
  de recuperação.
- Criptografar backups e restringir o acesso.
- Manter cópias separadas do ambiente principal.
- Testar restaurações periodicamente.
- Definir como pedidos de exclusão serão tratados em backups e quando
  os dados deixarão de estar disponíveis por expiração das cópias.

#### Incidentes

Manter procedimento documentado para:

1. Identificar e registrar o incidente.
2. Conter o problema.
3. Avaliar sistemas, dados e titulares afetados.
4. Avaliar risco ou dano relevante.
5. Corrigir a causa e reduzir recorrência.
6. Comunicar à ANPD e aos titulares quando exigido.
7. Preservar registros e documentar decisões.

A Resolução CD/ANPD nº 15/2024 estabelece regras para comunicação de
incidentes. O prazo geral previsto é de três dias úteis para incidentes
que possam acarretar risco ou dano relevante, com regras específicas
para agentes de tratamento de pequeno porte que se enquadrem nos
requisitos aplicáveis. Confirmar a regra vigente e sua aplicabilidade no
momento de cada incidente.

------------------------------------------------------------------------

## 3. Arquitetura funcional recomendada

### 3.1 Aplicativo e backend

**Hoje (React Native + Expo)**

- Interface com Expo Router.
- Validação de formulário para experiência do usuário.
- Dados locais em SQLite (`liftrank.db`), com migrações versionadas
  (`PRAGMA user_version`, hoje v6).
- Sessão no `expo-secure-store` (S-20/S-16): registro mínimo versionado
  (`{ version, mode, userId?, lastActiveAt? }`), restaurado e validado
  contra o SQLite na abertura; a sessão de conta expira após 7 dias sem uso
  (o último uso é renovado ao abrir, voltar ao app e ir para segundo plano)
  e o modo convidado não expira; sem tokens/refresh remotos. Na web (sem
  SecureStore), o mesmo registro mínimo usa o `kv-store`.
- A chave legada `liftrank:auth-session` do `kv-store` é migrada e removida.

**Backend e banco (futuro, se necessário)**

- Hoje **não há backend**; todo o processamento é local.
- Avaliar Supabase/PostgreSQL apenas se surgir conta entre aparelhos ou
  sincronização.
- Se adotado: autenticação gerenciada, RLS em tabelas expostas e Edge
  Functions/backend para operações privilegiadas.

### 3.2 Tabelas atuais (SQLite) e futuras

**Hoje** o banco `liftrank.db` tem estas tabelas:

| Tabela | Finalidade |
| --- | --- |
| `users` | Conta local: nome, e-mail, `password_hash`, `password_salt`, `password_algo`, `created_at`. A coluna legada `password` foi removida na v6 (S-21). |
| `exercises` | Catálogo com seed de 27 exercícios (`strength`/`cardio`). |
| `plan` | Plano semanal por `user_id`/`weekday`/`exercise_id`. |
| `sessions` | Sessões de treino por `user_id`/`date`. |
| `sets` | Séries: `session_id`, `exercise_id`, `weight`, `reps`. |
| `cardio` | Cardio: `session_id`, `exercise_id`, `minutes`. |

Índices: `idx_sets_session`, `idx_cardio_session`, `idx_sessions_user`,
`idx_plan_user`. Schema versionado em `src/db/migrate.ts` (v6).

**Futuro (não existem hoje):** `profiles`, `workouts`,
`workout_exercises`, `weekly_plans`, `plan_exercises`, `user_stats`,
`achievements`, `subscriptions`, `privacy_consents` e
`account_deletion_requests`. Só criar se a arquitetura mudar para
backend/sincronização.

Tabelas que contenham dados de usuário devem ter relações e políticas de
acesso apropriadas. Não copiar SQL de exemplo para produção sem revisar
chaves, relacionamentos, restrições, índices e políticas.

### 3.3 RLS e isolamento

**Hoje:** não há RLS, porque não há Supabase nem servidor. O isolamento é
feito nas consultas SQLite, que filtram por `user_id` (o convidado usa
`user_id = 1`). Como o banco fica no aparelho, alguém com acesso físico
ao dispositivo poderia manipulá-lo — não há barreira de servidor. Os testes
de integração do S-11 (`6df701b`) cobrem leitura e escrita entre contas e o
usuário padrão.

**Se Supabase for adotado:** habilitar RLS em todas as tabelas acessíveis
por clientes; criar políticas de leitura, inserção, atualização e
exclusão; validar o vínculo entre `auth.uid()` e o proprietário do
registro; verificar tabelas relacionadas, views, funções e Storage; nunca
expor `service_role` no aplicativo; testar com duas contas distintas e
tentar acessar dados cruzados.

### 3.4 Operações que devem ser controladas no servidor

**Hoje não há servidor.** XP, nível e progresso são calculados no próprio
app (`computeLevel`/`PlayerHud`) a partir do volume e das sessões locais.
Não há assinatura, webhook, exclusão de conta remota nem IA.

**Quando houver backend**, estas operações devem sair do cliente:

- Calcular e conceder XP.
- Alterar níveis e conquistas.
- Validar recordes e streaks.
- Alterar privilégios.
- Criar e atualizar assinaturas.
- Validar webhooks.
- Executar exclusão de conta.
- Fazer chamadas a provedores de IA.
- Aplicar limites de uso e cobrança.

Não aceitar do aplicativo valores privilegiados como XP total, nível,
status Premium ou confirmação de pagamento sem validação do servidor.

------------------------------------------------------------------------

## 4. Pagamentos e assinaturas

Implementar quando o modelo comercial estiver definido.

Fluxo recomendado:

1. Usuário escolhe um plano no aplicativo.
2. Backend verifica a conta e cria a sessão de checkout no provedor.
3. Provedor processa o pagamento.
4. Provedor envia webhook ao backend.
5. Backend valida autenticidade do webhook.
6. Backend processa o evento de forma idempotente.
7. Backend atualiza o estado da assinatura.
8. Aplicativo consulta o estado confirmado no servidor.

Requisitos:

- Não confiar no retorno visual do checkout.
- Validar assinatura dos webhooks.
- Tratar eventos duplicados e fora de ordem.
- Não permitir que o frontend altere o status Premium.
- Registrar referências e eventos necessários para conciliação.
- Não armazenar números completos de cartão ou códigos de segurança.
- Implementar cancelamento e tratamento de falhas de pagamento.
- Avaliar as regras de cobrança e assinatura das lojas caso a compra
  seja realizada dentro dos aplicativos.

------------------------------------------------------------------------

## 5. Integração com IA

A IA deve ser acessada por uma camada de backend, nunca diretamente com
chave privada no aplicativo.

Fluxo:

1. Aplicativo envia solicitação autenticada.
2. Backend verifica identidade, autorização e limites.
3. Backend seleciona apenas os dados necessários.
4. Backend remove identificadores desnecessários.
5. Backend chama o provedor de IA.
6. Backend valida e filtra a resposta.
7. Aplicativo recebe o resultado.

Cuidados:

- Não enviar e-mail, nome completo, CPF, dados de pagamento ou
  identificadores sem necessidade.
- Avaliar retenção, localização, subprocessadores e uso dos dados pelo
  provedor.
- Verificar se dados podem ser usados para treinamento pelo fornecedor e
  configurar opções apropriadas.
- Documentar compartilhamento e transferências internacionais quando
  aplicável.
- Limitar custos e quantidade de chamadas.
- Não permitir que a IA altere diretamente XP, níveis, pagamentos ou
  permissões.
- Tratar recomendações de exercício como informativas, não como
  diagnóstico ou prescrição médica.
- Fazer avaliação adicional se a IA receber dados de saúde ou dados de
  menores.

------------------------------------------------------------------------

## 6. Roadmap de implementação

A ordem abaixo é a sequência sugerida. Não iniciar migrações destrutivas
antes de identificar a arquitetura e fazer cópias de segurança.

> Legenda: `[x]` feito · `[~]` parcial · `[ ]` pendente · `[N/A]` não se
> aplica hoje (condicional/futuro). Itens `[N/A]` voltam a valer se o produto
> adotar backend/sincronização, pagamentos, IA ou operadores; os processos
> acionáveis pré-lançamento estão no `backlog_seguranca.md` (seção
> "Checklist de fechamento pré-lançamento").

### Fase 0 --- Descoberta e inventário (concluída em 14/12/2026)

- [x] Identificar backend e banco atuais. → Sem backend; SQLite local
  (`liftrank.db`, `expo-sqlite`).
- [x] Identificar onde os dados de treino são persistidos. → SQLite
  local, tabelas `plan`, `sessions`, `sets`, `cardio` e `exercises`.
- [x] Identificar serviço de hospedagem e publicação. → Builds no EAS;
  sem backend hospedado; política no GitHub Pages.
- [x] Identificar biblioteca e fluxo de autenticação. → Login local
  (PBKDF2-HMAC-SHA256 + salt) em SQLite; sessão no `expo-secure-store`
  (S-20).
- [x] Identificar Expo Router ou React Navigation. → **Expo Router 58**
  (que usa React Navigation internamente).
- [x] Identificar serviços externos e variáveis de ambiente. → Apenas a
  URL da política no GitHub Pages; nenhuma variável `EXPO_PUBLIC_`.
- [x] Verificar se já existem usuários ou dados que precisam ser
  preservados. → Dados são locais por aparelho; não há nuvem a migrar.
- [x] Mapear os fluxos atuais do aplicativo. → Abas Hoje/Plano/
  Histórico/Stats + drawer (Sobre, Privacidade, Feedback, Sair/Entrar).

### Fase 1 --- Fundação técnica

- [x] Decidir se mantém o backend atual ou migra. → Decisão registrada:
  manter sem backend por enquanto (app local/offline); migrar só se houver
  sincronização entre aparelhos (S-23).
- [~] Separar desenvolvimento, homologação e produção. → O EAS já tem perfis
  `development`, `preview` e `production` (produção = AAB); não há backend
  nem segredos de servidor para separar. Reavaliar quando houver backend ou
  publicação na Play Console.
- [x] Documentar modelo de dados. → Schema v6 em `src/db/migrate.ts`,
  seções 0/3.2 e inventário LGPD formal em `mapa_dados_lgpd.md` (S-17).
- [x] Versionar migrações. → `PRAGMA user_version`, schema v6 em
  `src/db/migrate.ts` (v6 remove a coluna legada `password` no S-21).
- [~] Configurar HTTPS e domínios. → GitHub Pages em HTTPS; não há backend
  nem domínio próprio.
- [N/A] Configurar gestão segura de segredos. → Não há backend nem segredos
  no bundle do app. A proteção das contas do mantenedor (GitHub, Expo/EAS,
  Play Console e e-mail: 2FA e acesso mínimo) está registrada como processo
  pré-lançamento no `backlog_seguranca.md` (#38).
- [N/A] Configurar backups iniciais. → Não há servidor/infraestrutura para
  backup; o backup do usuário é a exportação manual JSON/CSV (sem
  restauração no app), tratada nas Fases 5 e 8 e no backlog.

### Fase 2 --- Identidade e autorização

- [x] Escolher autenticação gerenciada ou revisar o login próprio. → Login
  local revisado (S-03, S-07, S-20); sem backend por decisão de produto.
- [~] Implementar cadastro, login, recuperação e encerramento de
  sessão. → Cadastro, login, logout, exclusão e restauração de sessão via
  SecureStore existem; recuperação por e-mail é `N/A hoje` (app local sem
  backend; condicional ao S-23).
- [x] Aplicar política de senha no cadastro e na troca. → Mínimo de 8
  caracteres e bloqueio de senhas comuns/óbvias (S-09, `ff7795e`); o login
  não bloqueia contas antigas com senha curta.
- [N/A] Configurar confirmação de e-mail quando aplicável. → Não há
  conta/e-mail verificado no app local sem backend; condicional ao S-23
  (backend/sincronização).
- [x] Implementar expiração e renovação de sessão. → Expiração por inatividade
  de 7 dias na sessão de conta (S-16, `af90219`), com renovação do último uso
  ao abrir/voltar ao app; modo convidado não expira. Sem token/refresh porque
  não há backend.
- [~] Implementar autorização por usuário no backend/banco. → Sem backend;
  consultas SQLite filtram por `user_id` (escopo local; coberto por testes no
  S-11).
- [N/A] Habilitar e revisar RLS, se usar Supabase. → Não há Supabase/backend;
  condicional ao S-23. Se o backend for adotado, habilitar RLS em todas as
  tabelas expostas.
- [N/A] Implementar MFA para administradores. → Não há painel
  administrativo; condicional ao S-27. A proteção das contas do mantenedor
  está registrada no backlog (#38).
- [x] Testar isolamento entre duas contas. → Testes de integração com SQLite
  real cobrem leitura e escrita entre duas contas, o usuário padrão e uma
  conta vazia (S-11, `6df701b`).

> **Hoje:** cadastro, login, alteração de senha autenticada (exige a
> senha atual), logout, exclusão de conta e restauração de sessão via
> SecureStore já existem; não há reset por e-mail (o app é local). Novas
> senhas exigem mínimo de 8 caracteres e não podem ser comuns/óbvias (S-09).
> O hash usa PBKDF2-HMAC-SHA256 com 10 mil iterações (S-07) e contas antigas
> migram no login. O login aplica atraso progressivo após 5 falhas seguidas
> (S-15) e a sessão de conta expira após 7 dias sem uso (S-16). Verificação
> de e-mail e recuperação por e-mail são `N/A hoje` (app local sem backend;
> condicionais ao S-23).

### Fase 3 --- APIs e integridade

- [N/A] Validar entradas no servidor. → Não há servidor/API; a validação
  ocorre nos fluxos locais do app. Condicional ao S-23.
- [x] Implementar rate limiting. → Login local com atraso progressivo após 5
  falhas seguidas (S-15, `a373d50`), contador em memória/`kv-store` e sem
  bloqueio permanente; não há API/backend para limitar.
- [N/A] Revisar CORS e CSP onde aplicáveis. → Não há API; as páginas públicas
  são estáticas no GitHub Pages (HTTPS). Reavaliar se houver backend.
- [N/A] Avaliar CSRF conforme o mecanismo de autenticação. → Autenticação
  local sem cookies/sessão web; não há formulário autenticado em servidor.
- [N/A] Proteger endpoints e operações privilegiadas. → Não há endpoints nem
  operações privilegiadas de servidor; o cálculo de XP/nível é local.
- [N/A] Mover cálculo de XP e conquistas para o servidor. → Gamificação
  local por decisão de produto; condicional ao S-23.
- [x] Remover segredos do bundle do aplicativo. → Não há chaves/segredos
  no bundle.
- [x] Auditar dependências. → SDK 58 alinhado, pacotes sem uso removidos e
  `expo-doctor` 20/20; 0 vulnerabilidades críticas e 24 alertas residuais
  aceitos/monitorados (S-12, `022f3c5`; patches do SDK 58 alinhados no S-16,
  `15f9e19`; 3 moderados de produção, nenhum alto de produção).

> **Hoje:** não há API; o cálculo de XP/nível é local e não há segredos no
> bundle. Os itens de servidor/API desta fase estão marcados como `[N/A]`
> hoje e são condicionais ao S-23.

### Fase 4 --- LGPD e direitos

- [x] Criar inventário/mapa de dados. → `mapa_dados_lgpd.md` (S-17):
  inventário em 8 categorias, com onde fica, finalidade, base legal,
  retenção atual e compartilhamento.
- [x] Definir finalidade e base legal por operação. → Seções 2 e 3 do
  `mapa_dados_lgpd.md` (S-17): execução de contrato (art. 7º, V), legítimo
  interesse de segurança (art. 7º, IX) e obrigação legal (art. 7º, II).
- [x] Avaliar dados sensíveis e dados de menores. → Seção 4 do
  `mapa_dados_lgpd.md` (S-17): sem dados clínicos/antropométricos hoje;
  avaliar arts. 11 e 14 antes de novas categorias ou de público adolescente.
- [x] Definir retenção e descarte. → `mapa_dados_lgpd.md` v1.1, seção 7
  (S-18) e `docs/privacidade.html`, seção 8: prazos por categoria, efeito
  da exclusão de conta (cascata) e da limpeza/desinstalação (todos os dados
  locais) e prazo de 12 meses para e-mails de suporte após o encerramento,
  salvo dever legal.
- [x] Preparar Política de Privacidade. → Publicada e revisada em
  16/12/2026 (S-04, `6b313ae`).
- [x] Preparar Termos de Uso. → `docs/termos.html` publicado e linkado na tela Sobre e na política (S-08, `f9c89e7`).
- [x] Criar canal de privacidade. → `contato.liftrank@gmail.com`, prazo de
  5 dias úteis e processo interno descrito na seção 6 do
  `mapa_dados_lgpd.md` (S-17).
- [~] Implementar consulta e correção de dados. → Exportação manual e
  edição de treinos/plano; falta edição de nome/e-mail (V7 do backlog visual).
- [x] Implementar exportação. → Exportação manual JSON/CSV na tela Stats,
  com aviso prévio, arquivos nomeados e cópia temporária no cache privado
  (S-14, `e81f7de`).
- [x] Implementar solicitação de exclusão. → Exclusão de conta no drawer
  (S-02) e página web de exclusão (S-06).
- [x] Definir tratamento de dados em backups e fornecedores. → Backup
  automático do Android desativado; sem backup em nuvem nem cópia no
  desenvolvedor; exportação manual sob controle do titular (mapa seções 4,
  5 e 7); terceiros sem dados de treino/conta listados no mapa.
- [N/A] Formalizar contratos e avaliações de operadores. → `N/A hoje`: não há
  operador de dados de treino/conta (terceiros listados no mapa não recebem
  dados do app); formalizar quando houver backend, pagamentos ou outro
  operador (avaliação de transferência internacional no mapa, seção 5.2).

> **Hoje:** a Política de Privacidade está publicada e revisada (S-04),
> há exportação manual, exclusão de conta no app, página web de exclusão
> (S-06), Termos de Uso publicados (S-08), canal com prazo/processo, mapa
> de dados e retenção/descarte formalizados (`mapa_dados_lgpd.md` v1.4,
> S-17/S-18/S-21/S-22), resposta a incidentes no `plano_resposta_incidentes.md`
> (S-19) e decisão de não adotar SQLCipher agora
> (`decisao_criptografia_sqlite.md`, S-22).

### Fase 5 --- Operação segura

- [x] Configurar logs sem segredos. → Revisão do S-13: todos os logs do app
  ficam em `__DEV__` e não imprimem dados sensíveis; não há logs de produção.
- [N/A] Configurar monitoramento e alertas. → Não há servidor/backend a
  monitorar; logs de produção não existem (S-13). Condicional ao S-26.
- [x] Criar plano de resposta a incidentes. → `plano_resposta_incidentes.md`
  (S-19): identificação, contenção, avaliação, correção e encerramento,
  com ficha-modelo.
- [x] Definir processo de comunicação quando aplicável. → Critérios para
  ANPD (art. 48 da LGPD; Resolução CD/ANPD nº 15/2024, prazo geral de 3
  dias úteis a confirmar no caso concreto) e titulares no
  `plano_resposta_incidentes.md` (S-19), seção 5.
- [ ] Testar restauração de backup. → Hoje só há exportação manual JSON/CSV;
  **não existe import/restauração no app**. Decidir entre implementar o
  restore ou registrar formalmente que o arquivo é apenas exportação e
  validar o JSON manualmente (item no checklist do backlog).
- [ ] Definir gestão de vulnerabilidades. → Definir cadência de `npm audit`,
  `expo-doctor`, revisão dos alertas residuais (24 em 28/12/2026) e
  atualização do SDK; registrar no backlog (#39).
- [ ] Revisar privilégios administrativos. → Não há painel admin no app;
  revisar contas do mantenedor (GitHub, Expo/EAS, Play Console, e-mail) com
  2FA e acesso mínimo; registrar no backlog (#38).
- [ ] Fazer revisão de código. → Definir checklist de revisão antes de
  releases e se haverá revisão independente; registrar no backlog (#37).

> **Hoje:** não há logs de produção, monitoramento nem backup automático;
> o plano de incidentes e o processo de comunicação estão documentados
> (S-19). Os processos acionáveis (backup/restauração, vulnerabilidades,
> privilégios e revisão de código) estão no backlog de segurança.

### Fase 6 --- Monetização

> **`N/A hoje`:** não há monetização implementada; a fase inteira é
> condicional ao S-24 (P3) e só volta a valer quando o modelo comercial for
> definido.

- [N/A] Selecionar provedor de pagamentos.
- [N/A] Definir planos, preços e renovação.
- [N/A] Implementar checkout.
- [N/A] Validar webhooks no servidor.
- [N/A] Implementar idempotência.
- [N/A] Implementar cancelamento e tratamento de falhas.
- [N/A] Preparar informações de cobrança e reembolso.

### Fase 7 --- IA

> **`N/A hoje`:** não há funcionalidade de IA; a fase inteira é condicional ao
> S-25 (P3) e só volta a valer quando a funcionalidade existir.

- [N/A] Selecionar provedor.
- [N/A] Avaliar termos, retenção e subprocessadores.
- [N/A] Criar camada de backend.
- [N/A] Definir dados permitidos para envio.
- [N/A] Minimizar e, quando possível, desidentificar dados.
- [N/A] Implementar limites e monitoramento de custos.
- [N/A] Documentar o uso de IA para o usuário.
- [N/A] Testar respostas e limitações.

### Fase 8 --- Auditoria e lançamento

- [~] Testar autenticação e alteração de senha. → Testes unitários de
  login, troca, política de senha (S-03/S-07/S-09), atraso progressivo
  (S-15, `a373d50`) e expiração de sessão (S-16, `af90219`); falta validação
  manual no aparelho.
- [~] Testar isolamento entre usuários. → Testes de integração com SQLite
  real cobrem leitura e escrita entre contas e o usuário padrão (S-11,
  `6df701b`); falta validação manual na interface.
- [N/A] Testar APIs e operações privilegiadas. → Não há API/operações
  privilegiadas de servidor; condicional ao S-23.
- [~] Testar exclusão e exportação. → Exclusão em cascata coberta com SQLite
  real (S-10); exportação coberta por testes unitários do helper (S-14,
  `e81f7de`); falta validação manual do fluxo no aparelho.
- [ ] Testar backups e restauração. → Só há exportação manual JSON/CSV;
  não existe import/restauração no app. Decisão pendente registrada no
  checklist do backlog; validar o JSON exportado manualmente.
- [~] Revisar dependências e configurações. → Dependências auditadas no
  S-12 (`022f3c5`): `expo-doctor` 20/20, 0 críticas; patches do SDK 58
  alinhados no S-16 (`15f9e19`) e 24 alertas residuais aceitos/monitorados
  (3 moderados de produção, nenhum alto); falta validar app e build EAS no
  aparelho após o upgrade do SDK 58.
- [ ] Revisar documentos jurídicos. → Revisão jurídica de Política, Termos e
  mapa LGPD recomendada antes do lançamento (os documentos não substituem
  parecer jurídico); registrada no backlog.
- [~] Verificar requisitos de privacidade das lojas. → Respostas do Play
  Console (S-05) preparadas e URLs públicas conferidas em 28/12/2026 (HTTP
  200); falta preencher o Console, enviar o AAB e conferir faixa
  etária/classificação de conteúdo (bloqueado por acesso externo).
- [ ] Realizar revisão técnica de segurança. → Definir checklist/revisão
  antes do lançamento; registrada no backlog (#37).
- [ ] Registrar riscos residuais e decisões de lançamento. → Documento
  consolidado de riscos aceitos e decisões pré-lançamento (inclui S-22,
  banco sem criptografia própria, backup só de exportação e validações
  manuais); registrado no backlog.

------------------------------------------------------------------------

## 7. Checklist de aprovação antes do lançamento

> Legenda: `[x]` feito · `[~]` parcial · `[ ]` pendente · `[N/A]` não se
> aplica hoje (condicional/futuro). Os processos acionáveis pré-lançamento
> (backup/restauração, licenças, vulnerabilidades, contas do mantenedor,
> revisão de código, revisão jurídica e registro de riscos) estão no
> `backlog_seguranca.md`.

### Arquitetura

- [x] Backend e banco identificados. → Sem backend; SQLite local
  (`liftrank.db`).
- [~] Ambientes separados. → O EAS tem perfis `development`, `preview` e
  `production`; não há backend nem segredos de servidor a separar. Reavaliar
  quando houver backend ou publicação na Play Console.
- [x] Banco estruturado e documentado. → Schema v6 em `src/db/migrate.ts`.

### Segurança

- [~] Autenticação segura. → Login local com PBKDF2-HMAC-SHA256 + salt
  (S-07), política de senha no cadastro/troca (S-09), atraso progressivo
  após 5 falhas seguidas (S-15), expiração da sessão de conta após 7 dias sem
  uso (S-16) e sessão mínima persistida no `expo-secure-store` com
  restauração e rotas protegidas (S-20), sem backend/tokens. Verificação de
  e-mail é `N/A hoje` (condicional ao S-23); falta validação manual no
  aparelho (checklist do backlog). Não há conta/e-mail verificado porque o
  app é local.
- [~] RLS ou autorização equivalente em todas as tabelas/recursos
  expostos. → Hoje: filtro por `user_id` no SQLite (autorização local
  coberta por testes no S-11); sem RLS. RLS de servidor é `N/A hoje`
  enquanto não houver backend (S-23).
- [x] Testes de isolamento entre usuários. → Testes de integração com SQLite
  real cobrem leitura e escrita entre contas, usuário padrão e conta vazia
  (S-11, `6df701b`); falta validação manual na interface.
- [x] Exclusão de conta em cascata testada. → Teste de integração com SQLite
  real apaga plano, sessões, séries e cardio, preserva outra conta e limpa a
  sessão (S-10, `8b15b32`).
- [x] Segredos fora do aplicativo. → Não há chaves/segredos no bundle.
- [x] Backup do sistema desativado. → `android.allowBackup: false`
  (commit `8fc85f6`).
- [x] Criptografia do banco em repouso avaliada. → S-22
  (`decisao_criptografia_sqlite.md` v1.0): decisão de **não adotar o
  SQLCipher agora**, mantendo os controles compensatórios (armazenamento
  privado + criptografia do dispositivo, `allowBackup: false`, PBKDF2+salt,
  sessão no SecureStore, sem backend/nuvem), risco residual aceito e
  gatilhos de revisão; a Política de Privacidade não promete criptografia
  própria do banco.
- [x] Rate limiting. → Login local com atraso progressivo após 5 falhas
  seguidas (S-15, `a373d50`), zerado no sucesso e sem bloqueio permanente;
  não há API/backend para limitar.
- [~] HTTPS e validação das APIs. → Não há API; a única URL externa é
  HTTPS (GitHub Pages).
- [N/A] MFA administrativo. → Não há painel administrativo; condicional ao
  S-27. A proteção das contas do mantenedor (2FA/acesso mínimo) está no
  backlog (#38).

### LGPD

- [x] Mapa de dados documentado. → `mapa_dados_lgpd.md` (S-17): inventário
  interno por categoria, onde fica, finalidade, base legal, retenção atual
  e compartilhamento; documento aprovado para uso interno, não substitui
  parecer jurídico.
- [x] Bases legais definidas por finalidade. → Seção 3 do
  `mapa_dados_lgpd.md` (S-17); consentimento não é usado hoje e não há
  cookies/rastreadores próprios.
- [x] Política de Privacidade publicada e revisada. →
  <https://marcooschina.github.io/LiftRank/privacidade.html> (S-04,
  `6b313ae`; URL conferida em 28/12/2026 — HTTP 200).
- [x] Termos de Uso publicados. →
  <https://marcooschina.github.io/LiftRank/termos.html> (S-08, `f9c89e7`),
  linkados na tela Sobre e no rodapé da política; URL conferida em
  28/12/2026 (HTTP 200; pendência de 404 encerrada).
- [x] Exportação e exclusão implementadas. → Exportação manual de
  backup/CSV e exclusão de conta no drawer (cascata + sessão limpa).
- [x] Página web de exclusão de conta publicada. →
  <https://marcooschina.github.io/LiftRank/excluir-conta.html> (S-06,
  `9801f0a`), linkada na política; URL conferida em 28/12/2026 (HTTP 200).
- [x] Retenção definida. → Seção 8 da Política de Privacidade e seção 7 do
  `mapa_dados_lgpd.md` v1.1 (S-18): prazos por categoria, sem retenção
  pós-exclusão no LiftRank e e-mails de suporte por até 12 meses após o
  encerramento, salvo dever legal.
- [x] Canal de atendimento aos titulares. → E-mail
  `contato.liftrank@gmail.com`, com prazo de 5 dias úteis, prazos legais
  LGPD descritos na política (S-04) e processo interno na seção 6 do
  `mapa_dados_lgpd.md` (S-17).

### Operação

- [ ] Backups e restauração testados. → Hoje só há exportação manual JSON/CSV
  (`liftrank-backup-AAAA-MM-DD.json` e `liftrank-historico-AAAA-MM-DD.csv`),
  sem import/restauração no app. Decidir entre implementar o restore ou
  registrar formalmente que o arquivo é apenas exportação e validar o JSON
  manualmente (checklist do backlog).
- [x] Logs protegidos. → S-13: 21 chamadas `console.*` em `src` revisadas,
  todas em `__DEV__` e sem dados sensíveis; não há logs de produção.
- [N/A] Monitoramento ativo. → Não há backend/servidor nem logs de produção;
  condicional ao S-26.
- [x] Plano de incidentes documentado. → `plano_resposta_incidentes.md`
  (S-19), com identificação, contenção, avaliação, comunicação à ANPD/
  titulares quando aplicável, correção, encerramento e ficha-modelo.
- [x] Dependências auditadas. → S-12 (`022f3c5`): `expo-doctor` 20/20,
  `expo install --check` limpo, 0 vulnerabilidades críticas; patches do
  SDK 58 alinhados no S-16 (`15f9e19`) e 24 alertas residuais (3 moderados
  de produção, nenhum alto) aceitos e monitorados.

### Comercial e IA

- [N/A] Pagamentos validados no backend. → Não implementado; condicional ao
  S-24 (sem backend hoje).
- [N/A] Cancelamento funcional. → Condicional ao S-24.
- [N/A] Fornecedores e operadores avaliados. → `N/A hoje`: o único serviço
  externo é o GitHub Pages, que não recebe dados de treino/conta; reavaliar
  quando houver backend, pagamentos, IA ou outro operador.
- [N/A] IA protegida por backend. → Não implementado; condicional ao S-25.
- [N/A] Regras de tratamento de dados na IA documentadas. → Condicional ao
  S-25 (quando a funcionalidade existir).

Marcar um item como concluído exige evidência, configuração implantada e
teste correspondente. A checklist não é certificação.

------------------------------------------------------------------------

## 8. Referências oficiais e técnicas

Consultar sempre a documentação vigente antes de implementar:

### LGPD e ANPD

- Lei nº 13.709/2018 --- LGPD:
  <https://www.planalto.gov.br/ccivil_03/\_ato2015-2018/2018/lei/l13709.htm>
- Portal da ANPD: <https://www.gov.br/anpd/pt-br>
- Resolução CD/ANPD nº 15/2024 --- Regulamento de Comunicação de
  Incidente de Segurança: <https://www.gov.br/anpd/pt-br>
- Guias e materiais para agentes de tratamento de pequeno porte:
  <https://www.gov.br/anpd/pt-br>

### Expo

- Expo Docs: <https://docs.expo.dev/>
- SecureStore: <https://docs.expo.dev/versions/latest/sdk/securestore/>
- EAS Build: <https://docs.expo.dev/build/introduction/>

### Supabase (se escolhido)

- Documentação: <https://supabase.com/docs>
- Auth: <https://supabase.com/docs/guides/auth>
- Row Level Security:
  <https://supabase.com/docs/guides/database/postgres/row-level-security>
- Edge Functions: <https://supabase.com/docs/guides/functions>

### Segurança de aplicações

- OWASP Application Security Verification Standard:
  <https://owasp.org/www-project-application-security-verification-standard/>
- OWASP Mobile Application Security: <https://mas.owasp.org/>

### Lojas

- Google Play --- requisitos de exclusão de conta:
  <https://support.google.com/googleplay/android-developer/answer/13327111>
- Apple --- Account Deletion:
  <https://developer.apple.com/support/offering-account-deletion-in-your-app/>

------------------------------------------------------------------------

## 9. Auditoria do projeto atual (realizada em 14/12/2026)

A auditoria que este documento recomendava já foi feita. Resumo:

**1. Diagrama da arquitetura atual**

```text
App (Expo SDK 58 + React Native 0.88 + Expo Router 58)
   ├── Dados ───────► SQLite local (liftrank.db, schema v6)
   ├── Sessão ──────► expo-secure-store
   │                  (chave liftrank.auth-session.v1; fallback mínimo web no kv-store)
   └── Política ────► GitHub Pages (docs/privacidade.html)

Backend: nenhum. Nuvem: nenhuma. Autenticação externa: nenhuma.
```

**2. Inventário de dados e serviços**

- Dados de conta: nome, e-mail e hash+salt da senha (tabela `users`).
- Dados de treino: plano, sessões, séries, cardio e catálogo de
  exercícios.
- Serviço externo: apenas o GitHub Pages, que hospeda a política
  estática.
- Build: EAS (nuvem da Expo); distribuição: Google Play (pendente).

**3. Riscos encontrados (por gravidade)**

| Gravidade | Risco |
| --- | --- |
| Alta | Reset de senha local não prova posse do e-mail (qualquer um com acesso ao aparelho troca a senha). → **Resolvido no S-03** (`resetPassword` removido; troca exige a senha atual). |
| Alta | Sem exclusão de conta no app; a Play Store exige esse fluxo. → **Resolvido no S-02** (`deleteUser` + drawer). |
| Média | Banco SQLite não criptografado em repouso; acesso físico ao aparelho expõe os dados. → **Avaliado no S-22** (`decisao_criptografia_sqlite.md` v1.0): SQLCipher não adotado agora; risco residual aceito com controles compensatórios (criptografia do dispositivo, `allowBackup: false`, armazenamento privado, senha em hash, sessão no SecureStore) e gatilhos de revisão. |
| Média | Sem verificação de e-mail; a sessão de conta expira após 7 dias sem uso (S-16) e o login local tem atraso progressivo após 5 falhas (S-15). |
| Baixa | Sem backup automático de servidor (existe exportação manual); o backup do sistema Android está desativado. |
| Baixa | Termos de Uso publicados (S-08); retenção/descarte formalizados no S-18 e resposta a incidentes no S-19 (`plano_resposta_incidentes.md`). |

**4. Decisão sobre backend**

Manter **sem backend** por enquanto: o produto é local por decisão e a
política de privacidade declara isso. Migrar para Supabase/PostgreSQL só
se houver requisito real de conta entre aparelhos ou sincronização.

**5. Plano incremental**

**Concluído:** backup do sistema Android desativado (`android.allowBackup: false`);
exclusão de conta local no drawer (S-02, cascata + sessão limpa);
alteração de senha autenticada e reset sem credencial removido (S-03);
política de privacidade revisada com backup, exportação, exclusão, retenção,
LGPD e prazos de contato (S-04); página web de exclusão de conta publicada e
linkada na política (S-06); hash de senha migrado para PBKDF2-HMAC-SHA256
(10 mil iterações, `pbkdf2-sha256-v4`) com rehash transparente de contas
v3/v2/v1/texto puro no login (S-07); sessão mínima migrada do `kv-store` para
o `expo-secure-store`, com restauração na abertura, splash sem piscar o login,
rotas protegidas e limpeza no logout (S-20); Termos de Uso publicados e
linkados no app e na política (S-08); política de senha com mínimo de 8
caracteres e bloqueio de senhas comuns/óbvias no cadastro e na troca, sem
bloquear contas antigas (S-09); exclusão de conta coberta por teste de
integração com SQLite real (cascata, isolamento e limpeza de sessão, S-10);
isolamento de leitura e escrita entre contas coberto por testes de integração
com SQLite real, incluindo usuário padrão e conta vazia (S-11); auditoria de
dependências concluída no S-12 (`022f3c5`), com SDK 58 alinhado, pacotes sem
uso removidos, `expo-doctor` 20/20, 0 vulnerabilidades críticas e 36 alertas
residuais aceitos e monitorados na época (15 de produção na cadeia de
build/config do Expo, incluindo `expo-sharing` no S-14); patches do SDK 58
alinhados no S-16 (`15f9e19`), quando o `npm audit` passou a registrar 24
alertas residuais (20 moderados, 4 altos), sendo 3 de produção (3 moderados,
0 altos); revisão de logs concluída no S-13, com todas as 21 chamadas
`console.*` do app restritas a `__DEV__` e sem dados sensíveis; exportação de
backup revisada no S-14 (`e81f7de`), com aviso via `ConfirmDialog`, arquivos
`liftrank-backup-AAAA-MM-DD.json` e `liftrank-historico-AAAA-MM-DD.csv` no
cache privado, política atualizada e 7 testes do helper; atraso progressivo
no login concluído no S-15 (`a373d50`), com contador em memória/`kv-store`,
espera de 5 s a 30 s após 5 falhas seguidas, contagem regressiva na tela,
política atualizada e 6 testes do helper; expiração de sessão concluída no
S-16 (`af90219`), com sessão de conta expirando após 7 dias sem uso,
renovação do último uso ao abrir/voltar ao app, modo convidado sem expiração,
política atualizada e 9 novos testes; mapa de dados LGPD concluído no S-17
(`mapa_dados_lgpd.md`), aprovado para uso interno, com inventário por
categoria, finalidade, base legal, retenção atual, terceiros e processo de
direitos, sem alteração de código; retenção e descarte formalizados no S-18
(`mapa_dados_lgpd.md` v1.1, seção 7, e Política de Privacidade, seções 7 e
8), com prazos por categoria, efeitos da exclusão/limpeza/desinstalação e
e-mails de suporte por até 12 meses após o encerramento, sem alteração de
código; resposta a incidentes formalizada no S-19
(`plano_resposta_incidentes.md`, v1.0), com identificação, contenção,
avaliação, comunicação à ANPD/titulares quando aplicável, correção,
encerramento e ficha-modelo, e mapa atualizado para v1.2; remoção da coluna
legada `password` concluída no S-21 (schema v6, `users` reconstruída sem a
coluna preservando contas, treinos e FKs, fallback de texto puro removido do
login/troca de senha, migração v5 → v6 coberta em teste real; mapa atualizado
para v1.3); decisão sobre criptografia do SQLite avaliada no S-22
(`decisao_criptografia_sqlite.md` v1.0): **não adotar o SQLCipher agora**,
com controles compensatórios, risco residual aceito, 6 gatilhos de revisão e
roteiro alternativo; mapa atualizado para v1.4.

1. Preencher a Play Console (S-05, bloqueado por acesso), copiando a URL da
   página de exclusão; as URLs públicas de Política, Termos e exclusão foram
   conferidas em 28/12/2026 (HTTP 200) e o checklist consolidado está em
   `backlog_seguranca.md` (seção "Checklist de fechamento pré-lançamento").
2. P2 completo (S-15 a S-22); validar as pendências manuais no aparelho/Expo
   Go quando possível, seguindo o mesmo checklist. Biometria/PIN opcional e
   backend/RLS/pagamentos/IA ficam para depois.
3. Só então avaliar backend/RLS/pagamentos/IA (S-23 e seguintes, P3
   condicional) conforme prioridade de produto.

**6. Testes necessários**

- Isolamento entre duas contas locais (S-11, coberto em `6df701b`; falta
  validação manual na interface).
- Exclusão de conta (S-10) e exportação de dados (helper coberto no S-14;
  falta validação manual no aparelho).
- Fluxo de login/alteração de senha, política de senha (S-09), atraso
  progressivo (helper coberto no S-15, `a373d50`) e expiração de sessão
  (coberta no S-16, `af90219`; falta validação manual no aparelho).
- Regressão funcional (`tsc`, `lint`, `jest`, `expo export --platform
  android`) e validação no aparelho/EAS após o upgrade do SDK 58 (S-12).

**Princípio orientador:** preservar o que já funciona no LiftRank,
corrigir riscos prioritários e construir uma base segura antes de abrir
o aplicativo ao público.
