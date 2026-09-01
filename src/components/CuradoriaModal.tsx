import React, { useState } from 'react';
import { LivroItem, ConfigParametros } from '../types';
import { Sparkles, Check, X, ShieldCheck, Palette, Wand2, ArrowRight } from 'lucide-react';

interface CuradoriaModalProps {
  isOpen: boolean;
  livrosCarrinho: LivroItem[];
  config: ConfigParametros;
  onFechar: () => void;
  onConfirmar: (livrosComCuradoriaIds: number[]) => void;
}

export const CuradoriaModal: React.FC<CuradoriaModalProps> = ({
  isOpen,
  livrosCarrinho,
  config,
  onFechar,
  onConfirmar,
}) => {
  if (!isOpen) return null;

  const valorUnitarioCuradoria = config.valor_curadoria_por_livro || 150;

  // Initial state: suggest curatorship for all books in cart
  const [selecionados, setSelecionados] = useState<number[]>(() =>
    livrosCarrinho.map((l) => l.id)
  );

  const toggleLivro = (id: number) => {
    setSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selecionarTodos = () => {
    if (selecionados.length === livrosCarrinho.length) {
      setSelecionados([]);
    } else {
      setSelecionados(livrosCarrinho.map((l) => l.id));
    }
  };

  const totalCuradoria = selecionados.length * valorUnitarioCuradoria;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/20 my-8">
        {/* Header */}
        <div className="relative bg-indigo-600 p-6 text-white">
          <button
            onClick={onFechar}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Aumente a Qualidade: Curadoria
          </h2>
          <p className="text-xs text-indigo-100 mt-1 opacity-90 uppercase tracking-wide">
            Personalize seu projeto com nossa equipe de especialistas.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-100 grid grid-cols-3 gap-2 text-xs">
          <div className="flex flex-col items-center text-center p-2 rounded-lg bg-white border border-slate-200">
            <Palette className="w-4 h-4 text-indigo-600 mb-1" />
            <strong className="block text-slate-800 text-[11px] font-bold">Cromática</strong>
            <span className="text-slate-500 text-[10px]">Fluxo harmonioso</span>
          </div>
          <div className="flex flex-col items-center text-center p-2 rounded-lg bg-white border border-slate-200">
            <Wand2 className="w-4 h-4 text-indigo-600 mb-1" />
            <strong className="block text-slate-800 text-[11px] font-bold">Diagramação</strong>
            <span className="text-slate-500 text-[10px]">Respiros pro</span>
          </div>
          <div className="flex flex-col items-center text-center p-2 rounded-lg bg-white border border-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
            <strong className="block text-slate-800 text-[11px] font-bold">Revisão</strong>
            <span className="text-slate-500 text-[10px]">Aprovação final</span>
          </div>
        </div>

        {/* Book Checklist */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              Selecione para quais itens deseja curadoria:
            </p>
            <button
              onClick={selecionarTodos}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline uppercase"
            >
              {selecionados.length === livrosCarrinho.length ? 'Desmarcar' : 'Todos'}
            </button>
          </div>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {livrosCarrinho.map((livro) => {
              const isChecked = selecionados.includes(livro.id);
              return (
                <label
                  key={livro.id}
                  onClick={() => toggleLivro(livro.id)}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-indigo-200 bg-indigo-50/40'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="w-5 h-5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="block text-sm font-bold text-slate-800">
                        {livro.artista || livro.livro
                          ? `${livro.artista || 'Artista'} • ${livro.livro || 'Livro'}`
                          : `Projeto #${livro.id}`}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Adicionar curadoria por R$ {valorUnitarioCuradoria.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold text-indigo-700">
                    + R$ {valorUnitarioCuradoria.toFixed(2)}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Subtotal Curadoria Banner */}
          {selecionados.length > 0 && (
            <div className="mt-4 flex items-center justify-between p-3 rounded-lg bg-slate-100 border border-slate-200">
              <span className="text-xs font-semibold text-slate-600">
                Total Curadoria ({selecionados.length} {selecionados.length === 1 ? 'item' : 'itens'}):
              </span>
              <span className="text-sm font-mono font-bold text-indigo-700">
                R$ {totalCuradoria.toFixed(2)}
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => onConfirmar([])}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 text-xs sm:text-sm font-bold uppercase hover:bg-slate-50 transition-colors"
            >
              Ignorar
            </button>
            <button
              onClick={() => onConfirmar(selecionados)}
              className="flex-[2] py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold uppercase shadow-lg shadow-indigo-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>{selecionados.length > 0 ? 'Adicionar ao Pedido' : 'Continuar Pedido'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Footer Guarantee */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-[10px] text-slate-400 uppercase tracking-tight">
            A curadoria artística ArtDB garante 100% de satisfação no layout final.
          </p>
        </div>
      </div>
    </div>
  );
};
