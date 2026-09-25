import React, { useState } from 'react';
import { Smartphone, Laptop, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewMode, FiscalType, Receipt, ReceiptStatus, Session, SessionStatus, PatientProfile, PersonRelationship, InviteLink, ProposedSlot } from './types';

import { Navbar } from './components/Navbar';
import { OnboardingView } from './components/OnboardingView';
import { ReceiptsView } from './components/ReceiptsView';
import { AttendanceView } from './components/AttendanceView';
import { CalendarView } from './components/CalendarView';
import { MenuView } from './components/MenuView';
import { ClinicalView, PatientRecord } from './components/ClinicalView';
import { PatientsView } from './components/PatientsView';
import { InvitesView } from './components/InvitesView';
import { DocsView } from './components/DocsView';
import { SettingsView } from './components/SettingsView';
import { PendingView } from './components/PendingView';

import { CancelModal } from './components/CancelModal';
import { AddSessionModal } from './components/AddSessionModal';
import { AddReceiptModal } from './components/AddReceiptModal';
import { PatientFormModal } from './components/PatientFormModal';
import { InviteModal } from './components/InviteModal';
import { RescheduleProposalModal } from './components/RescheduleProposalModal';

// --- MOCK DATABASE (Simulando Medplum + Dexie) ---
const INITIAL_RECEIPTS: Receipt[] = [
  { id: 1, memo: "PIX RECEBIDO DE: PAFUNCIA DE SOUZA", cleanName: "Pafuncia de Souza", valor: 150.00, tipo: 'credito', status: 'pendente', metodo: 'PIX', match: true, date: '22/07' },
  { id: 2, memo: "TED DE: JESSICA ALMEIDA SILVA", cleanName: "Jessica A. Silva", valor: 1260.00, tipo: 'credito', status: 'validado', metodo: 'TRANSFERÊNCIA', match: true, date: '21/07', docVinculado: true },
  { id: 3, memo: "PAGTO ALUGUEL CONSULTORIO", cleanName: "Aluguel Consultório", valor: 850.00, tipo: 'debito', status: 'pendente', metodo: 'TRANSFERÊNCIA', match: true, date: '20/07' },
  { id: 4, memo: "SISTEMA FHIR MEDPLUM MENSAL", cleanName: "Assinatura Medplum", valor: 120.00, tipo: 'debito', status: 'validado', metodo: 'CARTÃO', match: true, date: '19/07' },
  { id: 5, memo: "CONSULTA AVULSA MARCOS", cleanName: "Marcos V. Santos", valor: 200.00, tipo: 'credito', status: 'validado', metodo: 'PIX', match: true, date: '18/07', dispensadoDocFiscal: true },
  { id: 6, memo: "LIQ. TITULO: LOREM IPSUM DOLOR", cleanName: "Lorem Ipsum", valor: 1430.00, tipo: 'credito', status: 'rejeitado', metodo: 'BOLETO', match: false, date: '15/07' },
];

const INITIAL_SESSIONS: Session[] = [
  { id: 101, patientName: "JESSICA A. SILVA", time: "08:15", endTime: "09:15", type: "online 📶", status: 'aguardando', bookingStatus: 'VALIDADO', googleBusyStatus: 'BUSY', date: '22 de Julho de 2026' },
  { id: 102, patientName: "LOREM IPSUM", time: "09:15", endTime: "10:15", type: "presencial 🛋️", status: 'aguardando', bookingStatus: 'VALIDADO', googleBusyStatus: 'BUSY', date: '22 de Julho de 2026' },
  { id: 103, patientName: "DAVID BECKHAM", time: "14:00", endTime: "15:00", type: "presencial 🛋️", status: 'aguardando', bookingStatus: 'VALIDADO', googleBusyStatus: 'BUSY', date: '22 de Julho de 2026' },
  // Propostas de Horário respondidas por pacientes (Aguardando Validação do Psicólogo)
  { 
    id: 501, 
    patientName: "CARLOS SILVA (PAI DE JESSICA)", 
    time: "15:00", 
    endTime: "16:00", 
    type: "presencial 🛋️", 
    status: 'aguardando', 
    date: "25 de Julho de 2026",
    bookingStatus: 'PENDENTE_VALIDACAO', 
    googleBusyStatus: 'NOT_BUSY', 
    proposalOrigin: 'novo_paciente_convite',
    calendarCategory: 'PACIENTES',
    description: "Paciente respondeu ao link de convite e escolheu a opção das 15:00."
  },
  { 
    id: 502, 
    patientName: "BRUNO HENRIQUE", 
    time: "11:00", 
    endTime: "12:00", 
    type: "online 📶", 
    status: 'aguardando', 
    date: "26 de Julho de 2026",
    bookingStatus: 'PENDENTE_VALIDACAO', 
    googleBusyStatus: 'NOT_BUSY', 
    proposalOrigin: 'remarcacao_cliente',
    calendarCategory: 'PACIENTES',
    description: "Solicitação de alteração/remarcação de horário realizada pelo cliente."
  },
  { 
    id: 503, 
    patientName: "VICTORIA BECKHAM", 
    time: "16:30", 
    endTime: "17:30", 
    type: "presencial 🛋️", 
    status: 'aguardando', 
    date: "27 de Julho de 2026",
    bookingStatus: 'PENDENTE_VALIDACAO', 
    googleBusyStatus: 'NOT_BUSY', 
    proposalOrigin: 'novo_paciente_convite',
    calendarCategory: 'PACIENTES',
    description: "Resposta ao link de auto-cadastro LGPD com opção de consulta inicial."
  }
];

const INITIAL_PATIENT_RECORDS: PatientRecord[] = [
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
];

const INITIAL_PATIENT_PROFILES: PatientProfile[] = [
  {
    id: 1,
    patientName: "DAVID BECKHAM",
    cpf: "123.456.789-00",
    rg: "12.345.678-9",
    birthDate: "1975-05-02",
    phone: "(11) 98888-7777",
    email: "david.beckham@example.com",
    address: "Av. Paulista, 1000 - São Paulo/SP",
    occupation: "Empresário",
    emergencyContact: "Victoria Beckham - (11) 99999-8888",
    financialRespType: "proprio",
    sessionFee: 350,
    debtSessionsCount: 0,
    creditSessionsCount: 2,
    requiresMonthlyReceipts: true,
    notes: "Paciente prefere atendimento presencial às quartas-feiras."
  },
  {
    id: 2,
    patientName: "JESSICA A. SILVA",
    cpf: "987.654.321-11",
    rg: "98.765.432-1",
    birthDate: "1992-08-15",
    phone: "(11) 97777-6666",
    email: "jessica.silva@example.com",
    address: "Rua Oscar Freire, 450 - São Paulo/SP",
    occupation: "Designer Senior",
    emergencyContact: "Roberto Silva (Pai) - (11) 99999-1111",
    financialRespType: "pai_mae",
    financialRespName: "Roberto Silva",
    financialRespCpf: "333.444.555-66",
    financialRespPhone: "(11) 99999-1111",
    sessionFee: 250,
    debtSessionsCount: 2,
    creditSessionsCount: 0,
    requiresMonthlyReceipts: true,
    notes: "Responsável financeiro Roberto Silva solicita envio dos recibos por e-mail."
  },
  {
    id: 3,
    patientName: "BRUNO HENRIQUE",
    cpf: "456.789.123-22",
    rg: "45.678.912-3",
    birthDate: "1990-12-30",
    phone: "(21) 99887-6543",
    email: "bruno.henrique@example.com",
    address: "Rua Haddock Lobo, 200 - Rio de Janeiro/RJ",
    occupation: "Atleta Profissional",
    emergencyContact: "(21) 98888-2222",
    financialRespType: "proprio",
    sessionFee: 300,
    debtSessionsCount: 1,
    creditSessionsCount: 0,
    requiresMonthlyReceipts: false,
    notes: "Sessões virtuais semanais."
  },
  {
    id: 4,
    patientName: "GABRIEL BARBOSA",
    cpf: "111.222.333-44",
    phone: "(11) 91234-5678",
    email: "gabriel.barbosa@example.com",
    financialRespType: "outro",
    financialRespName: "Empresa Corp Conveniada",
    financialRespCpf: "12.345.678/0001-90",
    financialRespPhone: "(11) 3333-4444",
    sessionFee: 200,
    debtSessionsCount: 0,
    creditSessionsCount: 4,
    requiresMonthlyReceipts: true,
    notes: "Faturamento direto via convênio corporativo."
  },
  {
    id: 10,
    patientName: "DR. FELIPE ALCANTARA",
    cpf: "555.666.777-88",
    phone: "(11) 99888-0000",
    email: "felipe.alcantara@limitescomafeto.com.br",
    financialRespType: "proprio",
    sessionFee: 0,
    debtSessionsCount: 0,
    creditSessionsCount: 0,
    requiresMonthlyReceipts: false,
    notes: "Psicólogo Clínico e Supervisor da Equipe."
  },
  {
    id: 11,
    patientName: "ROBERTO SILVA",
    cpf: "333.444.555-66",
    phone: "(11) 99999-1111",
    email: "roberto.silva@example.com",
    financialRespType: "proprio",
    sessionFee: 0,
    debtSessionsCount: 0,
    creditSessionsCount: 0,
    requiresMonthlyReceipts: true,
    notes: "Pai e Responsável Financeiro de Jessica A. Silva."
  },
  {
    id: 12,
    patientName: "MARIA APARECIDA SILVA",
    cpf: "777.888.999-00",
    phone: "(11) 98888-2222",
    email: "maria.silva@example.com",
    financialRespType: "proprio",
    sessionFee: 0,
    debtSessionsCount: 0,
    creditSessionsCount: 0,
    requiresMonthlyReceipts: true,
    notes: "Mãe e Responsável Financeira de Jessica A. Silva."
  }
];

// --- TABELA RELACIONAMENTO (DB RELATIONAL SCHEMA) ---
// personID1;relation1;personID2;relation2;status;date;financRespons
const INITIAL_RELATIONSHIPS: PersonRelationship[] = [
  {
    id: 'rel-001',
    personId1: 2, // Jessica A. Silva
    relation1: 'PACIENTE',
    personId2: 10, // Dr. Felipe Alcantara
    relation2: 'PSICÓLOGO',
    status: 'ATIVO',
    date: '13/06/2021',
    financRespons: false,
    kinshipLabel: 'Psicólogo Responsável'
  },
  {
    id: 'rel-002',
    personId1: 2, // Jessica A. Silva
    relation1: 'FILHO(A)',
    personId2: 11, // Roberto Silva
    relation2: 'PAI',
    status: 'ATIVO',
    date: '16/04/2026',
    financRespons: true,
    kinshipLabel: 'Pai e Responsável Financeiro'
  },
  {
    id: 'rel-003',
    personId1: 2, // Jessica A. Silva
    relation1: 'FILHO(A)',
    personId2: 12, // Maria Aparecida Silva
    relation2: 'MÃE',
    status: 'ATIVO',
    date: '16/04/2026',
    financRespons: true,
    kinshipLabel: 'Mãe e Responsável Financeira'
  }
];

const INITIAL_INVITES: InviteLink[] = [
  {
    id: 'inv-101',
    code: 'MIGUEL-LGPD',
    patientId: 2,
    patientName: 'JESSICA A. SILVA',
    recipientName: 'CARLOS SILVA',
    contactPhone: '(11) 98888-1111',
    contactEmail: 'carlos.silva@exemplo.com',
    role: 'PAI / RESPONSÁVEL',
    createdAt: '24/07/2026 09:15',
    status: 'CONCLUIDO',
    childInviteIds: ['inv-102', 'inv-103'],
    referral: 'Dra. Juliana Alencar',
    proposedDate: 'Segundas às 14h',
    completedAt: '24/07/2026 09:30',
    completedByPersonName: 'CARLOS SILVA',
    url: 'https://limitescomafeto.com.br/cadastro/lgpd?invite=MIGUEL-LGPD'
  },
  {
    id: 'inv-102',
    code: 'MAE-MIGUEL-02',
    patientId: 2,
    patientName: 'JESSICA A. SILVA',
    recipientName: 'MARIA APARECIDA SILVA',
    contactPhone: '(11) 97777-2222',
    contactEmail: 'maria.silva@exemplo.com',
    role: 'MÃE',
    createdAt: '24/07/2026 09:31',
    status: 'PENDENTE',
    parentInviteId: 'inv-101',
    referral: 'Link gerado via auto-cadastro do Pai (Carlos)',
    url: 'https://limitescomafeto.com.br/cadastro/lgpd?invite=MAE-MIGUEL-02'
  },
  {
    id: 'inv-103',
    code: 'AVO-MIGUEL-03',
    patientId: 2,
    patientName: 'JESSICA A. SILVA',
    recipientName: 'ANA OLIVEIRA (AVÓ)',
    contactPhone: '(11) 96666-3333',
    contactEmail: 'ana.oliveira@exemplo.com',
    role: 'AVÓ / RESP. FINANCEIRA',
    createdAt: '24/07/2026 09:32',
    status: 'PENDENTE',
    parentInviteId: 'inv-101',
    url: 'https://limitescomafeto.com.br/cadastro/lgpd?invite=AVO-MIGUEL-03'
  },
  {
    id: 'inv-201',
    code: 'BECKHAM-LGPD',
    patientId: 1,
    patientName: 'DAVID BECKHAM',
    recipientName: 'VICTORIA BECKHAM',
    contactPhone: '(11) 99999-8888',
    contactEmail: 'victoria@example.com',
    role: 'CÔNJUGE',
    createdAt: '23/07/2026 15:20',
    status: 'PENDENTE',
    url: 'https://limitescomafeto.com.br/cadastro/lgpd?invite=BECKHAM-LGPD'
  }
];

// Ordem sequencial de funções para navegação via gesto SWIPE (Deslizar o dedo)
// Central de Pendências fica à esquerda do Painel de Atendimento (Tela 2/9)
const VIEW_ORDER: ViewMode[] = ['pending', 'attendance', 'calendar', 'patients', 'invites', 'receipts', 'clinical', 'docs', 'settings', 'menu'];

export default function App() {
  // --- ESTADOS GLOBAIS ---
  const [currentView, setCurrentView] = useState<ViewMode>('onboarding');
  const [originViewStack, setOriginViewStack] = useState<ViewMode[]>([]);
  const [fiscalType, setFiscalType] = useState<FiscalType>(null);
  const [receipts, setReceipts] = useState<Receipt[]>(INITIAL_RECEIPTS);
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS);
  const [patientRecords, setPatientRecords] = useState<PatientRecord[]>(INITIAL_PATIENT_RECORDS);
  const [patientProfiles, setPatientProfiles] = useState<PatientProfile[]>(INITIAL_PATIENT_PROFILES);
  const [relationships, setRelationships] = useState<PersonRelationship[]>(INITIAL_RELATIONSHIPS);
  const [invites, setInvites] = useState<InviteLink[]>(INITIAL_INVITES);
  const [inviteFilterPatientId, setInviteFilterPatientId] = useState<number | null>(null);
  const [isGlobalInviteModalOpen, setIsGlobalInviteModalOpen] = useState(false);
  const [globalInvitePatientId, setGlobalInvitePatientId] = useState<number | undefined>(undefined);
  const [patientsFilter, setPatientsFilter] = useState<'PACIENTES' | 'PESSOAS' | 'EMPRESAS' | 'TODOS'>('TODOS');
  const [activeCalendars, setActiveCalendars] = useState({
    PESSOAL: true,
    PACIENTES: true,
    FINANCEIRO: true,
  });

  // Estados e Handlers para o Fluxo de Agendamento & Reagendamento (Passos 1 a 6)
  const [rescheduleSession, setRescheduleSession] = useState<Session | null>(null);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [rescheduleModalInitialMode, setRescheduleModalInitialMode] = useState<'passo2_psicologo' | 'passo3_paciente' | 'simuladores'>('passo2_psicologo');

  const handleOpenRescheduleModal = (session: Session, mode: 'passo2_psicologo' | 'passo3_paciente' | 'simuladores' = 'passo2_psicologo') => {
    setRescheduleSession(session);
    setRescheduleModalInitialMode(mode);
    setIsRescheduleModalOpen(true);
  };

  const handleOpenRescheduleProposalModeFromSettings = (mode: 'passo3_paciente' | 'simuladores') => {
    const targetSession = rescheduleSession || sessions[0];
    if (targetSession) {
      setRescheduleSession(targetSession);
      setRescheduleModalInitialMode(mode);
      setIsRescheduleModalOpen(true);
    }
  };

  const handleSendProposals = (sessionId: number, slots: ProposedSlot[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const prevHistory = s.proposedSlotsHistory || s.proposedSlots || [];
      const historyMap = new Map();
      prevHistory.forEach(slot => {
        const key = slot.id || `${slot.date}_${slot.time}`;
        historyMap.set(key, slot);
      });
      slots.forEach(slot => {
        const key = slot.id || `${slot.date}_${slot.time}`;
        historyMap.set(key, slot);
      });
      const newHistory = Array.from(historyMap.values());

      return {
        ...s,
        bookingStatus: 'PENDENTE_VALIDACAO',
        googleBusyStatus: 'NOT_BUSY',
        proposalOrigin: 'remarcacao_psicologo',
        proposedSlots: slots,
        proposedSlotsHistory: newHistory,
        shiftsElapsed: 0,
        patientChoiceStatus: 'aguardando_paciente'
      };
    }));
    setRescheduleSession(prev => {
      if (!prev || prev.id !== sessionId) return prev;
      const prevHistory = prev.proposedSlotsHistory || prev.proposedSlots || [];
      const historyMap = new Map();
      prevHistory.forEach(slot => {
        const key = slot.id || `${slot.date}_${slot.time}`;
        historyMap.set(key, slot);
      });
      slots.forEach(slot => {
        const key = slot.id || `${slot.date}_${slot.time}`;
        historyMap.set(key, slot);
      });
      const newHistory = Array.from(historyMap.values());

      return {
        ...prev,
        bookingStatus: 'PENDENTE_VALIDACAO',
        googleBusyStatus: 'NOT_BUSY',
        proposalOrigin: 'remarcacao_psicologo',
        proposedSlots: slots,
        proposedSlotsHistory: newHistory,
        shiftsElapsed: 0,
        patientChoiceStatus: 'aguardando_paciente'
      };
    });
    setVoiceToast("Link de Convite copiado. Horários propostos enviados para o paciente!");
    setTimeout(() => setVoiceToast(null), 3000);
  };

  const handleSimulatePatientChoice = (sessionId: number, chosenSlot: ProposedSlot) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      return {
        ...s,
        date: chosenSlot.date,
        time: chosenSlot.time,
        endTime: chosenSlot.endTime || '16:00',
        bookingStatus: 'PENDENTE_VALIDACAO',
        googleBusyStatus: 'NOT_BUSY',
        patientChoiceStatus: 'paciente_escolheu',
        proposedSlotsHistory: [], // Limpa o histórico de propostas quando o paciente aceita
        notes: `Horário escolhido pelo paciente: ${chosenSlot.date} às ${chosenSlot.time}`
      };
    }));
    setRescheduleSession(prev => {
      if (!prev || prev.id !== sessionId) return prev;
      return {
        ...prev,
        date: chosenSlot.date,
        time: chosenSlot.time,
        endTime: chosenSlot.endTime || '16:00',
        bookingStatus: 'PENDENTE_VALIDACAO',
        googleBusyStatus: 'NOT_BUSY',
        patientChoiceStatus: 'paciente_escolheu',
        proposedSlotsHistory: [], // Limpa o histórico de propostas quando o paciente aceita
        notes: `Horário escolhido pelo paciente: ${chosenSlot.date} às ${chosenSlot.time}`
      };
    });
    setVoiceToast(`Paciente escolheu ${chosenSlot.date} às ${chosenSlot.time}! APROVAÇÃO DE AGENDAMENTO atualizada.`);
    setTimeout(() => setVoiceToast(null), 3500);
  };

  const handlePatientRefuse = (sessionId: number) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      return {
        ...s,
        patientChoiceStatus: 'paciente_recusou',
        bookingStatus: 'PENDENTE_VALIDACAO',
        notes: `Proposta de reagendamento recusada pelo paciente.`
      };
    }));
    setRescheduleSession(prev => {
      if (!prev || prev.id !== sessionId) return prev;
      return {
        ...prev,
        patientChoiceStatus: 'paciente_recusou',
        bookingStatus: 'PENDENTE_VALIDACAO',
        notes: `Proposta de reagendamento recusada pelo paciente.`
      };
    });
    setVoiceToast(`Proposta de reagendamento recusada pelo paciente. Card de aprovação atualizado.`);
    setTimeout(() => setVoiceToast(null), 3500);
  };

  const handleSimulateGoogleConflict = (sessionId: number) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      return {
        ...s,
        bookingStatus: 'PENDENTE_VALIDACAO',
        googleBusyStatus: 'NOT_BUSY',
        proposalOrigin: 'choque_agenda_google',
        conflictReason: 'Choque com compromisso pessoal "Consulta Oftalmologista" na Agenda Google',
        shiftsElapsed: 1,
      };
    }));
    setVoiceToast("Push da API do Google recebido! Choque de agenda detectado.");
    setTimeout(() => setVoiceToast(null), 3000);
  };

  const handleAdvanceShift = (sessionId: number) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const nextShift = (s.shiftsElapsed || 0) + 1;

      if (nextShift >= 5) {
        setVoiceToast("Limite de 20h / 3º Turno atingido! Re-verificando Google Agenda...");
      }

      return {
        ...s,
        shiftsElapsed: nextShift
      };
    }));
  };

  const handleResendProposal = (sessionId: number) => {
    const s = sessions.find(item => item.id === sessionId);
    setVoiceToast(`Link de propostas reenviado para ${s?.patientName || 'Paciente'}!`);
    setTimeout(() => setVoiceToast(null), 2500);
  };

  const handleSimulateCompleteInvite = (inviteId: string) => {
    setInvites(prev => prev.map(inv => {
      if (inv.id !== inviteId) return inv;

      const now = new Date();
      const formattedDate = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

      let childIds = inv.childInviteIds || [];
      if (inv.role.toUpperCase().includes('PAI') && childIds.length === 0) {
        const newChildId = `inv-${Date.now()}`;
        const newChildInvite: InviteLink = {
          id: newChildId,
          code: `MAE-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          patientId: inv.patientId,
          patientName: inv.patientName,
          recipientName: `MARIA (MÃE DE ${inv.patientName || 'PACIENTE'})`,
          contactPhone: inv.contactPhone || '',
          contactEmail: inv.contactEmail || '',
          role: 'MÃE',
          createdAt: formattedDate,
          status: 'PENDENTE',
          parentInviteId: inv.id,
          referral: `Link gerado automaticamente após auto-cadastro de ${inv.recipientName || 'Responsável'}`,
          url: `https://limitescomafeto.com.br/cadastro/lgpd?invite=MAE-${Date.now()}`
        };

        setTimeout(() => {
          setInvites(current => [...current, newChildInvite]);
        }, 100);

        childIds = [...childIds, newChildId];
      }

      return {
        ...inv,
        status: 'CONCLUIDO',
        completedAt: formattedDate,
        childInviteIds: childIds
      };
    }));
  };

  const handleCancelInvite = (inviteId: string) => {
    setInvites(prev => prev.map(inv => inv.id === inviteId ? { ...inv, status: 'CANCELADO' } : inv));
  };

  const handleSendGlobalInvite = (inviteData: {
    name?: string;
    phone?: string;
    email?: string;
    referral?: string;
    proposedDate?: string;
    linkedPersonId?: number;
  }) => {
    const patient = inviteData.linkedPersonId ? patientProfiles.find(p => p.id === inviteData.linkedPersonId) : null;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const newInvite: InviteLink = {
      id: `inv-${Date.now()}`,
      code: `CONV-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      patientId: patient?.id,
      patientName: patient?.patientName,
      recipientName: inviteData.name ? inviteData.name.toUpperCase() : 'CONVIDADO (Pendente)',
      contactPhone: inviteData.phone || '',
      contactEmail: inviteData.email || '',
      role: 'RESPONSÁVEL / PACIENTE',
      createdAt: formattedDate,
      status: 'PENDENTE',
      referral: inviteData.referral,
      proposedDate: inviteData.proposedDate,
      url: `https://limitescomafeto.com.br/cadastro/lgpd?invite=${Date.now()}`
    };

    setInvites(prev => [newInvite, ...prev]);
  };

  const handleSaveRelationships = (updatedList: PersonRelationship[]) => {
    setRelationships(updatedList);
  };

  // Script do sistema para detecção automática de Responsável Financeiro a partir de recibos/comprovantes
  React.useEffect(() => {
    let modified = false;
    const updatedRelationships = relationships.map(rel => {
      if (rel.financRespons) return rel;

      const p2 = patientProfiles.find(p => p.id === rel.personId2);
      if (!p2) return rel;

      const p2FirstName = p2.patientName.split(' ')[0].toLowerCase();
      const p2FullName = p2.patientName.toLowerCase();

      if (!p2FirstName || p2FirstName.length < 3) return rel;

      const hasReceiptMatch = receipts.some(r => {
        const memo = (r.memo || '').toLowerCase();
        const clean = (r.cleanName || '').toLowerCase();
        return memo.includes(p2FirstName) || clean.includes(p2FirstName) || memo.includes(p2FullName) || clean.includes(p2FullName);
      });

      if (hasReceiptMatch) {
        modified = true;
        return { ...rel, financRespons: true };
      }

      return rel;
    });

    if (modified) {
      setRelationships(updatedRelationships);
    }
  }, [receipts, patientProfiles]);

  const handleSavePatientProfile = (updatedProfile: PatientProfile) => {
    setPatientProfiles(prev => {
      const exists = prev.some(p => p.id === updatedProfile.id || p.patientName.toLowerCase().trim() === updatedProfile.patientName.toLowerCase().trim());
      if (exists) {
        return prev.map(p => (p.id === updatedProfile.id || p.patientName.toLowerCase().trim() === updatedProfile.patientName.toLowerCase().trim()) ? updatedProfile : p);
      }
      return [...prev, updatedProfile];
    });
  };
  const [selectedClinicalRecordIds, setSelectedClinicalRecordIds] = useState<number[]>([1]);
  const [isSupervisionModalOpen, setIsSupervisionModalOpen] = useState(false);
  const [calendarTab, setCalendarTab] = useState<'dia' | 'semana' | 'mes'>('dia');
  const [receiptFilterStatus, setReceiptFilterStatus] = useState<'todos' | ReceiptStatus>('todos');
  const [receiptFilterType, setReceiptFilterType] = useState<'todos' | 'credito' | 'debito'>('todos');
  const [activeProfileModalName, setActiveProfileModalName] = useState<string | null>(null);

  const handleCycleReceiptStatus = () => {
    setReceiptFilterStatus(prev => 
      prev === 'pendente' ? 'validado' :
      prev === 'validado' ? 'todos' : 'pendente'
    );
  };

  const handleCycleReceiptType = () => {
    setReceiptFilterType(prev => 
      prev === 'credito' ? 'debito' :
      prev === 'debito' ? 'todos' : 'credito'
    );
  };

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Session | null>(null);

  // Layout & Search & Animações
  const [isDesktopView, setIsDesktopView] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceToast, setVoiceToast] = useState<string | null>(null);
  const [slideDirection, setSlideDirection] = useState<number>(1); // 1 = slide right to left, -1 = left to right

  // Touch Swipe Gesture Tracking
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  // Modais de Ação e Filtros
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [showAddReceiptModal, setShowAddReceiptModal] = useState(false);
  const [isReceiptFilterModalOpen, setIsReceiptFilterModalOpen] = useState(false);
  const [isConfidentialModalOpen, setIsConfidentialModalOpen] = useState(false);

  // --- NAVEGAÇÃO COM DIREÇÃO E MEMÓRIA DE CACHE DE ORIGEM ---
  const getViewNameInPt = (view?: ViewMode): string => {
    switch (view) {
      case 'pending': return 'Central de Pendências';
      case 'attendance': return 'Atendimento (Tela 2/9)';
      case 'calendar': return 'Agenda (Tela 3/9)';
      case 'patients': return 'Pacientes (Tela 4/9)';
      case 'invites': return 'Convites (Tela 5/9)';
      case 'receipts': return 'Financeiro (Tela 6/9)';
      case 'clinical': return 'Prontuários (Tela 7/9)';
      case 'docs': return 'Documentos';
      case 'menu': return 'Menu Principal';
      default: return 'Tela Anterior';
    }
  };

  const navigateToView = (targetView: ViewMode) => {
    if (targetView === currentView) return;
    const currentIndex = VIEW_ORDER.indexOf(currentView);
    const targetIndex = VIEW_ORDER.indexOf(targetView);

    if (currentIndex !== -1 && targetIndex !== -1) {
      setSlideDirection(targetIndex > currentIndex ? 1 : -1);
    } else {
      setSlideDirection(1);
    }
    setCurrentView(targetView);
  };

  const navigateToViewWithOrigin = (targetView: ViewMode) => {
    if (targetView === currentView) return;
    setOriginViewStack(prev => [...prev, currentView]);
    navigateToView(targetView);
  };

  const handleReturnToOrigin = () => {
    if (originViewStack.length > 0) {
      const lastOrigin = originViewStack[originViewStack.length - 1];
      setOriginViewStack(prev => prev.slice(0, -1));
      navigateToView(lastOrigin);
    } else {
      navigateToView('attendance');
    }
  };

  const currentOriginViewName = originViewStack.length > 0 
    ? getViewNameInPt(originViewStack[originViewStack.length - 1]) 
    : undefined;

  const navigateRelative = (step: number) => {
    if (currentView === 'onboarding') return;
    const currentIndex = VIEW_ORDER.indexOf(currentView);
    if (currentIndex === -1) {
      setCurrentView('attendance');
      return;
    }

    const newIndex = currentIndex + step;
    if (newIndex >= 0 && newIndex < VIEW_ORDER.length) {
      setSlideDirection(step);
      setCurrentView(VIEW_ORDER[newIndex]);
    }
  };

  // Touch Swipe Handlers for mobile function navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || touchStartY === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;

    // Dispara SWIPE se o movimento horizontal for maior que 45px e for bem mais forte que o scroll vertical
    if (Math.abs(diffX) > 45 && Math.abs(diffX) > 2.2 * Math.abs(diffY)) {
      if (diffX > 0) {
        // Swipe para a esquerda (dedo para esquerda) -> Avança a função no app
        navigateRelative(1);
      } else {
        // Swipe para a direita (dedo para direita) -> Volta a função no app
        navigateRelative(-1);
      }
    }

    setTouchStartX(null);
    setTouchStartY(null);
  };

  // --- LÓGICA DE NEGÓCIO ---

  const handlePresence = (id: number, status: SessionStatus, charged?: boolean) => {
    if (status === 'faltou' && charged === undefined) {
      const patient = sessions.find(s => s.id === id) || null;
      setSelectedPatient(patient);
      setShowCancelModal(true);
    }
    setSessions(sessions.map(s => s.id === id ? { ...s, status, ...(charged !== undefined ? { charged } : {}) } : s));
  };

  const handleChargeMissedSession = () => {
    if (selectedPatient) {
      const newReceipt: Receipt = {
        id: Date.now(),
        memo: `COBRANÇA FALTA: ${selectedPatient.patientName}`,
        cleanName: selectedPatient.patientName,
        valor: 150.00,
        tipo: 'credito',
        status: 'pendente',
        metodo: 'PIX',
        match: true,
        date: 'Hoje'
      };
      setReceipts(prev => [newReceipt, ...prev]);
      setSessions(prev => prev.map(s => s.id === selectedPatient.id ? { ...s, charged: true } : s));
    }
    setShowCancelModal(false);
  };

  const handleAddSession = (data: Partial<Session> & { patientName: string; time: string; type: string }) => {
    const newSession: Session = {
      id: Date.now(),
      patientName: data.patientName.toUpperCase(),
      time: data.time || '10:00',
      type: data.type || 'presencial 🛋️',
      status: 'aguardando',
      bookingStatus: 'PENDENTE_VALIDACAO',
      googleBusyStatus: 'NOT_BUSY',
      patientChoiceStatus: 'aguardando_paciente',
      proposalOrigin: 'remarcacao_psicologo',
      proposedSlots: data.proposedSlots && data.proposedSlots.length > 0 ? data.proposedSlots : [
        { id: `${data.time || '10:00'}_slot1`, date: '25/07/2026 (Sábado)', time: data.time || '10:00', endTime: '11:00', isLocked: false },
        { id: '27/07/2026_15:00', date: '27/07/2026 (Segunda)', time: '15:00', endTime: '16:00', isLocked: false }
      ],
      shiftsElapsed: 0,
      notes: data.notes || 'Proposta de consulta criada e encaminhada para o paciente (Passo 2).'
    };

    setSessions(prev => [newSession, ...prev]);
    setShowAddSessionModal(false);
    setVoiceToast(`Proposta de consulta encaminhada para ${data.patientName.toUpperCase()} no Passo 2!`);
    setTimeout(() => setVoiceToast(null), 3500);
  };

  const handleAddReceipt = (data: Omit<Receipt, 'id' | 'status' | 'match'>) => {
    const newReceipt: Receipt = {
      id: Date.now(),
      ...data,
      tipo: data.tipo || 'credito',
      status: 'pendente',
      match: true,
      date: 'Hoje'
    };
    setReceipts(prev => [newReceipt, ...prev]);
  };

  const handleImportReceipts = (imported: Partial<Receipt>[]) => {
    const mapped: Receipt[] = imported.map((imp, index) => ({
      id: Date.now() + index,
      memo: imp.memo || 'PIX RECEBIDO',
      cleanName: imp.cleanName || 'Paciente Não Identificado',
      valor: imp.valor || 150,
      tipo: imp.tipo || 'credito',
      status: imp.status || 'pendente',
      metodo: imp.metodo || 'PIX',
      match: true,
      date: 'Hoje'
    }));
    setReceipts(prev => [...mapped, ...prev]);
  };

  const handleResetData = () => {
    setReceipts(INITIAL_RECEIPTS);
    setSessions(INITIAL_SESSIONS);
    setPatientRecords(INITIAL_PATIENT_RECORDS);
    setFiscalType(null);
    setCurrentView('onboarding');
  };

  const handleVoiceCommand = () => {
    const selectedRecord = selectedClinicalRecordIds.length === 1 ? patientRecords.find(r => r.id === selectedClinicalRecordIds[0]) : null;
    if (currentView === 'clinical' && selectedRecord) {
      setVoiceToast(`Ditando nota para: ${selectedRecord.patientName}...`);
      setTimeout(() => {
        setPatientRecords(prev => prev.map(r => r.id === selectedRecord.id ? {
          ...r,
          notes: [...r.notes, "Sessão adicional: Paciente relatou melhora progressiva com exercícios respiratórios."]
        } : r));
        setVoiceToast("Nota gravada com sucesso!");
        setTimeout(() => setVoiceToast(null), 2000);
      }, 1800);
    } else {
      setVoiceToast("Ouvindo... 'Validar recebimento de Jéssica'");
      setTimeout(() => {
        setVoiceToast("Comando processado com IAra!");
        setTimeout(() => setVoiceToast(null), 2000);
      }, 1800);
    }
  };

  // Handlers para os botões do rodapé em ClinicalView
  const handleSendSupervision = () => {
    if (selectedClinicalRecordIds.length === 0) return;
    setIsSupervisionModalOpen(true);
  };

  const handleToggleValidateRecord = () => {
    if (selectedClinicalRecordIds.length === 0) return;
    setPatientRecords(prev => prev.map(r => {
      if (selectedClinicalRecordIds.includes(r.id)) {
        return { ...r, isValidated: true };
      }
      return r;
    }));
    setVoiceToast(selectedClinicalRecordIds.length === 1 ? `Prontuário Validado com Sucesso!` : `${selectedClinicalRecordIds.length} Prontuários Validados!`);
    setTimeout(() => setVoiceToast(null), 2000);
  };

  const selectedPatientRecordName = 
    selectedClinicalRecordIds.length === 0 ? 'Nenhum selecionado' :
    selectedClinicalRecordIds.length === 1 ? patientRecords.find(r => r.id === selectedClinicalRecordIds[0])?.patientName :
    `${selectedClinicalRecordIds.length} Prontuários Selecionados`;

  // Motion variants for slide animation
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0
    })
  };

  const currentViewIndex = VIEW_ORDER.indexOf(currentView);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex flex-col items-center justify-center p-2 sm:p-6 text-slate-100 font-sans selection:bg-[#00BFFF] selection:text-white">
      
      {/* Controles do Topo (Medplum & Alternador de Tela) */}
      <div className="mb-3 flex items-center justify-between w-full max-w-[420px] px-2 text-xs font-bold text-purple-200">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>FHIR Medplum App</span>
        </div>

        <button 
          onClick={() => setIsDesktopView(!isDesktopView)}
          className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-3 py-1.5 rounded-full transition text-[11px] border border-white/10"
        >
          {isDesktopView ? <Smartphone size={14} /> : <Laptop size={14} />}
          <span>{isDesktopView ? "Modo Celular" : "Modo Tela Cheia"}</span>
        </button>
      </div>

      {/* Toast de comando por voz ou notificação */}
      {voiceToast && (
        <div className="fixed top-6 z-50 bg-[#00BFFF] text-white px-5 py-2.5 rounded-full font-black text-xs uppercase shadow-2xl flex items-center gap-2 animate-bounce">
          <Sparkles size={16} /> {voiceToast}
        </div>
      )}

      {/* FRAME PRINCIPAL DO MÓVEL OU DESKTOP */}
      <div 
        className={`bg-white text-slate-800 transition-all duration-300 relative overflow-hidden flex flex-col ${
          isDesktopView 
            ? 'w-full max-w-4xl h-[85vh] rounded-[36px] shadow-2xl border-4 border-[#6B21A8]/40' 
            : 'w-full sm:w-[412px] h-[892px] rounded-[52px] shadow-[0_0_60px_rgba(107,33,168,0.4)] border-[10px] border-slate-950'
        }`}
      >

        {/* Barra de Status Simulada do Celular + Botões de Atalho para Deslizar */}
        {!isDesktopView && (
          <div className="w-full h-9 flex justify-between items-center px-6 pt-2 z-40 bg-white/90 backdrop-blur-sm select-none border-b border-gray-100/50">
            <span className="text-xs font-black text-black">09:41</span>

            {/* Quick Swipe Controls (Seta Esquerda / Seta Direita) */}
            {currentViewIndex !== -1 && (
              <div className="flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                <button 
                  onClick={() => navigateRelative(-1)} 
                  disabled={currentViewIndex === 0}
                  className="text-[#6B21A8] disabled:opacity-30 hover:scale-110 transition"
                  title="Deslizar para tela anterior"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[9px] font-black uppercase text-[#6B21A8] px-1">
                  Deslize ← {currentViewIndex + 1}/{VIEW_ORDER.length} →
                </span>
                <button 
                  onClick={() => navigateRelative(1)} 
                  disabled={currentViewIndex === VIEW_ORDER.length - 1}
                  className="text-[#6B21A8] disabled:opacity-30 hover:scale-110 transition"
                  title="Deslizar para próxima tela"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-slate-900"></div>
            </div>
          </div>
        )}

        {/* CONTEÚDO DAS TELAS COM SLIDE ANIMATION E GESTO SWIPE */}
        <main 
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex-1 overflow-hidden relative"
        >
          <AnimatePresence custom={slideDirection} mode="wait">
            <motion.div
              key={currentView}
              custom={slideDirection}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: 'easeInOut' }}
              className="w-full h-full absolute inset-0"
            >
              {currentView === 'onboarding' && (
                <OnboardingView 
                  fiscalType={fiscalType}
                  setFiscalType={setFiscalType}
                  onComplete={() => navigateToView('attendance')}
                />
              )}

              {currentView === 'pending' && (
                <PendingView 
                  sessions={sessions}
                  receipts={receipts}
                  patientRecords={patientRecords}
                  invites={invites}
                  patientProfiles={patientProfiles}
                  onPresenceChange={handlePresence}
                  onValidateReceipt={(id) => setReceipts(prev => prev.map(r => r.id === id ? { ...r, status: 'validado' } : r))}
                  onRejectReceipt={(id) => setReceipts(prev => prev.map(r => r.id === id ? { ...r, status: 'rejeitado' } : r))}
                  onValidateRecord={(id) => setPatientRecords(prev => prev.map(r => r.id === id ? { ...r, isValidated: true } : r))}
                  onValidateProposal={(sId) => setSessions(prev => prev.map(s => s.id === sId ? { ...s, bookingStatus: 'VALIDADO', googleBusyStatus: 'BUSY' } : s))}
                  onInvalidateProposal={(sId) => setSessions(prev => prev.map(s => s.id === sId ? { 
                    ...s, 
                    bookingStatus: 'PENDENTE_VALIDACAO', 
                    googleBusyStatus: 'NOT_BUSY',
                    patientChoiceStatus: 'psicologo_recusou',
                    notes: 'Horário recusado pelo psicólogo. Necessário propor novo horário.'
                  } : s))}
                  onSimulateCompleteInvite={handleSimulateCompleteInvite}
                  onCancelInvite={handleCancelInvite}
                  onNavigateToView={(target) => navigateToViewWithOrigin(target)}
                  onOpenPatientProfile={(name) => {
                    setActiveProfileModalName(name);
                  }}
                  onOpenRescheduleModal={handleOpenRescheduleModal}
                  onResendProposal={handleResendProposal}
                />
              )}

              {currentView === 'receipts' && (
                <ReceiptsView 
                  receipts={receipts}
                  setReceipts={setReceipts}
                  searchQuery={searchQuery}
                  onOpenAddModal={() => setShowAddReceiptModal(true)}
                  isFilterModalOpen={isReceiptFilterModalOpen}
                  setIsFilterModalOpen={setIsReceiptFilterModalOpen}
                  filterStatus={receiptFilterStatus}
                  setFilterStatus={setReceiptFilterStatus}
                  filterType={receiptFilterType}
                  setFilterType={setReceiptFilterType}
                  onOpenPatientProfile={(name) => setActiveProfileModalName(name)}
                  patientProfiles={patientProfiles}
                />
              )}

              {currentView === 'attendance' && (
                <AttendanceView 
                  sessions={sessions}
                  onPresenceChange={handlePresence}
                  searchQuery={searchQuery}
                  onOpenAddModal={() => setShowAddSessionModal(true)}
                  onGoToCalendar={() => navigateToView('calendar')}
                  onNavigateView={navigateToView}
                  onOpenPatientProfile={(name) => setActiveProfileModalName(name)}
                  pendingCounts={{
                    atendimento: sessions.filter(s => {
                      if (!s.time) return false;
                      const [h, m] = s.time.split(':').map(Number);
                      if (isNaN(h)) return false;
                      const now = new Date();
                      return (h * 60 + (m || 0)) >= (now.getHours() * 60 + now.getMinutes()) && s.status !== 'desistencia';
                    }).length,
                    attendance: sessions.filter(s => s.status === 'aguardando').length,
                    calendar: sessions.filter(s => s.bookingStatus === 'PENDENTE_VALIDACAO').length,
                    receipts: receipts.filter(r => r.status === 'pendente').length,
                    docs: 0,
                    clinical: patientRecords.filter(p => !p.isValidated).length,
                    settings: 0,
                    invites: invites.filter(i => i.status === 'PENDENTE').length
                  }}
                />
              )}

              {currentView === 'calendar' && (
                <CalendarView 
                  sessions={sessions}
                  onPresenceChange={handlePresence}
                  onOpenAddModal={() => setShowAddSessionModal(true)}
                  searchQuery={searchQuery}
                  calendarTab={calendarTab}
                  setCalendarTab={setCalendarTab}
                  patientRecords={patientRecords}
                  receipts={receipts}
                  onSelectClinicalRecord={(recordId) => setSelectedClinicalRecordIds([recordId])}
                  setCurrentView={navigateToView}
                  onSaveSession={(updatedSession) => setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s))}
                  onAddSession={handleAddSession}
                  onOpenPatientProfile={(name) => setActiveProfileModalName(name)}
                  onValidateProposal={(sId) => {
                    setSessions(prev => prev.map(s => s.id === sId ? { ...s, bookingStatus: 'VALIDADO', googleBusyStatus: 'BUSY' } : s));
                  }}
                  onInvalidateProposal={(sId) => {
                    setSessions(prev => prev.map(s => s.id === sId ? { ...s, bookingStatus: 'INVALIDADO', googleBusyStatus: 'NOT_BUSY' } : s));
                  }}
                  onOpenRescheduleModal={handleOpenRescheduleModal}
                  onResendProposal={handleResendProposal}
                  activeCalendars={activeCalendars}
                  setActiveCalendars={setActiveCalendars}
                />
              )}

              {currentView === 'patients' && (
                <PatientsView
                  patientProfiles={patientProfiles}
                  relationships={relationships}
                  invites={invites}
                  patientRecords={patientRecords}
                  setPatientRecords={setPatientRecords}
                  onSaveProfile={handleSavePatientProfile}
                  onSaveRelationships={handleSaveRelationships}
                  onOpenClinicalRecords={(patientName) => {
                    setSearchQuery(patientName);
                    navigateToViewWithOrigin('clinical');
                  }}
                  onNavigateToInvites={(patientId) => {
                    if (patientId) setInviteFilterPatientId(patientId);
                    navigateToViewWithOrigin('invites');
                  }}
                  searchQuery={searchQuery}
                  patientsFilter={patientsFilter}
                  isInviteModalOpen={isGlobalInviteModalOpen}
                  setIsInviteModalOpen={setIsGlobalInviteModalOpen}
                  fiscalType={fiscalType}
                  originViewName={currentOriginViewName}
                  onReturnToOrigin={originViewStack.length > 0 ? handleReturnToOrigin : undefined}
                />
              )}

              {currentView === 'invites' && (
                <InvitesView
                  invites={invites}
                  patientProfiles={patientProfiles}
                  relationships={relationships}
                  onOpenInviteModal={(pId) => {
                    setGlobalInvitePatientId(pId);
                    setIsGlobalInviteModalOpen(true);
                  }}
                  onSimulateCompleteInvite={handleSimulateCompleteInvite}
                  onCancelInvite={handleCancelInvite}
                  onOpenPatientProfile={(target) => {
                    const targetStr = String(target);
                    const found = patientProfiles.find(
                      p => p.id.toString() === targetStr || 
                           p.patientName.toLowerCase().trim() === targetStr.toLowerCase().trim()
                    );
                    if (found) {
                      setActiveProfileModalName(found.patientName);
                    } else {
                      const partialMatch = patientProfiles.find(
                        p => p.patientName.toLowerCase().includes(targetStr.toLowerCase()) || 
                             targetStr.toLowerCase().includes(p.patientName.toLowerCase())
                      );
                      if (partialMatch) {
                        setActiveProfileModalName(partialMatch.patientName);
                      } else {
                        setActiveProfileModalName(targetStr);
                      }
                    }
                    navigateToViewWithOrigin('patients');
                  }}
                  filterPatientId={inviteFilterPatientId}
                  onClearPatientFilter={() => setInviteFilterPatientId(null)}
                  originViewName={currentOriginViewName}
                  onReturnToOrigin={originViewStack.length > 0 ? handleReturnToOrigin : undefined}
                />
              )}

              {currentView === 'menu' && (
                <MenuView 
                  setCurrentView={navigateToView} 
                  pendingCounts={{
                    atendimento: sessions.filter(s => {
                      if (!s.time) return false;
                      const [h, m] = s.time.split(':').map(Number);
                      if (isNaN(h)) return false;
                      const now = new Date();
                      return (h * 60 + (m || 0)) >= (now.getHours() * 60 + now.getMinutes()) && s.status !== 'desistencia';
                    }).length,
                    attendance: sessions.filter(s => s.status === 'aguardando').length,
                    calendar: sessions.filter(s => s.bookingStatus === 'PENDENTE_VALIDACAO').length,
                    receipts: receipts.filter(r => r.status === 'pendente').length,
                    docs: 0,
                    clinical: patientRecords.filter(p => !p.isValidated).length,
                    settings: 0,
                    invites: invites.filter(i => i.status === 'PENDENTE').length
                  }}
                />
              )}

              {currentView === 'clinical' && (
                <ClinicalView 
                  searchQuery={searchQuery}
                  isConfidentialModalOpen={isConfidentialModalOpen}
                  setIsConfidentialModalOpen={setIsConfidentialModalOpen}
                  isSupervisionModalOpen={isSupervisionModalOpen}
                  setIsSupervisionModalOpen={setIsSupervisionModalOpen}
                  selectedRecordIds={selectedClinicalRecordIds}
                  setSelectedRecordIds={setSelectedClinicalRecordIds}
                  patientRecords={patientRecords}
                  setPatientRecords={setPatientRecords}
                  patientProfiles={patientProfiles}
                  onSavePatientProfile={handleSavePatientProfile}
                />
              )}

              {currentView === 'docs' && (
                <DocsView 
                  onImportReceipts={handleImportReceipts} 
                  patientProfiles={patientProfiles}
                />
              )}

              {currentView === 'settings' && (
                <SettingsView 
                  fiscalType={fiscalType}
                  setFiscalType={setFiscalType}
                  isDesktopView={isDesktopView}
                  setIsDesktopView={setIsDesktopView}
                  onResetData={handleResetData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* MODAIS E BARRA NAVEGAÇÃO NATIVA */}
        {showCancelModal && (
          <CancelModal 
            selectedPatient={selectedPatient}
            onClose={() => setShowCancelModal(false)}
            onCharge={handleChargeMissedSession}
          />
        )}

        {showAddSessionModal && (
          <AddSessionModal 
            onClose={() => setShowAddSessionModal(false)}
            onAdd={handleAddSession}
            patientProfiles={patientProfiles}
            relationships={relationships}
            onOpenInviteModal={() => {
              setShowAddSessionModal(false);
              setGlobalInvitePatientId(undefined);
              setIsGlobalInviteModalOpen(true);
            }}
            onOpenProposalModal={(name, sessionType) => {
              const draftSession: Session = {
                id: Date.now(),
                patientName: (name || 'PACIENTE').toUpperCase(),
                time: '10:00',
                type: sessionType || 'presencial 🛋️',
                status: 'aguardando',
                bookingStatus: 'PENDENTE_VALIDACAO',
                googleBusyStatus: 'NOT_BUSY',
                patientChoiceStatus: 'aguardando_paciente',
                proposalOrigin: 'remarcacao_psicologo',
                proposedSlots: [
                  { id: '25/07/2026_10:00', date: '25/07/2026 (Sábado)', time: '10:00', endTime: '11:00', isLocked: false },
                  { id: '25/07/2026_15:00', date: '25/07/2026 (Sábado)', time: '15:00', endTime: '16:00', isLocked: false },
                  { id: '27/07/2026_11:00', date: '27/07/2026 (Segunda)', time: '11:00', endTime: '12:00', isLocked: false }
                ]
              };
              setRescheduleSession(draftSession);
              setRescheduleModalInitialMode('passo2_psicologo');
              setIsRescheduleModalOpen(true);
            }}
          />
        )}

        {showAddReceiptModal && (
          <AddReceiptModal 
            onClose={() => setShowAddReceiptModal(false)}
            onAdd={handleAddReceipt}
          />
        )}

        {activeProfileModalName && (
          <PatientFormModal
            isOpen={!!activeProfileModalName}
            onClose={() => setActiveProfileModalName(null)}
            patientName={activeProfileModalName}
            patientProfiles={patientProfiles}
            relationships={relationships}
            invites={invites}
            onSaveProfile={handleSavePatientProfile}
            onSaveRelationships={handleSaveRelationships}
            onSelectProfile={(targetNameOrId) => {
              setActiveProfileModalName(targetNameOrId.toString());
            }}
            onNavigateToInvites={(patientId) => {
              if (patientId) setInviteFilterPatientId(patientId);
              navigateToView('invites');
            }}
          />
        )}

        {isGlobalInviteModalOpen && (
          <InviteModal
            isOpen={isGlobalInviteModalOpen}
            onClose={() => setIsGlobalInviteModalOpen(false)}
            onOpenManualForm={() => {
              setIsGlobalInviteModalOpen(false);
              setActiveProfileModalName("Novo Paciente");
              navigateToView('patients');
            }}
            onSendInvite={(data) => {
              handleSendGlobalInvite(data);
              setIsGlobalInviteModalOpen(false);
            }}
            patientProfiles={patientProfiles}
            linkedPersonId={globalInvitePatientId}
          />
        )}

        <RescheduleProposalModal
          isOpen={isRescheduleModalOpen}
          onClose={() => setIsRescheduleModalOpen(false)}
          session={rescheduleSession}
          initialMode={rescheduleModalInitialMode}
          onSendProposals={handleSendProposals}
          onSimulatePatientChoice={handleSimulatePatientChoice}
          onPatientRefuse={handlePatientRefuse}
          onSimulateGoogleConflict={handleSimulateGoogleConflict}
          onAdvanceShift={handleAdvanceShift}
          onResendProposalToPatient={handleResendProposal}
        />

        {/* NAVBAR FIXA (EXCETO NO ONBOARDING) COM BOTÕES DE AÇÃO ADAPTÁVEIS */}
        {currentView !== 'onboarding' && (
          <Navbar 
            currentView={currentView}
            setCurrentView={navigateToView}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onVoiceClick={handleVoiceCommand}
            onOpenAddSession={() => setShowAddSessionModal(true)}
            onOpenAddReceipt={() => setShowAddReceiptModal(true)}
            onOpenReceiptFilters={() => setIsReceiptFilterModalOpen(true)}
            onOpenConfidentialImport={() => setIsConfidentialModalOpen(true)}
            onSendSupervision={handleSendSupervision}
            onToggleValidateRecord={handleToggleValidateRecord}
            calendarTab={calendarTab}
            setCalendarTab={setCalendarTab}
            selectedPatientName={selectedPatientRecordName}
            onCycleReceiptStatus={handleCycleReceiptStatus}
            onCycleReceiptType={handleCycleReceiptType}
            receiptFilterType={receiptFilterType}
            receiptFilterStatus={receiptFilterStatus}
            selectedClinicalCount={selectedClinicalRecordIds.length}
            patientsFilter={patientsFilter}
            setPatientsFilter={setPatientsFilter}
            onOpenInviteModal={() => {
              setGlobalInvitePatientId(undefined);
              setIsGlobalInviteModalOpen(true);
            }}
            onOpenRescheduleProposalMode={handleOpenRescheduleProposalModeFromSettings}
            pendingCounts={{
              consultas: sessions.filter(s => s.status === 'aguardando').length,
              receipts: receipts.filter(r => r.status === 'pendente').length,
              prontuarios: patientRecords.filter(p => !p.isValidated).length,
              agendamentos: sessions.filter(s => s.status === 'aguardando').length,
            }}
          />
        )}
      </div>

      <footer className="mt-4 text-center text-xs text-purple-300/80 font-medium flex flex-col gap-1 items-center">
        <span>Protótipo Consultório Smart • Medplum FHIR & IAra Intelligence</span>
        <span className="text-[10px] text-purple-400/60 bg-white/5 px-3 py-1 rounded-full">
          💡 Dica: Arraste o dedo (swipe) para a esquerda ou direita na tela para alternar entre as funções!
        </span>
      </footer>
    </div>
  );
}
