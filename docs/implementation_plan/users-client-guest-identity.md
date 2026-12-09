# Implementation Plan — Users Client, Guest Sessions & Identity Stitching

## Objetivo
Permitir que visitantes naveguem, personalizem livros, salvem preferências entre sessões (via cookie `guest_token`) e finalizem compras mesmo em janela anônima (Guest Checkout), além de suportar unificação automática de identidade (`Identity Stitching`) quando o cliente informa o e-mail no checkout ou faz login via Google OAuth.

---

## Fase 1 — Banco de Dados, RLS e RPCs (`supabase/migrations/06_client_guest_sessions.sql`)
1. **Tabela `public.client_sessions`:**
   - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
   - `tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE`
   - `guest_token UUID NOT NULL UNIQUE`
   - `person_id UUID REFERENCES public.person(id) ON DELETE SET NULL`
   - `user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL`
   - `preferences JSONB NOT NULL DEFAULT '{}'::jsonb` (idioma, tema, rascunho/configuração de livro, últimos itens vistos)
   - `cart_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb`
   - `last_seen_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())`
   - `expires_at TIMESTAMPTZ NOT NULL DEFAULT (timezone('utc'::text, now()) + interval '30 days')`
   - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`
2. **Constraint / Índice em `public.person`:**
   - Índice único parcial `idx_person_tenant_email_unique` em `(tenant_id, lower(email))` onde `email IS NOT NULL` para evitar duplicidade de clientes por e-mail no mesmo tenant.
3. **RLS (Row Level Security):**
   - `client_sessions` com RLS habilitado. Acesso direto restrito a `ADMIN`/`SUPER USER` do tenant ou ao próprio `user_id`; operações de visitante anônimo ocorrem exclusivamente via RPCs `SECURITY DEFINER` validadas por `guest_token`.
4. **RPCs `SECURITY DEFINER`:**
   - `upsert_guest_session(p_guest_token UUID, p_preferences JSONB DEFAULT NULL, p_cart_snapshot JSONB DEFAULT NULL, p_tenant_slug TEXT DEFAULT 'lembrei-art')`: cria ou atualiza a sessão do visitante e retorna `preferences` e `cart_snapshot`.
   - `resolve_guest_checkout_person(p_guest_token UUID, p_email TEXT, p_name TEXT, p_phone TEXT DEFAULT NULL, p_tenant_slug TEXT DEFAULT 'lembrei-art')`: busca ou cria `public.person` pelo `email` (mesmo sem `user_id`), vincula `person_id` à `client_sessions` e retorna `person_id`.
   - `merge_guest_session_to_auth(p_guest_token UUID)`: chamada após login Google OAuth; vincula `person` existente com mesmo `email` (`user_id IS NULL`) ao `auth.uid()`, transfere `preferences`/`cart_snapshot` da `client_sessions` e retorna os dados mesclados.

---

## Fase 2 — Frontend: Cookie/Storage & Serviço de Sessão (`src/lib/guestSession.ts` e `src/services/clientSessionService.ts`)
1. **`src/lib/guestSession.ts`:**
   - Gera e persiste `lembrei_guest_token` (UUID v4) em cookie (`SameSite=Lax; path=/; max-age=2592000` — 30 dias) com fallback em `localStorage` (para ambientes onde cookies possam estar restritos, e funcionando normalmente durante a vida da janela anônima).
2. **`src/services/clientSessionService.ts`:**
   - `syncGuestPreferences(preferences, cartSnapshot)` -> chama `upsert_guest_session`.
   - `loadGuestSession()` -> carrega preferências/carrinho salvos.
   - `resolveCheckoutPerson({ email, name, phone })` -> chama `resolve_guest_checkout_person`.
   - `mergeGuestSessionOnLogin()` -> chama `merge_guest_session_to_auth`.

---

## Fase 3 — Integração no `AuthContext` e Fluxo de Checkout (`src/contexts/AuthContext.tsx` e `src/App.tsx`)
1. Ao autenticar via Google OAuth no `AuthContext`, chamar `mergeGuestSessionOnLogin()` automaticamente se houver `guest_token`.
2. Na navegação/configuração de livro em `App.tsx`, persistir preferências (ex.: estilo selecionado, rascunho/itens do carrinho) via `clientSessionService` (com debounce).
3. No checkout, ao submeter o pedido com e-mail, chamar `resolveCheckoutPerson` para garantir que o cliente exista em `public.person` mesmo em janela anônima.

---

## Fase 4 — Testes Automatizados e Validação
- Testes unitários para `guestSession.ts` e `clientSessionService.ts` (usando `node:test` / `tsx --test` como nos testes existentes).
- `npm run lint` (`tsc --noEmit`) e `npm run build` (`vite build`).
- Simulação das 5 personas testadoras conforme `/git360`.
