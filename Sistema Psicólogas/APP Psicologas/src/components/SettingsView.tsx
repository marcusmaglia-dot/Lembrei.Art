import React from 'react';
import { Settings, Shield, RefreshCw, Smartphone, Laptop, CheckCircle2, User } from 'lucide-react';
import { Header } from './Header';
import { FiscalType } from '../types';

interface SettingsViewProps {
  fiscalType: FiscalType;
  setFiscalType: (type: FiscalType) => void;
  isDesktopView: boolean;
  setIsDesktopView: (value: boolean) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  fiscalType,
  setFiscalType,
  isDesktopView,
  setIsDesktopView,
  onResetData
}) => {
  return (
    <div className="h-full pb-32 overflow-y-auto px-4 pt-2">
      <div className="space-y-4">
        {/* Perfil do Profissional */}
        <div className="bg-purple-50 p-4 rounded-3xl border border-[#6B21A8]/20 flex items-center gap-3">
          <div className="bg-[#6B21A8] text-white p-3 rounded-full">
            <User size={24} />
          </div>
          <div>
            <span className="text-xs font-black text-[#6B21A8] block">Dra. Emily Silva</span>
            <span className="text-[11px] text-gray-500 font-bold block">Psicologia Clínica • CRP 06/184920</span>
            <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1 mt-0.5">
              <CheckCircle2 size={12} /> Servidor FHIR Medplum Conectado
            </span>
          </div>
        </div>

        {/* Modo Fiscal */}
        <div className="bg-white border-2 border-gray-100 p-4 rounded-3xl space-y-2">
          <span className="text-xs font-black uppercase text-[#6B21A8] block tracking-wider">
            Regime Fiscal Ativo
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'cnpj', label: 'CNPJ (NF-e)' },
              { id: 'carne', label: 'CPF (Carnê)' },
              { id: 'recibo', label: 'Recibo' }
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => setFiscalType(opt.id as FiscalType)}
                className={`p-2.5 rounded-2xl text-xs font-black transition uppercase ${
                  fiscalType === opt.id 
                    ? 'bg-[#6B21A8] text-white shadow-md' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Modo de Visualizacao */}
        <div className="bg-white border-2 border-gray-100 p-4 rounded-3xl space-y-2">
          <span className="text-xs font-black uppercase text-[#6B21A8] block tracking-wider">
            Layout da Interface
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setIsDesktopView(false)}
              className={`flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-black transition ${
                !isDesktopView 
                  ? 'bg-[#00BFFF] text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Smartphone size={18} /> Moldura Celular
            </button>
            <button
              onClick={() => setIsDesktopView(true)}
              className={`flex items-center justify-center gap-2 p-3 rounded-2xl text-xs font-black transition ${
                isDesktopView 
                  ? 'bg-[#00BFFF] text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Laptop size={18} /> Desktop Expandido
            </button>
          </div>
        </div>

        {/* Reset de Dados */}
        <div className="pt-2">
          <button 
            onClick={onResetData}
            className="w-full flex items-center justify-center gap-2 p-3.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-2xl font-black text-xs uppercase shadow-sm active:scale-95 transition"
          >
            <RefreshCw size={16} /> Restaurar Dados Originais do Protótipo
          </button>
        </div>
      </div>
    </div>
  );
};
