# Implementation Plan — Refatoração Modular e Documentação Completa (Lembrei.Art)

## 1. Contexto e Objetivo
O repositório `Lembrei.Art` cresceu rapidamente com a adição de multi-tenancy (`tenants`, `person`, `tenant_user_authorizations`), autenticação Google OAuth PKCE via Supabase, integração com Google Calendar, Kanban de pedidos (`kanban_orders`) e sessões de clientes/visitantes (`client_guest_sessions`). Como consequência, `src/App.tsx` atingiu 1.147 linhas concentrando estado de calculadora, roteamento, modais e renderização de páginas legais, e `src/lib/supabase.ts` apresenta fragilidade em ambiente Node/testes (`import.meta.env` indefinido).

Este plano organiza a refatoração modular do código-fonte e a produção de documentação técnica e de produto profundamente detalhada.

---

## 2. Fases e Microtarefas

### Fase 1 — Infraestrutura, Tipos, Libs e Testes Base
- **Arquivos:** `package.json`, `src/lib/supabase.ts`, `src/types.ts`, `src/lib/accessControl.test.ts`, `src/utils/calculator.test.ts`
- **Ações:**
  1. Tornar `src/lib/supabase.ts` resiliente a ambientes sem `import.meta.env` (Node/SSR/`tsx --test`).
  2. Adicionar script `"test": "tsx --test src/**/*.test.ts"` em `package.json`.
  3. Documentar todas as interfaces e tipos em `src/types.ts` com JSDoc.
  4. Criar testes unitários para `accessControl.ts` (matriz RBAC) e `calculator.ts` (cálculo de custos, margens, descontos e upsell).
- **Critério de Aceite:** `npm test`, `npm run lint` e `npm run build` passam 100%.

### Fase 2 — Refatoração Modular do `src/App.tsx`
- **Arquivos:** `src/App.tsx`, `src/hooks/useNavigation.ts`, `src/hooks/useCalculatorState.ts`, `src/components/PublicCalculatorView.tsx`, `src/components/LegalPages.tsx`
- **Ações:**
  1. Extrair gerenciamento de rotas (`/`, `/dashboard`, `/settings`, `/coupons`, `/notifications`, `/policy`, `/terms`) para `src/hooks/useNavigation.ts`.
  2. Extrair estado da calculadora (livros, quantidades, parâmetros, cupons, upsell) para `src/hooks/useCalculatorState.ts`.
  3. Extrair a visualização principal da calculadora para `src/components/PublicCalculatorView.tsx`.
  4. Extrair as páginas públicas de Política de Privacidade e Termos de Uso para `src/components/LegalPages.tsx`.
  5. Reduzir `src/App.tsx` a um orquestrador enxuto.
- **Critério de Aceite:** Zero regressão funcional ou visual; `src/App.tsx` com menos de 300 linhas.

### Fase 3 — Serviços, Contexto de Autenticação e Qualidade
- **Arquivos:** `src/contexts/AuthContext.tsx`, `src/services/clientSessionService.ts`, `src/services/tenantUsersService.ts`, `src/services/googleCalendarService.ts`
- **Ações:**
  1. Adicionar JSDoc detalhado nos serviços e no `AuthContext`.
  2. Garantir tratamento uniforme de erros e ausência de vazamento de segredos.
- **Critério de Aceite:** `npm test`, `npm run lint` e `npm run build` verdes.

### Fase 4 — Documentação Profundamente Detalhada
- **Arquivos:** `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/prd/lembrei-art-plataforma-completa.md`, `README.md`
- **Ações:**
  1. Atualizar `docs/ARCHITECTURE.md` com diagramas Mermaid, camadas, fluxo OAuth PKCE, fluxo de calculadora/checkout e mapa de módulos.
  2. Atualizar `docs/DATABASE.md` com todas as 6 migrations (`01` a `06`), tabelas, colunas, índices, triggers, RPCs e políticas RLS.
  3. Consolidar `docs/prd/lembrei-art-plataforma-completa.md` com visão do produto, personas, requisitos funcionais/não-funcionais e regras de negócio.
  4. Atualizar `README.md` com guia completo de setup, variáveis de ambiente, scripts, arquitetura e deploy na Vercel.
- **Critério de Aceite:** Documentação consistente com o código real e verificável.
