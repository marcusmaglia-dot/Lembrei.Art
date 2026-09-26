import React, { useState } from 'react';
import { DynamicDiscountMessage, UserRole } from '../types';
import { Sparkles, Plus, Trash2, CheckCircle2, MessageSquare, ToggleLeft, ToggleRight } from 'lucide-react';

interface DynamicDiscountModalProps {
  userRole: UserRole;
  mensagens: DynamicDiscountMessage[];
  onAdicionarMensagem: (msg: DynamicDiscountMessage) => void;
  onRemoverMensagem: (id: string) => void;
  onToggleStatusMensagem: (id: string) => void;
}

export const DynamicDiscountModal: React.FC<DynamicDiscountModalProps> = ({
  userRole,
  mensagens,
  onAdicionarMensagem,
  onRemoverMensagem,
  onToggleStatusMensagem,
}) => {
  const [titulo, setTitulo] = useState('');
  const [mensagemText, setMensagemText] = useState('');
  const [sucessoMsg, setSucessoMsg] = useState('');

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !mensagemText.trim()) return;

    const novaMensagem: DynamicDiscountMessage = {
      id: `MSG-${Date.now().toString().slice(-5)}`,
      titulo: titulo.trim(),
      mensagem: mensagemText.trim(),
      ativo: true,
    };

    onAdicionarMensagem(novaMensagem);
    setTitulo('');
    setMensagemText('');
    setSucessoMsg('Mensagem de desconto cadastrada com sucesso!');
    setTimeout(() => setSucessoMsg(''), 3000);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2 border border-indigo-400/30">
            <MessageSquare className="w-3.5 h-3.5" />
            Interface Dinâmica de Mensagens de Desconto
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Gerenciamento de Mensagens Promocionais</h2>
          <p className="text-xs text-slate-400 mt-1">
            Cadastre mensagens dinâmicas para substituir textos fixos no topo do carrinho e painéis do cliente.
          </p>
        </div>
      </div>

      {/* Cadastrar Nova Mensagem */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" />
          Nova Mensagem Promocional de Desconto
        </h3>

        <form onSubmit={handleSalvar} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Título do Desconto / Campanha *</label>
            <input
              type="text"
              required
              placeholder="Ex: Oferta Especial de Aniversário LembreiArt"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900 focus:border-indigo-600 outline-none"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Texto da Mensagem de Desconto *</label>
            <textarea
              required
              rows={3}
              placeholder="Ex: Leve 2 livros do mesmo tamanho e ganhe 15% de desconto no segundo exemplar!"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-900 focus:border-indigo-600 outline-none"
              value={mensagemText}
              onChange={(e) => setMensagemText(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Mensagem Promocional</span>
            </button>
          </div>
        </form>

        {sucessoMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg font-bold flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>{sucessoMsg}</span>
          </div>
        )}
      </div>

      {/* Lista de Mensagens Cadastradas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Mensagens Cadastradas ({mensagens.length})
          </h3>
        </div>

        <div className="p-5 space-y-3">
          {mensagens.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs italic">
              Nenhuma mensagem customizada cadastrada. O sistema utilizará os avisos padrão de upsell.
            </div>
          ) : (
            mensagens.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                  msg.ativo
                    ? 'bg-indigo-50/40 border-indigo-200'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-400">{msg.id}</span>
                    <strong className="text-xs font-bold text-slate-900">{msg.titulo}</strong>
                    {msg.ativo ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px] uppercase">
                        Ativa
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-bold text-[10px] uppercase">
                        Inativa
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{msg.mensagem}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onToggleStatusMensagem(msg.id)}
                    className="p-1.5 text-slate-600 hover:text-indigo-600 rounded hover:bg-white transition-colors"
                    title={msg.ativo ? 'Desativar Mensagem' : 'Ativar Mensagem'}
                  >
                    {msg.ativo ? (
                      <ToggleRight className="w-6 h-6 text-indigo-600" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-slate-400" />
                    )}
                  </button>

                  <button
                    onClick={() => onRemoverMensagem(msg.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                    title="Excluir Mensagem"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
