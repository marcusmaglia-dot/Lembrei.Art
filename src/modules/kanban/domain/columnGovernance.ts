export interface GovernedKanbanColumn {
  id: string;
  nome: string;
  ordem: number;
  isSystem?: boolean;
  fixedOrder?: number;
}

const SYSTEM_FIXED_COLUMNS = [
  'Carrinho',
  'Orçamento',
  'PIX ENVIADO',
  'Pedido confirmado$$',
];

export function isSystemColumn(nome: string, isSystemFlag?: boolean): boolean {
  if (typeof isSystemFlag === 'boolean') return isSystemFlag;
  return SYSTEM_FIXED_COLUMNS.includes(nome);
}

/**
 * Reordena colunas permitindo intercalar colunas customizadas entre colunas fixas,
 * mas proibindo inverter a ordem relativa das colunas fixas do sistema.
 */
export function reorderKanbanColumns(
  columns: GovernedKanbanColumn[],
  draggedId: string,
  targetId: string
): { ok: true; columns: GovernedKanbanColumn[] } | { ok: false; reason: string } {
  const fromIdx = columns.findIndex((c) => c.id === draggedId);
  const toIdx = columns.findIndex((c) => c.id === targetId);
  if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) {
    return { ok: true, columns };
  }

  const dragged = columns[fromIdx];
  if (isSystemColumn(dragged.nome, dragged.isSystem)) {
    return {
      ok: false,
      reason: 'Colunas fixas do sistema não podem ser arrastadas. Arraste apenas colunas criadas por você.',
    };
  }

  const next = [...columns];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);

  // Garante que a ordem relativa entre colunas fixas permanece estritamente crescente
  let lastFixedOrder = -1;
  for (let i = 0; i < next.length; i++) {
    const col = next[i];
    if (isSystemColumn(col.nome, col.isSystem)) {
      const currentFixedOrder = col.fixedOrder ?? SYSTEM_FIXED_COLUMNS.indexOf(col.nome);
      if (currentFixedOrder >= 0) {
        if (currentFixedOrder < lastFixedOrder) {
          return {
            ok: false,
            reason: 'Não é permitido inverter a ordem relativa das colunas fixas do sistema.',
          };
        }
        lastFixedOrder = currentFixedOrder;
      }
    }
  }

  return {
    ok: true,
    columns: next.map((c, idx) => ({ ...c, ordem: idx + 1 })),
  };
}

