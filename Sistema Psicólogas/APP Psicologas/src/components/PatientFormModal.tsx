import React, { useState, useEffect } from 'react';
import { X, User, DollarSign, FileText, Check, Phone, Mail, MapPin, AlertCircle, Plus, Minus, CreditCard, ShieldCheck, Link2, ExternalLink, UserCheck, Users, Trash2, Calendar, Clock, Send, GitBranch } from 'lucide-react';
import { PatientProfile, PersonRelationship, RelationshipStatus, InviteLink } from '../types';

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  patientProfiles: PatientProfile[];
  relationships?: PersonRelationship[];
  invites?: InviteLink[];
  onSaveProfile: (updatedProfile: PatientProfile) => void;
  onSaveRelationships?: (allRelationships: PersonRelationship[]) => void;
  onSelectProfile?: (profileNameOrId: string | number) => void;
  onNavigateToInvites?: (patientId?: number) => void;
}

export const PatientFormModal: React.FC<PatientFormModalProps> = ({
  isOpen,
  onClose,
  patientName,
  patientProfiles,
  relationships = [],
  invites = [],
  onSaveProfile,
  onSaveRelationships,
  onSelectProfile,
  onNavigateToInvites
}) => {
  if (!isOpen) return null;

  // Encontra perfil existente pelo nome ou cria rascunho inicial
  const existingProfile = patientProfiles.find(
    p => p.patientName.toLowerCase().trim() === patientName.toLowerCase().trim() || p.id.toString() === patientName
  );

  // Convites pendentes para esta pessoa
  const patientPendingInvites = invites.filter(
    i => (i.patientId === existingProfile?.id || (i.patientName && i.patientName.toLowerCase() === patientName.toLowerCase())) && i.status === 'PENDENTE'
  );

  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isEditingFee, setIsEditingFee] = useState<boolean>(false);
  const [personSearchText, setPersonSearchText] = useState<string>('');

  const [formData, setFormData] = useState<PatientProfile>(() => {
    if (existingProfile) {
      return { 
        ...existingProfile, 
        psychologistName: existingProfile.psychologistName || "EMILY SILVA",
        totalSessionsCount: existingProfile.totalSessionsCount ?? 24 
      };
    }
    return {
      id: Date.now(),
      patientName: patientName || "NOVO PACIENTE",
      psychologistName: "EMILY SILVA",
      cpf: "123.456.789-00",
      rg: "12.345.678-9",
      birthDate: "1990-01-01",
      phone: "(11) 98888-7777",
      email: `${patientName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'paciente'}@exemplo.com`,
      address: "Av. Paulista, 1000 - São Paulo, SP",
      occupation: "Profissional Liberal",
      emergencyContact: "(11) 99999-0000 (Contato Família)",
      financialRespType: 'proprio',
      kinshipDegree: 'Próprio',
      financialRespName: '',
      financialRespCpf: '',
      financialRespPhone: '',
      sessionFee: 250,
      debtSessionsCount: 0,
      creditSessionsCount: 0,
      totalSessionsCount: 24,
      requiresMonthlyReceipts: true,
      notes: ''
    };
  });

  const [localRelationships, setLocalRelationships] = useState<PersonRelationship[]>(relationships);

  useEffect(() => {
    if (existingProfile) {
      setFormData({ 
        ...existingProfile, 
        psychologistName: existingProfile.psychologistName || "EMILY SILVA",
        totalSessionsCount: existingProfile.totalSessionsCount ?? 24 
      });
    } else {
      setFormData({
        id: Date.now(),
        patientName: patientName || "NOVO PACIENTE",
        psychologistName: "EMILY SILVA",
        cpf: "123.456.789-00",
        rg: "12.345.678-9",
        birthDate: "1990-01-01",
        phone: "(11) 98888-7777",
        email: `${patientName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'paciente'}@exemplo.com`,
        address: "Av. Paulista, 1000 - São Paulo, SP",
        occupation: "Profissional Liberal",
        emergencyContact: "(11) 99999-0000 (Contato Família)",
        financialRespType: 'proprio',
        kinshipDegree: 'Próprio',
        financialRespName: '',
        financialRespCpf: '',
        financialRespPhone: '',
        sessionFee: 250,
        debtSessionsCount: 0,
        creditSessionsCount: 0,
        totalSessionsCount: 24,
        requiresMonthlyReceipts: true,
        notes: ''
      });
    }
  }, [patientName, existingProfile]);

  useEffect(() => {
    setLocalRelationships(relationships);
  }, [relationships]);

  // Lista de outras pessoas cadastradas no mesmo banco (exceto o próprio paciente)
  const otherProfilesInDb = patientProfiles.filter(
    p => p.id !== formData.id && p.patientName.toLowerCase().trim() !== formData.patientName.toLowerCase().trim()
  );

  // Relacionamentos associados a esta pessoa
  const currentPersonRelationships = localRelationships.filter(
    r => r.personId1 === formData.id || r.personId2 === formData.id
  );

  // Estados para formulário de adicionar novo relacionamento
  const [newSelectedPersonId, setNewSelectedPersonId] = useState<string>('');
  const [newKinshipDegree, setNewKinshipDegree] = useState<string>('Pai / Mãe e Responsável Financeiro');
  const [newFinancRespons, setNewFinancRespons] = useState<boolean>(true);

  // Mini formulário para cadastrar uma nova pessoa no banco e já vincular
  const [newPersonName, setNewPersonName] = useState<string>('');
  const [newPersonCpf, setNewPersonCpf] = useState<string>('');
  const [newPersonPhone, setNewPersonPhone] = useState<string>('');
  const [newPersonEmail, setNewPersonEmail] = useState<string>('');

  const updateRelationshipsState = (updatedList: PersonRelationship[]) => {
    setLocalRelationships(updatedList);
    if (onSaveRelationships) {
      onSaveRelationships(updatedList);
    }
  };

  const handleToggleStatus = (relId: string | number) => {
    const updated = localRelationships.map(r => {
      if (r.id === relId) {
        return {
          ...r,
          status: (r.status === 'ATIVO' ? 'INATIVO' : 'ATIVO') as RelationshipStatus
        };
      }
      return r;
    });
    updateRelationshipsState(updated);
  };

  const handleToggleFinancRespons = (relId: string | number) => {
    const updated = localRelationships.map(r => {
      if (r.id === relId) {
        return {
          ...r,
          financRespons: !r.financRespons
        };
      }
      return r;
    });
    updateRelationshipsState(updated);
  };

  const handleDeleteRelationship = (relId: string | number) => {
    const updated = localRelationships.filter(r => r.id !== relId);
    updateRelationshipsState(updated);
  };

  const handleAddExistingRelationship = () => {
    if (!newSelectedPersonId || newSelectedPersonId === 'novo') return;
    const targetPerson = patientProfiles.find(p => p.id.toString() === newSelectedPersonId);
    if (!targetPerson) return;

    const nowTimestamp = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const newRel: PersonRelationship = {
      id: `rel-${Date.now()}`,
      personId1: formData.id,
      relation1: 'PACIENTE',
      personId2: targetPerson.id,
      relation2: newKinshipDegree || 'RESPONSÁVEL',
      status: 'ATIVO',
      date: nowTimestamp,
      financRespons: newFinancRespons,
      kinshipLabel: newKinshipDegree
    };

    const updated = [...localRelationships, newRel];
    updateRelationshipsState(updated);

    // Reset form
    setNewSelectedPersonId('');
    setNewKinshipDegree('Pai / Mãe e Responsável Financeiro');
    setNewFinancRespons(true);
  };

  const handleCreatePersonAndLink = () => {
    if (!newPersonName || newPersonName.trim() === '') return;

    const newProfile: PatientProfile = {
      id: Date.now(),
      patientName: newPersonName.toUpperCase(),
      psychologistName: formData.psychologistName || "Dr. Felipe Alcantara",
      cpf: newPersonCpf || "000.000.000-00",
      phone: newPersonPhone || "(11) 90000-0000",
      email: newPersonEmail || `${newPersonName.toLowerCase().replace(/[^a-z0-9]/g, '')}@exemplo.com`,
      financialRespType: 'proprio',
      kinshipDegree: 'Próprio',
      sessionFee: 0,
      debtSessionsCount: 0,
      creditSessionsCount: 0,
      requiresMonthlyReceipts: true,
      notes: `Cadastrado via formulário de vínculo de ${formData.patientName}`
    };

    onSaveProfile(newProfile);

    const nowTimestamp = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const newRel: PersonRelationship = {
      id: `rel-${Date.now()}`,
      personId1: formData.id,
      relation1: 'PACIENTE',
      personId2: newProfile.id,
      relation2: newKinshipDegree || 'RESPONSÁVEL',
      status: 'ATIVO',
      date: nowTimestamp,
      financRespons: newFinancRespons,
      kinshipLabel: newKinshipDegree
    };

    const updated = [...localRelationships, newRel];
    updateRelationshipsState(updated);

    // Reset mini form
    setNewPersonName('');
    setNewPersonCpf('');
    setNewPersonPhone('');
    setNewPersonEmail('');
    setNewSelectedPersonId('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(formData);
    if (onSaveRelationships) {
      onSaveRelationships(localRelationships);
    }
    onClose();
  };

  const handleScroll = (e: React.UIEvent<HTMLFormElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 25);
  };

  const ticket = (formData.creditSessionsCount || 0) - (formData.debtSessionsCount || 0);
  const totalSessions = formData.totalSessionsCount ?? 24;
  const docTypeName = (formData.fiscalDocumentType || 'Recibo').toUpperCase();

  // Perfis filtrados por busca
  const filteredProfiles = otherProfilesInDb.filter(
    p => p.patientName.toLowerCase().includes(personSearchText.toLowerCase()) || (p.cpf && p.cpf.includes(personSearchText))
  );

  return (
    <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-3 sm:p-4 animate-fade-in backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-50 border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-xl text-slate-800 my-auto overflow-hidden relative">
        
        {/* ALERTA DE CONVITE LGPD PENDENTE NESTE CADASTRO */}
        {patientPendingInvites.length > 0 && (
          <div className="mx-5 mt-4 p-3 bg-amber-50 border border-amber-300 rounded-2xl flex items-center justify-between gap-3 text-amber-900 animate-fade-in">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-amber-600 shrink-0 animate-pulse" />
              <div>
                <span className="text-xs font-black uppercase text-amber-800 block">
                  Pendência LGPD: Convite Enviado Aguardando Resposta
                </span>
                <span className="text-[11px] text-amber-700">
                  {patientPendingInvites.length} link(s) de auto-cadastro pendente(s) para este paciente/família.
                </span>
              </div>
            </div>

            {onNavigateToInvites && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToInvites(formData.id);
                }}
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-black uppercase rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1 shadow-xs"
              >
                <GitBranch size={14} />
                <span>Histórico de Convites</span>
              </button>
            )}
          </div>
        )}

        {/* CORPO FORMULÁRIO COM SCROLL */}
        <form onSubmit={handleSubmit} onScroll={handleScroll} className="p-5 overflow-y-auto space-y-5 text-xs flex-1 relative bg-slate-50">
          
          {/* TÍTULO INICIAL OU BARRINHA CINZA FLUTUANTE CENTRALIZADA AO ROLAR */}
          {isScrolled ? (
            <div className="sticky top-0 z-30 -mt-5 -mx-5 px-5 pt-2 pb-2 flex justify-center transition-all bg-slate-50/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
              <div className="px-3.5 py-1 bg-slate-700 border border-slate-600 shadow-xs rounded-xl inline-flex items-center justify-center text-center w-fit">
                <span className="text-white text-[11px] font-black uppercase tracking-wider">
                  {formData.patientName}
                </span>
              </div>
            </div>
          ) : (
            <div className="pt-1 pb-2 border-b border-slate-200">
              <h2 className="font-black text-base sm:text-lg uppercase tracking-wider text-slate-900">
                {formData.patientName}
              </h2>
            </div>
          )}

          {/* SEÇÃO 1: CADASTRO */}
          <div className="bg-white p-4 rounded-2xl border-2 border-[#00BFFF] shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-[#00BFFF] font-black uppercase text-[11px] tracking-wider">
              <User size={16} className="text-[#00BFFF]" />
              <span>CADASTRO</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={formData.patientName}
                  onChange={e => setFormData({ ...formData, patientName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Psicólogo Responsável</label>
                <input
                  type="text"
                  readOnly
                  value={formData.psychologistName || "EMILY SILVA"}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-600 font-bold cursor-not-allowed select-none"
                  title="Campo não editável no módulo individual"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">CPF / CNPJ</label>
                <input
                  type="text"
                  value={formData.cpf}
                  onChange={e => setFormData({ ...formData, cpf: e.target.value })}
                  placeholder="000.000.000-00"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">RG</label>
                <input
                  type="text"
                  value={formData.rg || ''}
                  onChange={e => setFormData({ ...formData, rg: e.target.value })}
                  placeholder="00.000.000-0"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">Data de Nascimento</label>
                <input
                  type="date"
                  value={formData.birthDate || ''}
                  onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">Telefone / WhatsApp</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(00) 00000-0000"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">E-mail</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">Endereço Residencial / Comercial</label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Rua, número, bairro, cidade - UF"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">Profissão / Ocupação</label>
                <input
                  type="text"
                  value={formData.occupation || ''}
                  onChange={e => setFormData({ ...formData, occupation: e.target.value })}
                  placeholder="Ocupação / Cargo"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">Contato de Emergência</label>
                <input
                  type="text"
                  value={formData.emergencyContact || ''}
                  onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
                  placeholder="Nome e Telefone de emergência"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#00BFFF] focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* RELATÓRIO DE SESSÕES E DADOS FINANCEIROS (SOMENTE TEXTO CLEAN, LOGO ABAIXO DOS DADOS PESSOAIS) */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 text-xs shadow-2xs">
            {/* SESSÃO R$ XXX (CLICÁVEL PARA EDITAR VALOR DA SESSÃO) */}
            {isEditingFee ? (
              <div className="flex items-center gap-1.5 font-bold text-slate-800 tracking-wide uppercase">
                <span>SESSÃO R$</span>
                <input
                  type="number"
                  min="0"
                  step="10"
                  autoFocus
                  value={formData.sessionFee}
                  onChange={e => setFormData({ ...formData, sessionFee: Number(e.target.value) })}
                  onBlur={() => setIsEditingFee(false)}
                  onKeyDown={e => { if (e.key === 'Enter') setIsEditingFee(false); }}
                  className="w-24 bg-white border border-[#00BFFF] rounded-lg px-2 py-0.5 text-slate-900 font-mono font-bold focus:outline-none text-xs"
                />
                <button
                  type="button"
                  onClick={() => setIsEditingFee(false)}
                  className="px-2.5 py-0.5 bg-[#00BFFF] text-white rounded-lg text-[10px] font-bold uppercase cursor-pointer"
                >
                  OK
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingFee(true)}
                className="font-bold text-slate-800 tracking-wide uppercase hover:text-[#00BFFF] cursor-pointer transition underline decoration-dashed underline-offset-2 flex items-center gap-1.5"
                title="Clique para editar o valor da sessão"
              >
                <span>SESSÃO R$ {formData.sessionFee}</span>
              </button>
            )}

            {/* TICKET (SE DIFERENTE DE ZERO) */}
            {ticket !== 0 && (
              <div className={`font-bold tracking-wide uppercase ${ticket < 0 ? 'text-red-600' : 'text-slate-800'}`}>
                TICKET: {ticket > 0 ? `+${ticket}` : ticket} {Math.abs(ticket) === 1 ? 'SESSÃO' : 'SESSÕES'}
              </div>
            )}

            {/* HISTÓRICO XX SESSÕES (APRESENTADO LOGO ABAIXO DO TICKET) */}
            <div className="font-bold text-slate-800 tracking-wide uppercase">
              HISTÓRICO {totalSessions} SESSÕES
            </div>

            {/* COMPROVANTE FISCAL / RECIBO (CLICÁVEL COM CHECK E TEXTO SUBLINHADO) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, requiresMonthlyReceipts: !formData.requiresMonthlyReceipts })}
                className={`underline cursor-pointer transition inline-flex items-center gap-1 select-none ${
                  formData.requiresMonthlyReceipts
                    ? 'text-slate-800 font-bold'
                    : 'text-slate-400 font-medium'
                }`}
                title="Clique para alternar se requer recibo / comprovante fiscal"
              >
                {formData.requiresMonthlyReceipts && (
                  <Check size={14} className="text-slate-800 stroke-[3]" />
                )}
                <span>{docTypeName}</span>
              </button>
            </div>
          </div>

          {/* SEÇÃO 2: RELACIONAMENTOS */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-100 gap-1">
              <span className="text-[#00BFFF] font-black uppercase text-[11px] tracking-wider flex items-center gap-2">
                <Users size={16} className="text-[#00BFFF]" />
                <span>RELACIONAMENTOS</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Tabela RELACIONAMENTO ({currentPersonRelationships.length} {currentPersonRelationships.length === 1 ? 'vínculo' : 'vínculos'})
              </span>
            </div>

            {/* LISTA DE RELACIONAMENTOS EXISTENTES */}
            <div className="space-y-2.5">
              {currentPersonRelationships.length === 0 ? (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
                  Nenhum vínculo registrado para este cadastro. Adicione responsáveis abaixo.
                </div>
              ) : (
                currentPersonRelationships.map((rel) => {
                  const targetPersonId = rel.personId1 === formData.id ? rel.personId2 : rel.personId1;
                  const targetProfile = patientProfiles.find(p => p.id === targetPersonId);
                  const isTargetActive = rel.status === 'ATIVO';

                  return (
                    <div 
                      key={rel.id} 
                      className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                        isTargetActive 
                          ? 'bg-sky-50/50 border-sky-200' 
                          : 'bg-slate-100 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl border ${
                          isTargetActive ? 'bg-sky-100 text-[#00BFFF] border-sky-200' : 'bg-slate-200 text-slate-500 border-slate-300'
                        }`}>
                          <UserCheck size={18} />
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-black text-slate-900 text-xs uppercase">
                              {targetProfile ? targetProfile.patientName : `Pessoa ID #${targetPersonId}`}
                            </span>

                            {/* TIPO/GRAU DE PARENTESCO */}
                            <span className="text-[9px] bg-sky-100 text-sky-900 border border-sky-200 px-2 py-0.5 rounded font-bold uppercase">
                              {rel.kinshipLabel || rel.relation2 || 'VÍNCULO'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-mono">
                            <span>Desde: {rel.date}</span>
                            {targetProfile && (
                              <span>• CPF: {targetProfile.cpf || 'N/I'} • Tel: {targetProfile.phone}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* BADGES E BOTÕES DE AÇÃO DO RELACIONAMENTO */}
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        
                        {/* TOGGLE RESPONSÁVEL FINANCEIRO */}
                        <button
                          type="button"
                          onClick={() => handleToggleFinancRespons(rel.id)}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase transition border flex items-center gap-1 cursor-pointer ${
                            rel.financRespons 
                              ? 'bg-[#00BFFF] text-white border-sky-400 shadow-2xs' 
                              : 'bg-white text-slate-500 border-slate-300 hover:text-slate-800'
                          }`}
                          title="Alternar se esta pessoa é Responsável Financeira"
                        >
                          <CreditCard size={12} />
                          <span>{rel.financRespons ? 'Resp. Financeiro: SIM' : 'Resp. Financ: NÃO'}</span>
                        </button>

                        {/* TOGGLE STATUS ATIVO / INATIVO */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(rel.id)}
                          className={`px-2 py-1 rounded-xl text-[10px] font-black uppercase transition border cursor-pointer ${
                            rel.status === 'ATIVO' 
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200' 
                              : 'bg-white text-slate-500 border-slate-300 hover:text-slate-800'
                          }`}
                          title="Alternar status do relacionamento"
                        >
                          {rel.status}
                        </button>

                        {/* BOTÃO VER FICHA PESSOAL */}
                        {onSelectProfile && targetProfile && (
                          <button
                            type="button"
                            onClick={() => onSelectProfile(targetProfile.id)}
                            className="p-1.5 bg-sky-100 hover:bg-sky-200 text-[#00BFFF] border border-sky-300 rounded-xl transition cursor-pointer"
                            title="Abrir ficha desta pessoa"
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}

                        {/* BOTÃO EXCLUIR RELACIONAMENTO */}
                        <button
                          type="button"
                          onClick={() => handleDeleteRelationship(rel.id)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition cursor-pointer"
                          title="Excluir relacionamento"
                        >
                          <Trash2 size={14} />
                        </button>

                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* PAINEL PARA ADICIONAR NOVO RELACIONAMENTO / VÍNCULO */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 pt-3">
              <span className="text-xs font-black uppercase text-[#00BFFF] flex items-center gap-1.5">
                <Plus size={14} />
                <span>ADICIONAR RESPONSÁVEL</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* SELEÇÃO DA PESSOA COM COMBO DE BUSCA */}
                <div>
                  <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">
                    Pessoa no Cadastro
                  </label>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="🔍 Digitar nome ou buscar no cadastro..."
                      value={personSearchText}
                      onChange={e => setPersonSearchText(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-slate-900 font-bold focus:outline-none focus:border-[#00BFFF] text-xs"
                    />
                    <select
                      value={newSelectedPersonId}
                      onChange={e => {
                        setNewSelectedPersonId(e.target.value);
                        if (e.target.value === 'novo' && personSearchText.trim()) {
                          setNewPersonName(personSearchText.trim());
                        }
                      }}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#00BFFF] cursor-pointer text-xs"
                    >
                      <option value="">-- Selecione uma Pessoa ({filteredProfiles.length}) --</option>
                      {filteredProfiles.map(p => (
                        <option key={p.id} value={p.id.toString()}>
                          👤 {p.patientName} (CPF: {p.cpf || 'Sem CPF'})
                        </option>
                      ))}
                      <option value="novo">➕ Cadastrar Nova Pessoa no Banco de Dados</option>
                    </select>
                  </div>
                </div>

                {/* GRAU DE RELACIONAMENTO */}
                <div>
                  <label className="block text-slate-600 text-[10px] uppercase font-bold mb-1">
                    Grau de Relacionamento
                  </label>
                  <select
                    value={newKinshipDegree}
                    onChange={e => setNewKinshipDegree(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#00BFFF] cursor-pointer text-xs sm:mt-6"
                  >
                    <option value="Pai / Mãe">Pai / Mãe</option>
                    <option value="Responsável Financeiro">Responsável Financeiro</option>
                    <option value="Pai / Mãe e Responsável Financeiro">Pai / Mãe e Responsável Financeiro</option>
                    <option value="Psicólogo / Atendente">Psicólogo / Profissional</option>
                    <option value="Supervisor / Preceptor">Supervisor / Preceptor</option>
                    <option value="Avós">Avós</option>
                    <option value="Avós e Responsável Financeiro">Avós e Responsável Financeiro</option>
                    <option value="Cônjuge / Companheiro(a)">Cônjuge / Companheiro(a)</option>
                    <option value="Filho(a)">Filho(a)</option>
                    <option value="Tutor / Curador / Guarda Legal">Tutor / Curador / Guarda Legal</option>
                    <option value="Empresa / Convênio">Empresa / Convênio Corporativo</option>
                    <option value="Outro Grau">Outro Grau de Parentesco</option>
                  </select>
                </div>
              </div>

              {/* OPÇÃO DE RESPONSÁVEL FINANCEIRO */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chkFinancResp"
                  checked={newFinancRespons}
                  onChange={e => setNewFinancRespons(e.target.checked)}
                  className="w-4 h-4 rounded text-[#00BFFF] focus:ring-[#00BFFF] bg-white border-slate-300 cursor-pointer"
                />
                <label htmlFor="chkFinancResp" className="text-slate-700 font-bold text-xs cursor-pointer select-none">
                  É Responsável Financeiro por esta pessoa?
                </label>
              </div>

              {/* FORMULÁRIO RÁPIDO SE FOI SELECIONADO CADASTRAR NOVA PESSOA */}
              {newSelectedPersonId === 'novo' && (
                <div className="p-3 bg-white rounded-xl border border-sky-300 space-y-3 animate-fade-in mt-2">
                  <span className="text-[#00BFFF] font-bold text-[11px] uppercase block">
                    Dados da Nova Pessoa para o Banco de Dados
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Nome Completo da Pessoa"
                      value={newPersonName}
                      onChange={e => setNewPersonName(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#00BFFF]"
                    />
                    <input
                      type="text"
                      placeholder="CPF / CNPJ (000.000.000-00)"
                      value={newPersonCpf}
                      onChange={e => setNewPersonCpf(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-slate-900 font-mono focus:outline-none focus:border-[#00BFFF]"
                    />
                    <input
                      type="text"
                      placeholder="Telefone / WhatsApp"
                      value={newPersonPhone}
                      onChange={e => setNewPersonPhone(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-slate-900 font-mono focus:outline-none focus:border-[#00BFFF]"
                    />
                    <input
                      type="email"
                      placeholder="E-mail"
                      value={newPersonEmail}
                      onChange={e => setNewPersonEmail(e.target.value)}
                      className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#00BFFF]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleCreatePersonAndLink}
                    disabled={!newPersonName.trim()}
                    className="w-full py-2 bg-[#00BFFF] hover:bg-sky-400 text-white font-black text-xs uppercase rounded-xl transition cursor-pointer disabled:opacity-50 shadow-xs"
                  >
                    ➕ Cadastrar Pessoa e Criar Vinculação
                  </button>
                </div>
              )}

              {/* BOTÃO PARA ADICIONAR VÍNCULO SE PESSOA JÁ EXISTE */}
              {newSelectedPersonId && newSelectedPersonId !== 'novo' && (
                <button
                  type="button"
                  onClick={handleAddExistingRelationship}
                  className="w-full py-2 bg-[#00BFFF] hover:bg-sky-400 text-white font-black text-xs uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Plus size={16} />
                  <span>Adicionar Relacionamento ao Cadastro</span>
                </button>
              )}

            </div>
          </div>

          {/* SEÇÃO 4: OBSERVAÇÕES E NOTAS */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
            <label className="block text-slate-600 text-[10px] uppercase font-bold">Observações Administrativas / Contratuais</label>
            <textarea
              rows={3}
              value={formData.notes || ''}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Anotações sobre preferências de pagamento, horários ou acertos..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-800 font-medium focus:outline-none focus:border-[#00BFFF] focus:bg-white resize-none"
            />
          </div>

        </form>

        {/* BARRA FIXA FLUTUANTE DE BOTÕES NO RODAPÉ */}
        <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-slate-200 px-5 py-2.5 flex items-center justify-end gap-2.5 z-30 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs uppercase rounded-xl transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Check size={14} />
            <span>SALVAR</span>
          </button>
        </div>

      </div>
    </div>
  );
};

