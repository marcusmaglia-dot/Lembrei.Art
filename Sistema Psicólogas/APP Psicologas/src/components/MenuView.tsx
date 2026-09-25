import React from 'react';
import { Calendar, Clock, DollarSign, Upload, FileText, Brain, Settings, Users, Send, ListChecks, Sparkles } from 'lucide-react';
import { ViewMode } from '../types';

interface MenuViewProps {
  setCurrentView: (view: ViewMode) => void;
  pendingCounts?: {
    pending?: number;
    attendance?: number;
    calendar?: number;
    receipts?: number;
    docs?: number;
    clinical?: number;
    settings?: number;
    patients?: number;
    invites?: number;
  };
}

export const MenuView: React.FC<MenuViewProps> = ({ setCurrentView, pendingCounts = {} }) => {
  const menuItems = [
    { id: 'pending' as ViewMode, label: 'Pendências', sublabel: 'Central Unificada', icon: ListChecks, color: 'bg-emerald-600', badgeKey: 'pending' },
    { id: 'attendance' as ViewMode, label: 'Painel do Dia', sublabel: 'Por Turnos', icon: Clock, color: 'bg-[#6B21A8]', badgeKey: 'attendance' },
    { id: 'calendar' as ViewMode, label: 'Agenda Google', sublabel: 'Calendar Vibe', icon: Calendar, color: 'bg-[#00BFFF]', badgeKey: 'calendar' },
    { id: 'patients' as ViewMode, label: 'Pacientes', sublabel: 'Ficha Pessoal', icon: Users, color: 'bg-[#6B21A8]', badgeKey: 'patients' },
    { id: 'invites' as ViewMode, label: 'Convites', sublabel: 'Links LGPD', icon: Send, color: 'bg-[#6B21A8]', badgeKey: 'invites' },
    { id: 'receipts' as ViewMode, label: 'Financeiro', sublabel: 'Conciliação', icon: DollarSign, color: 'bg-[#6B21A8]', badgeKey: 'receipts' },
    { id: 'docs' as ViewMode, label: 'Importar', sublabel: 'OFX / PDF', icon: Upload, color: 'bg-[#6B21A8]', badgeKey: 'docs' },
    { id: 'clinical' as ViewMode, label: 'Prontuários', sublabel: 'IAra IA', icon: FileText, color: 'bg-[#6B21A8]', badgeKey: 'clinical' },
    { id: 'settings' as ViewMode, label: 'Ajustes', sublabel: 'Configurações', icon: Settings, color: 'bg-[#6B21A8]', badgeKey: 'settings' }
  ];

  return (
    <div className="flex flex-col h-full justify-center p-6 bg-white overflow-y-auto pb-28">
      <div className="grid grid-cols-2 gap-3.5 max-w-sm mx-auto w-full pt-4">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const count = (pendingCounts as any)[item.badgeKey] || 0;
          return (
            <button 
              key={`${item.id}-${index}`}
              onClick={() => setCurrentView(item.id)}
              className={`flex flex-col items-center justify-center aspect-square ${item.color} text-white rounded-[32px] shadow-lg active:scale-95 hover:scale-[1.02] transition-all p-3 group relative overflow-hidden`}
            >
              {count > 0 && (
                <span className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-sm z-10">
                  {count}
                </span>
              )}

              <div className="p-2.5 bg-white/10 rounded-2xl mb-1.5 group-hover:scale-110 transition">
                <Icon size={30} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-center leading-tight">
                {item.label}
              </span>
              <span className="text-[9px] font-medium opacity-80 uppercase tracking-widest text-center mt-0.5">
                {item.sublabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
