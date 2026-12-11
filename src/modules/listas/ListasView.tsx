import React, { useState } from 'react';
import { PedidoConfirmado } from '../../types';
import { List, Plus, Calendar, Tag, Palette, Smile, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { DeleteConfirmDialog, ColorPickerDialog, EmojiPickerDialog } from '../../components/ItemDialogs';

interface CustomProp {
  id: string;
  nome: string;
  tipo: 'text' | 'date' | 'select' | 'checkbox';
}

interface ListasViewProps {
  pedidos: PedidoConfirmado[];
  onIrParaCalendario: () => void;
  onSelectPedido?: (orderID: string) => void;
  onDeletarPedido?: (orderID: string) => void;
  onQualificarPedido?: (orderID: string, qual: { cor?: string; emoji?: string }) => void;
}

export const ListasView: React.FC<ListasViewProps> = ({
  pedidos,
  onIrParaCalendario,
  onSelectPedido,
  onDeletarPedido,
  onQualificarPedido,
}) => {
  const [propriedades, setPropriedades] = useState<CustomProp[]>([
    { id: 'prop-1', nome: 'Responsável', tipo: 'text' },
    { id: 'prop-2', nome: 'Prazo Combinado', tipo: 'date' },
  ]);
  const [novaPropNome, setNovaPropNome] = useState('');
  const [novaPropTipo, setNovaPropTipo] = useState<CustomProp['tipo']>('text');
  const [valores, setValores] = useState<Record<string, Record<string, string>>>({});
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [dialogTarget, setDialogTarget] = useState<{
    orderID: string;
    type: 'delete' | 'color' | 'emoji';
  } | null>(null);

  const targetPedido = dialogTarget ? pedidos.find((p) => p.orderID === dialogTarget.orderID) || null : null;

  const adicionarPropriedade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaPropNome.trim()) return;
    setPropriedades((prev) => [
      ...prev,
      { id: `prop-${Date.now()}`, nome: novaPropNome.trim(), tipo: novaPropTipo },
    ]);
    setNovaPropNome('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <List className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Listas
            </h3>
          </div>
        </div>

        {/* Adicionar Propriedade (apenas Desktop) */}
        <form onSubmit={adicionarPropriedade} className="hidden md:flex items-center gap-2">
          <input
            type="text"
            value={novaPropNome}
            onChange={(e) => setNovaPropNome(e.target.value)}
            placeholder="Nova coluna/propriedade..."
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold"
          />
          <select
            value={novaPropTipo}
            onChange={(e) => setNovaPropTipo(e.target.value as CustomProp['tipo'])}
            className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
          >
            <option value="text">Texto</option>
            <option value="date">Data</option>
            <option value="select">Tag</option>
            <option value="checkbox">Checkbox</option>
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Coluna
          </button>
        </form>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
              <th className="py-2 pr-3">Entidade / Cliente</th>
              <th className="py-2 pr-3">Status (Banco)</th>
              <th className="py-2 pr-3">Eventos no Calendário (1:N)</th>
              {propriedades.map((prop) => (
                <th key={prop.id} className="py-2 pr-3">
                  {prop.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pedidos.length === 0 ? (
              <tr>
                <td colSpan={3 + propriedades.length} className="py-8 text-center text-slate-400">
                  Nenhum registro encontrado.
                </td>
              </tr>
            ) : (
              pedidos.map((p) => {
                const datas = p.etapaDatas?.length
                  ? p.etapaDatas
                  : [{ etapa: p.etapaKanban || 'Orçamento', data: new Date(p.timestamp).toISOString().slice(0, 10) }];
                const isExpanded = expandedOrderId === p.orderID;
                return (
                  <React.Fragment key={p.orderID}>
                    <tr
                      onClick={() => onSelectPedido?.(p.orderID)}
                      className="hover:bg-slate-50/70 cursor-pointer"
                      style={p.cor ? { borderLeft: `4px solid ${p.cor}` } : undefined}
                    >
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelectPedido) {
                              onSelectPedido(p.orderID);
                            } else {
                              setExpandedOrderId(isExpanded ? null : p.orderID);
                            }
                          }}
                          className="text-left flex items-center gap-1.5 cursor-pointer group"
                          title="Expandir item"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                          )}
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1">
                              {p.emoji && <span>{p.emoji}</span>}
                              <span>{p.nome}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">{p.orderID}</div>
                          </div>
                        </button>
                      </td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[10px] inline-flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {p.etapaKanban || 'Orçamento'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex flex-wrap gap-1">
                        {datas.map((d, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={onIrParaCalendario}
                            className="px-2 py-0.5 rounded bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-[10px] font-mono inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Calendar className="w-3 h-3" />
                            {d.etapa}: {d.data}
                          </button>
                        ))}
                      </div>
                    </td>
                    {propriedades.map((prop) => (
                      <td key={prop.id} className="py-2.5 pr-3">
                        <input
                          type={prop.tipo === 'date' ? 'date' : 'text'}
                          value={valores[p.orderID]?.[prop.id] || ''}
                          onChange={(e) =>
                            setValores((prev) => ({
                              ...prev,
                              [p.orderID]: { ...(prev[p.orderID] || {}), [prop.id]: e.target.value },
                            }))
                          }
                          placeholder="..."
                          className="px-2 py-1 rounded border border-slate-200 bg-white text-xs w-32 focus:outline-none focus:border-indigo-400"
                        />
                      </td>
                    ))}
                    </tr>
                    {isExpanded && (
                      <tr className="bg-slate-50/90">
                        <td colSpan={3 + propriedades.length} className="p-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs text-slate-600">
                              <strong className="text-slate-800">{p.nome}</strong> •{' '}
                              {p.email || 'Sem e-mail'} • R$ {p.valorTotalGeral.toFixed(2)}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {onQualificarPedido && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setDialogTarget({ orderID: p.orderID, type: 'color' })}
                                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Palette className="w-3.5 h-3.5 text-indigo-600" />
                                    Cor
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDialogTarget({ orderID: p.orderID, type: 'emoji' })}
                                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Smile className="w-3.5 h-3.5 text-amber-500" />
                                    Emoji
                                  </button>
                                </>
                              )}
                              {onDeletarPedido && (
                                <button
                                  type="button"
                                  onClick={() => setDialogTarget({ orderID: p.orderID, type: 'delete' })}
                                  className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Deletar
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {targetPedido && (
        <>
          <DeleteConfirmDialog
            open={dialogTarget?.type === 'delete'}
            itemLabel={`${targetPedido.orderID} — ${targetPedido.nome}`}
            onClose={() => setDialogTarget(null)}
            onConfirm={() => {
              onDeletarPedido?.(targetPedido.orderID);
              setExpandedOrderId(null);
            }}
          />
          <ColorPickerDialog
            open={dialogTarget?.type === 'color'}
            currentColor={targetPedido.cor}
            onClose={() => setDialogTarget(null)}
            onSelectColor={(cor) => onQualificarPedido?.(targetPedido.orderID, { cor: cor ?? '' })}
          />
          <EmojiPickerDialog
            open={dialogTarget?.type === 'emoji'}
            currentEmoji={targetPedido.emoji}
            onClose={() => setDialogTarget(null)}
            onSelectEmoji={(emoji) => onQualificarPedido?.(targetPedido.orderID, { emoji: emoji ?? '' })}
          />
        </>
      )}
    </div>
  );
};

