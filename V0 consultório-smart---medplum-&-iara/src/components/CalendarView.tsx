import React, { useState, useRef } from 'react';
import { 
  Calendar as CalendarIcon, CheckCircle2, XCircle, Clock, Plus, 
  DollarSign, FileText, MapPin, Globe, Sparkles, ChevronDown, 
  X, Check, ShieldCheck, UserCheck, ArrowUpRight, ArrowDownLeft, RefreshCw, Send, AlertTriangle
} from 'lucide-react';
import { Session, SessionStatus, Receipt, ViewMode, ProposedSlot } from '../types';
import { PatientRecord } from './ClinicalView';
import { getShiftColorClass } from '../lib/agendaUtils';

interface CalendarViewProps {
  sessions: Session[];
  onPresenceChange: (id: number, status: SessionStatus, charged?: boolean) => void;
  onOpenAddModal?: () => void;
  searchQuery: string;
  calendarTab?: 'dia' | 'semana' | 'mes';
  setCalendarTab?: (tab: 'dia' | 'semana' | 'mes') => void;
  patientRecords?: PatientRecord[];
  receipts?: Receipt[];
  onSelectClinicalRecord?: (recordId: number) => void;
  setCurrentView?: (view: ViewMode) => void;
  onSaveSession?: (updatedSession: Session) => void;
  onAddSession?: (newSession: Omit<Session, 'id' | 'status'>) => void;
  onOpenPatientProfile?: (patientName: string) => void;
  onValidateProposal?: (sessionId: number) => void;
  onInvalidateProposal?: (sessionId: number) => void;
  onOpenRescheduleModal?: (session: Session) => void;
  onResendProposal?: (sessionId: number) => void;
  activeCalendars?: { PESSOAL: boolean; PACIENTES: boolean; FINANCEIRO: boolean };
  setActiveCalendars?: React.Dispatch<React.SetStateAction<{ PESSOAL: boolean; PACIENTES: boolean; FINANCEIRO: boolean }>>;

  // Props para Seleção de Propostas no Modal
  isProposalMode?: boolean;
  selectedProposalSlots?: ProposedSlot[];
  previouslyProposedSlots?: ProposedSlot[];
  onToggleProposalSlot?: (slot: ProposedSlot) => void;
  hidePendingProposalsHeader?: boolean;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  sessions,
  onPresenceChange,
  searchQuery,
  calendarTab: externalTab,
  patientRecords = [],
  receipts = [],
  onSelectClinicalRecord,
  setCurrentView,
  onSaveSession,
  onAddSession,
  onOpenPatientProfile,
  onValidateProposal,
  onInvalidateProposal,
  onOpenRescheduleModal,
  onResendProposal,
  activeCalendars: externalActiveCalendars,
  setActiveCalendars: externalSetActiveCalendars,
  isProposalMode = false,
  selectedProposalSlots = [],
  previouslyProposedSlots = [],
  onToggleProposalSlot,
  hidePendingProposalsHeader = false,
}) => {
  const [internalTab, setInternalTab] = useState<'dia' | 'semana' | 'mes'>('dia');
  const activeTab = externalTab || internalTab;

  // Calendários Ativos
  const [internalActiveCalendars, setInternalActiveCalendars] = useState({
    PESSOAL: true,
    PACIENTES: true,
    FINANCEIRO: true,
  });
  const activeCalendars = externalActiveCalendars || internalActiveCalendars;
  const setActiveCalendars = externalSetActiveCalendars || setInternalActiveCalendars;

  // Estado para dia expandido (Semana / Mês em Modo Propor Horários)
  const [expandedDate, setExpandedDate] = useState<Date | null>(null);

  // Modal Fullscreen do Google Agenda (Edição / Novo Evento)
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [isNewEventMode, setIsNewEventMode] = useState(false);

  // Formulário do Evento em Tela Cheia
  const [formPatientName, setFormPatientName] = useState('');
  const [formTime, setFormTime] = useState('09:00');
  const [formEndTime, setFormEndTime] = useState('10:00');
  const [formType, setFormType] = useState('presencial 🛋️');
  const [formCategory, setFormCategory] = useState<'PESSOAL' | 'PACIENTES' | 'FINANCEIRO'>('PACIENTES');
  const [formLocation, setFormLocation] = useState('Consultório Principal - Sala 3');
  const [formDescription, setFormDescription] = useState('');
  const [formGuests, setFormGuests] = useState('');
  const [formDateStr, setFormDateStr] = useState('22/07/2026');

  // Infinite Scroll & Sticky Floating Header State
  const [futureItemsCount, setFutureItemsCount] = useState<number>(7);
  const [showStickyDate, setShowStickyDate] = useState<boolean>(false);
  const [activeDate, setActiveDate] = useState<Date>(new Date(2026, 6, 22));
  const [activeWeekDate, setActiveWeekDate] = useState<Date>(new Date(2026, 6, 22));
  const [activeMonthDate, setActiveMonthDate] = useState<Date>(new Date(2026, 6, 22));
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const todayRef = new Date(2026, 6, 22); // 22 de Julho de 2026

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();
  };

  const hours = [
    '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', 
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ];

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const dayOfWeekNames = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const fullDayNames = ['Domingo', 'Segunda-Feira', 'Terça-Feira', 'Quarta-Feira', 'Quinta-Feira', 'Sexta-Feira', 'Sábado'];

  // Abrir tela cheia para editar sessão existente
  const openEditSession = (session: Session) => {
    setEditingSession(session);
    setIsNewEventMode(false);
    setFormPatientName(session.patientName);
    setFormTime(session.time || '09:00');
    setFormEndTime(session.endTime || '10:00');
    setFormType(session.type || 'presencial 🛋️');
    setFormCategory(session.calendarCategory || 'PACIENTES');
    setFormLocation(session.location || 'Consultório Principal');
    setFormDescription(session.description || session.notes || '');
    setFormGuests(session.guests || 'paciente@medplum.com');
    setFormDateStr(session.date || '22/07/2026');
  };

  // Abrir tela cheia para criar novo evento
  const openNewSession = (presetDate?: string) => {
    const newSess: Session = {
      id: Date.now(),
      patientName: '',
      time: '10:00',
      endTime: '11:00',
      type: 'presencial 🛋️',
      status: 'aguardando',
      charged: false,
      date: presetDate || '22 de Julho de 2026',
      calendarCategory: 'PACIENTES',
      location: 'Consultório 1',
      description: '',
      guests: ''
    };
    setEditingSession(newSess);
    setIsNewEventMode(true);
    setFormPatientName('');
    setFormTime('10:00');
    setFormEndTime('11:00');
    setFormType('presencial 🛋️');
    setFormCategory('PACIENTES');
    setFormLocation('Consultório 1');
    setFormDescription('');
    setFormGuests('');
    setFormDateStr(presetDate || '22 de Julho de 2026');
  };

  // Salvar alterações do formulário em Tela Cheia
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession) return;

    const updated: Session = {
      ...editingSession,
      patientName: formPatientName.toUpperCase() || 'COMPROMISSO AGENDADO',
      time: formTime,
      endTime: formEndTime,
      type: formType,
      calendarCategory: formCategory,
      location: formLocation,
      description: formDescription,
      guests: formGuests,
      date: formDateStr,
      googleSynced: true,
    };

    if (isNewEventMode) {
      if (onAddSession) {
        onAddSession({
          patientName: updated.patientName,
          time: updated.time,
          type: updated.type,
          notes: updated.description,
          calendarCategory: updated.calendarCategory,
          date: updated.date
        });
      }
    } else {
      if (onSaveSession) {
        onSaveSession(updated);
      }
    }

    setEditingSession(null);
  };

  // Obter sessões filtradas por agenda ativa e busca
  const getSessionsForDate = (date: Date): Session[] => {
    const dayNum = date.getDate();
    const dayStrPadded = dayNum.toString().padStart(2, '0');
    const monthNumPadded = (date.getMonth() + 1).toString().padStart(2, '0');
    const yearNum = date.getFullYear();

    const dateFormattedLong = `${dayNum} de ${monthNames[date.getMonth()]} de ${yearNum}`;
    const dateFormattedShort = `${dayStrPadded}/${monthNumPadded}/${yearNum}`;

    // Filtra no estado global de sessões
    const matchingFromState = sessions.filter(s => {
      if (!s.date) return isSameDay(date, todayRef);
      return s.date.includes(dateFormattedShort) || 
             s.date.includes(`${dayNum} de`) || 
             s.date.includes(`${dayStrPadded} de`) ||
             s.date === dateFormattedLong || 
             (isSameDay(date, todayRef) && (!s.date || s.date.includes('22')));
    });

    let list: Session[] = matchingFromState;

    // Se nada no estado para aquele dia, adiciona mocks padrão para o dia
    if (list.length === 0) {
      if (dayNum === 23) {
        list = [
          { id: 201, patientName: "BRUNO HENRIQUE", time: "08:00", endTime: "09:00", type: "online 📶", status: 'aguardando', calendarCategory: 'PACIENTES', date: "23/07/2026" },
          { id: 202, patientName: "GABRIEL BARBOSA", time: "10:00", endTime: "11:00", type: "presencial 🛋️", status: 'aguardando', calendarCategory: 'PACIENTES', date: "23/07/2026" },
        ];
      } else if (dayNum === 21) {
        list = [
          { id: 301, patientName: "CARLOS EDWIN", time: "09:00", endTime: "10:00", type: "presencial 🛋️", status: 'compareceu', calendarCategory: 'PACIENTES', date: "21/07/2026" },
        ];
      } else if (!isSameDay(date, todayRef)) {
        list = [
          { id: 501 + dayNum, patientName: `CONSULTA REGULAR (${dayNum}/07)`, time: "09:00", endTime: "10:00", type: "presencial 🛋️", status: 'aguardando', calendarCategory: 'PACIENTES', date: `${dayNum}/07/2026` },
        ];
      }
    }

    return list.filter(s => {
      const cat = s.calendarCategory || (s.receiptId ? 'FINANCEIRO' : 'PACIENTES');
      if (!activeCalendars[cat as keyof typeof activeCalendars]) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return s.patientName.toLowerCase().includes(q) ||
          s.time.includes(q) ||
          s.type.toLowerCase().includes(q);
      }
      return true;
    });
  };

  const getDayLabel = (d: Date) => {
    if (isSameDay(d, todayRef)) return 'Hoje';
    const tomorrow = new Date(todayRef);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (isSameDay(d, tomorrow)) return 'Amanhã';

    const yesterday = new Date(todayRef);
    yesterday.setDate(yesterday.getDate() - 1);
    if (isSameDay(d, yesterday)) return 'Ontem';

    return fullDayNames[d.getDay()].split('-')[0];
  };

  const generatedDays: Date[] = [];
  for (let i = 0; i < futureItemsCount; i++) {
    const d = new Date(todayRef);
    d.setDate(d.getDate() + i);
    generatedDays.push(d);
  }

  const generatedWeeks: Date[] = [];
  for (let i = 0; i < Math.max(3, Math.floor(futureItemsCount / 2)); i++) {
    const startOfWeek = new Date(todayRef);
    startOfWeek.setDate(todayRef.getDate() - todayRef.getDay() + (i * 7));
    generatedWeeks.push(startOfWeek);
  }

  const generatedMonths: Date[] = [];
  for (let i = 0; i < Math.max(3, Math.floor(futureItemsCount / 4)); i++) {
    const m = new Date(todayRef.getFullYear(), todayRef.getMonth() + i, 1);
    generatedMonths.push(m);
  }

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    
    setShowStickyDate(scrollTop > 25);

    if (scrollTop + clientHeight >= scrollHeight - 350) {
      setFutureItemsCount(prev => prev + 5);
    }

    const containerTop = scrollContainerRef.current.getBoundingClientRect().top;

    if (activeTab === 'dia') {
      for (let i = generatedDays.length - 1; i >= 0; i--) {
        const d = generatedDays[i];
        const dateKey = d.toISOString().slice(0, 10);
        const el = document.getElementById(`day-section-${dateKey}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top - containerTop <= 160) {
            setActiveDate(d);
            break;
          }
        }
      }
    } else if (activeTab === 'semana') {
      for (let i = generatedWeeks.length - 1; i >= 0; i--) {
        const w = generatedWeeks[i];
        const weekKey = w.toISOString().slice(0, 10);
        const el = document.getElementById(`week-section-${weekKey}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top - containerTop <= 160) {
            setActiveWeekDate(w);
            break;
          }
        }
      }
    } else if (activeTab === 'mes') {
      for (let i = generatedMonths.length - 1; i >= 0; i--) {
        const m = generatedMonths[i];
        const monthKey = m.toISOString().slice(0, 10);
        const el = document.getElementById(`month-section-${monthKey}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top - containerTop <= 160) {
            setActiveMonthDate(m);
            break;
          }
        }
      }
    }
  };

  // Encontrar prontuário associado ao paciente do evento
  const getAssociatedRecord = (session: Session) => {
    if (!session) return null;
    return patientRecords.find(p => 
      p.patientName.toLowerCase().includes(session.patientName.toLowerCase()) ||
      session.patientName.toLowerCase().includes(p.patientName.toLowerCase())
    );
  };

  // Encontrar recibo/lançamento financeiro associado
  const getAssociatedReceipt = (session: Session) => {
    if (!session) return null;
    if (session.receiptId) {
      return receipts.find(r => r.id === session.receiptId);
    }
    return receipts.find(r => 
      r.cleanName.toLowerCase().includes(session.patientName.toLowerCase()) ||
      session.patientName.toLowerCase().includes(r.cleanName.toLowerCase())
    );
  };

  // Função auxiliar para renderizar a timeline de horários de um dia específico
  const renderDayTimeline = (date: Date) => {
    const filteredSessions = getSessionsForDate(date);

    return (
      <div className="relative space-y-0 divide-y divide-gray-100">
        {hours.map(hour => {
          const matchingSessions = filteredSessions.filter(s => {
            const h = parseInt(s.time.split(':')[0], 10);
            const hourNum = parseInt(hour.split(':')[0], 10);
            return h === hourNum;
          });

          const dateStrShort = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
          const dayLabelFull = `${dateStrShort} (${fullDayNames[date.getDay()]})`;
          const slotId = `${dateStrShort}_${hour}`;

          const isProposalSelected = isProposalMode && selectedProposalSlots.some(
            s => s.id === slotId || (s.date.includes(`${date.getDate()} de`) && s.time === hour) || (s.date.includes(dateStrShort) && s.time === hour)
          );

          const isPreviouslyProposed = isProposalMode && previouslyProposedSlots.some(
            s => s.id === slotId || (s.date.includes(`${date.getDate()} de`) && s.time === hour) || (s.date.includes(dateStrShort) && s.time === hour)
          );

          const hourNext = `${(parseInt(hour, 10) + 1).toString().padStart(2, '0')}:00`;
          const slotObj: ProposedSlot = {
            id: slotId,
            date: dayLabelFull,
            time: hour,
            endTime: hourNext,
            isLocked: false
          };

          return (
            <div key={hour} className="flex min-h-[50px] relative group hover:bg-slate-50/50 transition">
              <div className="w-12 pt-1 text-[11px] font-mono font-bold text-gray-400 select-none">
                {hour}
              </div>

              <div 
                onClick={() => {
                  if (isProposalMode && onToggleProposalSlot) {
                    onToggleProposalSlot(slotObj);
                  } else if (!isProposalMode && matchingSessions.length === 0) {
                    openNewSession(`${date.getDate()} de ${monthNames[date.getMonth()]} de ${date.getFullYear()}`);
                  }
                }}
                className="flex-1 border-l border-gray-100 pl-2 pr-1 py-1 cursor-pointer flex flex-col gap-1"
              >
                {isProposalSelected ? (
                  <div 
                    key={`proposal-slot-${hour}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onToggleProposalSlot) onToggleProposalSlot(slotObj);
                    }}
                    className="p-2.5 rounded-2xl bg-amber-100 text-amber-950 font-bold border border-amber-300 shadow-xs flex items-center justify-between cursor-pointer transition scale-[1.005] active:scale-95"
                    title="Clique para desmarcar este horário (remover da proposta)"
                  >
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <Clock size={16} className="text-amber-800 shrink-0" />
                      <span>{hour} às {hourNext} (Selecionado)</span>
                    </div>
                    <Check size={16} className="text-amber-800 shrink-0" />
                  </div>
                ) : isPreviouslyProposed ? (
                  <div 
                    key={`prev-proposed-slot-${hour}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onToggleProposalSlot) onToggleProposalSlot(slotObj);
                    }}
                    className="p-2 rounded-xl bg-slate-200/80 text-slate-700 font-medium border border-slate-300 shadow-2xs flex items-center justify-between cursor-pointer transition hover:bg-slate-300/80 hover:border-slate-400 active:scale-95"
                    title="Horário já enviado em proposta anterior (Clique para selecionar novamente se desejar)"
                  >
                    <div className="flex items-center gap-1.5 font-mono text-xs">
                      <Clock size={14} className="text-slate-500 shrink-0" />
                      <span>{hour} às {hourNext}</span>
                      <span className="text-[9px] font-bold bg-slate-300/90 text-slate-700 px-2 py-0.5 rounded-full uppercase ml-1">
                        Proposto Anteriormente
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 hover:text-slate-800">
                      + Selecionar
                    </span>
                  </div>
                ) : matchingSessions.length === 0 ? (
                  <div className={`h-full min-h-[30px] border border-transparent rounded-xl transition flex items-center px-2 text-[10px] font-bold ${
                    isProposalMode 
                      ? 'hover:bg-amber-100/60 hover:border-amber-300 text-amber-800'
                      : 'hover:border-dashed hover:border-[#00BFFF]/40 opacity-0 hover:opacity-100 text-[#00BFFF]'
                  }`}>
                    {isProposalMode ? '' : `+ Criar evento às ${hour}`}
                  </div>
                ) : (
                  matchingSessions.map(session => {
                    const isFaltou = session.status === 'faltou';
                    const isCompareceu = session.status === 'compareceu';
                    const isPendingProposal = session.bookingStatus === 'PENDENTE_VALIDACAO' || session.googleBusyStatus === 'NOT_BUSY';
                    const rec = getAssociatedRecord(session);
                    const fin = getAssociatedReceipt(session);

                    return (
                      <div 
                        key={session.id}
                        id={`session-card-${session.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditSession(session);
                        }}
                        className={`p-2.5 rounded-2xl shadow-sm transition-all active:scale-98 cursor-pointer flex items-center justify-between border-l-4 ${
                          isPendingProposal
                            ? 'bg-slate-100 text-slate-800 border-l-slate-500 border border-dashed border-slate-300 hover:bg-slate-200/80'
                            : isCompareceu ? 'bg-emerald-600 text-white border-emerald-900 shadow-md'
                            : isFaltou ? 'bg-rose-600 text-white border-rose-900 shadow-md'
                            : 'bg-gradient-to-r from-[#6B21A8] to-[#00BFFF] text-white border-purple-900 shadow-md'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                              isPendingProposal ? 'bg-slate-200 text-slate-700' : 'bg-black/20 text-white'
                            }`}>
                              {session.time}
                            </span>
                            <span className="text-xs font-black uppercase tracking-tight">
                              {session.patientName}
                            </span>

                            {/* TAG DE STATUS DO GOOGLE CALENDAR */}
                            {isPendingProposal ? (
                              <span className="text-[8px] font-black uppercase bg-slate-200 text-slate-700 border border-slate-300 px-1.5 py-0.5 rounded-md flex items-center gap-1 font-mono">
                                EM ALTERAÇÃO (LIVRE - NOT BUSY)
                              </span>
                            ) : (
                              <span className="text-[8px] font-black uppercase bg-black/30 text-emerald-300 px-1.5 py-0.5 rounded-md font-mono">
                                BUSY
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-semibold opacity-90 mt-0.5">
                            <span>{session.type}</span>
                            {session.calendarCategory && (
                              <span className="text-[8px] font-black uppercase bg-white/20 px-1.5 py-0.2 rounded">
                                {session.calendarCategory}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* ÍCONES DOS PARÂMETROS EXTRAS E VALIDAÇÃO RÁPIDA */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isPendingProposal && onValidateProposal && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onValidateProposal(session.id);
                              }}
                              className="px-2 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[9px] uppercase rounded-lg shadow cursor-pointer transition flex items-center gap-1"
                            >
                              <Check size={12} />
                              <span>Aprovar</span>
                            </button>
                          )}

                          {/* Indicador Prontuário */}
                          {rec && (
                            <div 
                              className={`p-1 rounded-full ${rec.isValidated ? 'bg-emerald-400 text-slate-900' : 'bg-white/20 text-white'}`}
                              title={rec.isValidated ? 'Prontuário Validado' : 'Prontuário Pendente'}
                            >
                              <FileText size={13} />
                            </div>
                          )}

                          {/* Indicador Financeiro */}
                          {fin && (
                            <div 
                              className={`p-1 rounded-full ${fin.status === 'validado' ? 'bg-emerald-400 text-slate-900' : 'bg-amber-300 text-slate-900'}`}
                              title={`Financeiro: ${fin.status}`}
                            >
                              <DollarSign size={13} />
                            </div>
                          )}

                          <span className="text-[9px] font-black uppercase bg-white/20 px-2 py-1 rounded-full ml-1">
                            {session.status === 'faltou' ? (session.charged ? 'FALTOU $' : 'CANCELOU') : session.status}
                          </span>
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
    );
  };

  return (
    <div 
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="h-full pb-36 overflow-y-auto px-4 pt-2 select-none relative"
    >
      {/* BARRA FLUTUANTE DE DATA NO TOPO DA PÁGINA (TELA 3/10) */}
      {showStickyDate && (
        <div className="sticky top-0 z-30 mb-2 -mx-1 px-2.5 py-1 bg-slate-700/90 text-white backdrop-blur-md border border-slate-600/80 shadow-xs rounded-xl flex items-center justify-between text-[10px] font-black uppercase tracking-wide transition-all">
          <div className="flex items-center gap-1.5">
            <CalendarIcon size={12} className="text-cyan-300" />
            
            {activeTab === 'dia' && (
              <>
                <span className="text-white">
                  {fullDayNames[activeDate.getDay()]}, {activeDate.getDate()} de {monthNames[activeDate.getMonth()]}
                </span>
                {isSameDay(activeDate, todayRef) && (
                  <span className="bg-[#00BFFF] text-white text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full">
                    HOJE
                  </span>
                )}
              </>
            )}

            {activeTab === 'semana' && (
              <span className="text-white font-black">
                {monthNames[activeWeekDate.getMonth()].toUpperCase()} DE {activeWeekDate.getFullYear()}
              </span>
            )}

            {activeTab === 'mes' && (
              <span className="text-white font-black">
                ANO DE {activeMonthDate.getFullYear()}
              </span>
            )}
          </div>

          <span className="text-[9px] font-bold text-slate-300 normal-case">
            {activeTab === 'dia' && getDayLabel(activeDate)}
            {activeTab === 'semana' && `Mês: ${monthNames[activeWeekDate.getMonth()]}`}
            {activeTab === 'mes' && `Ano: ${activeMonthDate.getFullYear()}`}
          </span>
        </div>
      )}
      {/* --- BLOCO DISCRETO DE PROPOSIÇÕES PENDENTES (Ocultado na Seleção de Propostas) --- */}
      {(!hidePendingProposalsHeader && !isProposalMode) && (() => {
        const pendingProposals = sessions.filter(s => s.bookingStatus === 'PENDENTE_VALIDACAO');
        if (pendingProposals.length === 0) return null;

        return (
          <div className="mb-4 bg-slate-100/90 border border-slate-200/90 rounded-2xl p-3 shadow-2xs space-y-2">
            <div className="space-y-2">
              {pendingProposals.map(p => {
                const colors = getShiftColorClass(p.shiftsElapsed || 0);
                const isConflict = p.proposalOrigin === 'choque_agenda_google';
                const isPatientRefused = p.patientChoiceStatus === 'paciente_recusou';

                return (
                  <div 
                    key={p.id}
                    className={`p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition shadow-2xs ${
                      isPatientRefused
                        ? 'border-2 border-rose-500 bg-rose-50/90 text-rose-950 font-medium'
                        : `border ${colors.bg} ${colors.border} ${colors.text}`
                    }`}
                  >
                    <div 
                      className="space-y-1 cursor-pointer flex-1"
                      onClick={() => {
                        const el = document.getElementById(`session-card-${p.id}`);
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                      }}
                      title="Clique para ir até este compromisso no calendário"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black uppercase tracking-tight">{p.patientName}</span>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${colors.badgeBg} ${colors.badgeText}`}>
                          {colors.name}
                        </span>
                        {isConflict && !isPatientRefused && (
                          <span className="text-[9px] font-black uppercase bg-rose-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle size={10} />
                            <span>CHOQUE GOOGLE AGENDA</span>
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] font-semibold flex flex-wrap items-center gap-2 opacity-90">
                        <span>📅 {p.date || '25/07/2026'}</span>
                        <span>⏰ {p.time} às {p.endTime || '16:00'}</span>
                        <span className={`text-[10px] ${isPatientRefused ? 'text-rose-800 font-extrabold not-italic' : 'italic font-bold'}`}>
                          ({p.patientChoiceStatus === 'paciente_escolheu'
                            ? 'Paciente escolheu este horário'
                            : isPatientRefused
                            ? 'Selecionar outro horário'
                            : (p.patientChoiceStatus === 'aguardando_paciente' || p.proposalOrigin === 'remarcacao_psicologo')
                            ? 'Enviado ao Paciente'
                            : p.proposalOrigin === 'novo_paciente_convite' 
                            ? 'Novo Paciente via Convite LGPD' 
                            : isConflict 
                            ? (p.conflictReason || 'Choque com evento pessoal no Google Agenda')
                            : 'Enviado ao Paciente'})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {/* BOTÃO REENVIAR (SURGE A PARTIR DA COR AMARELA / 3º TURNO) */}
                      {colors.showResendButton && onResendProposal && (
                        <button
                          type="button"
                          onClick={() => onResendProposal(p.id)}
                          className="px-2.5 py-1.5 bg-[#00BFFF] hover:bg-cyan-400 text-slate-950 font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer"
                          title="Reenviar proposta de horários ao paciente por WhatsApp/link"
                        >
                          <RefreshCw size={12} />
                          <span>REENVIAR</span>
                        </button>
                      )}

                      {/* BOTÃO PROPOR NOVOS HORÁRIOS / REMARCAR (Escondido se o paciente já escolheu um horário) */}
                      {onOpenRescheduleModal && p.patientChoiceStatus !== 'paciente_escolheu' && (
                        <button
                          type="button"
                          onClick={() => onOpenRescheduleModal(p)}
                          className="px-2.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer"
                        >
                          <Clock size={12} />
                          <span>PROPOR HORÁRIOS</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (onInvalidateProposal) onInvalidateProposal(p.id);
                        }}
                        className="px-2.5 py-1.5 bg-white/80 hover:bg-rose-100 text-rose-700 font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 cursor-pointer border border-rose-200 active:scale-95"
                      >
                        <XCircle size={12} />
                        <span>REJEITAR</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onValidateProposal) onValidateProposal(p.id);
                        }}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase rounded-xl transition flex items-center gap-1 cursor-pointer shadow-2xs active:scale-95"
                      >
                        <CheckCircle2 size={12} />
                        <span>APROVAR</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* --- MODO DIA: TIMELINE DO DIA --- */}
      {activeTab === 'dia' && (
        <div className="space-y-6">
          {generatedDays.map(date => {
            const filteredSessions = getSessionsForDate(date);
            const isToday = isSameDay(date, todayRef);

            return (
              <div 
                key={date.toISOString()}
                id={`day-section-${date.toISOString().slice(0, 10)}`}
                className={`bg-white border rounded-3xl p-3 shadow-sm relative overflow-hidden ${
                  isToday ? 'border-[#00BFFF] ring-2 ring-[#00BFFF]/20' : 'border-gray-200'
                }`}
              >
                {/* Header do Dia */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-2xl font-black flex flex-col items-center justify-center shadow-md ${
                      isToday ? 'bg-[#00BFFF] text-white' : 'bg-[#6B21A8] text-white'
                    }`}>
                      <span className="text-[9px] uppercase leading-none opacity-80">
                        {dayOfWeekNames[date.getDay()]}
                      </span>
                      <span className="text-lg leading-none">{date.getDate()}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase text-[#6B21A8]">
                          {fullDayNames[date.getDay()]}, {date.getDate()} de {monthNames[date.getMonth()]}
                        </span>
                        {isToday && (
                          <span className="bg-[#00BFFF] text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full">
                            HOJE
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-gray-400">
                        {filteredSessions.length} {filteredSessions.length === 1 ? 'compromisso' : 'compromissos'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Timeline do Dia */}
                {renderDayTimeline(date)}
              </div>
            );
          })}
        </div>
      )}

      {/* --- MODO SEMANA --- */}
      {activeTab === 'semana' && (
        <div className="space-y-6">
          {generatedWeeks.map((startOfWeek, index) => {
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);

            const weekDays = Array.from({ length: 7 }, (_, i) => {
              const d = new Date(startOfWeek);
              d.setDate(startOfWeek.getDate() + i);
              return {
                name: dayOfWeekNames[i],
                date: d.getDate(),
                fullDate: d,
                isToday: isSameDay(d, todayRef)
              };
            });

            const expandedDayInThisWeek = weekDays.find(w => expandedDate && isSameDay(w.fullDate, expandedDate));

            return (
              <div 
                key={startOfWeek.toISOString()} 
                id={`week-section-${startOfWeek.toISOString().slice(0, 10)}`}
                className="bg-white border border-purple-100 rounded-3xl p-4 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <span className="text-xs font-black uppercase text-[#6B21A8]">
                    Semana: {startOfWeek.getDate()} {monthNames[startOfWeek.getMonth()]} - {endOfWeek.getDate()} {monthNames[endOfWeek.getMonth()]}
                  </span>
                  <span className="text-[10px] font-bold bg-purple-50 text-[#6B21A8] px-2.5 py-0.5 rounded-full">
                    {index === 0 ? 'Semana Atual' : `+${index} Semana`}
                  </span>
                </div>

                {/* CLIQUE NO DIA DA SEMANA */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {weekDays.map(d => {
                    const isSelected = expandedDate && isSameDay(d.fullDate, expandedDate);

                    return (
                      <button 
                        key={d.name + d.date}
                        type="button"
                        onClick={() => {
                          setExpandedDate(isSelected ? null : d.fullDate);
                        }}
                        className={`p-2 rounded-2xl flex flex-col items-center cursor-pointer transition active:scale-95 ${
                          isSelected
                            ? 'bg-amber-200 text-purple-950 font-black ring-2 ring-amber-400 shadow-md'
                            : d.isToday 
                            ? 'bg-[#00BFFF] text-white shadow-md font-black' 
                            : 'text-gray-700 bg-purple-50/50 hover:bg-purple-100'
                        }`}
                        title={`Ver horários do dia ${d.name} ${d.date}`}
                      >
                        <span className="text-[9px] font-black uppercase">{d.name}</span>
                        <span className="text-xs font-black">{d.date}</span>
                        <span className="text-[8px] font-bold opacity-75 mt-0.5">
                          {isSelected ? '▲ Horários' : '▼ Horários'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* EXPANDED HOURLY TIMELINE FOR WEEK VIEW */}
                {expandedDayInThisWeek && (
                  <div className="mt-3 bg-purple-50/60 border-2 border-purple-200 rounded-2xl p-3 shadow-inner space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-[#6B21A8]" />
                        <span className="text-xs font-black uppercase text-[#6B21A8]">
                          Horários de {fullDayNames[expandedDayInThisWeek.fullDate.getDay()]}, {expandedDayInThisWeek.date} de {monthNames[expandedDayInThisWeek.fullDate.getMonth()]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedDate(null)}
                        className="text-[10px] font-black uppercase bg-purple-200 text-purple-900 hover:bg-purple-300 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      >
                        Fechar Horários
                      </button>
                    </div>
                    {renderDayTimeline(expandedDayInThisWeek.fullDate)}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* --- MODO MÊS --- */}
      {activeTab === 'mes' && (
        <div className="space-y-6">
          {generatedMonths.map((mDate) => {
            const year = mDate.getFullYear();
            const month = mDate.getMonth();
            const totalDays = new Date(year, month + 1, 0).getDate();

            const isExpandedInThisMonth = expandedDate && expandedDate.getMonth() === month && expandedDate.getFullYear() === year;

            return (
              <div 
                key={mDate.toISOString()} 
                id={`month-section-${mDate.toISOString().slice(0, 10)}`}
                className="bg-white border border-purple-100 rounded-3xl p-4 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <span className="text-sm font-black uppercase text-[#6B21A8]">
                    {monthNames[month]} de {year}
                  </span>
                  <span className="text-[10px] font-bold bg-[#00BFFF]/10 text-[#00BFFF] px-2.5 py-0.5 rounded-full">
                    {month === todayRef.getMonth() ? 'Mês Atual' : 'Mês Futuro'}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center font-black text-[10px] text-gray-400 uppercase pb-1">
                  <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: totalDays }, (_, i) => i + 1).map(dayNum => {
                    const checkDate = new Date(year, month, dayNum);
                    const isToday = isSameDay(checkDate, todayRef);
                    const hasEvents = dayNum === 22 || dayNum === 23 || dayNum === 15;
                    const isSelected = expandedDate && isSameDay(expandedDate, checkDate);

                    return (
                      <div 
                        key={dayNum}
                        onClick={() => {
                          setExpandedDate(isSelected ? null : checkDate);
                        }}
                        title={`Ver horários do dia ${dayNum} de ${monthNames[month]}`}
                        className={`aspect-square rounded-2xl border p-1 flex flex-col justify-between cursor-pointer transition ${
                          isSelected
                            ? 'border-amber-400 bg-amber-200 text-purple-950 font-black ring-2 ring-amber-400 shadow-md'
                            : isToday 
                            ? 'border-[#00BFFF] bg-[#00BFFF] text-white font-black shadow-md' 
                            : 'border-gray-100 hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <span className="text-xs font-bold leading-none">{dayNum}</span>
                        {hasEvents && (
                          <div className="flex gap-0.5 justify-center">
                            <span className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-white' : 'bg-[#6B21A8]'}`}></span>
                            <span className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-cyan-200' : 'bg-[#00BFFF]'}`}></span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* EXPANDED HOURLY TIMELINE FOR MONTH VIEW */}
                {isExpandedInThisMonth && expandedDate && (
                  <div className="mt-3 bg-purple-50/60 border-2 border-purple-200 rounded-2xl p-3 shadow-inner space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-[#6B21A8]" />
                        <span className="text-xs font-black uppercase text-[#6B21A8]">
                          Horários de {fullDayNames[expandedDate.getDay()]}, {expandedDate.getDate()} de {monthNames[expandedDate.getMonth()]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedDate(null)}
                        className="text-[10px] font-black uppercase bg-purple-200 text-purple-900 hover:bg-purple-300 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      >
                        Fechar Horários
                      </button>
                    </div>
                    {renderDayTimeline(expandedDate)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Indicator Scroll */}
      <div className="text-center my-6 space-y-2">
        <div className="inline-flex items-center gap-2 bg-purple-50 text-[#6B21A8] px-4 py-2 rounded-full font-black text-xs border border-purple-200">
          <ChevronDown size={16} className="animate-bounce" />
          <span>Role a tela para continuar vendo datas futuras...</span>
        </div>
      </div>

      {/* --- TELA CHEIA DO GOOGLE CALENDAR (EDITOR DE EVENTO EM TELA CHEIA) --- */}
      {editingSession && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex flex-col justify-between p-0 overflow-y-auto animate-fade-in">
          <form onSubmit={handleSaveForm} className="bg-white min-h-full w-full max-w-lg mx-auto flex flex-col justify-between shadow-2xl relative">
            
            {/* CABEÇALHO TELA CHEIA GOOGLE CALENDAR */}
            <div className="bg-[#6B21A8] text-white p-4 px-5 flex items-center justify-between sticky top-0 z-20 shadow-md">
              <div className="flex items-center gap-2">
                <button 
                  type="button" 
                  onClick={() => setEditingSession(null)}
                  className="p-1.5 hover:bg-white/20 rounded-full transition"
                >
                  <X size={22} />
                </button>
                <div>
                  <h2 className="font-black text-sm uppercase tracking-wide">
                    {isNewEventMode ? 'Novo Compromisso' : 'Detalhes do Compromisso'}
                  </h2>
                  <span className="text-[10px] text-purple-200 font-bold block">
                    Sincronizado com calendar.google.com
                  </span>
                </div>
              </div>

              <button 
                type="submit"
                className="bg-[#00BFFF] hover:bg-[#009ce0] text-white font-black text-xs uppercase px-4 py-2 rounded-full shadow-md active:scale-95 transition"
              >
                Salvar
              </button>
            </div>

            {/* CORPO DO EDITOR DE EVENTO */}
            <div className="p-5 space-y-5 text-left flex-1">
              
              {/* TÍTULO DO EVENTO */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 block">Título do Evento / Paciente</label>
                  {formPatientName && onOpenPatientProfile && (
                    <button
                      type="button"
                      onClick={() => onOpenPatientProfile(formPatientName)}
                      className="text-[10px] font-black uppercase text-purple-700 bg-purple-100 hover:bg-purple-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition cursor-pointer"
                    >
                      <UserCheck size={12} />
                      <span>Ver Ficha Pessoal</span>
                    </button>
                  )}
                </div>
                <input 
                  type="text"
                  required
                  value={formPatientName}
                  onChange={(e) => setFormPatientName(e.target.value)}
                  placeholder="Ex: CONSULTA - JESSICA A. SILVA"
                  className="w-full border-2 border-gray-200 rounded-2xl p-3 text-sm font-extrabold text-slate-800 focus:border-[#6B21A8] focus:outline-none"
                />
              </div>

              {/* CATEGORIA DA AGENDA (PESSOAL / PACIENTES / FINANCEIRO) */}
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Agenda Pertencente</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormCategory('PACIENTES')}
                    className={`py-2 rounded-xl text-xs font-black uppercase transition ${
                      formCategory === 'PACIENTES' ? 'bg-[#6B21A8] text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Pacientes
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormCategory('FINANCEIRO')}
                    className={`py-2 rounded-xl text-xs font-black uppercase transition ${
                      formCategory === 'FINANCEIRO' ? 'bg-[#00BFFF] text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Financeiro
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormCategory('PESSOAL')}
                    className={`py-2 rounded-xl text-xs font-black uppercase transition ${
                      formCategory === 'PESSOAL' ? 'bg-indigo-700 text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Pessoal
                  </button>
                </div>
              </div>

              {/* DATA E HORÁRIOS */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Horário Início</label>
                  <input 
                    type="time"
                    required
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:border-[#6B21A8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Horário Fim</label>
                  <input 
                    type="time"
                    required
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:border-[#6B21A8] focus:outline-none"
                  />
                </div>
              </div>

              {/* MODALIDADE (INCLUI ESCOLA) */}
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Modalidade de Atendimento</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-2xl p-3 text-xs font-extrabold text-slate-800 focus:border-[#6B21A8] focus:outline-none"
                >
                  <option value="presencial 🛋️">Presencial 🛋️</option>
                  <option value="online 📶">Online 📶</option>
                  <option value="domiciliar 🏠">Domiciliar 🏠</option>
                  <option value="escola 🏫">Escola 🏫</option>
                </select>
              </div>

              {/* LOCALIZAÇÃO E CONVIDADOS */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 flex items-center gap-1">
                    <MapPin size={12} /> Local / Endereço / Link
                  </label>
                  <input 
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Ex: Consultório Principal ou Link do Google Meet"
                    className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#6B21A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 flex items-center gap-1">
                    <Globe size={12} /> Convidados / E-mail do Paciente
                  </label>
                  <input 
                    type="email"
                    value={formGuests}
                    onChange={(e) => setFormGuests(e.target.value)}
                    placeholder="paciente@exemplo.com"
                    className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#6B21A8] focus:outline-none"
                  />
                </div>
              </div>

              {/* --- 3 PARÂMETROS EXTRAS INTEGRADOS COM CHAVES ESTRANGEIRAS DO BANCO DE DADOS --- */}
              <div className="bg-purple-50/80 p-4 rounded-3xl border-2 border-purple-200 space-y-4 my-2">
                <span className="text-[11px] font-black uppercase text-[#6B21A8] flex items-center gap-1.5">
                  <ShieldCheck size={16} /> Parâmetros de Integração Medplum DB
                </span>

                {/* PARÂMETRO EXTRA 1: COMPARECEU / CANCELOU / FALTOU $$ */}
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-500 block mb-1.5">
                    1. Presença & Qualificação da Consulta
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onPresenceChange(editingSession.id, 'compareceu', false);
                        setEditingSession({ ...editingSession, status: 'compareceu', charged: false });
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase flex flex-col items-center justify-center transition border ${
                        editingSession.status === 'compareceu'
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <CheckCircle2 size={16} className="mb-0.5" />
                      <span>Compareceu</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPresenceChange(editingSession.id, 'faltou', false);
                        setEditingSession({ ...editingSession, status: 'faltou', charged: false });
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase flex flex-col items-center justify-center transition border ${
                        editingSession.status === 'faltou' && !editingSession.charged
                          ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <XCircle size={16} className="mb-0.5" />
                      <span>Cancelou</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPresenceChange(editingSession.id, 'faltou', true);
                        setEditingSession({ ...editingSession, status: 'faltou', charged: true });
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase flex flex-col items-center justify-center transition border ${
                        editingSession.status === 'faltou' && editingSession.charged
                          ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <DollarSign size={16} className="mb-0.5" />
                      <span>Faltou $$</span>
                    </button>
                  </div>
                </div>

                {/* PARÂMETRO EXTRA 2: PRONTUÁRIO MÉDICO / PSICOLOGIA */}
                {(() => {
                  const rec = getAssociatedRecord(editingSession);
                  const isValidated = rec?.isValidated;

                  return (
                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-500 block mb-1.5">
                        2. Prontuário Clínico Vinculado
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (rec && onSelectClinicalRecord) {
                            onSelectClinicalRecord(rec.id);
                          }
                          if (setCurrentView) {
                            setCurrentView('clinical');
                          }
                          setEditingSession(null);
                        }}
                        className={`w-full py-2.5 px-3 rounded-2xl text-xs font-black uppercase flex items-center justify-between transition shadow-xs ${
                          isValidated 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-purple-100 text-[#6B21A8] hover:bg-purple-200 border border-purple-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <FileText size={18} />
                          <span>
                            {isValidated ? 'Prontuário Validado (Ver)' : 'Validar / Acessar Prontuário'}
                          </span>
                        </div>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black ${
                          isValidated ? 'bg-white text-emerald-800' : 'bg-[#6B21A8] text-white'
                        }`}>
                          {isValidated ? 'VALIDADO' : 'PENDENTE'}
                        </span>
                      </button>
                    </div>
                  );
                })()}

                {/* PARÂMETRO EXTRA 3: RECEBIMENTO / FINANCEIRO ($) */}
                {(() => {
                  const fin = getAssociatedReceipt(editingSession);

                  return (
                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-500 block mb-1.5">
                        3. Lançamento Financeiro ($)
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (setCurrentView) {
                              setCurrentView('receipts');
                            }
                            setEditingSession(null);
                          }}
                          className={`flex-1 py-2.5 px-3 rounded-2xl text-xs font-black uppercase flex items-center justify-between transition shadow-xs ${
                            fin?.status === 'validado'
                              ? 'bg-emerald-600 text-white'
                              : fin?.tipo === 'debito'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-sky-100 text-sky-800 border border-sky-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <DollarSign size={18} />
                            <span>
                              {fin?.status === 'validado' 
                                ? 'CONCLUÍDO' 
                                : fin?.tipo === 'debito' 
                                ? 'PAGAR' 
                                : 'FINANCEIRO'}
                            </span>
                          </div>
                          <span className="text-[9px] font-black uppercase">
                            {fin ? fin.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'VINCULAR'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })()}

              </div>

              {/* NOTAS DO COMPROMISSO */}
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Descrição / Observações</label>
                <textarea 
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Anotações e detalhes do agendamento..."
                  className="w-full border-2 border-gray-200 rounded-2xl p-3 text-xs font-bold text-slate-800 focus:border-[#6B21A8] focus:outline-none"
                />
              </div>

            </div>

            {/* RODAPÉ DO EDITOR */}
            <div className="p-4 bg-gray-50 border-t border-gray-200 sticky bottom-0 z-20 flex items-center justify-between gap-3">
              <button 
                type="button"
                onClick={() => setEditingSession(null)}
                className="py-3 px-5 bg-gray-200 text-gray-700 rounded-full font-black text-xs uppercase"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                className="flex-1 py-3 bg-[#6B21A8] text-white rounded-full font-black text-xs uppercase shadow-lg active:scale-95 transition"
              >
                Salvar Compromisso
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};
