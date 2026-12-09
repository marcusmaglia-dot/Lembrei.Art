# PRD — Users Client, Sessão de Visitante e Unificação de Identidade

## 1. Contexto e Problema
Visitantes do Lembrei.Art podem:
- Entrar hoje, pesquisar/personalizar um livro e voltar amanhã para concluir a compra.
- Comprar em **janela anônima** sem criar conta ou fazer login OAuth.
- Fazer login com **Google OAuth** antes ou depois de já terem interagido como visitantes ou comprado como convidados.

Sem uma camada de sessão de visitante (`guest_token`) e unificação de identidade (`Identity Stitching`), o usuário perde preferências entre sessões e pode gerar cadastros duplicados em `public.person`.

## 2. Requisitos Funcionais
- **RF-01 (Persistência entre sessões):** Todo visitante recebe um `guest_token` (UUID) salvo em cookie de 30 dias (`SameSite=Lax`) com fallback em `localStorage`.
- **RF-02 (Preferências e Carrinho):** Preferências de navegação/personalização e rascunho de carrinho são persistidos em `public.client_sessions` vinculados ao `guest_token`.
- **RF-03 (Guest Checkout / Janela Anônima):** Ao finalizar um pedido informando e-mail (mesmo em janela anônima e sem login), o sistema resolve ou cria um registro em `public.person` (`user_id = NULL`) e vincula à sessão.
- **RF-04 (Identity Stitching no Login Google OAuth):** Ao fazer login com Google OAuth, se já existir `public.person` com o mesmo e-mail (`user_id IS NULL`), o sistema vincula o `user_id` àquela `person` e mescla preferências/carrinho do `guest_token`.
- **RF-05 (Extensibilidade futura):** A estrutura de `client_sessions` e `person` permanece agnóstica a provedor OAuth, permitindo adicionar outros provedores no futuro sem alterar o modelo de dados.

## 3. Requisitos Não Funcionais e Segurança
- **RNF-01 (Isolamento Multi-Tenant & RLS):** Visitantes anônimos não têm acesso direto de leitura/escrita às tabelas `person` ou `client_sessions`; toda interação anônima ocorre via RPCs `SECURITY DEFINER` com escopo estrito ao `guest_token` e `tenant_id`.
- **RNF-02 (LGPD / Privacidade):** Dados pessoais (`email`, `name`, `phone`) só são gravados em `public.person` quando o usuário os informa explicitamente no checkout ou autentica via OAuth.
- **RNF-03 (Zero quebra de fluxo):** Falhas de rede ao sincronizar preferências nunca devem bloquear a navegação ou o checkout.
