import React, { useState } from 'react';
import { 
  CheckCircle2, X, Check, Filter, ArrowUpRight, ArrowDownLeft, FileText,
  Camera, FileUp, Globe, Mic, Search, DollarSign, Upload, ShieldCheck, Sparkles, Ticket
} from 'lucide-react';
import { Receipt, ReceiptStatus, PatientProfile } from '../types';

interface ReceiptsViewProps {
  receipts: Receipt[];
  setReceipts: React.Dispatch<React.SetStateAction<Receipt[]>>;
  searchQuery: string;
  onOpenAddModal?: () => void;
  isFilterModalOpen?: boolean;
  setIsFilterModalOpen?: (open: boolean) => void;
  filterStatus?: 'todos' | ReceiptStatus;
  setFilterStatus?: (status: 'todos' | ReceiptStatus) => void;
  filterType?: 'todos' | 'credito' | 'debito';
  setFilterType?: (type: 'todos' | 'credito' | 'debito') => void;
  onOpenPatientProfile?: (patientName: string) => void;
  patientProfiles?: PatientProfile[];
}

export const ReceiptsView: React.FC<ReceiptsViewProps> = ({
  receipts,
  setReceipts,
  searchQuery,
  isFilterModalOpen: externalFilterOpen,
  setIsFilterModalOpen: externalSetFilterOpen,
  filterStatus: externalFilterStatus,
  setFilterStatus: externalSetFilterStatus,
  filterType: externalFilterType,
  setFilterType: externalSetFilterType,
  onOpenPatientProfile,
  patientProfiles = [],
}) => {
  const [showRawMemo, setShowRawMemo] = useState(true);
  const [internalFilterStatus, setInternalFilterStatus] = useState<'todos' | ReceiptStatus>('todos');
  const [internalFilterType, setInternalFilterType] = useState<'todos' | 'credito' | 'debito'>('todos');
  const [filterOnlyWithMemo, setFilterOnlyWithMemo] = useState(false);

  // Modal Comprovante Fullscreen
  const [selectedReceiptForComprovante, setSelectedReceiptForComprovante] = useState<Receipt | null>(null);
  const [activeComprovanteAction, setActiveComprovanteAction] = useState<'none' | 'camera' | 'upload' | 'drive' | 'mic' | 'search'>('none');
  const [searchDocQuery, setSearchDocQuery] = useState('');
  const [isVoiceListening, setIsVoiceListening] = useState(false);

  // Sync external vs internal filters
  const filterStatus = externalFilterStatus !== undefined ? externalFilterStatus : internalFilterStatus;
  const setFilterStatus = externalSetFilterStatus || setInternalFilterStatus;

  const filterType = externalFilterType !== undefined ? externalFilterType : internalFilterType;
  const setFilterType = externalSetFilterType || setInternalFilterType;

  // Internal state if external is not provided
  const [internalFilterOpen, setInternalFilterOpen] = useState(false);
  const isFilterModalOpen = externalFilterOpen !== undefined ? externalFilterOpen : internalFilterOpen;
  const setIsFilterModalOpen = externalSetFilterOpen || setInternalFilterOpen;

  const toggleReceiptStatus = (id: number) => {
    setReceipts(receipts.map(r => {
      if (r.id === id) {
        const nextStatus: ReceiptStatus = 
          r.status === 'pendente' ? 'validado' : 
          r.status === 'validado' ? 'rejeitado' : 'pendente';
        return { ...r, status: nextStatus };
      }
      return r;
    }));
  };

  const handleToggleAll = () => {
    const hasPendente = receipts.some(r => r.status === 'pendente');
    setReceipts(receipts.map(r => ({
      ...r,
      status: hasPendente ? 'validado' : 'pendente'
    })));
  };

  const filteredReceipts = receipts.filter(r => {
    const matchesSearch = 
      r.cleanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.memo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.valor.toString().includes(searchQuery);
    
    if (filterOnlyWithMemo && (!r.memo || r.memo.trim() === '')) return false;

    if (filterType !== 'todos' && r.tipo !== filterType) return false;

    if (filterStatus === 'todos') return matchesSearch;
    return matchesSearch && r.status === filterStatus;
  });

  const totalCreditoValidado = receipts
    .filter(r => r.tipo === 'credito' && r.status === 'validado')
    .reduce((acc, r) => acc + r.valor, 0);

  const totalDebitoPendente = receipts
    .filter(r => r.tipo === 'debito' && r.status === 'pendente')
    .reduce((acc, r) => acc + r.valor, 0);

  const getValueDisplay = (r: Receipt) => {
    const formatted = r.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    if (r.tipo === 'debito') {
      return `-${formatted}`;
    }
    return formatted;
  };

  const getValueColorClass = (r: Receipt) => {
    if (r.status === 'rejeitado') {
      return 'text-gray-400 line-through';
    }

    if (r.tipo === 'debito') {
      if (r.status === 'pendente') {
        return 'text-red-600 font-black';
      }
      return 'text-gray-400 font-bold';
    } else {
      const lineThrough = r.dispensadoDocFiscal ? 'line-through decoration-2' : '';
      if (r.status === 'pendente') {
        return `text-[#00BFFF] font-black ${lineThrough}`;
      }
      return `text-slate-800 font-black ${lineThrough}`;
    }
  };

  // IGNORAR / Marca sem documento fiscal e retorna
  const handleIgnorarDoc = (receiptId: number) => {
    setReceipts(receipts.map(r => r.id === receiptId ? { ...r, dispensadoDocFiscal: true, docVinculado: false } : r));
    setSelectedReceiptForComprovante(null);
    setActiveComprovanteAction('none');
  };

  // VINCULAR / Associa documento fiscal e retorna
  const handleLinkDoc = (receiptId: number) => {
    setReceipts(receipts.map(r => r.id === receiptId ? { ...r, docVinculado: true, dispensadoDocFiscal: false } : r));
    setSelectedReceiptForComprovante(null);
    setActiveComprovanteAction('none');
  };

  // RELATÓRIO DE TICKETS DOS CLIENTES ATIVOS
  let totalPositiveTickets = 0;
  let totalPositiveValue = 0;
  let totalNegativeTickets = 0;
  let totalNegativeValue = 0;

  patientProfiles.forEach(p => {
    const ticketCount = (p.creditSessionsCount || 0) - (p.debtSessionsCount || 0);
    const value = (p.sessionFee || 0) * ticketCount;
    if (ticketCount > 0) {
      totalPositiveTickets += ticketCount;
      totalPositiveValue += value;
    } else if (ticketCount < 0) {
      totalNegativeTickets += Math.abs(ticketCount);
      totalNegativeValue += Math.abs(value);
    }
  });

  return (
    <div className="h-full pb-36 overflow-y-auto px-4 pt-2 select-none relative bg-slate-100">

      {/* RELATÓRIO DE TICKETS - CLIENTES ATIVOS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 mb-3 shadow-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <span className="text-[10px] font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Ticket size={15} className="text-[#6B21A8]" />
            <span>Relatório de Tickets • Clientes Ativos ({patientProfiles.length})</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-center">
          {/* TICKETS POSITIVOS */}
          <div className="bg-emerald-50/80 border border-emerald-200 p-2.5 rounded-xl">
            <span className="text-[9px] font-black uppercase text-emerald-800 block">
              Tickets Positivos ({totalPositiveTickets})
            </span>
            <span className="text-sm font-black text-emerald-700 font-mono block mt-0.5">
              R$ {totalPositiveValue.toLocaleString('pt-BR')}
            </span>
          </div>

          {/* TICKETS NEGATIVOS */}
          <div className="bg-rose-50/80 border border-rose-200 p-2.5 rounded-xl">
            <span className="text-[9px] font-black uppercase text-rose-800 block">
              Tickets Negativos (-{totalNegativeTickets})
            </span>
            <span className="text-sm font-black text-red-600 font-mono block mt-0.5">
              R$ -{totalNegativeValue.toLocaleString('pt-BR')}
            </span>
          </div>
        </div>
      </div>

      {/* RESUMO FINANCEIRO EM BARRINHA CLEAN */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-white/80 border border-purple-200 p-3 rounded-2xl flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[9px] font-black uppercase text-[#6B21A8] block">Receitas Validadas</span>
            <span className="text-sm font-black text-slate-800">
              {totalCreditoValidado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          </div>
          <ArrowUpRight size={18} className="text-[#00BFFF]" />
        </div>

        <div className="bg-white/80 border border-rose-200 p-3 rounded-2xl flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[9px] font-black uppercase text-rose-800 block">Débitos Pendentes</span>
            <span className="text-sm font-black text-red-600">
              -{totalDebitoPendente.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          </div>
          <ArrowDownLeft size={18} className="text-red-500" />
        </div>
      </div>

      {/* LISTA FINANCEIRA EM CARDS (LEVE MOLDURA AZUL CLARO SE PENDENTE) */}
      <div className="space-y-2.5">
        {filteredReceipts.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-gray-400 text-xs font-bold shadow-xs">
            Nenhum lançamento encontrado no Financeiro.
          </div>
        ) : (
          filteredReceipts.map(r => {
            const isPending = r.status === 'pendente';
            return (
              <div 
                key={r.id} 
                onClick={() => toggleReceiptStatus(r.id)}
                className={`bg-white rounded-2xl p-3.5 transition-all flex items-center justify-between gap-3 cursor-pointer select-none active:scale-[0.99] shadow-xs border ${
                  isPending 
                    ? 'border-sky-300 ring-1 ring-sky-200/60 hover:border-sky-400' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* ESQUERDA: IDENTIFICAÇÃO DO LANÇAMENTO SEM ÍCONE ARROW NEM TEXTO DEBITO/CREDITO */}
                <div className="min-w-0 flex-1">
                  {/* NOME ATÉ O FIM DA LINHA */}
                  <div className="w-full">
                    <span 
                      onClick={(e) => {
                        if (onOpenPatientProfile && r.cleanName) {
                          e.stopPropagation();
                          onOpenPatientProfile(r.cleanName);
                        }
                      }}
                      className="font-black text-xs text-gray-900 block truncate hover:text-purple-700 hover:underline cursor-pointer transition"
                      title="Clique para abrir a ficha do cadastro"
                    >
                      {r.cleanName}
                    </span>
                  </div>

                  {/* MEMO SEMPRE ABAIXO DA LINHA DO NOME COM A PALAVRA EXTRATO: */}
                  {r.memo && (
                    <span className="text-[10px] font-mono text-gray-500 block truncate mt-0.5">
                      EXTRATO: {r.memo}
                    </span>
                  )}

                  {/* DATA E MÉTODO CONCATENADOS E SEPARADOS POR VÍRGULA */}
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold mt-0.5">
                    <span>{r.date ? `${r.date}, ${r.metodo}` : r.metodo}</span>
                  </div>
                </div>

                {/* DIREITA: VALOR FORMATADO E BOTÃO COMPROVANTE + VALIDAR */}
                <div className="flex items-center gap-2.5 shrink-0 text-right">
                  <div className="flex flex-col items-end">
                    <span className={`text-sm tracking-tight ${getValueColorClass(r)}`}>
                      {getValueDisplay(r)}
                    </span>

                    {/* BOTÃO COMPROVANTE (ABRE TELA CHEIA) */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedReceiptForComprovante(r);
                        setActiveComprovanteAction('none');
                      }}
                      className={`text-[9px] font-black uppercase px-2 py-0.5 rounded mt-0.5 transition shadow-2xs ${
                        r.docVinculado
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700 font-black'
                          : r.dispensadoDocFiscal 
                          ? 'bg-purple-100 text-[#6B21A8] border border-purple-200 line-through' 
                          : 'bg-[#6B21A8] text-white hover:bg-[#581c87]'
                      }`}
                      title="Gerenciar Comprovante Fiscal"
                    >
                      COMPROVANTE
                    </button>
                  </div>

                  {/* BADGE / BOTÃO DE STATUS DA VALIDAÇÃO */}
                  <div className="shrink-0">
                    {r.status === 'validado' ? (
                      <div className="bg-emerald-100 text-emerald-700 p-1.5 rounded-full" title="Validado (Clique para rejeitar)">
                        <CheckCircle2 size={20} className="fill-emerald-600 text-white" />
                      </div>
                    ) : r.status === 'rejeitado' ? (
                      <div className="bg-gray-200 text-gray-500 p-1.5 rounded-full" title="Rejeitado (Clique para pendente)">
                        <X size={18} />
                      </div>
                    ) : (
                      <div className="bg-amber-100 text-amber-700 text-[9px] font-black uppercase px-2 py-1 rounded-lg border border-amber-300" title="Pendente (Clique para validar)">
                        Pendente
                      </div>
                    )}
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* BOTAO MARCAR / DESMARCAR TODOS NO RODAPÉ */}
      <div className="flex flex-col items-center mt-5 gap-2 pb-12">
        <span className="text-[#00BFFF] font-black text-xs uppercase tracking-tight">
          Marcar / Desmarcar Todos Validados
        </span>
        <button 
          onClick={handleToggleAll}
          className="bg-[#00BFFF] p-3 rounded-full text-white shadow-lg active:scale-95 transition hover:bg-[#009ce0]"
          title="Alternar validação de todos os lançamentos"
        >
          <Check size={24} strokeWidth={3.5} />
        </button>
      </div>

      {/* MODAL DE FILTROS DO FINANCEIRO */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-4 animate-fade-in backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-5 border-2 border-purple-200 animate-slide-up">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 text-[#6B21A8] font-black text-sm uppercase">
                <Filter size={18} /> Filtros do Financeiro
              </div>
              <button 
                onClick={() => setIsFilterModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xs p-1"
              >
                ✕
              </button>
            </div>

            {/* SELEÇÃO DE STATUS */}
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-gray-400 block">Status do Lançamento</span>
              <div className="grid grid-cols-3 gap-2">
                {(['todos', 'pendente', 'validado'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`py-2.5 rounded-2xl text-xs font-black uppercase transition-all ${
                      filterStatus === st 
                        ? 'bg-[#6B21A8] text-white shadow-md' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* SELEÇÃO DE OPERAÇÃO */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="text-[10px] font-black uppercase text-gray-400 block">Operação (Receitas / Despesas)</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setFilterType('todos')}
                  className={`py-2.5 rounded-2xl text-xs font-black uppercase transition-all ${
                    filterType === 'todos' ? 'bg-[#6B21A8] text-white shadow-md' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Todos
                </button>
                <button
                  onClick={() => setFilterType('credito')}
                  className={`py-2.5 rounded-2xl text-xs font-black uppercase transition-all ${
                    filterType === 'credito' ? 'bg-emerald-600 text-white shadow-md' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Receitas
                </button>
                <button
                  onClick={() => setFilterType('debito')}
                  className={`py-2.5 rounded-2xl text-xs font-black uppercase transition-all ${
                    filterType === 'debito' ? 'bg-rose-600 text-white shadow-md' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Despesas
                </button>
              </div>
            </div>

            {/* OPÇÕES DE MEMO */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="text-[10px] font-black uppercase text-gray-400 block">Opções de EXTRATO Bancário</span>
              
              <div className="space-y-2">
                <label className="flex items-center justify-between p-3 bg-purple-50 rounded-2xl cursor-pointer">
                  <span className="text-xs font-bold text-[#6B21A8]">Exibir EXTRATO nas linhas</span>
                  <input 
                    type="checkbox" 
                    checked={showRawMemo} 
                    onChange={(e) => setShowRawMemo(e.target.checked)}
                    className="w-5 h-5 accent-[#6B21A8] rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-purple-50 rounded-2xl cursor-pointer">
                  <span className="text-xs font-bold text-[#6B21A8]">Filtrar apenas com EXTRATO bancário</span>
                  <input 
                    type="checkbox" 
                    checked={filterOnlyWithMemo} 
                    onChange={(e) => setFilterOnlyWithMemo(e.target.checked)}
                    className="w-5 h-5 accent-[#6B21A8] rounded"
                  />
                </label>
              </div>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => setIsFilterModalOpen(false)}
                className="w-full bg-[#00BFFF] text-white py-3 rounded-full font-black text-xs uppercase shadow-md active:scale-95 transition"
              >
                Aplicar Filtros
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TELA CHEIA DO COMPROVANTE FISCAL --- */}
      {selectedReceiptForComprovante && (
        <div className="fixed inset-0 bg-slate-900/85 backdrop-blur-md z-50 flex flex-col justify-between p-0 overflow-hidden animate-fade-in text-left">
          <div className="bg-white min-h-full w-full max-w-md mx-auto flex flex-col justify-between shadow-2xl relative">
            
            {/* TOP BAR COMPROVANTE */}
            <div className="bg-[#6B21A8] text-white p-4 px-5 flex items-center justify-between sticky top-0 z-20 shadow-md">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setSelectedReceiptForComprovante(null)}
                  className="p-1 hover:bg-white/20 rounded-full transition"
                >
                  <X size={22} />
                </button>
                <div>
                  <h2 className="font-black text-sm uppercase tracking-wide">Comprovante Fiscal</h2>
                  <span className="text-[10px] text-purple-200 font-bold block truncate max-w-[200px]">
                    {selectedReceiptForComprovante.cleanName}
                  </span>
                </div>
              </div>

              <span className="bg-[#00BFFF] text-white font-black text-xs px-3 py-1 rounded-full shadow-xs">
                {selectedReceiptForComprovante.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>

            {/* CORPO DO COMPROVANTE MODAL */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              
              {/* FILTROS E PARÂMETROS DO COMPROVANTE */}
              <div className="bg-purple-50 p-3.5 rounded-2xl border border-purple-200 space-y-2">
                <span className="text-[10px] font-black uppercase text-[#6B21A8] block">
                  Filtrar Documentos Existentes
                </span>
                <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-purple-200">
                  <Search size={16} className="text-gray-400" />
                  <input 
                    type="text"
                    value={searchDocQuery}
                    onChange={(e) => setSearchDocQuery(e.target.value)}
                    placeholder="Buscar por Nota Fiscal, CNPJ ou Nome..."
                    className="w-full text-xs font-bold text-slate-800 outline-none"
                  />
                </div>
              </div>

              {/* TELA DE AÇÃO ATIVA BASEADA NO ÍCONE SELECIONADO NA BARRA FIXA ABAIXO */}
              {activeComprovanteAction === 'camera' && (
                <div className="bg-slate-900 text-white p-5 rounded-3xl text-center space-y-3 animate-fade-in">
                  <div className="w-16 h-16 mx-auto rounded-full bg-purple-600/30 flex items-center justify-center text-purple-300 border-2 border-purple-500">
                    <Camera size={32} />
                  </div>
                  <h3 className="font-black text-xs uppercase">Captura de Documento via Câmera</h3>
                  <p className="text-[10px] text-gray-300">Posicione o recibo ou nota fiscal no centro do enquadramento.</p>
                  <button 
                    onClick={() => {
                      handleLinkDoc(selectedReceiptForComprovante.id);
                    }}
                    className="bg-[#00BFFF] text-white px-5 py-2.5 rounded-full font-black text-xs uppercase shadow-md active:scale-95 transition"
                  >
                    Capturar Foto
                  </button>
                </div>
              )}

              {activeComprovanteAction === 'upload' && (
                <div className="bg-purple-50 p-5 rounded-3xl border-2 border-dashed border-purple-300 text-center space-y-3 animate-fade-in">
                  <FileUp size={36} className="mx-auto text-[#6B21A8]" />
                  <h3 className="font-black text-xs uppercase text-[#6B21A8]">Upload de Arquivo (PDF / Imagem)</h3>
                  <div className="text-[9px] font-mono bg-white p-2 rounded-xl text-gray-600 border border-purple-200 text-left">
                    JSON Processo: {JSON.stringify({
                      transactionId: selectedReceiptForComprovante.id,
                      cleanName: selectedReceiptForComprovante.cleanName,
                      valor: selectedReceiptForComprovante.valor,
                      timestamp: new Date().toISOString()
                    }, null, 2)}
                  </div>
                  <button 
                    onClick={() => {
                      handleLinkDoc(selectedReceiptForComprovante.id);
                    }}
                    className="bg-[#6B21A8] text-white px-5 py-2.5 rounded-full font-black text-xs uppercase shadow-md active:scale-95 transition"
                  >
                    Confirmar Envio
                  </button>
                </div>
              )}

              {activeComprovanteAction === 'drive' && (
                <div className="bg-sky-50 p-5 rounded-3xl border border-sky-200 text-center space-y-3 animate-fade-in">
                  <Globe size={36} className="mx-auto text-[#00BFFF]" />
                  <h3 className="font-black text-xs uppercase text-sky-900">Integração Google Drive</h3>
                  <p className="text-[10px] text-sky-800">Selecione uma pasta ou arquivo do seu Google Drive compartilhado.</p>
                  <button 
                    onClick={() => {
                      handleLinkDoc(selectedReceiptForComprovante.id);
                    }}
                    className="bg-[#00BFFF] text-white px-5 py-2.5 rounded-full font-black text-xs uppercase shadow-md active:scale-95 transition"
                  >
                    Vincular do Google Drive
                  </button>
                </div>
              )}

              {activeComprovanteAction === 'mic' && (
                <div className="bg-indigo-50 p-5 rounded-3xl border border-indigo-200 text-center space-y-3 animate-fade-in">
                  <div className="w-14 h-14 mx-auto rounded-full bg-indigo-600 text-white flex items-center justify-center animate-pulse">
                    <Mic size={28} />
                  </div>
                  <h3 className="font-black text-xs uppercase text-indigo-900">Pesquisa e Seleção Inteligente com IA</h3>
                  <p className="text-[10px] text-indigo-800">Fale a instrução para a IAra encontrar o documento fiscal (Ex: "Anexar recibo da consulta de ontem").</p>
                  <button 
                    onClick={() => {
                      handleLinkDoc(selectedReceiptForComprovante.id);
                    }}
                    className="bg-indigo-700 text-white px-5 py-2.5 rounded-full font-black text-xs uppercase shadow-md active:scale-95 transition"
                  >
                    Concluir Comando de Voz
                  </button>
                </div>
              )}

              {/* LISTA DE DOCUMENTOS ENCONTRADOS / VINCULADOS */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-black uppercase text-gray-400 block">
                  Documentos Disponíveis para o Lançamento
                </span>

                <div className="border-2 border-purple-100 rounded-2xl p-3 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText size={18} className="text-[#6B21A8]" />
                      <div>
                        <span className="text-xs font-black text-slate-800 block">NF-e_2026_0722_984.pdf</span>
                        <span className="text-[9px] text-gray-400 font-bold">Importado via Extrato • 22/07/2026</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleLinkDoc(selectedReceiptForComprovante.id)}
                      className="bg-emerald-600 text-white text-[9px] font-black uppercase px-3 py-1 rounded-full shadow-xs"
                    >
                      Vincular
                    </button>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-2xl p-3 bg-gray-50 opacity-80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-gray-400" />
                    <div>
                      <span className="text-xs font-black text-gray-700 block">Comprovante_PIX_Bradesco.jpg</span>
                      <span className="text-[9px] text-gray-400 font-bold">Galeria Local • 21/07/2026</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleLinkDoc(selectedReceiptForComprovante.id)}
                    className="bg-[#00BFFF] text-white text-[9px] font-black uppercase px-3 py-1 rounded-full shadow-xs"
                  >
                    Vincular
                  </button>
                </div>
              </div>

            </div>

            {/* ABA DE BOTÕES FIXOS DA TELA COMPROVANTE (6 ÍCONES: IGNORAR; CÂMERA; UPLOAD; DRIVE; MICROFONE; LUPA) */}
            <div className="bg-white p-3 border-t border-purple-200 flex items-center justify-around gap-1 sticky bottom-0 z-20 shadow-2xl">
              
              {/* 1. IGNORAR ("X" Marca "sem documento fiscal" e retorna) */}
              <button 
                onClick={() => handleIgnorarDoc(selectedReceiptForComprovante.id)}
                className="p-3 bg-rose-100 text-rose-800 rounded-2xl hover:bg-rose-200 transition active:scale-95"
                title="Ignorar / Sem Doc Fiscal"
              >
                <X size={20} strokeWidth={3} />
              </button>

              {/* 2. CÂMERA */}
              <button 
                onClick={() => setActiveComprovanteAction(activeComprovanteAction === 'camera' ? 'none' : 'camera')}
                className={`p-3 rounded-2xl transition active:scale-95 ${
                  activeComprovanteAction === 'camera' ? 'bg-[#6B21A8] text-white' : 'bg-purple-100 text-[#6B21A8]'
                }`}
                title="Câmera"
              >
                <Camera size={20} />
              </button>

              {/* 3. UPLOAD */}
              <button 
                onClick={() => setActiveComprovanteAction(activeComprovanteAction === 'upload' ? 'none' : 'upload')}
                className={`p-3 rounded-2xl transition active:scale-95 ${
                  activeComprovanteAction === 'upload' ? 'bg-[#6B21A8] text-white' : 'bg-purple-100 text-[#6B21A8]'
                }`}
                title="Upload de Arquivo"
              >
                <FileUp size={20} />
              </button>

              {/* 4. DRIVE */}
              <button 
                onClick={() => setActiveComprovanteAction(activeComprovanteAction === 'drive' ? 'none' : 'drive')}
                className={`p-3 rounded-2xl transition active:scale-95 ${
                  activeComprovanteAction === 'drive' ? 'bg-[#00BFFF] text-white' : 'bg-sky-100 text-[#00BFFF]'
                }`}
                title="Google Drive"
              >
                <Globe size={20} />
              </button>

              {/* 5. MICROFONE */}
              <button 
                onClick={() => setActiveComprovanteAction(activeComprovanteAction === 'mic' ? 'none' : 'mic')}
                className={`p-3 rounded-2xl transition active:scale-95 ${
                  activeComprovanteAction === 'mic' ? 'bg-indigo-700 text-white' : 'bg-indigo-100 text-indigo-800'
                }`}
                title="Comando de Voz / IA"
              >
                <Mic size={20} />
              </button>

              {/* 6. LUPA */}
              <button 
                onClick={() => setActiveComprovanteAction(activeComprovanteAction === 'search' ? 'none' : 'search')}
                className={`p-3 rounded-2xl transition active:scale-95 ${
                  activeComprovanteAction === 'search' ? 'bg-[#6B21A8] text-white' : 'bg-purple-100 text-[#6B21A8]'
                }`}
                title="Lupa / Filtrar"
              >
                <Search size={20} />
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
