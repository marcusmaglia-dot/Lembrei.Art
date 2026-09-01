import React, { useState } from 'react';
import { LivroItem, ConfigParametros } from '../types';
import { Sparkles, Check, X, ArrowRight } from 'lucide-react';

interface CuradoriaModalProps {
  isOpen: boolean;
  livrosCarrinho: LivroItem[];
  config: ConfigParametros;
  onFechar: () => void;
  onConfirmar: (livrosComCuradoriaIds: number[], valorTotalCuradoriaCalculado: number) => void;
}

export const CuradoriaModal: React.FC<CuradoriaModalProps> = ({
  isOpen,
  livrosCarrinho,
  config,
  onFechar,
  onConfirmar,
}) => {
  if (!isOpen) return null;

  const valorPrimeiraCuradoria = config.valor_curadoria_por_livro || 150;
  const percDescontoProgressivo = (config.desconto_progressivo_curadoria || 10) / 100;
  const valorDemaisCuradorias = valorPrimeiraCuradoria * (1 - percDescontoProgressivo);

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

  // Calcular valor isolado das curadorias com desconto progressivo
  // 1ª curadoria = valor cheio, demais = com % desconto progressivo
  let totalCuradoria = 0;
  if (selecionados.length > 0) {
    totalCuradoria = valorPrimeiraCuradoria + (selecionados.length - 1) * valorDemaisCuradorias;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 my-4 sm:my-8 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="relative bg-indigo-600 p-5 sm:p-6 text-white shrink-0">
          <button
            onClick={onFechar}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight pr-8">
            Contrate nossa curadoria
          </h2>
        </div>

        {/* Descriptive Text - EXACT SPECIFICATION */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 shrink-0">
          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
            Sei que o tempo está corrido então resolvemos te dar uma mãozinha. Contrate nossa curadoria e vamos chamos nossos especialistas para selecionar os melhores trabalhos do artista de acordo com o número de artes do seu livro.
          </p>
        </div>

        {/* Book Checklist */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs sm:text-sm text-slate-700 font-bold">
              Selecione os livros para curadoria:
            </p>
            <button
              onClick={selecionarTodos}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline uppercase"
            >
              {selecionados.length === livrosCarrinho.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
            </button>
          </div>

          <div className="space-y-2.5">
            {livrosCarrinho.map((livro) => {
              const isChecked = selecionados.includes(livro.id);
              // Qual é o índice de seleção deste item para mostrar o preço correto
              const indexSelecao = selecionados.indexOf(livro.id);
              const valorEsteItem = indexSelecao === 0 ? valorPrimeiraCuradoria : valorDemaisCuradorias;

              return (
                <label
                  key={livro.id}
                  onClick={() => toggleLivro(livro.id)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isChecked
                      ? 'border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-300'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 pr-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="w-5 h-5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 shrink-0"
                    />
                    <div>
                      <span className="block text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">
                        {livro.artista || livro.livro
                          ? `${livro.artista || 'Artista'} • ${livro.livro || 'Livro'}`
                          : `Livro #${livro.id}`}
                      </span>
                      {isChecked && (
                        <span className="block text-[11px] text-indigo-600 font-semibold">
                          {indexSelecao === 0
                            ? '1ª Curadoria (Valor Padrão)'
                            : `Curadoria Adicional (${percDescontoProgressivo * 100}% OFF)`}
                        </span>
                      )}
                    </div>
                  </div>

                  {isChecked && (
                    <span className="text-xs sm:text-sm font-mono font-bold text-indigo-700 shrink-0">
                      + R$ {valorEsteItem.toFixed(2)}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {/* Footer: Isolada soma de curadorias e ações */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 shrink-0 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-900 text-white shadow-xs">
            <div>
              <span className="block text-[10px] uppercase font-bold text-indigo-300 tracking-wider">
                Soma Isolada das Curadorias
              </span>
              <span className="text-xs text-indigo-200">
                {selecionados.length} {selecionados.length === 1 ? 'livro selecionado' : 'livros selecionados'}
              </span>
            </div>
            <div className="text-lg sm:text-xl font-mono font-bold text-emerald-400">
              R$ {totalCuradoria.toFixed(2)}
            </div>
          </div>

          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={() => onConfirmar([], 0)}
              className="flex-1 py-3 px-3 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-bold uppercase hover:bg-slate-100 transition-colors"
            >
              Ignorar
            </button>
            <button
              onClick={() => onConfirmar(selecionados, totalCuradoria)}
              className="flex-[2] py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold uppercase shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <span>Continuar Orçamento</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

