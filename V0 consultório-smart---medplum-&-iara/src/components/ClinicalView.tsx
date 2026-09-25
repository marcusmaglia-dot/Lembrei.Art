import React, { useState, useEffect } from 'react';
import { Brain, Sparkles, Maximize2, X, ShieldCheck, User, Check, CheckCircle2, Mic, Send, FileUp, UserCheck, UserX, Plus, Share2, Copy, MessageSquare, UserPlus, Link2, Pencil, ChevronLeft, ChevronRight, FileText, Calendar, Bot } from 'lucide-react';
import { Header } from './Header';
import { DocsView } from './DocsView';
import { PatientRecord, PatientProfile } from '../types';
import { PatientFormModal } from './PatientFormModal';

export type { PatientRecord };

interface ClinicalViewProps {
  searchQuery?: string;
  isConfidentialModalOpen?: boolean;
  setIsConfidentialModalOpen?: (open: boolean) => void;
  isSupervisionModalOpen?: boolean;
  setIsSupervisionModalOpen?: (open: boolean) => void;
  selectedRecordId?: number;
  setSelectedRecordId?: (id: number) => void;
  selectedRecordIds?: number[];
  setSelectedRecordIds?: (ids: number[]) => void;
  patientRecords?: PatientRecord[];
  setPatientRecords?: React.Dispatch<React.SetStateAction<PatientRecord[]>>;
  patientProfiles?: PatientProfile[];
  onSavePatientProfile?: (updatedProfile: PatientProfile) => void;
}

export const ClinicalView: React.FC<ClinicalViewProps> = ({ 
  searchQuery = '',
  isConfidentialModalOpen: externalConfidentialOpen,
  setIsConfidentialModalOpen: externalSetConfidentialOpen,
  isSupervisionModalOpen: externalSupervisionOpen,
  setIsSupervisionModalOpen: externalSetSupervisionOpen,
  selectedRecordId: externalSelectedRecordId,
  setSelectedRecordId: externalSetSelectedRecordId,
  selectedRecordIds: externalSelectedRecordIds,
  setSelectedRecordIds: externalSetSelectedRecordIds,
  patientRecords: externalPatientRecords,
  setPatientRecords: externalSetPatientRecords,
  patientProfiles = [],
  onSavePatientProfile
}) => {
  const [internalPatientRecords, setInternalPatientRecords] = useState<PatientRecord[]>([
    {
      id: 1,
      patientName: "JESSICA A. SILVA",
      sessionDate: "22/07/26",
      isValidated: false,
      confidentialFilesCount: 2,
      notes: [
        "Paciente apresenta melhora significativa no quadro de ansiedade generalizada após acompanhamento contínuo.",
        "Discutido conflito parental em relação à autonomia financeira e estabelecimento de limites interpessoais.",
        "Aplicada técnica de reestruturação cognitiva para pensamentos intrusivos recorrentes no ambiente de trabalho.",
        "Próxima sessão focada em exposição gradual a situações de fala pública e manutenção do diário de pensamentos."
      ]
    },
    {
      id: 10,
      patientName: "JESSICA A. SILVA",
      sessionDate: "15/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      notes: [
        "Sessão centrada no mapeamento de gatilhos ansiogênicos no contexto corporativo.",
        "Apresentou avanços em relação às técnicas de regulação emocional e diário de autocompaixão.",
        "Manutenção da estratégia de pausas orientadas e respiração quadrada."
      ]
    },
    {
      id: 11,
      patientName: "JESSICA A. SILVA",
      sessionDate: "08/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      notes: [
        "Primeira sessão do mês. Alinhamento de metas terapêuticas e pactuação do contrato terapêutico.",
        "Identificada demanda sobre sobrecarga ocupacional e padrão de autocobrança elevado."
      ]
    },
    {
      id: 2,
      patientName: "DAVID BECKHAM",
      sessionDate: "22/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Relata boa adaptação à nova rotina profissional e redução dos picos de estresse diários.",
        "Revisão de metas de autocuidado e hábitos de sono. Qualidade do sono evoluiu de nota 4/10 para 8/10.",
        "Manteve diário de gratidão e exercícios respiratórios prescritos."
      ]
    },
    {
      id: 20,
      patientName: "DAVID BECKHAM",
      sessionDate: "18/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Discussão de caso em supervisão clínica com a Dra. Helena Ribeiro. Recomendada intervenção em higiene do sono.",
        "Paciente relata satisfação com os primeiros exercícios de desaceleração noturna."
      ]
    },
    {
      id: 201,
      patientName: "DAVID BECKHAM",
      sessionDate: "14/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Sessão focada no alinhamento de limites profissionais e pessoais. Discutidos episódios de estresse recorrente em reuniões de alta pressão.",
        "Paciente relata início de prática de mindfulness de 10 minutos no início do dia."
      ]
    },
    {
      id: 202,
      patientName: "DAVID BECKHAM",
      sessionDate: "10/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Paciente relata progresso na aplicação das técnicas de respiração diafragmática. Diminuição sensível de episódios ansiogênicos à noite."
      ]
    },
    {
      id: 203,
      patientName: "DAVID BECKHAM",
      sessionDate: "05/07/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Avaliação do diário de pensamentos automáticos. Identificados padrões de hiperresponsabilidade e perfeccionismo funcional."
      ]
    },
    {
      id: 204,
      patientName: "DAVID BECKHAM",
      sessionDate: "28/06/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Aprofundamento na análise de expectativas familiares. Discutidas estratégias de assertividade e comunicação não-violenta."
      ]
    },
    {
      id: 205,
      patientName: "DAVID BECKHAM",
      sessionDate: "21/06/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Sessão de suporte emocional após semana de alta carga de trabalho. Reforçados os acordos de autocuidado e pausas programadas."
      ]
    },
    {
      id: 206,
      patientName: "DAVID BECKHAM",
      sessionDate: "14/06/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Revisão das metas terapêuticas do trimestre. Paciente demonstra boa adesão ao plano de intervenção traçado."
      ]
    },
    {
      id: 207,
      patientName: "DAVID BECKHAM",
      sessionDate: "07/06/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Identificação de crenças centrais relacionadas à necessidade de controle. Propostas tarefas de casa para exposição graduada."
      ]
    },
    {
      id: 208,
      patientName: "DAVID BECKHAM",
      sessionDate: "31/05/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Acompanhamento da rotina de sono e hábitos alimentares. Observada melhora gradual na disposição física e mental."
      ]
    },
    {
      id: 209,
      patientName: "DAVID BECKHAM",
      sessionDate: "24/05/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Sessão de acolhimento e mapeamento inicial de demandas ansiosas. Estabelecido contrato terapêutico e vínculo seguro."
      ]
    },
    {
      id: 210,
      patientName: "DAVID BECKHAM",
      sessionDate: "17/05/26",
      isValidated: true,
      confidentialFilesCount: 1,
      sentToSupervision: true,
      supervisorName: "Dra. Helena Ribeiro",
      notes: [
        "Anamnese detalhada e levantamento do histórico familiar e socioemocional. Definidos focos primários de acompanhamento."
      ]
    },
    {
      id: 3,
      patientName: "BRUNO HENRIQUE",
      sessionDate: "21/07/26",
      isValidated: false,
      confidentialFilesCount: 0,
      notes: [
        "Sessão centrada em processamento de luto e reorganização emocional.",
        "Apresenta momentos de catarse positiva, expressando emoções reprimidas com segurança.",
        "Encaminhado reforço de estratégias de apoio e rede familiar."
      ]
    },
    {
      id: 4,
      patientName: "GABRIEL BARBOSA",
      sessionDate: "20/07/26",
      isValidated: true,
      confidentialFilesCount: 3,
      notes: [
        "Avaliação de progresso do trimestre: metas atingidas com 85% de eficácia.",
        "Autonomia em tomada de decisões reforçada.",
        "Agendado retorno quinzenal para manutenção."
      ]
    }
  ]);

  const patientRecords = externalPatientRecords || internalPatientRecords;
  const setPatientRecords = externalSetPatientRecords || setInternalPatientRecords;

  const [internalSelectedRecordIds, setInternalSelectedRecordIds] = useState<number[]>([1]);
  const activeRecordIds = externalSelectedRecordIds !== undefined ? externalSelectedRecordIds : internalSelectedRecordIds;
  const setActiveRecordIds = externalSetSelectedRecordIds || setInternalSelectedRecordIds;

  const toggleSelectRecord = (id: number) => {
    if (activeRecordIds.includes(id)) {
      const next = activeRecordIds.filter(item => item !== id);
      setActiveRecordIds(next);
      if (externalSetSelectedRecordId && next.length > 0) {
        externalSetSelectedRecordId(next[0]);
      }
    } else {
      const next = [...activeRecordIds, id];
      setActiveRecordIds(next);
      if (externalSetSelectedRecordId) {
        externalSetSelectedRecordId(id);
      }
    }
  };

  // Modal para Visualização em Tela Cheia do Prontuário Completo
  const [fullscreenRecord, setFullscreenRecord] = useState<PatientRecord | null>(null);
  const [activeModalRecordId, setActiveModalRecordId] = useState<number | null>(null);

  // Estados para Bloco de Notas (Editar) e Arquivos do Paciente
  const [showNotepadModal, setShowNotepadModal] = useState(false);
  const [notepadText, setNotepadText] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [showPatientFilesModal, setShowPatientFilesModal] = useState(false);

  // Modal de Importação Confidencial
  const [internalConfidentialOpen, setInternalConfidentialOpen] = useState(false);
  const showConfidentialModal = externalConfidentialOpen !== undefined ? externalConfidentialOpen : internalConfidentialOpen;
  const setShowConfidentialModal = externalSetConfidentialOpen || setInternalConfidentialOpen;

  // Modal de Encaminhamento para Supervisão
  const [internalSupervisionOpen, setInternalSupervisionOpen] = useState(false);
  const showSupervisionModal = externalSupervisionOpen !== undefined ? externalSupervisionOpen : internalSupervisionOpen;
  const setShowSupervisionModal = externalSetSupervisionOpen || setInternalSupervisionOpen;

  const [supervisorsList, setSupervisorsList] = useState<string[]>([
    "Dra. Helena Ribeiro - CRP 06/12345 (Psicanálise)",
    "Dr. Carlos Eduardo - CRP 06/67890 (Análise do Comportamento)",
    "Dra. Patricia Lima - CRP 06/54321 (TCC / Cognitivo)",
    "Dr. Roberto Mendes - CRP 06/98765 (Humanista)"
  ]);
  const [selectedSupervisor, setSelectedSupervisor] = useState<string>(supervisorsList[0]);
  const [showAddSupervisorForm, setShowAddSupervisorForm] = useState(false);
  const [addModeTab, setAddModeTab] = useState<'link' | 'manual'>('link');
  const [inviteCopied, setInviteCopied] = useState(false);

  // Formulário de Convite Link / Manual do Supervisor
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [newSupName, setNewSupName] = useState('');
  const [newSupCrp, setNewSupCrp] = useState('');
  const [newSupSpecialty, setNewSupSpecialty] = useState('');
  const [supSuccessMsg, setSupSuccessMsg] = useState<string | null>(null);
  const [supValidationErr, setSupValidationErr] = useState<string | null>(null);

  const handleAddManualSupervisor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName.trim()) return;

    if (!supPhone.trim() && !supEmail.trim()) {
      setSupValidationErr('Preencha ao menos o WhatsApp ou o E-mail para envio do convite de cadastro.');
      return;
    }
    setSupValidationErr(null);

    const formatted = `${newSupName.trim()}${newSupCrp.trim() ? ` - CRP ${newSupCrp.trim()}` : ''}${newSupSpecialty.trim() ? ` (${newSupSpecialty.trim()})` : ''}`;
    
    setSupervisorsList(prev => [formatted, ...prev]);
    setSelectedSupervisor(formatted);
    setSupSuccessMsg('Supervisor cadastrado! Um link para preenchimento de perfil foi preparado.');

    setNewSupName('');
    setNewSupCrp('');
    setNewSupSpecialty('');
    setSupPhone('');
    setSupEmail('');

    setTimeout(() => {
      setSupSuccessMsg(null);
      setShowAddSupervisorForm(false);
    }, 1800);
  };

  // Formata data para modelo DD/MM/YY
  const formatDateShort = (dateStr: string) => {
    if (!dateStr) return '';
    if (/^\d{2}\/\d{2}\/\d{2}$/.test(dateStr)) return dateStr;
    
    const months: Record<string, string> = {
      'janeiro': '01', 'fevereiro': '02', 'março': '03', 'abril': '04',
      'maio': '05', 'junho': '06', 'julho': '07', 'agosto': '08',
      'setembro': '09', 'outubro': '10', 'novembro': '11', 'dezembro': '12'
    };
    const lower = dateStr.toLowerCase();
    const match = lower.match(/(\d{1,2})\s+de\s+([a-zç]+)\s+de\s+(\d{2,4})/);
    if (match) {
      const day = match[1].padStart(2, '0');
      const month = months[match[2]] || '07';
      const year = match[3].slice(-2);
      return `${day}/${month}/${year}`;
    }
    return dateStr;
  };

  const filteredRecords = patientRecords.filter(r => 
    r.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.notes.some(n => n.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="h-full pb-40 overflow-y-auto px-4 pt-2 select-none relative">

      {/* LISTA CONTINUA DE PRONTUÁRIOS (SCROLL VERTICAL) */}
      <div className="space-y-4">
        {filteredRecords.map((record) => {
          const isSelected = activeRecordIds.includes(record.id);

          return (
            <div 
              key={record.id}
              onClick={() => setFullscreenRecord(record)}
              className={`border-3 rounded-[24px] overflow-hidden bg-white shadow-sm transition-all cursor-pointer ${
                record.isValidated 
                  ? 'border-emerald-600 ring-2 ring-emerald-500/20' 
                  : isSelected 
                    ? 'border-[#6B21A8] ring-4 ring-[#6B21A8]/15 bg-purple-50/30' 
                    : 'border-purple-200 hover:border-purple-300'
              }`}
            >
              {/* BARRINHA SUPERIOR - CLIQUE EM QUALQUER LUGAR DA BARRA SELECIONA O CHECKBOX */}
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSelectRecord(record.id);
                }}
                className={`w-full text-white px-3 py-2 flex items-center justify-between gap-2 border-b cursor-pointer transition-colors ${
                  record.isValidated 
                    ? 'bg-emerald-700 border-emerald-900' 
                    : 'bg-[#6B21A8] border-purple-900'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {/* ÍCONE SIGILOSOS COM BOLINHA DO NÚMERO */}
                  {record.confidentialFilesCount && record.confidentialFilesCount > 0 ? (
                    <div className="relative flex items-center justify-center shrink-0" title={`${record.confidentialFilesCount} documento(s) sigiloso(s)`}>
                      <ShieldCheck size={18} className="text-[#00BFFF]" />
                      <span className="absolute -top-1.5 -right-1.5 bg-[#00BFFF] text-white text-[8px] font-black rounded-full w-4 h-4 flex items-center justify-center border border-[#6B21A8]">
                        {record.confidentialFilesCount}
                      </span>
                    </div>
                  ) : null}

                  {/* NOME DO PACIENTE E NOME DO SUPERVISOR LOGO ABAIXO */}
                  <div className="flex flex-col min-w-0 justify-center">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-black uppercase tracking-wider truncate text-white">
                        {record.patientName}
                      </span>

                      {/* ÍCONE CHECK DE VALIDADO */}
                      {record.isValidated && (
                        <div className="shrink-0 flex items-center" title="Prontuário Validado">
                          <CheckCircle2 size={15} strokeWidth={3} className="text-emerald-300 fill-emerald-950" />
                        </div>
                      )}
                    </div>

                    {/* NOME DO SUPERVISOR DESTACADO COM ESTILO DIFERENCIADO ABAIXO DO NOME DO PACIENTE */}
                    {record.sentToSupervision && record.supervisorName && (
                      <span className="text-[10px] font-medium lowercase italic text-cyan-200 tracking-normal flex items-center gap-1 mt-0.5 truncate">
                        <UserCheck size={11} className="text-[#00BFFF] inline shrink-0" />
                        <span>sup: <strong className="capitalize font-bold text-white not-italic">{record.supervisorName}</strong></span>
                      </span>
                    )}
                  </div>
                </div>

                {/* DATA E CHECKBOX SEM DESCRIÇÃO NA DIREITA DA BARRA */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-black text-purple-100 shrink-0 whitespace-nowrap bg-black/25 px-2 py-0.5 rounded-md border border-white/20">
                    {formatDateShort(record.sessionDate)}
                  </span>

                  <input 
                    type="checkbox" 
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleSelectRecord(record.id);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
                    title="Selecionar Prontuário"
                  />
                </div>
              </div>

              {/* CORPO DO CARD - CLIQUE EM QUALQUER LUGAR ABRIRÁ O PRONTUÁRIO EM TELA CHEIA */}
              <div className="p-3.5 space-y-2">
                <div 
                  className="bg-sky-50/80 hover:bg-sky-100 p-3 rounded-2xl border border-sky-100 transition-all group"
                  title="Toque para expandir e ler o prontuário completo"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-black uppercase text-[#6B21A8] flex items-center gap-1">
                      <Sparkles size={11} className="text-[#00BFFF]" /> Resumo IAra • Toque para ver em tela cheia
                    </span>
                    <Maximize2 size={13} className="text-[#00BFFF] group-hover:scale-110 transition" />
                  </div>
                  <p className="text-xs text-gray-800 font-semibold leading-relaxed line-clamp-3 italic">
                    "{record.notes.join(' ')}"
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL TELA CHEIA (PRONTUÁRIO ABERTO COM ODÔMETRO, SCROLL CONTINUO E RODAPÉ ESTÁTICO) */}
      {fullscreenRecord && (
        <FullscreenViewModal
          fullscreenRecord={fullscreenRecord}
          setFullscreenRecord={setFullscreenRecord}
          patientRecords={patientRecords}
          setPatientRecords={setPatientRecords}
          formatDateShort={formatDateShort}
          setActiveRecordIds={setActiveRecordIds}
          setShowSupervisionModal={setShowSupervisionModal}
          setShowConfidentialModal={setShowConfidentialModal}
          patientProfiles={patientProfiles}
          onSaveProfile={onSavePatientProfile}
        />
      )}

      {/* MODAL DE IMPORTAÇÃO CONFIDENCIAL DO PRONTUÁRIO */}
      {showConfidentialModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-3 animate-fade-in backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg h-[90vh] rounded-[36px] p-4 flex flex-col shadow-2xl relative overflow-hidden border-4 border-purple-900">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2 text-purple-950 font-black text-xs uppercase">
                <ShieldCheck size={20} className="text-[#00BFFF]" />
                <span>Importação Confidencial de Prontuário</span>
              </div>
              <button 
                onClick={() => setShowConfidentialModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 font-bold rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pt-2">
              <DocsView isConfidentialMode={true} />
            </div>

            <div className="pt-3 border-t border-gray-200 flex justify-center">
              <button 
                onClick={() => setShowConfidentialModal(false)}
                className="w-full bg-[#00BFFF] text-white py-3.5 rounded-full font-black text-xs uppercase tracking-wider shadow-md active:scale-95 transition"
              >
                Concluir e Voltar ao Prontuário
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE ENCAMINHAMENTO PARA SUPERVISÃO */}
      {showSupervisionModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-3 animate-fade-in backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[32px] p-5 flex flex-col shadow-2xl relative overflow-hidden border-4 border-indigo-900 max-h-[90vh]">
            {/* HEADER MODAL */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 shrink-0">
              <div className="flex items-center gap-2 text-indigo-950 font-black text-sm uppercase tracking-wide">
                <UserCheck size={22} className="text-[#00BFFF]" />
                <span>SUPERVISÃO</span>
              </div>
              <button 
                onClick={() => setShowSupervisionModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 font-bold rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* CONTEÚDO MODAL */}
            <div className="py-4 space-y-4 overflow-y-auto flex-1">
              {/* SELEÇÃO DE PRONTUÁRIOS */}
              <div className="bg-indigo-50/70 p-3.5 rounded-2xl border border-indigo-100 max-w-full">
                <span className="text-[10px] font-black uppercase text-indigo-900 block mb-1">
                  Prontuário(s) Selecionado(s):
                </span>
                <div className="text-xs font-bold text-gray-800">
                  {activeRecordIds.length === 0 ? (
                    <span className="text-amber-700">Nenhum prontuário selecionado</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 mt-1 max-w-full overflow-hidden">
                      {patientRecords
                        .filter(r => activeRecordIds.includes(r.id))
                        .map(r => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => toggleSelectRecord(r.id)}
                            className="bg-white hover:bg-red-50 text-purple-950 hover:text-red-700 px-2.5 py-1 rounded-lg border border-indigo-200 hover:border-red-300 text-[11px] font-black uppercase shadow-2xs truncate max-w-full flex items-center gap-1.5 transition active:scale-95 cursor-pointer group"
                            title="Clique em cima do nome para remover da lista"
                          >
                            <span>{r.patientName}</span>
                            <X size={12} className="text-gray-400 group-hover:text-red-600 shrink-0" />
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* DROPDOWN SUPERVISOR + BOTÃO + LADO A LADO */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-indigo-950 flex items-center justify-between">
                  <span>Selecione o Supervisor Clínico:</span>
                </label>

                <div className="flex items-center gap-2">
                  <select 
                    value={selectedSupervisor}
                    onChange={(e) => setSelectedSupervisor(e.target.value)}
                    className="flex-1 min-w-0 bg-purple-50/70 border-2 border-purple-200 rounded-2xl p-3 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs truncate"
                  >
                    {supervisorsList.map((sup, idx) => (
                      <option key={idx} value={sup}>{sup}</option>
                    ))}
                  </select>

                  <button 
                    onClick={() => setShowAddSupervisorForm(!showAddSupervisorForm)}
                    className={`p-3 rounded-2xl font-black text-white transition active:scale-95 flex items-center justify-center shrink-0 shadow-xs ${
                      showAddSupervisorForm ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                    title="Adicionar ou Convidar Novo Supervisor"
                    aria-label="Adicionar ou Convidar Novo Supervisor"
                  >
                    <Plus size={20} strokeWidth={3} />
                  </button>
                </div>
              </div>

              {/* PAINEL DE ADICIONAR / CONVIDAR NOVO SUPERVISOR */}
              {showAddSupervisorForm && (
                <div className="bg-gradient-to-br from-indigo-50/90 to-purple-50/90 p-4 rounded-3xl border-2 border-indigo-200 space-y-3.5 animate-fade-in shadow-inner">
                  {/* CABEÇALHO DAS ABAS */}
                  <div className="flex items-center justify-between pb-2 border-b border-indigo-200">
                    <span className="text-xs font-black uppercase text-indigo-950 flex items-center gap-1.5">
                      <UserPlus size={16} className="text-[#00BFFF]" />
                      Adicionar / Convidar Supervisor
                    </span>

                    <button 
                      onClick={() => setShowAddSupervisorForm(false)}
                      className="text-gray-400 hover:text-gray-600 p-1 font-bold text-xs"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* SELETOR DE MODO: ENVIAR LINK vs CADASTRAR DIRETO */}
                  <div className="flex bg-white p-1 rounded-2xl border border-indigo-200 shadow-2xs gap-1">
                    <button 
                      type="button"
                      onClick={() => setAddModeTab('link')}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-1 transition ${
                        addModeTab === 'link'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-indigo-900 hover:bg-indigo-50'
                      }`}
                    >
                      <Link2 size={13} />
                      Enviar Link de Cadastro
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAddModeTab('manual')}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-1 transition ${
                        addModeTab === 'manual'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-indigo-900 hover:bg-indigo-50'
                      }`}
                    >
                      <UserPlus size={13} />
                      Cadastrar Direto
                    </button>
                  </div>

                  {/* MENSAGEM DE SUCESSO DE CADASTRO */}
                  {supSuccessMsg && (
                    <div className="bg-emerald-100 text-emerald-900 border border-emerald-300 p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                      <span>{supSuccessMsg}</span>
                    </div>
                  )}

                  {/* CONTEÚDO DA ABA 1: LINK DE CONVITE (COM TELEFONE E E-MAIL) */}
                  {addModeTab === 'link' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-gray-600 leading-snug">
                        Encaminhe o link de cadastro para que o novo supervisor preencha seus dados (CRP, abordagem e formulários). Informe ao menos o WhatsApp ou o E-mail:
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                            WhatsApp do Supervisor
                          </label>
                          <input 
                            type="tel" 
                            placeholder="Ex: (11) 99999-8888"
                            value={supPhone}
                            onChange={(e) => {
                              setSupPhone(e.target.value);
                              if (supValidationErr) setSupValidationErr(null);
                            }}
                            className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                            E-mail do Supervisor
                          </label>
                          <input 
                            type="email" 
                            placeholder="Ex: supervisor@email.com"
                            value={supEmail}
                            onChange={(e) => {
                              setSupEmail(e.target.value);
                              if (supValidationErr) setSupValidationErr(null);
                            }}
                            className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                          />
                        </div>
                      </div>

                      {supValidationErr && (
                        <p className="text-[10px] font-bold text-amber-800 bg-amber-100 p-2 rounded-lg border border-amber-300">
                          ⚠️ {supValidationErr}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-indigo-200 shadow-2xs">
                        <input 
                          type="text" 
                          readOnly 
                          value="https://app.iara.med.br/supervisao/convite?id=sup_new"
                          className="flex-1 text-[11px] text-gray-700 font-mono bg-transparent outline-none truncate select-all"
                        />
                        <button 
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText("https://app.iara.med.br/supervisao/convite?id=sup_new");
                            setInviteCopied(true);
                            setTimeout(() => setInviteCopied(false), 2000);
                          }}
                          className="px-3 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-[10px] font-black uppercase rounded-lg flex items-center gap-1 transition shrink-0 cursor-pointer"
                        >
                          {inviteCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                          {inviteCopied ? 'Copiado!' : 'Copiar Link'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <a 
                          href={(() => {
                            const digits = supPhone.replace(/\D/g, '');
                            const msg = encodeURIComponent('Olá! Convido você para atuar como Supervisor Clínico na plataforma IAra. Acesse o link para se cadastrar e receber os prontuários de supervisão: https://app.iara.med.br/supervisao/convite?id=sup_new');
                            if (digits.length >= 10) {
                              const fullNum = digits.startsWith('55') ? digits : `55${digits}`;
                              return `https://wa.me/${fullNum}?text=${msg}`;
                            }
                            return `https://wa.me/?text=${msg}`;
                          })()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 rounded-xl text-[11px] font-black uppercase flex items-center justify-center gap-2 shadow-xs transition active:scale-95"
                        >
                          <MessageSquare size={16} />
                          {supPhone.replace(/\D/g, '').length >= 10 ? `WhatsApp (${supPhone})` : 'Encaminhar WhatsApp'}
                        </a>

                        <a 
                          href={`mailto:${supEmail.trim()}?subject=${encodeURIComponent('Convite para Supervisão Clínica - IAra')}&body=${encodeURIComponent('Olá!\n\nConvido você para atuar como Supervisor Clínico na plataforma IAra.\n\nAcesse o link abaixo para cadastrar seus dados e receber os prontuários de supervisão:\nhttps://app.iara.med.br/supervisao/convite?id=sup_new\n\nAtenciosamente,')}`}
                          className="bg-sky-600 hover:bg-sky-700 text-white py-2.5 px-3 rounded-xl text-[11px] font-black uppercase flex items-center justify-center gap-2 shadow-xs transition active:scale-95"
                        >
                          <Send size={16} />
                          {supEmail.trim() ? `E-mail (${supEmail})` : 'Encaminhar E-mail'}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* CONTEÚDO DA ABA 2: CADASTRO MANUAL DIRETO */}
                  {addModeTab === 'manual' && (
                    <form onSubmit={handleAddManualSupervisor} className="space-y-2.5">
                      <div>
                        <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                          Nome Completo do Supervisor *
                        </label>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: Dra. Juliana Paes"
                          value={newSupName}
                          onChange={(e) => setNewSupName(e.target.value)}
                          className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                            WhatsApp do Supervisor
                          </label>
                          <input 
                            type="tel" 
                            placeholder="Ex: (11) 99999-8888"
                            value={supPhone}
                            onChange={(e) => {
                              setSupPhone(e.target.value);
                              if (supValidationErr) setSupValidationErr(null);
                            }}
                            className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                            E-mail do Supervisor
                          </label>
                          <input 
                            type="email" 
                            placeholder="Ex: supervisor@email.com"
                            value={supEmail}
                            onChange={(e) => {
                              setSupEmail(e.target.value);
                              if (supValidationErr) setSupValidationErr(null);
                            }}
                            className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                          />
                        </div>
                      </div>
                      <span className="text-[9px] font-bold text-indigo-900 italic block -mt-1">
                        * Preencha ao menos WhatsApp ou E-mail para envio do convite
                      </span>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                            CRP / Registro
                          </label>
                          <input 
                            type="text" 
                            placeholder="Ex: 06/99887"
                            value={newSupCrp}
                            onChange={(e) => setNewSupCrp(e.target.value)}
                            className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase text-indigo-950 block mb-1">
                            Abordagem / Especialidade
                          </label>
                          <input 
                            type="text" 
                            placeholder="Ex: Gestalt / TCC"
                            value={newSupSpecialty}
                            onChange={(e) => setNewSupSpecialty(e.target.value)}
                            className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                          />
                        </div>
                      </div>

                      {supValidationErr && (
                        <p className="text-[10px] font-bold text-amber-800 bg-amber-100 p-2 rounded-lg border border-amber-300">
                          ⚠️ {supValidationErr}
                        </p>
                      )}

                      <div className="bg-sky-50 border border-sky-200 p-2.5 rounded-xl text-[10px] text-sky-900 font-medium leading-tight">
                        💡 <strong>Aviso:</strong> O supervisor cadastrado receberá o link para completar as informações de perfil e validar a supervisão.
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-black uppercase shadow-sm transition active:scale-95 flex items-center justify-center gap-1.5 mt-1 cursor-pointer"
                      >
                        <UserPlus size={16} />
                        Salvar e Selecionar Supervisor
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* BOTÕES DE AÇÃO RODAPÉ DO MODAL */}
            {(() => {
              const selectedPatientNames = Array.from(
                new Set(
                  patientRecords
                    .filter(r => activeRecordIds.includes(r.id))
                    .map(r => r.patientName.toLowerCase())
                )
              );

              const isAnySelectedInSupervision = patientRecords.some(
                r => selectedPatientNames.includes(r.patientName.toLowerCase()) && (r.sentToSupervision || Boolean(r.supervisorName))
              );

              return (
                <div className="pt-3 border-t border-gray-200 flex flex-col gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      const nameOnly = selectedSupervisor.split(' - ')[0];
                      setPatientRecords(prev => prev.map(r => {
                        if (selectedPatientNames.includes(r.patientName.toLowerCase())) {
                          return {
                            ...r,
                            sentToSupervision: true,
                            supervisorName: nameOnly
                          };
                        }
                        return r;
                      }));
                      setShowSupervisionModal(false);
                    }}
                    disabled={activeRecordIds.length === 0}
                    className={`w-full py-3.5 rounded-full font-black text-xs uppercase tracking-wider shadow-md transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                      activeRecordIds.length > 0 
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Send size={18} />
                    <span>Encaminhar Paciente para Supervisão</span>
                  </button>

                  <button 
                    type="button"
                    onClick={() => {
                      if (!isAnySelectedInSupervision) return;
                      setPatientRecords(prev => prev.map(r => {
                        if (selectedPatientNames.includes(r.patientName.toLowerCase())) {
                          return {
                            ...r,
                            sentToSupervision: false,
                            supervisorName: undefined
                          };
                        }
                        return r;
                      }));
                      setShowSupervisionModal(false);
                    }}
                    disabled={!isAnySelectedInSupervision}
                    className={`w-full py-3 rounded-full font-black text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-2 ${
                      isAnySelectedInSupervision
                        ? 'bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 shadow-xs cursor-pointer'
                        : 'bg-gray-200 text-gray-400 border border-gray-300 opacity-60 cursor-not-allowed'
                    }`}
                    title={isAnySelectedInSupervision ? "Desvincular paciente da supervisão" : "Nenhum dos pacientes selecionados está em supervisão"}
                  >
                    <UserX size={18} />
                    <span>Desvincular Supervisão</span>
                  </button>

                  <button 
                    onClick={() => setShowSupervisionModal(false)}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X size={16} />
                    <span>Cancelar</span>
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

/* COMPONENTE ODÔMETRO ESTILO ALARME DO RELÓGIO ANDROID */
interface AndroidClockDateOdometerProps {
  records: PatientRecord[];
  activeRecordId: number;
  onSelectRecord: (recordId: number) => void;
  formatDateShort: (dateStr: string) => string;
}

const AndroidClockDateOdometer: React.FC<AndroidClockDateOdometerProps> = ({
  records,
  activeRecordId,
  onSelectRecord,
  formatDateShort,
}) => {
  const currentIndex = records.findIndex(r => r.id === activeRecordId);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;

  const handlePrev = () => {
    if (safeIndex < records.length - 1) {
      onSelectRecord(records[safeIndex + 1].id);
    }
  };

  const handleNext = () => {
    if (safeIndex > 0) {
      onSelectRecord(records[safeIndex - 1].id);
    }
  };

  return (
    <div className="flex items-center gap-1 bg-black/60 border border-purple-400/40 rounded-2xl px-2 py-1 shadow-2xl shrink-0 backdrop-blur-md select-none">
      <button
        type="button"
        onClick={handlePrev}
        disabled={safeIndex >= records.length - 1}
        className="p-1 text-purple-200 hover:text-amber-300 disabled:opacity-20 disabled:cursor-not-allowed transition active:scale-90 cursor-pointer"
        title="Data anterior"
      >
        <ChevronLeft size={18} />
      </button>

      {/* ROLO VERTICAL TIPO CILINDRO DE ALARME DO RELÓGIO ANDROID */}
      <div className="relative h-7 w-20 overflow-hidden flex items-center justify-center font-mono rounded-lg bg-black/50 border border-white/10 shadow-inner">
        {/* DESTAQUE CENTRAL DO ODÔMETRO */}
        <div className="absolute inset-x-0 h-5 my-auto bg-amber-400/15 border-y border-amber-400/30 pointer-events-none rounded-xs" />

        <div 
          className="flex flex-col items-center transition-transform duration-300 ease-out font-mono font-bold text-xs"
          style={{
            transform: `translateY(${-safeIndex * 28}px)`
          }}
        >
          {records.map((rec, idx) => (
            <div 
              key={rec.id}
              className={`h-7 flex items-center justify-center transition-all duration-300 ${
                idx === safeIndex 
                  ? 'text-amber-300 font-black scale-110 tracking-tight drop-shadow-[0_0_8px_rgba(252,211,77,0.5)]' 
                  : 'text-purple-300/40 text-[10px] scale-90 opacity-40'
              }`}
            >
              {formatDateShort(rec.sessionDate)}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleNext}
        disabled={safeIndex <= 0}
        className="p-1 text-purple-200 hover:text-amber-300 disabled:opacity-20 disabled:cursor-not-allowed transition active:scale-90 cursor-pointer"
        title="Próxima data"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

/* COMPONENTE DE VISUALIZAÇÃO EM TELA CHEIA DO PRONTUÁRIO COM ODÔMETRO, BARRA ESTÁTICA E BLOCO DE NOTAS */
interface FullscreenViewModalProps {
  fullscreenRecord: PatientRecord;
  setFullscreenRecord: (record: PatientRecord | null) => void;
  patientRecords: PatientRecord[];
  setPatientRecords: React.Dispatch<React.SetStateAction<PatientRecord[]>>;
  formatDateShort: (dateStr: string) => string;
  setActiveRecordIds: (ids: number[]) => void;
  setShowSupervisionModal: (open: boolean) => void;
  setShowConfidentialModal: (open: boolean) => void;
  patientProfiles?: PatientProfile[];
  onSaveProfile?: (updatedProfile: PatientProfile) => void;
}

const FullscreenViewModal: React.FC<FullscreenViewModalProps> = ({
  fullscreenRecord,
  setFullscreenRecord,
  patientRecords,
  setPatientRecords,
  formatDateShort,
  setActiveRecordIds,
  setShowSupervisionModal,
  setShowConfidentialModal,
  patientProfiles = [],
  onSaveProfile
}) => {
  const [activeModalRecordId, setActiveModalRecordId] = useState<number>(fullscreenRecord.id);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  const handleSelectRecordOdometer = (recId: number) => {
    setActiveModalRecordId(recId);
    if (scrollContainerRef.current) {
      const targetEl = scrollContainerRef.current.querySelector(`[data-record-id="${recId}"]`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };
  const [showNotepadModal, setShowNotepadModal] = useState(false);
  const [showIaraModal, setShowIaraModal] = useState(false);
  const [showPatientFormModal, setShowPatientFormModal] = useState(false);
  const [notepadText, setNotepadText] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [showPatientFilesModal, setShowPatientFilesModal] = useState(false);

  // Estados da IAra
  const [iaraQuery, setIaraQuery] = useState('');
  const [iaraChatHistory, setIaraChatHistory] = useState<Array<{ sender: 'user' | 'iara'; text: string }>>([
    {
      sender: 'iara',
      text: 'Olá! Sou a IAra, sua copiloto clínica. Digite sua pergunta sobre este prontuário abaixo.'
    }
  ]);

  // Filtra todos os registros deste paciente
  const currentPatientRecordsList = patientRecords.filter(
    r => r.patientName.toLowerCase() === fullscreenRecord.patientName.toLowerCase()
  );

  const currentModalRecord = patientRecords.find(r => r.id === activeModalRecordId) || fullscreenRecord;

  // Sincroniza áudio transcrito no bloco de notas
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTranscribing) {
      const phrases = [
        " ...paciente relata que manteve a rotina de exercicios sugerida.",
        " ...notou diminuicao nos episodios de taquicardia durante os momentos de tensao.",
        " ...combinada meta de continuidade para o proximo ciclo de atendimentos."
      ];
      let idx = 0;
      interval = setInterval(() => {
        setNotepadText(prev => prev + phrases[idx % phrases.length]);
        idx++;
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isTranscribing]);

  // Salva edições no bloco de notas
  const handleSaveNotepad = () => {
    const newNotesArray = notepadText.split('\n\n').filter(p => p.trim().length > 0);
    setPatientRecords(prev => prev.map(r => r.id === currentModalRecord.id ? { ...r, notes: newNotesArray.length > 0 ? newNotesArray : [notepadText] } : r));
    if (isTranscribing) setIsTranscribing(false);
    setShowNotepadModal(false);
  };

  // Abre bloco de notas
  const handleOpenNotepad = () => {
    setNotepadText(currentModalRecord.notes.join('\n\n'));
    setShowNotepadModal(true);
  };

  // Submeter pergunta à IAra
  const handleAskIara = (e: React.FormEvent) => {
    e.preventDefault();
    if (!iaraQuery.trim()) return;
    const userText = iaraQuery.trim();
    setIaraQuery('');
    setIaraChatHistory(prev => [
      ...prev,
      { sender: 'user', text: userText },
      { 
        sender: 'iara', 
        text: `Com base nas notas do prontuário de ${formatDateShort(currentModalRecord.sessionDate)}: ${userText.toLowerCase().includes('resumo') || userText.toLowerCase().includes('síntese') ? 'O paciente evolui com estabilidade, mantendo boa reflexão sobre gatilhos ansiogênicos e adesão às rotinas estabelecidas.' : 'Recomendo manter o acompanhamento focado em estratégias de regulação emocional e validação de conquistas interpessoais.'}` 
      }
    ]);
  };

  // Valida o registro ativo e fecha
  const handleValidateActiveRecord = () => {
    setPatientRecords(prev => prev.map(r => r.id === currentModalRecord.id ? { ...r, isValidated: true } : r));
    setFullscreenRecord(null);
  };

  return (
    <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col justify-between animate-fade-in select-none">
      
      {/* TOPO ESTÁTICO DO PRONTUÁRIO: NOME DO PACIENTE E SUPERVISOR E BOTÃO FICHA PESSOAL */}
      <div className="fixed top-0 inset-x-0 z-50 bg-[#6B21A8] text-white px-4 py-3 border-b border-purple-900 shadow-xl flex items-center justify-between backdrop-blur-md">
        <div className="truncate pr-2">
          <h2 className="text-white font-black text-sm uppercase tracking-wider truncate">{currentModalRecord.patientName}</h2>
          {currentModalRecord.supervisorName && (
            <span className="text-[11px] font-medium lowercase italic text-cyan-200 flex items-center gap-1 mt-0.5 truncate">
              <UserCheck size={12} className="text-[#00BFFF] shrink-0" />
              <span>sup: <strong className="capitalize font-bold text-white not-italic">{currentModalRecord.supervisorName}</strong></span>
            </span>
          )}
        </div>

        {/* BOTÃO PARA ACESSAR O FORMULÁRIO PESSOAL DO PACIENTE */}
        <button
          type="button"
          onClick={() => setShowPatientFormModal(true)}
          className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-purple-950 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition active:scale-95 shadow-lg cursor-pointer shrink-0 border border-amber-300"
          title="Acessar Formulário / Ficha Pessoal do Paciente"
        >
          <User size={16} className="fill-purple-950" />
          <span>Dados Pessoais</span>
        </button>
      </div>

      {/* CORPO: PRONTUÁRIO EM TEXTO CORRIDO, SEM NENHUM ADORNO ESTÉTICO */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 pt-20 pb-24 px-4 overflow-y-auto space-y-6"
        onScroll={(e) => {
          const container = e.currentTarget;
          const sections = container.querySelectorAll('[data-record-id]');
          sections.forEach((sec) => {
            const rect = sec.getBoundingClientRect();
            if (rect.top >= 50 && rect.top <= 300) {
              const recId = Number(sec.getAttribute('data-record-id'));
              if (recId && recId !== activeModalRecordId) {
                setActiveModalRecordId(recId);
              }
            }
          });
        }}
      >
        {currentPatientRecordsList.map((rec) => (
          <div 
            key={rec.id}
            data-record-id={rec.id}
            className="py-3 space-y-2 border-b border-white/10"
          >
            {/* TÍTULO SÓ A DATA E EM TEXTO VALIDADO: EMILY SILVA */}
            <div className="flex items-center justify-between pb-1 border-b border-white/10">
              <span className="text-sm font-bold font-mono text-cyan-300 tracking-wide">
                {formatDateShort(rec.sessionDate)}
              </span>
              {rec.isValidated && (
                <span className="text-xs font-mono font-black text-emerald-400 tracking-wide uppercase">
                  VALIDADO: EMILY SILVA
                </span>
              )}
            </div>

            {/* CONTEÚDO EM TEXTO CORRIDO, SEM NENHUM ADORNO ESTÉTICO */}
            <div className="text-white text-sm leading-relaxed font-sans whitespace-pre-wrap pt-1">
              {rec.notes.join('\n\n')}
            </div>
          </div>
        ))}
      </div>

      {/* BARRA INFERIOR ESTÁTICA COM 6 BOTÕES */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-[#6B21A8] p-3 border-t border-purple-900 shadow-2xl flex items-center justify-around px-4 backdrop-blur-md">
        
        {/* 1. FECHAR (X) */}
        <button 
          type="button"
          onClick={() => setFullscreenRecord(null)}
          className="p-3 bg-white/15 hover:bg-white/25 text-white rounded-2xl transition active:scale-95 shadow-md flex items-center justify-center cursor-pointer"
          title="Fechar"
        >
          <X size={22} />
        </button>

        {/* 2. EDITAR (LÁPIS + MIC) */}
        <button 
          type="button"
          onClick={handleOpenNotepad}
          className="p-3 bg-white/15 hover:bg-white/25 text-white rounded-2xl transition active:scale-95 shadow-md flex items-center justify-center gap-1 cursor-pointer"
          title="Editar Prontuário (Bloco de Notas & Transcrição)"
        >
          <Pencil size={20} />
          <Mic size={14} className="text-cyan-300" />
        </button>

        {/* 3. IARA (SÍNTESE & INSIGHTS DA IA) */}
        <button 
          type="button"
          onClick={() => setShowIaraModal(true)}
          className="p-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-purple-950 font-bold rounded-2xl transition active:scale-95 shadow-lg flex items-center justify-center gap-1 cursor-pointer"
          title="IAra Copiloto Clínica"
        >
          <Sparkles size={20} className="fill-purple-950" />
          <span className="text-[11px] font-black uppercase tracking-tight">IAra</span>
        </button>

        {/* 4. ARQUIVOS (CONFIDENCIAIS) */}
        <button 
          type="button"
          onClick={() => setShowPatientFilesModal(true)}
          className="p-3 bg-white/15 hover:bg-white/25 text-cyan-300 rounded-2xl transition active:scale-95 shadow-md flex items-center justify-center cursor-pointer"
          title="Arquivos Confidenciais do Paciente"
        >
          <ShieldCheck size={22} />
        </button>

        {/* 5. SUPERVISÃO */}
        <button 
          type="button"
          onClick={() => {
            setActiveRecordIds([currentModalRecord.id]);
            setShowSupervisionModal(true);
          }}
          className="p-3 bg-white/15 hover:bg-white/25 text-[#00BFFF] rounded-2xl transition active:scale-95 shadow-md flex items-center justify-center cursor-pointer"
          title="Encaminhar para Supervisão"
        >
          <UserCheck size={22} />
        </button>

        {/* 6. VALIDAR */}
        <button 
          type="button"
          onClick={handleValidateActiveRecord}
          className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl transition active:scale-95 shadow-lg flex items-center justify-center cursor-pointer"
          title="Validar Prontuário e Fechar"
        >
          <CheckCircle2 size={22} className="fill-emerald-950 text-emerald-300" />
        </button>
      </div>

      {/* MODAL IARA - COPILOTO CLINICO INTELIGENTE COM ESPAÇO PARA PERGUNTAS E 'X' NO RODAPÉ */}
      {showIaraModal && (
        <div className="fixed inset-0 bg-slate-950/95 z-50 flex flex-col justify-between p-4 animate-fade-in text-white select-none backdrop-blur-md">
          {/* HEADER IARA (SEM BOTÃO X) */}
          <div className="flex items-center justify-between pb-3 border-b border-purple-900">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-tr from-amber-400 to-amber-500 rounded-2xl text-purple-950 font-black shadow-md">
                <Sparkles size={22} className="fill-purple-950" />
              </div>
              <div>
                <h2 className="font-black text-sm uppercase tracking-wide text-amber-300 flex items-center gap-1.5">
                  IAra Copiloto Clínica
                </h2>
                <span className="text-[11px] text-purple-200 font-bold block">{currentModalRecord.patientName} • {formatDateShort(currentModalRecord.sessionDate)}</span>
              </div>
            </div>
          </div>

          {/* CORPO IARA - ANÁLISES & CHAT/PERGUNTAS */}
          <div className="flex-1 my-3 overflow-y-auto space-y-3 pr-1 text-xs">
            <div className="bg-purple-950/60 p-3.5 rounded-2xl border border-purple-800/80 space-y-2">
              <span className="text-[10px] font-black uppercase text-amber-300 tracking-wider block">
                🧠 Síntese da Evolução
              </span>
              <p className="text-gray-200 leading-relaxed font-medium">
                {currentModalRecord.notes.join(' ')}
              </p>
            </div>

            {/* HISTÓRICO DE CHAT DA IARA */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-black uppercase text-cyan-300 tracking-wider block">
                💬 Conversa & Perguntas à IAra
              </span>
              {iaraChatHistory.map((msg, i) => (
                <div 
                  key={i} 
                  className={`p-3 rounded-2xl leading-relaxed text-xs ${
                    msg.sender === 'user' 
                      ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30 ml-6 text-right' 
                      : 'bg-indigo-950/80 text-gray-200 border border-indigo-800/80 mr-6'
                  }`}
                >
                  <strong className="block text-[10px] font-mono text-amber-300 mb-0.5">
                    {msg.sender === 'user' ? 'Você' : 'IAra'}
                  </strong>
                  {msg.text}
                </div>
              ))}
            </div>

            {/* CAMPO DE PERGUNTAS À IARA */}
            <form onSubmit={handleAskIara} className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={iaraQuery}
                onChange={(e) => setIaraQuery(e.target.value)}
                placeholder="Pergunte algo à IAra sobre o prontuário..."
                className="flex-1 bg-purple-950/80 border border-purple-800 rounded-2xl px-4 py-3 text-xs text-white placeholder-purple-300/50 focus:outline-none focus:border-amber-400 shadow-inner"
              />
              <button
                type="submit"
                className="p-3 bg-amber-400 hover:bg-amber-300 text-purple-950 rounded-2xl transition active:scale-95 shadow-md flex items-center justify-center shrink-0 cursor-pointer"
                title="Enviar pergunta"
              >
                <Send size={18} />
              </button>
            </form>
          </div>

          {/* RODAPÉ IARA COM BOTAO X E ANEXAR */}
          <div className="pt-3 border-t border-purple-900 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIaraModal(false)}
              className="p-3 bg-purple-950 hover:bg-purple-900 border border-purple-800 text-purple-200 rounded-2xl transition active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
              title="Fechar IAra"
            >
              <X size={20} />
            </button>

            <button
              type="button"
              onClick={() => {
                const iaraSummary = `\n\n[Análise IAra]: Paciente evolui com boa receptividade. Recomendado reforçar rotina de autorregulação e acompanhamento das metas dispostas.`;
                setPatientRecords(prev => prev.map(r => r.id === currentModalRecord.id ? { ...r, notes: [...r.notes, iaraSummary] } : r));
                setShowIaraModal(false);
              }}
              className="flex-1 bg-amber-400 hover:bg-amber-300 text-purple-950 py-3.5 px-4 rounded-2xl text-xs font-black uppercase flex items-center justify-center gap-2 transition active:scale-95 shadow-lg cursor-pointer"
            >
              <Sparkles size={18} className="fill-purple-950" />
              <span>Anexar Análise à Evolução</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL BLOCO DE NOTAS - COM ODÔMETRO DE DATAS E 'X' NO RODAPÉ, SEM TÍTULO 'BLOCO DE NOTAS CLÍNICAS' */}
      {showNotepadModal && (
        <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col justify-between p-4 animate-fade-in text-white select-none">
          {/* HEADER DO BLOCO DE NOTAS (COM ODÔMETRO, SEM TÍTULO E SEM 'X') */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 truncate pr-2">
              <div className="p-2 bg-indigo-600 rounded-2xl text-white shadow-md shrink-0">
                <Pencil size={18} />
              </div>
              <h2 className="font-black text-xs uppercase tracking-wide text-white truncate">
                {currentModalRecord.patientName}
              </h2>
            </div>

            {/* ODÔMETRO DE DATAS NO BLOCO DE NOTAS */}
            <AndroidClockDateOdometer
              records={currentPatientRecordsList}
              activeRecordId={activeModalRecordId}
              onSelectRecord={(recId) => {
                setActiveModalRecordId(recId);
                const targetRec = patientRecords.find(r => r.id === recId);
                if (targetRec) {
                  setNotepadText(targetRec.notes.join('\n\n'));
                }
              }}
              formatDateShort={formatDateShort}
            />
          </div>

          <div className="flex-1 my-3 flex flex-col gap-2 relative">
            {isTranscribing && (
              <div className="bg-red-950/80 border border-red-500/50 p-2.5 rounded-xl flex items-center gap-3 text-red-200 text-xs font-bold animate-pulse">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                <span>🎙️ Microfone Ativo: Transcrevendo áudio em tempo real...</span>
              </div>
            )}

            <textarea
              value={notepadText}
              onChange={(e) => setNotepadText(e.target.value)}
              placeholder="Digite ou ative o microfone para gravar as notas clínicas..."
              className="w-full flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white text-sm font-mono leading-relaxed focus:outline-none focus:border-indigo-500 resize-none shadow-inner"
            />
          </div>

          {/* RODAPÉ DO BLOCO DE NOTAS COM BOTÃO 'X' À ESQUERDA */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (isTranscribing) setIsTranscribing(false);
                setShowNotepadModal(false);
              }}
              className="p-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl transition active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
              title="Fechar Bloco de Notas"
            >
              <X size={20} />
            </button>

            <button
              type="button"
              onClick={() => setIsTranscribing(!isTranscribing)}
              className={`flex-1 py-3.5 px-3 rounded-2xl text-xs font-black uppercase flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
                isTranscribing 
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/50 animate-pulse' 
                  : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700'
              }`}
            >
              <Mic size={16} className={isTranscribing ? 'animate-bounce' : ''} />
              <span>{isTranscribing ? 'Pausar' : 'Microfone'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveNotepad}
              className="flex-1 py-3.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase flex items-center justify-center gap-1.5 transition active:scale-95 shadow-lg cursor-pointer"
            >
              <Check size={16} />
              <span>Salvar</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL ARQUIVOS CONFIDENCIAIS - LAYOUT EM LISTA CLEAN SEM TÍTULO 'ARQUIVOS CONFIDENCIAIS' E SEM CARDS/BADGES */}
      {showPatientFilesModal && (
        <div className="fixed inset-0 bg-indigo-950 z-50 flex flex-col justify-between p-4 animate-fade-in text-white select-none">
          <div className="flex items-center justify-between pb-3 border-b border-indigo-900">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-800 rounded-2xl text-[#00BFFF]">
                <ShieldCheck size={20} />
              </div>
              <span className="text-xs text-cyan-300 font-black uppercase tracking-wide">{currentModalRecord.patientName}</span>
            </div>
            <button 
              type="button"
              onClick={() => setShowPatientFilesModal(false)}
              className="p-2 text-indigo-300 hover:text-white rounded-full bg-indigo-900/60 transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* LISTA CLEAN DIVIDIDA POR LINHAS FINAS (SEM CARDS, SEM BADGE ANEXADO) */}
          <div className="flex-1 my-3 overflow-y-auto pr-1 divide-y divide-indigo-900/60">
            <div className="py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-[#00BFFF] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">laudo_neuropsicologico_{currentModalRecord.patientName.split(' ')[0].toLowerCase()}.pdf</p>
                  <span className="text-[10px] text-indigo-300 font-mono">PDF • 2.4 MB • Sigilo Nível 3</span>
                </div>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-[#00BFFF] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">relatorio_avaliacao_psicologica.pdf</p>
                  <span className="text-[10px] text-indigo-300 font-mono">PDF • 1.1 MB • Protegido por Senha</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-indigo-900 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setShowPatientFilesModal(false);
                setShowConfidentialModal(true);
              }}
              className="w-full bg-[#00BFFF] hover:bg-cyan-500 text-indigo-950 py-3.5 px-4 rounded-2xl text-xs font-black uppercase flex items-center justify-center gap-2 transition active:scale-95 shadow-lg font-extrabold cursor-pointer"
            >
              <Plus size={20} strokeWidth={3} />
              <span>Novo Arquivo Confidencial</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL FICHA PESSOAL DO PACIENTE */}
      {showPatientFormModal && (
        <PatientFormModal
          isOpen={showPatientFormModal}
          onClose={() => setShowPatientFormModal(false)}
          patientName={currentModalRecord.patientName}
          patientProfiles={patientProfiles}
          onSaveProfile={(updated) => {
            if (onSaveProfile) onSaveProfile(updated);
            setShowPatientFormModal(false);
          }}
        />
      )}

    </div>
  );
};


