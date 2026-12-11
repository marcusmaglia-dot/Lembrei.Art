import React, { useMemo, useState } from 'react';
import { PedidoConfirmado } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, ExternalLink, CheckCircle2 } from 'lucide-react';

interface CalendarOrdersViewProps {
  pedidos: PedidoConfirmado[];
  googleCalendarConnected?: boolean;
  onConectarGoogleAgenda?: () => Promise<void> | void;
  onSelectPedido?: (orderID: string) => void;
  onMoverDataPedido?: (orderID: string, toDate: string) => void;
}

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const CalendarOrdersView: React.FC<CalendarOrdersViewProps> = ({
  pedidos,
  googleCalendarConnected = false,
  onConectarGoogleAgenda,
  onSelectPedido,
  onMoverDataPedido,
}) => {
  const [mesAtual, setMesAtual] = useState(() => {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });
  const [sincronizados, setSincronizados] = useState<Record<string, boolean>>({});
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);

  const ano = mesAtual.getFullYear();
  const mes = mesAtual.getMonth();

  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();

  const pedidosPorDia = useMemo(() => {
    const mapa: Record<string, PedidoConfirmado[]> = {};
    const adicionarOcorrencia = (dataStr: string, pedido: PedidoConfirmado) => {
      const partes = dataStr.slice(0, 10).split('-');
      if (partes.length !== 3) return;
      const y = Number(partes[0]);
      const m = Number(partes[1]) - 1;
      const d = Number(partes[2]);
      if (y !== ano || m !== mes || Number.isNaN(d)) return;
      const chave = String(d);
      if (!mapa[chave]) mapa[chave] = [];
      mapa[chave].push(pedido);
    };

    pedidos.forEach((p) => {
      const datasEtapa = p.etapaDatas || [];
      if (datasEtapa.length > 0 || p.dataLivre) {
        datasEtapa.forEach((ed) => adicionarOcorrencia(ed.data, p));
        if (p.dataLivre) adicionarOcorrencia(p.dataLivre, p);
      } else {
        const dataBase = new Date(p.updatedAt || p.timestamp);
        if (Number.isNaN(dataBase.getTime())) return;
        if (dataBase.getFullYear() !== ano || dataBase.getMonth() !== mes) return;
        const chave = String(dataBase.getDate());
        if (!mapa[chave]) mapa[chave] = [];
        mapa[chave].push(p);
      }
    });
    return mapa;
  }, [pedidos, ano, mes]);

  const abrirNoGoogleCalendar = (pedido: PedidoConfirmado) => {
    const data = new Date(pedido.updatedAt || pedido.timestamp);
    const pad = (n: number) => String(n).padStart(2, '0');
    const ymd = `${data.getFullYear()}${pad(data.getMonth() + 1)}${pad(data.getDate())}`;
    const titulo = encodeURIComponent(`[Lembrei.Art] ${pedido.orderID} - ${pedido.nome}`);
    const detalhes = encodeURIComponent(
      `Etapa: ${pedido.etapaKanban || 'Orçamento'}\nValor: R$ ${pedido.valorTotalGeral.toFixed(2)}\nE-mail: ${pedido.email}`
    );
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titulo}&dates=${ymd}/${ymd}&details=${detalhes}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setSincronizados((prev) => ({ ...prev, [pedido.orderID]: true }));
  };

  const celulas = Array.from({ length: primeiroDiaSemana + diasNoMes }, (_, idx) =>
    idx < primeiroDiaSemana ? null : idx - primeiroDiaSemana + 1
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <CalendarIcon className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Calendário de Pedidos & Entregas
            </h3>
            <p className="text-xs text-slate-500">
              {googleCalendarConnected
                ? 'Google Agenda conectado — clique em um pedido para replicar no seu calendário.'
                : 'Conecte seu Google Agenda para sincronizar prazos de entrega.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!googleCalendarConnected && onConectarGoogleAgenda && (
            <button
              type="button"
              onClick={() => void onConectarGoogleAgenda()}
              className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold cursor-pointer"
            >
              Conectar Google Agenda
            </button>
          )}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setMesAtual(new Date(ano, mes - 1, 1))}
              className="p-1.5 rounded hover:bg-white text-slate-600 cursor-pointer"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-bold text-slate-800 capitalize min-w-28 text-center">
              {mesAtual.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() => setMesAtual(new Date(ano, mes + 1, 1))}
              className="p-1.5 rounded hover:bg-white text-slate-600 cursor-pointer"
              aria-label="Próximo mês"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {DIAS_SEMANA.map((dia) => (
          <div key={dia} className="text-[11px] font-bold text-slate-400 uppercase py-1">
            {dia}
          </div>
        ))}

        {celulas.map((dia, idx) => {
          if (!dia) {
            return <div key={`empty-${idx}`} className="min-h-24 rounded-xl bg-slate-50/50" />;
          }
          const lista = pedidosPorDia[String(dia)] || [];
          const pad = (n: number) => String(n).padStart(2, '0');
          const dataDiaStr = `${ano}-${pad(mes + 1)}-${pad(dia)}`;
          return (
            <div
              key={dia}
              onDragOver={(e) => {
                if (draggedOrderId) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedOrderId && onMoverDataPedido) {
                  onMoverDataPedido(draggedOrderId, dataDiaStr);
                }
                setDraggedOrderId(null);
              }}
              className="min-h-24 rounded-xl border border-slate-200/80 p-1.5 text-left flex flex-col gap-1 bg-white"
            >
              <span className="text-[11px] font-bold text-slate-500">{dia}</span>
              <div className="space-y-1 overflow-y-auto max-h-20">
                {lista.map((p) => (
                  <button
                    key={p.orderID}
                    type="button"
                    draggable={Boolean(onMoverDataPedido)}
                    onDragStart={() => setDraggedOrderId(p.orderID)}
                    onDragEnd={() => setDraggedOrderId(null)}
                    onClick={() => onSelectPedido?.(p.orderID)}
                    title="Expandir compromisso"
                    style={p.cor ? { borderLeft: `3px solid ${p.cor}` } : undefined}
                    className="w-full text-left px-1.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-[10px] font-semibold text-indigo-800 flex items-center justify-between gap-1 cursor-pointer"
                  >
                    <span className="truncate">
                      {p.emoji ? `${p.emoji} ` : ''}
                      {p.nome}
                    </span>
                    {sincronizados[p.orderID] ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                    ) : (
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-60" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

