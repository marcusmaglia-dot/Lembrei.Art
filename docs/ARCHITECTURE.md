# Arquitetura — Lembrei.Art

Este documento descreve a arquitetura lógica da aplicação **Calculadora LembreiArt com Upsell e Instalador**, seus módulos principais, regras de cálculo e integrações.

---

## Visão Geral dos Módulos

```mermaid
flowchart LR
    UI["Componentes React (src/components/)"] --> Calc["Motor de Cálculo & Upsell (src/utils/calculator.ts)"]
    UI --> GASGen["Gerador GAS (src/utils/installerGenerator.ts)"]
    UI --> Supa["Supabase Client (@supabase/supabase-js)"]
    GASGen -->|"Script implantado"| Drive["Google Drive / Sheets (Pedidos & Parâmetros)"]
```

---

## 1. Motor de Cálculo e Upsell (`src/utils/calculator.ts`)

### Parâmetros Configuráveis (`ConfigParametros` / `CONFIG_PADRAO`)

| Categoria | Parâmetro | Valor Padrão | Descrição |
| --- | --- | --- | --- |
| **Preços Fine.Art (30×30)** | `preco_base_fine` | `588` | Preço base do livro Fine.Art |
| | `valor_unitario_pagina_extra_fine` | `5` | Acréscimo por página além do mínimo |
| | `acrescimo_volume_fine` | `90` | Acréscimo por volume adicional |
| **Preços Pocket (21×21)** | `preco_base_pocket` | `380` | Preço base do livro Pocket |
| | `valor_unitario_pagina_extra_pocket` | `3.5` | Acréscimo por página além do mínimo |
| | `acrescimo_volume_pocket` | `50` | Acréscimo por volume adicional |
| **Regras Físicas** | `paginas_minimas_volume_unico` | `32` | Mínimo de páginas por livro |
| | `limite_maximo_paginas_volume` | `72` | Limite antes de dividir em novos volumes |
| | `multiplo_arredondamento` | `4` | Passo de incremento de páginas na UI |
| | `divisor` | `8` | Divisor (MMC) usado no arredondamento por volume |
| | `percentual_artes` | `0.16` | Percentual extra de artes (`totalPaginas * 1.16`) |
| | `paginas_minimas_capitulos` | `50` | Mínimo de páginas/volume para liberar capítulos |
| | `capitulos_quantidade` | `3` | Quantidade de capítulos por volume |
| **Descontos (Páginas Extras)** | `desconto_paginas_extras_24_47` | `0.05` | 5% para 24–47 páginas extras |
| | `desconto_paginas_extras_48_103` | `0.10` | 10% para 48–103 páginas extras |
| | `desconto_paginas_extras_104_151` | `0.15` | 15% para 104–151 páginas extras |
| | `desconto_paginas_extras_152_223` | `0.20` | 20% para 152+ páginas extras |
| **Descontos (Cópias e Combos)** | `desconto_copias_fine_2_3` | `0.10` | 10% para 2–3 cópias Fine.Art |
| | `desconto_copias_fine_mais_4` | `0.18` | 18% para 4+ cópias Fine.Art |
| | `desconto_copias_pocket_2_3` | `0.10` | 10% para 2–3 cópias Pocket |
| | `desconto_copias_pocket_mais_4` | `0.18` | 18% para 4+ cópias Pocket |
| | `desconto_dois_tamanhos_incide_pocket` | `0.15` | 15% no Pocket quando há Fine.Art + Pocket do mesmo livro |
| | `desconto_livros_extras` | `0.08` | 8% para livros extras no carrinho |
| **Curadoria** | `valor_curadoria_por_livro` | `150` | Valor unitário da primeira curadoria |
| | `desconto_progressivo_curadoria` | `10` | Desconto (%) aplicado às curadorias adicionais |

### Funções Principais

1. `calcularDistribuicaoVolumes(totalBruto, config)`: calcula `numVolumes`, `pagesPerVol` (arredondado para múltiplo de `divisor`) e `totalCalculado`.
2. `calcularFatorDesconto(paginasExtras, qtdCopias, tipo, config, mesmoLivroAmbosTamanhos)`: soma os descontos aplicáveis e limita o total a `0.8` (80%).
3. `calcularLivroCompleto(paginasBrutas, copiasFine, copiasPocket, config)`: retorna `CalculoLivro` com preços unitários brutos/finais, subtotais, número de artes, capítulos e textos descritivos.
4. `gerarOportunidadesUpsell(livros, config, onAtualizarLivro, onAdicionarNovoLivro)`: analisa cada `LivroItem` e gera `UpsellNudge[]` acionáveis diretamente pela interface.

---

## 2. Backend Opcional via Google Apps Script (`src/utils/installerGenerator.ts`)

A função `gerarCodigoInstaladorGoogleAppsScript(options)` gera um script autônomo para o Google Apps Script com as seguintes responsabilidades:

- `instalarSistemaNoGoogleDrive()`: cria a pasta configurada no Google Drive e a planilha `CalculadoraSimplificadalembreiArtDB` com as abas `Pedidos` (21 colunas) e `calculadora_parametros`, salvando o ID em `PropertiesService.getScriptProperties()`.
- `doGet(e)`: serve uma página HTML de status e teste de comunicação.
- `carregarParametros()` / `salvarParametros(novosParametros)`: sincroniza os parâmetros dinâmicos da planilha com a tela administrativa (`ParametersModal`).

---

## 3. Perfis de Acesso (`UserRole` em `src/types.ts`)

Os componentes administrativos utilizam quatro níveis de papel:
- `SUPER USER`
- `ADMIN`
- `USER` (modo somente leitura em telas como `CouponsPage` e `SettingsPage`)
- `CLIENTE` (usuário final da calculadora e checkout)

---

## 4. Fluxo de Componentes (`src/components/`)

| Componente | Responsabilidade |
| --- | --- |
| `Navbar` | Navegação principal, indicador de subdomínio, alternância de abas admin e acesso rápido ao carrinho/parâmetros/instalador. |
| `BookCard` | Edição de páginas, cópias Fine.Art e Pocket de um livro, exibição de resumo de volumes/artes e nudges do livro. |
| `UpsellBanner` | Renderiza os `UpsellNudge[]` globais/do carrinho com botão de aplicação direta. |
| `CuradoriaModal` | Seleção de livros para curadoria com cálculo do desconto progressivo (`desconto_progressivo_curadoria`). |
| `CheckoutModal` | Coleta dados do cliente (nome, e-mail, endereço), aplica cupom e gera `PedidoConfirmado`. |
| `DashboardKanban` | Gestão visual de pedidos por etapas (`KanbanStage`). |
| `CouponsPage` | Criação e remoção de cupons (`Coupon`). |
| `DynamicDiscountModal` | Cadastro e ativação/desativação de mensagens promocionais (`DynamicDiscountMessage`). |
| `NotificationConfigPage` | Matriz de notificações (`EvolutionNotificationRule`) por etapa do Kanban e perfil. |
| `ParametersModal` | Formulário para edição de `ConfigParametros` com suporte a `google.script.run`. |
| `InstallerModal` | Assistente para configurar subdomínio/pasta e copiar o código Google Apps Script gerado. |
| `LoginModal` | Modal de login Google OAuth (Supabase Auth PKCE). |
| `SettingsPage` | Gestão de e-mails de notificação, contas autorizadas do tenant e integração Google Agenda. |

---

## 5. Autenticação Google OAuth & Infraestrutura (Vercel + Supabase Free)

A aplicação é servida na **Vercel** (`https://app.lembrei.art`, `https://www.lembrei.art` e previews `*.vercel.app`) e utiliza o **Supabase Auth (plano Free)** no fluxo PKCE de 2 saltos:

```mermaid
sequenceDiagram
    participant U as Usuário (Navegador na Vercel)
    participant V as Frontend Vercel (src/contexts/AuthContext.tsx)
    participant G as Google OAuth 2.0
    participant S as Supabase Auth (sxdlxjdgfbeiboujddty.supabase.co)

    U->>V: Clica em "Entrar com Google" / "Autorizar Google Agenda"
    V->>V: resolveOAuthRedirectUrl() -> https://app.lembrei.art
    V->>S: signInWithOAuth({ redirectTo }) (salva code_verifier PKCE)
    S->>G: Redireciona para consentimento Google
    G->>S: Salto 1: GET /auth/v1/callback?code=... (troca segura com Client Secret)
    S->>S: Provisiona person -> user_profiles -> tenants + gera JWT
    S->>U: Salto 2: Redireciona para redirectTo (allowlist URL Configuration na Vercel)
    U->>V: Processa ?code=... (PKCE) e carrega sessão + RLS
```

### Regras Críticas
1. **Salto 1 (Google → Supabase):** O Google Cloud Console deve ter como *Authorized Redirect URI* o callback do Supabase (`https://sxdlxjdgfbeiboujddty.supabase.co/auth/v1/callback`), pois é o Supabase quem detém o `GOOGLE_OAUTH_CLIENT_SECRET`, dispara `on_auth_user_created` e emite o JWT utilizado pelo RLS.
2. **Salto 2 (Supabase → Vercel):** A configuração de domínio de retorno fica em **Supabase Dashboard → Authentication → URL Configuration** (`Site URL` e `Redirect URLs`), recurso **100% gratuito no plano Free** (não confundir com *Custom Domains*, que é pago e desnecessário).
3. **Resolução segura no frontend (`src/lib/oauthRedirect.ts`):** `resolveOAuthRedirectUrl` valida a origem atual (preservando a origem exata exigida pelo PKCE `code_verifier`), aceita apenas `http:`/`https:`, normaliza para `origin` e usa `https://app.lembrei.art` como fallback seguro.

