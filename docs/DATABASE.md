# Banco de Dados (Supabase / PostgreSQL)

O schema inicial do banco de dados está definido em [supabase/migrations/01_schema.sql](../supabase/migrations/01_schema.sql) e requer a extensão `pgcrypto` para geração de UUIDs (`gen_random_uuid()`).

---

## Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    order_stages ||--o{ orders : "stage_id"
    products ||--o{ pricing_rules : "product_id"
    affiliates ||--o{ affiliate_referrals : "affiliate_id"
    orders ||--o{ affiliate_referrals : "order_id"
    orders ||--o{ referral_rewards : "order_id"

    order_stages {
        uuid id PK
        varchar name
        integer position
        timestamptz created_at
    }

    orders {
        uuid id PK
        uuid customer_id FK
        uuid stage_id FK
        decimal total_amount
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }

    products {
        uuid id PK
        varchar name
        text description
        decimal base_price
        boolean is_active
        timestamptz created_at
    }

    pricing_rules {
        uuid id PK
        uuid product_id FK
        varchar rule_name
        decimal discount_percentage
        decimal discount_fixed
        varchar condition_type
        text condition_value
        boolean is_active
        timestamptz created_at
    }

    affiliates {
        uuid id PK
        uuid user_id FK
        varchar referral_code
        decimal commission_rate
        boolean is_active
        timestamptz created_at
    }

    affiliate_referrals {
        uuid id PK
        uuid affiliate_id FK
        uuid order_id FK
        decimal commission_amount
        varchar status
        timestamptz created_at
    }

    coupons {
        uuid id PK
        varchar code
        discount_type discount_type
        decimal discount_value
        timestamptz start_date
        timestamptz end_date
        boolean is_active
        timestamptz created_at
    }

    referral_coupons {
        uuid id PK
        uuid referrer_id FK
        varchar coupon_code
        discount_type discount_type
        decimal discount_value
        boolean is_active
        timestamptz created_at
    }

    referral_rewards {
        uuid id PK
        uuid referrer_id FK
        uuid referred_user_id FK
        uuid order_id FK
        decimal reward_amount
        varchar status
        timestamptz created_at
    }
```

---

## Tipos Customizados

- `discount_type`: `ENUM ('percentage', 'fixed')` — utilizado em `coupons` e `referral_coupons`.

---

## Tabelas

1. **Pedidos e Kanban**
   - `order_stages`: etapas do fluxo de produção (nome e `position`).
   - `orders`: pedidos vinculados a `auth.users(id)` (`customer_id`) e `order_stages(id)` (`stage_id`).
2. **Produtos e Regras de Preço**
   - `products`: catálogo de produtos com `base_price` e flag `is_active`.
   - `pricing_rules`: regras de desconto percentual ou fixo vinculadas a `products(id)`.
3. **Programa de Afiliados**
   - `affiliates`: cadastro único por `user_id` com `referral_code` e `commission_rate`.
   - `affiliate_referrals`: registro de comissões por `order_id`.
4. **Cupons e Indique um Amigo**
   - `coupons`: cupons promocionais com janela `start_date` / `end_date`.
   - `referral_coupons`: cupons gerados por usuários (`referrer_id`).
   - `referral_rewards`: recompensas vinculadas ao indicador, indicado e pedido.

---

## Políticas de Segurança (RLS)

Todas as 9 tabelas possuem `ENABLE ROW LEVEL SECURITY` ativo, porém apenas **3 políticas** estão definidas na migration `01_schema.sql`:

| Tabela | RLS Habilitado | Políticas Definidas |
| --- | --- | --- |
| `orders` | Sim | `SELECT` e `INSERT` onde `auth.uid() = customer_id` |
| `products` | Sim | `SELECT` onde `is_active = true` |
| `order_stages` | Sim | Nenhuma (bloqueado por padrão para `anon`/`authenticated`) |
| `pricing_rules` | Sim | Nenhuma |
| `affiliates` | Sim | Nenhuma |
| `affiliate_referrals` | Sim | Nenhuma |
| `coupons` | Sim | Nenhuma |
| `referral_coupons` | Sim | Nenhuma |
| `referral_rewards` | Sim | Nenhuma |

> [!IMPORTANT]
> Antes de utilizar as tabelas sem políticas via cliente Supabase (`anon` ou `authenticated`), é necessário criar migrations adicionais definindo as policies de leitura/escrita adequadas por perfil (`ADMIN`, afiliado, cliente).

