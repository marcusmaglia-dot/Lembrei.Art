import React from 'react';
import { Brain, FileCheck, CheckCircle2 } from 'lucide-react';
import { FiscalType } from '../types';

interface OnboardingViewProps {
  fiscalType: FiscalType;
  setFiscalType: (type: FiscalType) => void;
  onComplete: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  fiscalType,
  setFiscalType,
  onComplete
}) => {
  const options: { id: FiscalType; label: string; subtext: string; color: string }[] = [
    { 
      id: 'cnpj', 
      label: 'NOTAS FISCAIS (CNPJ)', 
      subtext: 'Emissão automática via webservice municipal para empresas e PJs', 
      color: '#6B21A8' 
    },
    { 
      id: 'carne', 
      label: 'CARNÊ LEÃO (CPF)', 
      subtext: 'Lançamento automático de livro caixa para dedução IRPF', 
      color: '#00BFFF' 
    },
    { 
      id: 'recibo', 
      label: 'RECIBOS SIMPLES', 
      subtext: 'Recibos padrão FHIR assinados digitalmente para reembolsos', 
      color: '#6B21A8' 
    }
  ];

  const handleSelect = (type: FiscalType) => {
    setFiscalType(type);
    onComplete();
  };

  return (
    <div className="flex flex-col h-full items-center justify-between p-6 text-center bg-white overflow-y-auto">
      <div className="flex flex-col items-center pt-6">
        <div className="bg-[#6B21A8] p-5 rounded-full text-white mb-4 shadow-xl animate-bounce">
          <Brain size={48} />
        </div>
        <span className="text-[10px] font-black tracking-widest text-[#00BFFF] uppercase bg-[#00BFFF]/10 px-3 py-1 rounded-full mb-2">
          Medplum + FHIR + IAra
        </span>
        <h2 className="text-[#6B21A8] text-2xl font-black mb-2 leading-tight">
          BEM-VINDA AO SEU NOVO CONSULTÓRIO
        </h2>
        <p className="text-gray-500 font-bold text-sm italic">
          Como você prefere emitir seus documentos fiscais?
        </p>
      </div>

      <div className="w-full space-y-4 my-6">
        {options.map((opt) => {
          const isSelected = fiscalType === opt.id;
          return (
            <button 
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              className="w-full p-4 rounded-3xl font-black text-white text-base shadow-lg active:scale-95 transition-all text-left flex flex-col gap-1 relative overflow-hidden group"
              style={{ backgroundColor: opt.color }}
            >
              <div className="flex items-center justify-between w-full">
                <span className="uppercase tracking-tight text-sm font-extrabold">{opt.label}</span>
                {isSelected && <CheckCircle2 size={20} className="text-white" />}
              </div>
              <span className="text-[11px] font-medium opacity-90 leading-snug">
                {opt.subtext}
              </span>
            </button>
          );
        })}
      </div>

      <div className="pb-4">
        <p className="text-xs text-gray-400 font-semibold italic">
          Você pode alterar este regime fiscal a qualquer momento nas configurações.
        </p>
      </div>
    </div>
  );
};
