# Backlog Visual — LiftRank

Tarefas de visual e experiência (UX) do LiftRank. Funcionalidades novas continuam no
[`backlog_mvp.md`](./backlog_mvp.md); aqui ficam estrutura de navegação, identidade visual e
acabamento.

Origem: `IDEIAS_sidebar.md` (drawer / “menu de pausa”), aprovado em 04/12/2026.

## Decisões registradas

| Item | Decisão |
|---|---|
| Estrutura de navegação | Drawer em `(tabs)` + subgrupo `(main)` para o pager. A barra inferior continua só nas 4 telas principais; telas secundárias abrem em tela cheia. |
| Escopo do MVP | Cabeçalho do jogador, Sobre, Política de Privacidade, Feedback e Sair/Entrar. |
| Fora do MVP (v2) | Perfil, Configurações (descanso padrão, kg/lb, notificações) e rank/título. |
| Feedback | `mailto:contato.liftrank@gmail.com`, com assunto e versão preenchidos. |
| Privacidade | `docs/privacidade.html` publicado no GitHub Pages: `https://marcooschina.github.io/LiftRank/privacidade.html`. |
| Dependências novas | Nenhuma. Drawer embutido no `expo-router` 58; `expo-constants`, `expo-web-browser` e `expo-linking` já estavam instalados. |

## Tarefas

### - [x] **V1: Estrutura de Navegação com Drawer + Grupo `(main)`**

- **Prioridade:** High
- **Status:** completed
- **Descrição:** Transformar `(tabs)/_layout.tsx` em um `Drawer` do `expo-router` e mover as quatro telas principais (Hoje, Plano, Histórico, Stats) para `(tabs)/(main)/`, cujo `_layout.tsx` mantém o `TopTabs` com barra inferior e swipe. `unstable_settings.anchor = '(main)'` garante que os `router.replace('/(tabs)')` do login/cadastro continuem caindo em Hoje. Telas secundárias do drawer (Sobre) não exibem a barra inferior.
- **Dependências:** Nenhuma.
- **Critérios de Aceitação:** URLs continuam iguais (`/` = Hoje, `/stats` etc.); login e cadastro caem nas abas; swipe e scroll das 4 abas preservados; `tsc`, `lint` e `jest` verdes.
- **Branch:** `feat/sidebar-drawer`

### - [x] **V2: Drawer no Visual “Menu de Pausa”**

- **Prioridade:** High
- **Status:** completed
- **Descrição:** Conteúdo customizado do drawer (`src/components/app-drawer.tsx`) com fundo escuro, títulos de seção em fonte pixel, divisores, cursor `▶` no item pressionado e área de toque mínima de 48dp. Abre pelo ☰ e pelo gesto da borda esquerda; fecha por toque fora, arrasto e botão voltar do Android (comportamento nativo do `react-native-drawer-layout`).
- **Dependências:** V1.
- **Critérios de Aceitação:** Drawer abre/fecha por todas as vias; itens legíveis; funciona em telas pequenas e respeita safe areas; sem travar a thread principal.
- **Branch:** `feat/sidebar-drawer`

### - [x] **V3: Cabeçalho do Jogador no Drawer**

- **Prioridade:** High
- **Status:** completed
- **Descrição:** Avatar do mascote, nome (`userName` ou “Convidado”), indicador de conta local/modo local, nível e barra de XP. Os valores vêm de `getStats(db, null, userId)` + `computeLevel(volume, sessions)`, recarregados sempre que o drawer abre. Sem dados inventados de perfil.
- **Dependências:** V2.
- **Critérios de Aceitação:** Nível/XP reais para convidado e conta; nome correto; layout estável em telas estreitas.
- **Branch:** `feat/sidebar-drawer`

### - [x] **V4: Sobre o App + Política de Privacidade**

- **Prioridade:** High
- **Status:** completed
- **Descrição:** Tela `(tabs)/sobre.tsx` com identidade do app, versão (`expo-constants`), aviso de dados 100% locais e botões de suporte. Política de Privacidade em `docs/privacidade.html`, aberta no `expo-web-browser`; publicação via GitHub Pages (`main` / `/docs`).
- **Dependências:** V2.
- **Critérios de Aceitação:** Versão correta; política abre no navegador; texto coerente com o app local (sem nuvem/analytics); página acessível publicamente após ativar o Pages.
- **Branch:** `feat/sidebar-drawer`

### - [x] **V5: Enviar Feedback por E-mail**

- **Prioridade:** Medium
- **Status:** completed
- **Descrição:** Item “Enviar feedback” no drawer e botão na tela Sobre abrem `mailto:contato.liftrank@gmail.com` via `expo-linking`, com assunto e versão do app preenchidos. Nada é enviado automaticamente.
- **Dependências:** V2.
- **Critérios de Aceitação:** Abre o app de e-mail padrão; assunto/corpo preenchidos; falha tratada quando não há app de e-mail.
- **Branch:** `feat/sidebar-drawer`

### - [x] **V6: ☰ nas Quatro Abas (substitui a engrenagem)**

- **Prioridade:** Medium
- **Status:** completed
- **Descrição:** Componente `src/components/menu-button.tsx` (três barras desenhadas, sem asset novo) no cabeçalho de Hoje, Plano, Histórico e Stats. A engrenagem da aba Hoje foi removida; as ações de conta migraram para o rodapé do drawer.
- **Dependências:** V1, V2.
- **Critérios de Aceitação:** ☰ abre o drawer nas 4 abas; área de toque confortável; nenhuma ação de conta duplicada.
- **Branch:** `feat/sidebar-drawer`

## v2 (fora do MVP)

- [ ] **V7: Perfil do jogador** — peso, altura, objetivo e edição de nome/e-mail.
- [ ] **V8: Configurações reais** — persistir o tempo de descanso padrão, unidade kg/lb e lembretes de treino.
- [ ] **V9: Rank/título e conquistas** — derivar títulos do nível e exibir medalhas/PRs no cabeçalho.
- [ ] **V10: Toque no cabeçalho do drawer abre o Perfil** (depende de V7).
