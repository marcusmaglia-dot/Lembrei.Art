import React, { useState } from 'react';
import { 
  MoreHorizontal, Search, Mic, Calendar, Clock, Plus, Filter, ShieldCheck, Camera, FileText, CheckCircle2, Pencil, FileUp, UserCheck, DollarSign, Settings, X, Users, Building2, Layers, ListChecks, MapPin, Check, Briefcase, Palmtree, CalendarDays, Trash2, Repeat, PauseCircle, Send, ShieldAlert
} from 'lucide-react';
import { ViewMode } from '../types';

interface NavbarProps {
  currentView: ViewMode;
  setCurrentView: (view: ViewMode) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onVoiceClick?: () => void;
  onOpenAddSession?: () => void;
  onOpenAddReceipt?: () => void;
  onOpenReceiptFilters?: () => void;
  onOpenConfidentialImport?: () => void;
  onSendSupervision?: () => void;
  onToggleValidateRecord?: () => void;
  calendarTab?: 'dia' | 'semana' | 'mes';
  setCalendarTab?: (tab: 'dia' | 'semana' | 'mes') => void;
  selectedPatientName?: string;
  onCycleReceiptStatus?: () => void;
  onCycleReceiptType?: () => void;
  receiptFilterType?: 'todos' | 'credito' | 'debito';
  receiptFilterStatus?: 'todos' | 'pendente' | 'validado';
  selectedClinicalCount?: number;
  pendingCounts?: {
    consultas?: number;
    receipts?: number;
    prontuarios?: number;
    agendamentos?: number;
  };
  activeCalendars?: { PESSOAL: boolean; PACIENTES: boolean; FINANCEIRO: boolean };
  setActiveCalendars?: React.Dispatch<React.SetStateAction<{ PESSOAL: boolean; PACIENTES: boolean; FINANCEIRO: boolean }>>;
  patientsFilter?: 'PACIENTES' | 'PESSOAS' | 'EMPRESAS' | 'TODOS';
  setPatientsFilter?: (filter: 'PACIENTES' | 'PESSOAS' | 'EMPRESAS' | 'TODOS') => void;
  onOpenInviteModal?: () => void;
  onOpenRescheduleProposalMode?: (mode: 'passo3_paciente' | 'simuladores') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  searchQuery,
  setSearchQuery,
  onVoiceClick,
  onOpenAddSession,
  onOpenAddReceipt,
  onOpenReceiptFilters,
  onOpenConfidentialImport,
  onSendSupervision,
  onToggleValidateRecord,
  calendarTab = 'dia',
  setCalendarTab,
  selectedPatientName,
  onCycleReceiptStatus,
  onCycleReceiptType,
  receiptFilterType = 'todos',
  receiptFilterStatus = 'todos',
  selectedClinicalCount = 0,
  pendingCounts = {},
  activeCalendars = { PESSOAL: true, PACIENTES: true, FINANCEIRO: true },
  setActiveCalendars,
  patientsFilter = 'TODOS',
  setPatientsFilter,
  onOpenInviteModal,
  onOpenRescheduleProposalMode,
}) => {
  const [isCalendarSettingsOpen, setIsCalendarSettingsOpen] = useState(false);
  const [autoSendFiveSlots, setAutoSendFiveSlots] = useState<boolean>(false);
  const [customAgendas, setCustomAgendas] = useState<Array<{ id: string; name: string; color: string; active: boolean }>>([
    { id: 'SUPERVISÃO', name: 'SUPERVISÃO CLÍNICA', color: 'bg-emerald-600', active: true },
  ]);
  const [isAddingNewAgenda, setIsAddingNewAgenda] = useState(false);
  const [newAgendaName, setNewAgendaName] = useState('');
  const [newAgendaColor, setNewAgendaColor] = useState('bg-[#6B21A8]');

  // ESTADO DE FÉRIAS DA AGENDA
  const [vacationState, setVacationState] = useState<{
    active: boolean;
    startDate: string;
    endDate: string;
    notifyPatients: boolean;
    proposeReplacement: boolean;
  }>({
    active: false,
    startDate: '',
    endDate: '',
    notifyPatients: true,
    proposeReplacement: true,
  });
  const [isVacationPickerOpen, setIsVacationPickerOpen] = useState(false);

  // COMPUTADOR DE STATUS DE FÉRIAS: FÉRIAS ATIVAS | FÉRIAS INATIVAS | FÉRIAS PROGRAMADAS
  const getVacationStatus = (active: boolean, startStr?: string, endStr?: string): 'FÉRIAS ATIVAS' | 'FÉRIAS INATIVAS' | 'FÉRIAS PROGRAMADAS' => {
    if (!active || (!startStr && !endStr)) return 'FÉRIAS INATIVAS';
    const todayStr = new Date().toISOString().split('T')[0];
    if (startStr && startStr > todayStr) {
      return 'FÉRIAS PROGRAMADAS';
    }
    return 'FÉRIAS ATIVAS';
  };

  // FORMATADOR DO INTERVALO DE DATAS (EX: 17 AGO 26 A 13 SET 26)
  const formatVacationDateRange = (startStr: string, endStr: string) => {
    if (!startStr && !endStr) return '';
    const monthNamesMap: Record<string, string> = {
      '01': 'JAN', '02': 'FEV', '03': 'MAR', '04': 'ABR',
      '05': 'MAI', '06': 'JUN', '07': 'JUL', '08': 'AGO',
      '09': 'SET', '10': 'OUT', '11': 'NOV', '12': 'DEZ'
    };

    const parseDateStr = (dStr: string) => {
      const parts = dStr.split('-');
      if (parts.length !== 3) return dStr;
      const [y, m, d] = parts;
      const mName = monthNamesMap[m] || 'JAN';
      const yShort = y.slice(-2);
      return `${parseInt(d, 10)} ${mName} ${yShort}`;
    };

    if (startStr && endStr) {
      return `${parseDateStr(startStr)} A ${parseDateStr(endStr)}`;
    } else if (startStr) {
      return parseDateStr(startStr);
    } else {
      return parseDateStr(endStr);
    }
  };

  // HELPER FORMATADOR DO RÓTULO COMPLETO DE FÉRIAS DE ACORDO COM O STATUS
  // FÉRIAS INATIVAS -> "FÉRIAS"
  // FÉRIAS PROGRAMADAS -> "PROGRAMADAS PARA 17 AGO 26 A 13 SET 26"
  // FÉRIAS ATIVAS -> "EM FÉRIAS DE 17 AGO 26 A 13 SET 26"
  const getVacationLabel = (active: boolean, startStr: string, endStr: string) => {
    const status = getVacationStatus(active, startStr, endStr);
    const range = formatVacationDateRange(startStr, endStr);

    if (status === 'FÉRIAS INATIVAS') {
      return 'FÉRIAS';
    }
    if (status === 'FÉRIAS PROGRAMADAS') {
      return range ? `PROGRAMADAS PARA ${range}` : 'FÉRIAS PROGRAMADAS';
    }
    return range ? `EM FÉRIAS DE ${range}` : 'EM FÉRIAS';
  };

  // FORMATADOR DE DATA DE RECORRÊNCIA (EX: 21/8/26)
  const formatRecurrenceDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [y, m, d] = parts;
    const yShort = y.slice(-2);
    return `${parseInt(d, 10)}/${parseInt(m, 10)}/${yShort}`;
  };

  // HELPER FORMATADOR DO RÓTULO DE RECORRÊNCIA (EX: SEMANAL, QUINZENAL, MENSAL)
  const getRecurrenceLabel = (freq?: string) => {
    return freq || 'SEMANAL';
  };

  // LÓGICA DE COMPUTAR STATUS DE PAUSA (ATIVO, STANDBY, PROGRAMADO)
  const computeShiftStatus = (
    pStart?: string,
    pEnd?: string
  ): 'Ativo' | 'StandBy' | 'Programado' => {
    const todayStr = new Date().toISOString().split('T')[0];

    // Se nenhuma data foi definida -> StandBy imediato (Pausado sem prazo definido)
    if (!pStart && !pEnd) {
      return 'StandBy';
    }

    // Apenas data de fim fornecida -> entra em StandBy imediatamente até a data de fim
    if (!pStart && pEnd) {
      if (pEnd < todayStr) return 'Ativo';
      return 'StandBy';
    }

    // Apenas data de início futura fornecida -> Programado até a data de início (depois StandBy)
    if (pStart && !pEnd) {
      if (pStart <= todayStr) return 'StandBy';
      return 'Programado';
    }

    // Ambas as datas fornecidas
    if (pStart && pEnd) {
      if (todayStr >= pStart && todayStr <= pEnd) return 'StandBy';
      if (todayStr < pStart) return 'Programado';
      return 'Ativo';
    }

    return 'Ativo';
  };

  // CONSTANTE COM OS DIAS DA SEMANA PARA OS CHECKBOXES
  const WEEK_DAYS = [
    { id: 'DOM', label: 'DOM' },
    { id: 'SEG', label: 'SEG' },
    { id: 'TER', label: 'TER' },
    { id: 'QUA', label: 'QUA' },
    { id: 'QUI', label: 'QUI' },
    { id: 'SEX', label: 'SEX' },
    { id: 'SAB', label: 'SAB' },
  ];

  // HORÁRIOS E LOCAIS DE TRABALHO ESTRUTURADOS EM CARDS DE DIAS (DAY BLOCKS)
  const [dayBlocks, setDayBlocks] = useState<Array<{
    id: string;
    selectedDays: string[];
    shifts: Array<{
      id: string;
      startTime: string;
      endTime: string;
      location: string;
      frequency: 'SEMANAL' | 'QUINZENAL' | 'MENSAL';
      startDate?: string;
      endDate?: string;
      isRecurrenceOpen?: boolean;
      tempFrequency?: 'SEMANAL' | 'QUINZENAL' | 'MENSAL';
      tempStartDate?: string;
      tempEndDate?: string;
      status?: 'Ativo' | 'StandBy' | 'Programado';
      pauseStartDate?: string;
      pauseEndDate?: string;
      isPausePanelOpen?: boolean;
      tempPauseStartDate?: string;
      tempPauseEndDate?: string;
    }>;
  }>>([
    {
      id: 'block-1',
      selectedDays: ['SEG', 'TER', 'QUI'],
      shifts: [
        { id: 's1', startTime: '08:00', endTime: '12:00', location: 'Consultório Principal - Sala 3', frequency: 'SEMANAL', startDate: '', endDate: '', status: 'Ativo' },
        { id: 's2', startTime: '13:00', endTime: '18:00', location: 'Clínica Integrada do Leme', frequency: 'SEMANAL', startDate: '', endDate: '', status: 'Ativo' },
      ],
    },
    {
      id: 'block-2',
      selectedDays: ['QUA', 'SEX'],
      shifts: [
        { id: 's3', startTime: '08:00', endTime: '12:00', location: 'Atendimento Online (Google Meet)', frequency: 'SEMANAL', startDate: '', endDate: '', status: 'Ativo' },
        { id: 's4', startTime: '13:30', endTime: '18:00', location: 'Espaço Terapêutico Sul', frequency: 'QUINZENAL', startDate: '', endDate: '2026-08-21', status: 'Ativo' },
      ],
    },
  ]);

  const counts: Record<string, number | undefined> = pendingCounts || {};
  const numConsultas = counts.consultas || 0;
  const numReceipts = counts.receipts || 0;
  const numProntuarios = counts.prontuarios || 0;
  const numAgendamentos = counts.agendamentos || 0;

  return (
    <>
      <footer className="absolute bottom-0 left-0 w-full bg-white/95 backdrop-blur-md border-t border-purple-100 flex flex-col gap-2 z-30 shadow-2xl p-2.5 px-3">
      
      {/* 1. ÁREA DE BOTÕES CUSTOMIZÁVEIS FIXA (ACIMA DO SEARCH) */}
      <div className="w-full flex items-center justify-between gap-2 px-0.5">
        
        {/* BOTOES CUSTOMIZADOS PARA PAINEL DO DIA / ATENDIMENTO (MENU COM ÍCONES DINÂMICOS PENDENTES + BOTAO +) */}
        {currentView === 'attendance' && (
          <div className="w-full flex items-center justify-between bg-purple-50/90 p-1.5 px-3 rounded-2xl border border-purple-200 gap-2">
            
            <div className="flex items-center gap-2">
              {/* VALIDAR CONSULTAS */}
              {numConsultas > 0 && (
                <button
                  onClick={() => setCurrentView('attendance')}
                  className="relative p-2 bg-[#6B21A8] text-white rounded-xl active:scale-95 transition shadow-xs"
                  title={`${numConsultas} consulta(s) pendente(s)`}
                >
                  <Clock size={18} />
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border-2 border-white shadow-xs">
                    {numConsultas}
                  </span>
                </button>
              )}

              {/* VALIDAR RECEBIMENTOS / FINANCEIRO */}
              {numReceipts > 0 && (
                <button
                  onClick={() => setCurrentView('receipts')}
                  className="relative p-2 bg-[#6B21A8] text-white rounded-xl active:scale-95 transition shadow-xs"
                  title={`${numReceipts} recebimento(s) pendente(s)`}
                >
                  <DollarSign size={18} />
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border-2 border-white shadow-xs">
                    {numReceipts}
                  </span>
                </button>
              )}

              {/* VALIDAR PRONTUÁRIOS */}
              {numProntuarios > 0 && (
                <button
                  onClick={() => setCurrentView('clinical')}
                  className="relative p-2 bg-[#6B21A8] text-white rounded-xl active:scale-95 transition shadow-xs"
                  title={`${numProntuarios} prontuário(s) pendente(s)`}
                >
                  <FileText size={18} />
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border-2 border-white shadow-xs">
                    {numProntuarios}
                  </span>
                </button>
              )}

              {/* VALIDAR AGENDAMENTOS */}
              {numAgendamentos > 0 && (
                <button
                  onClick={() => setCurrentView('calendar')}
                  className="relative p-2 bg-[#00BFFF] text-white rounded-xl active:scale-95 transition shadow-xs"
                  title={`${numAgendamentos} agendamento(s) pendente(s)`}
                >
                  <Calendar size={18} />
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border-2 border-white shadow-xs">
                    {numAgendamentos}
                  </span>
                </button>
              )}

              {numConsultas === 0 && numReceipts === 0 && numProntuarios === 0 && numAgendamentos === 0 && (
                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-xl flex items-center gap-1">
                  <CheckCircle2 size={13} /> Tudo em Dia!
                </span>
              )}
            </div>

            {/* BOTÃO + PARA CRIAR NOVO AGENDAMENTO */}
            <button 
              onClick={onOpenAddSession}
              className="bg-[#00BFFF] hover:bg-[#009ce0] text-white p-2 rounded-xl font-black text-xs uppercase flex items-center justify-center shadow-sm active:scale-95 transition shrink-0"
              title="Criar novo agendamento"
            >
              <Plus size={20} strokeWidth={3} />
            </button>
          </div>
        )}

        {/* BOTOES CUSTOMIZADOS PARA AGENDA CALENDAR (CONFIGURAÇÕES + DIA/SEMANA/MÊS + BOTÃO + VERDE) */}
        {currentView === 'calendar' && (
          <div className="w-full flex items-center justify-between bg-purple-50/80 p-1.5 px-2.5 rounded-2xl border border-purple-200 gap-2">
            {/* BOTÃO CONFIGURAÇÕES DE AGENDAS */}
            <button 
              onClick={() => setIsCalendarSettingsOpen(true)}
              className="bg-[#6B21A8] hover:bg-[#581c87] text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition"
              title="Agendas disponíveis"
            >
              <Settings size={18} />
            </button>

            {/* SELETOR DE MODO: DIA | SEMANA | MÊS */}
            <div className="flex items-center bg-white p-0.5 rounded-xl border border-purple-200 shadow-xs">
              {(['dia', 'semana', 'mes'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setCalendarTab && setCalendarTab(tab)}
                  className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-lg transition-all ${
                    calendarTab === tab 
                      ? 'bg-[#6B21A8] text-white shadow-xs' 
                      : 'text-gray-600 hover:text-purple-900'
                  }`}
                >
                  {tab === 'dia' ? 'Dia' : tab === 'semana' ? 'Semana' : 'Mês'}
                </button>
              ))}
            </div>

            {/* BOTÃO + CRIAR EVENTO (VERDE, APENAS ÍCONE +) */}
            <button 
              onClick={onOpenAddSession}
              className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition shrink-0"
              title="Criar evento"
            >
              <Plus size={20} strokeWidth={3} />
            </button>
          </div>
        )}

        {/* BOTOES CUSTOMIZADOS PARA FINANCEIRO (4 BOTÕES APENAS ÍCONES: FILTROS; STATUS; OPERAÇÃO; ADICIONAR) */}
        {currentView === 'receipts' && (
          <div className="w-full flex items-center justify-between bg-purple-50/90 p-1.5 px-3 rounded-2xl border border-purple-200 gap-2">
            {/* 1. FILTROS */}
            <button 
              onClick={onOpenReceiptFilters}
              className="flex-1 bg-[#6B21A8] hover:bg-[#581c87] text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition"
              title="Filtros"
            >
              <Filter size={18} />
            </button>

            {/* 2. STATUS (CICLO: PENDENTE >> VALIDADO >> TODOS) */}
            <button 
              onClick={onCycleReceiptStatus}
              className={`flex-1 p-2 rounded-xl flex items-center justify-center text-white shadow-xs active:scale-95 transition ${
                receiptFilterStatus === 'pendente' 
                  ? 'bg-amber-500 hover:bg-amber-600' 
                  : receiptFilterStatus === 'validado'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#6B21A8] hover:bg-[#581c87]'
              }`}
              title={`Status: ${receiptFilterStatus.toUpperCase()}`}
            >
              {receiptFilterStatus === 'validado' ? <CheckCircle2 size={18} /> : <Clock size={18} />}
            </button>

            {/* 3. OPERAÇÃO (CICLO: RECEITAS >> DESPESAS >> TODOS) */}
            <button 
              onClick={onCycleReceiptType}
              className={`flex-1 p-2 rounded-xl flex items-center justify-center text-white shadow-xs active:scale-95 transition ${
                receiptFilterType === 'credito' 
                  ? 'bg-emerald-500 hover:bg-emerald-600' 
                  : receiptFilterType === 'debito'
                  ? 'bg-rose-500 hover:bg-rose-600'
                  : 'bg-[#6B21A8] hover:bg-[#581c87]'
              }`}
              title={`Operação: ${receiptFilterType === 'credito' ? 'RECEITAS' : receiptFilterType === 'debito' ? 'DESPESAS' : 'TODOS'}`}
            >
              <DollarSign size={18} />
            </button>

            {/* 4. ADICIONAR */}
            <button 
              onClick={onOpenAddReceipt}
              className="flex-1 bg-[#00BFFF] hover:bg-[#009ce0] text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition"
              title="Adicionar Lançamento"
            >
              <Plus size={20} strokeWidth={3} />
            </button>
          </div>
        )}

        {/* BOTOES CUSTOMIZADOS PARA PACIENTES / PESSOAS (FILTROS POR ÍCONES + BOTÃO + VERDE) */}
        {currentView === 'patients' && (
          <div className="w-full flex items-center justify-between bg-purple-50/80 p-1.5 px-2.5 rounded-2xl border border-purple-200 gap-2">
            {/* SELETOR DE MODO POR ÍCONES: PACIENTES | PESSOAS | EMPRESAS | TODOS */}
            <div className="flex items-center bg-white p-0.5 rounded-xl border border-purple-200 shadow-xs">
              {[
                { id: 'PACIENTES' as const, label: 'Pacientes', icon: <UserCheck size={16} /> },
                { id: 'PESSOAS' as const, label: 'Pessoas', icon: <Users size={16} /> },
                { id: 'EMPRESAS' as const, label: 'Empresas', icon: <Building2 size={16} /> },
                { id: 'TODOS' as const, label: 'Todos', icon: <Layers size={16} /> },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setPatientsFilter && setPatientsFilter(item.id)}
                  title={item.label}
                  className={`p-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center ${
                    patientsFilter === item.id 
                      ? 'bg-[#6B21A8] text-white shadow-xs' 
                      : 'text-gray-600 hover:text-purple-900'
                  }`}
                >
                  {item.icon}
                </button>
              ))}
            </div>

            {/* BOTÃO + (VERDE, APENAS ÍCONE +) */}
            <button 
              onClick={onOpenInviteModal}
              className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition shrink-0"
              title="Convidar / Cadastrar Pessoa"
            >
              <Plus size={20} strokeWidth={3} />
            </button>
          </div>
        )}

        {/* BOTOES CUSTOMIZADOS FIXOS PARA PRONTUÁRIO / CLINICAL (APENAS ÍCONES) */}
        {currentView === 'clinical' && (
          <div className="w-full flex flex-col gap-1">
            {selectedPatientName && (
              <div className="text-[9px] font-black uppercase text-[#6B21A8] bg-purple-50 px-2 py-0.5 rounded-md text-center border border-purple-100 truncate">
                Prontuário: <span className="text-[#00BFFF]">{selectedPatientName}</span>
              </div>
            )}
            <div className="w-full flex items-center justify-around gap-1.5 bg-purple-50/90 p-1.5 px-2 rounded-2xl border border-purple-200">
              
              {/* 1. Confidenciais + Upload (Brasão + Ícone Upload) - Ativo apenas com exatamente 1 selecionado */}
              <button 
                onClick={selectedClinicalCount === 1 ? onOpenConfidentialImport : undefined}
                disabled={selectedClinicalCount !== 1}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition ${
                  selectedClinicalCount === 1
                    ? 'bg-purple-900 hover:bg-purple-950 text-white active:scale-95 border border-purple-700'
                    : 'bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed'
                }`}
                title={selectedClinicalCount === 1 ? "Upload de Arquivos Confidenciais" : "Selecione apenas 1 prontuário"}
                aria-label="Upload de Arquivos Confidenciais"
              >
                <ShieldCheck size={18} className={selectedClinicalCount === 1 ? "text-[#00BFFF]" : "text-gray-400"} />
                <FileUp size={15} className={selectedClinicalCount === 1 ? "text-white" : "text-gray-400"} />
              </button>

              {/* 2. Ditar Nota (Lápis + Microfone) - Ativo apenas com exatamente 1 selecionado */}
              <button 
                onClick={selectedClinicalCount === 1 ? onVoiceClick : undefined}
                disabled={selectedClinicalCount !== 1}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition ${
                  selectedClinicalCount === 1
                    ? 'bg-[#6B21A8] hover:bg-[#581c87] text-white active:scale-95'
                    : 'bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed'
                }`}
                title={selectedClinicalCount === 1 ? "Ditar Nota Clínica" : "Selecione apenas 1 prontuário"}
                aria-label="Ditar Nota Clínica"
              >
                <Pencil size={15} className={selectedClinicalCount === 1 ? "text-white" : "text-gray-400"} />
                <Mic size={15} className={selectedClinicalCount === 1 ? "text-[#00BFFF]" : "text-gray-400"} />
              </button>

              {/* 3. Supervisão (Ícone Supervisor) - Ativo com 1 ou mais selecionados */}
              <button 
                onClick={selectedClinicalCount > 0 ? onSendSupervision : undefined}
                disabled={selectedClinicalCount === 0}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition ${
                  selectedClinicalCount > 0
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'
                    : 'bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed'
                }`}
                title={selectedClinicalCount > 0 ? "Enviar para Supervisão Clínica" : "Selecione ao menos 1 prontuário"}
                aria-label="Enviar para Supervisão Clínica"
              >
                <UserCheck size={20} className={selectedClinicalCount > 0 ? "text-white" : "text-gray-400"} />
              </button>

              {/* 4. Validar (Apenas ícone Check) - Ativo com 1 ou mais selecionados */}
              <button 
                onClick={selectedClinicalCount > 0 ? onToggleValidateRecord : undefined}
                disabled={selectedClinicalCount === 0}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs transition ${
                  selectedClinicalCount > 0
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95'
                    : 'bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed'
                }`}
                title={selectedClinicalCount > 0 ? "Validar Prontuário" : "Selecione ao menos 1 prontuário"}
                aria-label="Validar Prontuário"
              >
                <CheckCircle2 size={20} className={selectedClinicalCount > 0 ? "text-white" : "text-gray-400"} />
              </button>
            </div>
          </div>
        )}

        {/* BOTOES CUSTOMIZADOS PARA IMPORTAR / DOCS (SEM A PALAVRA MODOS) */}
        {currentView === 'docs' && (
          <div className="w-full flex items-center justify-around bg-purple-50 p-1.5 px-3 rounded-2xl border border-purple-200 gap-1">
            <span className="text-[10px] font-extrabold text-[#00BFFF] flex items-center gap-1">
              <FileText size={12} /> Estático
            </span>
            <span className="text-[10px] font-extrabold text-[#6B21A8] flex items-center gap-1">
              <Camera size={12} /> Câmera
            </span>
            <span className="text-[10px] font-extrabold text-sky-700 flex items-center gap-1">
              <Mic size={12} /> Mídia
            </span>
          </div>
        )}

        {/* MENU E CONFIGURAÇÕES */}
        {(currentView === 'menu' || currentView === 'settings') && (
          <div className="w-full flex items-center justify-between bg-purple-50/50 p-1.5 px-3 rounded-2xl border border-purple-100">
            <span className="text-[10px] font-black uppercase text-gray-500">Navegação Rápida Consultório Smart</span>
            <span className="text-[10px] font-extrabold text-[#6B21A8]">Medplum FHIR</span>
          </div>
        )}

      </div>

      {/* 2. BARRA PRINCIPAL COM SEARCH E NAVEGAÇÃO NATIVA */}
      <div className="flex items-center justify-between gap-2">
        <button 
          onClick={() => setCurrentView('menu')}
          className={`p-2.5 rounded-full text-white shadow-md active:scale-95 transition-all ${
            currentView === 'menu' ? 'bg-[#00BFFF] ring-3 ring-[#00BFFF]/30' : 'bg-[#6B21A8] hover:bg-[#581c87]'
          }`}
          title="Menu Principal"
          aria-label="Abrir menu"
        >
          <MoreHorizontal size={18} />
        </button>

        <button 
          onClick={() => setCurrentView('pending')}
          className={`p-2.5 rounded-full text-white shadow-md active:scale-95 transition-all relative ${
            currentView === 'pending' ? 'bg-[#00BFFF] ring-3 ring-[#00BFFF]/30' : 'bg-[#6B21A8] hover:bg-[#581c87]'
          }`}
          title="Central de Pendências (Tela 1/9)"
          aria-label="Ir para Central de Pendências"
        >
          <ListChecks size={18} />
          {(numConsultas + numReceipts + numProntuarios + numAgendamentos) > 0 && (
            <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center border-2 border-white shadow-xs">
              {(numConsultas + numReceipts + numProntuarios + numAgendamentos)}
            </span>
          )}
        </button>

        <div className="flex-1 relative">
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar pacientes, recibos..."
            className="w-full border-2 border-[#6B21A8] rounded-full py-1.5 pl-8 pr-7 focus:outline-none focus:ring-2 focus:ring-[#00BFFF] placeholder-[#6B21A8]/60 font-bold text-xs text-[#6B21A8]"
          />
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6B21A8]" size={14} />
          <button 
            type="button"
            onClick={onVoiceClick}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B21A8] hover:text-[#00BFFF] transition p-1"
            title="Comando por voz"
          >
            <Mic size={14} />
          </button>
        </div>

        <button 
          onClick={() => setCurrentView('attendance')}
          className={`p-2.5 rounded-full text-white shadow-md active:scale-95 transition-all ${
            currentView === 'attendance' ? 'bg-[#00BFFF] ring-3 ring-[#00BFFF]/30' : 'bg-[#6B21A8] hover:bg-[#581c87]'
          }`}
          title="Painel do Dia (Turnos)"
          aria-label="Ir para Painel do Dia"
        >
          <Clock size={18} />
        </button>

        <button 
          onClick={() => setCurrentView('calendar')}
          className={`p-2.5 rounded-full text-white shadow-md active:scale-95 transition-all ${
            currentView === 'calendar' ? 'bg-[#00BFFF] ring-3 ring-[#00BFFF]/30' : 'bg-[#6B21A8] hover:bg-[#581c87]'
          }`}
          title="Agenda (Google Calendar Vibe)"
          aria-label="Ir para Agenda Calendar"
        >
          <Calendar size={18} />
        </button>
      </div>

    </footer>

      {/* TELA CHEIA DE CONFIGURAÇÕES DE AGENDAS & HORÁRIOS DE TRABALHO */}
      {isCalendarSettingsOpen && (
        <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-md flex flex-col justify-between p-0 overflow-hidden animate-in fade-in">
          <div className="w-full h-full max-w-2xl mx-auto flex flex-col justify-between bg-slate-50 relative overflow-hidden sm:rounded-3xl sm:h-[92vh] sm:my-auto">
            
            {/* CABEÇALHO DA TELA CHEIA */}
            <div className="bg-[#6B21A8] text-white p-4 px-5 flex items-center justify-between shrink-0 shadow-md">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCalendarSettingsOpen(false)}
                  className="p-1.5 hover:bg-white/20 rounded-full transition cursor-pointer"
                  title="Fechar"
                >
                  <X size={22} />
                </button>
                <div>
                  <h2 className="font-black text-sm sm:text-base uppercase tracking-wider flex items-center gap-2">
                    <Settings size={18} /> Configurações da Agenda
                  </h2>
                  <span className="text-[10px] text-purple-200 font-bold block">
                    Escolha de agendas e disponibilidade de trabalho
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCalendarSettingsOpen(false)}
                className="bg-[#00BFFF] hover:bg-[#009ce0] text-white font-black text-xs uppercase px-4 py-2 rounded-full shadow-md active:scale-95 transition cursor-pointer"
              >
                Salvar
              </button>
            </div>

            {/* CORPO DO FORMULÁRIO COM ROLAGEM */}
            <div className="p-4 sm:p-6 space-y-6 text-left flex-1 overflow-y-auto bg-slate-50">
              
              {/* SEÇÃO 1: ESCOLHA DAS AGENDAS DISPONÍVEIS & BOTÃO ADICIONAR AGENDA */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <Layers size={18} className="text-[#6B21A8]" /> Agendas Disponíveis
                    </h3>
                    <p className="text-[10px] sm:text-xs text-slate-500 font-bold mt-0.5">
                      Marque as agendas que deseja exibir no calendário
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAddingNewAgenda(!isAddingNewAgenda)}
                    className="bg-purple-100 hover:bg-purple-200 text-[#6B21A8] px-3.5 py-1.5 rounded-xl text-[10px] sm:text-xs font-black uppercase flex items-center gap-1 transition cursor-pointer border border-purple-200 shadow-2xs"
                  >
                    <Plus size={14} strokeWidth={3} />
                    <span>{isAddingNewAgenda ? 'Cancelar' : 'Adicionar Agenda'}</span>
                  </button>
                </div>

                {/* FORMULÁRIO PARA ADICIONAR NOVA AGENDA */}
                {isAddingNewAgenda && (
                  <div className="bg-purple-50/80 p-3.5 rounded-2xl border-2 border-purple-200 space-y-3 animate-in fade-in zoom-in-95">
                    <span className="text-[10px] font-black uppercase text-[#6B21A8] block">
                      Nova Agenda de Agendamentos
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newAgendaName}
                        onChange={(e) => setNewAgendaName(e.target.value)}
                        placeholder="Ex: SUPERVISÃO CLÍNICA, CONVÊNIOS"
                        className="flex-1 border-2 border-purple-200 rounded-xl p-2 text-xs font-bold text-slate-800 bg-white focus:border-[#6B21A8] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newAgendaName.trim()) return;
                          setCustomAgendas(prev => [
                            ...prev,
                            {
                              id: newAgendaName.trim().toUpperCase(),
                              name: newAgendaName.trim().toUpperCase(),
                              color: newAgendaColor,
                              active: true
                            }
                          ]);
                          setNewAgendaName('');
                          setIsAddingNewAgenda(false);
                        }}
                        className="bg-[#6B21A8] hover:bg-[#581c87] text-white px-3.5 py-2 rounded-xl text-xs font-black uppercase flex items-center gap-1 transition shadow-2xs cursor-pointer"
                      >
                        <Check size={14} strokeWidth={3} /> Salvar
                      </button>
                    </div>

                    {/* SELETOR DE COR */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Cor da Agenda:</span>
                      {[
                        { bg: 'bg-[#6B21A8]', label: 'Roxo' },
                        { bg: 'bg-[#00BFFF]', label: 'Ciano' },
                        { bg: 'bg-emerald-600', label: 'Verde' },
                        { bg: 'bg-amber-500', label: 'Laranja' },
                        { bg: 'bg-rose-600', label: 'Rosa' },
                        { bg: 'bg-indigo-600', label: 'Índigo' },
                      ].map(c => (
                        <button
                          key={c.bg}
                          type="button"
                          onClick={() => setNewAgendaColor(c.bg)}
                          className={`w-6 h-6 rounded-full ${c.bg} ${newAgendaColor === c.bg ? 'ring-2 ring-slate-800 ring-offset-2 scale-110' : 'opacity-70'} transition cursor-pointer`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* LISTA DAS AGENDAS PADRÃO E CUSTOMIZADAS */}
                <div className="space-y-2">
                  <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-purple-50/50 cursor-pointer transition">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#6B21A8]"></span>
                      <div>
                        <span className="text-xs font-black text-slate-800 uppercase block">PACIENTES</span>
                        <span className="text-[10px] text-slate-500 font-medium">Atendimentos clínicos e consultas</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={activeCalendars.PACIENTES}
                      onChange={() => setActiveCalendars && setActiveCalendars(prev => ({ ...prev, PACIENTES: !prev.PACIENTES }))}
                      className="w-5 h-5 accent-[#6B21A8] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-sky-50/50 cursor-pointer transition">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#00BFFF]"></span>
                      <div>
                        <span className="text-xs font-black text-slate-800 uppercase block">FINANCEIRO</span>
                        <span className="text-[10px] text-slate-500 font-medium">Vencimentos e compromissos fiscais</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={activeCalendars.FINANCEIRO}
                      onChange={() => setActiveCalendars && setActiveCalendars(prev => ({ ...prev, FINANCEIRO: !prev.FINANCEIRO }))}
                      className="w-5 h-5 accent-[#00BFFF] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-indigo-50/50 cursor-pointer transition">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3.5 h-3.5 rounded-full bg-indigo-600"></span>
                      <div>
                        <span className="text-xs font-black text-slate-800 uppercase block">PESSOAL</span>
                        <span className="text-[10px] text-slate-500 font-medium">Compromissos particulares e lazer</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={activeCalendars.PESSOAL}
                      onChange={() => setActiveCalendars && setActiveCalendars(prev => ({ ...prev, PESSOAL: !prev.PESSOAL }))}
                      className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                    />
                  </label>

                  {/* AGENDAS CRIADAS PELO USUÁRIO */}
                  {customAgendas.map(ca => (
                    <label key={ca.id} className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-emerald-50/50 cursor-pointer transition">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-3.5 h-3.5 rounded-full ${ca.color}`}></span>
                        <div>
                          <span className="text-xs font-black text-slate-800 uppercase block">{ca.name}</span>
                          <span className="text-[10px] text-slate-500 font-medium">Agenda personalizada</span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={ca.active}
                        onChange={() => {
                          setCustomAgendas(prev => prev.map(item => item.id === ca.id ? { ...item, active: !item.active } : item));
                        }}
                        className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* SEÇÃO 2: FÉRIAS DA AGENDA */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <Palmtree size={18} className="text-amber-500" /> Férias & Bloqueios da Agenda
                    </h3>
                    <p className="text-[10px] sm:text-xs text-slate-500 font-bold mt-0.5">
                      Defina seu período de descanso para pausar agendamentos e automações
                    </p>
                  </div>
                </div>

                {/* LINHA PRINCIPAL: TEXTO SUBLINHADO CLICÁVEL COM RÓTULO DINÂMICO DE FÉRIAS */}
                <div className="space-y-3 text-left">
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setIsVacationPickerOpen(!isVacationPickerOpen)}
                      className={`text-left transition cursor-pointer flex items-center gap-1.5 ${
                        vacationState.active
                          ? getVacationStatus(vacationState.active, vacationState.startDate, vacationState.endDate) === 'FÉRIAS PROGRAMADAS'
                            ? 'text-blue-800 font-black'
                            : 'text-amber-800 font-black'
                          : 'text-slate-400 hover:text-slate-600 font-extrabold'
                      }`}
                    >
                      {/* SINAL DE (CHECK) DISCRETO AO LADO DO TEXTO QUANDO ATIVO OU PROGRAMADO */}
                      {vacationState.active && (
                        <Check
                          size={16}
                          className={
                            getVacationStatus(vacationState.active, vacationState.startDate, vacationState.endDate) === 'FÉRIAS PROGRAMADAS'
                              ? 'text-blue-700 shrink-0'
                              : 'text-amber-700 shrink-0'
                          }
                          strokeWidth={3}
                        />
                      )}
                      
                      <span className="underline decoration-2 underline-offset-4 text-xs sm:text-sm uppercase tracking-wider">
                        {getVacationLabel(vacationState.active, vacationState.startDate, vacationState.endDate)}
                      </span>
                    </button>
                  </div>

                  {/* CALENDÁRIO / SELETOR DE DATAS DE FÉRIAS */}
                  {isVacationPickerOpen && (
                    <div className="bg-amber-50/80 p-4 rounded-2xl border-2 border-amber-200 space-y-3 animate-in fade-in zoom-in-95">
                      <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                        <span className="text-xs font-black uppercase text-amber-900 flex items-center gap-1.5">
                          <CalendarDays size={16} className="text-amber-600" /> Selecionar Período de Férias
                        </span>
                        <span className="text-[10px] font-bold text-amber-700">Escolha 2 datas (Início e Fim)</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-black uppercase text-amber-800 block mb-1">
                            1ª Data (Início das Férias)
                          </label>
                          <input
                            type="date"
                            value={vacationState.startDate}
                            onChange={(e) => {
                              const val = e.target.value;
                              setVacationState(prev => ({ ...prev, startDate: val }));
                            }}
                            className="w-full border-2 border-amber-200 rounded-xl p-2 text-xs font-bold text-slate-800 bg-white focus:border-amber-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase text-amber-800 block mb-1">
                            2ª Data (Fim das Férias)
                          </label>
                          <input
                            type="date"
                            value={vacationState.endDate}
                            onChange={(e) => {
                              const val = e.target.value;
                              setVacationState(prev => ({ ...prev, endDate: val }));
                            }}
                            className="w-full border-2 border-amber-200 rounded-xl p-2 text-xs font-bold text-slate-800 bg-white focus:border-amber-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* CONFIRMAÇÃO / DESATIVAÇÃO */}
                      <div className="flex items-center justify-end pt-1 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          {vacationState.active && (
                            <button
                              type="button"
                              onClick={() => {
                                setVacationState(prev => ({ ...prev, active: false }));
                                setIsVacationPickerOpen(false);
                              }}
                              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs uppercase px-3 py-1.5 rounded-xl transition cursor-pointer"
                            >
                              Desativar Férias
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (vacationState.startDate && vacationState.endDate) {
                                setVacationState(prev => ({
                                  ...prev,
                                  active: true,
                                  notifyPatients: true,
                                  proposeReplacement: true,
                                }));
                              }
                              setIsVacationPickerOpen(false);
                            }}
                            className="bg-amber-600 hover:bg-amber-700 text-white font-black text-xs uppercase px-4 py-1.5 rounded-xl shadow-2xs transition cursor-pointer flex items-center gap-1"
                          >
                            <Check size={14} strokeWidth={3} /> Ativar Férias
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUB-OPÇÕES DAS FÉRIAS (EXIBIDAS LOGO ABAIXO QUANDO ATIVADAS OU PROGRAMADAS) */}
                  {vacationState.active && (
                    <div className="space-y-2 pt-2 border-t border-slate-100 animate-in fade-in">
                      
                      {/* OPÇÃO 1: NOTIFICAR PACIENTES AGENDADOS */}
                      <button
                        type="button"
                        onClick={() => setVacationState(prev => ({ ...prev, notifyPatients: !prev.notifyPatients }))}
                        className={`w-full text-left transition cursor-pointer flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100/60 ${
                          vacationState.notifyPatients
                            ? 'text-slate-800 font-extrabold'
                            : 'text-slate-400 hover:text-slate-600 font-bold'
                        }`}
                      >
                        {vacationState.notifyPatients && (
                          <Check size={14} className="text-slate-800 shrink-0" strokeWidth={3} />
                        )}
                        <span className="text-[11px] sm:text-xs uppercase tracking-wide underline decoration-1 underline-offset-2">
                          NOTIFICAR PACIENTES AGENDADOS
                        </span>
                      </button>

                      {/* OPÇÃO 2: PROPÔR REPOSIÇÃO PRÉ FÉRIAS AOS PACIENTES */}
                      <button
                        type="button"
                        onClick={() => setVacationState(prev => ({ ...prev, proposeReplacement: !prev.proposeReplacement }))}
                        className={`w-full text-left transition cursor-pointer flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100/60 ${
                          vacationState.proposeReplacement
                            ? 'text-slate-800 font-extrabold'
                            : 'text-slate-400 hover:text-slate-600 font-bold'
                        }`}
                      >
                        {vacationState.proposeReplacement && (
                          <Check size={14} className="text-slate-800 shrink-0" strokeWidth={3} />
                        )}
                        <span className="text-[11px] sm:text-xs uppercase tracking-wide underline decoration-1 underline-offset-2">
                          PROPÔR REPOSIÇÃO PRÉ FÉRIAS AOS PACIENTES
                        </span>
                      </button>

                      {/* REGRA FUNCIONAL DE BLOQUEIO */}
                      <div className="bg-amber-50/60 border border-amber-200/80 p-3 rounded-2xl text-[10px] text-amber-900 leading-relaxed font-semibold flex items-start gap-2 mt-1">
                        <ShieldCheck size={16} className="text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Agenda Bloqueada nas Férias:</strong> O sistema bloqueia a agenda e não valida agendamentos automáticos. Apenas compromissos criados manualmente por você (psicólogo) serão criados e validados com o paciente.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SEÇÃO 3: HORÁRIO E MÚLTIPLOS LOCAIS DE TRABALHO (FLEXÍVEL POR AGRUPAMENTO DE DIAS) */}
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                    <Clock size={18} className="text-[#00BFFF]" /> Horário e Local de Trabalho
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-bold mt-0.5">
                    Selecione os dias da semana e configure quantos turnos e locais desejar
                  </p>
                </div>

                {/* LISTA DE CARDS DE DIAS (DAY BLOCKS) */}
                <div className="space-y-4">
                  {dayBlocks.map((block, blockIdx) => (
                    <div
                      key={block.id}
                      className="p-4 rounded-3xl border-2 border-purple-100 bg-purple-50/20 space-y-3.5 relative shadow-2xs"
                    >
                      {/* TOPO DO CARD: 7 CHECKBOXES COM TEXTO MINÚSCULO EM CINZA CLARO DA ABREVIAÇÃO DO DIA */}
                      <div className="flex items-center justify-between border-b border-purple-100/80 pb-3 flex-wrap gap-2">
                        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                          {WEEK_DAYS.map((day) => {
                            const isChecked = block.selectedDays.includes(day.id);
                            return (
                              <label key={day.id} className="flex flex-col items-center cursor-pointer group">
                                <span className="text-[9px] font-extrabold uppercase text-slate-400 group-hover:text-slate-600 mb-1">
                                  {day.label}
                                </span>
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {
                                    setDayBlocks(prev =>
                                      prev.map((b, i) => {
                                        if (i === blockIdx) {
                                          const newDays = isChecked
                                            ? b.selectedDays.filter(d => d !== day.id)
                                            : [...b.selectedDays, day.id];
                                          return { ...b, selectedDays: newDays };
                                        }
                                        return b;
                                      })
                                    );
                                  }}
                                  className="w-4 h-4 accent-[#6B21A8] rounded cursor-pointer"
                                />
                              </label>
                            );
                          })}
                        </div>

                        {/* EXCLUIR CARD DE DIA (SE HOUVER MAIS DE UM) */}
                        {dayBlocks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setDayBlocks(prev => prev.filter((_, i) => i !== blockIdx));
                            }}
                            className="text-slate-400 hover:text-rose-600 transition p-1 cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                            title="Remover este agrupamento de dias"
                          >
                            <Trash2 size={14} /> <span>Excluir Dia</span>
                          </button>
                        )}
                      </div>

                      {/* LISTA DOS SUBCARDS DE TURNOS DENTRO DESTE DIA */}
                      <div className="space-y-3">
                        {block.shifts.map((shift, shiftIdx) => (
                          <div
                            key={shift.id}
                            className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5"
                          >
                            <div className="flex items-center justify-between text-[10px] font-black uppercase border-b border-slate-100 pb-1.5 flex-wrap gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="flex items-center gap-1 text-[#6B21A8]">
                                  <Briefcase size={12} /> Turno {shiftIdx + 1}
                                </span>

                                {/* TEXTO CLICÁVEL SUBLINHADO: SEMANAL / QUINZENAL DE DD/MM/YY ATÉ DD/MM/YY */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDayBlocks(prev =>
                                      prev.map((b, i) => {
                                        if (i === blockIdx) {
                                          const updated = [...b.shifts];
                                          const curr = updated[shiftIdx];
                                          const nextIsOpen = !curr.isRecurrenceOpen;
                                          updated[shiftIdx] = {
                                            ...curr,
                                            isRecurrenceOpen: nextIsOpen,
                                            isPausePanelOpen: false,
                                            tempFrequency: curr.tempFrequency || curr.frequency || 'SEMANAL',
                                            tempStartDate: curr.tempStartDate !== undefined ? curr.tempStartDate : (curr.startDate || ''),
                                            tempEndDate: curr.tempEndDate !== undefined ? curr.tempEndDate : (curr.endDate || ''),
                                          };
                                          return { ...b, shifts: updated };
                                        }
                                        return b;
                                      })
                                    );
                                  }}
                                  className="underline decoration-1 underline-offset-2 text-[10px] font-extrabold uppercase text-[#6B21A8] hover:text-[#581c87] transition cursor-pointer flex items-center gap-1 bg-purple-50/80 px-2 py-0.5 rounded-md border border-purple-100"
                                  title="Alterar ocorrência do turno"
                                >
                                  <Repeat size={11} className="text-[#6B21A8]" />
                                  <span>
                                    {getRecurrenceLabel(shift.frequency)}
                                  </span>
                                </button>

                                {/* TEXTO CLICÁVEL DISCRETO DE STATUS: PAUSAR, REATIVAR OU PROGRAMADO */}
                                {shift.status === 'StandBy' ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updated = [...b.shifts];
                                            const curr = updated[shiftIdx];
                                            const nextIsOpen = !curr.isPausePanelOpen;
                                            updated[shiftIdx] = {
                                              ...curr,
                                              isPausePanelOpen: nextIsOpen,
                                              isRecurrenceOpen: false,
                                              tempPauseStartDate: curr.tempPauseStartDate !== undefined ? curr.tempPauseStartDate : (curr.pauseStartDate || ''),
                                              tempPauseEndDate: curr.tempPauseEndDate !== undefined ? curr.tempPauseEndDate : (curr.pauseEndDate || ''),
                                            };
                                            return { ...b, shifts: updated };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="underline decoration-1 underline-offset-2 text-[9px] font-black uppercase text-amber-700 hover:text-amber-900 transition cursor-pointer flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200"
                                    title="Turno em StandBy (Pausado) - Clique para Reativar ou Configurar"
                                  >
                                    <PauseCircle size={10} className="text-amber-700" />
                                    <span>REATIVAR</span>
                                  </button>
                                ) : shift.status === 'Programado' ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updated = [...b.shifts];
                                            const curr = updated[shiftIdx];
                                            const nextIsOpen = !curr.isPausePanelOpen;
                                            updated[shiftIdx] = {
                                              ...curr,
                                              isPausePanelOpen: nextIsOpen,
                                              isRecurrenceOpen: false,
                                              tempPauseStartDate: curr.tempPauseStartDate !== undefined ? curr.tempPauseStartDate : (curr.pauseStartDate || ''),
                                              tempPauseEndDate: curr.tempPauseEndDate !== undefined ? curr.tempPauseEndDate : (curr.pauseEndDate || ''),
                                            };
                                            return { ...b, shifts: updated };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="underline decoration-1 underline-offset-2 text-[9px] font-black uppercase text-blue-700 hover:text-blue-900 transition cursor-pointer flex items-center gap-1 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200"
                                    title="Pausa Programada - Clique para Configurar"
                                  >
                                    <Clock size={10} className="text-blue-700" />
                                    <span>PROGRAMADO</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updated = [...b.shifts];
                                            const curr = updated[shiftIdx];
                                            const nextIsOpen = !curr.isPausePanelOpen;
                                            updated[shiftIdx] = {
                                              ...curr,
                                              isPausePanelOpen: nextIsOpen,
                                              isRecurrenceOpen: false,
                                              tempPauseStartDate: curr.tempPauseStartDate !== undefined ? curr.tempPauseStartDate : (curr.pauseStartDate || ''),
                                              tempPauseEndDate: curr.tempPauseEndDate !== undefined ? curr.tempPauseEndDate : (curr.pauseEndDate || ''),
                                            };
                                            return { ...b, shifts: updated };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="underline decoration-1 underline-offset-2 text-[9px] font-extrabold uppercase text-slate-400 hover:text-[#6B21A8] transition cursor-pointer flex items-center gap-1 px-1 py-0.5"
                                    title="Pausar agendamentos por convite neste turno"
                                  >
                                    <span>PAUSAR</span>
                                  </button>
                                )}
                              </div>

                              {/* EXCLUIR TURNO SE HOUVER MAIS DE 1 */}
                              {block.shifts.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDayBlocks(prev =>
                                      prev.map((b, i) => {
                                        if (i === blockIdx) {
                                          return {
                                            ...b,
                                            shifts: b.shifts.filter((_, idx) => idx !== shiftIdx),
                                          };
                                        }
                                        return b;
                                      })
                                    );
                                  }}
                                  className="text-slate-400 hover:text-rose-600 transition cursor-pointer flex items-center gap-1"
                                  title="Remover este turno"
                                >
                                  <Trash2 size={13} /> <span className="text-[9px]">Excluir</span>
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                              {/* HORÁRIOS: INÍCIO E FIM */}
                              <div className="flex items-center gap-2">
                                <div className="flex-1">
                                  <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">
                                    Início
                                  </label>
                                  <input
                                    type="time"
                                    value={shift.startTime}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updatedShifts = [...b.shifts];
                                            updatedShifts[shiftIdx].startTime = val;
                                            return { ...b, shifts: updatedShifts };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="w-full border border-slate-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:border-[#6B21A8] focus:outline-none"
                                  />
                                </div>

                                <span className="text-xs text-slate-400 font-bold self-end pb-2">às</span>

                                <div className="flex-1">
                                  <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">
                                    Fim
                                  </label>
                                  <input
                                    type="time"
                                    value={shift.endTime}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updatedShifts = [...b.shifts];
                                            updatedShifts[shiftIdx].endTime = val;
                                            return { ...b, shifts: updatedShifts };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="w-full border border-slate-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:border-[#6B21A8] focus:outline-none"
                                  />
                                </div>
                              </div>

                              {/* LOCAL DE TRABALHO */}
                              <div>
                                <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5 flex items-center gap-1">
                                  <MapPin size={11} className="text-[#6B21A8]" /> Local de Trabalho
                                </label>
                                <input
                                  type="text"
                                  value={shift.location}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setDayBlocks(prev =>
                                      prev.map((b, i) => {
                                        if (i === blockIdx) {
                                          const updatedShifts = [...b.shifts];
                                          updatedShifts[shiftIdx].location = val;
                                          return { ...b, shifts: updatedShifts };
                                        }
                                        return b;
                                      })
                                    );
                                  }}
                                  placeholder="Ex: Consultório Principal, Clínica B, Online"
                                  className="w-full border border-slate-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:border-[#6B21A8] focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* PAINEL EXPANSÍVEL DE ALTERAÇÃO DA OCORRÊNCIA */}
                            {shift.isRecurrenceOpen && (
                              <div className="bg-purple-50/80 p-3 rounded-2xl border border-purple-200/90 space-y-3 animate-in fade-in mt-2 text-left">
                                <div className="flex items-center justify-between border-b border-purple-200/60 pb-1.5">
                                  <span className="text-[10px] font-black uppercase text-purple-900 flex items-center gap-1">
                                    <Repeat size={12} className="text-purple-700" /> Configurar Ocorrência do Turno
                                  </span>
                                </div>

                                {/* OPÇÕES: SEMANAL, QUINZENAL, MENSAL */}
                                <div>
                                  <label className="text-[9px] font-black uppercase text-slate-500 block mb-1">
                                    Frequência de Atendimento
                                  </label>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {(['SEMANAL', 'QUINZENAL', 'MENSAL'] as const).map((freq) => {
                                      const isSelected = (shift.tempFrequency || shift.frequency || 'SEMANAL') === freq;
                                      return (
                                        <button
                                          key={freq}
                                          type="button"
                                          onClick={() => {
                                            setDayBlocks(prev =>
                                              prev.map((b, i) => {
                                                if (i === blockIdx) {
                                                  const updated = [...b.shifts];
                                                  updated[shiftIdx] = {
                                                    ...updated[shiftIdx],
                                                    tempFrequency: freq,
                                                  };
                                                  return { ...b, shifts: updated };
                                                }
                                                return b;
                                              })
                                            );
                                          }}
                                          className={`py-1 px-2 rounded-lg text-[10px] font-black uppercase transition cursor-pointer border ${
                                            isSelected
                                              ? 'bg-[#6B21A8] text-white border-[#6B21A8] shadow-2xs'
                                              : 'bg-white text-slate-600 border-slate-200 hover:bg-purple-100/50'
                                          }`}
                                        >
                                          {freq}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* DATAS DE INÍCIO E TÉRMINO */}
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="text-[9px] font-black uppercase text-slate-500 block mb-1">
                                      Inicia em:
                                    </label>
                                    <input
                                      type="date"
                                      value={shift.tempStartDate !== undefined ? shift.tempStartDate : (shift.startDate || '')}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setDayBlocks(prev =>
                                          prev.map((b, i) => {
                                            if (i === blockIdx) {
                                              const updated = [...b.shifts];
                                              updated[shiftIdx] = {
                                                ...updated[shiftIdx],
                                                tempStartDate: val,
                                              };
                                              return { ...b, shifts: updated };
                                            }
                                            return b;
                                          })
                                        );
                                      }}
                                      className="w-full border border-purple-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-white focus:border-[#6B21A8] focus:outline-none"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[9px] font-black uppercase text-slate-500 block mb-1">
                                      Termina em:
                                    </label>
                                    <input
                                      type="date"
                                      value={shift.tempEndDate !== undefined ? shift.tempEndDate : (shift.endDate || '')}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setDayBlocks(prev =>
                                          prev.map((b, i) => {
                                            if (i === blockIdx) {
                                              const updated = [...b.shifts];
                                              updated[shiftIdx] = {
                                                ...updated[shiftIdx],
                                                tempEndDate: val,
                                              };
                                              return { ...b, shifts: updated };
                                            }
                                            return b;
                                          })
                                        );
                                      }}
                                      className="w-full border border-purple-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-white focus:border-[#6B21A8] focus:outline-none"
                                    />
                                  </div>
                                </div>

                                {/* BOTÃO SALVAR */}
                                <div className="flex items-center justify-end gap-2 pt-1 border-t border-purple-200/50">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updated = [...b.shifts];
                                            const s = updated[shiftIdx];
                                            const finalFreq = s.tempFrequency || s.frequency || 'SEMANAL';
                                            const finalStart = s.tempStartDate !== undefined ? s.tempStartDate : (s.startDate || '');
                                            const finalEnd = s.tempEndDate !== undefined ? s.tempEndDate : (s.endDate || '');
                                            updated[shiftIdx] = {
                                              ...s,
                                              frequency: finalFreq,
                                              startDate: finalStart,
                                              endDate: finalEnd,
                                              isRecurrenceOpen: false,
                                            };
                                            return { ...b, shifts: updated };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="bg-[#6B21A8] hover:bg-[#581c87] text-white font-black text-[10px] uppercase px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
                                  >
                                    <Check size={12} strokeWidth={3} /> Salvar
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* PAINEL EXPANSÍVEL DE PAUSA DO TURNO (STATUS: ATIVO / STANDBY / PROGRAMADO) */}
                            {shift.isPausePanelOpen && (
                              <div className="bg-amber-50/90 p-3 rounded-2xl border border-amber-200/90 space-y-3 animate-in fade-in mt-2 text-left">
                                <div className="flex items-center justify-between border-b border-amber-200/60 pb-1.5">
                                  <span className="text-[10px] font-black uppercase text-amber-900 flex items-center gap-1">
                                    <PauseCircle size={12} className="text-amber-700" /> Configurar Pausa do Turno
                                  </span>
                                  <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-md bg-white border border-amber-200 text-amber-800">
                                    Status: {shift.status || 'Ativo'}
                                  </span>
                                </div>

                                {/* DATAS DE INÍCIO E FIM DA PAUSA */}
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="text-[9px] font-black uppercase text-slate-600 block mb-1">
                                      Início da Pausa:
                                    </label>
                                    <input
                                      type="date"
                                      value={shift.tempPauseStartDate !== undefined ? shift.tempPauseStartDate : (shift.pauseStartDate || '')}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setDayBlocks(prev =>
                                          prev.map((b, i) => {
                                            if (i === blockIdx) {
                                              const updated = [...b.shifts];
                                              updated[shiftIdx] = {
                                                ...updated[shiftIdx],
                                                tempPauseStartDate: val,
                                              };
                                              return { ...b, shifts: updated };
                                            }
                                            return b;
                                          })
                                        );
                                      }}
                                      className="w-full border border-amber-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-white focus:border-amber-600 focus:outline-none"
                                    />
                                  </div>

                                  <div>
                                    <label className="text-[9px] font-black uppercase text-slate-600 block mb-1">
                                      Fim da Pausa:
                                    </label>
                                    <input
                                      type="date"
                                      value={shift.tempPauseEndDate !== undefined ? shift.tempPauseEndDate : (shift.pauseEndDate || '')}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setDayBlocks(prev =>
                                          prev.map((b, i) => {
                                            if (i === blockIdx) {
                                              const updated = [...b.shifts];
                                              updated[shiftIdx] = {
                                                ...updated[shiftIdx],
                                                tempPauseEndDate: val,
                                              };
                                              return { ...b, shifts: updated };
                                            }
                                            return b;
                                          })
                                        );
                                      }}
                                      className="w-full border border-amber-200 rounded-xl p-1.5 text-xs font-bold text-slate-800 bg-white focus:border-amber-600 focus:outline-none"
                                    />
                                  </div>
                                </div>

                                {/* BOTÕES DE AÇÃO */}
                                <div className="flex items-center justify-between pt-1 border-t border-amber-200/50">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updated = [...b.shifts];
                                            updated[shiftIdx] = {
                                              ...updated[shiftIdx],
                                              status: 'Ativo',
                                              pauseStartDate: '',
                                              pauseEndDate: '',
                                              tempPauseStartDate: '',
                                              tempPauseEndDate: '',
                                              isPausePanelOpen: false,
                                            };
                                            return { ...b, shifts: updated };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="text-[9.5px] font-bold text-slate-600 hover:text-[#6B21A8] underline transition cursor-pointer"
                                  >
                                    Reativar Turno (Ativo)
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDayBlocks(prev =>
                                        prev.map((b, i) => {
                                          if (i === blockIdx) {
                                            const updated = [...b.shifts];
                                            const s = updated[shiftIdx];
                                            const pStart = s.tempPauseStartDate !== undefined ? s.tempPauseStartDate : (s.pauseStartDate || '');
                                            const pEnd = s.tempPauseEndDate !== undefined ? s.tempPauseEndDate : (s.pauseEndDate || '');
                                            const computedStatus = computeShiftStatus(pStart, pEnd);

                                            updated[shiftIdx] = {
                                              ...s,
                                              status: computedStatus,
                                              pauseStartDate: pStart,
                                              pauseEndDate: pEnd,
                                              isPausePanelOpen: false,
                                            };
                                            return { ...b, shifts: updated };
                                          }
                                          return b;
                                        })
                                      );
                                    }}
                                    className="bg-amber-700 hover:bg-amber-800 text-white font-black text-[10px] uppercase px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
                                  >
                                    <Check size={12} strokeWidth={3} /> OK
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* BASE DO CARD: TEXTO SUBLINHADO CLICÁVEL "+ TURNO" (SEM MOLDURA DE BOTÃO) */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setDayBlocks(prev =>
                              prev.map((b, i) => {
                                if (i === blockIdx) {
                                  const newShift = {
                                    id: Date.now().toString(),
                                    startTime: '14:00',
                                    endTime: '18:00',
                                    location: 'Consultório Secundário',
                                    frequency: 'SEMANAL' as const,
                                    endDate: '',
                                  };
                                  return { ...b, shifts: [...b.shifts, newShift] };
                                }
                                return b;
                              })
                            );
                          }}
                          className="underline decoration-2 underline-offset-4 text-xs font-black uppercase text-[#6B21A8] hover:text-[#581c87] transition cursor-pointer flex items-center gap-1"
                        >
                          <Plus size={14} strokeWidth={3} /> TURNO
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* IMEDIATAMENTE ABAIXO DO CARD: TEXTO CLICÁVEL SUBLINHADO "+ DIA" */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDayBlocks(prev => [
                        ...prev,
                        {
                          id: Date.now().toString(),
                          selectedDays: ['SAB'],
                          shifts: [
                            {
                              id: Date.now().toString() + '-shift',
                              startTime: '08:00',
                              endTime: '12:00',
                              location: 'Atendimento Domiciliar / Eventual',
                              frequency: 'SEMANAL',
                              endDate: '',
                            },
                          ],
                        },
                      ]);
                    }}
                    className="underline decoration-2 underline-offset-4 text-xs sm:text-sm font-black uppercase text-[#6B21A8] hover:text-[#581c87] transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus size={16} strokeWidth={3} /> DIA
                  </button>
                </div>
              </div>

              {/* SEÇÃO: CONFIGURAÇÃO DE ENVIO AUTOMÁTICO DE HORÁRIOS PARA REAGENDAMENTO */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-3xl border border-slate-200 space-y-4 text-left">
                <div className="border-b border-slate-200 pb-2">
                  <h3 className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                    <Send size={16} className="text-[#6B21A8]" /> Propostas de Reagendamento ao Paciente
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-bold mt-0.5">
                    Escolha a forma como os horários são encaminhados ao paciente ao sugerir reposição
                  </p>
                </div>

                <div className="pt-1 flex items-center">
                  <button
                    type="button"
                    onClick={() => setAutoSendFiveSlots(!autoSendFiveSlots)}
                    className="transition cursor-pointer flex items-center gap-2 group"
                  >
                    {autoSendFiveSlots && (
                      <Check size={14} className="text-slate-800 shrink-0" strokeWidth={3} />
                    )}
                    <span
                      className={`underline decoration-1 underline-offset-4 text-xs sm:text-sm font-bold uppercase tracking-wider transition ${
                        autoSendFiveSlots
                          ? 'text-slate-800 font-extrabold'
                          : 'text-slate-400 hover:text-slate-600 font-bold'
                      }`}
                    >
                      ENVIAR AUTOMATICAMENTE 5 OPÇÕES DE HORÁRIOS DISPONÍVEIS
                    </span>
                  </button>
                </div>

                {/* ATALHOS CLICÁVEIS PARA PASSO 3 E TESTES DE CHOQUES */}
                <div className="pt-2 border-t border-slate-200/60 flex flex-col gap-2">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
                    Visões & Ferramentas de Teste:
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setIsCalendarSettingsOpen(false);
                      if (onOpenRescheduleProposalMode) onOpenRescheduleProposalMode('passo3_paciente');
                    }}
                    className="underline decoration-1 underline-offset-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 hover:text-[#6B21A8] transition cursor-pointer text-left flex items-center gap-2"
                  >
                    <Clock size={14} className="text-purple-600 shrink-0" />
                    <span>Passo 3: visão do paciente</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsCalendarSettingsOpen(false);
                      if (onOpenRescheduleProposalMode) onOpenRescheduleProposalMode('simuladores');
                    }}
                    className="underline decoration-1 underline-offset-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 hover:text-purple-900 transition cursor-pointer text-left flex items-center gap-2"
                  >
                    <ShieldAlert size={14} className="text-purple-600 shrink-0" />
                    <span>Testes & Choques</span>
                  </button>
                </div>
              </div>

            </div>

            {/* RODAPÉ FIXO DA TELA CHEIA DE CONFIGURAÇÕES */}
            <div className="p-4 bg-white border-t border-slate-200 shrink-0 flex items-center justify-between gap-3 shadow-md">
              <button
                type="button"
                onClick={() => setIsCalendarSettingsOpen(false)}
                className="py-3 px-5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-full font-black text-xs uppercase transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => setIsCalendarSettingsOpen(false)}
                className="flex-1 py-3 bg-[#6B21A8] hover:bg-[#581c87] text-white rounded-full font-black text-xs uppercase shadow-md active:scale-95 transition cursor-pointer"
              >
                Salvar Configurações
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
