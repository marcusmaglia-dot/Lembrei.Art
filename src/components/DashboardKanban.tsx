import React, { useState } from 'react';
import { PedidoConfirmado, KanbanStage, UserRole } from '../types';
import {
  LayoutDashboard,
  Plus,
  Trash2,
  BellRing,
  MoveRight,
  ShoppingBag,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface DashboardKanbanProps {
  userRole: UserRole;
  pedidos: PedidoConfirmado[];
  etapas: KanbanStage[];
  onMoverPedidoEtapa: (orderID: string, novaEtapaId: string) => void;
  onAdicionarEtapa?: (nomeEtapa: string) => void;
  onRemoverEtapa?: (etapaId: string) => void;
  onIrParaNotificacoes: () => void;
}

export const DashboardKanban: React.FC<DashboardKanbanProps> = ({
  userRole,
  pedidos,
  etapas,
  onMoverPedidoEtapa,
  onAdicionarEtapa,
  onRemoverEtapa,
  onIrParaNotificacoes,
}) => {
  const [novaEtapaNome, setNovaEtapaNome] = useState('');

  const isSuperUser = userRole === 'SUPER USER';

  // Cálculos de resumo no topo
  const totalPedidos = pedidos.length;
  const valorTotalAcumulado = pedidos.reduce((acc, p) => acc + p.valorTotalGeral, 0);
  const totalCuradorias = pedidos.reduce((acc, p) => acc + p.qtdLivrosComCuradoria, 0);

  const handleCriarEtapa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperUser || !onAdicionarEtapa) return;
    if (!novaEtapaNome.trim()) return;
    onAdicionarEtapa(novaEtapaNome.trim());
    setNovaEtapaNome('');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2 border border-indigo-400/30">
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard & Kanban Operacional
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Gestão de Pedidos e Etapas de Produção</h2>
          <p className="text-xs text-slate-400 mt-1">
            Acompanhe o fluxo dos clientes desde o orçamento até o envio do token de desconto.
          </p>
        </div>

        {/* Shortcut Button to Evolution Notification */}
        <button
          onClick={onIrParaNotificacoes}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <BellRing className="w-4 h-4" />
          <span>Notificação de Evolução</span>
        </button>
      </div>

      {/* Resumo no topo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase text-slate-400">Total de Pedidos</span>
            <div className="text-2xl font-mono font-bold text-slate-900">{totalPedidos}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase text-slate-400">Faturamento Bruto</span>
            <div className="text-2xl font-mono font-bold text-emerald-600">R$ {valorTotalAcumulado.toFixed(2)}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase text-slate-400">Curadorias Contratadas</span>
            <div className="text-2xl font-mono font-bold text-amber-600">{totalCuradorias}</div>
          </div>
        </div>
      </div>

      {/* Seção Criar Etapa Kanban (Apenas SUPER USER) */}
      {isSuperUser && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-600" />
            Super User: Adicionar Nova Etapa Customizada no Kanban
          </span>
          <form onSubmit={handleCriarEtapa} className="flex gap-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Nome da Etapa"
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
              value={novaEtapaNome}
              onChange={(e) => setNovaEtapaNome(e.target.value)}
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase"
            >
              Criar
            </button>
          </form>
        </div>
      )}

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-6">
        <div className="flex gap-4 min-w-max">
          {etapas.map((etapa) => {
            const pedidosNaEtapa = pedidos.filter(
              (p) => (p.etapaKanban || 'Orçamento') === etapa.nome
            );

            return (
              <div
                key={etapa.id}
                className="w-72 bg-slate-100/80 rounded-2xl p-4 border border-slate-200 flex flex-col h-[600px] shrink-0"
              >
                {/* Stage Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-xs uppercase tracking-tight">
                      {etapa.nome}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold font-mono text-[10px]">
                      {pedidosNaEtapa.length}
                    </span>
                  </div>

                  {isSuperUser && onRemoverEtapa && (
                    <button
                      onClick={() => onRemoverEtapa(etapa.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50"
                      title="Excluir Etapa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Pedidos Cards Column */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {pedidosNaEtapa.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs italic">
                      Nenhum pedido nesta etapa
                    </div>
                  ) : (
                    pedidosNaEtapa.map((p) => (
                      <div
                        key={p.orderID}
                        className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs space-y-2 text-xs"
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-mono font-bold text-indigo-600 text-[11px]">
                            {p.orderID}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(p.timestamp).toLocaleDateString('pt-BR')}
                          </span>
                        </div>

                        <div>
                          <strong className="block text-slate-900 font-bold text-xs">{p.nome}</strong>
                          <span className="text-slate-500 text-[11px] block truncate">{p.email}</span>
                        </div>

                        <div className="text-[11px] text-slate-600 space-y-0.5 bg-slate-50 p-2 rounded border border-slate-100">
                          {p.livros.map((l, i) => (
                            <div key={i} className="truncate">
                              • {l.artista || 'Artista'} - {l.livro || 'Livro'}
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between pt-1 font-bold">
                          <span className="text-slate-400 text-[10px]">TOTAL:</span>
                          <span className="font-mono text-emerald-600">R$ {p.valorTotalGeral.toFixed(2)}</span>
                        </div>

                        {/* Mover Etapa Dropdown */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Mover para:</span>
                          <select
                            className="bg-slate-50 border border-slate-300 text-[11px] font-bold rounded px-2 py-1 text-slate-700 outline-none"
                            value={etapa.nome}
                            onChange={(e) => onMoverPedidoEtapa(p.orderID, e.target.value)}
                          >
                            {etapas.map((e) => (
                              <option key={e.id} value={e.nome}>
                                {e.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
