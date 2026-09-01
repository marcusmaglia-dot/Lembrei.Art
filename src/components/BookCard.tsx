import React from 'react';
import { LivroItem, ConfigParametros, UpsellNudge } from '../types';
import { calcularLivroCompleto } from '../utils/calculator';
import { Minus, Plus, Sparkles, BookOpen, Trash2, CheckCircle2, ShoppingCart, Info, Award } from 'lucide-react';

interface BookCardProps {
  item: LivroItem;
  index: number;
  config: ConfigParametros;
  totalLivros: number;
  nudgesDoLivro: UpsellNudge[];
  onAtualizar: (index: number, campos: Partial<LivroItem>) => void;
  onRemover: (index: number) => void;
  onToggleCarrinho: (index: number) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  item,
  index,
  config,
  totalLivros,
  nudgesDoLivro,
  onAtualizar,
  onRemover,
  onToggleCarrinho,
}) => {
  const calc = calcularLivroCompleto(item.paginas, item.copiasFine, item.copiasPocket, config);
  const multiplo = config.multiplo_arredondamento || 4;
  const pagMinima = config.paginas_minimas_volume_unico || 32;

  const alterarPaginas = (delta: number) => {
    const novoValor = Math.max(pagMinima, item.paginas + delta * multiplo);
    onAtualizar(index, { paginas: novoValor });
  };

  const alterarCopias = (tipo: 'Fine' | 'Pocket', delta: number) => {
    if (tipo === 'Fine') {
      onAtualizar(index, { copiasFine: Math.max(0, item.copiasFine + delta) });
    } else {
      onAtualizar(index, { copiasPocket: Math.max(0, item.copiasPocket + delta) });
    }
  };

  const tratarInputCopias = (tipo: 'Fine' | 'Pocket', valorStr: string) => {
    const num = parseInt(valorStr.replace(/\D/g, ''), 10) || 0;
    if (tipo === 'Fine') {
      onAtualizar(index, { copiasFine: num });
    } else {
      onAtualizar(index, { copiasPocket: num });
    }
  };

  return (
    <div
      id={`book-card-${index}`}
      className={`relative bg-white rounded-xl border transition-all shadow-xs overflow-hidden ${
        item.salvoNoCarrinho
          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Card Header Top Bar */}
      <div className="bg-slate-50 px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <span className="font-bold text-slate-800 text-xs sm:text-sm uppercase tracking-tight">
            {item.artista || item.livro ? `${item.artista || 'Artista'} • ${item.livro || 'Livro'}` : `Projeto #${index + 1}`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {item.salvoNoCarrinho && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-tight">
              <CheckCircle2 className="w-3.5 h-3.5" />
              No Carrinho
            </span>
          )}
          {totalLivros > 1 && (
            <button
              onClick={() => onRemover(index)}
              className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
              title="Remover este livro"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Inputs: Artista & Livro */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Nome do Artista <span className="text-rose-500">*</span>
            </label>
            <input
              id={`input-artista-${index}`}
              type="text"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold text-sm focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-none transition-all placeholder:text-slate-400"
              placeholder="Ex: Maria Silva"
              value={item.artista}
              onChange={(e) => onAtualizar(index, { artista: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Nome do Livro / Ano <span className="text-rose-500">*</span>
            </label>
            <input
              id={`input-livro-${index}`}
              type="text"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold text-sm focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-none transition-all placeholder:text-slate-400"
              placeholder="Ex: Coleção Memórias 2025"
              value={item.livro}
              onChange={(e) => onAtualizar(index, { livro: e.target.value })}
            />
          </div>
        </div>

        {/* Stepper de Páginas */}
        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Páginas & Imagens
            </span>
            <span className="text-xs text-slate-500 font-mono font-medium">
              MMC: múltiplos de {multiplo}
            </span>
          </div>

          <div className="flex items-center justify-between bg-white rounded-lg border border-slate-300 p-1.5 shadow-2xs">
            <button
              id={`btn-minus-paginas-${index}`}
              onClick={() => alterarPaginas(-1)}
              disabled={item.paginas <= pagMinima}
              className="w-8 h-8 rounded flex items-center justify-center text-indigo-600 hover:bg-indigo-50 disabled:opacity-30 disabled:hover:bg-transparent font-bold transition-colors"
              title={`Diminuir ${multiplo} páginas`}
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="text-center px-2">
              <div className="text-sm sm:text-base font-bold text-slate-900">
                {calc.textoStepper}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {calc.artCount} imagens estimadas • {calc.numVolumes} {calc.numVolumes === 1 ? 'Volume' : 'Volumes'}
              </div>
            </div>

            <button
              id={`btn-plus-paginas-${index}`}
              onClick={() => alterarPaginas(1)}
              className="w-8 h-8 rounded flex items-center justify-center text-indigo-600 hover:bg-indigo-50 font-bold transition-colors"
              title={`Aumentar ${multiplo} páginas`}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Chapter Status Badge */}
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 px-1">
            <span className="flex items-center gap-1">
              {calc.comCapitulos ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                  <Award className="w-3 h-3" />
                  {calc.numCapitulos} Capítulos inclusos
                </span>
              ) : (
                <span className="text-slate-500 text-[11px]">
                  Mínimo de {config.paginas_minimas_capitulos} págs para liberar 3 capítulos
                </span>
              )}
            </span>
            {calc.paginasExtrasGlobal > 0 && (
              <span className="text-indigo-600 font-semibold text-[11px]">
                +{calc.paginasExtrasGlobal} págs extras
                {calc.descontoFinePerc > 0 && ` (${(calc.descontoFinePerc * 100).toFixed(0)}% OFF)`}
              </span>
            )}
          </div>
        </div>

        {/* Product Formats Grid (Fine.Art vs Pocket) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Fine.Art 30x30 */}
          <div
            className={`rounded-xl p-3.5 border transition-all ${
              item.copiasFine > 0
                ? 'bg-indigo-50/40 border-indigo-300 ring-1 ring-indigo-200'
                : 'bg-slate-50/60 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">Fine.Art 30 × 30</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-bold uppercase">
                Premium
              </span>
            </div>

            <div className="my-2 text-center">
              <div className={`text-xl sm:text-2xl font-mono font-bold tracking-tight ${
                item.copiasFine > 0 ? 'text-indigo-700' : 'text-slate-400'
              }`}>
                R$ {calc.subtotalFine.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {item.copiasFine > 0
                  ? `R$ ${calc.precoUnitFine.toFixed(2)} / un (${item.copiasFine} ${item.copiasFine === 1 ? 'cópia' : 'cópias'})`
                  : `R$ ${calc.precoUnitFineBruto.toFixed(2)} un`}
              </div>
            </div>

            {/* Counter */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              <button
                onClick={() => alterarCopias('Fine', -1)}
                disabled={item.copiasFine <= 0}
                className="w-8 h-8 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-all shadow-2xs"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="w-14 py-1 text-center font-mono font-bold text-base bg-white border border-slate-300 rounded text-slate-900 focus:border-indigo-600 outline-none"
                value={item.copiasFine}
                onChange={(e) => tratarInputCopias('Fine', e.target.value)}
              />
              <button
                onClick={() => alterarCopias('Fine', 1)}
                className="w-8 h-8 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-all shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pocket 21x21 */}
          <div
            className={`rounded-xl p-3.5 border transition-all ${
              item.copiasPocket > 0
                ? 'bg-amber-50/40 border-amber-300 ring-1 ring-amber-200'
                : 'bg-slate-50/60 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">Pocket 21 × 21</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-bold uppercase">
                Prático
              </span>
            </div>

            <div className="my-2 text-center">
              <div className={`text-xl sm:text-2xl font-mono font-bold tracking-tight ${
                item.copiasPocket > 0 ? 'text-amber-700' : 'text-slate-400'
              }`}>
                R$ {calc.subtotalPocket.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {item.copiasPocket > 0
                  ? `R$ ${calc.precoUnitPocket.toFixed(2)} / un (${item.copiasPocket} ${item.copiasPocket === 1 ? 'cópia' : 'cópias'})`
                  : `R$ ${calc.precoUnitPocketBruto.toFixed(2)} un`}
              </div>
            </div>

            {/* Counter */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              <button
                onClick={() => alterarCopias('Pocket', -1)}
                disabled={item.copiasPocket <= 0}
                className="w-8 h-8 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-all shadow-2xs"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="w-14 py-1 text-center font-mono font-bold text-base bg-white border border-slate-300 rounded text-slate-900 focus:border-amber-600 outline-none"
                value={item.copiasPocket}
                onChange={(e) => tratarInputCopias('Pocket', e.target.value)}
              />
              <button
                onClick={() => alterarCopias('Pocket', 1)}
                className="w-8 h-8 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-all shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Real-Time Direct Upsell Nudges for This Book */}
        {nudgesDoLivro.length > 0 && (
          <div className="space-y-2 pt-1">
            {nudgesDoLivro.map((nudge) => (
              <div
                key={nudge.id}
                className="border-2 border-dashed border-indigo-100 rounded-lg p-3 bg-indigo-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded bg-indigo-600 text-white shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{nudge.titulo}</div>
                    <div className="text-xs text-slate-600 font-medium">
                      {nudge.descricao}
                    </div>
                  </div>
                </div>

                <button
                  onClick={nudge.aplicar}
                  className="shrink-0 bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-xs font-bold py-1.5 px-3 rounded uppercase transition-colors"
                >
                  <span>{nudge.acaoTexto}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Spec Summary */}
        {(item.copiasFine > 0 || item.copiasPocket > 0) && (
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
            <div className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              Resumo do Projeto:
            </div>
            {item.copiasFine > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                <span>
                  <strong>{item.copiasFine}x</strong> Fine.Art (30x30) • {calc.numVolumes} {calc.numVolumes === 1 ? 'vol' : 'vols'} ({calc.artCount} artes)
                  {calc.comCapitulos && ` • ${calc.numCapitulos} capítulos`}
                </span>
              </div>
            )}
            {item.copiasPocket > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>
                  <strong>{item.copiasPocket}x</strong> Pocket (21x21) • {calc.numVolumes} {calc.numVolumes === 1 ? 'vol' : 'vols'} ({calc.artCount} artes)
                  {calc.comCapitulos && ` • ${calc.numCapitulos} capítulos`}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Card Footer: Subtotal & Cart Action */}
        <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Subtotal do Livro
            </span>
            <div className="text-xl sm:text-2xl font-mono font-bold text-slate-900">
              R$ {calc.valorTotalLivro.toFixed(2)}
            </div>
          </div>

          <button
            id={`btn-cart-${index}`}
            onClick={() => onToggleCarrinho(index)}
            disabled={calc.valorTotalLivro === 0}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-all ${
              calc.valorTotalLivro === 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                : item.salvoNoCarrinho
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>
              {calc.valorTotalLivro === 0
                ? 'Selecione cópias'
                : item.salvoNoCarrinho
                ? 'Remover do Carrinho'
                : 'Adicionar ao Carrinho'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
