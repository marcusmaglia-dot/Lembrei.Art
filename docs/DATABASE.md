# Banco de Dados e Migrations — Lembrei.Art (Supabase PostgreSQL)

## 1. Visão Geral
O banco de dados é gerenciado via migrations SQL incrementais em `supabase/migrations/` (`01` a `06`), utilizando **PostgreSQL** com **Row Level Security (RLS)** habilitada em todas as tabelas sensíveis para garantir isolamento multi-tenant.

---

## 2. Mapa de Migrations

| Arquivo | Escopo Principal |
| :--- | :--- |
| `01_schema.sql` | Estrutura inicial: `user_profiles`, configurações, cupons, pedidos e tabelas base. |
| `02_rls_policies.sql` | Políticas de Row Level Security para `user_profiles` e tabelas operacionais iniciais. |
| `03_tenants_person_auth.sql` | Arquitetura Multi-Tenant: `tenants`, `person`, `tenant_user_authorizations` e triggers de vínculo automático no login. |
| `04_user_integrations_google_calendar.sql` | Tabela `user_integrations` para armazenar tokens/metadados de integração com Google Calendar por usuário. |
| `05_kanban_orders.sql` | Tabela `kanban_orders` para persistência de orçamentos e pedidos no Dashboard Kanban com isolamento por `tenant_id`. |
| `06_client_guest_sessions.sql` | Tabela `client_guest_sessions` e RPCs para rastreamento anônimo (UUID v4) de visitantes na calculadora pública. |

---

## 3. Modelo Entidade-Relacionamento (ER)

```mermaid
erDiagram
    tenants ||--o{ tenant_user_authorizations : "possui"
    tenants ||--o{ kanban_orders : "isola"
    person ||--o{ tenant_user_authorizations : "autoriza"
    user_profiles ||--o{ user_integrations : "conecta"
    client_guest_sessions ||--o{ kanban_orders : "origina"

    tenants {
        uuid id PK
        text name
        text slug
        timestamptz created_at
    }

    person {
        uuid id PK
        text email
        text full_name
        text avatar_url
    }

    tenant_user_authorizations {
        uuid id PK
        uuid tenant_id FK
        text email
        text role
        boolean active
    }

    user_integrations {
        uuid id PK
        uuid user_id FK
        text provider
        text calendar_id
        jsonb metadata
    }

    kanban_orders {
        uuid id PK
        uuid tenant_id FK
        text status
        jsonb items
        numeric total_value
        text guest_token
    }

    client_guest_sessions {
        uuid id PK
        text guest_token UK
        uuid user_id
        timestamptz last_seen_at
    }
```

---

## 4. Regras de Isolamento (RLS)
- **`SUPER USER`**: Acesso global de leitura/escrita para auditoria e suporte multi-tenant.
- **`ADMIN`**: Acesso restrito aos registros cujo `tenant_id` corresponde ao seu tenant autorizado.
- **`USER`**: Acesso de leitura operacional dentro do próprio `tenant_id`, sem permissão para alterar configurações críticas ou autorizações.
- **`CLIENTE` / `anon`**: Sem acesso direto a `user_profiles`, `person`, `tenant_user_authorizations` ou `user_integrations`. Interage com `client_guest_sessions` apenas via RPCs controladas e seu próprio `guest_token`.
