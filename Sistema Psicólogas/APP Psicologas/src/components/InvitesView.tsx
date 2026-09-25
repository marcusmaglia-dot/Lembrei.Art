import React, { useState } from 'react';
import { 
  Link, CheckCircle2, Clock, AlertCircle, GitBranch, Users, Copy, Check, Plus, 
  ChevronRight, Sparkles, XCircle, ShieldCheck, UserPlus, ArrowRight, ExternalLink, RefreshCw, 
  CornerDownRight, X, User, UserCheck, Filter
} from 'lucide-react';
import { InviteLink, PatientProfile, PersonRelationship } from '../types';

interface InvitesViewProps {
  invites: InviteLink[];
  patientProfiles: PatientProfile[];
  relationships?: PersonRelationship[];
  onOpenInviteModal: (patientId?: number) => void;
  onSimulateCompleteInvite?: (inviteId: string) => void;
  onCancelInvite?: (inviteId: string) => void;
  onOpenPatientProfile?: (patientNameOrId: string | number) => void;
  filterPatientId?: number | null;
  onClearPatientFilter?: () => void;
  originViewName?: string;
  onReturnToOrigin?: () => void;
}

export const InvitesView: React.FC<InvitesViewProps> = ({
  invites,
  patientProfiles,
  relationships = [],
  onOpenInviteModal,
  onSimulateCompleteInvite,
  onCancelInvite,
  onOpenPatientProfile,
  filterPatientId,
  onClearPatientFilter,
  originViewName,
  onReturnToOrigin,
}) => {
  const [statusFilter, setStatusFilter] = useState<'TODOS' | 'PENDENTE' | 'CONCLUIDO' | 'CANCELADO' | 'RAMIFICADO'>('TODOS');
  const [selectedTreeInvite, setSelectedTreeInvite] = useState<InviteLink | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [resentToastName, setResentToastName] = useState<string | null>(null);

  const filteredPatient = filterPatientId ? patientProfiles.find(p => p.id === filterPatientId) : null;

  // Filtro principal de convites
  const filteredInvites = invites.filter(inv => {
    if (filterPatientId && inv.patientId !== filterPatientId) return false;
    if (statusFilter === 'RAMIFICADO') {
      if (!inv.parentInviteId && (!inv.childInviteIds || inv.childInviteIds.length === 0)) return false;
    } else if (statusFilter !== 'TODOS' && inv.status !== statusFilter) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    if (a.status === 'PENDENTE' && b.status !== 'PENDENTE') return -1;
    if (a.status !== 'PENDENTE' && b.status === 'PENDENTE') return 1;
    return 0;
  });

  const totalInvites = invites.length;
  const pendingCount = invites.filter(i => i.status === 'PENDENTE').length;
  const completedCount = invites.filter(i => i.status === 'CONCLUIDO').length;
  const branchedCount = invites.filter(i => i.parentInviteId || (i.childInviteIds && i.childInviteIds.length > 0)).length;

  const handleCopyLink = (inv: InviteLink) => {
    navigator.clipboard.writeText(inv.url);
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Encontra a árvore completa a partir de um nó ou nó raiz
  const buildTreeForInvite = (targetInvite: InviteLink): InviteLink[] => {
    let root = targetInvite;
    while (root.parentInviteId) {
      const parent = invites.find(i => i.id === root.parentInviteId);
      if (parent) root = parent;
      else break;
    }

    const familyInvites: InviteLink[] = [];
    const collect = (node: InviteLink) => {
      familyInvites.push(node);
      const children = invites.filter(i => i.parentInviteId === node.id || (node.childInviteIds && node.childInviteIds.includes(i.id)));
      children.forEach(c => collect(c));
    };

    collect(root);
    return Array.from(new Set(familyInvites));
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 text-slate-800 p-4 overflow-y-auto pb-28">
      
      {/* BANNER DE RETORNO À TELA DE ORIGEM SE ESTIVER EM FLUXO SECUNDÁRIO */}
      {onReturnToOrigin && originViewName && (
        <div className="mb-3 p-3 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between gap-2 shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-900">
              Fluxo iniciado a partir de: <strong className="text-emerald-950 uppercase">{originViewName}</strong>
            </span>
          </div>
          <button
            onClick={onReturnToOrigin}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-xl transition cursor-pointer shadow-xs active:scale-95"
          >
            ← Voltar para {originViewName}
          </button>
        </div>
      )}

      {/* CABEÇALHO */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <h1 className="text-xl font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <span>CONVITES</span>
          <span className="text-xs bg-sky-100 text-sky-800 border border-sky-300 px-2.5 py-0.5 rounded-full font-mono font-bold" title="Pendentes">
            {pendingCount}
          </span>
        </h1>
      </div>

      {/* FILTRO POR PACIENTE ESPECÍFICO (QUANDO ACIONADO VIA CARD DO PACIENTE) */}
      {filteredPatient && (
        <div className="mt-3 p-3 bg-purple-100 border border-purple-300 rounded-2xl flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-purple-800 text-white rounded-xl font-bold">
              <User size={16} />
            </div>
            <div>
              <span className="text-[10px] text-purple-700 uppercase font-black block">Filtrando Paciente:</span>
              <span className="text-sm font-bold text-slate-900">{filteredPatient.patientName}</span>
            </div>
          </div>

          <button
            onClick={onClearPatientFilter}
            className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-xs"
          >
            <X size={14} />
            <span>Remover Filtro</span>
          </button>
        </div>
      )}

      {/* TOAST DE CONFIRMAÇÃO DE REENVIO */}
      {resentToastName && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white font-bold text-xs px-4 py-3 rounded-2xl shadow-2xl border border-emerald-400 flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={18} className="text-white shrink-0" />
          <div>
            <span className="block font-black uppercase text-[10px] text-emerald-200">Reenvio Solicitado</span>
            <span>Link de convite reenviado e copiado para {resentToastName}!</span>
          </div>
        </div>
      )}

      {/* LISTA SIMPLES DE RELATÓRIO COMO FILTROS CLICÁVEIS */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] text-slate-600 my-3 pb-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setStatusFilter('TODOS')}
          className={`px-2 py-1 rounded-lg transition cursor-pointer font-medium ${
            statusFilter === 'TODOS'
              ? 'bg-white text-slate-800 font-bold border border-slate-300 shadow-xs'
              : 'hover:bg-slate-200 text-slate-700'
          }`}
        >
          ENVIADOS: <strong className="text-slate-900 font-bold">{totalInvites}</strong>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('PENDENTE')}
          className={`px-2 py-1 rounded-lg transition cursor-pointer font-medium ${
            statusFilter === 'PENDENTE'
              ? 'bg-sky-50 text-sky-800 font-bold border border-sky-300 shadow-xs'
              : 'hover:bg-slate-200 text-sky-700'
          }`}
        >
          PENDENTES: <strong className="text-sky-700 font-bold">{pendingCount}</strong>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('CONCLUIDO')}
          className={`px-2 py-1 rounded-lg transition cursor-pointer font-medium ${
            statusFilter === 'CONCLUIDO'
              ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-300 shadow-xs'
              : 'hover:bg-slate-200 text-emerald-700'
          }`}
        >
          CONCLUÍDOS: <strong className="text-emerald-700 font-bold">{completedCount}</strong>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('RAMIFICADO')}
          className={`px-2 py-1 rounded-lg transition cursor-pointer font-medium ${
            statusFilter === 'RAMIFICADO'
              ? 'bg-cyan-50 text-cyan-800 font-bold border border-cyan-300 shadow-xs'
              : 'hover:bg-slate-200 text-cyan-700'
          }`}
        >
          RAMIFICADOS: <strong className="text-cyan-700 font-bold">{branchedCount}</strong>
        </button>

        {statusFilter !== 'TODOS' && (
          <button
            type="button"
            onClick={() => setStatusFilter('TODOS')}
            className="text-[10px] text-slate-500 hover:text-slate-900 underline ml-1 cursor-pointer"
          >
            (Ver todos)
          </button>
        )}
      </div>

      {/* LISTA DE CARDS DE CONVITES */}
      {filteredInvites.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 space-y-3 my-4 shadow-xs">
          <h3 className="text-sm font-black uppercase text-slate-700">Nenhum Convite Encontrado</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Envie links de cadastro seguro LGPD para pacientes, pais, responsáveis financeiros e supervisores.
          </p>
          <button
            onClick={() => onOpenInviteModal(filterPatientId || undefined)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
          >
            <Plus size={16} />
            <span>Criar Convite Agora</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInvites.map(inv => {
            const isPending = inv.status === 'PENDENTE';
            const isCompleted = inv.status === 'CONCLUIDO';
            const isCanceled = inv.status === 'CANCELADO';

            const hasParent = !!inv.parentInviteId;
            const hasChildren = inv.childInviteIds && inv.childInviteIds.length > 0;

            return (
              <div
                key={inv.id}
                className={`w-full rounded-2xl p-4 transition-all duration-300 flex flex-col justify-between space-y-3 relative shadow-xs border ${
                  isPending 
                    ? 'bg-white text-slate-800 border-sky-300 ring-1 ring-sky-200/60 hover:border-sky-400' 
                    : isCompleted 
                    ? 'bg-white text-slate-800 border-slate-200' 
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {/* TOPO E CONTEÚDO DO CARD */}
                <div className="space-y-2">
                  {/* INFO PRINCIPAL DO CONVIDADO */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 
                        onClick={() => {
                          if (isCompleted && onOpenPatientProfile) {
                            onOpenPatientProfile(inv.patientId || inv.completedByPersonName || inv.patientName || inv.recipientName || inv.id);
                          }
                        }}
                        className={`text-sm font-black uppercase tracking-wide transition ${
                          isCompleted && onOpenPatientProfile 
                            ? 'text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer flex items-center gap-1.5' 
                            : 'text-slate-900'
                        }`}
                        title={isCompleted ? "Clique para abrir o cadastro desta pessoa" : undefined}
                      >
                        <span>{inv.recipientName || 'CONVIDADO (Pendente)'}</span>
                        {isCompleted && <ExternalLink size={14} className="text-emerald-600 shrink-0" />}
                      </h3>
                      <span className="text-[11px] text-amber-800 font-bold uppercase shrink-0">
                        {inv.role || 'PACIENTE'}
                      </span>
                    </div>

                    {inv.patientName && (
                      <p className="text-[11px] text-purple-900 font-medium flex items-center gap-1">
                        <Users size={12} className="text-purple-700 shrink-0" />
                        <span>Paciente de referência: <strong className="text-slate-900 font-bold">{inv.patientName}</strong></span>
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-700 pt-0.5">
                      {inv.contactPhone && (
                        <span className="font-mono text-slate-800 font-medium">
                          📱 {inv.contactPhone}
                        </span>
                      )}
                      {inv.contactEmail && (
                        <span className="font-mono text-slate-800 font-medium">
                          ✉️ {inv.contactEmail}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* DATAS E OBSERVAÇÕES (LISTA SIMPLES SEM MOLDURAS) */}
                  <div className="text-xs space-y-1 pt-1.5 border-t border-slate-200/80">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Enviado em:</span>
                      <span className="text-slate-800 font-medium">{inv.createdAt}</span>
                    </div>
                    {inv.completedAt && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Concluído em:</span>
                        <span className="text-emerald-700 font-semibold">{inv.completedAt}</span>
                      </div>
                    )}
                    {inv.referral && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Indicação:</span>
                        <span className="text-slate-800">{inv.referral}</span>
                      </div>
                    )}
                    {inv.proposedDate && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Proposta:</span>
                        <span className="text-slate-800">{inv.proposedDate}</span>
                      </div>
                    )}
                  </div>

                  {/* INDICADOR DE LINKS FILHOS GERADOS */}
                  {hasChildren && (
                    <div className="pt-1 flex items-center gap-2 text-[11px] text-cyan-800">
                      <GitBranch size={14} className="text-cyan-600 shrink-0" />
                      <span>
                        Gerou <strong className="text-cyan-950 font-bold">{inv.childInviteIds?.length} novo(s) link(s) associado(s)</strong> (Mãe, Avó, etc).
                      </span>
                    </div>
                  )}
                </div>

                {/* BOTÕES DE AÇÃO DO CARD (Apenas se pendente) */}
                {!isCompleted && (
                  <div className="pt-2 border-t border-slate-200/80 flex items-center gap-2">
                    {/* BOTÃO COPIAR LINK */}
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(inv.url);
                        setCopiedId(inv.id);
                        setTimeout(() => setCopiedId(null), 2500);
                      }}
                      className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs uppercase rounded-xl transition cursor-pointer flex items-center gap-1.5 shrink-0 active:scale-95"
                      title="Copiar Link para Área de Transferência"
                    >
                      {copiedId === inv.id ? (
                        <>
                          <Check size={14} className="text-emerald-600 shrink-0" />
                          <span className="text-emerald-700 font-black">Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} className="text-amber-700 shrink-0" />
                          <span className="text-slate-800">Copiar Link</span>
                        </>
                      )}
                    </button>

                    {/* REENVIAR */}
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(inv.url);
                        setResentToastName(inv.recipientName || 'Convidado');
                        setTimeout(() => setResentToastName(null), 3500);
                      }}
                      className="flex-1 py-2 px-3 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-sm active:scale-98"
                    >
                      <RefreshCw size={14} />
                      <span>Reenviar</span>
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* MODAL / DRAWER DA ÁRVORE HISTÓRICA DE LINKS ASSOCIADOS */}
      {selectedTreeInvite && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-purple-700 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative space-y-5 my-8">
            
            {/* CABEÇALHO MODAL ÁRVORE */}
            <div className="flex items-center justify-between border-b border-purple-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-purple-900 text-amber-400 rounded-xl border border-purple-700">
                  <GitBranch size={22} />
                </div>
                <div>
                  <h2 className="text-base font-black text-white uppercase tracking-wider">
                    Árvore Histórica de Links Associados
                  </h2>
                  <p className="text-[11px] text-purple-200">
                    Genealogia de convites enviados e ramificações por vínculo familiar/LGPD
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedTreeInvite(null)}
                className="p-1.5 text-gray-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* CONTEÚDO VISUAL DA ÁRVORE */}
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <div className="p-3 bg-purple-950/40 border border-purple-800/80 rounded-2xl text-xs text-purple-200 flex items-center gap-2">
                <ShieldCheck size={18} className="text-amber-400 shrink-0" />
                <span>
                  Cada convite aceito garante conformidade com a LGPD e permite que o recebedor envie novos links para parentes (Mãe, Avós, Responsáveis).
                </span>
              </div>

              {/* LISTAGEM HIERÁRQUICA DA ÁRVORE */}
              <div className="space-y-3">
                {buildTreeForInvite(selectedTreeInvite).map((node, index) => {
                  const isNodePending = node.status === 'PENDENTE';
                  const isNodeCompleted = node.status === 'CONCLUIDO';
                  const isRoot = !node.parentInviteId;

                  return (
                    <div
                      key={node.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isRoot 
                          ? 'bg-purple-950/80 border-purple-600 shadow-md' 
                          : 'bg-slate-950/80 border-slate-800 ml-4 sm:ml-8 relative'
                      }`}
                    >
                      {/* CONECTADOR VISUAL DA ÁRVORE */}
                      {!isRoot && (
                        <div className="absolute -left-4 sm:-left-6 top-1/2 -translate-y-1/2 text-purple-500 font-bold">
                          └──
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-white uppercase">
                              {node.recipientName || 'CONVIDADO'}
                            </span>
                            <span className="text-[10px] bg-purple-900 text-amber-300 font-bold px-2 py-0.5 rounded">
                              {node.role}
                            </span>
                            {isRoot && (
                              <span className="text-[9px] bg-amber-400 text-purple-950 font-black uppercase px-1.5 py-0.5 rounded">
                                Link Raiz Origem
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-gray-400 mt-1 flex flex-wrap gap-2">
                            <span>Código: <strong className="text-purple-300 font-mono">#{node.code}</strong></span>
                            {node.contactPhone && <span>📱 {node.contactPhone}</span>}
                            {node.contactEmail && <span>✉️ {node.contactEmail}</span>}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                            isNodePending 
                              ? 'bg-amber-950 text-amber-300 border-amber-600' 
                              : isNodeCompleted 
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-600' 
                              : 'bg-slate-800 text-gray-400 border-slate-700'
                          }`}>
                            {node.status}
                          </span>

                          {isNodePending && (
                            <button
                              onClick={() => {
                                onSimulateCompleteInvite(node.id);
                              }}
                              className="px-2.5 py-1 bg-amber-400 text-purple-950 text-[10px] font-black uppercase rounded-lg hover:bg-amber-300 cursor-pointer"
                            >
                              Concluir
                            </button>
                          )}
                        </div>
                      </div>

                      {/* DATA DE CRIAÇÃO E CONCLUSÃO */}
                      <div className="mt-2 pt-2 border-t border-purple-900/40 text-[10px] text-gray-400 flex items-center justify-between">
                        <span>Enviado: {node.createdAt}</span>
                        {node.completedAt && (
                          <span className="text-emerald-400">Concluído: {node.completedAt}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BOTAO DE FECHAR */}
            <div className="pt-2 border-t border-purple-800 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTreeInvite(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl transition cursor-pointer"
              >
                Fechar Árvore
              </button>
            </div>

          </div>
        </div>
      )}

      {/* BOTÃO FLUTUANTE ADICIONAR CONVITE (+) */}
      <button
        type="button"
        onClick={() => onOpenInviteModal(filterPatientId || undefined)}
        className="fixed bottom-20 right-5 md:bottom-8 md:right-8 z-50 p-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full shadow-2xl transition active:scale-95 flex items-center justify-center cursor-pointer border-2 border-emerald-400 hover:shadow-emerald-900/50"
        title="Convidar Pessoa"
      >
        <Plus size={26} />
      </button>

    </div>
  );
};
