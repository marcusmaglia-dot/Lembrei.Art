# Lembrei.Art — Calculadora de Livros com Upsell e Instalador

Aplicação web em React + TypeScript para orçamento dinâmico de livros **Fine.Art (30×30)** e **Pocket (21×21)**, com motor de recomendações de **upsell por faixas de desconto**, contratação de **curadoria** no checkout, painel administrativo (Kanban de pedidos, cupons, notificações e parâmetros) e gerador de backend **Google Apps Script** para integração com Google Drive e Google Sheets.

> [!WARNING]
> **Estado atual da branch `main`**: durante a inspeção de código, o build de produção (`npm run build`) e a verificação de tipos (`npm run lint`) falharam devido a alterações incompletas em `src/App.tsx` e falta de importação de tipo em `src/components/LoginModal.tsx`. Veja os detalhes completos em [docs/CODE_INSPECTION_REPORT.md](docs/CODE_INSPECTION_REPORT.md).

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
- **Deploy**: Firebase Hosting via GitHub Actions (`.github/workflows/firebase-hosting-merge.yml`)

---

## Estrutura do Projeto (Aplicação Principal)

```text
.
├── .github/workflows/
│   └── firebase-hosting-merge.yml   # CI/CD para Firebase Hosting (branch main)
├── supabase/migrations/
│   └── 01_schema.sql                # Schema inicial PostgreSQL/Supabase com RLS
├── src/
│   ├── components/
│   │   ├── BookCard.tsx             # Card de configuração por livro
│   │   ├── CheckoutModal.tsx        # Modal de finalização de pedido
│   │   ├── CouponsPage.tsx          # Gestão de cupons
│   │   ├── CuradoriaModal.tsx       # Seleção de curadoria progressiva
│   │   ├── DashboardKanban.tsx      # Painel Kanban de pedidos
│   │   ├── DynamicDiscountModal.tsx # Mensagens dinâmicas de desconto
│   │   ├── InstallerModal.tsx       # Assistente de instalação Google Drive/GAS
│   │   ├── LoginModal.tsx           # Autenticação por perfil
│   │   ├── Navbar.tsx               # Barra de navegação e menus admin
│   │   ├── NotificationConfigPage.tsx # Regras de notificação por etapa
│   │   ├── ParametersModal.tsx      # Editor de parâmetros de cálculo
│   │   ├── SettingsPage.tsx         # E-mails de notificação e usuários
│   │   └── UpsellBanner.tsx         # Banner de oportunidades de upsell
│   ├── utils/
│   │   ├── calculator.ts            # Regras de precificação, volumes e upsell
│   │   └── installerGenerator.ts    # Gerador de código Google Apps Script
│   ├── App.tsx                      # Componente raiz (atualmente com erro — ver relatório)
│   ├── main.tsx                     # Ponto de entrada React
│   ├── types.ts                     # Tipos e interfaces TypeScript
│   └── index.css                    # Estilos globais (Tailwind)
├── docs/
│   ├── ARCHITECTURE.md              # Arquitetura detalhada e regras de negócio
│   ├── DATABASE.md                  # Documentação do schema Supabase
│   └── CODE_INSPECTION_REPORT.md    # Relatório da inspeção de código
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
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

## Deploy

O workflow `.github/workflows/firebase-hosting-merge.yml` executa `npm ci && npm run build` em todo push na branch `main` e publica a pasta gerada no projeto Firebase `lembreiartapp-243a6`.

---

## Documentação Adicional

- [Arquitetura e Regras de Negócio](docs/ARCHITECTURE.md)
- [Banco de Dados (Supabase)](docs/DATABASE.md)
- [Relatório de Inspeção de Código](docs/CODE_INSPECTION_REPORT.md)
