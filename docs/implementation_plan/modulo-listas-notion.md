# Implementation Plan — Módulo `/listas/` (Estilo Notion Databases)

## 1. Conceito & Fonte Única de Verdade
- **Escravo do Banco de Dados:** Assim como o Kanban e o Calendário, o módulo **`/listas/`** lê e grava diretamente nas entidades reais do banco (`kanban_orders`, `clients`, `calendar_events`). Se o status de pagamento mudar no Kanban ou no Financeiro, a Lista e o Calendário refletem automaticamente.
- Enquanto o **Kanban** organiza por **Status**, o módulo **`/listas/`** funciona como uma **Database do Notion** desacoplada:
  - Cada **Lista** aponta para uma entidade-raiz (`cliente`, `pedido`, `lead`, ou `custom`) e permite **relacionar múltiplos eventos de calendário (1:N)** a cada linha.
  - O usuário cria suas próprias **Propriedades (colunas)** (Texto, Número, Data, Select/Tag, Checkbox, Relação com Calendário) e salva **Views customizadas** (Tabela, Lista compacta, Agrupado por Cliente/Status).
- **Mobile vs. Desktop:** Criação/edição de propriedades e views avançadas ficam **apenas no Desktop (`ui-desktop`)**; no Mobile exibe-se apenas leitura/uso simples.

## 2. Arquitetura Desacoplada (`src/modules/listas/`)
- `domain/types.ts`: `ListaDatabase`, `ListaProperty`, `ListaRow`, `ListaCalendarLink` (`entityType`, `entityId`, `calendarEventId`).
- `application/listasService.ts`: CRUD de listas, propriedades customizadas, filtros e vínculo 1:N com eventos do módulo `/calendar/`.
- `components/ListasView.tsx`: UI estilo Notion (tabela com colunas configuráveis, chips de múltiplos eventos do calendário por linha, e painel lateral direito no padrão `ui-desktop` ao abrir uma linha).

## 3. Fatias Verticais
1. **Fatia 1:** Tabelas `custom_lists`, `custom_list_properties`, `custom_list_rows` e `entity_calendar_links` (1:N).
2. **Fatia 2:** `ListasView.tsx` com criação de propriedades customizadas, filtros/agrupamento e abertura de detalhes na lateral direita (`ui-desktop`).
3. **Fatia 3:** Vínculo direto com eventos do Calendário / Google Calendar (ver e criar múltiplos agendamentos direto da linha da lista).

