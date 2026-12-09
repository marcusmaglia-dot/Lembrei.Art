---
name: backend-engineering
description: Governa modelagem de domínio, APIs REST/RPC, PostgreSQL/Supabase, migrations, isolamento multi-tenant, RLS, segurança e observabilidade.
---

# Backend Engineering (Enxuta)

**Regra de Ouro:** nunca confie no frontend. Validação, autorização, integridade e regras de negócio devem ser garantidas no backend e no banco.

> **Segurança Destrutiva:** antes de qualquer migration destrutiva (`DROP`, `TRUNCATE`, `DELETE` sem `WHERE`), acione a skill nativa `accidental-data-loss-prevention`.

## 1. Banco de Dados e Migrations (PostgreSQL / Supabase)
- Use `UUID`, `TIMESTAMPTZ` e `NUMERIC`/`DECIMAL` para valores monetários (**nunca** float para dinheiro).
- Aplique constraints explícitas (`PRIMARY KEY`, `FOREIGN KEY` com `ON DELETE`, `UNIQUE`, `CHECK`) e transações atômicas (ACID) em mutações multi-tabela.
- Migrations devem ser versionadas, determinísticas, idempotentes, compatíveis com Zero-Downtime e com estratégia de rollback.

## 2. Multi-Tenancy e RLS
- Toda tabela de domínio deve possuir `tenant_id` / `clinic_id`.
- Habilite RLS (`ENABLE ROW LEVEL SECURITY`) com políticas completas (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) vinculadas a claims seguras (`auth.jwt()`).
- Nunca aceite `tenant_id` livre do corpo da requisição sem validação via token/sessão.
- Em RPCs `SECURITY DEFINER`, valide explicitamente permissão, estado e locks (`FOR UPDATE`) para evitar race conditions e abuso por `anon`.

## 3. APIs, Validação e Segurança
- Valide 100% das entradas com schemas estritos (ex.: Zod), rejeitando campos desconhecidos e usando queries parametrizadas.
- Retorne códigos HTTP semânticos e erro estruturado (`code`, `message`, `details`) sem expor stack traces ou dados internos.
- Use `Idempotency-Key` e bloqueio otimista/pessimista em operações financeiras críticas.
- Logs estruturados (JSON) com `trace_id`, `tenant_id`, `user_id`, sem PII ou segredos.

## 4. Checklist Rápido
- [ ] Migrations idempotentes e revisadas contra perda de dados?
- [ ] RLS ativa e validada contra vazamento cross-tenant?
- [ ] Entradas validadas por schema estrito e queries parametrizadas?
- [ ] Operações financeiras protegidas por transação atômica e idempotência?
