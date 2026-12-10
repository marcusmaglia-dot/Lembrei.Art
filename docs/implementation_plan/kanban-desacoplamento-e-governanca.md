# Implementation Plan — Desacoplamento Kanban ↔ Agenda e Governança de Colunas

## 1. Princípios Arquiteturais (Desacoplamento & Fonte Única de Verdade)
- **Fonte Única de Verdade (Banco de Dados):** Kanban, Calendário e Listas são **escravos do banco de dados**. Nenhuma view mantém status próprio isolado: ao mover um card no Kanban (ex.: `Pagamento Pendente` → `Pagamento Recebido`), o banco atualiza o status da entidade e o Calendário/Listas refletem automaticamente (e vice-versa).
- **Módulo Kanban (`src/modules/kanban/`)** e **Módulo Agenda/Calendário (`src/modules/calendar/`)** são 100% independentes em código.
- A comunicação entre eles ocorre exclusivamente por **eventos/adaptadores desacoplados** (ex.: `KanbanCalendarBridge`) lendo/gravando na mesma entidade do banco.
- **Mobile vs. Desktop:** No **Mobile**, a UI atual permanece intacta e limpa (sem configurações avançadas). Toda a manutenção pesada (engrenagem de colunas, drag-and-drop de colunas, painel lateral direito) é **exclusiva do Desktop (`ui-desktop`)**.
- **Kanban Central (`isCentral = true`)** vs **Kanbans de Calendário (`calendarId != null`)**:
  - Cada calendário criado na Agenda pode ativar seu próprio Kanban (botão *"Criar Kanban"* nas configurações da agenda), gerando automaticamente a estrutura padrão de 3 colunas editáveis: `TO DO`, `DOING`, `DONE`.

## 2. Regras de Governança de Colunas (Kanban Central)
- **Colunas Fixas do Sistema (`isSystem: true`, `fixedOrder: number`):**
  - Colunas vinculadas ao banco de dados, fluxo de pedidos e fluxo financeiro (ex.: `Carrinho`, `Orçamento`, `Pedido confirmado$$`, etc.).
  - **Proibições:**
    - Não podem ser deletadas (botão de lixeira oculto).
    - Não podem ter sua ordem relativa invertida (ex.: `Orçamento` nunca pode vir depois de `Pedido confirmado$$`).
  - **Exceção permitida:** Colunas criadas pelo usuário (`isSystem: false`) podem ser arrastadas e **intercaladas** entre colunas fixas, desde que a ordem relativa entre as colunas fixas permaneça estritamente crescente.
- **Colunas Customizadas (`isSystem: false`):**
  - Podem ser reordenadas livremente via drag-and-drop.
  - Podem ser deletadas mediante **popup/dialog de confirmação** informando que todos os cards daquela coluna serão movidos para a coluna imediatamente anterior.

## 3. UI Desktop (`ui-desktop`)
- Substituir o botão de lixeira no cabeçalho das colunas por um **ícone de engrenagem (`Settings`)**.
- Ao clicar na engrenagem, abrir as **Configurações da Coluna / Kanban** na **coluna lateral direita** (mesmo slot do Split-View onde os cards são abertos).
- Nas configurações da Agenda, agrupar todas as configurações do Kanban, incluindo um **dropdown listando todas as colunas** daquele Kanban.

## 4. Fatias Verticais de Execução
1. **Fatia 1 (Contratos & Banco):** Migration `kanbans` + `kanban_columns` (`id`, `kanban_id`, `is_system`, `fixed_order`, `position`, `deletable`) + tipos em `src/types.ts`.
2. **Fatia 2 (Desacoplamento Agenda ↔ Kanban):** Botão *"Criar Kanban"* nas configurações da agenda gerando Kanban próprio (`TO DO | DOING | DONE`) e ponte de eventos desacoplada.
3. **Fatia 3 (Governança & Drag-and-Drop de Colunas):** Validador de ordem relativa das colunas fixas, ocultação de lixeira, popup de confirmação de exclusão movendo cards para a coluna anterior.
4. **Fatia 4 (UI Desktop Engrenagem + Painel Lateral):** Trocar lixeira por engrenagem nas colunas, abrindo configurações na coluna lateral direita + dropdown de colunas nas configurações da agenda.

