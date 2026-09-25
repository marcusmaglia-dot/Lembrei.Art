import React, { useState, useRef } from 'react';
import { 
  Clock, Check, X, Sparkles, DollarSign, Calendar
} from 'lucide-react';
import { Session, SessionStatus, ViewMode } from '../types';

interface AttendanceViewProps {
  sessions: Session[];
  onPresenceChange: (id: number, status: SessionStatus) => void;
  searchQuery: string;
  onOpenAddModal: () => void;
  onGoToCalendar?: () => void;
  onNavigateView?: (view: ViewMode) => void;
  onOpenPatientProfile?: (patientName: string) => void;
  pendingCounts?: {
    attendance?: number;
    calendar?: number;
    receipts?: number;
    docs?: number;
    clinical?: number;
    settings?: number;
    patients?: number;
    invites?: number;
    atendimento?: number;
  };
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  sessions,
  onPresenceChange,
  searchQuery,
  onNavigateView,
  onOpenPatientProfile,
  pendingCounts = { attendance: 0, calendar: 0, receipts: 0, docs: 0, clinical: 0, settings: 0, patients: 0, invites: 0, atendimento: 0 },
}) => {
  const todayRef = new Date(2026, 6, 22); // 22 de Julho de 2026
  const [expandedSessionId, setExpandedSessionId] = useState<number | null>(null);

  const [futureDaysCount, setFutureDaysCount] = useState<number>(7);
  const [activeDate, setActiveDate] = useState<Date>(todayRef);
  const [showStickyDate, setShowStickyDate] = useState<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();
  };

  const dayOfWeekNames = ['Domingo', 'Segunda-Feira', 'Terça-Feira', 'Quarta-Feira', 'Quinta-Feira', 'Sexta-Feira', 'Sábado'];
  const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const getDayLabel = (d: Date) => {
    if (isSameDay(d, todayRef)) return 'Hoje';
    const tomorrow = new Date(todayRef);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (isSameDay(d, tomorrow)) return 'Amanhã';

    const yesterday = new Date(todayRef);
    yesterday.setDate(yesterday.getDate() - 1);
    if (isSameDay(d, yesterday)) return 'Ontem';

    return dayOfWeekNames[d.getDay()].split('-')[0];
  };

  // Gerador de Lista Contínua de Dias
  const daysList: Date[] = [];
  for (let i = 0; i <= futureDaysCount; i++) {
    const d = new Date(todayRef);
    d.setDate(d.getDate() + i);
    daysList.push(d);
  }

  // Gerador de Sessões por Data
  const getSessionsForDate = (date: Date): Session[] => {
    if (isSameDay(date, todayRef)) {
      return sessions;
    }

    const dayNum = date.getDate();
    if (dayNum === 23) {
      return [
        { id: 201, patientName: "BRUNO HENRIQUE", time: "08:30", type: "online 📶", status: 'aguardando' },
        { id: 202, patientName: "GABRIEL BARBOSA", time: "10:15", type: "presencial 🛋️", status: 'aguardando' },
        { id: 203, patientName: "ARRASCAETA PEREIRA", time: "15:00", type: "presencial 🛋️", status: 'aguardando' },
        { id: 204, patientName: "EVERTON RIBEIRO", time: "17:30", type: "online 📶", status: 'aguardando' },
      ];
    }
    return [
      { id: 401 + dayNum, patientName: `PACIENTE CONSULTA ${dayNum}`, time: "09:00", type: "presencial 🛋️", status: 'aguardando' },
      { id: 402 + dayNum, patientName: "SESSÃO REGULAR", time: "14:00", type: "online 📶", status: 'aguardando' }
    ];
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    const todaySessions = sessions;
    const totalToday = todaySessions.length;
    const firstPatientName = todaySessions[0]?.patientName?.split(' ')[0] || 'David';

    if (hour < 11) {
      return {
        title: "Bom dia Emily.",
        line1: `Você tem ${totalToday} atendimentos hoje.`,
        line2: `Vamos separar os materiais para a consulta do ${firstPatientName}?`
      };
    } else if (hour < 13) {
      return {
        title: "Bom trabalho Emily.",
        line1: `Você ajudou 3 pessoas hoje pela manhã. À tarde tens mais 4 atendimentos.`,
        line2: `Valide a presença de 1 paciente da manhã.`
      };
    } else if (hour < 18) {
      return {
        title: "Boa tarde Emily.",
        line1: `Seus atendimentos da tarde estão em andamento.`,
        line2: `Lembre-se de registrar as notas do prontuário!`
      };
    } else {
      return {
        title: "Boa noite Emily.",
        line1: `Excelente trabalho hoje!`,
        line2: `Não se esqueça de conferir os recebimentos e validar os prontuários da data.`
      };
    }
  };

  const greeting = getGreeting();

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const upcomingTodayCount = sessions.filter(s => {
    if (!s.time) return false;
    const [h, m] = s.time.split(':').map(Number);
    if (isNaN(h)) return false;
    const sessionMinutes = h * 60 + (m || 0);
    return sessionMinutes >= currentMinutes && s.status !== 'desistencia';
  }).length;

  const atendimentoCount = pendingCounts?.atendimento && pendingCounts.atendimento > 0
    ? pendingCounts.atendimento
    : upcomingTodayCount;

  const pendingList = [
    { label: 'Presenças', count: pendingCounts?.attendance || 0, view: 'attendance' as ViewMode, desc: 'Quantidade de consultas já realizadas que precisam de validação de presença (Tela 2/9).' },
    { label: 'Agenda', count: pendingCounts?.calendar || 0, view: 'calendar' as ViewMode, desc: 'Quantidade de agendamentos que o paciente respondeu/solicitou e precisam de confirmação ou envio (Tela 3/9).' },
    { label: 'Convites', count: pendingCounts?.invites || 0, view: 'invites' as ViewMode, desc: 'Quantidade de convites enviados e pendentes (Tela 5/9).' },
    { label: 'Financeiro', count: pendingCounts?.receipts || 0, view: 'receipts' as ViewMode, desc: 'Quantidade de transações bancárias dependendo de validação (Tela 6/9).' },
    { label: 'Prontuários', count: pendingCounts?.clinical || 0, view: 'clinical' as ViewMode, desc: 'Quantidade de prontuários pendentes de validação (Tela 7/9).' },
  ].filter(item => item.count >= 1);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    
    setShowStickyDate(scrollTop > 25);

    if (scrollTop + clientHeight >= scrollHeight - 300) {
      setFutureDaysCount(prev => prev + 5);
    }

    const containerTop = scrollContainerRef.current.getBoundingClientRect().top;
    for (let i = daysList.length - 1; i >= 0; i--) {
      const d = daysList[i];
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
  };

  return (
    <div 
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="h-full pb-36 overflow-y-auto px-4 pt-2 select-none relative"
    >
      {/* BARRA FLUTUANTE DE DATA NO TOPO DA PÁGINA */}
      {showStickyDate && (
        <div className="sticky top-0 z-30 mb-2 -mx-1 px-2.5 py-1 bg-slate-700/90 text-white backdrop-blur-md border border-slate-600/80 shadow-xs rounded-xl flex items-center justify-between text-[10px] font-black uppercase tracking-wide transition-all">
          <div className="flex items-center gap-1.5">
            <Calendar size={12} className="text-cyan-300" />
            <span className="text-white">
              {dayOfWeekNames[activeDate.getDay()]}, {activeDate.getDate()} de {monthNames[activeDate.getMonth()]}
            </span>
            {isSameDay(activeDate, todayRef) && (
              <span className="bg-[#00BFFF] text-white text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full">
                HOJE
              </span>
            )}
          </div>
          <span className="text-[9px] font-bold text-slate-300 normal-case">
            {getDayLabel(activeDate)}
          </span>
        </div>
      )}
      {/* BANNER DINÂMICO MENSAGEM DO DIA (TIME-BASED) */}
      <div className="mb-3 bg-gradient-to-br from-[#6B21A8] to-purple-900 text-white p-4 rounded-3xl border border-purple-700 shadow-md">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={16} className="text-[#00BFFF]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#00BFFF]">
            {greeting.title}
          </h2>
        </div>
        <p className="text-xs font-bold leading-relaxed opacity-95">
          {greeting.line1}
        </p>
        <p className="text-[11px] font-medium text-purple-200 mt-0.5 italic">
          {greeting.line2}
        </p>
      </div>

      {/* RESUMO DISCRETO DE PENDÊNCIAS (SEM MOLDURA, LINKS CLICÁVEIS COM TOOLTIP) */}
      {pendingList.length > 0 && (
        <div className="mb-3 px-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
            {pendingList.map(item => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigateView?.(item.view)}
                title={item.desc}
                className="flex items-center gap-1.5 text-slate-600 hover:text-[#6B21A8] hover:underline cursor-pointer transition py-0.5"
              >
                <span className="font-medium text-slate-600">{item.label}</span>
                <span className="font-black text-[#6B21A8] text-[11px]">{item.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FEED INFINITO DE DIAS REPETIDOS CONTINUAMENTE COM SCROLL VERTICAL */}
      <div className="space-y-6">
        {daysList.map(date => {
          const activeSessions = getSessionsForDate(date);
          const filteredSessions = activeSessions.filter(s => 
            s.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.time.includes(searchQuery) ||
            s.type.toLowerCase().includes(searchQuery.toLowerCase())
          );
          const dateKey = date.toISOString().slice(0,10);
          const isToday = isSameDay(date, todayRef);

          return (
            <div 
              id={`day-section-${dateKey}`}
              key={dateKey} 
              className="space-y-3"
            >
              {/* SEPARADOR DISCRETO DE DATA */}
              <div className="flex items-center gap-3 pt-3 pb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-black uppercase tracking-wide ${
                    isToday ? 'text-[#00BFFF]' : 'text-slate-700'
                  }`}>
                    {dayOfWeekNames[date.getDay()]}, {date.getDate()} de {monthNames[date.getMonth()]}
                  </span>
                  {isToday && (
                    <span className="bg-[#00BFFF] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                      HOJE
                    </span>
                  )}
                  <span className="text-[11px] font-medium text-slate-400">
                    • {getDayLabel(date)} ({filteredSessions.length} {filteredSessions.length === 1 ? 'atendimento' : 'atendimentos'})
                  </span>
                </div>
                <div className="h-px bg-slate-200 flex-1 min-w-[30px]" />
              </div>

              {/* LISTA DE CONSULTAS DO DIA */}
              <div className="space-y-2.5">
                {filteredSessions.length === 0 ? (
                  <div className="p-3 text-center text-gray-400 bg-gray-50/50 rounded-2xl text-xs font-semibold italic border border-dashed border-gray-200">
                    Nenhum atendimento neste dia.
                  </div>
                ) : (
                  filteredSessions.map(s => {
                    const isQualified = s.status === 'compareceu' || s.status === 'faltou';
                    const isExpanded = expandedSessionId === s.id;

                    // CARD MINIMIZADO (APÓS QUALIFICAR OU QUANDO FECHADO)
                    if (isQualified && !isExpanded) {
                      const isCompareceu = s.status === 'compareceu';
                      const isFaltouCobrado = s.status === 'faltou' && s.charged;

                      return (
                        <div 
                          key={s.id}
                          onClick={() => setExpandedSessionId(s.id)}
                          className="bg-white hover:bg-purple-50/50 p-3 rounded-2xl border-2 border-purple-200 flex items-center justify-between shadow-xs transition cursor-pointer"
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
                              className="text-sm font-black text-gray-900 uppercase truncate block hover:text-purple-600 underline decoration-purple-400 decoration-2 underline-offset-2 cursor-pointer transition"
                              title="Clique para abrir a ficha do paciente"
                            >
                              {s.patientName}
                            </span>
                          </div>

                          {/* ÍCONE CIRCULAR DE STATUS */}
                          <div className="relative shrink-0 ml-3">
                            {isCompareceu ? (
                              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs" title="Compareceu">
                                <Check size={18} strokeWidth={3} />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs relative" title={isFaltouCobrado ? "Faltou e será cobrado" : "Faltou e não será cobrado"}>
                                <X size={18} strokeWidth={3} />

                                {/* BOLINHA VERDE COM $ SE FOR COBRADO */}
                                {isFaltouCobrado && (
                                  <span className="absolute -top-1 -left-1 bg-emerald-500 text-white text-[8px] font-black rounded-full w-4 h-4 flex items-center justify-center border border-white shadow-xs">
                                    $
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }

                    // CARD EXPANDIDO (PENDENTE OU REEXPANDIDO PARA EDIÇÃO)
                    const isFaltou = s.status === 'faltou';
                    const isCompareceu = s.status === 'compareceu';
                    const isPending = !isCompareceu && !isFaltou;

                    return (
                      <div 
                        key={s.id} 
                        className={`p-4 rounded-3xl relative overflow-hidden transition-all ${
                          isCompareceu 
                            ? 'bg-emerald-600 text-white shadow-md' 
                            : isFaltou 
                            ? 'bg-rose-600 text-white shadow-md' 
                            : 'bg-white text-slate-800 border-2 border-sky-300 shadow-xs'
                        }`}
                      >
                        <div className="text-center mb-3">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase mb-1 ${
                            isPending 
                              ? 'bg-sky-50 text-sky-800 border border-sky-200' 
                              : 'bg-black/15 text-white'
                          }`}>
                            <Clock size={12} />
                            <span>{s.time} • {s.type}</span>
                          </div>
                          <h3 
                            onClick={(e) => {
                              if (onOpenPatientProfile) {
                                e.stopPropagation();
                                onOpenPatientProfile(s.patientName);
                              }
                            }}
                            className={`text-xl font-black uppercase tracking-tight cursor-pointer hover:underline underline-offset-4 transition ${
                              isPending 
                                ? 'text-slate-900 hover:text-purple-700 decoration-purple-500' 
                                : 'text-white decoration-white'
                            }`}
                            title="Clique para abrir a ficha do paciente"
                          >
                            {s.patientName}
                          </h3>
                        </div>

                        <div className={`flex items-center justify-end pt-2.5 border-t px-1 ${
                          isPending ? 'border-sky-100' : 'border-white/20'
                        }`}>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                onPresenceChange(s.id, 'faltou');
                                setExpandedSessionId(null);
                              }}
                              title="Marcar Ausente"
                              className={`flex items-center gap-1.5 active:scale-95 transition shadow-xs font-black text-xs uppercase ${
                                isPending 
                                  ? 'px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200' 
                                  : isFaltou 
                                  ? 'w-9 h-9 rounded-full justify-center bg-rose-500 text-white ring-2 ring-white scale-105' 
                                  : 'w-9 h-9 rounded-full justify-center bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                              }`}
                            >
                              <X size={isPending ? 16 : 18} strokeWidth={3} />
                              {isPending && <span>Ausente</span>}
                            </button>

                            <button 
                              onClick={() => {
                                onPresenceChange(s.id, 'compareceu');
                                setExpandedSessionId(null);
                              }}
                              title="Marcar Compareceu"
                              className={`flex items-center gap-1.5 active:scale-95 transition shadow-xs font-black text-xs uppercase ${
                                isPending 
                                  ? 'px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white' 
                                  : isCompareceu 
                                  ? 'w-9 h-9 rounded-full justify-center bg-emerald-900 text-white ring-2 ring-white scale-105' 
                                  : 'w-9 h-9 rounded-full justify-center bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              <Check size={isPending ? 16 : 18} strokeWidth={3} />
                              {isPending && <span>Compareceu</span>}
                            </button>
                          </div>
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
  );
};
