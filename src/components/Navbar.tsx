import React from 'react';
import { BookMarked, HardDriveDownload, SlidersHorizontal, ShoppingBag, Sparkles, Globe } from 'lucide-react';

interface NavbarProps {
  subdominio: string;
  totalCarrinho: number;
  qtdItensCarrinho: number;
  qtdOportunidadesUpsell: number;
  onAbrirInstalador: () => void;
  onAbrirParametros: () => void;
  onAbrirCheckout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  subdominio,
  totalCarrinho,
  qtdItensCarrinho,
  qtdOportunidadesUpsell,
  onAbrirInstalador,
  onAbrirParametros,
  onAbrirCheckout,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-lg italic text-white shadow-xs shrink-0">
            A
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-semibold tracking-tight uppercase text-white">
                Calculadora ArtDB <span className="text-indigo-400 font-normal text-xs">v2.4</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Subdomain Indicator & Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Active Subdomain Badge */}
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest leading-none mb-1">
              Subdomínio Ativo
            </span>
            <input
              type="text"
              readOnly
              value={subdominio || 'meu-projeto.artdb.com'}
              className="bg-slate-800 border-none text-xs px-2.5 py-0.5 rounded text-indigo-300 w-44 font-mono select-all focus:outline-none"
            />
          </div>

          {/* Upsell Opportunity Counter */}
          {qtdOportunidadesUpsell > 0 && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>{qtdOportunidadesUpsell} dicas de upsell</span>
            </div>
          )}

          {/* Parameters / Rules Button */}
          <button
            id="btn-nav-parametros"
            onClick={onAbrirParametros}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
            title="Configurar Parâmetros e Preços da Planilha"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Regras</span>
          </button>

          {/* Installer Button */}
          <button
            id="btn-nav-instalador"
            onClick={onAbrirInstalador}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-4 py-1.5 rounded text-xs sm:text-sm font-medium text-white transition-colors shadow-xs"
            title="Instalador do Google Drive e Subdomínio"
          >
            <HardDriveDownload className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Instalador Drive</span>
          </button>

          {/* Cart / Checkout Trigger */}
          {qtdItensCarrinho > 0 && (
            <button
              id="btn-nav-carrinho"
              onClick={onAbrirCheckout}
              className="flex items-center gap-2 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="font-mono font-semibold">R$ {totalCarrinho.toFixed(2)}</span>
              <span className="w-4 h-4 rounded-full bg-white text-emerald-800 text-[11px] flex items-center justify-center font-black">
                {qtdItensCarrinho}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
