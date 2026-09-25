import React, { useState, useEffect } from 'react';
import { 
  X, Calendar, Clock, CheckCircle2, AlertTriangle, Send, RefreshCw, 
  Lock, ArrowRight, ShieldAlert, Sparkles, Copy, Check, MessageSquare, Eraser
} from 'lucide-react';
import { Session, ProposedSlot } from '../types';
import { CalendarView } from './CalendarView';

interface RescheduleProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session | null;
  sessions?: Session[];
  initialMode?: 'passo2_psicologo' | 'passo3_paciente' | 'simuladores';
  onSendProposals: (sessionId: number, slots: ProposedSlot[]) => void;
  onSimulatePatientChoice: (sessionId: number, slot: ProposedSlot) => void;
  onPatientRefuse?: (sessionId: number) => void;
  onSimulateGoogleConflict?: (sessionId: number) => void;
  onAdvanceShift?: (sessionId: number) => void;
  onResendProposalToPatient?: (sessionId: number) => void;
}

export const RescheduleProposalModal: React.FC<RescheduleProposalModalProps> = ({
  isOpen,
  onClose,
  session,
  sessions = [],
  initialMode = 'passo2_psicologo',
  onSendProposals,
  onSimulatePatientChoice,
  onPatientRefuse,
  onSimulateGoogleConflict,
  onAdvanceShift,
  onResendProposalToPatient,
}) => {
  if (!isOpen || !session) return null;

  const [activeTab, setActiveTab] = useState<'passo2_psicologo' | 'passo3_paciente' | 'simuladores'>(initialMode);
  const [calendarTab, setCalendarTab] = useState<'dia' | 'semana' | 'mes'>('dia');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (initialMode) {
      setActiveTab(initialMode);
    }
  }, [initialMode, isOpen]);

  // Mapeamento inicial de slots pré-definidos na agenda
  const defaultAvailableSlots: ProposedSlot[] = [
    { id: '25/07/2026_10:00', date: '25/07/2026 (Sábado)', time: '10:00', endTime: '11:00', isLocked: false },
    { id: '25/07/2026_15:00', date: '25/07/2026 (Sábado)', time: '15:00', endTime: '16:00', isLocked: false },
    { id: '27/07/2026_11:00', date: '27/07/2026 (Segunda)', time: '11:00', endTime: '12:00', isLocked: false },
    { id: '27/07/2026_16:30', date: '27/07/2026 (Segunda)', time: '16:30', endTime: '17:30', isLocked: false },
  ];

  // Lista de horários atualmente selecionados pelo psicólogo (Destacados em AMARELO)
  const [selectedSlots, setSelectedSlots] = useState<ProposedSlot[]>(() => {
    if (session.proposedSlots && session.proposedSlots.length > 0) {
      return session.proposedSlots;
    }
    return defaultAvailableSlots;
  });

  // Atualizar slots selecionados se a sessão já tiver propostas salvas
  useEffect(() => {
    if (session.proposedSlots && session.proposedSlots.length > 0) {
      setSelectedSlots(session.proposedSlots);
    }
  }, [session, session.proposedSlots]);

  const toggleSlotSelection = (slot: ProposedSlot) => {
    setSelectedSlots(prev => {
      const exists = prev.some(s => s.id === slot.id || (s.date === slot.date && s.time === slot.time));
      if (exists) {
        return prev.filter(s => s.id !== slot.id && !(s.date === slot.date && s.time === slot.time));
      } else {
        return [...prev, slot];
      }
    });
  };

  // Estado para slot selecionado pelo paciente no Passo 3 (Apenas 1 por vez)
  const [patientSelectedSlot, setPatientSelectedSlot] = useState<ProposedSlot | null>(null);

  useEffect(() => {
    if (selectedSlots.length > 0) {
      if (!patientSelectedSlot || !selectedSlots.some(s => s.id === patientSelectedSlot.id || (s.date === patientSelectedSlot.date && s.time === patientSelectedSlot.time))) {
        setPatientSelectedSlot(selectedSlots[0]);
      }
    } else {
      setPatientSelectedSlot(null);
    }
  }, [selectedSlots]);

  const handleSendSelectedProposals = () => {
    if (selectedSlots.length === 0) {
      alert("Por favor, selecione ao menos 1 horário na agenda antes de enviar.");
      return;
    }

    // Copiar link de convite para a área de transferência
    const inviteUrl = `${window.location.origin}?reagendamento=${session.id}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inviteUrl).catch(() => {});
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = inviteUrl;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(textArea);
    }

    // Disparar ação de envio
    onSendProposals(session.id, selectedSlots);

    // Retornar diretamente para a tela anterior
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/85 backdrop-blur-md flex items-center justify-center p-1 sm:p-3 overflow-hidden">
      <div className="bg-slate-50 border-2 border-[#6B21A8] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col h-[94vh] max-h-[880px] text-slate-800 relative">
        
        {/* HEADER SUPERIOR DO MODAL */}
        <div className="bg-[#6B21A8] py-1 px-3 text-white flex items-center justify-center shrink-0 border-b border-purple-800">
          <h2 className="text-xs sm:text-sm font-black uppercase tracking-wide text-white text-center leading-tight">
            {activeTab === 'passo3_paciente' 
              ? `Consulta de ${session.patientName} com Dr. Alexandre`
              : session.patientName}
          </h2>
        </div>

        {/* CONTEÚDO PRINCIPAL (REROLÁVEL) */}
        <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-50">

          {/* ================= PASSO 2: EXACT TELA 3/10 AGENDA CALENDAR ================= */}
          {activeTab === 'passo2_psicologo' && (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              {/* RENDERIZA A TELA CHEIA DA AGENDA (EXATAMENTE COMO TELA 3/10) */}
              <div className="flex-1 overflow-y-auto">
                <CalendarView 
                  sessions={sessions}
                  onPresenceChange={() => {}}
                  searchQuery=""
                  calendarTab={calendarTab}
                  setCalendarTab={setCalendarTab}
                  isProposalMode={true}
                  selectedProposalSlots={selectedSlots}
                  previouslyProposedSlots={session.proposedSlotsHistory || session.proposedSlots || []}
                  onToggleProposalSlot={toggleSlotSelection}
                  hidePendingProposalsHeader={true}
                />
              </div>
            </div>
          )}

          {/* ================= PASSO 3: VISÃO DO PACIENTE (HORÁRIOS DISPONÍVEIS) ================= */}
          {activeTab === 'passo3_paciente' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-100">
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
                <div className="border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-black uppercase text-[#6B21A8] block tracking-wider">
                    Reagendamento de Atendimento
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 uppercase mt-0.5">
                    Escolha o horário para seu atendimento
                  </h3>
                </div>

                <div className="space-y-2.5 pt-1">
                  {selectedSlots.length === 0 ? (
                    <p className="text-xs text-slate-500 italic p-4 text-center border border-dashed border-slate-200 rounded-2xl">
                      Nenhum horário selecionado. Volte ao Passo 2 e selecione na agenda os horários disponíveis.
                    </p>
                  ) : (
                    selectedSlots.map(slot => {
                      const isChosen = patientSelectedSlot?.id === slot.id || (patientSelectedSlot?.date === slot.date && patientSelectedSlot?.time === slot.time);

                      return (
                        <div
                          key={slot.id}
                          onClick={() => setPatientSelectedSlot(slot)}
                          className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                            isChosen 
                              ? 'bg-cyan-50/60 border-[#00BFFF] shadow-xs' 
                              : 'bg-slate-50 border-slate-200 hover:border-cyan-300'
                          }`}
                        >
                          <div>
                            <div className="font-extrabold text-xs sm:text-sm text-slate-800">{slot.date}</div>
                            <div className="text-sm sm:text-base font-mono font-black text-[#6B21A8] mt-0.5 flex items-center gap-1.5">
                              <Clock size={15} />
                              <span>{slot.time} {slot.endTime ? `às ${slot.endTime}` : ''}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPatientSelectedSlot(slot);
                            }}
                            className={`px-4 py-2 text-[11px] font-black uppercase rounded-xl transition cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-xs ${
                              isChosen
                                ? 'bg-[#00BFFF] border-2 border-[#00BFFF] text-white shadow-md'
                                : 'bg-white border-2 border-[#00BFFF] text-[#00BFFF] hover:bg-cyan-50'
                            }`}
                          >
                            {isChosen ? (
                              <>
                                <Check size={14} strokeWidth={3} />
                                <span>ESCOLHER ESTE</span>
                              </>
                            ) : (
                              <span>ESCOLHER ESTE</span>
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TESTES & SIMULADORES ================= */}
          {activeTab === 'simuladores' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-100">
              <div className="bg-purple-950 text-purple-100 p-3 rounded-2xl border border-purple-800 space-y-1">
                <div className="flex items-center gap-1.5 text-purple-300 font-black text-xs uppercase">
                  <ShieldAlert size={14} />
                  <span>Painel de Testes & Simuladores</span>
                </div>
                <p className="text-[11px] text-purple-200 font-medium">
                  Atalhos de simulação de eventos para validar a lógica de reagendamento.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedSlots.length > 0) {
                      onSimulatePatientChoice(session.id, selectedSlots[0]);
                      setActiveTab('passo3_paciente');
                    }
                  }}
                  className="p-3 bg-emerald-900 text-emerald-100 hover:bg-emerald-800 rounded-2xl text-xs font-black uppercase text-left flex items-center justify-between transition cursor-pointer shadow-2xs"
                >
                  <div>
                    <div>1. Simular Escolha do Paciente</div>
                    <span className="text-[10px] text-emerald-300 font-bold capitalize">Confirma reagendamento e gera card para validação</span>
                  </div>
                  <ArrowRight size={16} />
                </button>

                {onSimulateGoogleConflict && (
                  <button
                    type="button"
                    onClick={() => onSimulateGoogleConflict(session.id)}
                    className="p-3 bg-rose-900 text-rose-100 hover:bg-rose-800 rounded-2xl text-xs font-black uppercase text-left flex items-center justify-between transition cursor-pointer shadow-2xs"
                  >
                    <div>
                      <div>2. Simular Choque via Google Agenda</div>
                      <span className="text-[10px] text-rose-300 font-bold capitalize">Dispara aviso simulando compromisso pessoal</span>
                    </div>
                    <AlertTriangle size={16} />
                  </button>
                )}

                {onAdvanceShift && (
                  <button
                    type="button"
                    onClick={() => onAdvanceShift(session.id)}
                    className="p-3 bg-amber-900 text-amber-100 hover:bg-amber-800 rounded-2xl text-xs font-black uppercase text-left flex items-center justify-between transition cursor-pointer shadow-2xs"
                  >
                    <div>
                      <div>3. Avançar Turno / Testar Limite de 20h</div>
                      <span className="text-[10px] text-amber-300 font-bold capitalize">Avança turnos decorridos na proposta</span>
                    </div>
                    <RefreshCw size={16} />
                  </button>
                )}

                {onResendProposalToPatient && (
                  <button
                    type="button"
                    onClick={() => onResendProposalToPatient(session.id)}
                    className="p-3 bg-sky-900 text-sky-100 hover:bg-sky-800 rounded-2xl text-xs font-black uppercase text-left flex items-center justify-between transition cursor-pointer shadow-2xs"
                  >
                    <div>
                      <div>4. Reenviar Link ao Paciente</div>
                      <span className="text-[10px] text-sky-300 font-bold capitalize">Dispara notificação de lembrete do link</span>
                    </div>
                    <MessageSquare size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

        </div>

        {/* BARRA FIXA INFERIOR COM MESMO PADRÃO DE CORES E TAMANHO DA AGENDA 3/10 */}
        <div className="bg-purple-50/90 border-t border-purple-200 p-1.5 px-2.5 flex items-center justify-between gap-2 shrink-0 shadow-md">
          
          {activeTab === 'passo3_paciente' ? (
            /* BARRA INFERIOR DA TELA DO PACIENTE (PASSO 3) */
            <>
              {/* ESQUERDA: Botão Fechar (X) */}
              <button
                type="button"
                onClick={onClose}
                className="bg-[#6B21A8] hover:bg-[#581c87] text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer"
                title="Fechar (X)"
              >
                <X size={18} />
              </button>

              {/* DIREITA: Botões RECUSAR e ENVIAR */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onPatientRefuse) {
                      onPatientRefuse(session.id);
                    } else {
                      alert("Proposta de reagendamento recusada.");
                    }
                    onClose();
                  }}
                  className="px-3.5 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 font-black text-xs uppercase rounded-xl border border-rose-300 transition cursor-pointer flex items-center gap-1 shadow-xs active:scale-95"
                >
                  <X size={15} />
                  <span>Recusar</span>
                </button>

                <button
                  type="button"
                  disabled={!patientSelectedSlot}
                  onClick={() => {
                    if (patientSelectedSlot) {
                      onSimulatePatientChoice(session.id, patientSelectedSlot);
                      onClose();
                    }
                  }}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={15} />
                  <span>Enviar</span>
                </button>
              </div>
            </>
          ) : (
            /* BARRA INFERIOR DO PSICÓLOGO (PASSO 2 E OUTROS) */
            <>
              {/* ESQUERDA: Botão "X" + Botão "Vassoura" (Limpar Seleção) */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#6B21A8] hover:bg-[#581c87] text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer"
                  title="Fechar (X)"
                >
                  <X size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSlots([])}
                  className={`p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer ${
                    selectedSlots.length > 0 
                      ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                      : 'bg-purple-100 text-purple-400 cursor-not-allowed'
                  }`}
                  disabled={selectedSlots.length === 0}
                  title="Limpar Seleção"
                >
                  <Eraser size={18} />
                </button>
              </div>

              {/* MEIO: SELETOR DE MODO: DIA | SEMANA | MÊS */}
              <div className="flex items-center bg-white p-0.5 rounded-xl border border-purple-200 shadow-xs">
                {(['dia', 'semana', 'mes'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCalendarTab(tab)}
                    className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                      calendarTab === tab 
                        ? 'bg-[#6B21A8] text-white shadow-xs' 
                        : 'text-gray-600 hover:text-purple-900'
                    }`}
                  >
                    {tab === 'dia' ? 'Dia' : tab === 'semana' ? 'Semana' : 'Mês'}
                  </button>
                ))}
              </div>

              {/* DIREITA: Botão ENVIAR verde */}
              <button
                type="button"
                onClick={handleSendSelectedProposals}
                className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition shrink-0 cursor-pointer"
                title={`Enviar ${selectedSlots.length} opção(ões) de horários ao paciente`}
              >
                <Send size={18} />
              </button>
            </>
          )}

        </div>

      </div>
    </div>
  );
};
