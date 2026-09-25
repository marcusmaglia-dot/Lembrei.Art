export type ViewMode = 'onboarding' | 'pending' | 'attendance' | 'calendar' | 'receipts' | 'clinical' | 'docs' | 'menu' | 'settings' | 'patients' | 'invites';

export type FiscalType = 'cnpj' | 'carne' | 'recibo' | null;

export type SessionStatus = 'aguardando' | 'compareceu' | 'faltou';

export type ReceiptStatus = 'pendente' | 'validado' | 'rejeitado';
export type ReceiptTipo = 'credito' | 'debito';

export type RelationshipStatus = 'ATIVO' | 'INATIVO';

export type InviteStatus = 'PENDENTE' | 'CONCLUIDO' | 'CANCELADO' | 'EXPIRADO';

export interface InviteLink {
  id: string;
  code: string;
  patientId?: number;
  patientName?: string;
  recipientName?: string;
  contactPhone?: string;
  contactEmail?: string;
  role: string; // Ex: 'PACIENTE', 'PAI', 'MÃE', 'AVÓS', 'RESPONSÁVEL FINANCEIRO', 'SUPERVISOR'
  createdAt: string; // Ex: '24/07/2026 10:15'
  status: InviteStatus;
  parentInviteId?: string; // ID do convite pai (se derivado de outro cadastro)
  childInviteIds?: string[]; // IDs dos convites derivados/gerados a partir deste
  referral?: string;
  proposedDate?: string;
  completedAt?: string;
  completedByPersonName?: string;
  completedByPersonId?: number;
  url: string;
}

export interface PersonRelationship {
  id: string | number;
  personId1: number; // ID da pessoa 1 (ex: Paciente / Filho)
  relation1: string; // Ex: 'PACIENTE', 'FILHO', 'CLIENTE'
  personId2: number; // ID da pessoa 2 (ex: Psicólogo, Pai, Mãe, Supervisor)
  relation2: string; // Ex: 'PSICÓLOGO', 'PAI', 'MÃE', 'SUPERVISOR', 'AVÓS', 'RESPONSÁVEL LEGAL'
  status: RelationshipStatus; // 'ATIVO' | 'INATIVO'
  date: string; // Data da vinculação (ex: '13/06/2021' ou '2026-07-24')
  financRespons: boolean; // Se esta pessoa é responsável financeira
  kinshipLabel?: string; // Rótulo descritivo do grau
}

export interface PatientProfile {
  id: number;
  patientName: string;
  psychologistName?: string;
  cpf: string;
  rg?: string;
  birthDate?: string;
  phone: string;
  email: string;
  address?: string;
  occupation?: string;
  emergencyContact?: string;
  // Responsável Financeiro (Relacionamento por Chave Estrangeira / FK)
  financialRespType: 'proprio' | 'pai_mae' | 'conjuge' | 'outro';
  financialRespPersonId?: number; // FK para PatientProfile.id do responsável no mesmo cadastro
  kinshipDegree?: string; // Grau de Parentesco (ex: "Pai", "Mãe", "Cônjuge", "Responsável Legal", "Tutor/Curador", "Empresa/Outro", "Próprio")
  financialRespName?: string;
  financialRespCpf?: string;
  financialRespPhone?: string;
  // Dados Financeiros e de Sessões
  sessionFee: number; // Valor da sessão em R$
  debtSessionsCount: number; // Quantas sessões tem em débito
  creditSessionsCount: number; // Quantas sessões tem em crédito
  totalSessionsCount?: number; // Contagem total de sessões realizadas na vida pelo paciente
  requiresMonthlyReceipts: boolean; // Se requer Recibos mensais
  fiscalDocumentType?: 'Recibo' | 'Nota Fiscal' | 'Carnê Leão'; // Tipo de documento fiscal preferido
  notes?: string;
}

export interface Receipt {
  id: number;
  memo: string;
  cleanName: string;
  valor: number;
  tipo: ReceiptTipo;
  status: ReceiptStatus;
  metodo: 'PIX' | 'TRANSFERÊNCIA' | 'BOLETO' | 'CARTÃO' | 'DINHEIRO';
  match: boolean;
  date?: string;
  dispensadoDocFiscal?: boolean;
  docVinculado?: boolean;
}

export interface ProposedSlot {
  id: string;
  date: string;
  time: string;
  endTime?: string;
  isLocked?: boolean;
  lockedByPatientName?: string;
}

export interface Session {
  id: number;
  patientName: string;
  time: string;
  endTime?: string;
  type: string;
  status: SessionStatus;
  charged?: boolean;
  notes?: string;
  date?: string;
  calendarCategory?: 'PESSOAL' | 'PACIENTES' | 'FINANCEIRO';
  patientRecordId?: number;
  receiptId?: number;
  location?: string;
  description?: string;
  guests?: string;
  googleSynced?: boolean;
  bookingStatus?: 'PENDENTE_VALIDACAO' | 'VALIDADO' | 'INVALIDADO';
  googleBusyStatus?: 'BUSY' | 'NOT_BUSY';
  proposalOrigin?: 'novo_paciente_convite' | 'remarcacao_cliente' | 'consulta_extra' | 'choque_agenda_google' | 'remarcacao_psicologo' | 'atraso_resposta_paciente';
  proposedSlotsCount?: number;
  shiftsElapsed?: number; // 0 = Azul Claro, 1 = Roseado, 2 = Amarelado, 3 = Alaranjado, 4 = Avermelhado, 5 = Vermelho Sangue
  conflictReason?: string;
  proposedSlots?: ProposedSlot[];
  proposedSlotsHistory?: ProposedSlot[];
  patientChoiceStatus?: 'aguardando_paciente' | 'paciente_escolheu' | 'paciente_recusou' | 'validado_psicologo' | 'atrasado';
}

export interface ClinicalNote {
  id: number;
  patientName: string;
  date: string;
  summary: string[];
  status: 'rascunho' | 'validado';
}

export interface PatientRecord {
  id: number;
  patientName: string;
  sessionDate: string;
  notes: string[];
  isValidated: boolean;
  confidentialFilesCount?: number;
  sentToSupervision?: boolean;
  supervisorName?: string;
}

