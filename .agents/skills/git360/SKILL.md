---
name: git360
description: Orquestrador completo de entrega a partir de prompts: quebra em microtarefas, cria GitHub Issues, atualiza Implementation Plan, PRD e docs no repositório, implementa issue a issue, executa testes + 5 personas testadoras e faz commit e push para main.
---

# Git360 — Entrega GitHub, PRD & QA (Orquestrador Ponta a Ponta)

> **Gatilho padrão:** `/git360` (ou `git360`) no início de qualquer prompt de desenvolvimento.

Use esta skill sempre que o usuário acionar `/git360` (ou pedir para transformar um prompt de desenvolvimento em entrega completa no GitHub: Issues → Plan/PRD/Docs → Implementação → Testes + 5 Personas → Commit & Push `main`).

## 0. Pré-requisitos e Skills Acionadas
- Verifique `gh auth status` e `git status` antes de iniciar. Se o `gh` não estiver autenticado, reporte o bloqueio ao usuário.
- **Skills internas obrigatórias durante a execução:** `architecture-engineering`, `backend-engineering`, `frontend-engineering`, `ux-engineering`, `quality-engineering`.
- **Skills nativas do Antigravity acionadas por este orquestrador:**
  - `accidental-data-loss-prevention`: **obrigatório** antes de qualquer SQL/migration destrutiva ou alteração irreversível.
  - `run-workflow` ou `invoke_subagent`: para rodar a validação das **5 personas testadoras** em paralelo sem poluir o contexto principal.
  - `find-skills` / `reverse-engineer-anything` / skills GCP-Python (`ml-best-practices`, `building-data-apps`, `discovering-gcp-data-assets`, `schema-mapping`, `managing-python-dependencies`): acionar sob demanda se a feature exigir.

---

## Fase 1 — Microtarefas, Implementation Plan, PRD e Documentação
1. **Decomposição em Microtarefas:** quebre o prompt em microtarefas atômicas, ordenadas por dependência técnica (Banco/RLS → Backend/RPC → Frontend/UX → Testes).
2. **Implementation Plan:** crie ou atualize o plano detalhado em `docs/implementation_plan/` com fases, arquivos afetados, contratos e critérios de aceite.
3. **PRD:** atualize o PRD correspondente em `docs/prd/` — **adicionando** novos requisitos/regras de negócio e **removendo/marcando como obsoleto** o que foi substituído.
4. **Documentação do Sistema:** atualize documentos arquiteturais, manuais ou `README` em `docs/` impactados pela mudança.

## Fase 2 — Organização e Postagem de Issues no GitHub
1. Crie cada entrega/bloco lógico como uma **GitHub Issue** via `gh issue create`, contendo:
   - Contexto e objetivo;
   - Checklist das microtarefas (`- [ ] ...`);
   - Critérios objetivos de aceite e referência ao Implementation Plan/PRD.
2. Evite duplicar issues já abertas (`gh issue list`).

## Fase 3 — Implementação Detalhada (Issue por Issue)
Para **cada Issue**, uma de cada vez:
1. Leia a Issue e inspecione os arquivos impactados.
2. Implemente com rigor técnico seguindo `architecture-engineering`, `backend-engineering`, `frontend-engineering` e `ux-engineering` (sem mocks falsos, sem controles decorativos, mantendo isolamento multi-tenant/RLS).
3. Execute os testes unitários/integração pertinentes à Issue (`quality-engineering`).
4. Registre o progresso na Issue (`gh issue comment <num> --body "..."`) e marque o checklist.

## Fase 4 — Suítes de Testes + Simulação das 5 Personas Testadoras
Após implementar todas as Issues:
1. **Suíte Automatizada Completa:** execute todos os testes, typecheck, lint e build do projeto.
2. **Simulação das 5 Personas Testadoras** (use `run-workflow` ou subagentes paralelos quando possível, validando fluxos reais e cenários negativos):
   - **Persona 1 — Administrador do Tenant (`SUPER USER` / `ADMIN`):** fluxo principal completo de ponta a ponta (login Google na Vercel, Dashboard Kanban, Configurações, autorização de usuários e integração Google Agenda).
   - **Persona 2 — Colaborador / Outro Tenant (`USER` / `ADMIN` cross-tenant):** valida restrições de leitura para `USER` e isolamento multi-tenant por RLS (`user_profiles`, `person`, `tenant_user_authorizations`, `user_integrations`).
   - **Persona 3 — Cliente Público (`CLIENTE` / `anon`):** usa a calculadora de livros, upsell, cupons, checkout, páginas públicas `/policy` e `/terms`, sem acesso a recursos internos ou tabelas protegidas por RLS.
   - **Persona 4 — Usuário Mobile / Canhoto / Rede Instável:** verifica ergonomia com uma mão, estados de loading/erro/retry no login OAuth e fluxo de orçamento sem perda de formulário.
   - **Persona 5 — Auditor de Segurança & Integridade:** valida resolução segura de `redirectTo` (sem open redirect ou `localhost` em produção), ausência de segredos (`GOOGLE_OAUTH_CLIENT_SECRET`, chaves de serviço) no bundle `dist/`, e integridade PKCE/RLS.
3. Se qualquer teste ou persona encontrar falha, **corrija antes de avançar** e reexecute as verificações afetadas.

## Fase 5 — Fechamento, Git Commit e Push para `main`
1. Feche as Issues concluídas (`gh issue close <num> --comment "Concluído e validado com testes + 5 personas"`).
2. Verifique `git status` e `git diff` (garantindo que não há segredos, `.env` ou arquivos temporários).
3. Faça `git add` seletivo, `git commit` seguindo Conventional Commits referenciando as issues (ex.: `feat(finance): ... (closes #12, #13)`) e execute `git push origin main`.
4. **Trava de Segurança:** se a suíte de testes falhar, o push for rejeitado, ou houver ação destrutiva pendente, **pare e reporte** em vez de forçar push (`--force` é proibido).

