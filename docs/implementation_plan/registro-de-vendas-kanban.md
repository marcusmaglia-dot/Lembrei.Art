# Implementation Plan — Registro de Vendas e Governança de Status no Kanban

## Issues Relacionadas
- [#8](https://github.com/marcusmaglia-dot/Lembrei.Art/issues/8): Atualizar kanban `Carrinho` automaticamente ao clicar em `PAGAMENTO`
- [#9](https://github.com/marcusmaglia-dot/Lembrei.Art/issues/9): Transição automática `Carrinho` → `Orçamento` ao clicar em `CONFIRMAR PEDIDO`
- [#10](https://github.com/marcusmaglia-dot/Lembrei.Art/issues/10): Bloquear alteração manual de status protegidos com confirmação digitada para Admins
- [#11](https://github.com/marcusmaglia-dot/Lembrei.Art/issues/11): Regra de remoção automática de pedidos no `Carrinho` após X dias sem movimentação

## Arquivos Impactados
- `src/types.ts`: adicionar `updatedAt?: string` e `draftOrderId?: string` em `PedidoConfirmado`; adicionar `dias_expiracao_carrinho?: number` em `Configuracoes`.
- `src/App.tsx`:
  - Gerenciar `draftOrderId` persistido para o carrinho atual.
  - Atualizar `iniciarCheckout` para criar/atualizar imediatamente o card em `Carrinho`.
  - Atualizar `handlePedidoConcluido` para promover o card de `Carrinho` para `Orçamento` via `draftOrderId` e e-mail.
  - Persistir `pedidosRegistrados` no `localStorage` e executar a rotina de limpeza automática de `Carrinho` expirado conforme `config.dias_expiracao_carrinho`.
  - Passar `isAdmin` para `DashboardKanban`.
- `src/components/DashboardKanban.tsx`:
  - Definir `PROTECTED_STATUSES = ['Carrinho', 'Orçamento', 'Pedido confirmado$$']`.
  - Bloquear movimentação manual para não-admins.
  - Exibir modal de confirmação exigindo digitação exata do status de destino para admins.
- `src/components/SettingsPage.tsx`:
  - Adicionar campo numérico para `dias_expiracao_carrinho` na seção de Configurações.
