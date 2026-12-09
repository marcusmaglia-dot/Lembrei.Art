---
name: quality-engineering
description: Governa testes automatizados, TDD, isolamento multi-tenant, validação de migrations, regressão e critérios objetivos de aceite.
---

# Quality Engineering (Enxuta)

**Regra Absoluta:** nunca declare que um teste passou sem executá-lo no terminal e observar a saída real.

## 1. Estratégia de Testes
- **Unitários:** regras financeiras, cálculos, formatadores e lógica pura (rápidos e determinísticos; TDD recomendado para cobranças/conciliação).
- **Integração e Contrato:** interação com banco/RPCs, schemas e códigos HTTP consistentes entre backend e frontend.
- **E2E / UI:** jornadas críticas usando seletores acessíveis (`getByRole`, `getByLabelText`, `getByTestId`).

## 2. Segurança, Multi-Tenancy e Migrations
- **Isolamento Multi-Tenant obrigatório:** testar leitura e escrita cruzada (Tenant A tentando acessar/alterar Tenant B → deve falhar com `403`/`404` ou bloqueio RLS).
- **RBAC e Auth:** testar endpoints sem token, token expirado/adulterado e acesso `anon` bloqueado em tabelas protegidas.
- **Migrations e Regressão:** validar execução limpa/idempotente de migrations e rodar toda a suíte de regressão antes de concluir.

## 3. Critérios de Aceite
- Evidência real (logs/contagem de testes após a última edição).
- Cobertura explícita de cenários negativos (dados inválidos, duplicidade, erro de rede).
- Fixtures restritas a `tests/` — nunca importadas no bundle de produção.
