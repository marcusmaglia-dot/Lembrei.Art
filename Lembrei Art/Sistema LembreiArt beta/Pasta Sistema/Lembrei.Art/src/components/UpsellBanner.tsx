import React from 'react';
import { UpsellNudge } from '../types';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';

interface UpsellBannerProps {
  nudges: UpsellNudge[];
}

export const UpsellBanner: React.FC<UpsellBannerProps> = ({ nudges }) => {
  if (!nudges || nudges.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs mb-6">
      <h3 className="text-xs font-bold text-indigo-600 mb-3.5 flex items-center gap-2 uppercase tracking-wide">
        <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600" />
        PRÓXIMOS NÍVEIS DE DESCONTO (UPSELL)
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {nudges.map((nudge) => (
          <div
            key={nudge.id}
            className="border-2 border-dashed border-indigo-100 rounded-lg p-3.5 bg-indigo-50/30 flex flex-col justify-between gap-3 transition-colors hover:border-indigo-200"
          >
            <div>
              <div className="text-[11px] font-bold text-indigo-900 uppercase tracking-tight mb-1">
                {nudge.titulo}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                {nudge.descricao}
              </p>
            </div>

            <button
              onClick={nudge.aplicar}
              className="w-full bg-white border border-indigo-200 hover:border-indigo-300 text-indigo-600 hover:text-indigo-700 text-xs font-bold py-2 px-3 rounded uppercase transition-colors flex items-center justify-center gap-1.5 shadow-2xs hover:bg-indigo-50/50"
            >
              <span>{nudge.acaoTexto}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
