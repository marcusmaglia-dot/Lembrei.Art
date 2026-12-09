# Arquitetura do Sistema — Lembrei.Art

## 1. Visão Geral
A **Lembrei.Art** é uma aplicação web SaaS multi-tenant construída em **React 19 + TypeScript + Vite**, estilizada com **Tailwind CSS v4** e integrada ao **Supabase** (PostgreSQL com Row Level Security, Supabase Auth com Google OAuth PKCE e RPCs). O deploy é otimizado para **Vercel** (produção e preview deployments).

```mermaid
flowchart TB
    subgraph Client["Cliente (Browser / Mobile / Desktop)"]
        UI["React 19 + Tailwind CSS v4"]
        Hooks["Hooks (useNavigation, AuthContext)"]
        Calc["Motor de Cálculo (calculator.ts)"]
        Services["Services (clientSession, tenantUsers, googleCalendar)"]
    end

    subgraph Security["Camada de Segurança & Identidade"]
        OAuth["oauthRedirect.ts (PKCE Safe Redirect)"]
        RBAC["accessControl.ts (RBAC: SUPER USER, ADMIN, USER, CLIENTE)"]
        Guest["guestSession.ts (UUID v4 Anônimo)"]
    end

    subgraph Supabase["Supabase Cloud"]
        Auth["Supabase Auth (Google OAuth PKCE)"]
        PG["PostgreSQL + RLS (Migrations 01..06)"]
        RPC["RPCs (ensure_client_guest_session, etc.)"]
    end

    subgraph External["Integrações Externas"]
        GCal["Google Calendar API"]
        Vercel["Vercel Hosting / Edge"]
    end

    UI --> Hooks --> Services
    UI --> Calc
    Hooks --> RBAC
    Hooks --> OAuth --> Auth
    Services --> Guest --> RPC
    Services --> PG
    Services --> GCal
    Vercel --> Client
```

---

## 2. Mapa de Módulos (`src/`)

| Camada | Arquivo / Diretório | Responsabilidade |
| :--- | :--- | :--- |
| **Entrada** | `src/main.tsx`, `src/App.tsx` | Bootstrap da aplicação, provedor `AuthProvider` e orquestração de views/modais. |
| **Hooks** | `src/hooks/useNavigation.ts` | Sincronização de rotas (`/policy`, `/terms`, `/dashboard`, etc.) com `window.location.pathname`. |
| **Contexto** | `src/contexts/AuthContext.tsx` | Sessão Supabase, login Google OAuth PKCE, resolução de perfil (`user_profiles` / `person`), papel RBAC e `tenant_id`. |
| **Segurança & Lib** | `src/lib/supabase.ts` | Inicialização resiliente do cliente Supabase (compatível com Vite e Node/SSR). |
| | `src/lib/oauthRedirect.ts` | Validação de `redirectTo` para produção Vercel, previews e `localhost` em dev (bloqueia open redirects). |
| | `src/lib/accessControl.ts` | Normalização de papéis (`SUPER USER`, `ADMIN`, `USER`, `CLIENTE`) e helpers de permissão. |
| | `src/lib/guestSession.ts` | Geração e persistência de token UUID v4 para visitantes anônimos. |
| **Serviços** | `src/services/clientSessionService.ts` | Registro e vínculo de sessões de visitante/cliente no Supabase. |
| | `src/services/tenantUsersService.ts` | Gestão de autorizações de usuários por tenant (`tenant_user_authorizations`). |
| | `src/services/googleCalendarService.ts` | Criação/reuso do calendário `Lembrei.ART` e sincronização de eventos via Google Calendar API. |
| **Domínio** | `src/utils/calculator.ts` | Motor de precificação, margens, descontos progressivos, cupons e upsell. |
| | `src/utils/installerGenerator.ts` | Gerador de script instalador/configuração. |
| **UI** | `src/components/*` | `Navbar`, `BookCard`, `DashboardKanban`, `CheckoutModal`, `SettingsPage`, `CouponsPage`, `NotificationConfigPage`, `LoginModal`, `ParametersModal`, `CuradoriaModal`, `DynamicDiscountModal`, `InstallerModal`, `UpsellBanner`. |

---

## 3. Fluxo de Autenticação Google OAuth (PKCE)
1. O usuário clica em **Entrar com Google** no `LoginModal`.
2. `oauthRedirect.ts` resolve a URL de retorno (`window.location.origin`), garantindo que apenas origens HTTPS válidas (ou `http://localhost` em desenvolvimento) sejam aceitas.
3. O Supabase Auth inicia o fluxo **PKCE** (`flowType: 'pkce'`) e redireciona para o Google.
4. No retorno, `AuthContext` captura a sessão, consulta `user_profiles` / `person` e normaliza o papel via `normalizeUserRole`.
5. Caso o usuário seja novo ou cliente, o papel padrão é `CLIENTE`; usuários autorizados em `tenant_user_authorizations` assumem `ADMIN` ou `USER` no respectivo `tenant_id`.

---

## 4. Segurança e Isolamento Multi-Tenant
- **Zero Segredos no Bundle:** Apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (chave pública `anon`) são expostas ao frontend. Chaves de serviço (`sb_secret_...`) são explicitamente bloqueadas em `src/lib/supabase.ts`.
- **RLS (Row Level Security):** Todas as tabelas de negócio (`tenants`, `person`, `tenant_user_authorizations`, `user_integrations`, `kanban_orders`, `client_guest_sessions`) possuem políticas RLS ativas no PostgreSQL.
