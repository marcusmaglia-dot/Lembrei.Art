import React, { useState } from 'react';
import { Coupon, UserRole } from '../types';
import { Ticket, Plus, Trash2, Calendar, DollarSign, Percent, User, CheckCircle2, AlertCircle } from 'lucide-react';

interface CouponsPageProps {
  userRole: UserRole;
  cupons: Coupon[];
  onAdicionarCupom: (cupom: Coupon) => void;
  onRemoverCupom: (id: string) => void;
}

export const CouponsPage: React.FC<CouponsPageProps> = ({
  userRole,
  cupons,
  onAdicionarCupom,
  onRemoverCupom,
}) => {
  const [nome, setNome] = useState('');
  const [dataAtivacao, setDataAtivacao] = useState('');
  const [dataExpiracao, setDataExpiracao] = useState('');
  const [valorDesconto, setValorDesconto] = useState<number | ''>('');
  const [porcentagemDesconto, setPorcentagemDesconto] = useState<number | ''>('');
  const [idCliente, setIdCliente] = useState('');
  const [sucessoMsg, setSucessoMsg] = useState('');
  const [erroMsg, setErroMsg] = useState('');

  const isReadOnly = userRole === 'USER';

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    setErroMsg('');

    if (!nome.trim()) {
      setErroMsg('Por favor, informe o nome do cupom.');
      return;
    }

    const valNum = Number(valorDesconto) || 0;
    const percNum = Number(porcentagemDesconto) || 0;

    if (valNum <= 0 && percNum <= 0) {
      setErroMsg('É obrigatório preencher ou o valor fixo (R$) ou a porcentagem (%) de desconto.');
      return;
    }

    const novoCupom: Coupon = {
      id: `CUP-${Date.now().toString().slice(-6)}`,
      nome: nome.trim().toUpperCase(),
      dataCriacao: new Date().toISOString().split('T')[0],
      dataAtivacao: dataAtivacao || undefined,
      dataExpiracao: dataExpiracao || undefined,
      status: 'Ativo',
      valorDesconto: valNum,
      porcentagemDesconto: percNum,
      idCliente: idCliente.trim() || undefined,
    };

    onAdicionarCupom(novoCupom);
    setNome('');
    setDataAtivacao('');
    setDataExpiracao('');
    setValorDesconto('');
    setPorcentagemDesconto('');
    setIdCliente('');

    setSucessoMsg('Cupom de desconto cadastrado com sucesso!');
    setTimeout(() => setSucessoMsg(''), 4000);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2 border border-indigo-400/30">
            <Ticket className="w-3.5 h-3.5" />
            Banco de Dados de Cupons
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Cadastro de Cupons de Desconto</h2>
          <p className="text-xs text-slate-400 mt-1">
            Gerencie chaves, datas de expiração e limites de desconto para seus clientes.
          </p>
        </div>
      </div>

      {/* Cadastrar Cupom (ADMIN / SUPER USER) */}
      {!isReadOnly && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-600" />
            Novo Cupom de Desconto
          </h3>

          <form onSubmit={handleSalvar} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nome / Código do Cupom *</label>
              <input
                type="text"
                required
                placeholder="Ex: PRIMEIRACOMPRA"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900 uppercase focus:border-indigo-600 outline-none"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Data de Ativação (Opcional)</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-900 focus:border-indigo-600 outline-none"
                value={dataAtivacao}
                onChange={(e) => setDataAtivacao(e.target.value)}
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Data de Expiração (Opcional)</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-900 focus:border-indigo-600 outline-none"
                value={dataExpiracao}
                onChange={(e) => setDataExpiracao(e.target.value)}
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Valor Fixo de Desconto (R$)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                value={valorDesconto}
                onChange={(e) => setValorDesconto(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Porcentagem de Desconto (%)</label>
              <input
                type="number"
                step="1"
                placeholder="0"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                value={porcentagemDesconto}
                onChange={(e) => setPorcentagemDesconto(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ID Cliente Específico (Opcional)</label>
              <input
                type="text"
                placeholder="Ex: CLI-9982"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-900 focus:border-indigo-600 outline-none"
                value={idCliente}
                onChange={(e) => setIdCliente(e.target.value)}
              />
            </div>

            <div className="sm:col-span-3 flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Salvar Cupom no Banco de Dados</span>
              </button>
            </div>
          </form>

          {erroMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg font-bold flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4" />
              <span>{erroMsg}</span>
            </div>
          )}

          {sucessoMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg font-bold flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4" />
              <span>{sucessoMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* List of Coupons Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-indigo-600" />
            Cupons Cadastrados ({cupons.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">Chave ID</th>
                <th className="p-3.5">Nome Cupom</th>
                <th className="p-3.5">Data Criação</th>
                <th className="p-3.5">Data Ativação</th>
                <th className="p-3.5">Data Expiração</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Valor Desconto</th>
                <th className="p-3.5">% Desconto</th>
                <th className="p-3.5">ID Cliente</th>
                {!isReadOnly && <th className="p-3.5 text-right">Ação</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {cupons.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-6 text-center text-slate-400">
                    Nenhum cupom cadastrado até o momento.
                  </td>
                </tr>
              ) : (
                cupons.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 font-mono text-slate-500 font-bold">{c.id}</td>
                    <td className="p-3.5 font-bold text-indigo-900">{c.nome}</td>
                    <td className="p-3.5 text-slate-600">{c.dataCriacao}</td>
                    <td className="p-3.5 text-slate-600">{c.dataAtivacao || '-'}</td>
                    <td className="p-3.5 text-slate-600">{c.dataExpiracao || 'Sem Expiração'}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold uppercase text-[10px]">
                        {c.status}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-slate-900">
                      {c.valorDesconto > 0 ? `R$ ${c.valorDesconto.toFixed(2)}` : '-'}
                    </td>
                    <td className="p-3.5 font-mono font-bold text-slate-900">
                      {c.porcentagemDesconto > 0 ? `${c.porcentagemDesconto}%` : '-'}
                    </td>
                    <td className="p-3.5 text-slate-500">{c.idCliente || 'Qualquer'}</td>
                    {!isReadOnly && (
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => onRemoverCupom(c.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                          title="Excluir Cupom"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
