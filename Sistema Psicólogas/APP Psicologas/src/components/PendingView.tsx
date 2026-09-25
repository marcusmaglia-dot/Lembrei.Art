import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, Clock, Calendar, Send, DollarSign, FileText, Check, X, 
  Sparkles, UserPlus, RefreshCw, AlertTriangle
} from 'lucide-react';
import { Session, Receipt, PatientRecord, InviteLink, PatientProfile, ViewMode } from '../types';
import { getShiftColorClass } from '../lib/agendaUtils';

interface PendingViewProps {
  sessions: Session[];
  receipts: Receipt[];
  patientRecords: PatientRecord[];
  invites: InviteLink[];
  patientProfiles?: PatientProfile[];
  onPresenceChange: (id: number, status: 'compareceu' | 'faltou', charged?: boolean) => void;
  onValidateProposal?: (id: number) => void;
  onInvalidateProposal?: (id: number) => void;
  onValidateReceipt?: (id: number) => void;
  onRejectReceipt?: (id: number) => void;
  onValidateRecord?: (id: number) => void;
  onSimulateCompleteInvite?: (inviteId: string) => void;
  onCancelInvite?: (inviteId: string) => void;
  onOpenPatientProfile?: (patientName: string) => void;
  onNavigateWithOrigin?: (targetView: ViewMode) => void;
  onOpenRescheduleModal?: (session: Session) => void;
  onResendProposal?: (sessionId: number) => void;
  searchQuery?: string;
}

export const PendingView: React.FC<PendingViewProps> = ({
  sessions,
  receipts,
  patientRecords,
  invites,
  patientProfiles = [],
  onPresenceChange,
  onValidateProposal,
  onInvalidateProposal,
  onValidateReceipt,
  onRejectReceipt,
  onValidateRecord,
  onSimulateCompleteInvite,
  onCancelInvite,
  onOpenPatientProfile,
  onNavigateWithOrigin,
  onOpenRescheduleModal,
  onResendProposal,
  searchQuery = '',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeSectionName, setActiveSectionName] = useState<string>('AGENDA');

  // Mapa de estado de expansão/minimização manual dos cards (key -> boolean)
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  const toggleExpand = (cardKey: string, currentIsExpanded: boolean) => {
    setExpandedMap(prev => ({
      ...prev,
      [cardKey]: !currentIsExpanded
    }));
  };

  const collapseCard = (cardKey: string) => {
    setExpandedMap(prev => ({
      ...prev,
      [cardKey]: false
    }));
  };

  const query = searchQuery.toLowerCase().trim();

  const filterByQuery = (nameOrDesc: string) => {
    if (!query) return true;
    return nameOrDesc.toLowerCase().includes(query);
  };

  // 1. AGENDA
  const allAgenda = sessions.filter(s => s.bookingStatus === 'PENDENTE_VALIDACAO' || s.bookingStatus === 'VALIDADO' || s.bookingStatus === 'INVALIDADO');
  const filteredAgenda = allAgenda.filter(s => filterByQuery(s.patientName) || filterByQuery(s.time));

  // 2. PRESENÇAS
  const allPresencas = sessions.filter(s => s.bookingStatus !== 'PENDENTE_VALIDACAO');
  const filteredPresencas = allPresencas.filter(s => filterByQuery(s.patientName) || filterByQuery(s.time));

  // 3. FINANCEIRO
  const filteredFinanceiro = receipts.filter(r => filterByQuery(r.cleanName || '') || filterByQuery(r.memo || ''));

  // 4. PRONTUÁRIOS
  const filteredProntuarios = patientRecords.filter(p => filterByQuery(p.patientName));

  // 5. CONVITES (Os últimos a aparecer na lista)
  const filteredConvites = invites.filter(i => filterByQuery(i.recipientName || '') || filterByQuery(i.patientName || ''));

  const pendingAgendaCount = filteredAgenda.filter(s => s.bookingStatus === 'PENDENTE_VALIDACAO').length;
  const pendingPresencasCount = filteredPresencas.filter(s => s.status === 'aguardando').length;
  const pendingFinanceiroCount = filteredFinanceiro.filter(r => r.status === 'pendente').length;
  const pendingProntuariosCount = filteredProntuarios.filter(p => !p.isValidated).length;
  const pendingConvitesCount = filteredConvites.filter(i => i.status === 'PENDENTE').length;

  const totalPending = pendingAgendaCount + pendingPresencasCount + pendingFinanceiroCount + pendingProntuariosCount + pendingConvitesCount;

  // Handler de Scroll para atualizar a Tarja Flutuante Colada ao Topo
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const containerTop = scrollContainerRef.current.getBoundingClientRect().top;

    const sections = [
      { id: 'sec-agenda', name: 'AGENDA' },
      { id: 'sec-presencas', name: 'PRESENÇAS' },
      { id: 'sec-financeiro', name: 'RECEITAS E DESPESAS' },
      { id: 'sec-prontuarios', name: 'PRONTUÁRIOS' },
      { id: 'sec-convites', name: 'CONVITES' },
    ];

    for (let i = sections.length - 1; i >= 0; i--) {
      const el = document.getElementById(sections[i].id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top - containerTop <= 150) {
          setActiveSectionName(sections[i].name);
          break;
        }
      }
    }
  };

  return (
    <div 
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="h-full pb-36 overflow-y-auto px-4 pt-0 select-none relative bg-slate-100"
    >
      
      {/* BARRINHA CINZA COM O NOME DA SESSÃO FLUTUANTE NO TOPO AO ROLAR */}
      <div className="sticky top-1 z-40 flex justify-center py-1 pointer-events-none">
        <div className="px-3.5 py-1 bg-slate-700 border border-slate-600 shadow-xs rounded-xl inline-flex items-center justify-center text-center w-fit pointer-events-auto">
          <span className="text-white text-[11px] font-black uppercase tracking-wider">
            {activeSectionName}
          </span>
        </div>
      </div>

      {/* ESTADO VAZIO: TUDO EM DIA */}
      {totalPending === 0 && (
        <div className="bg-white border border-emerald-200 rounded-3xl p-8 text-center my-6 shadow-xs space-y-3 animate-in fade-in zoom-in-95">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 size={36} />
          </div>
          <h3 className="text-base font-black text-slate-900 uppercase">Tudo em Dia!</h3>
          <p className="text-xs text-slate-600 max-w-xs mx-auto font-medium">
            Não existem ações pendentes no momento.
          </p>
        </div>
      )}

      <div className="space-y-6 pt-3">

        {/* 1° LUGAR: VALIDAR AGENDA */}
        <div id="sec-agenda" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
              <Calendar size={14} className="text-[#00BFFF]" />
              Validar Agenda ({pendingAgendaCount} pendente{pendingAgendaCount !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredAgenda.map(s => {
              const cardKey = `agenda-${s.id}`;
              const isPending = s.bookingStatus === 'PENDENTE_VALIDACAO';
              const explicitState = expandedMap[cardKey];
              const isExpanded = explicitState !== undefined ? explicitState : isPending;

              if (!isExpanded) {
                // CARD MINIMIZADO AGENDA:
                // Título: "DIA E HORÁRIO com ícone presencial e online"
                // Subtítulo: nome do paciente agendado
                return (
                  <div 
                    key={cardKey}
                    onClick={() => toggleExpand(cardKey, false)}
                    className="bg-white hover:bg-sky-50/50 p-3.5 rounded-2xl border-2 border-sky-200 flex items-center justify-between shadow-xs transition cursor-pointer"
                    title="Toque para reexpandir a proposta de horário"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-black uppercase text-slate-900 block flex items-center gap-1.5">
                        <Calendar size={13} className="text-[#00BFFF] shrink-0" />
                        <span className="truncate">{s.date || 'Data'} às {s.time} • {s.type}</span>
                      </span>
                      <span 
                        onClick={(e) => {
                          if (onOpenPatientProfile) {
                            e.stopPropagation();
                            onOpenPatientProfile(s.patientName);
                          }
                        }}
                        className="text-xs font-bold text-slate-500 uppercase truncate block mt-0.5 hover:text-purple-600 underline cursor-pointer"
                      >
                        {s.patientName}
                      </span>
                    </div>

                    <div className="shrink-0 ml-3">
                      {s.bookingStatus === 'VALIDADO' ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Horário Confirmado">
                          <Check size={18} strokeWidth={3} />
                        </div>
                      ) : s.bookingStatus === 'INVALIDADO' || s.patientChoiceStatus === 'psicologo_recusou' || s.patientChoiceStatus === 'paciente_recusou' ? (
                        <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs" title="Horário Recusado - Necessário propor novo horário">
                          <X size={18} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-xs" title="Aguardando Validação">
                          <Clock size={16} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // CARD EXPANDIDO AGENDA COM DEGRADÊ TEMPORAL DE CORES POR TROCA DE TURNO
              const colors = getShiftColorClass(s.shiftsElapsed || 0);
              const isConflict = s.proposalOrigin === 'choque_agenda_google';
              const isRefused = s.patientChoiceStatus === 'paciente_recusou' || s.patientChoiceStatus === 'psicologo_recusou' || s.bookingStatus === 'INVALIDADO';

              return (
                <div 
                  key={cardKey}
                  className={`p-3.5 rounded-2xl border-2 transition shadow-xs space-y-2.5 ${
                    isRefused
                      ? 'border-2 border-rose-500 bg-rose-50/90 text-rose-950 font-medium'
                      : `border ${colors.bg} ${colors.border} ${colors.text}`
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span 
                        onClick={() => onOpenPatientProfile?.(s.patientName)}
                        className="text-xs font-black uppercase tracking-tight hover:underline cursor-pointer"
                      >
                        {s.patientName}
                      </span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${colors.badgeBg} ${colors.badgeText}`}>
                        {colors.name}
                      </span>
                      {isConflict && !isRefused && (
                        <span className="text-[9px] font-black uppercase bg-rose-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                          <AlertTriangle size={10} />
                          <span>CHOQUE GOOGLE AGENDA</span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenPatientProfile?.(s.patientName)}
                      className="text-[9px] font-black uppercase bg-white/80 hover:bg-white text-slate-700 px-2 py-1 rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      Ficha do Paciente
                    </button>
                  </div>

                  <div className="text-xs font-semibold space-y-1">
                    <p>
                      <span className="font-bold">Agendamento:</span> {s.date || 'Data a definir'} às {s.time} ({s.type})
                    </p>
                    
                    <p className="text-[11px]">
                      <span className="font-bold">Status:</span>{' '}
                      <span className={`text-[10px] ${isRefused ? 'text-rose-800 font-extrabold not-italic' : 'italic font-bold'}`}>
                        ({s.patientChoiceStatus === 'paciente_escolheu'
                          ? 'Paciente escolheu este horário'
                          : isRefused
                          ? (s.patientChoiceStatus === 'psicologo_recusou' || s.bookingStatus === 'INVALIDADO'
                            ? 'Recusado pelo Psicólogo - Propor novo horário'
                            : 'Recusado pelo Paciente - Propor novo horário')
                          : (s.patientChoiceStatus === 'aguardando_paciente' || s.proposalOrigin === 'remarcacao_psicologo')
                          ? 'Enviado ao Paciente'
                          : s.proposalOrigin === 'novo_paciente_convite' 
                          ? 'Novo Paciente via Convite LGPD' 
                          : isConflict 
                          ? (s.conflictReason || 'Choque com evento pessoal no Google Agenda')
                          : 'Enviado ao Paciente'})
                      </span>
                    </p>

                    {(s.notes || s.description) && (
                      <p className="text-[10px] italic bg-white/70 p-1.5 rounded-lg border border-slate-200/80">
                        "{s.notes || s.description}"
                      </p>
                    )}
                  </div>

                  {/* BOTÕES DE AÇÃO */}
                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-200/60 flex-wrap">
                    {colors.showResendButton && onResendProposal && !isRefused && (
                      <button
                        type="button"
                        onClick={() => onResendProposal(s.id)}
                        className="px-2.5 py-1.5 bg-[#00BFFF] hover:bg-cyan-400 text-slate-950 font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 cursor-pointer shadow-2xs active:scale-95"
                        title="Reenviar link de propostas ao paciente"
                      >
                        <RefreshCw size={12} />
                        <span>REENVIAR</span>
                      </button>
                    )}

                    {onOpenRescheduleModal && s.patientChoiceStatus !== 'paciente_escolheu' && (
                      <button
                        type="button"
                        onClick={() => onOpenRescheduleModal(s)}
                        className={`px-3 py-1.5 font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 cursor-pointer shadow-2xs active:scale-95 ${
                          isRefused
                            ? 'bg-rose-700 hover:bg-rose-800 text-white shadow-md animate-pulse'
                            : 'bg-purple-700 hover:bg-purple-800 text-white'
                        }`}
                        title="Abrir tela (Passo 2) para propor horários ao paciente"
                      >
                        <Clock size={13} />
                        <span>{isRefused ? 'PROPOR NOVO HORÁRIO' : 'PROPOR HORÁRIOS'}</span>
                      </button>
                    )}

                    {!isRefused && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onInvalidateProposal?.(s.id);
                          }}
                          className="px-2.5 py-1.5 bg-white/80 hover:bg-rose-100 text-rose-700 font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 cursor-pointer border border-rose-200 active:scale-95"
                        >
                          <X size={12} />
                          <span>REJEITAR</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onValidateProposal?.(s.id);
                            collapseCard(cardKey);
                          }}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 cursor-pointer shadow-2xs active:scale-95"
                        >
                          <Check size={12} />
                          <span>APROVAR</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>


        {/* 2° LUGAR: VALIDAR PRESENÇAS */}
        <div id="sec-presencas" className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
              <Clock size={14} className="text-purple-600" />
              Validar Presenças ({pendingPresencasCount} pendente{pendingPresencasCount !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredPresencas.map(s => {
              const cardKey = `presence-${s.id}`;
              const isPending = s.status === 'aguardando';
              const explicitState = expandedMap[cardKey];
              const isExpanded = explicitState !== undefined ? explicitState : isPending;

              if (!isExpanded) {
                // CARD MINIMIZADO PRESENÇAS (IDÊNTICO À TELA 2/10)
                return (
                  <div 
                    key={cardKey}
                    onClick={() => toggleExpand(cardKey, false)}
                    className="bg-white hover:bg-purple-50/50 p-3.5 rounded-2xl border-2 border-purple-200 flex items-center justify-between shadow-xs transition cursor-pointer"
                    title="Toque para reexpandir a consulta"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-extrabold uppercase text-[#6B21A8] block">
                        {s.time} • {s.type}
                      </span>
                      <span 
                        onClick={(e) => {
                          if (onOpenPatientProfile) {
                            e.stopPropagation();
                            onOpenPatientProfile(s.patientName);
                          }
                        }}
                        className="text-sm font-black text-gray-900 uppercase truncate block hover:text-purple-600 underline decoration-purple-400 decoration-2 underline-offset-2 transition"
                      >
                        {s.patientName}
                      </span>
                    </div>

                    <div className="shrink-0 ml-3">
                      {s.status === 'compareceu' ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Compareceu">
                          <Check size={18} strokeWidth={3} />
                        </div>
                      ) : s.status === 'faltou' ? (
                        <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs relative" title="Ausente">
                          <X size={18} strokeWidth={3} />
                          {s.charged && (
                            <span className="absolute -top-1 -left-1 bg-emerald-500 text-white text-[8px] font-black rounded-full w-4 h-4 flex items-center justify-center border border-white shadow-xs">
                              $
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-xs" title="Pendente">
                          <Clock size={16} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // CARD EXPANDIDO PRESENÇAS
              return (
                <div 
                  key={cardKey}
                  className="bg-white text-slate-800 border-2 border-sky-300 rounded-3xl p-4 shadow-xs relative overflow-hidden transition-all"
                >
                  <div className="flex items-center justify-end mb-2">
                    <div className="inline-flex items-center gap-1 bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border border-sky-200">
                      <span>{s.time} • {s.type}</span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <h3 
                      onClick={() => onOpenPatientProfile?.(s.patientName)}
                      className="text-lg font-black uppercase tracking-tight text-slate-900 hover:text-[#6B21A8] hover:underline cursor-pointer transition"
                    >
                      {s.patientName}
                    </h3>
                  </div>

                  <div className="flex items-center justify-end pt-2.5 border-t border-sky-100 px-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onPresenceChange(s.id, 'faltou');
                          collapseCard(cardKey);
                        }}
                        title="Marcar Ausente"
                        className="px-3 py-1.5 rounded-full flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 active:scale-95 transition shadow-xs font-black text-xs uppercase"
                      >
                        <X size={16} strokeWidth={3} />
                        <span>Ausente</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onPresenceChange(s.id, 'compareceu');
                          collapseCard(cardKey);
                        }}
                        title="Marcar Compareceu"
                        className="px-3.5 py-1.5 rounded-full flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 transition shadow-xs font-black text-xs uppercase"
                      >
                        <Check size={16} strokeWidth={3} />
                        <span>Compareceu</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>


        {/* 3° LUGAR: VALIDAR FINANCEIRO */}
        <div id="sec-financeiro" className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <DollarSign size={14} className="text-amber-600" />
              Validar Financeiro ({pendingFinanceiroCount} pendente{pendingFinanceiroCount !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredFinanceiro.map(r => {
              const cardKey = `financeiro-${r.id}`;
              const isPending = r.status === 'pendente';
              const explicitState = expandedMap[cardKey];
              const isExpanded = explicitState !== undefined ? explicitState : isPending;

              if (!isExpanded) {
                // CARD MINIMIZADO FINANCEIRO:
                // Título: Mantém o mesmo que tem agora (cleanName ou memo)
                // Subtítulo: valor
                return (
                  <div 
                    key={cardKey}
                    onClick={() => toggleExpand(cardKey, false)}
                    className="bg-white hover:bg-amber-50/50 p-3.5 rounded-2xl border-2 border-amber-200 flex items-center justify-between shadow-xs transition cursor-pointer"
                    title="Toque para reexpandir o lançamento"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-black text-slate-900 uppercase truncate block">
                        {r.cleanName || r.memo}
                      </span>
                      <span className={`text-xs font-bold font-mono block mt-0.5 ${r.tipo === 'credito' ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {r.tipo === 'credito' ? '+' : '-'} R$ {r.valor.toFixed(2)}
                      </span>
                    </div>

                    <div className="shrink-0 ml-3">
                      {r.status === 'validado' ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Validado">
                          <Check size={18} strokeWidth={3} />
                        </div>
                      ) : r.status === 'rejeitado' ? (
                        <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs" title="Rejeitado">
                          <X size={18} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs" title="Pendente de Validação">
                          <DollarSign size={16} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // CARD EXPANDIDO FINANCEIRO
              return (
                <div 
                  key={cardKey}
                  className="bg-white border-2 border-amber-300 rounded-3xl p-4 shadow-xs text-slate-800 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <DollarSign size={11} /> Financeiro
                    </span>

                    <span className={`text-sm font-black font-mono ${r.tipo === 'credito' ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {r.tipo === 'credito' ? '+' : '-'} R$ {r.valor.toFixed(2)}
                    </span>
                  </div>

                  <div className="mb-3">
                    <h3 className="text-sm font-black text-slate-900 uppercase">
                      {r.cleanName || r.memo}
                    </h3>
                    <p className="text-[11px] text-slate-500 font-mono line-clamp-1 mt-0.5">
                      {r.memo}
                    </p>
                    
                    {(!r.cleanName || r.cleanName.toLowerCase().includes('não identificado') || r.cleanName.toLowerCase().includes('desconhecido')) && (
                      <button
                        type="button"
                        onClick={() => onNavigateWithOrigin?.('patients')}
                        className="mt-2 text-[10px] font-black uppercase bg-purple-50 text-[#6B21A8] hover:bg-purple-100 px-2.5 py-1 rounded-xl border border-purple-200 flex items-center gap-1 transition"
                      >
                        <UserPlus size={12} /> Vincular / Enviar Convite
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        onRejectReceipt?.(r.id);
                        collapseCard(cardKey);
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1 active:scale-95 transition"
                    >
                      <X size={14} /> Rejeitar
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onValidateReceipt?.(r.id);
                        collapseCard(cardKey);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 shadow-xs active:scale-95 transition"
                    >
                      <Check size={14} strokeWidth={3} /> Validar Lançamento
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>


        {/* 4° LUGAR: VALIDAR PRONTUÁRIOS */}
        <div id="sec-prontuarios" className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
              <FileText size={14} className="text-indigo-600" />
              Validar Prontuários ({pendingProntuariosCount} pendente{pendingProntuariosCount !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredProntuarios.map(p => {
              const cardKey = `prontuario-${p.id}`;
              const isPending = !p.isValidated;
              const explicitState = expandedMap[cardKey];
              const isExpanded = explicitState !== undefined ? explicitState : isPending;

              if (!isExpanded) {
                // CARD MINIMIZADO PRONTUÁRIOS:
                // Título: Nome Paciente
                // Subtítulo: Data da sessão
                return (
                  <div 
                    key={cardKey}
                    onClick={() => toggleExpand(cardKey, false)}
                    className="bg-white hover:bg-indigo-50/50 p-3.5 rounded-2xl border-2 border-indigo-200 flex items-center justify-between shadow-xs transition cursor-pointer"
                    title="Toque para reexpandir a evolução clínica"
                  >
                    <div className="min-w-0 flex-1">
                      <span 
                        onClick={(e) => {
                          if (onOpenPatientProfile) {
                            e.stopPropagation();
                            onOpenPatientProfile(p.patientName);
                          }
                        }}
                        className="text-sm font-black text-slate-900 uppercase truncate block hover:text-indigo-600 underline cursor-pointer transition"
                      >
                        {p.patientName}
                      </span>
                      <span className="text-xs font-medium text-slate-500 block mt-0.5">
                        Sessão de {p.sessionDate}
                      </span>
                    </div>

                    <div className="shrink-0 ml-3">
                      {p.isValidated ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Evolução Validada">
                          <Check size={18} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-xs" title="Pendente de Validação">
                          <FileText size={16} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // CARD EXPANDIDO PRONTUÁRIOS
              return (
                <div 
                  key={cardKey}
                  className="bg-white border-2 border-indigo-300 rounded-3xl p-4 shadow-xs text-slate-800 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-indigo-100 text-indigo-900 border border-indigo-200 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <FileText size={11} /> Prontuários
                    </span>

                    <span className="text-[10px] font-bold text-slate-500">
                      Sessão de {p.sessionDate}
                    </span>
                  </div>

                  <div className="mb-3">
                    <h3 
                      onClick={() => onOpenPatientProfile?.(p.patientName)}
                      className="text-base font-black text-slate-900 uppercase hover:text-[#6B21A8] hover:underline cursor-pointer"
                    >
                      {p.patientName}
                    </h3>
                    
                    {p.notes && p.notes.length > 0 && (
                      <div className="bg-slate-50 p-2.5 rounded-2xl text-xs text-slate-700 mt-1.5 border border-slate-100 space-y-1">
                        {p.notes.map((note, idx) => (
                          <p key={idx} className="line-clamp-2">• {note}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        onValidateRecord?.(p.id);
                        collapseCard(cardKey);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 shadow-xs active:scale-95 transition"
                    >
                      <Check size={14} strokeWidth={3} /> Validar Evolução
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>


        {/* 5° LUGAR: VALIDAR CONVITES (Os cartões de convites são os últimos a aparecer na lista) */}
        <div id="sec-convites" className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
              <Send size={14} className="text-purple-600" />
              Validar Convites ({pendingConvitesCount} pendente{pendingConvitesCount !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredConvites.map(inv => {
              const cardKey = `invite-${inv.id}`;
              const isPending = inv.status === 'PENDENTE';
              const explicitState = expandedMap[cardKey];
              const isExpanded = explicitState !== undefined ? explicitState : isPending;

              if (!isExpanded) {
                // CARD MINIMIZADO CONVITES:
                // Título: Nome da pessoa a ser convidada
                // Sem subtítulo
                // Círculo verde com ícone do aviãozinho (Send) quando concluído/reenviado; X vermelho quando cancelado
                return (
                  <div 
                    key={cardKey}
                    onClick={() => toggleExpand(cardKey, false)}
                    className="bg-white hover:bg-purple-50/50 p-3.5 rounded-2xl border-2 border-purple-200 flex items-center justify-between shadow-xs transition cursor-pointer"
                    title="Toque para reexpandir o convite"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-black text-slate-900 uppercase truncate block">
                        {inv.recipientName || 'CONVIDADO'}
                      </span>
                    </div>

                    <div className="shrink-0 ml-3">
                      {inv.status === 'CONCLUIDO' ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Convite Reenviado / Concluído">
                          <Send size={15} className="ml-0.5" />
                        </div>
                      ) : inv.status === 'CANCELADO' ? (
                        <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs" title="Convite Cancelado">
                          <X size={18} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shadow-xs" title="Convite Pendente">
                          <Send size={15} className="ml-0.5" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // CARD EXPANDIDO CONVITES
              return (
                <div 
                  key={cardKey}
                  className="bg-white border-2 border-purple-200 rounded-3xl p-4 shadow-xs text-slate-800 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-purple-100 text-[#6B21A8] border border-purple-200 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Send size={11} /> Convites
                    </span>

                    <span className="text-[9px] font-black uppercase text-purple-700 font-mono">
                      {inv.code}
                    </span>
                  </div>

                  <div className="mb-3">
                    <h3 className="text-base font-black text-slate-900 uppercase">
                      {inv.recipientName || 'CONVIDADO SEM NOME'}
                    </h3>
                    <p className="text-xs font-bold text-purple-900">
                      Função: {inv.role} • Paciente: <span className="uppercase">{inv.patientName || 'Não Informado'}</span>
                    </p>
                    {inv.contactPhone && (
                      <p className="text-[11px] text-slate-500 mt-0.5">Contato: {inv.contactPhone}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-purple-100">
                    <button
                      type="button"
                      onClick={() => {
                        onCancelInvite?.(inv.id);
                        collapseCard(cardKey);
                      }}
                      className="text-xs font-bold text-rose-600 hover:underline px-1"
                    >
                      Cancelar Convite
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSimulateCompleteInvite?.(inv.id);
                        collapseCard(cardKey);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 shadow-xs active:scale-95 transition"
                    >
                      <Send size={14} /> Reenviar Convite
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
