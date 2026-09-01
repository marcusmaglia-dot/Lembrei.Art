import React, { useState, useEffect } from 'react';
import { LivroItem, ConfigParametros, PedidoConfirmado } from './types';
import { CONFIG_PADRAO, calcularLivroCompleto, gerarOportunidadesUpsell } from './utils/calculator';
import { Navbar } from './components/Navbar';
import { BookCard } from './components/BookCard';
import { UpsellBanner } from './components/UpsellBanner';
import { CuradoriaModal } from './components/CuradoriaModal';
import { CheckoutModal } from './components/CheckoutModal';
import { InstallerModal } from './components/InstallerModal';
import { ParametersModal } from './components/ParametersModal';
import {
  PlusCircle,
  ShoppingBag,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  HardDriveDownload,
  RotateCcw,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Palette,
} from 'lucide-react';

export default function App() {
  // 1. Initial State from URL params or defaults
  const [subdominio, setSubdominio] = useState<string>('calculadora.lembreiart.com.br');
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>(
    'https://script.google.com/macros/s/AKfycbzCBvHl1HGGrEJFR8suR7MqCtdadQv9W0Qshs4vikde0PZqI2sIntz1cnRCqjDTs5gQPQ/exec'
  );
  const [config, setConfig] = useState<ConfigParametros>(CONFIG_PADRAO);

  const [livros, setLivros] = useState<LivroItem[]>([
    {
      id: 1,
      artista: '',
      livro: '',
      paginas: CONFIG_PADRAO.paginas_minimas_volume_unico || 32,
      copiasFine: 0,
      copiasPocket: 0,
      salvoNoCarrinho: false,
    },
  ]);

  // Modals & Flow State
  const [modalCuradoriaAberto, setModalCuradoriaAberto] = useState(false);
  const [modalCheckoutAberto, setModalCheckoutAberto] = useState(false);
  const [modalInstaladorAberto, setModalInstaladorAberto] = useState(false);
  const [modalParametrosAberto, setModalParametrosAberto] = useState(false);

  const [curadoriaLivroIds, setCuradoriaLivroIds] = useState<number[]>([]);
  const [alerta, setAlerta] = useState<string | null>(null);
  const [pedidoConcluido, setPedidoConcluido] = useState<PedidoConfirmado | null>(null);

  // Check URL parameters for installer mode and subdomain
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sub = params.get('subdomain');
    const isInstall = params.get('install');
    if (sub) {
      setSubdominio(sub);
    }
    if (isInstall === 'true') {
      setModalInstaladorAberto(true);
    }
  }, []);

  // Update a book by index
  const handleAtualizarLivro = (index: number, campos: Partial<LivroItem>) => {
    setLivros((prev) => {
      const novos = [...prev];
      novos[index] = { ...novos[index], ...campos };
      return novos;
    });
  };

  // Add a new book
  const handleAdicionarLivro = () => {
    setLivros((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        artista: '',
        livro: '',
        paginas: config.paginas_minimas_volume_unico || 32,
        copiasFine: 0,
        copiasPocket: 0,
        salvoNoCarrinho: false,
      },
    ]);
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 100);
  };

  // Remove a book
  const handleRemoverLivro = (index: number) => {
    if (livros.length <= 1) return;
    setLivros((prev) => prev.filter((_, i) => i !== index));
  };

  // Toggle cart status for a book
  const handleToggleCarrinho = (index: number) => {
    const livro = livros[index];
    const calc = calcularLivroCompleto(livro.paginas, livro.copiasFine, livro.copiasPocket, config);
    if (calc.valorTotalLivro === 0) {
      dispararAlerta('Selecione pelo menos uma cópia Fine.Art ou Pocket para adicionar ao carrinho.');
      return;
    }
    handleAtualizarLivro(index, { salvoNoCarrinho: !livro.salvoNoCarrinho });
  };

  const dispararAlerta = (msg: string) => {
    setAlerta(msg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setAlerta(null), 8000);
  };

  // Books in cart
  const livrosNoCarrinho = livros.filter((l) => l.salvoNoCarrinho);

  // Total cart calculation
  let valorTotalCarrinho = 0;
  livrosNoCarrinho.forEach((item) => {
    const calc = calcularLivroCompleto(item.paginas, item.copiasFine, item.copiasPocket, config);
    valorTotalCarrinho += calc.valorTotalLivro;
  });

  // Calculate Upsell Opportunities in real time
  const oportunidadesUpsell = gerarOportunidadesUpsell(
    livros,
    config,
    handleAtualizarLivro,
    handleAdicionarLivro
  );

  // Validate and Trigger Checkout Flow
  const iniciarCheckout = () => {
    if (livrosNoCarrinho.length === 0) {
      dispararAlerta('Seu carrinho está vazio. Adicione pelo menos um livro para prosseguir.');
      return;
    }

    // Validate if artist and book name are filled for all items in cart
    const faltamDados = livrosNoCarrinho.some((l) => !l.artista.trim() || !l.livro.trim());
    if (faltamDados) {
      dispararAlerta('Por favor, preencha o Nome do Artista e o Nome do Livro / Ano de todos os itens do carrinho.');
      return;
    }

    // Step 1: Open the Curadoria Popup
    setModalCuradoriaAberto(true);
  };

  // When user confirms or skips curatorship in the popup
  const handleConfirmarCuradoria = (selecionadosIds: number[]) => {
    setCuradoriaLivroIds(selecionadosIds);
    setModalCuradoriaAberto(false);
    // Step 2: Open Customer details checkout modal
    setModalCheckoutAberto(true);
  };

  // Restart Calculator
  const reiniciarCalculadora = () => {
    setLivros([
      {
        id: 1,
        artista: '',
        livro: '',
        paginas: config.paginas_minimas_volume_unico || 32,
        copiasFine: 0,
        copiasPocket: 0,
        salvoNoCarrinho: false,
      },
    ]);
    setCuradoriaLivroIds([]);
    setPedidoConcluido(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans pb-32">
      {/* Navbar */}
      <Navbar
        subdominio={subdominio}
        totalCarrinho={valorTotalCarrinho}
        qtdItensCarrinho={livrosNoCarrinho.length}
        qtdOportunidadesUpsell={oportunidadesUpsell.length}
        onAbrirInstalador={() => setModalInstaladorAberto(true)}
        onAbrirParametros={() => setModalParametrosAberto(true)}
        onAbrirCheckout={iniciarCheckout}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-6">
        {/* Alert Banner if any */}
        {alerta && (
          <div
            onClick={() => setAlerta(null)}
            className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-2xs cursor-pointer animate-fadeIn"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{alerta}</span>
            </div>
            <span className="text-xs text-rose-500 underline shrink-0">Fechar</span>
          </div>
        )}

        {/* View 1: Order Completed Success Screen */}
        {pedidoConcluido ? (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-5 animate-fadeIn my-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-2xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] uppercase tracking-wider border border-emerald-200">
                Pedido Realizado com Sucesso
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 uppercase tracking-tight">
                Orçamento Confirmado!
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm mt-1">
                Enviamos os detalhes e a confirmação para <strong>{pedidoConcluido.email}</strong>.
              </p>
            </div>

            {/* Order Details Report */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 text-left space-y-3.5 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-slate-200 gap-1">
                <div>
                  <span className="font-bold text-slate-500 uppercase text-[10px]">ID do Pedido</span>
                  <div className="font-mono font-bold text-slate-900 text-xs sm:text-sm">{pedidoConcluido.orderID}</div>
                </div>
                <div className="text-slate-500 text-xs font-mono">
                  {new Date(pedidoConcluido.timestamp).toLocaleString('pt-BR')}
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2.5 border-b border-slate-200">
                <div>
                  <strong className="block text-slate-700 font-bold uppercase text-[10px]">Comprador:</strong>
                  <span className="text-slate-800 font-semibold">{pedidoConcluido.nome}</span>
                </div>
                <div>
                  <strong className="block text-slate-700 font-bold uppercase text-[10px]">Endereço de Entrega:</strong>
                  <span className="text-slate-800">{pedidoConcluido.endereco}</span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <strong className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                  Itens do Pedido:
                </strong>
                {pedidoConcluido.livros.map((l, i) => (
                  <div key={i} className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{l.artista} — {l.livro}</span>
                      <span className="font-mono">R$ {(l.subtotal + l.valorCuradoria).toFixed(2)}</span>
                    </div>
                    <div className="text-slate-600 text-[11px] space-y-0.5">
                      {l.copiasFine > 0 && (
                        <div>• {l.copiasFine}x Fine.Art (30x30) em {l.descVolFine} ({l.artCountFine} artes)</div>
                      )}
                      {l.copiasPocket > 0 && (
                        <div>• {l.copiasPocket}x Pocket (21x21) em {l.descVolPocket} ({l.artCountPocket} artes)</div>
                      )}
                      {l.temCuradoria && (
                        <div className="text-indigo-600 font-semibold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          Curadoria Artística Especializada inclusa
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Grand Total */}
              <div className="pt-2.5 border-t border-dashed border-slate-300 flex items-center justify-between text-sm font-bold text-slate-900">
                <span>VALOR TOTAL GERAL:</span>
                <span className="text-xl font-mono font-bold text-emerald-600">
                  R$ {pedidoConcluido.valorTotalGeral.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={reiniciarCalculadora}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Calcular Novo Orçamento</span>
            </button>
          </div>
        ) : (
          /* View 2: Calculator Workspace */
          <div className="space-y-5">
            {/* Top Upsell Banner based on smart suggestions */}
            <UpsellBanner nudges={oportunidadesUpsell} />

            {/* List of Book Cards */}
            <div className="space-y-4">
              {livros.map((item, index) => {
                const nudgesDoLivro = oportunidadesUpsell.filter((n) => n.livroId === item.id);
                return (
                  <BookCard
                    key={item.id}
                    item={item}
                    index={index}
                    config={config}
                    totalLivros={livros.length}
                    nudgesDoLivro={nudgesDoLivro}
                    onAtualizar={handleAtualizarLivro}
                    onRemover={handleRemoverLivro}
                    onToggleCarrinho={handleToggleCarrinho}
                  />
                );
              })}
            </div>

            {/* Add New Book Button */}
            <div className="pt-2 flex justify-center">
              <button
                id="btn-criar-novo-livro"
                onClick={handleAdicionarLivro}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border-2 border-dashed border-indigo-300 text-indigo-600 font-bold text-xs uppercase tracking-wider shadow-2xs hover:border-indigo-500 transition-all flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Adicionar Novo Livro no Orçamento</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Floating Bottom Bar for Checkout - High Density Dark Slate Theme */}
      {!pedidoConcluido && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-4 py-3 shadow-xl">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            {/* Cart Summary */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Carrinho ({livrosNoCarrinho.length} {livrosNoCarrinho.length === 1 ? 'item' : 'itens'})
                </span>
                <div className="text-lg sm:text-xl font-mono font-bold text-white">
                  R$ {valorTotalCarrinho.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Payment Button */}
            <button
              id="btn-flutuante-pagamento"
              onClick={iniciarCheckout}
              disabled={livrosNoCarrinho.length === 0}
              className={`px-5 sm:px-8 py-2.5 sm:py-3 rounded-lg font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-all ${
                livrosNoCarrinho.length === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
              }`}
            >
              <span>PAGAMENTO</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL 1: Curadoria Selection Popup */}
      <CuradoriaModal
        isOpen={modalCuradoriaAberto}
        livrosCarrinho={livrosNoCarrinho}
        config={config}
        onFechar={() => setModalCuradoriaAberto(false)}
        onConfirmar={handleConfirmarCuradoria}
      />

      {/* MODAL 2: Customer Checkout Details & Apps Script Sync */}
      <CheckoutModal
        isOpen={modalCheckoutAberto}
        livrosCarrinho={livrosNoCarrinho}
        curadoriaLivroIds={curadoriaLivroIds}
        config={config}
        subdominio={subdominio}
        appsScriptUrl={appsScriptUrl}
        onFechar={() => setModalCheckoutAberto(false)}
        onPedidoConcluido={(dados) => {
          setModalCheckoutAberto(false);
          setPedidoConcluido(dados);
        }}
      />

      {/* MODAL 3: Drive & Subdomain Installer Wizard */}
      <InstallerModal
        isOpen={modalInstaladorAberto}
        subdominio={subdominio}
        appsScriptUrl={appsScriptUrl}
        onSalvarConfig={(novoSub, novaUrl) => {
          setSubdominio(novoSub);
          setAppsScriptUrl(novaUrl);
        }}
        onFechar={() => setModalInstaladorAberto(false)}
      />

      {/* MODAL 4: Parameters & Rules Editor */}
      <ParametersModal
        isOpen={modalParametrosAberto}
        config={config}
        onSalvar={(novaConfig) => setConfig(novaConfig)}
        onFechar={() => setModalParametrosAberto(false)}
      />
    </div>
  );
}
