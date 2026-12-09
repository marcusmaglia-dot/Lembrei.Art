# PRD — Registro de Vendas e Governança de Status no Kanban

## 1. Objetivo
Garantir rastreabilidade completa de intenções de compra e orçamentos desde o primeiro clique em `PAGAMENTO` (para clientes logados ou anônimos), automatizar as transições de status (`Carrinho` → `Orçamento` → `Pedido confirmado$$`), proteger esses status contra alterações manuais indevidas e manter o Kanban limpo através de expiração automática configurável de carrinhos abandonados.

## 2. Requisitos Funcionais

### RF-01: Registro imediato no `Carrinho` ao clicar em `PAGAMENTO`
- Ao clicar em `PAGAMENTO` na tela inicial (calculadora), todos os livros criados/editados e selecionados são imediatamente registrados ou atualizados na coluna `Carrinho` do Kanban.
- Funciona tanto para clientes logados quanto para clientes não logados (`anon`), utilizando um identificador de rascunho (`draftOrderId`).
- Edições subsequentes nos livros e novo clique em `PAGAMENTO` atualizam o mesmo card no `Carrinho` sem duplicar registros.

### RF-02: Transição automática `Carrinho` → `Orçamento`
- Ao clicar em `CONFIRMAR PEDIDO` na tela de finalizar orçamento e pedido (`CheckoutModal`), o card correspondente em `Carrinho` é automaticamente movido para `Orçamento` (para clientes logados ou não).
- Os status `Carrinho`, `Orçamento` e `Pedido confirmado$$` são gerenciados automaticamente pelo fluxo do sistema.

### RF-03: Bloqueio de alteração manual de status protegidos
- Os status `Carrinho`, `Orçamento` e `Pedido confirmado$$` são protegidos contra alteração manual por usuários comuns (`USER`).
- Somente administradores (`ADMIN` / `SUPER USER`) podem mover cards envolvendo esses status manualmente (seja saindo ou entrando neles).
- Mesmo para administradores, qualquer movimentação manual envolvendo um status protegido exige a exibição de uma tela/modal de aviso onde o administrador deve **digitar exatamente o nome do status de destino** para confirmar a operação.

### RF-04: Expiração automática de pedidos no `Carrinho`
- Disponibilizar nas Configurações (`SettingsPage`) uma regra para definir após quantos dias sem movimentação (`dias_expiracao_carrinho`) os pedidos na etapa `Carrinho` devem ser removidos automaticamente.
- A limpeza remove apenas cards na etapa `Carrinho` cujo tempo sem movimentação exceda `X` dias (não afeta `Orçamento`, `Pedido confirmado$$` ou outras etapas).
