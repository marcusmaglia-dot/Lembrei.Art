# Implementation Plan — Fluxo OAuth Vercel + Supabase Free & Remoção de Legado Firebase

## 1. Diagnóstico Técnico do Incidente
- **Sintoma observado:** após concluir a autenticação Google, o navegador era redirecionado para `http://localhost:3000/?code=<UUID>`.
- **Causa raiz comprovada:**
  1. O parâmetro `?code=<UUID>` confirma que o **Salto 1 (Google → Supabase)** funcionou corretamente no endpoint `https://sxdlxjdgfbeiboujddty.supabase.co/auth/v1/callback`.
  2. Ao devolver o usuário no **Salto 2 (Supabase → Aplicação Vercel)**, o Supabase Auth valida o parâmetro `redirectTo` contra a allowlist configurada em **Authentication → URL Configuration → Redirect URLs**.
  3. Quando a origem exata (`https://app.lembrei.art`, `https://www.lembrei.art` ou `https://*.vercel.app`) não está cadastrada em `Redirect URLs`, o Supabase descarta o `redirectTo` enviado pelo frontend e aplica o fallback padrão do campo **Site URL**, que estava configurado como `http://localhost:3000`.
- **Esclarecimento sobre planos do Supabase:**
  - **Authentication → URL Configuration (`Site URL` e `Redirect URLs`) é 100% gratuito no plano Free** — ele apenas autoriza URLs de retorno externas (como os domínios gerenciados pela **Vercel**).
  - *Project Settings → Custom Domains* (que é pago) serve apenas para mascarar o subdomínio `*.supabase.co` da API, e **não é necessário** para usar domínios próprios na Vercel.
- **Por que o callback intermediário do Google DEVE apontar para o Supabase:**
  1. O Supabase Auth executa a troca segura do authorization code no servidor usando o `GOOGLE_OAUTH_CLIENT_SECRET` (que nunca vai ao frontend).
  2. Ao autenticar em `auth.users`, a trigger `on_auth_user_created` (`supabase/migrations/03_tenants_person_auth.sql`) provisiona automaticamente `person -> user_profiles -> tenants` e aplica a pré-autorização de equipe (`SUPER USER`, `ADMIN`, `USER`) ou `CLIENTE`.
  3. O Supabase emite o JWT assinado consumido pelas políticas **RLS** do banco.
- **Auditoria de Firebase:**
  - Nenhuma dependência ou chamada em `src/` referencia Firebase.
  - Havia apenas resquícios de deploy legado em `.github/workflows/firebase-hosting-merge.yml` e `.firebase/hosting.ZGlzdA.cache`.

---

## 2. Microtarefas (ordenadas por dependência)

1. **Skills & Orquestração (`/git360`)**
   - Instalar `.agents/skills/git360` e as 5 skills de engenharia (`architecture-engineering`, `backend-engineering`, `frontend-engineering`, `ux-engineering`, `quality-engineering`).
   - Adaptar as 5 Personas Testadoras do `/git360` para o domínio Lembrei.Art.
2. **Documentação (PRD, Plano, Arquitetura, README)**
   - Criar `docs/prd/oauth-vercel-redirect.md`.
   - Atualizar `docs/ARCHITECTURE.md` com o diagrama de 2 saltos (`Vercel -> Google -> Supabase -> Vercel`).
   - Atualizar `README.md` removendo menções a deploy no Firebase Hosting e documentando deploy na Vercel + configuração gratuita no Supabase Auth.
3. **Hardening do Frontend (`oauthRedirect` + `AuthContext`)**
   - Criar `src/lib/oauthRedirect.ts` (`isLocalHostname`, `resolveOAuthRedirectUrl`, `formatOAuthConfigHint`).
   - Atualizar `src/contexts/AuthContext.tsx` em `signInWithGoogle` e `connectGoogleCalendar` para usar `resolveOAuthRedirectUrl`, mantendo a preservação da origem exata exigida pelo PKCE (`code_verifier` em `localStorage`) e traduzindo erros PKCE/callback.
   - Atualizar `.env.example` documentando `APP_URL="https://app.lembrei.art"` e `VITE_APP_URL` opcional.
4. **Remoção de Resquícios Firebase**
   - Remover `.github/workflows/firebase-hosting-merge.yml` e `.firebase/hosting.ZGlzdA.cache` via `git rm`.
   - Adicionar `.firebase/` ao `.gitignore`.
5. **Testes & Verificação**
   - Criar `src/lib/oauthRedirect.test.ts` (`node:test`) cobrindo origens Vercel, dev local, normalização de paths/query, rejeição de protocolos inseguros, fallback e auditoria estática contra Firebase/localhost hardcoded.
   - Executar `npx tsx --test src/lib/oauthRedirect.test.ts`, `npm run lint` e `npm run build`.
   - Inspecionar `dist/assets/*.js` garantindo ausência de segredos e URLs hardcoded indevidas.
   - Executar validação das 5 Personas Testadoras.

---

## 3. Arquivos Afetados e Contratos

- `src/lib/oauthRedirect.ts` — módulo puro de resolução e validação de origem OAuth:
  - `isLocalHostname(hostname: string): boolean`
  - `resolveOAuthRedirectUrl(options?: { currentOrigin?: string; configuredAppUrl?: string }): string`
  - `formatOAuthConfigHint(): string`
- `src/contexts/AuthContext.tsx` — consome `resolveOAuthRedirectUrl` nos métodos `signInWithGoogle` e `connectGoogleCalendar` e melhora `translateAuthError` para falhas de PKCE (`code verifier`, `flow_state`, `bad_oauth_state`).
- `src/lib/oauthRedirect.test.ts` — suíte automatizada unitária e de auditoria estática.
- `.env.example`, `.gitignore`, `README.md`, `docs/ARCHITECTURE.md`, `docs/prd/oauth-vercel-redirect.md`, `docs/implementation_plan/oauth-redirect-vercel-supabase.md`.
- Remoção: `.github/workflows/firebase-hosting-merge.yml`, `.firebase/hosting.ZGlzdA.cache`.

---

## 4. Critérios Objetivos de Aceite
- [x] Fluxo PKCE preserva a origem da Vercel em produção (`https://app.lembrei.art`, `https://www.lembrei.art`, `https://*.vercel.app`) sem jamais usar Firebase ou `localhost` hardcoded.
- [x] `npx tsx --test src/lib/oauthRedirect.test.ts` passa 100%.
- [x] `npm run lint` (`tsc --noEmit`) passa com 0 erros.
- [x] `npm run build` (`vite build`) gera `dist/` sem segredos, sem `firebase` e sem `http://localhost:3000` embutido.
- [x] Resquícios de Firebase Hosting removidos do repositório e `.firebase/` ignorado no `.gitignore`.

