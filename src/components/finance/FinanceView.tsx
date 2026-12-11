import React, { useMemo, useState } from 'react';
import { PedidoConfirmado, KanbanStage } from '../../types';
import { DollarSign, CheckCircle2, Clock, FileText } from 'lucide-react';

interface FinanceViewProps {
  pedidos: PedidoConfirmado[];
  etapas?: KanbanStage[];
  onSelectPedido?: (orderID: string) => void;
  onMoverPedidoEtapa?: (orderID: string, fromStage: string, toStage: string) => void;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  pedidos,
  etapas = [],
  onSelectPedido,
  onMoverPedidoEtapa,
}) => {
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'TODOS' | 'CARRINHO' | 'ORCAMENTO' | 'CONFIRMADO'>('TODOS');
  const [quitados, setQuitados] = useState<Record<string, boolean>>({});
  const [notasFiscais, setNotasFiscais] = useState<Record<string, boolean>>({});

  const resumo = useMemo(() => {
    let previstoOrcamento = 0;
    let confirmado = 0;
    let recebido = 0;

    pedidos.forEach((p) => {
      const etapa = p.etapaKanban || 'Orçamento';
      if (etapa === 'Orçamento') previstoOrcamento += p.valorTotalGeral;
      if (etapa === 'Pedido confirmado$$' || quitados[p.orderID]) {
        confirmado += p.valorTotalGeral;
      }
      if (quitados[p.orderID] || etapa === 'Pedido confirmado$$') {
        recebido += p.valorTotalGeral;
      }
    });

    return { previstoOrcamento, confirmado, recebido };
  }, [pedidos, quitados]);

  const pedidosFiltrados = useMemo(() => {
    return pedidos.filter((p) => {
      const etapa = p.etapaKanban || 'Orçamento';
      if (filtroStatus === 'CARRINHO' && etapa !== 'Carrinho') return false;
      if (filtroStatus === 'ORCAMENTO' && etapa !== 'Orçamento') return false;
      if (filtroStatus === 'CONFIRMADO' && etapa !== 'Pedido confirmado$$') return false;

      if (!busca.trim()) return true;
      const q = busca.toLowerCase();
      return (
        p.orderID.toLowerCase().includes(q) ||
        p.nome.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    });
  }, [pedidos, filtroStatus, busca]);

  return (
    <div className="space-y-4">
      {/* KPIs Financeiros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Previsto (Orçamentos)</span>
            <p className="text-xl font-black text-slate-800 font-mono">
              R$ {resumo.previstoOrcamento.toFixed(2)}
            </p>
          </div>
          <Clock className="w-7 h-7 text-amber-500" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Confirmado$$</span>
            <p className="text-xl font-black text-indigo-700 font-mono">
              R$ {resumo.confirmado.toFixed(2)}
            </p>
          </div>
          <DollarSign className="w-7 h-7 text-indigo-500" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Recebido / Quitado</span>
            <p className="text-xl font-black text-emerald-600 font-mono">
              R$ {resumo.recebido.toFixed(2)}
            </p>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-500" />
        </div>
      </div>

      {/* Tabela Financeira de Lançamentos */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">

          <div className="flex flex-wrap gap-1.5">
            {(['TODOS', 'CARRINHO', 'ORCAMENTO', 'CONFIRMADO'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFiltroStatus(st)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  filtroStatus === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'TODOS'
                  ? 'Todos'
                  : st === 'CARRINHO'
                  ? 'Carrinho'
                  : st === 'ORCAMENTO'
                  ? 'Orçamento'
                  : 'Confirmado$$'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-3">Pedido</th>
                <th className="py-2 pr-3">Cliente</th>
                <th className="py-2 pr-3">Etapa Kanban</th>
                <th className="py-2 pr-3">Valor</th>
                <th className="py-2 pr-3">Quitação</th>
                <th className="py-2">Nota Fiscal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pedidosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Nenhum lançamento encontrado para este filtro.
                  </td>
                </tr>
              ) : (
                pedidosFiltrados.map((p) => {
                  const isQuitado = Boolean(quitados[p.orderID] || p.etapaKanban === 'Pedido confirmado$$');
                  const temNf = Boolean(notasFiscais[p.orderID]);
                  return (
                    <tr
                      key={p.orderID}
                      onClick={() => onSelectPedido?.(p.orderID)}
                      className="hover:bg-slate-50/70 cursor-pointer"
                    >
                      <td className="py-2.5 pr-3 font-mono font-bold text-indigo-600">{p.orderID}</td>
                      <td className="py-2.5 pr-3">
                        <div className="font-bold text-slate-800">{p.nome}</div>
                        <div className="text-[11px] text-slate-400">{p.email || 'Sem e-mail'}</div>
                      </td>
                      <td className="py-2.5 pr-3" onClick={(e) => e.stopPropagation()}>
                        {etapas.length > 0 && onMoverPedidoEtapa ? (
                          <select
                            value={p.etapaKanban || 'Orçamento'}
                            onChange={(e) =>
                              onMoverPedidoEtapa(p.orderID, p.etapaKanban || 'Orçamento', e.target.value)
                            }
                            aria-label={`Etapa Kanban de ${p.nome}`}
                            className="px-2 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-700 font-bold text-[10px] border border-slate-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {etapas.map((et) => (
                              <option key={et.id} value={et.nome}>
                                {et.nome}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                            {p.etapaKanban || 'Orçamento'}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 font-mono font-bold text-emerald-600">
                        R$ {p.valorTotalGeral.toFixed(2)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() =>
                            setQuitados((prev) => ({ ...prev, [p.orderID]: !isQuitado }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            isQuitado
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          {isQuitado ? 'Quitado' : 'A Receber'}
                        </button>
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setNotasFiscais((prev) => ({ ...prev, [p.orderID]: !temNf }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                            temNf
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <FileText className="w-3 h-3" />
                          {temNf ? 'NF Emitida' : 'Emitir NF'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

