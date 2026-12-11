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
  Search,
  Settings,
  X,
  List,
} from 'lucide-react';
import { CalendarOrdersView } from './CalendarOrdersView';
import { FinanceView } from './finance/FinanceView';
import { KanbanCardDetailPanel } from './KanbanCardDetailPanel';
import { ListasView } from '../modules/listas/ListasView';
import { isSystemColumn } from '../modules/kanban/domain/columnGovernance';

const PROTECTED_STATUSES = ['Carrinho', 'Orçamento', 'PIX ENVIADO', 'Pedido confirmado$$'];

interface DashboardKanbanProps {
  userRole: UserRole;
  pedidos: PedidoConfirmado[];
  etapas: KanbanStage[];
  onMoverPedidoEtapa: (orderID: string, novaEtapaId: string) => void;
  onDeletarPedido?: (orderID: string) => void;
  onQualificarPedido?: (orderID: string, qual: { cor?: string; emoji?: string }) => void;
  onAtualizarDatasPedido?: (orderID: string, datas: { etapaDatas?: { etapa: string; data: string }[]; dataLivre?: string; pixChaveUnica?: string }) => void;
  onAdicionarEtapa?: (nomeEtapa: string) => void;
  onRemoverEtapa?: (etapaId: string) => void;
  onIrParaNotificacoes: () => void;
  googleCalendarConnected?: boolean;
  onConectarGoogleAgenda?: () => Promise<void> | void;
  viewMode?: 'kanban' | 'calendario' | 'financeiro' | 'listas';
  onChangeViewMode?: (mode: 'kanban' | 'calendario' | 'financeiro' | 'listas') => void;
  buscaGlobal?: string;
}

export const DashboardKanban: React.FC<DashboardKanbanProps> = ({
  userRole,
  pedidos,
  etapas,
  onMoverPedidoEtapa,
  onDeletarPedido,
  onQualificarPedido,
  onAtualizarDatasPedido,
  onAdicionarEtapa,
  onRemoverEtapa,
  onIrParaNotificacoes,
  googleCalendarConnected = false,
  onConectarGoogleAgenda,
  viewMode: viewModeProp,
  onChangeViewMode,
  buscaGlobal = '',
}) => {
  const [internalViewMode, setInternalViewMode] = useState<'kanban' | 'calendario' | 'financeiro' | 'listas'>('kanban');
  const viewMode = viewModeProp ?? internalViewMode;
  const setViewMode = (mode: 'kanban' | 'calendario' | 'financeiro' | 'listas') => {
    setInternalViewMode(mode);
    onChangeViewMode?.(mode);
  };
  const [buscaMobile, setBuscaMobile] = useState('');
  const buscaAtiva = (buscaGlobal || buscaMobile).trim().toLowerCase();
  const [selectedPedidoId, setSelectedPedidoId] = useState<string | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);
  const [confirmDeleteCol, setConfirmDeleteCol] = useState<KanbanStage | null>(null);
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
    if (confirmInput.trim().toUpperCase() !== 'MOVER') return;
    onMoverPedidoEtapa(pendingMove.orderID, pendingMove.toStage);
    setPendingMove(null);
    setConfirmInput('');
  };

  const kanbanScrollRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="animate-fadeIn">

      {/* Barra de Alternância de Views (Mobile; no Desktop fica na Sidebar) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="md:hidden inline-flex bg-slate-200/80 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendario')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${viewMode === 'calendario' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Calendário
          </button>
          <button
            type="button"
            onClick={() => setViewMode('financeiro')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${viewMode === 'financeiro' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Financeiro
          </button>
          <button
            type="button"
            onClick={() => setViewMode('listas')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'listas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Listas
          </button>
        </div>

        {viewMode === 'kanban' && (
          <div className="md:hidden relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={buscaMobile}
              onChange={(e) => setBuscaMobile(e.target.value)}
              placeholder="Buscar cliente, e-mail, pedido ou etapa..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        )}
      </div>

      {/* Área Principal + Painel Lateral Único */}
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full">
          {viewMode === 'calendario' && (
        <CalendarOrdersView
          pedidos={
            buscaAtiva
              ? pedidos.filter(
                  (p) =>
                    p.orderID.toLowerCase().includes(buscaAtiva) ||
                    p.nome.toLowerCase().includes(buscaAtiva) ||
                    p.email.toLowerCase().includes(buscaAtiva) ||
                    (p.etapaKanban || '').toLowerCase().includes(buscaAtiva)
                )
              : pedidos
          }
          googleCalendarConnected={googleCalendarConnected}
          onConectarGoogleAgenda={onConectarGoogleAgenda}
          onSelectPedido={(id) => setSelectedPedidoId(id)}
          onMoverDataPedido={(orderID, toDate) => {
            onAtualizarDatasPedido?.(orderID, { dataLivre: toDate });
          }}
        />
      )}

      {viewMode === 'financeiro' && (
        <FinanceView
          etapas={etapas}
          onSelectPedido={(id) => setSelectedPedidoId(id)}
          onMoverPedidoEtapa={(orderID, fromStage, toStage) =>
            handleSolicitarMovimentacao(orderID, fromStage, toStage)
          }
          pedidos={
            buscaAtiva
              ? pedidos.filter(
                  (p) =>
                    p.orderID.toLowerCase().includes(buscaAtiva) ||
                    p.nome.toLowerCase().includes(buscaAtiva) ||
                    p.email.toLowerCase().includes(buscaAtiva) ||
                    (p.etapaKanban || '').toLowerCase().includes(buscaAtiva)
                )
              : pedidos
          }
        />
      )}

      {viewMode === 'listas' && (
        <ListasView
          pedidos={
            buscaAtiva
              ? pedidos.filter(
                  (p) =>
                    p.orderID.toLowerCase().includes(buscaAtiva) ||
                    p.nome.toLowerCase().includes(buscaAtiva) ||
                    p.email.toLowerCase().includes(buscaAtiva) ||
                    (p.etapaKanban || '').toLowerCase().includes(buscaAtiva)
                )
              : pedidos
          }
          onIrParaCalendario={() => setViewMode('calendario')}
          onSelectPedido={(id) => setSelectedPedidoId(id)}
          onDeletarPedido={onDeletarPedido}
          onQualificarPedido={onQualificarPedido}
        />
      )}

      {viewMode === 'kanban' && (
        <>
          <div ref={kanbanScrollRef} className="w-full overflow-x-auto">
            <div className="flex gap-3 min-w-max">
              {etapas.map((etapa, etapaIdx) => {
                const q = buscaAtiva;
                const pedidosNaEtapa = pedidos.filter((p) => {
                  if ((p.etapaKanban || 'Orçamento') !== etapa.nome) return false;
                  if (!q) return true;
                  return (
                    p.orderID.toLowerCase().includes(q) ||
                    p.nome.toLowerCase().includes(q) ||
                    p.email.toLowerCase().includes(q) ||
                    etapa.nome.toLowerCase().includes(q)
                  );
                });
                const atalhosNaEtapa = pedidos.filter((p) => {
                  if ((p.etapaKanban || 'Orçamento') === etapa.nome) return false;
                  const temDataNaEtapa = p.etapaDatas?.some((ed) => ed.etapa === etapa.nome);
                  if (!temDataNaEtapa) return false;
                  if (!q) return true;
                  return (
                    p.orderID.toLowerCase().includes(q) ||
                    p.nome.toLowerCase().includes(q) ||
                    p.email.toLowerCase().includes(q) ||
                    etapa.nome.toLowerCase().includes(q)
                  );
                });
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
                    className={`w-72 px-2 py-2 flex flex-col h-[calc(100vh-1rem)] shrink-0 transition-colors ${isDragOver
                        ? 'bg-indigo-50/60 ring-2 ring-indigo-300 rounded-xl'
                        : 'bg-transparent'
                      }`}
                  >
                    {/* Stage Header */}
                    <div
                      onWheel={(e) => {
                        if (kanbanScrollRef.current && e.deltaY !== 0) {
                          e.preventDefault();
                          kanbanScrollRef.current.scrollLeft += e.deltaY;
                        }
                      }}
                      className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-xs uppercase tracking-tight">
                          {etapa.nome}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold font-mono text-[10px]">
                          {pedidosNaEtapa.length}
                        </span>
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPedidoId(null);
                            setSelectedColumnId(etapa.id);
                          }}
                          className="hidden md:inline-flex text-slate-400 hover:text-indigo-600 p-1 rounded hover:bg-indigo-50 cursor-pointer"
                          title="Configurações da Coluna"
                          aria-label={`Configurar coluna ${etapa.nome}`}
                        >
                          <Settings className="w-3.5 h-3.5" />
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
                              onClick={() => setSelectedPedidoId(p.orderID)}
                              className={`relative bg-white rounded-xl p-3.5 border shadow-xs space-y-2 text-xs transition-colors cursor-pointer ${selectedPedidoId === p.orderID
                                  ? 'border-indigo-500 ring-2 ring-indigo-200'
                                  : 'border-slate-200 hover:border-indigo-300'
                                } ${podeArrastar ? 'md:cursor-grab md:active:cursor-grabbing' : ''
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
                              <div className="flex justify-between items-start gap-2">
                                <span className="font-mono font-bold text-indigo-600 text-[11px]">
                                  {p.orderID}
                                </span>
                                {(() => {
                                  const dataEtapa = p.etapaDatas?.find((d) => d.etapa === etapa.nome)?.data;
                                  if (!dataEtapa) return null;
                                  const hoje = new Date();
                                  const hojeYmd = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
                                  const [ano, mes, dia] = dataEtapa.split('-').map(Number);
                                  const alvoMs = new Date(ano, (mes || 1) - 1, dia || 1).getTime();
                                  const diffDias = Math.round((alvoMs - hojeYmd) / (1000 * 60 * 60 * 24));
                                  const corClasse =
                                    diffDias > 0
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : diffDias === 0
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-rose-100 text-rose-700';
                                  return (
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${corClasse}`}>
                                      {`${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${ano}`}
                                    </span>
                                  );
                                })()}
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
                              <div
                                className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2"
                                onClick={(e) => e.stopPropagation()}
                              >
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

                      {/* Cards Filhos (Atalhos visuais de datas agendadas) */}
                      {atalhosNaEtapa.map((p) => {
                        const dataAgendada = p.etapaDatas?.find((ed) => ed.etapa === etapa.nome)?.data;
                        return (
                          <div
                            key={`atalho-${p.orderID}-${etapa.id}`}
                            draggable
                            onDragStart={() =>
                              setDraggedCard({
                                orderID: p.orderID,
                                fromStage: p.etapaKanban || 'Orçamento',
                              })
                            }
                            onDragEnd={() => {
                              setDraggedCard(null);
                              setDragOverStage(null);
                            }}
                            onClick={() => setSelectedPedidoId(p.orderID)}
                            style={p.cor ? { borderLeft: `4px solid ${p.cor}` } : undefined}
                            className="rounded-xl p-2.5 border-2 border-dashed border-slate-300 bg-white hover:border-indigo-300 transition-colors cursor-grab active:cursor-grabbing space-y-1 shadow-xs"
                            title="Atalho — clique para abrir ou arraste para mover o pedido pai"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[10px] font-bold text-indigo-600">
                                {p.orderID}
                              </span>
                              {dataAgendada && (
                                <span className="font-mono text-[10px] font-bold text-slate-500">
                                  {dataAgendada}
                                </span>
                              )}
                            </div>
                            <div className="font-bold text-slate-900 text-xs flex items-center gap-1">
                              {p.emoji && <span>{p.emoji}</span>}
                              <span className="truncate">{p.nome}</span>
                            </div>
                            <div className="font-mono text-[10px] text-slate-500">{p.orderID}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedColumnId && !selectedPedidoId && (() => {
        const col = etapas.find((e) => e.id === selectedColumnId);
        if (!col) return null;
        const fixa = isSystemColumn(col.nome);
        return (
          <aside className="hidden md:flex flex-col w-96 shrink-0 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Configurações da Coluna</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedColumnId(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block font-bold text-slate-700">Selecionar Coluna do Kanban</label>
              <select
                value={col.id}
                onChange={(e) => setSelectedColumnId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-slate-800"
              >
                {etapas.map((et) => (
                  <option key={et.id} value={et.id}>
                    {et.nome} {isSystemColumn(et.nome) ? '(Fixa do Sistema)' : '(Customizada)'}
                  </option>
                ))}
              </select>
            </div>

            {fixa ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                Esta é uma coluna fixa do sistema vinculada ao banco de dados. Não pode ser deletada nem ter sua ordem relativa invertida.
              </div>
            ) : (
              onRemoverEtapa && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCol(col)}
                  className="w-full px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir Coluna Customizada
                </button>
              )
            )}
          </aside>
        );
      })()}

      {confirmDeleteCol && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Excluir coluna "{confirmDeleteCol.nome}"?</h3>
            <p className="text-sm text-slate-600">
              Todos os cards desta coluna passarão automaticamente para a coluna imediatamente anterior neste momento.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteCol(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoverEtapa?.(confirmDeleteCol.id);
                  setConfirmDeleteCol(null);
                  setSelectedColumnId(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold cursor-pointer"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}

        </>
      )}
        </div>

        {selectedPedidoId && (() => {
          const pedidoSelecionado = pedidos.find((p) => p.orderID === selectedPedidoId);
          if (!pedidoSelecionado) return null;
          return (
            <KanbanCardDetailPanel
              pedido={pedidoSelecionado}
              etapas={etapas}
              onClose={() => setSelectedPedidoId(null)}
              onIrParaCalendario={() => setViewMode('calendario')}
              onIrParaFinanceiro={() => setViewMode('financeiro')}
              onDeletarPedido={onDeletarPedido}
              onQualificarPedido={onQualificarPedido}
              onAtualizarDatasPedido={onAtualizarDatasPedido}
            />
          );
        })()}
      </div>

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
        <dialog
          open
          className="fixed inset-0 z-50 m-auto rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 bg-white backdrop:bg-slate-900/60"
        >
          <form onSubmit={handleConfirmarMovimentacaoAdmin} className="space-y-4">
            <div className="flex items-center gap-3 text-indigo-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-lg text-slate-900">ATENÇÃO</h3>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Digite: <span className="font-mono text-indigo-600 select-all">MOVER</span>
              </label>
              <input
                type="text"
                autoFocus
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder="MOVER"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                disabled={confirmInput.trim().toUpperCase() !== 'MOVER'}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Confirmar Alteração
              </button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
};
