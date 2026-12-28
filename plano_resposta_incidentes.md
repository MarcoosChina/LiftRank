# Procedimento de resposta a incidentes — LiftRank

**Versão:** 1.0\
**Data:** 28/12/2026\
**Responsável:** mantenedor do LiftRank\
**Classificação:** documento interno — não é publicado no app nem no GitHub Pages\
**Status:** aprovado para uso interno em 28/12/2026 (S-19); documento técnico e operacional, não substitui parecer jurídico\
**Canal de privacidade:** contato.liftrank@gmail.com

Este é o procedimento curto que o mantenedor segue quando há suspeita ou confirmação de um
incidente de segurança ou de dados pessoais no LiftRank. Ele cobre as etapas de identificação,
contenção, avaliação, correção, comunicação à ANPD e aos titulares quando aplicável, e
encerramento com registro. Como o app é local e sem backend, o procedimento é proporcional ao
porte atual.

## 1. Escopo e canais de risco

O LiftRank é um aplicativo local/offline: não há servidor, banco remoto, analytics nem cópia de
conta ou treino nas mãos do desenvolvedor (ver `mapa_dados_lgpd.md`). Por isso, os cenários
realistas de incidente são limitados a:

| Canal | Exemplos |
|---|---|
| **Aparelho do titular** | Aparelho perdido, roubado, desbloqueado ou comprometido; pessoa com acesso físico abre o app ou arquivos exportados guardados no aparelho. |
| **Arquivos exportados pelo titular** | Backup JSON/CSV salvo ou compartilhado em local/serviço exposto pelo próprio titular. |
| **Canal de suporte/privacidade** | Caixa `contato.liftrank@gmail.com` ou conta Google do mantenedor acessada indevidamente. |
| **Contas do mantenedor e repositório** | GitHub (código e GitHub Pages), Expo/EAS, Google Play; vazamento de credenciais, alteração indevida de código/página, pacote publicado comprometido. |
| **Dependências e build** | Vulnerabilidade explorável em biblioteca ou no processo de build do app (ver S-12/S-16). |

Não há logs de produção nem monitoramento automático (S-13/S-26); a detecção depende de relato do
titular, aviso de terceiro (GitHub, Google, Expo, Play) ou revisão de dependências/configurações.

## 2. Identificação e registro

1. Confirmar o que aconteceu, quando, como foi descoberto e quais sistemas estão envolvidos.
2. Abrir uma ficha de incidente (modelo na seção 8) com um identificador, por exemplo
   `INC-AAAA-MM-DD-01`.
3. Não apagar evidências (mensagens, prints, commits, avisos) antes da avaliação; nunca copiar
   senhas, hashes, tokens ou dados de treino para a ficha.
4. Classificar inicialmente:
   - **Baixo:** dúvida ou exposição sem dados pessoais e sem acesso indevido confirmado.
   - **Médio:** acesso indevido possível a dados pessoais de um titular ou a conta do mantenedor.
   - **Alto:** acesso confirmado a conta do mantenedor, repositório/Pages ou dados de vários
     titulares, ou risco de dano relevante.
5. Registrar data/hora de detecção e as decisões tomadas desde o início.

## 3. Contenção

Agir o quanto antes, conforme o cenário, sem destruir evidências:

- **Conta do mantenedor (Google/GitHub/Expo/Play):** trocar a senha, revogar todas as sessões,
  ativar/renovar 2FA, revisar dispositivos e aplicativos autorizados e revogar tokens/chaves.
- **Repositório/GitHub Pages:** remover ou corrigir o conteúdo exposto, verificar commits e
  histórico, corrigir segredos (rotação) e confirmar que o Pages publicou a versão correta.
- **EAS/Play:** pausar envios se necessário, revogar credenciais e avaliar interromper a
  distribuição de uma versão afetada.
- **E-mail de suporte:** proteger a conta, verificar encaminhamentos/filtros, alertar titulares
  se mensagens foram acessadas e comunicar pelo canal correto.
- **Aparelho do titular:** não há ação remota do LiftRank (sem backend). Orientar o titular a
  bloquear/limpar o aparelho, trocar a senha do e-mail e limpar os dados do app; se o aparelho
  estiver sob controle dele, não há o que conter no servidor.
- **Arquivo exportado pelo titular:** orientar a apagar o arquivo e revogar o compartilhamento.

## 4. Avaliação

Com o incidente contido o suficiente para avaliar:

1. Quais dados pessoais foram ou podem ter sido afetados (conta: nome, e-mail, hash/salt; treino:
   plano, sessões, séries, cardio; exportações; mensagens de e-mail) e de quantos titulares.
2. Se algum dado é sensível (art. 11 da LGPD) ou envolve menores (art. 14) — hoje o app não
   coleta dados clínicos/antropométricos/biométricos; ver `mapa_dados_lgpd.md`, seção 4.
3. Qual a probabilidade e a gravidade de dano relevante aos titulares (art. 48 da LGPD),
   considerando o contexto local/offline e quem controla o aparelho/arquivo.
4. Se o incidente está sob controle do LiftRank ou de terceiro (Google Play, GitHub, provedor de
   e-mail, aparelho do titular), registrando a responsabilidade de cada parte.
5. Resultado: **sem risco relevante**, **risco relevante** ou **risco a confirmar**. Registrar a
   justificativa, inclusive quando a decisão for não comunicar.

## 5. Comunicação à ANPD e aos titulares

- **ANPD:** se houver risco ou dano relevante, avaliar e fazer a comunicação à ANPD. A Resolução
  CD/ANPD nº 15/2024 prevê prazo geral de **3 dias úteis** para comunicação de incidente que possa
  acarretar risco ou dano relevante, com regras próprias para agentes de tratamento de pequeno
  porte que se enquadrem nos requisitos. **Conferir a regra vigente e a aplicabilidade ao caso
  concreto no momento do incidente** e usar o formulário/canal oficial do Portal da ANPD.
- **Titulares:** quando houver risco ou dano relevante a eles, comunicar de forma clara (pelo
  canal oficial ou aviso na Política de Privacidade, conforme o caso): o que aconteceu, dados
  envolvidos, riscos, medidas tomadas e orientações de proteção (ex.: trocar senha do e-mail,
  bloquear aparelho, apagar arquivo/exportação).
- **Registro:** guardar data, conteúdo enviado, destinatário e protocolo; se a decisão for **não**
  comunicar, registrar o motivo na ficha.
- **Limite:** não prometer prazos, culpa ou responsabilidade de terceiros; em caso de dúvida
  jurídica relevante, buscar orientação profissional antes de comunicar.

## 6. Correção e prevenção

1. Corrigir a causa raiz (código, configuração, dependência, permissão ou processo) em branch
   isolada, com revisão de diff e validação (`npx tsc --noEmit`, `npx expo lint`,
   `npx jest --ci`).
2. Rotacionar segredos/credenciais expostos e confirmar que não restaram acessos indevidos.
3. Atualizar documentos afetados: `mapa_dados_lgpd.md`, Política de Privacidade, Termos,
   `backlog_seguranca.md`, `IDEIAS_seguranca.md` e `HISTORICO.md`, quando aplicável.
4. Registrar as ações de correção na ficha e verificar se o problema não reaparece.

## 7. Encerramento e lições aprendidas

- Encerrar a ficha quando a contenção, a correção e a comunicação (ou decisão fundamentada de não
  comunicar) estiverem concluídas.
- Registrar data de encerramento, causas, impacto final e lições aprendidas para reduzir
  recorrência.
- Guardar a ficha pelo tempo necessário para cumprir obrigações legais e exercício regular de
  direitos, preferencialmente junto ao registro do canal de suporte (até 12 meses após o
  encerramento, salvo dever legal), sem anexar dados pessoais desnecessários.
- Revisar este procedimento se o app ganhar backend, sincronização, pagamentos, IA, logs de
  produção ou outro fornecedor/operador.

## 8. Ficha-modelo de incidente

```text
ID: INC-AAAA-MM-DD-01
Detecção: DD/MM/AAAA HH:MM (origem: titular / terceiro / revisão interna)
Descrição resumida:
Sistemas/canais afetados:
Dados e titulares possivelmente afetados (categorias e quantidade estimada):
Classificação inicial: baixo / médio / alto
Contenção realizada (data/hora e responsável):
Avaliação de risco/dano relevante:
Decisão de comunicação: ANPD (sim/não) · titulares (sim/não) · justificativa:
Comunicações enviadas (data, canal, protocolo):
Correção/remediação:
Encerramento (data) e lições aprendidas:
```

## 9. Referências e histórico de revisões

- Lei nº 13.709/2018 (LGPD), em especial arts. 11, 14 e 48.
- Resolução CD/ANPD nº 15/2024 — Regulamento de Comunicação de Incidente de Segurança (conferir
  regra vigente no Portal da ANPD: <https://www.gov.br/anpd/pt-br>).
- `mapa_dados_lgpd.md` (inventário, retenção e controles), `backlog_seguranca.md` (S-19),
  `IDEIAS_seguranca.md` (seção 2.4 e Fase 5) e `HISTORICO.md` (Etapa 23).
- Canais: `contato.liftrank@gmail.com`; páginas públicas em `docs/`.

| Versão | Data | Alteração | Aprovação |
|---|---|---|---|
| 1.0 | 28/12/2026 | Versão inicial (S-19): identificação, contenção, avaliação, comunicação à ANPD/titulares, correção, encerramento e ficha-modelo. | Mantenedor (uso interno) |
