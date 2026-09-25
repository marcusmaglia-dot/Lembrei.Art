import React, { useState } from 'react';
import { User, DollarSign, Plus, FileText, CheckCircle2, AlertCircle, CreditCard, ShieldCheck, Phone, Mail, Users, ExternalLink, Send, Clock, GitBranch, Pencil, Copy, Check } from 'lucide-react';
import { PatientProfile, PersonRelationship, InviteLink, FiscalType, PatientRecord } from '../types';
import { PatientFormModal } from './PatientFormModal';
import { InviteModal } from './InviteModal';

interface PatientsViewProps {
  patientProfiles: PatientProfile[];
  relationships?: PersonRelationship[];
  invites?: InviteLink[];
  patientRecords?: PatientRecord[];
  setPatientRecords?: React.Dispatch<React.SetStateAction<PatientRecord[]>>;
  onSaveProfile: (profile: PatientProfile) => void;
  onSaveRelationships?: (relationships: PersonRelationship[]) => void;
  onOpenClinicalRecords?: (patientName: string) => void;
  onNavigateToInvites?: (patientId?: number) => void;
  searchQuery?: string;
  patientsFilter?: 'PACIENTES' | 'PESSOAS' | 'EMPRESAS' | 'TODOS';
  isInviteModalOpen?: boolean;
  setIsInviteModalOpen?: (open: boolean) => void;
  fiscalType?: FiscalType;
  originViewName?: string;
  onReturnToOrigin?: () => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  patientProfiles,
  relationships = [],
  invites = [],
  patientRecords = [],
  setPatientRecords,
  onSaveProfile,
  onSaveRelationships,
  onOpenClinicalRecords,
  onNavigateToInvites,
  searchQuery = '',
  patientsFilter = 'TODOS',
  isInviteModalOpen: externalInviteModalOpen,
  setIsInviteModalOpen: setExternalInviteModalOpen,
  fiscalType = null,
  originViewName,
  onReturnToOrigin
}) => {
  const [internalInviteModalOpen, setInternalInviteModalOpen] = useState(false);
  const [selectedPatientForForm, setSelectedPatientForForm] = useState<string | null>(null);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleCopyAndResendInvite = (invite: InviteLink, patient: PatientProfile) => {
    const link = invite.url || `https://limitescomafeto.com.br/cadastro/lgpd?invite=${invite.code || invite.id}`;
    
    // Copiar para a área de transferência do dispositivo
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link).catch(() => {});
    }

    setCopiedInviteId(invite.id);
    setToastMessage(`Link do convite de ${patient.patientName} copiado para a área de transferência!`);

    // Disparar reenvio via WhatsApp caso exista telefone válido
    if (patient.phone) {
      const cleanPhone = patient.phone.replace(/\D/g, '');
      if (cleanPhone.length >= 10) {
        const msg = encodeURIComponent(`Olá, ${patient.patientName}! Reenviando o seu link de cadastro seguro (LGPD): ${link}`);
        window.open(`https://wa.me/55${cleanPhone}?text=${msg}`, '_blank');
      }
    }

    setTimeout(() => {
      setCopiedInviteId(null);
    }, 2500);

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const isInviteOpen = externalInviteModalOpen !== undefined ? externalInviteModalOpen : internalInviteModalOpen;
  const setInviteOpen = (open: boolean) => {
    if (setExternalInviteModalOpen) {
      setExternalInviteModalOpen(open);
    } else {
      setInternalInviteModalOpen(open);
    }
  };

  const filteredProfiles = patientProfiles.filter(p => {
    // Busca opcional por termo global
    const matchesSearch = !searchQuery || (
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.cpf.includes(searchQuery) ||
      p.phone.includes(searchQuery)
    );
    if (!matchesSearch) return false;

    // Filtros de Atalho: PACIENTES | PESSOAS | EMPRESAS | TODOS
    if (patientsFilter === 'PACIENTES') {
      return p.sessionFee > 0 || p.financialRespType === 'proprio' || !p.occupation?.toLowerCase().includes('empresa');
    }
    if (patientsFilter === 'PESSOAS') {
      return !p.occupation?.toLowerCase().includes('empresa') && !p.notes?.toLowerCase().includes('empresa');
    }
    if (patientsFilter === 'EMPRESAS') {
      const isEmpresa = p.occupation?.toLowerCase().includes('empresa') ||
        p.notes?.toLowerCase().includes('empresa') ||
        p.patientName.toLowerCase().includes('ltda') ||
        p.patientName.toLowerCase().includes('s/a') ||
        p.patientName.toLowerCase().includes('empresa') ||
        p.financialRespType === 'outro';
      return isEmpresa;
    }
    return true; // TODOS
  });

  const handleSendInvite = (inviteData: {
    name?: string;
    phone?: string;
    email?: string;
    referral?: string;
    proposedDate?: string;
    linkedPersonId?: number;
  }) => {
    // Cria novo perfil para a pessoa convidada
    const newPersonId = Date.now();
    const contactDisplay = inviteData.phone || inviteData.email || 'LGPD';
    const personName = inviteData.name ? inviteData.name.toUpperCase() : `CONVIDADO (${contactDisplay})`;

    const newProfile: PatientProfile = {
      id: newPersonId,
      patientName: personName,
      psychologistName: "Dr. Felipe Alcantara",
      cpf: "",
      phone: inviteData.phone || "",
      email: inviteData.email || "",
      financialRespType: 'proprio',
      sessionFee: 250,
      debtSessionsCount: 0,
      creditSessionsCount: 0,
      requiresMonthlyReceipts: true,
      fiscalDocumentType: 'Recibo',
      notes: `Convidado via link LGPD. Encaminhamento: ${inviteData.referral || 'N/A'}. Proposta: ${inviteData.proposedDate || 'N/A'}`
    };

    onSaveProfile(newProfile);

    // Se houve vinculo com outra pessoa
    if (inviteData.linkedPersonId) {
      const nowTimestamp = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const newRel: PersonRelationship = {
        id: `rel-${Date.now()}`,
        personId1: inviteData.linkedPersonId,
        relation1: 'PACIENTE',
        personId2: newPersonId,
        relation2: 'PENDENTE_AUTO_CADASTRO',
        status: 'ATIVO',
        date: nowTimestamp,
        financRespons: false,
        kinshipLabel: 'Pendente'
      };

      if (onSaveRelationships) {
        onSaveRelationships([...relationships, newRel]);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 text-slate-800 p-4 overflow-y-auto pb-28 relative">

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

      {/* NOTIFICAÇÃO TOAST AO COPIAR O LINK */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-xl border border-emerald-400 flex items-center gap-2 animate-bounce">
          <Check size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* LISTA DE PACIENTES / PESSOAS */}
      {filteredProfiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl border border-slate-200 text-center my-auto shadow-xs">
          <User size={40} className="text-purple-400 mb-2 opacity-50" />
          <p className="text-sm font-bold text-slate-700">Nenhum cadastro encontrado</p>
          <p className="text-xs text-slate-500 mt-1">
            Utilize o botão "+" na barra inferior para adicionar a ficha pessoal de uma nova pessoa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 -mx-4 sm:mx-0">
          {filteredProfiles.map((patient) => {
            // Busca os relacionamentos associados a este paciente
            const patientRelList = relationships.filter(
              r => r.personId1 === patient.id || r.personId2 === patient.id
            );

            // Convites pendentes associados a este paciente
            const patientPendingInvites = invites.filter(
              i => (i.patientId === patient.id || (i.patientName && i.patientName.toLowerCase() === patient.patientName.toLowerCase())) && i.status === 'PENDENTE'
            );

            return (
              <div 
                key={patient.id}
                className="bg-white border-y sm:border border-sky-200 sm:rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-sky-400 transition shadow-xs w-full text-slate-800"
              >
                {/* CABEÇALHO DO CARD */}
                <div className="flex items-start justify-between gap-2 border-b border-sky-100 pb-3">
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => setSelectedPatientForForm(patient.patientName)}
                      className="font-black text-sm uppercase text-black hover:text-[#00BFFF] tracking-wide transition text-left cursor-pointer flex items-center gap-1.5"
                    >
                      <Pencil size={13} className="text-black shrink-0" />
                      <span>{patient.patientName}</span>
                    </button>
                    <span className="text-[11px] block">
                      <span className="text-slate-400 font-normal">Psicólogo: </span>
                      <span className="text-slate-800 font-normal">{patient.psychologistName || 'Dr. Felipe Alcantara'}</span>
                    </span>
                    <span className="text-[11px] block font-mono">
                      <span className="text-slate-400 font-normal">CPF: </span>
                      <span className="text-slate-800 font-normal">{patient.cpf || 'Não informado'}</span>
                    </span>
                  </div>
                </div>

                {/* CONVITE PENDENTE - BOTÃO INTERATIVO SEM MOLDURA */}
                {patientPendingInvites.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCopyAndResendInvite(patientPendingInvites[0], patient)}
                    className={`flex items-center gap-1.5 text-xs font-black uppercase tracking-wider transition active:scale-95 cursor-pointer text-left ${
                      copiedInviteId === patientPendingInvites[0].id
                        ? 'text-emerald-600 hover:text-emerald-700'
                        : 'text-amber-600 hover:text-amber-700'
                    }`}
                    title="Clique para reenviar e copiar o link do convite para a área de transferência"
                  >
                    <Send size={13} className="shrink-0" />
                    <span>
                      {copiedInviteId === patientPendingInvites[0].id
                        ? 'LINK COPIADO!'
                        : 'CONVITE PENDENTE'}
                    </span>
                    {copiedInviteId === patientPendingInvites[0].id ? (
                      <Check size={13} className="shrink-0" />
                    ) : (
                      <Copy size={13} className="shrink-0" />
                    )}
                  </button>
                )}

                {/* DETALHES DE CONTATO - EMAIL LOGO ABAIXO DO TELEFONE */}
                <div className="flex flex-col gap-1 text-xs text-slate-800 font-normal">
                  <div className="flex items-center gap-1.5 select-all">
                    <Phone size={13} className="text-sky-500 shrink-0" />
                    <span className="select-all text-slate-800 font-normal">{patient.phone || 'Sem telefone'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 select-all">
                    <Mail size={13} className="text-sky-500 shrink-0" />
                    <span className="select-all break-all text-slate-800 font-normal">{patient.email || 'Sem e-mail'}</span>
                  </div>
                </div>

                {/* VÍNCULOS / RELACIONAMENTOS (APENAS TEXTO, CONCATENADO COM IF FINANCIERO) */}
                {patientRelList.length > 0 && (
                  <div className="space-y-0.5 text-xs text-slate-800 font-normal">
                    {patientRelList.map((rel) => {
                      const targetId = rel.personId1 === patient.id ? rel.personId2 : rel.personId1;
                      const targetPerson = patientProfiles.find(p => p.id === targetId);
                      const targetName = targetPerson ? targetPerson.patientName : `Pessoa #${targetId}`;
                      const relLabel = rel.kinshipLabel || rel.relation2 || 'Vínculo';
                      const isFin = rel.financRespons;

                      return (
                        <div key={rel.id} className="select-all text-slate-800 font-normal">
                          {isFin ? '$ ' : ''}{relLabel.toUpperCase()}: {targetName}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* PAINEL FINANCEIRO DA SESSÃO (SESSÃO / TICKET / CRÉDITO R$) */}
                {(() => {
                  const ticketCount = (patient.creditSessionsCount || 0) - (patient.debtSessionsCount || 0);
                  const creditValue = (patient.sessionFee || 0) * ticketCount;
                  return (
                    <div className="grid grid-cols-3 gap-2 text-center text-xs py-1 border-t border-b border-sky-100 my-1">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">SESSÃO</span>
                        <span className="font-mono font-bold text-slate-900">R$ {patient.sessionFee}</span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">TICKET</span>
                        <span className={`font-mono font-bold ${ticketCount < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                          {ticketCount < 0 ? `-${Math.abs(ticketCount)}` : ticketCount}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">CRÉDITO</span>
                        <span className={`font-mono font-bold ${creditValue < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                          R$ {creditValue < 0 ? `-${Math.abs(creditValue).toLocaleString('pt-BR')}` : creditValue.toLocaleString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* STATUS DE RECIBOS MENSAIS E PRONTUÁRIOS */}
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <div>
                    {(() => {
                      const defaultType = fiscalType === 'cnpj' ? 'Nota Fiscal' : fiscalType === 'carne' ? 'Carnê Leão' : 'Recibo';
                      const docLabel = patient.fiscalDocumentType || defaultType;
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            onSaveProfile({
                              ...patient,
                              requiresMonthlyReceipts: !patient.requiresMonthlyReceipts
                            });
                          }}
                          className="cursor-pointer transition active:scale-95"
                          title={patient.requiresMonthlyReceipts ? "Clique para desativar a exigência de comprovante/recibo" : "Clique para ativar a exigência de comprovante/recibo"}
                        >
                          {patient.requiresMonthlyReceipts ? (
                            <span className="bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-md font-bold uppercase text-[10px]">
                              {docLabel.toUpperCase()}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal text-[10px] px-2 py-0.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 rounded-md">
                              {docLabel.toLowerCase()}
                            </span>
                          )}
                        </button>
                      );
                    })()}
                  </div>

                  {onOpenClinicalRecords && (
                    <button
                      type="button"
                      onClick={() => onOpenClinicalRecords(patient.patientName)}
                      className="text-sky-600 hover:text-sky-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <FileText size={14} />
                      <span>Prontuários</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* MODAL DE EDICÃO / FORMULÁRIO DO PACIENTE */}
      {selectedPatientForForm && (
        <PatientFormModal
          isOpen={!!selectedPatientForForm}
          onClose={() => setSelectedPatientForForm(null)}
          patientName={selectedPatientForForm}
          patientProfiles={patientProfiles}
          relationships={relationships}
          onSaveProfile={onSaveProfile}
          onSaveRelationships={onSaveRelationships}
          onSelectProfile={(target) => {
            const found = patientProfiles.find(p => p.id === target || p.patientName === target);
            if (found) {
              setSelectedPatientForForm(found.patientName);
            }
          }}
        />
      )}

      {/* MODAL DE CONVITE LGPD / NOVO CADASTRO */}
      <InviteModal
        isOpen={isInviteOpen}
        onClose={() => setInviteOpen(false)}
        onOpenManualForm={() => {
          setInviteOpen(false);
          setSelectedPatientForForm('NOVO PACIENTE');
        }}
        onSendInvite={handleSendInvite}
        patientProfiles={patientProfiles}
      />

    </div>
  );
};
