# PRD — Lembrei.Art: Plataforma de Orçamentos, Gestão Kanban e Multi-Tenancy

## 1. Visão Geral do Produto
A **Lembrei.Art** é uma plataforma web SaaS para gestão de produção e vendas de livros personalizados e produtos editoriais. Ela combina:
1. **Calculadora Pública de Orçamentos:** Permite que clientes (`CLIENTE` / `anon`) configurem livros, quantidades, acabamentos, apliquem cupons, visualizem ofertas de upsell e enviem pedidos.
2. **Painel Administrativo Multi-Tenant:** Permite que administradores (`SUPER USER`, `ADMIN`) e colaboradores (`USER`) gerenciem pedidos em um **Dashboard Kanban**, configurem parâmetros de precificação, cupons, notificações e autorizações de usuários.
3. **Integrações:** Autenticação Google OAuth (PKCE via Supabase Auth), sincronização com Google Calendar e geração de instalador/scripts.

---

## 2. Personas e Perfis de Acesso (RBAC)

| Perfil | Nível | Escopo de Acesso |
| :--- | :--- | :--- |
| `SUPER USER` | Global / Multi-tenant | Acesso irrestrito a todos os tenants, configurações globais, usuários e integrações. |
| `ADMIN` | Tenant | Gestão completa do próprio tenant: Kanban, parâmetros, cupons, autorização de usuários e Google Calendar. |
| `USER` | Tenant (Restrito) | Leitura operacional conforme permissões; sem acesso a alterações administrativas ou dados de outros tenants. |
| `CLIENTE` / `anon` | Público | Uso da calculadora pública, upsell, cupons, checkout, `/policy` e `/terms`; sem acesso a tabelas internas protegidas por RLS. |

---

## 3. Requisitos Funcionais (RF)

- **RF-01 — Calculadora de Orçamentos:** Cálculo dinâmico de custos de produção, margem de lucro, impostos, descontos progressivos e cupons promocionais.
- **RF-02 — Upsell Inteligente:** Exibição de banner de upsell com base no valor/quantidade do carrinho.
- **RF-03 — Checkout e Sessão de Visitante:** Identificação anônima persistente via `client_guest_sessions` (UUID v4) e conversão em pedido no Kanban (`kanban_orders`).
- **RF-04 — Dashboard Kanban:** Visualização e movimentação de pedidos entre colunas de status, com isolamento por `tenant_id`.
- **RF-05 — Autenticação Google OAuth (PKCE):** Login seguro com resolução dinâmica de `redirectTo` (suportando produção Vercel, previews e `localhost` em dev, bloqueando open redirects).
- **RF-06 — Gestão de Usuários do Tenant:** Autorização de novos usuários por e-mail e papel (`ADMIN`, `USER`) via `tenant_user_authorizations`.
- **RF-07 — Integração Google Calendar:** Conexão OAuth por usuário (`user_integrations`) para agendamento de entregas/reuniões.
- **RF-08 — Páginas Legais Públicas:** Rotas `/policy` e `/terms` acessíveis sem autenticação.

---

## 4. Requisitos Não-Funcionais (RNF)

- **RNF-01 — Segurança & RLS:** Todas as tabelas sensíveis protegidas por Row Level Security (RLS) no Supabase PostgreSQL; nenhum segredo (`GOOGLE_OAUTH_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`) pode vazar para o bundle `dist/`.
- **RNF-02 — Modularidade:** Componentes React desacoplados, hooks customizados para estado e roteamento, serviços tipados em `src/services/`.
- **RNF-03 — Responsividade & Acessibilidade:** Interface adaptada para mobile (ergonomia com uma mão), tablet e desktop, com estados claros de loading, erro e retry.
- **RNF-04 — Qualidade & Testes:** Cobertura de testes unitários para regras críticas (`oauthRedirect`, `guestSession`, `accessControl`, `calculator`, `googleCalendarService`) executáveis via `npm test`.
