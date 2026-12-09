# Lembrei.Art — Calculadora de Livros com Upsell e Instalador

Aplicação web em React + TypeScript para orçamento dinâmico de livros **Fine.Art (30×30)** e **Pocket (21×21)**, com motor de recomendações de **upsell por faixas de desconto**, contratação de **curadoria** no checkout, painel administrativo (Kanban de pedidos, cupons, notificações e parâmetros), autenticação multi-tenant com Google OAuth (Supabase Auth) e gerador de backend **Google Apps Script** para integração com Google Drive e Google Sheets.

> [!NOTE]
> **Hospedagem e Autenticação:** A aplicação é publicada na **Vercel** (`vercel.json`) e utiliza **Supabase Auth (plano gratuito)** com fluxo PKCE (`vercel -> Google -> Supabase /auth/v1/callback -> vercel`). O deploy legado via Firebase Hosting foi descontinuado.

---

## Principais Funcionalidades

- **Calculadora Dinâmica de Livros (`src/utils/calculator.ts`)**:
  - Suporte aos formatos **Fine.Art 30×30** e **Pocket 21×21**.
  - Quebra automática em múltiplos volumes respeitando limite máximo de páginas por volume (`72` por padrão) e arredondamento por MMC (`8`) / múltiplo (`4`).
  - Cálculo automático de artes extras (`+16%`) e desbloqueio de capítulos a partir de `50` páginas por volume.
  - Descontos cumulativos (limitados a teto de `80%`) por faixa de páginas extras, quantidade de cópias, combo de dois tamanhos (15% no Pocket) e livros extras no carrinho.
- **Motor de Upsell (`gerarOportunidadesUpsell`)**:
  - Sugere ações diretas (ex.: adicionar +1 cópia, incluir versão Pocket/Fine.Art, completar páginas para capítulos) exibindo a economia estimada.
- **Curadoria e Checkout (`CuradoriaModal`, `CheckoutModal`)**:
  - Seleção de curadoria por livro com desconto progressivo para livros adicionais.
  - Aplicação de cupons e envio de pedido.
- **Painel Administrativo**:
  - **Dashboard Kanban (`DashboardKanban`)**: acompanhamento e movimentação de pedidos entre etapas.
  - **Cupons (`CouponsPage`)** e **Mensagens Dinâmicas de Desconto (`DynamicDiscountModal`)**.
  - **Parâmetros (`ParametersModal`)**: ajuste em tempo real de preços base, faixas de desconto e regras físicas.
  - **Notificações (`NotificationConfigPage`)** e **Configurações (`SettingsPage`)**: regras por perfil (`ADMIN`, `USER`, `CLIENTE`) e gestão de usuários.
- **Instalador Google Apps Script (`InstallerModal`, `installerGenerator.ts`)**:
  - Gera um script pronto para implantar como Web App no Google Apps Script, criando automaticamente a pasta no Google Drive e a planilha `CalculadoraSimplificadalembreiArtDB` com as abas `Pedidos` e `calculadora_parametros`.

---

## Stack Tecnológica

- **Frontend**: React 19, TypeScript 5.8, Vite 6.2, Tailwind CSS 4 (`@tailwindcss/vite`)
- **Ícones e Animações**: `lucide-react`, `motion`
- **Integrações / Backend**:
  - `@supabase/supabase-js` (schema em `supabase/migrations/01_schema.sql`)
  - `@google/genai`
  - `express` (listado nas dependências)
  - Google Apps Script (gerado dinamicamente pelo cliente)
- **Deploy**: Vercel (`vercel.json`) + Supabase Auth (plano gratuito)

---

## Estrutura do Projeto (Aplicação Principal)

```text
.
├── public/
│   ├── policy.html                    # Política de Privacidade pública
│   └── terms.html                     # Termos de Serviço públicos
├── supabase/migrations/
│   ├── 01_schema.sql                  # Schema inicial PostgreSQL/Supabase com RLS
│   ├── 02_rls_policies.sql            # Políticas de segurança multi-perfil
│   ├── 03_tenants_person_auth.sql     # Cadeia person -> user_profiles -> tenants
│   └── 04_user_integrations_google_calendar.sql # Integração Google Agenda
├── src/
│   ├── components/
│   │   ├── BookCard.tsx               # Card de configuração por livro
│   │   ├── CheckoutModal.tsx          # Modal de finalização de pedido
│   │   ├── CouponsPage.tsx            # Gestão de cupons
│   │   ├── CuradoriaModal.tsx         # Seleção de curadoria progressiva
│   │   ├── DashboardKanban.tsx        # Painel Kanban de pedidos
│   │   ├── DynamicDiscountModal.tsx   # Mensagens dinâmicas de desconto
│   │   ├── InstallerModal.tsx         # Assistente de instalação Google Drive/GAS
│   │   ├── LoginModal.tsx             # Autenticação Google OAuth
│   │   ├── Navbar.tsx                 # Barra de navegação e menus admin
│   │   ├── NotificationConfigPage.tsx # Regras de notificação por etapa
│   │   ├── ParametersModal.tsx        # Editor de parâmetros de cálculo
│   │   ├── SettingsPage.tsx           # E-mails, equipe e Google Agenda
│   │   └── UpsellBanner.tsx           # Banner de oportunidades de upsell
│   ├── contexts/
│   │   └── AuthContext.tsx            # Sessão Google OAuth (PKCE) e identidade
│   ├── lib/
│   │   ├── accessControl.ts           # Helpers de papéis e permissões
│   │   ├── oauthRedirect.ts           # Resolução segura de origem de retorno OAuth
│   │   └── supabase.ts                # Cliente Supabase (PKCE)
│   ├── services/
│   │   ├── googleCalendarService.ts   # Persistência de tokens/status Google Agenda
│   │   └── tenantUsersService.ts      # Gestão de usuários autorizados no tenant
│   ├── utils/
│   │   ├── calculator.ts              # Regras de precificação, volumes e upsell
│   │   └── installerGenerator.ts      # Gerador de código Google Apps Script
│   ├── App.tsx                        # Componente raiz
│   ├── main.tsx                       # Ponto de entrada React
│   ├── types.ts                       # Tipos e interfaces TypeScript
│   └── index.css                      # Estilos globais (Tailwind)
├── docs/
│   ├── ARCHITECTURE.md                # Arquitetura detalhada e fluxo OAuth
│   ├── DATABASE.md                    # Documentação do schema Supabase
│   ├── CODE_INSPECTION_REPORT.md      # Relatório da inspeção de código
│   ├── implementation_plan/           # Planos técnicos (/git360)
│   └── prd/                           # PRDs de funcionalidades (/git360)
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## Configuração e Execução Local

### 1. Instalar dependências

```bash
npm install
```

### 2. Variáveis de ambiente

Copie `.env.example` para `.env` e preencha os valores necessários:

```bash
cp .env.example .env
```

Variáveis previstas em `.env.example`:
- `GEMINI_API_KEY`: chave da API Gemini.
- `APP_URL`: URL pública da aplicação.

Para integração com Supabase (conforme `src/App.tsx` e `supabase/migrations/01_schema.sql`), configure também:
- `SUPABASE_URL` / `VITE_SUPABASE_URL`
- `SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY`

### 3. Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite na porta `3000` (`--host=0.0.0.0`). |
| `npm run build` | Gera o bundle de produção em `dist/`. |
| `npm run preview` | Visualiza localmente o build de produção. |
| `npm run lint` | Executa a checagem de tipos TypeScript (`tsc --noEmit`). |
| `npm run clean` | Remove `dist` e `server.js`. |

---

## Deploy & Configuração OAuth (Vercel + Supabase Free)

O build e a hospedagem de produção ocorrem automaticamente na **Vercel** conforme [vercel.json](vercel.json) (`npm run build` → `dist/`).

### Fluxo Google OAuth em 2 Saltos
1. **Google Cloud Console (Authorized Redirect URI):** mantém exclusivamente o callback do Supabase (`https://<PROJECT_REF>.supabase.co/auth/v1/callback`), pois o Supabase guarda o `GOOGLE_OAUTH_CLIENT_SECRET`, executa `on_auth_user_created` e emite o JWT do RLS.
2. **Supabase Dashboard → Authentication → URL Configuration (100% gratuito no plano Free — não usar Custom Domains):**
   - **Site URL:** `https://app.lembrei.art`
   - **Redirect URLs (allowlist):**
     - `https://app.lembrei.art`
     - `https://app.lembrei.art/**`
     - `https://www.lembrei.art`
     - `https://www.lembrei.art/**`
     - `https://*.vercel.app/**`
     - `http://localhost:3000`
     - `http://localhost:3000/**`

> Sem o domínio da Vercel cadastrado em **Redirect URLs**, o Supabase rejeita o `redirectTo` e cai no fallback `Site URL` (que por padrão de projeto novo aponta para `http://localhost:3000`).

---

## Documentação Adicional

- [Arquitetura e Regras de Negócio](docs/ARCHITECTURE.md)
- [Banco de Dados (Supabase)](docs/DATABASE.md)
- [Relatório de Inspeção de Código](docs/CODE_INSPECTION_REPORT.md)
