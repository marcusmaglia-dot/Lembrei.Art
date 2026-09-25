import React, { useState, useMemo } from 'react';
import { X, Calendar, Clock, Search, Send, UserPlus, ChevronRight } from 'lucide-react';
import { Session, PatientProfile, PersonRelationship, ProposedSlot } from '../types';

interface AddSessionModalProps {
  onClose: () => void;
  onAdd: (newSession: Omit<Session, 'id' | 'status'> & {
    bookingStatus?: string;
    googleBusyStatus?: string;
    patientChoiceStatus?: string;
    proposalOrigin?: string;
    proposedSlots?: ProposedSlot[];
    shiftsElapsed?: number;
    notes?: string;
  }) => void;
  patientProfiles?: PatientProfile[];
  relationships?: PersonRelationship[];
  onOpenInviteModal?: () => void;
  onOpenProposalModal?: (patientName: string, sessionType: string) => void;
  selectedSlots?: ProposedSlot[];
}

export const AddSessionModal: React.FC<AddSessionModalProps> = ({ 
  onClose, 
  onAdd,
  patientProfiles = [],
  relationships = [],
  onOpenInviteModal,
  onOpenProposalModal,
  selectedSlots = []
}) => {
  const [patientName, setPatientName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [time, setTime] = useState('10:00');
  const [type, setType] = useState('presencial 🛋️');

  // Construção da lista unificada de pessoas pesquisáveis (Pacientes + Pessoas Relacionadas)
  const searchablePeople = useMemo(() => {
    const list: Array<{ id: string; name: string; category: string; description?: string }> = [];

    // 1. Pacientes Principais
    patientProfiles.forEach(p => {
      list.push({
        id: `pat-${p.id}`,
        name: p.patientName.toUpperCase(),
        category: 'PACIENTE',
        description: `Ficha de Paciente ${p.age ? `• ${p.age} anos` : ''}`
      });
    });

    // 2. Responsáveis e Pessoas Relacionadas
    const addedNames = new Set(list.map(i => i.name));

    const defaultRelatives = [
      { name: 'CARLOS SILVA', category: 'PAI', description: 'Pai de JESSICA A. SILVA' },
      { name: 'MARIA APARECIDA SILVA', category: 'MÃE', description: 'Mãe de JESSICA A. SILVA' },
      { name: 'ANA OLIVEIRA', category: 'AVÓ', description: 'Avó / Resp. Financeira de JESSICA' },
      { name: 'VICTORIA BECKHAM', category: 'CÔNJUGE', description: 'Cônjuge de DAVID BECKHAM' },
      { name: 'ESCOLA SANTA MARIA', category: 'ESCOLA', description: 'Parceiro / Escola de Acompanhamento' }
    ];

    defaultRelatives.forEach(r => {
      if (!addedNames.has(r.name)) {
        list.push({
          id: `rel-${r.name}`,
          name: r.name,
          category: r.category,
          description: r.description
        });
        addedNames.add(r.name);
      }
    });

    return list;
  }, [patientProfiles, relationships]);

  // Filtragem baseada no termo digitado
  const filteredPeople = useMemo(() => {
    if (!searchTerm.trim()) return searchablePeople;
    const term = searchTerm.toLowerCase().trim();
    return searchablePeople.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.category.toLowerCase().includes(term) ||
      (p.description && p.description.toLowerCase().includes(term))
    );
  }, [searchablePeople, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = patientName.trim() || searchTerm.trim() || 'NOVA CONSULTA';
    
    // Configura o agendamento no PASSO 2 (Pendente validação / Enviado ao Paciente)
    onAdd({
      patientName: finalName.toUpperCase(),
      time: selectedSlots && selectedSlots.length > 0 ? selectedSlots[0].time : time,
      type,
      bookingStatus: 'PENDENTE_VALIDACAO',
      googleBusyStatus: 'NOT_BUSY',
      patientChoiceStatus: 'aguardando_paciente',
      proposalOrigin: 'remarcacao_psicologo',
      proposedSlots: selectedSlots && selectedSlots.length > 0 ? selectedSlots : [
        { id: `${time}_slot1`, date: '25/07/2026 (Sábado)', time: time || '10:00', endTime: '11:00', isLocked: false },
        { id: '27/07/2026_15:00', date: '27/07/2026 (Segunda)', time: '15:00', endTime: '16:00', isLocked: false }
      ],
      shiftsElapsed: 0,
      notes: 'Proposta de consulta criada e encaminhada para o paciente (Passo 2).'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-[32px] p-6 border-4 border-[#6B21A8] w-full max-w-md text-left shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose} 
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2.5 text-[#6B21A8] font-black uppercase text-lg mb-4">
          <div className="p-2 bg-purple-100 rounded-xl">
            <Calendar size={22} />
          </div>
          <div>
            <span>NOVA CONSULTA</span>
            <span className="text-[10px] text-purple-700 font-bold block normal-case">
              Proposta de agendamento de clientes
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* CAMPO 1: BUSCA DE PACIENTE OU PESSOA RELACIONADA */}
          <div className="relative">
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">
              Paciente / Pessoa Relacionada
            </label>
            <div className="relative">
              <input 
                type="text"
                required
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPatientName(e.target.value);
                  setIsSearchFocused(true);
                }}
                onFocus={() => setIsSearchFocused(true)}
                placeholder="Buscar paciente, pai, mãe, escola..."
                className="w-full border-2 border-gray-200 rounded-xl p-3 pl-9 text-xs font-bold text-slate-800 focus:border-[#6B21A8] focus:outline-none"
              />
              <Search size={16} className="absolute left-3 top-3.5 text-purple-600" />
            </div>

            {/* DROPDOWN RESULTADOS DE PESQUISA */}
            {isSearchFocused && (
              <div className="absolute z-30 left-0 right-0 top-full mt-1 bg-white border-2 border-purple-300 rounded-2xl shadow-2xl max-h-56 overflow-y-auto overflow-x-hidden">
                {/* BOTAO TOPO DA LISTA: + ADICIONAR PESSOA (CONVITE LGPD) */}
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsSearchFocused(false);
                    if (onOpenInviteModal) {
                      onOpenInviteModal();
                    }
                  }}
                  className="w-full text-left p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-black text-xs uppercase flex items-center gap-2.5 border-b-2 border-emerald-200 transition cursor-pointer sticky top-0 z-10 shadow-xs"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                    +
                  </div>
                  <div>
                    <span className="block font-black text-xs text-emerald-950">+ ADICIONAR PESSOA</span>
                    <span className="text-[9px] text-emerald-700 font-bold block normal-case">
                      Enviar convite de cadastro (LGPD)
                    </span>
                  </div>
                </button>

                {/* RESULTADOS DA BUSCA */}
                {filteredPeople.length > 0 ? (
                  filteredPeople.map((person) => (
                    <button
                      key={person.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setPatientName(person.name);
                        setSearchTerm(person.name);
                        setIsSearchFocused(false);
                      }}
                      className="w-full text-left p-2.5 hover:bg-purple-50 flex items-center justify-between border-b border-gray-100 last:border-b-0 transition cursor-pointer"
                    >
                      <div>
                        <span className="font-extrabold text-xs text-slate-800 block uppercase">
                          {person.name}
                        </span>
                        {person.description && (
                          <span className="text-[10px] text-purple-700 font-bold block">
                            {person.description}
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-[#6B21A8]">
                        {person.category}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-center text-xs text-gray-400 font-medium">
                    Nenhuma pessoa encontrada.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CAMPO 2: HORÁRIO / TELA DE PROPOSTA DE HORÁRIOS */}
          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">
              Horário / Proposta de Horários
            </label>
            <button
              type="button"
              onClick={() => {
                const name = patientName || searchTerm || 'PACIENTE';
                if (onOpenProposalModal) {
                  onOpenProposalModal(name, type);
                }
              }}
              className="w-full border-2 border-purple-300 bg-purple-50/80 hover:bg-purple-100 rounded-xl p-3 text-xs font-bold text-purple-950 flex items-center justify-between transition cursor-pointer shadow-2xs"
            >
              <div className="flex items-center gap-2 truncate">
                <Clock size={16} className="text-[#6B21A8] shrink-0" />
                <span className="truncate">
                  {selectedSlots && selectedSlots.length > 0
                    ? `${selectedSlots[0].date} às ${selectedSlots[0].time} (${selectedSlots.length} horári${selectedSlots.length > 1 ? 'os propostos' : 'o proposto'})`
                    : `Horário: ${time} (Clique para definir na Agenda)`}
                </span>
              </div>
              <ChevronRight size={18} className="text-[#6B21A8] shrink-0" />
            </button>
            <p className="text-[10px] text-gray-500 font-medium mt-1">
              💡 Ao clicar, abre a agenda para selecionar opções de horários.
            </p>
          </div>

          {/* CAMPO 3: MODALIDADE */}
          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">
              Modalidade
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:border-[#6B21A8] focus:outline-none bg-white"
            >
              <option value="presencial 🛋️">Presencial 🛋️</option>
              <option value="online 📶">Online 📶</option>
              <option value="domiciliar 🏠">Domiciliar 🏠</option>
              <option value="escola 🏫">Escola 🏫</option>
            </select>
          </div>

          {/* BOTÃO DE CONFIRMAÇÃO: PROPOR AGENDAMENTO */}
          <div className="pt-2">
            <button 
              type="submit"
              className="w-full bg-[#6B21A8] hover:bg-purple-900 text-white py-3.5 px-4 rounded-2xl font-black text-xs uppercase shadow-lg active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send size={16} />
              <span>PROPOR AGENDAMENTO</span>
            </button>
            <p className="text-[10px] text-purple-700 font-bold text-center mt-2">
              ✉️ Encaminha a proposta de horários ao paciente no Passo 2
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
