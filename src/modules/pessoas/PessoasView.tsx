import React, { useEffect, useState } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import { Users, Plus, Trash2, Edit3, Mail, Phone, MapPin, Building2, UserCheck, Briefcase } from 'lucide-react';
import { Pessoa, PessoaTipo } from './domain/pessoaTypes';
import { listarPessoas, salvarPessoa, removerPessoa } from './services/pessoasService';

interface PessoasViewProps {
  supabase: SupabaseClient | null;
  tenantId?: string;
}

const ABAS: { tipo: PessoaTipo; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { tipo: 'EQUIPE', label: 'Equipe', icon: UserCheck },
  { tipo: 'CLIENTE', label: 'Clientes', icon: Users },
  { tipo: 'FORNECEDOR', label: 'Fornecedores', icon: Building2 },
];

export const PessoasView: React.FC<PessoasViewProps> = ({ supabase, tenantId = 'default' }) => {
  const [tipoAtivo, setTipoAtivo] = useState<PessoaTipo>('EQUIPE');
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [editando, setEditando] = useState<Partial<Pessoa> | null>(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    listarPessoas(supabase, tenantId, tipoAtivo)
      .then((lista) => {
        if (ativo) setPessoas(lista);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [supabase, tenantId, tipoAtivo]);

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando?.nome?.trim()) return;
    const salvo = await salvarPessoa(supabase, {
      id: editando.id,
      tenant_id: tenantId,
      tipo: tipoAtivo,
      nome: editando.nome.trim(),
      email: editando.email,
      telefone: editando.telefone,
      documento: editando.documento,
      endereco: editando.endereco,
      observacoes: editando.observacoes,
      ativo: editando.ativo ?? true,
    });
    if (salvo) {
      setPessoas((prev) => {
        const existe = prev.some((p) => p.id === salvo.id);
        return existe ? prev.map((p) => (p.id === salvo.id ? salvo : p)) : [...prev, salvo];
      });
    }
    setEditando(null);
  };

  const handleRemover = async (id: string) => {
    const ok = await removerPessoa(supabase, id);
    if (ok) {
      setPessoas((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tight text-slate-900">
              Gestão de Pessoas
            </h2>
            <p className="text-xs text-slate-500">
              Equipe interna, clientes com compra confirmada e fornecedores.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditando({ tipo: tipoAtivo, ativo: true })}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Adicionar
        </button>
      </div>

      {/* Abas */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {ABAS.map((aba) => {
          const Icon = aba.icon;
          const ativo = tipoAtivo === aba.tipo;
          return (
            <button
              key={aba.tipo}
              type="button"
              onClick={() => {
                setTipoAtivo(aba.tipo);
                setEditando(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                ativo
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {aba.label}
            </button>
          );
        })}
      </div>

      {/* Formulário */}
      {editando && (
        <form
          onSubmit={handleSalvar}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Nome completo *"
            value={editando.nome || ''}
            onChange={(e) => setEditando({ ...editando, nome: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
          />
          <input
            type="email"
            placeholder="E-mail"
            value={editando.email || ''}
            onChange={(e) => setEditando({ ...editando, email: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
          />
          <input
            type="text"
            placeholder="Telefone / WhatsApp"
            value={editando.telefone || ''}
            onChange={(e) => setEditando({ ...editando, telefone: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
          />
          <input
            type="text"
            placeholder="CPF / CNPJ"
            value={editando.documento || ''}
            onChange={(e) => setEditando({ ...editando, documento: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
          />
          <input
            type="text"
            placeholder="Endereço"
            value={editando.endereco || ''}
            onChange={(e) => setEditando({ ...editando, endereco: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
          />
          <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditando(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      )}

      {/* Lista */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100">
        {carregando ? (
          <div className="p-6 text-center text-xs text-slate-400">Carregando...</div>
        ) : pessoas.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Nenhum registro cadastrado em {ABAS.find((a) => a.tipo === tipoAtivo)?.label}.
          </div>
        ) : (
          pessoas.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/70">
              <div className="space-y-0.5 min-w-0">
                <div className="font-bold text-slate-900 text-sm truncate">{p.nome}</div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  {p.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {p.email}
                    </span>
                  )}
                  {p.telefone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {p.telefone}
                    </span>
                  )}
                  {p.endereco && (
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3" /> {p.endereco}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditando(p)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                  title="Editar"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemover(p.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Remover"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

