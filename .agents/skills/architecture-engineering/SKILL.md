---
name: architecture-engineering
description: Governa decisões técnicas estruturais, Clean Architecture, modularidade, separação de responsabilidades, multi-tenancy, RBAC/ABAC e ADRs.
---

# Architecture Engineering (Enxuta)

## 1. Princípios e Camadas
- **SOLID, KISS, YAGNI, DRY:** evite abstrações especulativas e duplicação de regras de negócio.
- **Clean Architecture / Hexagonal:** dependências apontam para o domínio (`Domain` → `Application/Use Cases` → `Interface Adapters` → `Frameworks/Infra`).
- **Modularidade:** organize por Bounded Contexts (capacidades de negócio) com contratos públicos explícitos. Use eventos apenas quando consistência eventual trouxer ganho real.

## 2. Governança de Acesso e Multi-Tenancy
- **Multi-Tenancy:** isolamento por `tenant_id` / `clinic_id` é requisito de primeira classe em dados, queries, caches e RLS — nunca confie apenas na camada de aplicação.
- **RBAC / ABAC:** permissões avaliadas no backend/banco, nunca delegadas exclusivamente ao frontend.
- **Feature Flags & Config:** externalize parâmetros operacionais para desacoplar deploy de release.

## 3. ADRs e Regras Transversais
- Documente decisões que alterem limites de módulos, banco ou segurança (**Contexto → Alternativas → Decisão → Consequências**).
- Proibido dados fictícios hardcoded ou mocks decorativos; DEMO usa persistência real isolada.

## 4. Checklist Rápido
- [ ] Arquitetura existente inspecionada antes de alterar?
- [ ] Separação domínio vs. infraestrutura preservada?
- [ ] Isolamento multi-tenant e RBAC garantidos no backend/banco?
- [ ] Decisões estruturais relevantes documentadas?
