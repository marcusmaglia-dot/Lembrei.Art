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
  AlertTriangle,
  Lock,
  ChevronLeft,
  ChevronRight,
  Calendar,
  DollarSign,
} from 'lucide-react';
import { CalendarOrdersView } from './CalendarOrdersView';
import { FinanceView } from './finance/FinanceView';

const PROTECTED_STATUSES = ['Carrinho', 'Orçamento', 'Pedido confirmado$$'];

interface DashboardKanbanProps {
  userRole: UserRole;
  pedidos: PedidoConfirmado[];
  etapas: KanbanStage[];
  onMoverPedidoEtapa: (orderID: string, novaEtapaId: string) => void;
  onAdicionarEtapa?: (nomeEtapa: string) => void;
  onRemoverEtapa?: (etapaId: string) => void;
  onIrParaNotificacoes: () => void;
  googleCalendarConnected?: boolean;
  onConectarGoogleAgenda?: () => Promise<void> | void;
}

export const DashboardKanban: React.FC<DashboardKanbanProps> = ({
  userRole,
  pedidos,
  etapas,
  onMoverPedidoEtapa,
  onAdicionarEtapa,
  onRemoverEtapa,
  onIrParaNotificacoes,
  googleCalendarConnected = false,
  onConectarGoogleAgenda,
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'calendario' | 'financeiro'>('kanban');
  const [novaEtapaNome, setNovaEtapaNome] = useState('');
  const [pendingMove, setPendingMove] = useState<{
    orderID: string;
    fromStage: string;
    toStage: string;
  } | null>(null);
  const [confirmInput, setConfirmInput] = useState('');
  const [bloqueioMsg, setBloqueioMsg] = useState<string | null>(null);
  const [draggedCard, setDraggedCard] = useState<{ orderID: string; fromStage: string } | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  const isSuperUser = userRole === 'SUPER USER';
  const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER USER';

  const handleSolicitarMovimentacao = (orderID: string, fromStage: string, toStage: string) => {
    if (fromStage === toStage) return;

    const envolveProtegido =
      PROTECTED_STATUSES.includes(fromStage) || PROTECTED_STATUSES.includes(toStage);

    if (envolveProtegido) {
      if (!isAdmin) {
        setBloqueioMsg(
          `Os status "${PROTECTED_STATUSES.join('", "')}" são gerenciados automaticamente e só podem ser alterados manualmente por administradores.`
        );
        return;
      }
      setPendingMove({ orderID, fromStage, toStage });
      setConfirmInput('');
      return;
    }

    onMoverPedidoEtapa(orderID, toStage);
  };

  const handleConfirmarMovimentacaoAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingMove) return;
    if (confirmInput.trim() !== pendingMove.toStage) return;
    onMoverPedidoEtapa(pendingMove.orderID, pendingMove.toStage);
    setPendingMove(null);
    setConfirmInput('');
  };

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

      {/* Barra de Alternância de Views (Kanban | Calendário | Financeiro) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-slate-200/80 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendario')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'calendario' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Calendário
          </button>
          <button
            type="button"
            onClick={() => setViewMode('financeiro')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'financeiro' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Financeiro
          </button>
        </div>
      </div>

      {viewMode === 'calendario' && (
        <CalendarOrdersView
          pedidos={pedidos}
          googleCalendarConnected={googleCalendarConnected}
          onConectarGoogleAgenda={onConectarGoogleAgenda}
        />
      )}

      {viewMode === 'financeiro' && <FinanceView pedidos={pedidos} />}

      {viewMode === 'kanban' && (
        <>
      {/* Kanban Board */}
      <div className="overflow-x-auto pb-6">
        <div className="flex gap-4 min-w-max">
          {etapas.map((etapa, etapaIdx) => {
            const pedidosNaEtapa = pedidos.filter(
              (p) => (p.etapaKanban || 'Orçamento') === etapa.nome
            );
            const etapaAnterior = etapaIdx > 0 ? etapas[etapaIdx - 1] : null;
            const proximaEtapa = etapaIdx < etapas.length - 1 ? etapas[etapaIdx + 1] : null;
            const isDragOver = dragOverStage === etapa.nome && draggedCard?.fromStage !== etapa.nome;

            return (
              <div
                key={etapa.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverStage !== etapa.nome) setDragOverStage(etapa.nome);
                }}
                onDragLeave={() => {
                  if (dragOverStage === etapa.nome) setDragOverStage(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  if (draggedCard) {
                    handleSolicitarMovimentacao(draggedCard.orderID, draggedCard.fromStage, etapa.nome);
                    setDraggedCard(null);
                  }
                }}
                className={`w-72 rounded-2xl p-4 border flex flex-col h-[600px] shrink-0 transition-colors ${
                  isDragOver
                    ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-300'
                    : 'bg-slate-100/80 border-slate-200'
                }`}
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
                    pedidosNaEtapa.map((p) => {
                      const podeArrastar = isAdmin || !PROTECTED_STATUSES.includes(etapa.nome);
                      return (
                      <div
                        key={p.orderID}
                        draggable={podeArrastar}
                        onDragStart={(e) => {
                          if (!podeArrastar) {
                            e.preventDefault();
                            return;
                          }
                          setDraggedCard({ orderID: p.orderID, fromStage: etapa.nome });
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragEnd={() => {
                          setDraggedCard(null);
                          setDragOverStage(null);
                        }}
                        className={`relative bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs space-y-2 text-xs transition-colors ${
                          podeArrastar ? 'md:cursor-grab md:active:cursor-grabbing' : ''
                        } ${draggedCard?.orderID === p.orderID ? 'opacity-50' : ''}`}
                      >
                        {/* Setas discretas nas laterais para movimentação no mobile */}
                        {etapaAnterior && (
                          <button
                            type="button"
                            onClick={() => handleSolicitarMovimentacao(p.orderID, etapa.nome, etapaAnterior.nome)}
                            aria-label={`Mover para ${etapaAnterior.nome}`}
                            className="md:hidden absolute left-0.5 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-slate-600 active:text-indigo-600 transition-colors"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {proximaEtapa && (
                          <button
                            type="button"
                            onClick={() => handleSolicitarMovimentacao(p.orderID, etapa.nome, proximaEtapa.nome)}
                            aria-label={`Mover para ${proximaEtapa.nome}`}
                            className="md:hidden absolute right-0.5 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-slate-600 active:text-indigo-600 transition-colors"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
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
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                            {PROTECTED_STATUSES.includes(etapa.nome) && (
                              <Lock className="w-3 h-3 text-amber-500" title="Status automático protegido" />
                            )}
                            Mover para:
                          </span>
                          <select
                            className="bg-slate-50 border border-slate-300 text-[11px] font-bold rounded px-2 py-1 text-slate-700 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            value={etapa.nome}
                            disabled={!isAdmin && PROTECTED_STATUSES.includes(etapa.nome)}
                            onChange={(e) => handleSolicitarMovimentacao(p.orderID, etapa.nome, e.target.value)}
                          >
                            {etapas.map((et) => (
                              <option
                                key={et.id}
                                value={et.nome}
                                disabled={!isAdmin && PROTECTED_STATUSES.includes(et.nome) && et.nome !== etapa.nome}
                              >
                                {et.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
        </>
      )}

      {/* Aviso de Bloqueio para Não-Admins */}
      {bloqueioMsg && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <Lock className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-lg text-slate-900">Status Protegido</h3>
            </div>
            <p className="text-sm text-slate-600">{bloqueioMsg}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setBloqueioMsg(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação Digitada para Admins */}
      {pendingMove && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmarMovimentacaoAdmin}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-amber-300 space-y-4"
          >
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-lg text-slate-900">Alteração Manual de Status Protegido</h3>
            </div>
            <p className="text-sm text-slate-600">
              Você está prestes a mover manualmente o pedido{' '}
              <span className="font-mono font-bold text-slate-800">#{pendingMove.orderID}</span> de{' '}
              <span className="font-bold text-slate-800">{pendingMove.fromStage}</span> para{' '}
              <span className="font-bold text-amber-700">{pendingMove.toStage}</span>.
            </p>
            <p className="text-xs text-slate-500">
              Os status <strong>Carrinho</strong>, <strong>Orçamento</strong> e{' '}
              <strong>Pedido confirmado$$</strong> são normalmente alterados automaticamente pelo sistema.
              Para confirmar esta alteração manual, digite exatamente o status de destino abaixo:
            </p>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Digite: <span className="font-mono text-amber-700 select-all">{pendingMove.toStage}</span>
              </label>
              <input
                type="text"
                autoFocus
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder={pendingMove.toStage}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPendingMove(null);
                  setConfirmInput('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={confirmInput.trim() !== pendingMove.toStage}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-bold hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Confirmar Alteração
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
