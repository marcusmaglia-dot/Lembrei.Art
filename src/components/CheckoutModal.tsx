import React, { useEffect, useState } from 'react';
import { LivroItem, ConfigParametros, PedidoConfirmado } from '../types';
import { calcularLivroCompleto } from '../utils/calculator';
import { X, CheckCircle2, ArrowRight, Loader2, Sparkles, MapPin, User, Mail, ShieldCheck, RefreshCw } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  livrosCarrinho: LivroItem[];
  curadoriaLivroIds: number[];
  config: ConfigParametros;
  subdominio: string;
  appsScriptUrl: string;
  cupomAplicado?: string;
  valorDescontoCupom?: number;
  defaultEmail?: string;
  defaultNome?: string;
  onEmailChange?: (email: string) => void;
  onFechar: () => void;
  onPedidoConcluido: (dados: PedidoConfirmado) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  livrosCarrinho,
  curadoriaLivroIds,
  config,
  subdominio,
  appsScriptUrl,
  cupomAplicado,
  valorDescontoCupom = 0,
  defaultEmail = '',
  defaultNome = '',
  onEmailChange,
  onFechar,
  onPedidoConcluido,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [nome, setNome] = useState(defaultNome);
  const [endereco, setEndereco] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [aceitaLgpd, setAceitaLgpd] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (!email && defaultEmail) {
      setEmail(defaultEmail);
    }
    if (!nome && defaultNome) {
      setNome(defaultNome);
    }
  }, [isOpen, defaultEmail, defaultNome, email, nome]);

  if (!isOpen) return null;

  const valorPrimeiraCuradoria = config.valor_curadoria_por_livro || 150;
  const percDescontoProgressivo = (config.desconto_progressivo_curadoria || 10) / 100;
  const valorDemaisCuradorias = valorPrimeiraCuradoria * (1 - percDescontoProgressivo);
  const qtdCuradoria = curadoriaLivroIds.length;
  const totalCuradoria = qtdCuradoria > 0 ? valorPrimeiraCuradoria + (qtdCuradoria - 1) * valorDemaisCuradorias : 0;

  // Compute total of books
  let totalLivros = 0;
  const livrosCalculados = livrosCarrinho.map((item) => {
    const calc = calcularLivroCompleto(item.paginas, item.copiasFine, item.copiasPocket, config);
    totalLivros += calc.valorTotalLivro;
    const temCuradoria = curadoriaLivroIds.includes(item.id);
    const indexSelecao = curadoriaLivroIds.indexOf(item.id);
    const valorCuradoriaItem = indexSelecao === 0 ? valorPrimeiraCuradoria : indexSelecao > 0 ? valorDemaisCuradorias : 0;
    return {
      item,
      calc,
      temCuradoria,
      valorCuradoria: valorCuradoriaItem,
    };
  });

  const subtotalSemCupom = totalLivros + totalCuradoria;
  const totalGeral = Math.max(0, subtotalSemCupom - valorDescontoCupom);

  const podeEnviar =
    email.trim().length > 3 &&
    email.includes('@') &&
    nome.trim().length > 2 &&
    endereco.trim().length > 5 &&
    aceitaLgpd;

  const handleFinalizar = async () => {
    if (!podeEnviar || enviando) return;
    setEnviando(true);
    setErro('');

    const orderID = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestamp = new Date().toISOString();

    const payload = {
      orderID,
      timestamp,
      email,
      nome,
      endereco,
      subdominio: subdominio || 'www.lembrei.art',
      origem: window.location.origin,
      valorTotalGeral: totalGeral,
      valorTotalCuradoria: totalCuradoria,
      qtdLivrosComCuradoria: qtdCuradoria,
      cupomAplicado,
      valorDescontoCupom,
      livros: livrosCalculados.map(({ item, calc, temCuradoria, valorCuradoria }) => ({
        id: item.id,
        artista: item.artista,
        livro: item.livro,
        paginas: item.paginas,
        copiasFine: item.copiasFine,
        copiasPocket: item.copiasPocket,
        subtotal: calc.valorTotalLivro,
        temCuradoria,
        valorCuradoria,
        descVolFine: calc.numVolumes > 1 ? `${calc.numVolumes} vol de ${item.paginas} pág` : '1 volume',
        numCapFine: calc.numCapitulos,
        artCountFine: calc.artCount,
        descVolPocket: calc.numVolumes > 1 ? `${calc.numVolumes} vol de ${item.paginas} pág` : '1 volume',
        numCapPocket: calc.numCapitulos,
        artCountPocket: calc.artCount,
      })),
    };

    try {
      if (appsScriptUrl && appsScriptUrl.startsWith('http')) {
        await fetch(appsScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
      }
      onPedidoConcluido(payload);
    } catch (e: any) {
      console.warn('Google Apps Script fetch aviso/fallback:', e);
      onPedidoConcluido(payload);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider border border-indigo-400/30">
                Checkout ArtDB
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {subdominio || 'artdb.com'}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight uppercase mt-1">
              Finalizar Orçamento & Pedido
            </h3>
          </div>

          <button
            onClick={onFechar}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Customer Inputs */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              Dados do Comprador e Entrega
            </h4>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                E-mail para Confirmação <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="input-email"
                  type="email"
                  required
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium text-sm focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-none transition-all"
                  placeholder="seuemail@exemplo.com.br"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (onEmailChange) {
                      onEmailChange(e.target.value);
                    }
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome Completo <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="input-nome"
                  type="text"
                  required
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium text-sm focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-none transition-all"
                  placeholder="Nome do responsável"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Endereço Completo de Entrega <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="input-endereco"
                  type="text"
                  required
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium text-sm focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-200 outline-none transition-all"
                  placeholder="Rua, Número, Complemento, Bairro, Cidade - UF, CEP"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Order Items Breakdown */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Itens no Carrinho ({livrosCarrinho.length})
            </h4>

            <div className="space-y-2">
              {livrosCalculados.map(({ item, calc, temCuradoria, valorCuradoria }) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 text-xs sm:text-sm">
                    <span>
                      {item.artista || item.livro ? `${item.artista || 'Artista'} • ${item.livro || 'Livro'}` : `Projeto #${item.id}`}
                    </span>
                    <span className="font-mono">R$ {(calc.valorTotalLivro + valorCuradoria).toFixed(2)}</span>
                  </div>

                  <div className="text-slate-600 space-y-1 text-[11px]">
                    {item.copiasFine > 0 && (
                      <div>
                        • {item.copiasFine} {item.copiasFine === 1 ? 'cópia' : 'cópias'} | Fine.Art (30x30) CAPA DURA | {calc.numVolumes} {calc.numVolumes === 1 ? 'vol' : 'vols'} com {calc.pagesPerVol} pag, e {calc.comCapitulos ? calc.numCapitulos : 0} cap cada | {calc.artCount} artes = R$ {calc.subtotalFine.toFixed(2)}
                      </div>
                    )}
                    {item.copiasPocket > 0 && (
                      <div>
                        • {item.copiasPocket} {item.copiasPocket === 1 ? 'cópia' : 'cópias'} | Pocket (21x21) CAPA DURA | {calc.numVolumes} {calc.numVolumes === 1 ? 'vol' : 'vols'} com {calc.pagesPerVol} pag, e {calc.comCapitulos ? calc.numCapitulos : 0} cap cada | {calc.artCount} artes = R$ {calc.subtotalPocket.toFixed(2)}
                      </div>
                    )}
                    {temCuradoria && (
                      <div className="text-indigo-600 font-semibold flex items-center gap-1 mt-1">
                        <Sparkles className="w-3 h-3" />
                        Curadoria Especializada inclusa
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Totals Box - High Density Slate Dark Block */}
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2 text-xs">
            <div className="flex justify-between opacity-70">
              <span>Subtotal dos Livros</span>
              <span className="font-mono">R$ {totalLivros.toFixed(2)}</span>
            </div>
            {totalCuradoria > 0 && (
              <div className="flex justify-between text-indigo-300">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  Curadoria Artística ({qtdCuradoria} {qtdCuradoria === 1 ? 'item' : 'itens'})
                </span>
                <span className="font-mono font-bold">+ R$ {totalCuradoria.toFixed(2)}</span>
              </div>
            )}
            {valorDescontoCupom > 0 && (
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Cupom de Desconto ({cupomAplicado})</span>
                <span className="font-mono">- R$ {valorDescontoCupom.toFixed(2)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-800 flex justify-between text-base sm:text-lg font-bold">
              <span>TOTAL</span>
              <span className="text-emerald-400 font-mono">
                R$ {totalGeral.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Termo LGPD */}
          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
            <input
              type="checkbox"
              checked={aceitaLgpd}
              onChange={(e) => setAceitaLgpd(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shrink-0 cursor-pointer"
            />
            <span className="text-[11px] leading-relaxed text-slate-600">
              Concordo com o tratamento dos meus dados pessoais (nome, e-mail e endereço) exclusivamente para processamento, produção e entrega do pedido, em conformidade com a{' '}
              <strong className="text-slate-800 font-semibold">LGPD (Lei nº 13.709/2018)</strong>.
            </span>
          </label>

          {erro && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold">
              {erro}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onFechar}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 font-bold text-xs uppercase transition-colors"
          >
            Voltar
          </button>

          <button
            id="btn-confirmar-pedido"
            onClick={handleFinalizar}
            disabled={!podeEnviar || enviando}
            className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-200/50 transition-all flex items-center gap-2"
          >
            {enviando ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processando...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>CONFIRMAR PEDIDO (R$ {totalGeral.toFixed(2)})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
