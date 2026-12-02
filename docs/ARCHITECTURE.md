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
| `LoginModal` | Modal de login para acesso administrativo. |
| `SettingsPage` | Gestão de e-mails de notificação e contas de usuários (`UserAccount`). |

