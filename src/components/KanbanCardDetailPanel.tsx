import React, { useEffect, useRef, useState } from 'react';
import { PedidoConfirmado, KanbanStage } from '../types';
import {
  X,
  Calendar,
  ExternalLink,
  DollarSign,
  BookOpen,
  MapPin,
  Tag,
  StickyNote,
  Sparkles,
  Plus,
  Trash2,
  History,
  Palette,
  Smile,
} from 'lucide-react';
import { DeleteConfirmDialog, ColorPickerDialog, EmojiPickerDialog } from './ItemDialogs';

interface KanbanCardDetailPanelProps {
  pedido: PedidoConfirmado;
  etapas?: KanbanStage[];
  onClose: () => void;
  onIrParaCalendario: () => void;
  onIrParaFinanceiro: () => void;
  onDeletarPedido?: (orderID: string) => void;
  onQualificarPedido?: (orderID: string, qual: { cor?: string; emoji?: string }) => void;
  onAtualizarDatasPedido?: (orderID: string, datas: { etapaDatas?: { etapa: string; data: string }[]; dataLivre?: string; pixChaveUnica?: string }) => void;
}

export const KanbanCardDetailPanel: React.FC<KanbanCardDetailPanelProps> = ({
  pedido,
  etapas = [],
  onClose,
  onIrParaCalendario,
  onIrParaFinanceiro,
  onDeletarPedido,
  onQualificarPedido,
  onAtualizarDatasPedido,
}) => {
  const dataInicial = new Date(pedido.updatedAt || pedido.timestamp).toISOString().slice(0, 10);
  const [dataEntrega, setDataEntrega] = useState(dataInicial);
  const [dataLivre, setDataLivre] = useState(pedido.dataLivre || '');
  const [pixChaveUnica, setPixChaveUnica] = useState(pedido.pixChaveUnica || '');
  const pixDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPixChaveUnica(pedido.pixChaveUnica || '');
  }, [pedido.orderID, pedido.pixChaveUnica]);

  useEffect(() => {
    return () => {
      if (pixDebounceRef.current) clearTimeout(pixDebounceRef.current);
    };
  }, []);
  const [etapaDatas, setEtapaDatas] = useState<{ etapa: string; data: string }[]>(
    pedido.etapaDatas || [{ etapa: pedido.etapaKanban || 'Orçamento', data: dataInicial }]
  );
  const [novaEtapaData, setNovaEtapaData] = useState(pedido.etapaKanban || 'Orçamento');
  const [novaDataValor, setNovaDataValor] = useState(dataInicial);
  const [mostrarEvolucao, setMostrarEvolucao] = useState(false);
  const [notas, setNotas] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showColorDialog, setShowColorDialog] = useState(false);
  const [showEmojiDialog, setShowEmojiDialog] = useState(false);

  const historico = pedido.historicoEvolucao?.length
    ? pedido.historicoEvolucao
    : [
      {
        etapa: pedido.etapaKanban || 'Carrinho',
        timestamp: pedido.timestamp,
        actor: 'system',
      },
    ];

  const replicarGoogleCalendar = () => {
    const ymd = dataEntrega.replace(/-/g, '');
    const titulo = encodeURIComponent(`[Lembrei.Art] Entrega ${pedido.orderID} - ${pedido.nome}`);
    const detalhes = encodeURIComponent(
      `Etapa: ${pedido.etapaKanban || 'Orçamento'}\nValor: R$ ${pedido.valorTotalGeral.toFixed(2)}\nE-mail: ${pedido.email}\nNotas: ${notas || '-'}`
    );
    window.open(
      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titulo}&dates=${ymd}/${ymd}&details=${detalhes}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <aside className="fixed inset-0 z-40 md:sticky md:top-0 md:inset-auto md:z-auto w-full md:w-[420px] lg:w-[460px] shrink-0 bg-white md:rounded-2xl border border-slate-200 shadow-lg md:shadow-xs flex flex-col h-screen md:h-screen overflow-hidden">
      {/* Header */}
      <div
        className="p-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70"
        style={pedido.cor ? { borderTop: `4px solid ${pedido.cor}` } : undefined}
      >
        <div>
          <div className="flex items-center gap-1.5">
            {pedido.emoji && <span className="text-base leading-none">{pedido.emoji}</span>}
            <span className="font-mono text-xs font-bold text-indigo-600">{pedido.orderID}</span>
          </div>
          <h3 className="font-bold text-slate-900 text-base leading-tight">{pedido.nome}</h3>
          <p className="text-xs text-slate-500">{pedido.email || 'Sem e-mail informado'}</p>
        </div>
        <div className="flex items-center gap-1">
          {onQualificarPedido && (
            <>
              <button
                type="button"
                onClick={() => setShowColorDialog(true)}
                title="Qualificar com cor"
                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-200/60 cursor-pointer"
              >
                <Palette className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowEmojiDialog(true)}
                title="Qualificar com emoji"
                className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-200/60 cursor-pointer"
              >
                <Smile className="w-4 h-4" />
              </button>
            </>
          )}
          {onDeletarPedido && (
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              title="Excluir registro"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
            aria-label="Fechar painel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
        {/* Etapa & Endereço */}
        <div className="grid grid-cols-1 gap-2 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-bold uppercase text-[10px]">Etapa Atual</span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[11px]">
              {pedido.etapaKanban || 'Orçamento'}
            </span>
          </div>
          <div className="flex items-start gap-1.5 text-slate-600 pt-1 border-t border-slate-200/60">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>{pedido.endereco || 'Endereço em preenchimento'}</span>
          </div>
          {pedido.cupomAplicado && (
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              <span>
                Cupom: {pedido.cupomAplicado} (-R$ {(pedido.valorDescontoCupom || 0).toFixed(2)})
              </span>
            </div>
          )}
        </div>

        {/* Datas por Etapa & Data Livre */}
        <div className="rounded-xl border border-slate-200 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-600" />
              Datas por Etapa & Data Livre
            </span>
            <button
              type="button"
              onClick={onIrParaCalendario}
              className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Ver no Calendário
            </button>
          </div>

          {/* Lista de datas associadas a etapas */}
          <div className="space-y-1.5">
            {etapaDatas.map((item, idx) => (
              <div key={`${item.etapa}-${idx}`} className="flex items-center justify-between gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200/70">
                <span className="font-semibold text-slate-700 truncate">{item.etapa}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] text-slate-600">{item.data}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = etapaDatas.filter((_, i) => i !== idx);
                      setEtapaDatas(next);
                      onAtualizarDatasPedido?.(pedido.orderID, { etapaDatas: next });
                    }}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Remover data"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Adicionar nova data associada a etapa */}
          <div className="flex items-center gap-1.5">
            <select
              value={novaEtapaData}
              onChange={(e) => setNovaEtapaData(e.target.value)}
              className="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800"
              aria-label="Etapa do Kanban"
            >
              {etapas.length > 0 ? (
                etapas.map((et) => (
                  <option key={et.id} value={et.nome}>
                    {et.nome}
                  </option>
                ))
              ) : (
                <option value={pedido.etapaKanban || 'Orçamento'}>
                  {pedido.etapaKanban || 'Orçamento'}
                </option>
              )}
            </select>
            <input
              type="date"
              value={novaDataValor}
              onChange={(e) => {
                setNovaDataValor(e.target.value);
                setDataEntrega(e.target.value);
              }}
              className="px-2 py-1.5 rounded-lg border border-slate-300 text-[11px] font-semibold text-slate-800"
            />
            <button
              type="button"
              onClick={() => {
                if (!novaEtapaData.trim() || !novaDataValor) return;
                const next = [...etapaDatas, { etapa: novaEtapaData.trim(), data: novaDataValor }];
                setEtapaDatas(next);
                onAtualizarDatasPedido?.(pedido.orderID, { etapaDatas: next });
              }}
              className="p-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
              title="Adicionar data à etapa"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Única data livre sem associação a etapa */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-600">Data livre (sem etapa):</span>
            <input
              type="date"
              value={dataLivre}
              onChange={(e) => {
                setDataLivre(e.target.value);
                onAtualizarDatasPedido?.(pedido.orderID, { dataLivre: e.target.value });
              }}
              className="px-2 py-1 rounded-lg border border-slate-300 text-[11px] font-semibold text-slate-800"
            />
          </div>
        </div>

        {/* Resumo Financeiro */}
        <div className="rounded-xl border border-slate-200 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Resumo Financeiro
            </span>
            <button
              type="button"
              onClick={onIrParaFinanceiro}
              className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Abrir Financeiro
            </button>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>Total do Pedido</span>
            <span className="font-mono font-bold text-emerald-600 text-sm">
              R$ {pedido.valorTotalGeral.toFixed(2)}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-100 space-y-1">
            <label className="block text-[11px] font-bold text-slate-600">
              Chave PIX Única (validade 24h)
            </label>
            <input
              type="text"
              value={pixChaveUnica}
              onChange={(e) => {
                const val = e.target.value;
                setPixChaveUnica(val);
                if (pixDebounceRef.current) clearTimeout(pixDebounceRef.current);
                pixDebounceRef.current = setTimeout(() => {
                  onAtualizarDatasPedido?.(pedido.orderID, { pixChaveUnica: val });
                }, 400);
              }}
              onBlur={() => {
                if (pixDebounceRef.current) {
                  clearTimeout(pixDebounceRef.current);
                  pixDebounceRef.current = null;
                }
                if (pixChaveUnica !== (pedido.pixChaveUnica || '')) {
                  onAtualizarDatasPedido?.(pedido.orderID, { pixChaveUnica });
                }
              }}
              placeholder="Cole aqui a chave PIX única do pedido..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {pedido.valorTotalCuradoria > 0 && (
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span>Curadoria ({pedido.qtdLivrosComCuradoria} livro(s))</span>
              <span className="font-mono">R$ {pedido.valorTotalCuradoria.toFixed(2)}</span>
            </div>
          )}
        </div>

        {/* Itens / Livros */}
        <div className="rounded-xl border border-slate-200 p-3 space-y-2">
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-slate-600" />
            Livros ({pedido.livros.length})
          </span>
          <div className="space-y-2">
            {pedido.livros.map((l, idx) => (
              <div key={idx} className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/70 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-slate-900">{l.artista} — {l.livro}</strong>
                  <span className="font-mono font-bold text-slate-700">R$ {l.subtotal.toFixed(2)}</span>
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                  <span>{l.paginas} págs</span>
                  {l.copiasFine > 0 && <span>Fine.Art: {l.copiasFine}</span>}
                  {l.copiasPocket > 0 && <span>Pocket: {l.copiasPocket}</span>}
                  {l.temCuradoria && (
                    <span className="text-indigo-600 font-semibold inline-flex items-center gap-0.5">
                      <Sparkles className="w-3 h-3" /> Curadoria
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cards Filhos (Atalhos no Kanban) */}
        {(() => {
          const filhos = etapaDatas.filter((ed) => ed.etapa !== (pedido.etapaKanban || 'Orçamento'));
          if (filhos.length === 0) return null;
          return (
            <div className="rounded-xl border border-slate-200 p-3 space-y-2">
              <span className="font-bold text-slate-800 block">
                Cards Filhos (Atalhos no Kanban) ({filhos.length})
              </span>
              <div className="space-y-1.5">
                {filhos.map((f, idx) => (
                  <div
                    key={`${f.etapa}-${f.data}-${idx}`}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70"
                  >
                    <span className="font-semibold text-slate-800">{f.etapa}</span>
                    <span className="font-mono text-[11px] text-slate-500">{f.data}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Notas / Histórico (Preparado para CRM) */}
        <div className="rounded-xl border border-slate-200 p-3 space-y-2">
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <StickyNote className="w-4 h-4 text-amber-500" />
            Notas & Histórico (CRM)
          </span>
          <textarea
            rows={3}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Registre observações do cliente, prazos combinados ou histórico..."
            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Link Evolução no final do card */}
        <div className="pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setMostrarEvolucao((prev) => !prev)}
            className="text-[11px] font-bold text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            evolução
          </button>

          {mostrarEvolucao && (
            <div className="mt-2 space-y-2 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              {[...historico].reverse().map((ev, idx) => (
                <div key={idx} className="flex items-start justify-between gap-2 text-[11px] border-b border-slate-200/60 last:border-b-0 pb-1.5 last:pb-0">
                  <div>
                    <span className="font-bold text-indigo-700">{ev.actor}</span>{' '}
                    <span className="text-slate-800">{ev.etapa}</span>
                  </div>
                  <span className="text-slate-400 font-mono shrink-0">
                    {new Date(ev.timestamp).toLocaleString('pt-BR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        itemLabel={`${pedido.orderID} — ${pedido.nome}`}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => {
          onDeletarPedido?.(pedido.orderID);
          onClose();
        }}
      />
      <ColorPickerDialog
        open={showColorDialog}
        currentColor={pedido.cor}
        onClose={() => setShowColorDialog(false)}
        onSelectColor={(cor) => onQualificarPedido?.(pedido.orderID, { cor: cor ?? '' })}
      />
      <EmojiPickerDialog
        open={showEmojiDialog}
        currentEmoji={pedido.emoji}
        onClose={() => setShowEmojiDialog(false)}
        onSelectEmoji={(emoji) => onQualificarPedido?.(pedido.orderID, { emoji: emoji ?? '' })}
      />
    </aside>
  );
};

