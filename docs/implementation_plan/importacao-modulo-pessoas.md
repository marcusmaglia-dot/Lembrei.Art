# Implementation Plan — Importação do Módulo de Gestão de Pessoas

**Origem:** `/home/marcus/Dev/app-psicologas/ModuloFinanceiro_app/`  
**Destino:** `src/modules/pessoas/` (Lembrei.Art)

## 1. Escopo e Regras de Domínio
- **Leads** permanecem separados de **Clientes** (tabela/domínio próprio).
- **Gestão de Pessoas** unifica três perfis sob `pessoas`:
  1. **Equipe** (colaboradores / operadores internos).
  2. **Clientes** (apenas quem já efetuou alguma compra / `Pedido confirmado$$`).
  3. **Fornecedores** (parceiros e prestadores).

## 2. Fatias Verticais de Execução

### Fatia 1 — Banco de Dados & Migrations (Supabase)
- Mapear schema e migrations de `ModuloFinanceiro_app/supabase/` referentes a pessoas.
- Criar migration idempotente em `supabase/migrations/` para `public.pessoas` (com `tenant_id`, `tipo`, dados cadastrais, timestamps) e RLS multi-tenant.
- Manter `leads` isolado de `pessoas`.

### Fatia 2 — Domínio & Serviços (`src/modules/pessoas/`)
- Importar e adaptar entidades, tipos TypeScript e serviços de `ModuloFinanceiro_app/src/` para `src/modules/pessoas/domain/` e `src/modules/pessoas/services/`.
- Criar regra de promoção automática: quando um pedido atingir `Pedido confirmado$$`, vincular/upsert o comprador em `pessoas` como `CLIENTE`.

### Fatia 3 — Interface & Navegação
- Importar e adaptar os componentes de listagem, filtro por tipo (`Equipe`, `Clientes`, `Fornecedores`) e formulário de cadastro/edição seguindo o design system (`slate` / `indigo`).
- Adicionar item **Pessoas** na `DesktopSidebar.tsx` e rota correspondente no `App.tsx`.

## 3. Critérios de Aceite
- `npx tsc --noEmit` sem erros.
- CRUD completo funcionando para Equipe, Clientes e Fornecedores com persistência no Supabase e isolamento por `tenant_id`.
- Leads permanecem separados e não aparecem na lista de Clientes até efetivarem compra.

