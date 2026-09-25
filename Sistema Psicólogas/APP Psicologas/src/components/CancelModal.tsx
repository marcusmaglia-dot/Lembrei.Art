import React from 'react';
import { DollarSign, X } from 'lucide-react';
import { Session } from '../types';

interface CancelModalProps {
  selectedPatient: Session | null;
  onClose: () => void;
  onCharge: () => void;
}

export const CancelModal: React.FC<CancelModalProps> = ({
  selectedPatient,
  onClose,
  onCharge
}) => {
  return (
    <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-[44px] p-7 border-8 border-[#6B21A8] w-full max-w-sm text-center shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h3 className="text-[#6B21A8] text-xl font-black uppercase tracking-tight mb-3 leading-snug">
          Deseja cobrar esta consulta cancelada?
        </h3>
        
        <p className="font-extrabold text-gray-600 text-sm mb-6 uppercase bg-gray-100 p-2.5 rounded-2xl">
          DE: {selectedPatient?.patientName || 'PACIENTE'}
        </p>

        <div className="flex justify-center gap-6">
          <button 
            onClick={onClose} 
            className="bg-red-500 hover:bg-red-600 p-5 rounded-full text-white shadow-xl active:scale-90 transition"
            title="Não cobrar consulta"
          >
            <div className="relative flex items-center justify-center">
              <DollarSign size={36} />
              <div className="absolute w-full h-1 bg-white rotate-45 rounded-full" />
            </div>
          </button>

          <button 
            onClick={onCharge} 
            className="bg-[#00BFFF] hover:bg-[#009ce0] p-5 rounded-full text-white shadow-xl active:scale-90 transition"
            title="Sim, gerar cobrança no financeiro"
          >
            <DollarSign size={36} />
          </button>
        </div>

        <div className="flex justify-between text-[10px] font-extrabold text-gray-400 uppercase mt-4 px-2">
          <span>Isentar</span>
          <span>Cobrar</span>
        </div>
      </div>
    </div>
  );
};
