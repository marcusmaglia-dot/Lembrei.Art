import React, { useState } from 'react';
import { X, Calendar, UserPlus } from 'lucide-react';
import { Session } from '../types';

interface AddSessionModalProps {
  onClose: () => void;
  onAdd: (newSession: Omit<Session, 'id' | 'status'>) => void;
}

export const AddSessionModal: React.FC<AddSessionModalProps> = ({ onClose, onAdd }) => {
  const [patientName, setPatientName] = useState('');
  const [time, setTime] = useState('10:00');
  const [type, setType] = useState('presencial 🛋️');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    onAdd({
      patientName: patientName.toUpperCase(),
      time,
      type
    });
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
      <div className="bg-white rounded-[40px] p-6 border-4 border-[#6B21A8] w-full max-w-sm text-left shadow-2xl relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 text-[#6B21A8] font-black uppercase text-lg mb-4">
          <UserPlus size={22} />
          <span>Nova Agendamento</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Nome do Paciente</label>
            <input 
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Ex: MARIA SILVA"
              className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#6B21A8] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Horário</label>
            <input 
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#6B21A8] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Modalidade</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#6B21A8] focus:outline-none"
            >
              <option value="presencial 🛋️">Presencial 🛋️</option>
              <option value="online 📶">Online 📶</option>
              <option value="domiciliar 🏠">Domiciliar 🏠</option>
              <option value="escola 🏫">Escola 🏫</option>
            </select>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#6B21A8] text-white py-3 rounded-2xl font-black text-xs uppercase shadow-lg active:scale-95 transition mt-2"
          >
            Confirmar Agendamento
          </button>
        </form>
      </div>
    </div>
  );
};
