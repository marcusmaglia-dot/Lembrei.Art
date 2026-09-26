import React, { useState } from 'react';
import { UserRole, UserAccount } from '../types';
import { Settings, Mail, Users, Plus, Trash2, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';

interface SettingsPageProps {
  userRole: UserRole;
  emailsNotificacao: string[];
  usuariosSistema: UserAccount[];
  onSalvarEmails: (emails: string[]) => void;
  onAdicionarUsuario: (usr: UserAccount) => void;
  onRemoverUsuario: (id: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  userRole,
  emailsNotificacao,
  usuariosSistema,
  onSalvarEmails,
  onAdicionarUsuario,
  onRemoverUsuario,
}) => {
  const [novoEmailNotif, setNovoEmailNotif] = useState('');
  const [listaEmails, setListaEmails] = useState<string[]>(emailsNotificacao);
  const [sucessoEmailsMsg, setSucessoEmailsMsg] = useState('');

  // Form novo usuário
  const [nomeUser, setNomeUser] = useState('');
  const [emailUser, setEmailUser] = useState('');
  const [roleUser, setRoleUser] = useState<'ADMIN' | 'USER'>('USER');

  const isReadOnly = userRole === 'USER';

  const handleAdicionarEmailNotif = () => {
    if (isReadOnly) return;
    if (!novoEmailNotif.trim() || !novoEmailNotif.includes('@')) return;
    if (!listaEmails.includes(novoEmailNotif.trim())) {
      const novaLista = [...listaEmails, novoEmailNotif.trim()];
      setListaEmails(novaLista);
      onSalvarEmails(novaLista);
    }
    setNovoEmailNotif('');
    setSucessoEmailsMsg('E-mail adicionado!');
    setTimeout(() => setSucessoEmailsMsg(''), 3000);
  };

  const handleRemoverEmailNotif = (email: string) => {
    if (isReadOnly) return;
    const novaLista = listaEmails.filter((e) => e !== email);
    setListaEmails(novaLista);
    onSalvarEmails(novaLista);
  };

  const handleCriarUsuario = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    if (!nomeUser.trim() || !emailUser.trim() || !emailUser.includes('@')) return;

    const novo: UserAccount = {
      id: `USR-${Date.now().toString().slice(-5)}`,
      nome: nomeUser.trim(),
      email: emailUser.trim().toLowerCase(),
      role: roleUser,
    };

    onAdicionarUsuario(novo);
    setNomeUser('');
    setEmailUser('');
    setRoleUser('USER');
  };

  if (isReadOnly) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <Lock className="w-12 h-12 text-slate-400 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800 uppercase">Acesso Restrito</h3>
        <p className="text-xs text-slate-500">
          Seu perfil (USER) permite visualizar o Dashboard e Pedidos, mas não alterar configurações ou regras do sistema.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2 border border-indigo-400/30">
          <Settings className="w-3.5 h-3.5" />
          Configurações do Sistema (Acesso ADMIN)
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-tight">E-mails de Recebimento & Gestão de Usuários</h2>
      </div>

      {/* Seção 1: E-mails para envio de pedidos */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Mail className="w-4 h-4 text-indigo-600" />
          E-mails de Recebimento de Notificações de Pedidos (Dono, Equipe)
        </h3>

        <div className="flex gap-2">
          <input
            type="email"
            placeholder="dono@lembreiart.com.br"
            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:border-indigo-600 outline-none"
            value={novoEmailNotif}
            onChange={(e) => setNovoEmailNotif(e.target.value)}
          />
          <button
            onClick={handleAdicionarEmailNotif}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase rounded-lg shadow-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Adicionar E-mail
          </button>
        </div>

        {sucessoEmailsMsg && (
          <div className="text-xs text-emerald-600 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{sucessoEmailsMsg}</span>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <span className="text-[11px] font-bold uppercase text-slate-500">E-mails Cadastrados:</span>
          {listaEmails.map((email, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800">
              <span className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-500" />
                {email}
              </span>
              <button
                onClick={() => handleRemoverEmailNotif(email)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Seção 2: Gerenciamento de Usuários (ADMIN e USER) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-600" />
          Gerenciamento de Usuários do Sistema
        </h3>

        {/* Form para adicionar usuário */}
        <form onSubmit={handleCriarUsuario} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nome do Usuário *</label>
            <input
              type="text"
              required
              placeholder="Ex: Carlos Oliveira"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
              value={nomeUser}
              onChange={(e) => setNomeUser(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">E-mail de Login *</label>
            <input
              type="email"
              required
              placeholder="usuario@empresa.com"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
              value={emailUser}
              onChange={(e) => setEmailUser(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nível de Permissão *</label>
            <select
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold focus:border-indigo-600 outline-none"
              value={roleUser}
              onChange={(e) => setRoleUser(e.target.value as 'ADMIN' | 'USER')}
            >
              <option value="USER">USER (Visualiza Dashboard & Pedidos)</option>
              <option value="ADMIN">ADMIN (Acesso Total a Configurações)</option>
            </select>
          </div>

          <div className="sm:col-span-3 pt-1">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Novo Usuário</span>
            </button>
          </div>
        </form>

        {/* Tabela de Usuários */}
        <div className="overflow-x-auto pt-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Nome</th>
                <th className="p-3">E-mail</th>
                <th className="p-3">Nível Permissão</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {usuariosSistema.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono text-slate-400 font-bold">{u.id}</td>
                  <td className="p-3 font-bold text-slate-900">{u.nome}</td>
                  <td className="p-3 text-slate-600">{u.email}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                      u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-blue-100 text-blue-700 border border-blue-200'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => onRemoverUsuario(u.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                      title="Excluir Usuário"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
