---
name: frontend-engineering
description: Governa arquitetura frontend React/TS modular, gerenciamento de estado, consumo de APIs, resiliência, acessibilidade e integridade da interface.
---

# Frontend Engineering (Enxuta)

## 1. Integridade Obrigatória
- **Zero simulações vazias:** todo botão, filtro, aba, toggle ou formulário deve ter comportamento real ligado à API/persistência.
- **Zero dados hardcoded:** proibido embutir dados falsos para simular telas ou relatórios.
- **Segurança:** validações no frontend são apenas de UX; autorização real fica no backend/RLS.

## 2. Estrutura e Estado
- Organize por features (`src/features/<dominio>/{api,components,hooks,types,utils}`), separando componentes presentacionais (UI) de lógica/estado (custom hooks).
- **Server State:** trate explicitamente os 4 estados (`isLoading`, `data`, `isError`, `isEmpty`) e invalide cache de forma granular após mutações.
- **Formulários:** use schemas declarativos (ex.: Zod) com feedback acessível (`aria-describedby`) e bloqueio de duplo envio durante loading.

## 3. Performance e Acessibilidade (a11y)
- Aplique lazy loading em rotas/módulos pesados e virtualização em listas longas.
- Use Error Boundaries e opção clara de retry em falhas de rede.
- Use HTML semântico (`<button>`, `<dialog>`, `<main>`), navegação por teclado (`Tab`, `Enter`, `Escape`) e `focus-visible`.
- Respeite integralmente `ux-engineering` para layout, mobile e i18n.

## 4. Checklist Rápido
- [ ] Os 4 estados (loading, erro, sucesso, vazio) estão tratados?
- [ ] Todos os controles visuais têm funcionalidade real sem dados hardcoded?
- [ ] Navegação por teclado, semântica e responsividade validadas?
