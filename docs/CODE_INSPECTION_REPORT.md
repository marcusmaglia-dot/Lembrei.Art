# Relatório de Inspeção de Código — Lembrei.Art

**Data da inspeção**: 2026-12-02  
**Branch inspecionada**: `main` (`d9f3b16`)

---

## Resumo Executivo

A inspeção identificou **falhas bloqueantes de build e tipagem** na branch `main` atual, além de **problemas relevantes de higiene de repositório e segurança** (arquivos pessoais/chaves versionados no Git e credenciais hardcoded no frontend). O motor de cálculo (`src/utils/calculator.ts`) e o gerador de Google Apps Script (`src/utils/installerGenerator.ts`) estão íntegros e bem estruturados, mas o ponto de entrada `src/App.tsx` foi sobrescrito por um trecho incompleto de migração para Supabase.

---

## 1. Falhas de Build e TypeScript (Crítico)

### Verificações executadas
- `npm run lint` (`tsc --noEmit`): **falhou com 4 erros**.
- `npm run build` (`vite build`): **falhou na etapa de bundle**.

### Detalhes dos erros observados

1. **`src/App.tsx` não exporta componente React (`default`) e contém código de servidor/shell inválido no browser**:
   - Atualmente `src/App.tsx` tem apenas 29 linhas, misturando `createClient` (`@supabase/supabase-js`), `await supabase.from('orders').select('*').eq('user_id', userId)` (com `userId` indefinido — erro `TS2304`) e `require('child_process').exec(...)`.
   - Como consequência, `src/main.tsx` falha com `TS1192` (`Module ".../src/App" has no default export`) e o `vite build` falha com `"default" is not exported by "src/App.tsx"`.
   - Nota: há uma versão anterior de `src/App.tsx` (824 linhas) no histórico Git (antes do commit `d7c922d`) e também na cópia duplicada em `Lembrei Art/Sistema LembreiArt beta/Pasta Sistema/Lembrei.Art/src/App.tsx`.

2. **`src/components/LoginModal.tsx` — tipo `UserAccount` não importado**:
   - Linha 3 importa apenas `UserRole` de `../types`, mas a linha 7 usa `usuariosSistema?: UserAccount[]`, causando `TS2304: Cannot find name 'UserAccount'`.

3. **Projeto duplicado sendo compilado pelo `tsconfig.json`**:
   - O diretório `Lembrei Art/Sistema LembreiArt beta/Pasta Sistema/Lembrei.Art/` também está versionado e incluído no escopo padrão do `tsconfig.json`, gerando erro duplicado de `LoginModal.tsx` durante `tsc --noEmit`.

---

## 2. Segurança e Higiene do Repositório (Alto)

1. **Arquivos sensíveis e diretórios não relacionados versionados no Git**:
   - O repositório contém arquivos com possíveis segredos/dados pessoais e outros projetos não pertencentes ao `Lembrei.Art`, incluindo:
     - `SECRET API KEYS.xlsx`
     - `env.txt`
     - `Consolidação Bancária automatizada/Chaves e acessos.docx`
     - `Sistema Psicólogas/api keys.docx`
     - Pastas `Escotismo/`, `Copy of Autorização de Atividade (File responses)/`, `V0 consultório-smart---medplum-&-iara/`, `appsheet/`, entre outras.
   - O `.gitignore` atual cobre apenas `.env*`, `node_modules/`, `build/`, `dist/`, `coverage/`, `.DS_Store` e `*.log`.

2. **Credenciais hardcoded no frontend (`src/components/LoginModal.tsx`)**:
   - As linhas 26–38 verificam senhas fixas no código do cliente (`admin123`, `user123`) para `super@artdb.com`, `admin@artdb.com` e `user@artdb.com`. Em produção, isso deve ser substituído por autenticação real (ex.: Supabase Auth).

3. **Lacunas de RLS no schema Supabase (`supabase/migrations/01_schema.sql`)**:
   - Das 9 tabelas com `ROW LEVEL SECURITY` habilitado, apenas `orders` e `products` possuem `CREATE POLICY`. As tabelas `order_stages`, `pricing_rules`, `affiliates`, `affiliate_referrals`, `coupons`, `referral_coupons` e `referral_rewards` estão sem políticas definidas.

4. **Observação sobre `package.json`**:
   - A propriedade `"name"` ainda está como `"react-example"`.
   - `express` e `@google/genai` constam em `dependencies`, embora não haja servidor Express ativo na raiz após a remoção/alteração de `src/App.tsx`.

---

## 3. Recomendações Priorizadas

1. **Restaurar/corrigir `src/App.tsx`** (prioridade máxima para destravar `npm run build` e o deploy automático no Firebase Hosting) e adicionar `UserAccount` ao import de `src/components/LoginModal.tsx`.
2. **Remover arquivos sensíveis do repositório e do histórico Git** (`SECRET API KEYS.xlsx`, `env.txt`, documentos de chaves) e rotacionar quaisquer chaves eventualmente expostas.
3. **Limpar ou isolar projetos não relacionados** (como `V0 consultório-smart---medplum-&-iara/`, `Escotismo/`, `appsheet/` e a cópia em `Lembrei Art/Sistema LembreiArt beta/`) ou ajustar `tsconfig.json` / `.gitignore`.
4. **Completar as políticas RLS** no Supabase para todas as tabelas em `supabase/migrations/`.
5. **Substituir a autenticação estática** em `LoginModal.tsx` por Supabase Auth antes de uso em produção.

