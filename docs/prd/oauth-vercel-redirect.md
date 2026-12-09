# PRD — Autenticação Google OAuth (Vercel + Supabase Free)

## 1. Contexto e Problema
A aplicação **Lembrei.Art** é hospedada na **Vercel** (domínios `https://app.lembrei.art`, `https://www.lembrei.art` e previews `https://*.vercel.app`) e utiliza **Supabase Auth (plano gratuito)** para autenticação Google OAuth (PKCE), provisionamento automático de identidade (`auth.users` → `person` → `user_profiles` → `tenants`) e autorização via RLS.

Durante o login, usuários em produção estavam sendo redirecionados para `http://localhost:3000/?code=<UUID>`, e havia resquícios legados do Firebase Hosting no repositório que geravam dúvida sobre qual infraestrutura governava o redirecionamento.

## 2. Requisitos Funcionais
- **RF-01 (Preservação da Origem Vercel):** O fluxo `signInWithGoogle` e `connectGoogleCalendar` deve enviar `redirectTo` apontando para a origem HTTP(S) validada da aplicação na Vercel, garantindo compatibilidade com o `code_verifier` do PKCE.
- **RF-02 (Normalização de URL de Retorno):** Paths, query strings ou hashes eventualmente presentes não devem poluir o `redirectTo` enviado ao Supabase Auth (usar apenas `origin`).
- **RF-03 (Fallback Seguro):** Quando `window.location.origin` estiver indisponível ou inválido, usar `VITE_APP_URL` (se HTTP/HTTPS válido) ou o fallback de produção `https://app.lembrei.art` — nunca `localhost` por padrão.
- **RF-04 (Mensagens de Diagnóstico OAuth/PKCE):** Erros de PKCE/callback (`code verifier`, `flow_state`, `bad_oauth_state`, `redirect_uri_mismatch`) devem exibir mensagem clara em português orientando verificar **Supabase → Authentication → URL Configuration** (gratuito).
- **RF-05 (Infraestrutura Oficial Vercel + Supabase Free):** Remover workflows e cache legados do Firebase Hosting do repositório e documentar a arquitetura oficial de 2 saltos (**Vercel → Google → Supabase `/auth/v1/callback` → Vercel**).

## 3. Requisitos Não Funcionais & Segurança
- **RNF-01 (Prevenção a Open Redirect e Protocolos Inseguros):** Apenas protocolos `http:` e `https:` são aceitos pelo resolvedor; valores `javascript:`, `data:`, `file:` ou strings inválidas são rejeitados em favor do fallback seguro.
- **RNF-02 (Zero Segredos no Frontend):** `GOOGLE_OAUTH_CLIENT_SECRET` e chaves de serviço jamais podem aparecer no bundle Vite (`dist/`).
- **RNF-03 (Compatibilidade com Supabase Free):** Nenhuma funcionalidade pode exigir *Custom Domains* pago do Supabase; toda a configuração de domínio de retorno utiliza **Authentication → URL Configuration** (gratuito).

## 4. Itens Substituídos / Obsoletos
- **Obsoleto:** Deploy automático via Firebase Hosting (`.github/workflows/firebase-hosting-merge.yml` e projeto `lembreiartapp-243a6`).
- **Substituído por:** Deploy oficial na **Vercel** (`vercel.json`) integrado ao **Supabase Auth (Free)**.

